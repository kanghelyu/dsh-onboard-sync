import test from "node:test";
import assert from "node:assert/strict";
import {
  HISTORY_FORMAT,
  HISTORY_FORMAT_VERSION,
  HISTORY_KINDS,
  HISTORY_KIND_LABELS,
  HISTORY_LIMITS,
  addHistoryEntry,
  applyRestoredSnapshot,
  buildCurrentView,
  buildHistoryEntry,
  compareSnapshots,
  countSnapshotStandards,
  describeHistoryEntry,
  exportSnapshotBundle,
  exportSnapshotFilename,
  normalizeHistory,
  normalizeHistoryEntry,
  normalizeHistoryLabel,
  parseImportBundle,
  snapshotRepositorySlug
} from "../src/host/time-machine.js";
import { normalizeSettings } from "../src/host/core.js";

const NOW = "2026-12-21T06:00:00.000Z";
const REPO = { owner: "KangHeLyu", repo: "dsh-onboard-sync-standards", ref: "main" };

function standard(overrides = {}) {
  return {
    id: "release-checklist",
    title: "发布前检查",
    summary: "发布前核对版本、变更与回滚",
    rule: "发布前必须核对版本号、变更记录与回滚方式。",
    category: "发布",
    priority: "core",
    activation: "always",
    owner: "平台组",
    tags: ["发布", "检查"],
    match: { workspaces: [] },
    checks: ["核对版本号", "核对变更记录"],
    version: "1.2",
    updated: "2026-12-20",
    body: "# 发布前检查\n\n发布前逐项确认。\n",
    sourcePath: "standards/release-checklist.md",
    fingerprint: "a".repeat(24),
    contentHash: "b".repeat(24),
    ...overrides
  };
}

function settings(overrides = {}) {
  return normalizeSettings({
    repository: REPO,
    refreshIntervalSeconds: 300,
    paused: false,
    injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 },
    overrides: {},
    ...overrides
  });
}

function cache(standards = [standard()], overrides = {}) {
  return {
    schemaVersion: 1,
    repository: REPO,
    repositoryKey: "kanghelyu/dsh-onboard-sync-standards@main",
    revision: "c26e832",
    treeSha: "d".repeat(40),
    manifest: { schemaVersion: 1, name: "团队标准", description: "", version: "1.2.0", updated: "2026-12-20", defaults: {}, entries: [] },
    manifestSource: "manifest",
    manifestFiles: ["standards/release-checklist.md"],
    standards,
    contentRevision: "deadbeef",
    warnings: [],
    seed: false,
    sourceUrl: "https://github.com/KangHeLyu/dsh-onboard-sync-standards/tree/main",
    ...overrides
  };
}

function entry(overrides = {}) {
  return buildHistoryEntry({ cache: cache(), settings: settings(), kind: "manual", label: "发布前基线", now: NOW, ...overrides });
}

test("buildHistoryEntry stores a self-contained snapshot without credentials", () => {
  const snapshot = buildHistoryEntry({
    cache: { ...cache(), token: "ghp_super_secret", etag: "W/secret" },
    settings: { ...settings(), token: "ghp_super_secret", accessToken: "ghp_super_secret" },
    kind: "baseline",
    label: "发布前基线",
    now: NOW,
    id: "snap-release-0001"
  });
  const text = JSON.stringify(snapshot);
  assert.equal(text.includes("ghp_super_secret"), false);
  assert.equal(text.includes("W/secret"), false);
  assert.equal(snapshot.id, "snap-release-0001");
  assert.equal(snapshot.kind, "baseline");
  assert.equal(snapshot.label, "发布前基线");
  assert.equal(snapshot.createdAt, NOW);
  assert.equal(snapshot.repository.owner, "KangHeLyu");
  assert.equal(snapshot.repositoryKey, "kanghelyu/dsh-onboard-sync-standards");
  assert.equal(snapshot.settings.repository.ref, "main");
  assert.equal(snapshot.standards.length, 1);
  assert.equal(snapshot.standards[0].body, "# 发布前检查\n\n发布前逐项确认。");
  assert.equal(snapshot.manifest.entries, undefined);
  assert.equal(snapshot.counts.total, 1);
  assert.equal(snapshot.counts.enabled, 1);
  assert.equal(snapshot.source, "sync");
});

