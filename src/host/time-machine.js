// Time Machine — pure snapshot/history model for the Doctor & Time Machine
// view. Snapshots are local-only copies of standards + settings. They never
// contain GitHub tokens, ETags or remote credentials, and restoring one only
// changes this machine until the next sync re-checks GitHub.
import { randomBytes } from "node:crypto";
import {
  ACTIVATIONS,
  ACTIVATION_LABELS,
  LIMITS,
  PRIORITIES,
  PRIORITY_LABELS,
  SCHEMA_VERSION,
  ValidationError,
  effectiveStandards,
  hash,
  isValidId,
  normalizeRepository,
  normalizeSettings,
  normalizeText,
  nowIso,
  repositoryKey,
  safeRepoPath,
  standardFingerprint
} from "./core.js";
import { diffStandardFields, lineDiff } from "./review.js";

export const HISTORY_FORMAT = "onboard-sync-snapshot";
export const HISTORY_FORMAT_VERSION = 1;
export const HISTORY_LIMITS = Object.freeze({
  maxEntries: 24,
  maxLabelChars: 60,
  maxImportBytes: 3 * 1024 * 1024,
  maxEntryBytes: 3 * 1024 * 1024
});

export const HISTORY_KINDS = Object.freeze(["auto", "baseline", "manual", "import", "before-restore"]);
export const HISTORY_KIND_LABELS = Object.freeze({
  auto: "自动同步快照",
  baseline: "基线快照",
  manual: "手动快照",
  import: "导入快照",
  "before-restore": "恢复前存档"
});

const SNAPSHOT_SOURCE_VALUES = new Set(["sync", "seed"]);

function cleanText(value, max = 240) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function isoOrNull(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const ts = Date.parse(value);
  return Number.isFinite(ts) ? new Date(ts).toISOString() : null;
}

function stringList(value, { maxItems = 24, maxLength = 160 } = {}) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    if (typeof item !== "string" && typeof item !== "number") continue;
    const text = cleanText(item, maxLength);
    if (text) out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function snapshotRepositorySlug(repositoryOrEntry) {
  const repository = repositoryOrEntry?.repository ?? repositoryOrEntry;
  return `${String(repository?.owner ?? "").toLowerCase()}/${String(repository?.repo ?? "").toLowerCase()}`;
}

export function normalizeHistoryLabel(value, kind = "manual") {
  const fallback = HISTORY_KIND_LABELS[kind] ?? HISTORY_KIND_LABELS.manual;
  return cleanText(value, HISTORY_LIMITS.maxLabelChars) || fallback;
}

export function makeSnapshotId(now = Date.now()) {
  return `snap-${Number(now).toString(36)}-${randomBytes(3).toString("hex")}`;
}

function freshId(history = [], now = Date.now()) {
  const taken = new Set((history ?? []).map((entry) => entry?.id));
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const id = makeSnapshotId(now + attempt);
    if (!taken.has(id)) return id;
  }
  return `${makeSnapshotId(now)}-${randomBytes(2).toString("hex")}`;
}

function compactManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) return null;
  const text = (value, max) => cleanText(value, max);
  let defaults = {};
  if (manifest.defaults && typeof manifest.defaults === "object" && !Array.isArray(manifest.defaults)) {
    const serialized = JSON.stringify(manifest.defaults);
    if (serialized.length <= 4000) {
      try {
        defaults = JSON.parse(serialized);
      } catch {
        defaults = {};
      }
    }
  }
  return {
    schemaVersion: Number.isFinite(Number(manifest.schemaVersion)) ? Number(manifest.schemaVersion) : SCHEMA_VERSION,
    name: text(manifest.name, 120),
    description: text(manifest.description, 400),
    version: text(manifest.version, 40),
    updated: text(manifest.updated, 40),
    defaults
  };
}

