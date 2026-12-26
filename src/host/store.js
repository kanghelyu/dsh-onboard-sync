// Local persistence for Onboard Sync: one atomic state file plus a read-only
// bundled seed snapshot that makes first launch (and offline demos) useful.
import { mkdir, open, readFile, readdir, rename, writeFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { closeSync, existsSync, openSync, renameSync, statSync, unlinkSync } from 'node:fs';
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSnapshotFromFiles, MANIFEST_PATH, normalizeSettings, nowIso } from "./core.js";
import { normalizeDrafts } from "./authoring.js";

const SEED_DIRS = [
  fileURLToPath(new URL("../seed", import.meta.url)),
  fileURLToPath(new URL("../../seed", import.meta.url))
];
export const SEED_DIR = SEED_DIRS.find((dir) => existsSync(join(dir, ".onboard-sync.json"))) ?? SEED_DIRS[0];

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
    const lock = `${this.documentsPath}.lock`;
    let created = false;
    try {
      const handle = await open(tmp, 'wx', 0o600);
      created = true;
      try { await handle.writeFile(JSON.stringify(data)); }
      finally { await handle.close(); }
      // A second DSH host may share this directory. Only serialize the
      // compare-and-swap, never network I/O or the large temporary write.
      const fd = openSync(lock, 'wx', 0o600);
      try {
        if (this.documentStamp() !== expectedStamp) throw new Error('storage');
        renameSync(tmp, this.documentsPath);
        created = false;
        return this.documentStamp();
      } finally {
        closeSync(fd);
        unlinkSync(lock);
      }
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
      // Never lose settings/cache silently: keep a dated copy for inspection.
      const backup = join(this.root, `state.corrupt-${Date.now()}.json`);
      try {
        await rename(this.statePath, backup);
      } catch {
        // ignore backup failure; the next write will replace it
      }
      return { __corrupt: String(error?.message ?? error), __backup: backup };
    }
  }

  async writeState(state) {
    await this.ensure();
    const temp = `${this.statePath}.tmp-${process.pid}-${Date.now()}`;
    const payload = JSON.stringify(state, null, 2);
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