test("buildHistoryEntry rejects empty caches and sanitizes labels", () => {
  assert.throws(() => buildHistoryEntry({ cache: cache([]), settings: settings(), now: NOW }), /尚无可保存的规范快照/);
  const label = normalizeHistoryLabel("  发布\u0000前\t基线  ", "manual");
  assert.equal(label, "发布 前 基线");
  const long = entry({ label: "标".repeat(80) });
  assert.equal(long.label.length, HISTORY_LIMITS.maxLabelChars);
  const blank = buildHistoryEntry({ cache: cache(), settings: settings(), kind: "auto", label: "   ", now: NOW });
  assert.equal(blank.label, HISTORY_KIND_LABELS.auto);
});

test("buildHistoryEntry counts effective activation and local overrides", () => {
  const standards = [
    standard({ id: "always-rule", activation: "always" }),
    standard({ id: "match-rule", activation: "matching", match: { workspaces: ["**/*.ts"] }, sourcePath: "standards/match-rule.md" }),
    standard({ id: "manual-rule", activation: "manual", sourcePath: "standards/manual-rule.md" }),
    standard({ id: "disabled-rule", activation: "always", sourcePath: "standards/disabled-rule.md" })
  ];
  const overrides = { "disabled-rule": { enabled: false }, "manual-rule": { activation: "always" } };
  const snapshot = buildHistoryEntry({ cache: cache(standards), settings: settings({ overrides }), kind: "manual", label: "覆盖", now: NOW });
  assert.deepEqual(snapshot.counts, { total: 4, enabled: 3, always: 2, matching: 1, manual: 0 });
  assert.deepEqual(snapshot.settings.overrides, overrides);
  assert.equal(countSnapshotStandards(standards, { overrides }).enabled, 3);
});

test("normalizeHistoryEntry rejects corrupt snapshots and drops unknown fields", () => {
  const good = entry();
  const normalized = normalizeHistoryEntry({ ...good, extra: "drop-me", token: "ghp_secret" });
  assert.equal(normalized.extra, undefined);
  assert.equal(normalized.token, undefined);
  assert.equal(normalized.id, good.id);
  assert.equal(normalizeHistoryEntry(null), null);
  assert.equal(normalizeHistoryEntry({ ...good, id: "x" }), null);
  assert.equal(normalizeHistoryEntry({ ...good, standards: [] }), null);
  assert.equal(normalizeHistoryEntry({ ...good, standards: [{ ...good.standards[0], rule: "过长".repeat(200) }] }), null);
  assert.equal(normalizeHistoryEntry({ ...good, createdAt: "nope" }), null);
  assert.equal(normalizeHistoryEntry({ ...good, repository: { owner: "bad owner", repo: "x", ref: "main" } }), null);
});

test("normalizeHistory sorts newest first, dedupes by id and caps at 24", () => {
  const entries = [];
  for (let i = 0; i < 30; i += 1) {
    const at = new Date(Date.parse(NOW) - i * 60000).toISOString();
    entries.push(entry({ id: `snap-bulk-${String(i).padStart(4, "0")}`, now: at }));
  }
  const normalized = normalizeHistory([...entries, entries[0], { bad: true }]);
  assert.equal(normalized.length, HISTORY_LIMITS.maxEntries);
  assert.equal(normalized[0].id, "snap-bulk-0000");
  assert.equal(normalized[23].id, "snap-bulk-0023");
  assert.equal(new Set(normalized.map((item) => item.id)).size, 24);
});