function compactSettings(settings, repository) {
  const normalized = normalizeSettings({
    repository: repository ?? settings?.repository,
    refreshIntervalSeconds: settings?.refreshIntervalSeconds,
    paused: settings?.paused,
    injection: settings?.injection,
    overrides: settings?.overrides
  });
  return {
    repository: normalized.repository,
    refreshIntervalSeconds: normalized.refreshIntervalSeconds,
    paused: normalized.paused,
    injection: {
      enabled: normalized.injection.enabled,
      maxChars: normalized.injection.maxChars,
      contextualMaxChars: normalized.injection.contextualMaxChars
    },
    overrides: normalized.overrides
  };
}

export function countSnapshotStandards(standards, settings = {}) {
  const effective = effectiveStandards({ standards: standards ?? [] }, { overrides: settings?.overrides ?? {} });
  let enabled = 0;
  let always = 0;
  let matching = 0;
  let manual = 0;
  for (const standard of effective) {
    if (!standard.enabled) continue;
    enabled += 1;
    if (standard.effectiveActivation === "always") always += 1;
    else if (standard.effectiveActivation === "matching") matching += 1;
    else manual += 1;
  }
  return { total: (standards ?? []).length, enabled, always, matching, manual };
}

function compactStandard(standard) {
  const workspaces = Array.isArray(standard?.match?.workspaces)
    ? standard.match.workspaces
    : Array.isArray(standard?.workspaces)
      ? standard.workspaces
      : [];
  const canonical = {
    id: standard.id,
    title: cleanText(standard.title, LIMITS.maxTitleChars),
    summary: cleanText(standard.summary, LIMITS.maxSummaryChars),
    rule: cleanText(standard.rule, LIMITS.maxRuleChars),
    category: cleanText(standard.category, 60) || "未分类",
    priority: PRIORITIES.includes(standard.priority) ? standard.priority : "recommended",
    activation: ACTIVATIONS.includes(standard.activation) ? standard.activation : "manual",
    owner: cleanText(standard.owner, 80) || "未指定",
    tags: stringList(standard.tags, { maxItems: 20, maxLength: 32 }),
    match: { workspaces: stringList(workspaces, { maxItems: 24, maxLength: 160 }) },
    checks: stringList(standard.checks, { maxItems: 24, maxLength: 180 }),
    version: cleanText(standard.version, 24) || "1",
    updated: cleanText(standard.updated, 40),
    body: normalizeText(standard.body ?? "")
  };
  const sourcePath = safeRepoPath(standard.sourcePath) ? standard.sourcePath : `standards/${canonical.id}.md`;
  return {
    ...canonical,
    sourcePath,
    fingerprint: /^[0-9a-f]{16,64}$/.test(String(standard.fingerprint ?? "")) ? String(standard.fingerprint) : hash(JSON.stringify(canonical)),
    contentHash: /^[0-9a-f]{16,64}$/.test(String(standard.contentHash ?? "")) ? String(standard.contentHash) : hash(normalizeText(standard.sourceRaw ?? standard.body ?? ""))
  };
}

