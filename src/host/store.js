// Local persistence for Onboard Sync: one atomic state file plus a read-only
// bundled seed snapshot that makes first launch (and offline demos) useful.
import { copyFile, link, mkdir, open, readFile, readdir, rename, stat, writeFile, unlink } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, readFileSync, renameSync, statSync } from 'node:fs';
import { createConnection, createServer } from "node:net";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSnapshotFromFiles, MANIFEST_PATH, normalizeRepository, normalizeSettings, nowIso } from "./core.js";
import { normalizeDrafts } from "./authoring.js";

const SEED_DIRS = [
  fileURLToPath(new URL("../seed", import.meta.url)),
  fileURLToPath(new URL("../../seed", import.meta.url))
];
export const SEED_DIR = SEED_DIRS.find((dir) => existsSync(join(dir, ".onboard-sync.json"))) ?? SEED_DIRS[0];

const wait = (ms) => new Promise((resolveDelay) => setTimeout(resolveDelay, ms));

function completePersistedRepository(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) return null;
  if (state.__corrupt || state.__unavailable !== undefined) return null;
  const stored = state.settings?.repository;
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return null;
  if (typeof stored.owner !== "string" || !stored.owner.trim() ||
      typeof stored.repo !== "string" || !stored.repo.trim() ||
      typeof stored.ref !== "string" || !stored.ref.trim()) return null;
  try {
    return normalizeRepository(stored, { owner: "", repo: "", ref: "" });
  } catch {
    return null;
  }
}

// The role lock is made of numbered generations. A contender may publish
// generation N+1 only when the highest generation is released or its owner is
// gone. Every published generation is a hard link to a complete immutable
// payload. Generation files are permanent high-water marks and are never
// removed: an arbitrarily delayed `link` must never recreate a number after
// its cleanup, which would let an old contender and the current owner both
// enter. Only per-owner release tombstones are garbage-collected.
const ROLE_LOCK_GENERATION = /^roles\.lock\.gen-(\d+)$/;
const ROLE_LOCK_RELEASE = /^roles\.lock\.release-[a-f0-9]+$/;
const ROLE_LOCK_PROTOCOL = "onboard-role-lock-v1";
const ACTIVE_ROLE_LOCK_TOKENS = new Set();

function roleLockGenerationPath(root, number) {
  return join(root, `roles.lock.gen-${String(number).padStart(16, "0")}`);
}

// Ignore unrelated legacy files such as `roles.lock` from older versions.
// New writers never elect a holder from those files.
async function highestRoleLock(root, retry = 0) {
  let names;
  try {
    names = await readdir(root);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  let number = 0;
  for (const name of names) {
    const match = ROLE_LOCK_GENERATION.exec(name);
    if (!match) continue;
    const value = Number(match[1]);
    if (Number.isSafeInteger(value) && value > number) number = value;
  }
  if (!number) return null;
  const path = roleLockGenerationPath(root, number);
  try {
    const [raw, info] = await Promise.all([readFile(path, "utf8"), stat(path)]);
    let owner = null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") owner = parsed;
    } catch {
      // An incomplete or damaged generation is never considered live forever.
    }
    return { number, path, raw, info, owner };
  } catch (error) {
    if (error?.code === "ENOENT") return highestRoleLock(root);
    // Windows can briefly report EPERM instead of ENOENT while the previous
    // owner is unlinking this exact generation. A bounded retry re-reads the
    // directory, so a genuinely inaccessible file still fails loudly.
    if (error?.code === "EPERM" && retry < 8) {
      await wait(5 * (retry + 1));
      return highestRoleLock(root, retry + 1);
    }
    throw error;
  }
}