test("addHistoryEntry dedupes auto snapshots by content and reports evicted ids", () => {
  const first = entry({ id: "snap-auto-0001", kind: "auto" });
  const second = entry({ id: "snap-auto-0002", kind: "auto", now: "2026-12-21T06:05:00.000Z" });
  const added = addHistoryEntry([], first, { dedupeAuto: true });
  assert.equal(added.duplicate, false);
  assert.equal(added.history[0].id, "snap-auto-0001");
  const duplicate = addHistoryEntry(added.history, second, { dedupeAuto: true });
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.history.length, 1);
  assert.equal(duplicate.history[0].id, "snap-auto-0001");
  // Returning to older content is still recorded when its revision differs from
  // every automatic entry (e.g. after a restore followed by sync revalidation).
  const changed = entry({
    id: "snap-auto-0003",
    kind: "auto",
    now: "2026-12-21T06:10:00.000Z",
    cache: cache([standard({ rule: "发布前必须运行 E2E 并留存日志。" })], { contentRevision: "cafebabe" })
  });
  const recorded = addHistoryEntry(added.history, changed, { dedupeAuto: true });
  assert.equal(recorded.duplicate, false);
  assert.equal(recorded.history.length, 2);
  assert.equal(recorded.history[0].id, "snap-auto-0003");

  const full = [];
  for (let i = 0; i < 24; i += 1) {
    const at = new Date(Date.parse(NOW) - i * 60000).toISOString();
    full.push(entry({ id: `snap-cap-${String(i).padStart(4, "0")}`, now: at }));
  }
  const overflow = addHistoryEntry(full, entry({ id: "snap-cap-new-1", now: "2026-12-21T07:00:00.000Z" }));
  assert.equal(overflow.history.length, 24);
  assert.equal(overflow.history[0].id, "snap-cap-new-1");
  assert.deepEqual(overflow.evicted, ["snap-cap-0023"]);
});

test("explicit creates evict the oldest protected snapshot at the cap; automatic captures never evict protected ones", () => {
  const full = [];
  for (let i = 0; i < 24; i += 1) {
    const at = new Date(Date.parse(NOW) - i * 60000).toISOString();
    full.push(entry({ id: `snap-prot-${String(i).padStart(4, "0")}`, kind: "manual", now: at }));
  }

  // Automatic capture (baseline / auto) protects all manual entries: it returns
  // 25 entries so captureSyncSnapshot can skip instead of silently dropping one.
  const auto = addHistoryEntry(
    full,
    entry({ id: "snap-auto-new", kind: "auto", now: "2026-12-21T07:00:00.000Z" }),
    { dedupeAuto: true, protectIds: full.map((item) => item.id) }
  );
  assert.equal(auto.history.length, 25);
  assert.deepEqual(auto.evicted, []);

  // Explicit user actions opt into protected eviction: the new snapshot lands
  // and the drop is reported (never a silent truncation on persist).
  const explicit = addHistoryEntry(full, entry({ id: "snap-manual-new", now: "2026-12-21T07:00:00.000Z" }), { evictProtected: true });
  assert.equal(explicit.history.length, 24);
  assert.equal(explicit.history[0].id, "snap-manual-new");
  assert.deepEqual(explicit.evicted, ["snap-prot-0023"]);
  assert.equal(explicit.history.some((item) => item.id === "snap-manual-new"), true);
  assert.equal(explicit.history.some((item) => item.id === "snap-prot-0023"), false);
});

test("addHistoryEntry throws for malformed entries", () => {
  assert.throws(() => addHistoryEntry([], { id: "snap-broken-1", standards: [] }), /快照数据不完整/);
});

test("compareSnapshots reports field, body, added, removed and config changes", () => {
  const before = buildHistoryEntry({
    cache: cache([standard({ id: "release-checklist", title: "发布前检查", rule: "旧规则", body: "# 旧\n\n第一行\n第二行\n" }), standard({ id: "removed-rule", title: "将被删除", rule: "删除", sourcePath: "standards/removed-rule.md" })]),
    settings: settings(),
    kind: "manual",
    label: "之前",
    now: "2026-12-21T05:00:00.000Z"
  });
  const after = buildHistoryEntry({
    cache: cache(
      [
        standard({ id: "release-checklist", title: "发布前检查（新）", rule: "新规则更长一点", body: "# 新\n\n第一行\n新增行\n", version: "2.0", sourcePath: "standards/release-checklist.md" }),
        standard({ id: "added-rule", title: "新增规则", rule: "必须测试", activation: "manual", sourcePath: "standards/added-rule.md" }),
        standard({ id: "same-rule", title: "未变规则", rule: "不变", activation: "manual", sourcePath: "standards/same-rule.md" })
      ]
    ),
    settings: settings({ refreshIntervalSeconds: 600, injection: { enabled: true, maxChars: 1200, contextualMaxChars: 600 }, overrides: { "added-rule": { enabled: true, activation: "matching" } } }),
    kind: "manual",
    label: "之后",
    now: NOW
  });
  const diff = compareSnapshots(before, after);
  assert.equal(diff.changed, true);
  assert.equal(diff.summary.added, 2);
  assert.equal(diff.summary.updated, 1);
  assert.equal(diff.summary.removed, 1);
  assert.equal(diff.summary.unchanged, 0);
  assert.equal(diff.summary.bodyChanged, 1);
  assert.equal(diff.summary.config, 4);
  assert.deepEqual(diff.added.map((item) => item.id).sort(), ["added-rule", "same-rule"]);
  assert.deepEqual(diff.removed.map((item) => item.id), ["removed-rule"]);
  const updated = diff.updated[0];
  assert.equal(updated.id, "release-checklist");
  assert.ok(updated.fields.some((field) => field.field === "title" || field.field === "rule" || field.key === "rule"));
  assert.equal(updated.body.changed, true);
  assert.ok(updated.body.hunks.some((hunk) => hunk.lines.some((line) => line.t === "+" && line.s.includes("新增行"))));
  assert.ok(updated.body.hunks[0].header.startsWith("@@ "));
  assert.ok(diff.config.changes.some((change) => change.key === "refreshIntervalSeconds" && change.after === "600 秒"));
  assert.deepEqual(diff.config.overrides.map((item) => item.id), ["added-rule"]);
  assert.equal(diff.config.overrides[0].afterLabel, "启用 · 项目触发");
});