export function normalizeSnapshotStandard(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const id = cleanText(raw.id, 63);
  if (!isValidId(id)) return null;
  const title = cleanText(raw.title, LIMITS.maxTitleChars + 1);
  const rule = cleanText(raw.rule, LIMITS.maxRuleChars + 1);
  if (!title || title.length > LIMITS.maxTitleChars || !rule || rule.length > LIMITS.maxRuleChars) return null;
  const summary = cleanText(raw.summary, LIMITS.maxSummaryChars + 1);
  if (summary.length > LIMITS.maxSummaryChars) return null;
  const body = normalizeText(raw.body ?? "");
  if (body.length > LIMITS.maxStandardBodyChars) return null;
  const workspaces = raw.match && typeof raw.match === "object" && !Array.isArray(raw.match)
    ? raw.match.workspaces
    : raw.workspaces;
  const canonical = {
    id,
    title,
    summary,
    rule,
    category: cleanText(raw.category, 60) || "未分类",
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : "recommended",
    activation: ACTIVATIONS.includes(raw.activation) ? raw.activation : "manual",
    owner: cleanText(raw.owner, 80) || "未指定",
    tags: stringList(raw.tags, { maxItems: 20, maxLength: 32 }),
    match: { workspaces: stringList(workspaces, { maxItems: 24, maxLength: 160 }) },
    checks: stringList(raw.checks, { maxItems: 24, maxLength: 180 }),
    version: cleanText(raw.version, 24) || "1",
    updated: cleanText(raw.updated, 40),
    body
  };
  if (canonical.activation === "matching" && canonical.match.workspaces.length === 0) return null;
  const sourcePath = safeRepoPath(raw.sourcePath) ? raw.sourcePath : `standards/${id}.md`;
  return {
    ...canonical,
    sourcePath,
    fingerprint: /^[0-9a-f]{16,64}$/.test(String(raw.fingerprint ?? "")) ? String(raw.fingerprint) : hash(JSON.stringify(canonical)),
    contentHash: /^[0-9a-f]{16,64}$/.test(String(raw.contentHash ?? "")) ? String(raw.contentHash) : hash(normalizeText(raw.sourceRaw ?? body))
  };
}

/**
 * Build an immutable-in-practice history entry from the current cache and
 * settings. Throws a ValidationError when there is nothing to snapshot or the
 * body would exceed the per-entry budget.
 */
export function buildHistoryEntry({ cache, settings, kind = "manual", label = "", now, id } = {}) {
  const standardsIn = Array.isArray(cache?.standards) ? cache.standards : [];
  if (!standardsIn.length) {
    throw new ValidationError("尚无可保存的规范快照；请先完成一次同步。");
  }
  const createdAt = isoOrNull(now) ?? nowIso();
  const repository = normalizeRepository(cache.repository ?? settings?.repository ?? {});
  const normalizedKind = HISTORY_KINDS.includes(kind) ? kind : "manual";
  const snapshotSettings = compactSettings(settings ?? { repository }, repository);
  const standards = [];
  const seen = new Set();
  for (const standard of standardsIn) {
    const compact = normalizeSnapshotStandard(compactStandard(standard));
    if (!compact || seen.has(compact.id)) continue;
    seen.add(compact.id);
    standards.push(compact);
  }
  if (!standards.length) throw new ValidationError("当前没有可保存的有效标准，无法创建快照。");
  const entry = {
    id: id && /^[A-Za-z0-9][A-Za-z0-9_-]{5,79}$/.test(String(id)) ? String(id) : freshId([], Date.parse(createdAt) || Date.now()),
    kind: normalizedKind,
    label: normalizeHistoryLabel(label, normalizedKind),
    createdAt,
    capturedAt: createdAt,
    repository: { owner: repository.owner, repo: repository.repo, ref: repository.ref },
    repositoryKey: snapshotRepositorySlug(repository),
    revision: cleanText(cache.revision, 64) || "unknown",
    treeSha: cleanText(cache.treeSha, 64),
    contentRevision: /^[0-9a-f]{6,64}$/.test(String(cache.contentRevision ?? ""))
      ? String(cache.contentRevision)
      : standardFingerprint({ standards }),
    manifest: compactManifest(cache.manifest),
    manifestSource: cache.manifestSource === "manifest" ? "manifest" : "auto",
    manifestFiles: Array.isArray(cache.manifestFiles) ? cache.manifestFiles.filter(safeRepoPath).slice(0, LIMITS.maxFiles) : [],
    standards,
    settings: snapshotSettings,
    counts: countSnapshotStandards(standards, snapshotSettings),
    source: cache.seed ? "seed" : "sync"
  };
  if (Buffer.byteLength(JSON.stringify(entry), "utf8") > HISTORY_LIMITS.maxEntryBytes) {
    throw new ValidationError("当前快照体积过大，超过本机历史单条上限；请精简长正文，或使用导出备份。");
  }
  return entry;
}

