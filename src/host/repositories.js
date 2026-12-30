// Repository workspaces for Onboard Sync.
//
// A workspace is an isolated OnboardStore directory with its own standards,
// drafts, history, insights, recipes and document library. The primary
// workspace keeps its legacy files at the data root; every additional
// repository lives under repositories/<owner__repo>. No standards or document
// rows are shared between workspaces.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { normalizeRepository } from "./core.js";
import { OnboardStore } from "./store.js";

const VERSION = 1;
const MAX_REPOSITORIES = 32;

export function repositorySlug(repository) {
  const value = typeof repository === "string" ? repository : `${repository?.owner ?? ""}/${repository?.repo ?? ""}`;
  return value.trim().toLowerCase();
}

export function workspaceDirectoryName(key) {
  return `repositories/${repositorySlug(key).replace(/[^a-z0-9._-]+/g, "__")}`;
}

export function publicRepositoryEntry(entry, activeKey = "") {
  return {
    key: entry.key,
    repository: { ...entry.repository },
    kind: entry.kind,
    primary: Boolean(entry.primary),
    active: entry.key === activeKey,
    addedAt: entry.addedAt,
    lastUsedAt: entry.lastUsedAt
  };
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== "object") throw new Error("invalid repository registry entry");
  const repository = normalizeRepository(raw.repository);
  const key = repositorySlug(repository);
  if (raw.key && repositorySlug(raw.key) !== key) throw new Error("repository registry key mismatch");
  const kind = raw.kind === "documents" ? "documents" : "standards";
  const primary = Boolean(raw.primary);
  assertRepositoryKey(key);
  // The directory is derived from the validated key, never trusted from the
  // registry file. This makes path traversal or two repositories sharing one
  // workspace impossible even if repositories.json is edited by hand.
  const dir = primary ? null : workspaceDirectoryName(key);
  if (!primary && raw.dir !== undefined && raw.dir !== dir) {
    throw new Error("invalid repository workspace directory");
  }
  return {
    key,
    repository,
    kind,
    primary,
    dir,
    addedAt: typeof raw.addedAt === "string" ? raw.addedAt : new Date().toISOString(),
    lastUsedAt: typeof raw.lastUsedAt === "string" ? raw.lastUsedAt : new Date().toISOString()
  };
}

export class RepositoryRegistry {
  constructor(root) {
    this.root = resolve(root);
    this.path = join(this.root, "repositories.json");
    this.entries = [];
    this.activeKey = "";
    this.initialized = false;
  }

  async load() {
    let text;
    try {
      text = await readFile(this.path, "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") {
        this.entries = [];
        this.activeKey = "";
        this.initialized = false;
        return this;
      }
      throw error;
    }
    let raw;
    try {
      raw = JSON.parse(text);
    } catch {
      throw new Error("Repository registry is corrupted; restore repositories.json before switching repositories.");
    }
    if (!raw || raw.version !== VERSION || !Array.isArray(raw.repositories) || raw.repositories.length > MAX_REPOSITORIES) {
      throw new Error("Repository registry has an unsupported format.");
    }
    if (raw.repositories.filter(entry => Boolean(entry?.primary)).length !== 1) {
      throw new Error("Repository registry must have exactly one primary workspace.");
    }
    const entries = raw.repositories.map(normalizeEntry);
    if (new Set(entries.map(entry => entry.key)).size !== entries.length) {
      throw new Error("Repository registry contains duplicate repositories.");
    }
    if (!entries.some(entry => entry.primary)) throw new Error("Repository registry has no primary workspace.");
    const activeKey = repositorySlug(raw.active || "");
    if (!entries.some(entry => entry.key === activeKey)) {
      throw new Error("Repository registry active repository is missing.");
    }
    this.entries = entries;
    this.activeKey = activeKey;
    this.initialized = true;
    return this;
  }