test("compareSnapshots reports no change for identical snapshots and validates input", () => {
  const same = entry();
  const diff = compareSnapshots(same, same);
  assert.equal(diff.changed, false);
  assert.equal(diff.summary.added + diff.summary.updated + diff.summary.removed + diff.summary.config, 0);
  assert.throws(() => compareSnapshots(null, same), /缺少可对比/);
});

test("describeHistoryEntry exposes summary metadata without full bodies", () => {
  const snapshot = entry({ id: "snap-meta-0001" });
  const view = describeHistoryEntry(snapshot, { current: true });
  assert.equal(view.id, "snap-meta-0001");
  assert.equal(view.kindLabel, "手动快照");
  assert.equal(view.counts.total, 1);
  assert.equal(view.current, true);
  assert.equal(view.standards, undefined);
  assert.ok(view.sizeBytes > 100);
  assert.equal(describeHistoryEntry({ id: "bad" }), null);
});

test("export and import round-trip creates a fresh import entry and rejects mismatches", () => {
  const original = entry({ id: "snap-export-0001", kind: "manual", label: "发布前基线" });
  const bundle = exportSnapshotBundle(original, { now: NOW });
  assert.equal(bundle.format, HISTORY_FORMAT);
  assert.equal(bundle.formatVersion, HISTORY_FORMAT_VERSION);
  assert.equal(bundle.snapshot.id, "snap-export-0001");
  const text = JSON.stringify(bundle);
  const imported = parseImportBundle(text, { repository: settings().repository, now: "2026-12-21T07:00:00.000Z", id: "snap-import-0001", existingIds: [] });
  assert.equal(imported.id, "snap-import-0001");
  assert.equal(imported.kind, "import");
  assert.equal(imported.label, "发布前基线（导入）");
  assert.equal(imported.createdAt, "2026-12-21T07:00:00.000Z");
  assert.equal(imported.capturedAt, original.createdAt);
  assert.equal(imported.importedAt, "2026-12-21T07:00:00.000Z");
  assert.equal(imported.repository.ref, "main");
  assert.equal(imported.standards[0].id, "release-checklist");

  assert.throws(() => parseImportBundle(text, { repository: { owner: "other", repo: "repo", ref: "main" } }), /不一致/);
  assert.throws(() => parseImportBundle(text, { repository: REPO, existingIds: ["snap-import-0001"], id: "snap-import-0001" }), /标识冲突/);
  assert.throws(() => parseImportBundle("not json", { repository: REPO }), /不是有效的 JSON/);
  assert.throws(() => parseImportBundle(JSON.stringify({ format: "nope" }), { repository: REPO }), /format 标识不匹配/);
  assert.throws(() => parseImportBundle(JSON.stringify({ ...bundle, formatVersion: 2 }), { repository: REPO }), /不支持的快照格式版本/);
  assert.throws(() => parseImportBundle(JSON.stringify({ ...bundle, snapshot: { ...bundle.snapshot, standards: [] } }), { repository: REPO }), /不完整或已损坏/);
  assert.throws(() => parseImportBundle("not json", { repository: REPO }), /不是有效的 JSON/);
  // The limit is 3 MiB of UTF-8 bytes, not 3 million JS characters: a Chinese
  // snapshot shorter than 3M chars can still be over budget and must be rejected.
  const threeByteChars = "汉".repeat(Math.floor(HISTORY_LIMITS.maxImportBytes / 3) + 1);
  assert.ok(threeByteChars.length < HISTORY_LIMITS.maxImportBytes, "fixture stays under the old character limit");
  assert.throws(() => parseImportBundle(threeByteChars, { repository: REPO }), /超过 3 MiB/);
  assert.throws(() => parseImportBundle("x".repeat(HISTORY_LIMITS.maxImportBytes + 1), { repository: REPO }), /超过 3 MiB/);
  const noId = parseImportBundle(text, { repository: REPO, now: NOW });
  assert.match(noId.id, /^snap-/);
  assert.notEqual(noId.id, original.id);
});