export function normalizeHistoryEntry(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const id = String(raw.id ?? "");
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{5,79}$/.test(id)) return null;
  const createdAt = isoOrNull(raw.createdAt ?? raw.capturedAt);
  if (!createdAt) return null;
  let repository;
  try {
    repository = normalizeRepository(raw.repository ?? raw.repositorySlug ?? {});
  } catch {
    return null;
  }
  const standards = [];
  const seen = new Set();
  for (const item of Array.isArray(raw.standards) ? raw.standards : []) {
    const standard = normalizeSnapshotStandard(item);
    if (!standard || seen.has(standard.id)) continue;
    seen.add(standard.id);
    standards.push(standard);
    if (standards.length >= LIMITS.maxFiles) break;
  }
  if (!standards.length) return null;
  const kind = HISTORY_KINDS.includes(raw.kind) ? raw.kind : "manual";
  let settingsSnapshot;
  try {
    settingsSnapshot = compactSettings(raw.settings ?? {}, repository);
  } catch {
    return null;
  }
  const capturedAt = isoOrNull(raw.capturedAt) ?? createdAt;
  const revision = cleanText(raw.revision, 64) || "unknown";
  const entry = {
    id,
    kind,
    label: normalizeHistoryLabel(raw.label, kind),
    createdAt,
    capturedAt,
    repository: { owner: repository.owner, repo: repository.repo, ref: repository.ref },
    repositoryKey: snapshotRepositorySlug(repository),
    revision,
    treeSha: cleanText(raw.treeSha, 64),
    contentRevision: /^[0-9a-f]{6,64}$/.test(String(raw.contentRevision ?? ""))
      ? String(raw.contentRevision)
      : standardFingerprint({ standards }),
    manifest: compactManifest(raw.manifest),
    manifestSource: raw.manifestSource === "manifest" ? "manifest" : "auto",
    manifestFiles: Array.isArray(raw.manifestFiles) ? raw.manifestFiles.filter(safeRepoPath).slice(0, LIMITS.maxFiles) : [],
    standards,
    settings: settingsSnapshot,
    counts: countSnapshotStandards(standards, settingsSnapshot),
    source: SNAPSHOT_SOURCE_VALUES.has(raw.source) ? raw.source : "sync"
  };
  const importedAt = isoOrNull(raw.importedAt);
  if (importedAt) entry.importedAt = importedAt;
  return entry;
}

export function normalizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const entries = [];
  for (const item of raw) {
    const entry = normalizeHistoryEntry(item);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    entries.push(entry);
  }
  entries.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return entries.slice(0, HISTORY_LIMITS.maxEntries);
}

/**
 * Append an entry (newest first), enforcing unique ids and the 24-entry cap.
 * `dedupeAuto` skips an automatic snapshot when the same repository content was
 * already captured by an earlier automatic entry; a return to older content is
 * still recorded as long as its contentRevision differs from every auto entry.
 */