  async save() {
    await mkdir(this.root, { recursive: true });
    const payload = {
      version: VERSION,
      updatedAt: new Date().toISOString(),
      active: this.activeKey || this.entries[0]?.key || "",
      repositories: this.entries.map(entry => ({
        key: entry.key,
        repository: entry.repository,
        kind: entry.kind,
        primary: Boolean(entry.primary),
        ...(entry.primary ? {} : { dir: entry.dir }),
        addedAt: entry.addedAt,
        lastUsedAt: entry.lastUsedAt
      }))
    };
    const tmp = `${this.path}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
    await writeFile(tmp, `${JSON.stringify(payload, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
    await rename(tmp, this.path);
  }

  // First run: keep the existing standards repository at the data root and
  // promote every already-enrolled document source into its own workspace.
  async bootstrap({ repository, documentSources = [] }) {
    if (this.initialized) return this;
    const now = new Date().toISOString();
    const primaryRepo = normalizeRepository(repository);
    const entries = [{
      key: repositorySlug(primaryRepo),
      repository: primaryRepo,
      kind: "standards",
      primary: true,
      dir: null,
      addedAt: now,
      lastUsedAt: now
    }];
    for (const source of documentSources) {
      try {
        const repo = normalizeRepository({ slug: source.repository, ref: source.branch || "main" });
        const key = repositorySlug(repo);
        if (entries.some(entry => entry.key === key)) continue;
        entries.push({
          key,
          repository: repo,
          kind: "documents",
          primary: false,
          dir: workspaceDirectoryName(key),
          addedAt: now,
          lastUsedAt: now
        });
      } catch {
        // Ignore a malformed legacy document row here; DocumentLibrary already
        // reports its own storage issue and must not block standards access.
      }
    }
    this.entries = entries.slice(0, MAX_REPOSITORIES);
    this.activeKey = entries[0].key;
    this.initialized = true;
    await this.save();
    return this;
  }

  entry(key) {
    const slug = repositorySlug(key);
    return this.entries.find(item => item.key === slug) || null;
  }

  activeEntry() {
    return this.entry(this.activeKey);
  }

  rootFor(entry) {
    if (!entry) return this.root;
    return entry.primary ? this.root : resolve(this.root, entry.dir);
  }

  list() {
    return [...this.entries]
      .sort((a, b) => {
        if (a.key === this.activeKey) return -1;
        if (b.key === this.activeKey) return 1;
        return String(b.lastUsedAt).localeCompare(String(a.lastUsedAt));
      })
      .map(entry => publicRepositoryEntry(entry, this.activeKey));
  }

  async setActive(key) {
    const entry = this.entry(key);
    if (!entry) throw new Error("该仓库不在仓库列表中。");
    entry.lastUsedAt = new Date().toISOString();
    this.activeKey = entry.key;
    await this.save();
    return entry;
  }

  async add({ repository, kind = "standards", activate = false, touch = true }) {
    const normalized = normalizeRepository(repository);
    const key = repositorySlug(normalized);
    assertRepositoryKey(key);
    let entry = this.entry(key);
    if (entry) {
      if (entry.kind === "documents" && kind === "standards") {
        const error = new Error("该仓库已是只读文档仓库；请在文档库中管理它，或直接切换到该仓库查看文档。");
        error.code = "repository_document_source";
        throw error;
      }
      // Re-adding is an explicit refresh of the selected ref.
      entry.repository = normalized;
      if (touch) entry.lastUsedAt = new Date().toISOString();
      if (activate) this.activeKey = entry.key;
      await this.save();
      return { entry, created: false };
    }
    if (this.entries.length >= MAX_REPOSITORIES) throw new Error(`仓库列表最多保留 ${MAX_REPOSITORIES} 个仓库。`);
    entry = {
      key,
      repository: normalized,
      kind: kind === "documents" ? "documents" : "standards",
      primary: false,
      dir: workspaceDirectoryName(key),
      addedAt: new Date().toISOString(),
      lastUsedAt: new Date().toISOString()
    };
    this.entries.push(entry);
    if (activate) this.activeKey = entry.key;
    await this.save();
    return { entry, created: true };
  }

  // Explicitly promote an enrolled read-only documents repository to a
  // standards workspace after a reviewed snapshot has been published. The
  // workspace directory, addedAt and its place in the switcher are preserved.
  // Callers must first remove that repository's document rows from the target
  // workspace (the role lock otherwise (correctly) sees a dual-role conflict).
  async convertToStandards(key, repository = null) {
    const entry = this.entry(key);
    if (!entry) throw new Error("该仓库不在仓库列表中。");
    if (entry.kind !== "standards") {
      entry.kind = "standards";
    }
    if (repository) entry.repository = normalizeRepository(repository);
    entry.lastUsedAt = new Date().toISOString();
    await this.save();
    return entry;
  }

  // A document added through the existing document library becomes a
  // first-class repository workspace immediately, so the switcher can list it
  // before the next restart.
  async noteDocumentSource({ repository, branch }) {
    if (!this.initialized) return null;
    try {
      const normalized = normalizeRepository({ slug: repository, ref: branch || "main" });
      const key = repositorySlug(normalized);
      const existing = this.entry(key);
      if (existing) {
        if (existing.kind === "standards") return existing;
        if (existing.repository.ref !== normalized.ref) {
          existing.repository = normalized;
          await this.save();
        }
        return existing;
      }
      const { entry } = await this.add({ repository: normalized, kind: "documents", activate: false });
      return entry;
    } catch {
      return null;
    }
  }

  async remove(key) {
    const slug = repositorySlug(key);
    const entry = this.entry(slug);
    if (!entry) throw new Error("该仓库不在仓库列表中。");
    if (entry.primary) throw new Error("主仓库不能从列表中移除。");
    if (entry.key === this.activeKey) throw new Error("当前仓库不能移除；请先切换到其他仓库。");
    this.entries = this.entries.filter(item => item.key !== slug);
    await this.save();
    return true;
  }
}

function assertRepositoryKey(key) {
  if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/[a-z0-9_][a-z0-9._-]{0,99}$/.test(key)) {
    throw new Error("仓库地址格式不正确，应为 owner/repo。");
  }
}

// Copy cached document rows that belong to the target repository out of the
// workspace being left, so a repo's files never remain visible under another
// repository. Target rows win if both workspaces already contain the source.
export async function moveDocumentsBetweenWorkspaces({ fromStore, toStore, slug }) {
  if (!fromStore || !toStore || fromStore === toStore) return 0;
  if (resolve(fromStore.root) === resolve(toStore.root)) return 0;
  const fromRaw = await fromStore.readDocuments?.();
  const rows = Array.isArray(fromRaw?.sources) ? fromRaw.sources : [];
  const moving = rows.filter(row => repositorySlug(row?.repository) === slug);
  if (!moving.length) return 0;
  // readDocuments() returns null for a missing file and throws when the file
  // exists but is damaged. Never overwrite a damaged target with a fresh list;
  // fail the switch so the original workspace remains available for review.
  const toRaw = await toStore.readDocuments?.();
  const targetRows = Array.isArray(toRaw?.sources) ? toRaw.sources : [];
  const sourceKey = row => `${repositorySlug(row.repository)}@${row.branch || "main"}`;
  const existing = new Set(targetRows.map(sourceKey));
  const additions = moving.filter(row => !existing.has(sourceKey(row)));
  if (additions.length) {
    await toStore.ensure();
    await toStore.writeDocuments(
      { version: 1, sources: [...targetRows, ...additions] },
      toStore.documentStamp?.()
    );
  }
  const remaining = rows.filter(row => repositorySlug(row?.repository) !== slug);
  await fromStore.writeDocuments({ version: 1, sources: remaining }, fromStore.documentStamp?.());
  return moving.length;
}

// Legacy Onboard Sync kept all enrolled document repositories in one
// documents.json at the data root. On first boot in repository-workspace mode
// each enrolled source becomes its own workspace, so move each row to the
// workspace that owns it before the UI starts. Calling this again is safe and
// also repairs a crash that happened between adding a source and switching to
// its new workspace.
export async function distributeLegacyDocuments({ root, registry }) {
  if (!registry?.initialized) return 0;
  const primaryStore = new OnboardStore(root);
  let moved = 0;
  const failures = [];
  for (const entry of registry.entries.filter(item => !item.primary && item.kind === "documents")) {
    try {
      const targetStore = new OnboardStore(registry.rootFor(entry));
      await targetStore.ensure();
      moved += await moveDocumentsBetweenWorkspaces({
        fromStore: primaryStore,
        toStore: targetStore,
        slug: entry.key
      });
    } catch (error) {
      // A damaged or unwritable document workspace must not prevent the
      // standards workspace from loading. Record the failed migration rather
      // than pretending the rows moved; the affected Documents tab reports
      // its own storage error.
      failures.push({ key: entry.key, message: String(error?.message ?? error) });
    }
  }
  if (failures.length) {
    console.warn(`[onboard-sync] document workspace migration incomplete: ${failures.map(item => `${item.key}: ${item.message}`).join("; ")}`);
  }
  return moved;
}