test("exportSnapshotFilename is stable and filesystem-safe", () => {
  const snapshot = entry({ id: "snap-file-0001" });
  const name = exportSnapshotFilename(snapshot);
  assert.match(name, /^onboard-snapshot-kanghelyu-dsh-onboard-sync-standards-c26e832-202612210600\.json$/);
  assert.equal(/[<>:"/\\|?*]/.test(name), false);
});

test("applyRestoredSnapshot rebuilds a cache and keeps the configured repository/branch", () => {
  const snapshot = entry({ id: "snap-restore-0001", kind: "baseline" });
  const currentSettings = settings({ repository: { owner: "KangHeLyu", repo: "dsh-onboard-sync-standards", ref: "dev" }, refreshIntervalSeconds: 900 });
  const restored = applyRestoredSnapshot(snapshot, currentSettings, { now: "2026-12-21T07:10:00.000Z" });
  assert.equal(restored.cache.etag, null);
  assert.equal(restored.cache.revision, "c26e832");
  assert.equal(restored.cache.manifestSource, "manifest");
  assert.equal(restored.cache.restoredFrom, "snap-restore-0001");
  assert.equal(restored.cache.restoredAt, "2026-12-21T07:10:00.000Z");
  assert.equal(restored.cache.repository.ref, "dev");
  assert.equal(restored.settings.repository.ref, "dev");
  assert.equal(restored.settings.refreshIntervalSeconds, 900);
  assert.equal(restored.cache.standards.length, 1);
  assert.equal(restored.cache.standards[0].enabled, true);
  assert.ok(restored.cache.warnings[0].includes("历史快照"));
  assert.equal(restored.cache.sourceUrl, "https://github.com/KangHeLyu/dsh-onboard-sync-standards/tree/dev");

  const withSettings = applyRestoredSnapshot(snapshot, currentSettings, { restoreSettings: true, now: "2026-12-21T07:10:00.000Z" });
  assert.equal(withSettings.settings.refreshIntervalSeconds, 300);
  assert.equal(withSettings.settings.repository.ref, "dev");
  assert.throws(() => applyRestoredSnapshot(snapshot, settings({ repository: { owner: "other", repo: "x", ref: "main" } })), /不一致/);
});

test("restored cache can be diffed against the current view and reports the change", () => {
  const original = entry({ id: "snap-original-1", kind: "manual" });
  const restored = applyRestoredSnapshot(original, settings(), { now: NOW });
  const current = buildCurrentView({ cache: cache([standard({ rule: "后来改过的规则" })]), settings: settings(), now: NOW, id: "current", label: "当前状态" });
  const diff = compareSnapshots(original, current);
  assert.equal(diff.changed, true);
  assert.equal(diff.updated.length, 1);
  assert.ok(diff.updated[0].fields.length >= 1);
  const back = buildCurrentView({ cache: restored.cache, settings: restored.settings, now: NOW, id: "current", label: "当前状态" });
  assert.equal(compareSnapshots(original, back).changed, false);
  assert.equal(buildCurrentView({ cache: cache([]), settings: settings() }), null);
});

test("history kind constants are stable and complete", () => {
  assert.deepEqual([...HISTORY_KINDS], ["auto", "baseline", "manual", "import", "before-restore"]);
  for (const kind of HISTORY_KINDS) assert.ok(HISTORY_KIND_LABELS[kind]);
  assert.equal(snapshotRepositorySlug({ repository: REPO }), "kanghelyu/dsh-onboard-sync-standards");
});