export function addHistoryEntry(history, entry, { dedupeAuto = false, protectIds = [], evictProtected = false } = {}) {
  const normalized = normalizeHistoryEntry(entry);
  if (!normalized) throw new ValidationError("快照数据不完整或已损坏，无法写入历史。");
  const base = normalizeHistory(history);
  if (
    dedupeAuto &&
    normalized.kind === "auto" &&
    base.some((item) => item.kind === "auto" && item.repositoryKey === normalized.repositoryKey && item.contentRevision === normalized.contentRevision)
  ) {
    return { history: base, entry: normalized, duplicate: true, evicted: [] };
  }
  const previousIds = new Set(base.map((item) => item.id));
  const ranked = [normalized, ...base.filter((item) => item.id !== normalized.id)]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  let merged = ranked;
  if (ranked.length > HISTORY_LIMITS.maxEntries) {
    // Restoring an old snapshot may need to add a "before-restore" safety copy
    // while the target snapshot itself sits at the eviction edge. Never evict a
    // protected id (the restored target / the freshly added entry); drop the
    // oldest removable entries instead.
    const protectedSet = new Set(protectIds.filter(Boolean));
    protectedSet.add(normalized.id);
    const overflow = ranked.length - HISTORY_LIMITS.maxEntries;
    const evict = new Set(
      ranked
        .filter((item) => !protectedSet.has(item.id))
        .slice(-overflow)
        .map((item) => item.id)
    );
    // Explicit user actions (create / import) must still land at the 24-entry
    // cap even when every existing slot is protected. Fall back to the oldest
    // non-new entries so the new snapshot is never silently truncated later.
    // Automatic captures and before-restore copies do not opt in: they skip
    // instead, keeping protected snapshots intact.
    if (evictProtected && evict.size < overflow) {
      const extra = ranked
        .filter((item) => item.id !== normalized.id && !evict.has(item.id))
        .slice(-(overflow - evict.size))
        .map((item) => item.id);
      for (const id of extra) evict.add(id);
    }
    merged = ranked.filter((item) => !evict.has(item.id));
  }
  const keptIds = new Set(merged.map((item) => item.id));
  const evicted = [...previousIds].filter((id) => !keptIds.has(id));
  return { history: merged, entry: normalized, duplicate: false, evicted };
}

export function describeHistoryEntry(entry, { current = false, currentCache = null } = {}) {
  const normalized = entry?.standards ? entry : normalizeHistoryEntry(entry);
  if (!normalized) return null;
  return {
    id: normalized.id,
    kind: normalized.kind,
    kindLabel: HISTORY_KIND_LABELS[normalized.kind] ?? normalized.kind,
    label: normalized.label,
    createdAt: normalized.createdAt,
    capturedAt: normalized.capturedAt,
    importedAt: normalized.importedAt ?? null,
    repository: normalized.repository,
    repositoryKey: normalized.repositoryKey,
    revision: normalized.revision,
    contentRevision: normalized.contentRevision,
    counts: normalized.counts,
    settings: normalized.settings,
    manifestSource: normalized.manifestSource,
    manifestFilesCount: normalized.manifestFiles.length,
    totalStandards: normalized.standards.length,
    sizeBytes: Buffer.byteLength(JSON.stringify(normalized), "utf8"),
    source: normalized.source,
    current,
    restoredFrom: currentCache?.restoredFrom ?? null,
    restoredAt: currentCache?.restoredAt ?? null
  };
}

export function publicSnapshotStandards(entry) {
  const standards = Array.isArray(entry?.standards) ? entry.standards : [];
  return standards.map((standard) => ({
    id: standard.id,
    title: standard.title,
    summary: standard.summary,
    rule: standard.rule,
    category: standard.category,
    priority: standard.priority,
    priorityLabel: PRIORITY_LABELS[standard.priority] ?? standard.priority,
    activation: standard.activation,
    activationLabel: ACTIVATION_LABELS[standard.activation] ?? standard.activation,
    owner: standard.owner,
    tags: standard.tags,
    workspaces: standard.match.workspaces,
    checks: standard.checks,
    version: standard.version,
    updated: standard.updated,
    sourcePath: standard.sourcePath
  }));
}

function overrideLabel(override) {
  if (!override) return "无覆盖";
  const parts = [];
  if (typeof override.enabled === "boolean") parts.push(override.enabled ? "启用" : "停用");
  if (ACTIVATIONS.includes(override.activation)) parts.push(ACTIVATION_LABELS[override.activation] ?? override.activation);
  return parts.join(" · ") || "无覆盖";
}

function configDisplay(key, value) {
  if (key === "refreshIntervalSeconds") return `${value} 秒`;
  if (key === "paused") return value ? "已暂停" : "运行中";
  if (key === "injection.enabled") return value ? "开启" : "关闭";
  if (key === "injection.maxChars" || key === "injection.contextualMaxChars") return `${value} 字符`;
  return String(value);
}