// The owner exposes a random loopback-only token while holding its generation.
// The listening socket is released by the OS on process death. A paused owner
// keeps it open (and must not lose its lock); a reused PID in another process
// does not answer with this token. An unanswered probe is treated as alive:
// uncertainty must stop contenders, never admit two critical sections.
function startRoleLockServer(token) {
  return new Promise((resolve, reject) => {
    const sockets = new Set();
    const server = createServer(socket => {
      sockets.add(socket);
      socket.on("close", () => sockets.delete(socket));
      socket.end(`${token}\n`);
    });
    const fail = error => {
      for (const socket of sockets) socket.destroy();
      server.close(() => reject(error));
    };
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", fail);
      server.on("error", () => {});
      const address = server.address();
      if (!address || typeof address === "string" || !Number.isSafeInteger(address.port)) {
        fail(new Error("storage"));
        return;
      }
      server.unref();
      resolve({ server, port: address.port, sockets });
    });
  });
}

function closeRoleLockServer(endpoint) {
  return new Promise(resolve => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, 250);
    timer.unref?.();
    for (const socket of endpoint.sockets) socket.destroy();
    try {
      endpoint.server.close(finish);
    } catch {
      finish();
    }
  });
}

function roleOwnerAnswers(owner) {
  if (owner.protocol !== ROLE_LOCK_PROTOCOL || !Number.isSafeInteger(owner.port) ||
      owner.port <= 0 || owner.port > 65535) {
    // Older or damaged payloads carry no process identity. Conservatively keep
    // treating a live PID as the owner; they are reclaimed once that PID exits.
    return Promise.resolve(true);
  }
  return new Promise(resolve => {
    let settled = false;
    let received = "";
    const socket = createConnection({ host: "127.0.0.1", port: owner.port });
    const finish = alive => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(alive);
    };
    const timer = setTimeout(() => finish(true), 750);
    timer.unref?.();
    socket.setEncoding("utf8");
    socket.on("data", chunk => {
      received += chunk;
      if (received.includes("\n")) finish(received.trim() === owner.token);
    });
    socket.on("end", () => finish(received.trim() === owner.token));
    socket.on("error", error => {
      // Refusal proves the listening socket is gone. Reset/timeout during a
      // paused owner is inconclusive, so fail closed.
      // Only an active refusal proves this recorded endpoint is gone. Local
      // port/address exhaustion, routing problems and resets are inconclusive
      // and must fail closed: the owner may still be running behind them.
      finish(error?.code !== "ECONNREFUSED");
    });
  });
}

async function roleLockHeld(root, generation) {
  if (!generation?.owner) return false;
  const owner = generation.owner;
  const token = typeof owner.token === "string" && owner.token ? owner.token : null;
  if (!token) return false;
  const marker = releaseMarkerPath(root, token);
  if (existsSync(marker)) return false;
  if (!Number.isSafeInteger(owner.pid) || owner.pid <= 0) return false;
  if (!ownerIsAlive(owner.pid)) return false;
  // A payload in this process is ours only if this process is actually
  // serving that token. A forged/old record that merely reused our PID must
  // still be probed like any other identity.
  // A token in this module instance is proof we still serve it. Absence is
  // not proof of death: another worker thread or separately loaded copy of
  // this module can own the same PID. Probe the endpoint in that case too.
  if (owner.pid === process.pid && ACTIVE_ROLE_LOCK_TOKENS.has(token)) return true;
  return roleOwnerAnswers(owner);
}

function ownerIsAlive(pid) {
  if (pid === process.pid) return true;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // EPERM still means the PID exists; only ESRCH proves it is gone.
    return error?.code === "EPERM";
  }
}

function releaseMarkerPath(root, token) {
  if (typeof token !== "string" || !token) return null;
  const digest = createHash("sha256").update(token).digest("hex").slice(0, 24);
  return join(root, `roles.lock.release-${digest}`);
}

// Releasing writes an immutable token-specific marker. The generation file
// itself stays behind as a high-water mark until a successor is published.
async function markReleased(root, token) {
  const path = releaseMarkerPath(root, token);
  if (!path) return false;
  try {
    await writeFile(path, token, { flag: "wx", mode: 0o600 });
    return true;
  } catch (error) {
    return error?.code === "EEXIST";
  }
}