function configChanges(before, after) {
  const left = before?.settings ?? {};
  const right = after?.settings ?? {};
  const rows = [
    ["refreshIntervalSeconds", "自动刷新间隔", left.refreshIntervalSeconds, right.refreshIntervalSeconds],
    ["paused", "自动刷新", left.paused, right.paused],
    ["injection.enabled", "上下文注入", left.injection?.enabled, right.injection?.enabled],
    ["injection.maxChars", "常驻注入预算", left.injection?.maxChars, right.injection?.maxChars],
    ["injection.contextualMaxChars", "场景注入预算", left.injection?.contextualMaxChars, right.injection?.contextualMaxChars]
  ];
  const changes = [];
  for (const [key, label, beforeValue, afterValue] of rows) {
    if (JSON.stringify(beforeValue ?? null) === JSON.stringify(afterValue ?? null)) continue;
    changes.push({
      key,
      label,
      before: configDisplay(key, beforeValue),
      after: configDisplay(key, afterValue)
    });
  }
  const beforeOverrides = left.overrides ?? {};
  const afterOverrides = right.overrides ?? {};
  const ids = [...new Set([...Object.keys(beforeOverrides), ...Object.keys(afterOverrides)])].sort();
  const overrides = [];
  for (const id of ids) {
    if (JSON.stringify(beforeOverrides[id] ?? null) === JSON.stringify(afterOverrides[id] ?? null)) continue;
    overrides.push({
      id,
      before: beforeOverrides[id] ?? null,
      after: afterOverrides[id] ?? null,
      beforeLabel: overrideLabel(beforeOverrides[id]),
      afterLabel: overrideLabel(afterOverrides[id])
    });
  }
  return { changes, overrides };
}

/**
 * Compare a historical snapshot (`before`) with the current state (`after`).
 * Metadata uses the Review Room field specs; bodies use the shared line diff;
 * settings differences are listed separately so UI can show both layers.
 */
export function compareSnapshots(before, after) {
  if (!before || !after || !Array.isArray(before.standards) || !Array.isArray(after.standards)) {
    throw new ValidationError("缺少可对比的快照数据。");
  }
  const beforeMap = new Map(before.standards.map((standard) => [standard.id, standard]));
  const afterMap = new Map(after.standards.map((standard) => [standard.id, standard]));
  const added = [];
  const updated = [];
  const removed = [];
  let unchanged = 0;
  for (const standard of after.standards) {
    const previous = beforeMap.get(standard.id);
    if (!previous) {
      added.push({
        id: standard.id,
        title: standard.title,
        summary: standard.summary,
        rule: standard.rule,
        priority: standard.priority,
        activation: standard.activation,
        owner: standard.owner,
        version: standard.version,
        sourcePath: standard.sourcePath
      });
      continue;
    }
    const fields = diffStandardFields(previous, standard);
    const rawBodyDiff = lineDiff(previous.body ?? "", standard.body ?? "");
    const bodyChanged = rawBodyDiff.added > 0 || rawBodyDiff.removed > 0;
    if (!fields.length && !bodyChanged) {
      unchanged += 1;
      continue;
    }
    updated.push({
      id: standard.id,
      title: standard.title,
      sourcePath: standard.sourcePath,
      priority: standard.priority,
      activation: standard.activation,
      fields,
      body: {
        changed: bodyChanged,
        hunks: rawBodyDiff.hunks,
        added: rawBodyDiff.added,
        removed: rawBodyDiff.removed,
        truncated: rawBodyDiff.truncated,
        fallback: rawBodyDiff.fallback
      }
    });
  }
  for (const standard of before.standards) {
    if (afterMap.has(standard.id)) continue;
    removed.push({
      id: standard.id,
      title: standard.title,
      summary: standard.summary,
      rule: standard.rule,
      priority: standard.priority,
      activation: standard.activation,
      owner: standard.owner,
      version: standard.version,
      sourcePath: standard.sourcePath
    });
  }
  const config = configChanges(before, after);
  const summary = {
    added: added.length,
    updated: updated.length,
    removed: removed.length,
    unchanged,
    bodyChanged: updated.filter((item) => item.body.changed).length,
    config: config.changes.length + config.overrides.length
  };
  return {
    changed: summary.added + summary.updated + summary.removed + summary.config > 0,
    added,
    updated,
    removed,
    unchanged,
    config,
    summary
  };
}

function appendImportMarker(label) {
  const base = normalizeHistoryLabel(label, "import");
  if (base.includes("（导入）")) return base.slice(0, HISTORY_LIMITS.maxLabelChars);
  return `${base.slice(0, HISTORY_LIMITS.maxLabelChars - 4)}（导入）`;
}

/**
 * Validate an exported snapshot file and convert it into a fresh history entry
 * of kind "import". Repository identity must match the currently configured
 * owner/repo (case-insensitive); ref differences are allowed because a snapshot
 * is a local point-in-time copy, not a branch switch.
 */
export function parseImportBundle(text, { repository, now = nowIso(), id, existingIds = [] } = {}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new ValidationError("请选择要导入的快照 JSON 文件。");
  }
  if (Buffer.byteLength(text, "utf8") > HISTORY_LIMITS.maxImportBytes) {
    throw new ValidationError("快照文件超过 3 MiB 上限，已拒绝导入。");
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ValidationError("快照文件不是有效的 JSON。");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ValidationError("快照文件结构不正确。");
  }
  if (parsed.format !== HISTORY_FORMAT) {
    throw new ValidationError("这不是同频导出的快照文件（format 标识不匹配）。");
  }
  if (parsed.formatVersion !== HISTORY_FORMAT_VERSION) {
    throw new ValidationError(`不支持的快照格式版本（${String(parsed.formatVersion ?? "未知")}）；当前仅支持版本 ${HISTORY_FORMAT_VERSION}。`);
  }
  const snapshot = parsed.snapshot;
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    throw new ValidationError("快照文件缺少 snapshot 数据。");
  }
  let sourceRepo;
  try {
    sourceRepo = normalizeRepository(snapshot.repository ?? {});
  } catch {
    throw new ValidationError("快照文件中的仓库信息无效。");
  }
  let currentRepo;
  try {
    currentRepo = normalizeRepository(repository ?? {});
  } catch {
    throw new ValidationError("当前配置的仓库无效，无法校验导入快照。");
  }
  const sourceSlug = snapshotRepositorySlug(sourceRepo);
  const currentSlug = snapshotRepositorySlug(currentRepo);
  if (sourceSlug !== currentSlug) {
    throw new ValidationError(`快照属于 ${sourceSlug}，与当前配置仓库 ${currentSlug} 不一致；为避免误恢复，已拒绝导入。`);
  }
  const existing = new Set(existingIds);
  let nextId = id;
  if (!nextId) {
    const seed = Date.parse(now) || Date.now();
    nextId = freshId([...existing].map((value) => ({ id: value })), seed);
  }
  if (existing.has(nextId)) throw new ValidationError("导入失败：快照标识冲突，请重试。");
  const createdAt = isoOrNull(now) ?? nowIso();
  const originalCreatedAt = isoOrNull(snapshot.createdAt) ?? createdAt;
  const candidate = normalizeHistoryEntry({
    ...snapshot,
    id: nextId,
    kind: "import",
    label: appendImportMarker(snapshot.label),
    createdAt,
    capturedAt: originalCreatedAt,
    importedAt: createdAt,
    repository: { owner: currentRepo.owner, repo: currentRepo.repo, ref: currentRepo.ref }
  });
  if (!candidate) {
    throw new ValidationError("快照内容不完整或已损坏（标准字段、设置或时间无效），无法导入。");
  }
  return candidate;
}