async function cleanRoleLockMarkers(root) {
  let names;
  try {
    names = await readdir(root);
  } catch {
    return;
  }
    await Promise.all(names.map(async name => {
    if (!ROLE_LOCK_RELEASE.test(name)) return;
    const path = join(root, name);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await unlink(path);
        break;
      } catch {
        await wait(10 * (attempt + 1));
      }
    }
  }));
}

export class OnboardStore {
  constructor(root, { seedDir = SEED_DIR } = {}) {
    this.root = resolve(root);
    this.statePath = join(this.root, "state.json");
    this.historyPath = join(this.root, "history.json");
    this.insightsPath = join(this.root, "insights.json");
    this.recipesPath = join(this.root, "recipes.json");
    this.documentsPath = join(this.root, "documents.json");
    this.seedDir = resolve(seedDir);
  }

  async ensure() {
    await mkdir(this.root, { recursive: true });
  }

  // Serialize every state.json commit with role-changing document commits.
  // Ordinary state writes normally omit replaceRole: while holding this lock
  // they preserve the authoritative repository (and its cache) from disk, so
  // a host with an old in-memory view cannot undo another host's role change.
  // Network I/O never holds the lock.
  async withRoleLock(task) {
    await this.ensure();
    const deadline = Date.now() + 10_000;
    const token = randomUUID();
    const tempPath = join(this.root, `roles.lock.tmp-${process.pid}-${token}`);
    let endpoint = null;
    let lockPath = null;
    let generationNumber = 0;
    try {
      const createdAt = Date.now();
      endpoint = await startRoleLockServer(token);
      ACTIVE_ROLE_LOCK_TOKENS.add(token);
      await writeFile(tempPath, JSON.stringify({
        protocol: ROLE_LOCK_PROTOCOL, pid: process.pid, token, createdAt, port: endpoint.port
      }), { flag: "wx", mode: 0o600 });
      while (!lockPath) {
        const current = await highestRoleLock(this.root);
        if (!current || !(await roleLockHeld(this.root, current))) {
          generationNumber = (current?.number ?? 0) + 1;
          if (!Number.isSafeInteger(generationNumber)) throw new Error("storage");
          const candidate = roleLockGenerationPath(this.root, generationNumber);
          try {
            // `link` publishes the complete payload atomically. Exactly one
            // contender can create a given generation number.
            await link(tempPath, candidate);
            lockPath = candidate;
            break;
          } catch (error) {
            if (error?.code !== "EEXIST") throw error;
          }
        }
        if (Date.now() >= deadline) throw new Error("storage");
        await wait(10);
      }
      // Generation files are permanent. Released tokens only need their
      // lightweight markers until a successor has been elected.
      await cleanRoleLockMarkers(this.root);
    } catch (error) {
      ACTIVE_ROLE_LOCK_TOKENS.delete(token);
      if (endpoint) await closeRoleLockServer(endpoint);
      throw error;
    } finally {
      await unlink(tempPath).catch(() => {});
    }

    try {
      return await task();
    } finally {
      let released = false;
      for (let attempt = 0; attempt < 6 && !released; attempt++) {
        // Tombstones are only a fast path. Closing the authenticated endpoint
        // also releases this process's ownership if a marker cannot be written.
        released = await markReleased(this.root, token);
        if (!released && attempt < 5) await wait(10 * (attempt + 1));
      }
      if (endpoint) await closeRoleLockServer(endpoint);
      ACTIVE_ROLE_LOCK_TOKENS.delete(token);
      // Shutting down the authenticated endpoint has already relinquished
      // ownership even if every tombstone write failed. Do not turn a completed
      // remote mutation into an apparent failure merely because this optional
      // fast-release marker could not be written.
    }
  }

  documentStamp() {
    const stat = statSync(this.documentsPath, { bigint: true, throwIfNoEntry: false });
    return stat ? `${stat.dev}:${stat.ino}:${stat.mtimeNs}:${stat.size}` : 'absent';
  }