export function exportSnapshotBundle(entry, { now = nowIso() } = {}) {
  const normalized = normalizeHistoryEntry(entry);
  if (!normalized) throw new ValidationError("要导出的快照已损坏或不存在。");
  return {
    format: HISTORY_FORMAT,
    formatVersion: HISTORY_FORMAT_VERSION,
    exportedAt: isoOrNull(now) ?? nowIso(),
    snapshot: normalized
  };
}

export function exportSnapshotFilename(entry) {
  const slug = snapshotRepositorySlug(entry).replace(/[^a-z0-9._-]+/gi, "-");
  const revision = cleanText(entry?.revision, 16).replace(/[^a-z0-9._-]+/gi, "-") || "snapshot";
  const stamp = String(entry?.createdAt ?? nowIso()).slice(0, 19).replace(/[:T]/g, "").replace(/-/g, "").slice(0, 12);
  return `onboard-snapshot-${slug}-${revision}-${stamp}.json`;
}

function restoredSourceUrl(repository) {
  const base = `https://github.com/${repository.owner}/${repository.repo}`;
  return repository.ref === "auto" ? base : `${base}/tree/${String(repository.ref).split("/").map(encodeURIComponent).join("/")}`;
}

/**
 * Build a cache compatible with the rest of the host from a snapshot. The
 * current settings.repository is kept so restoring never silently switches the
 * configured branch or repository; the next refresh revalidates against GitHub.
 */
export function applyRestoredSnapshot(entry, settings, { restoreSettings = false, now = nowIso() } = {}) {
  const normalized = normalizeHistoryEntry(entry);
  if (!normalized) throw new ValidationError("要恢复的快照已损坏或不存在。");
  const at = isoOrNull(now) ?? nowIso();
  const currentSettings = normalizeSettings(settings ?? {});
  if (snapshotRepositorySlug(currentSettings.repository) !== normalized.repositoryKey) {
    throw new ValidationError(`快照属于 ${normalized.repositoryKey}，与当前配置仓库 ${snapshotRepositorySlug(currentSettings.repository)} 不一致，无法恢复。`);
  }
  const currentRepo = normalizeRepository(currentSettings.repository);
  const standards = normalized.standards.map((standard, index) => ({
    ...standard,
    match: { workspaces: [...standard.match.workspaces] },
    order: index,
    enabled: true,
    effectiveActivation: standard.activation,
    overridden: false,
    override: {}
  }));
  const cache = {
    schemaVersion: SCHEMA_VERSION,
    repository: currentRepo,
    repositoryKey: repositoryKey(currentRepo),
    fetchedAt: at,
    treeSha: normalized.treeSha || normalized.revision,
    revision: normalized.revision,
    etag: null,
    manifest: normalized.manifest ?? {
      schemaVersion: SCHEMA_VERSION,
      name: "",
      description: "",
      version: "",
      updated: "",
      defaults: {}
    },
    manifestSource: normalized.manifestSource,
    manifestFiles: [...normalized.manifestFiles],
    standards,
    contentRevision: normalized.contentRevision || standardFingerprint({ standards }),
    warnings: ["已从本机历史快照恢复；下一次同步会重新校验 GitHub 远端。"],
    seed: false,
    sourceUrl: restoredSourceUrl(currentRepo),
    restoredFrom: normalized.id,
    restoredAt: at
  };
  const nextSettings = restoreSettings
    ? normalizeSettings({
        ...currentSettings,
        repository: currentRepo,
        refreshIntervalSeconds: normalized.settings.refreshIntervalSeconds,
        paused: normalized.settings.paused,
        injection: normalized.settings.injection,
        overrides: normalized.settings.overrides
      })
    : { ...currentSettings, repository: currentRepo, injection: { ...currentSettings.injection }, overrides: { ...currentSettings.overrides } };
  return { cache, settings: nextSettings };
}

export function buildCurrentView({ cache, settings, now = nowIso(), id = "current", label = "当前状态" } = {}) {
  if (!cache || !Array.isArray(cache.standards) || !cache.standards.length) return null;
  return buildHistoryEntry({ cache, settings, kind: "manual", label, now, id });
}