  async readDocuments() {
    try {
      const data = JSON.parse(await readFile(this.documentsPath, 'utf8'));
      if (!data) throw new Error('storage');
      return data;
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }

  async writeDocuments(data, expectedStamp) {
    await this.ensure();
    const tmp = `${this.documentsPath}.${randomUUID()}.tmp`;
    let created = false;
    try {
      const handle = await open(tmp, 'wx', 0o600);
      created = true;
      try { await handle.writeFile(JSON.stringify(data)); }
      finally { await handle.close(); }
      // A second DSH host may share this directory. Only serialize the
      // compare-and-swap, never network I/O or the large temporary write.
      if (this.documentStamp() !== expectedStamp) throw new Error('storage');
      renameSync(tmp, this.documentsPath);
      created = false;
      return this.documentStamp();
    } finally {
      if (created) await unlink(tmp).catch(() => {});
    }
  }

  async readState() {
    let raw;
    try {
      raw = await readFile(this.statePath, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("state root is not an object");
      return data;
    } catch (error) {
      // Keep the damaged authority in place: moving it away would turn every
      // later read in another host into an apparently valid first startup.
      // A dated copy is for inspection only and is never authoritative.
      const backup = join(this.root, `state.corrupt-${Date.now()}.json`);
      try {
        await copyFile(this.statePath, backup);
      } catch {
        // The original remains untouched; a missing inspection copy is fine.
      }
      return { __corrupt: String(error?.message ?? error), __backup: backup };
    }
  }

  // Synchronous, side-effect-free authority probe for prompt rendering. A
  // corrupt or unreadable file returns a sentinel so callers fail closed
  // without renaming anything on this hot path.
  readStateSync() {
    try {
      const raw = readFileSync(this.statePath, "utf8");
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        return { __unavailable: "state root is not an object" };
      }
      return data;
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      return { __unavailable: String(error?.message ?? error) };
    }
  }

  async writeState(state, options = {}) {
    if (!options.roleLocked) {
      return this.withRoleLock(() => this.writeStateUnlocked(state, options));
    }
    return this.writeStateUnlocked(state, options);
  }

  async writeStateUnlocked(state, options = {}) {
    const { replaceRole = false } = options;
    await this.ensure();
    let outgoing = state;
    const incomingRepository = completePersistedRepository(state);
    if (!incomingRepository) throw new Error("storage");
    const current = await this.readState();
    const currentRepository = current ? completePersistedRepository(current) : null;
    // Callers such as a queued autosave decide lazily: an earlier queued write
    // may have established authority before this operation acquires the lock.
    // Evaluate the predicate here, against the durable state, not at enqueue
    // time. A plain boolean remains supported for one-shot callers.
    const mustPreserveAuthority = typeof options.requireExistingAuthority === "function"
      ? Boolean(options.requireExistingAuthority())
      : Boolean(options.requireExistingAuthority);
    if (mustPreserveAuthority && !currentRepository) {
      // Reset/cleanup paths must never mint a replacement authority with their
      // possibly stale in-memory defaults. Only the explicit settings path may
      // recover a missing or damaged state file.
      throw new Error("storage");
    }
    if (!currentRepository) {
      if (current && !replaceRole) throw new Error("storage");
      // First establishment, whether via Save settings or an ordinary
      // autosave/stop of a new host, is serialized by the role lock and checked
      // against the authoritative document sources before state.json exists.
      let documents = null;
      try {
        documents = await this.readDocuments();
      } catch {
        throw new Error("storage");
      }
      if (documents !== null && documents !== undefined) {
        if (!documents || typeof documents !== "object" || !Array.isArray(documents.sources) ||
            documents.sources.some(source => typeof source?.repository !== "string" || !source.repository)) {
          throw new Error("storage");
        }
        const slug = `${incomingRepository.owner}/${incomingRepository.repo}`.toLowerCase();
        if (documents.sources.some(source => source.repository.toLowerCase() === slug)) {
          throw new Error("storage");
        }
      }
    } else if (replaceRole && JSON.stringify(normalizeRepository(currentRepository)) !==
               JSON.stringify(normalizeRepository(incomingRepository))) {
      // Callers already check this while holding the same role lock. Check
      // again at the durable boundary so a future caller cannot bypass it.
      const documents = await this.readDocuments();
      const slug = `${incomingRepository.owner}/${incomingRepository.repo}`.toLowerCase();
      if (documents !== null && (!documents || !Array.isArray(documents.sources) ||
          documents.sources.some(source => typeof source?.repository !== "string" ||
            source.repository.toLowerCase() === slug))) {
        throw new Error("storage");
      }
    }
    if (!replaceRole) {
      if (current && !currentRepository) {
        // An ordinary save must never replace a damaged authority with a
        // default or stale role. Recovery requires an explicit replacement.
        throw new Error("storage");
      }
      if (currentRepository && incomingRepository &&
          JSON.stringify(normalizeRepository(currentRepository)) !== JSON.stringify(normalizeRepository(incomingRepository))) {
        // This writer still remembers the old standards role. Keep the role
        // and its repository-bound cache/meta from the current owner; still
        // allow unrelated local fields (activity, drafts, overrides) to land.
        outgoing = {
          ...state,
          settings: { ...state.settings, repository: current.settings.repository },
          cache: current.cache ?? null,
          meta: current.meta ?? state.meta
        };
      }
    }
    // A caller can delete the file between readState() and the final rename.
    // For an ordinary established-authority save, verify the destination is
    // still present immediately before committing. Explicit first
    // establishment/recovery (mustPreserveAuthority === false) is unaffected.
    if (mustPreserveAuthority) {
      try {
        await stat(this.statePath);
      } catch {
        throw new Error("storage");
      }
    }
    const temp = `${this.statePath}.tmp-${process.pid}-${Date.now()}`;
    const payload = JSON.stringify(outgoing, null, 2);
    await writeFile(temp, payload, "utf8");
    await rename(temp, this.statePath);
  }

  // Time Machine history lives in its own atomic file so a large set of
  // snapshots never bloats state.json or slows ordinary settings saves.
  async readHistory() {
    let raw;
    try {
      raw = await readFile(this.historyPath, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return [];
      throw error;
    }
    try {
      const data = JSON.parse(raw);
      const entries = Array.isArray(data) ? data : Array.isArray(data?.entries) ? data.entries : null;
      if (!entries) throw new Error("history entries are missing");
      return entries;
    } catch (error) {
      const backup = join(this.root, `history.corrupt-${Date.now()}.json`);
      try {
        await rename(this.historyPath, backup);
      } catch {
        // ignore backup failure; the next write will replace it
      }
      return { __corrupt: String(error?.message ?? error), __backup: backup, entries: [] };
    }
  }

  async writeHistory(entries) {
    await this.ensure();
    const temp = `${this.historyPath}.tmp-${process.pid}-${Date.now()}`;
    const payload = JSON.stringify({ version: 1, savedAt: nowIso(), entries }, null, 2);
    await writeFile(temp, payload, "utf8");
    await rename(temp, this.historyPath);
  }

  // Team Insights is a local-only observation ledger. It never carries prompt
  // text, search queries or credentials; a damaged file is kept for inspection
  // and the next observation window starts clean.
  async readInsights() {
    let raw;
    try {
      raw = await readFile(this.insightsPath, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("insights root is not an object");
      return data;
    } catch (error) {
      const backup = join(this.root, `insights.corrupt-${Date.now()}.json`);
      try {
        await rename(this.insightsPath, backup);
      } catch {
        // ignore backup failure; the next write will replace it
      }
      return { __corrupt: String(error?.message ?? error), __backup: backup };
    }
  }

  async writeInsights(insights) {
    await this.ensure();
    const temp = `${this.insightsPath}.tmp-${process.pid}-${Date.now()}`;
    const payload = JSON.stringify({ version: 1, savedAt: nowIso(), insights }, null, 2);
    await writeFile(temp, payload, "utf8");
    await rename(temp, this.insightsPath);
  }

  // Context Recipes are local, user-authored presets. They never change the
  // team repository or the synced working copy; a damaged file is kept for
  // inspection and the next save starts from an empty recipe book.
  async readRecipes() {
    let raw;
    try {
      raw = await readFile(this.recipesPath, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("recipes root is not an object");
      return data;
    } catch (error) {
      const backup = join(this.root, `recipes.corrupt-${Date.now()}.json`);
      try {
        await rename(this.recipesPath, backup);
      } catch {
        // ignore backup failure; the next write will replace it
      }
      return { __corrupt: String(error?.message ?? error), __backup: backup };
    }
  }

  async writeRecipes(state) {
    await this.ensure();
    const temp = `${this.recipesPath}.tmp-${process.pid}-${Date.now()}`;
    const payload = JSON.stringify(state, null, 2);
    await writeFile(temp, payload, "utf8");
    await rename(temp, this.recipesPath);
  }

  async loadSeed(repository) {
    let rawManifest;
    try {
      rawManifest = await readFile(join(this.seedDir, MANIFEST_PATH), "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
    const files = { [MANIFEST_PATH]: rawManifest };
    const standardsDir = join(this.seedDir, "standards");
    let names = [];
    try {
      names = (await readdir(standardsDir, { withFileTypes: true }))
        .filter((d) => d.isFile() && d.name.toLowerCase().endsWith(".md"))
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b));
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    for (const name of names) {
      files[`standards/${name}`] = await readFile(join(standardsDir, name), "utf8");
    }
    let snapshot;
    try {
      snapshot = buildSnapshotFromFiles({
        files,
        repository,
        treeSha: "seed",
        etag: null,
        fetchedAt: nowIso()
      });
    } catch {
      return null;
    }
    snapshot.revision = "seed";
    snapshot.treeSha = "seed";
    snapshot.seed = true;
    snapshot.sourceUrl = `https://github.com/${repository.owner}/${repository.repo}`;
    return snapshot;
  }
}

const roleChains = new WeakMap();

// In-memory test stores do not have withRoleLock(). Give all libraries and
// hosts that share such a store the same queue, while real stores use the
// cross-process lock above.
export function withRoleLock(store, task) {
  if (store && typeof store.withRoleLock === "function") return store.withRoleLock(task);
  const previous = roleChains.get(store) ?? Promise.resolve();
  const run = previous.catch(() => {}).then(task);
  const settled = run.then(() => {}, () => {});
  roleChains.set(store, settled);
  return run.finally(() => {
    if (roleChains.get(store) === settled) roleChains.delete(store);
  });
}

export function storedStandardsRepository(raw) {
  const repository = raw?.settings?.repository;
  if (!repository || typeof repository !== "object") return null;
  if (typeof repository.owner !== "string" || typeof repository.repo !== "string") return null;
  const owner = repository.owner.trim();
  const repo = repository.repo.trim();
  return owner && repo ? `${owner}/${repo}`.toLowerCase() : null;
}

export function normalizeStoredState(raw, configured = {}) {
  const root = raw && typeof raw === "object" ? raw : {};
  const settings = normalizeSettings(
    {
      ...configured,
      ...(root.settings ?? {})
    },
    normalizeSettings(configured)
  );
  const cache = root.cache && typeof root.cache === "object" && Array.isArray(root.cache.standards) ? root.cache : null;
  const activity = Array.isArray(root.activity)
    ? root.activity.filter((item) => item && typeof item === "object" && typeof item.message === "string").slice(0, 60)
    : [];
  const drafts = normalizeDrafts(root.drafts);
  return { settings, cache, activity, drafts };
}
