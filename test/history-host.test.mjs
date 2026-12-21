import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };

class MemoryStore {
  constructor() {
    this.state = null;
    this.history = null;
    this.stateWrites = 0;
    this.historyWrites = 0;
    this.statePath = "memory://state.json";
  }
  async ensure() {}
  async readState() {
    return this.state ? JSON.parse(JSON.stringify(this.state)) : null;
  }
  async writeState(state) {
    this.state = JSON.parse(JSON.stringify(state));
    this.stateWrites += 1;
  }
  async loadSeed() {
    return null;
  }
  async readHistory() {
    return this.history ? JSON.parse(JSON.stringify(this.history)) : null;
  }
  async writeHistory(entries) {
    this.history = JSON.parse(JSON.stringify(entries));
    this.historyWrites += 1;
  }
}

function standardMd({ id, title, rule }) {
  return [
    "---",
    `id: ${JSON.stringify(id)}`,
    `title: ${JSON.stringify(title)}`,
    'summary: "Rule summary"',
    'category: "ops"',
    'priority: "core"',
    'owner: "team"',
    'activation: "always"',
    'version: "1"',
    'updated: "2026-12-21"',
    "match:",
    "  workspaces: []",
    "checks:",
    '  - "check one"',
    `rule: ${JSON.stringify(rule)}`,
    "---",
    "",
    `# ${title}`,
    "",
    "Details.",
    ""
  ].join("\n");
}

const manifestBase = JSON.stringify({
  name: "Fixture",
  version: "1.0.0",
  standards: [{ file: "standards/rule-a.md" }]
});
const manifestNext = JSON.stringify({
  name: "Fixture",
  version: "1.0.0",
  standards: [{ file: "standards/rule-a.md" }, { file: "standards/rule-b.md" }]
});
const baseFiles = {
  ".onboard-sync.json": manifestBase,
  "standards/rule-a.md": standardMd({ id: "rule-a", title: "Rule A", rule: "Always run tests." })
};
const nextFiles = {
  ".onboard-sync.json": manifestNext,
  "standards/rule-a.md": baseFiles["standards/rule-a.md"],
  "standards/rule-b.md": standardMd({ id: "rule-b", title: "Rule B", rule: "Always write a rollback plan." })
};

const snapshotBase = buildSnapshotFromFiles({ files: baseFiles, repository: repoA, treeSha: "a".repeat(8) });
const snapshotNext = buildSnapshotFromFiles({ files: nextFiles, repository: repoA, treeSha: "b".repeat(8) });

function headers(values) {
  return { get: (name) => values[name.toLowerCase()] ?? null };
}

function fakeClient(state) {
  const base = "https://api.github.test/repos/acme/alpha";
  const ok = (payload) => ({ payload, response: { headers: headers({ "x-ratelimit-limit": "5000", "x-ratelimit-remaining": "4990", "x-ratelimit-reset": "1790000000" }) } });
  return {
    apiBase: "https://api.github.test",
    async tokenProvider() {
      return "test-token";
    },
    async fetchSnapshot() {
      state.fetchCalls += 1;
      return JSON.parse(JSON.stringify(state.snapshot));
    },
    async request(url, options = {}) {
      state.probeCalls.push({ url, method: options.method ?? "GET" });
      if (state.probeFail) {
        const error = new Error("GitHub 探测失败（测试）");
        error.code = "network";
        error.hint = "检查网络后重试。";
        throw error;
      }
      if (url === base) {
        return ok({ default_branch: "main", private: true, archived: false, permissions: { admin: true, maintain: true, push: true } });
      }
      if (url.startsWith(`${base}/git/trees/`)) {
        return ok({
          sha: "c".repeat(40),
          truncated: false,
          tree: [
            { path: ".onboard-sync.json", type: "blob", sha: "manifest-sha" },
            { path: "standards/rule-a.md", type: "blob", sha: "rule-a-sha" }
          ]
        });
      }
      if (url === `${base}/git/blobs/manifest-sha`) {
        return ok({ encoding: "base64", content: Buffer.from(manifestBase, "utf8").toString("base64") });
      }
      throw new Error(`unexpected probe url ${url}`);
    }
  };
}

async function setup({ snapshot = snapshotBase, store = new MemoryStore() } = {}) {
  const state = {
    snapshot: JSON.parse(JSON.stringify(snapshot)),
    fetchCalls: 0,
    probeCalls: [],
    probeFail: false
  };
  const logger = { warn() {}, error() {}, info() {} };
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: fakeClient(state),
    logger,
    autoRefresh: false
  });
  await host.init();
  const initial = await host.refresh("manual");
  assert.equal(initial.ok, true);
  return { host, state, store };
}

test("sync captures a baseline, then only changed content adds an automatic snapshot", async () => {
  const { host, state, store } = await setup();
  let status = host.getStatus();
  assert.equal(status.history.length, 1);
  assert.equal(status.history[0].kind, "baseline");
  assert.equal(status.history[0].current, true);
  assert.equal(status.history[0].counts.total, 1);
  assert.equal(status.historyLimit, 24);
  assert.equal(store.historyWrites, 1);
  const baselineId = status.history[0].id;

  await host.refresh("manual");
  status = host.getStatus();
  assert.equal(status.history.length, 1, "unchanged refresh must not create a duplicate snapshot");
  assert.equal(store.historyWrites, 1);

  state.snapshot = JSON.parse(JSON.stringify(snapshotNext));
  await host.refresh("manual");
  status = host.getStatus();
  assert.deepEqual(status.history.map((item) => item.kind), ["auto", "baseline"]);
  assert.equal(status.history[0].current, true);
  assert.equal(status.history[0].counts.total, 2);
  assert.equal(status.history[1].id, baselineId);
  assert.equal(status.history[1].current, false);
  assert.ok(status.history[0].contentRevision !== status.history[1].contentRevision);
  assert.equal(store.historyWrites, 2);

  // Reload from disk/memory: the host must see the same history after restart.
  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: fakeClient(state),
    logger: { warn() {}, error() {}, info() {} },
    autoRefresh: false
  });
  await restarted.init();
  assert.deepEqual(restarted.getStatus().history.map((item) => item.kind), ["auto", "baseline"]);
});

test("upgrading with an existing v7 cache adopts it once as a local baseline", async () => {
  const { state, store } = await setup();
  assert.equal(store.history.length, 1);
  // Simulate a pre-v8 installation: valid cached standards, no history.json.
  store.history = null;
  store.historyWrites = 0;
  const fetchCallsBefore = state.fetchCalls;
  const migrated = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: fakeClient(state),
    logger: { warn() {}, error() {}, info() {} },
    autoRefresh: false
  });
  await migrated.init();
  const status = migrated.getStatus();
  assert.equal(state.fetchCalls, fetchCallsBefore, "adopting a cache must not hit GitHub");
  assert.equal(status.history.length, 1);
  assert.equal(status.history[0].kind, "baseline");
  assert.equal(status.history[0].label, "本机基线");
  assert.equal(status.history[0].current, true);
  assert.equal(store.historyWrites, 1);
  // A second init must be idempotent.
  const again = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: fakeClient(state),
    logger: { warn() {}, error() {}, info() {} },
    autoRefresh: false
  });
  await again.init();
  assert.equal(again.getStatus().history.length, 1);
  assert.equal(store.historyWrites, 1);
});

test("manual snapshots, compare with current, export/import and restore keep a before-restore copy", async () => {
  const { host, state } = await setup();
  state.snapshot = JSON.parse(JSON.stringify(snapshotNext));
  await host.refresh("manual");
  let status = host.getStatus();
  const baselineId = status.history.find((item) => item.kind === "baseline").id;
  const autoId = status.history.find((item) => item.kind === "auto")?.id ?? status.history[0].id;

  // Manual snapshot with a custom label.
  const created = await host.historyCreate({ label: "发布前检查" });
  assert.equal(created.ok, true);
  assert.equal(created.action, "create");
  assert.equal(created.entry.kind, "manual");
  assert.equal(created.entry.label, "发布前检查");
  assert.equal(created.entry.totalStandards, 2);
  assert.equal(created.entry.current, true);
  status = host.getStatus();
  assert.equal(status.history.length, 3);
  const manualId = created.entry.id;

  // Compare baseline against current working copy, and baseline against the auto snapshot.
  const vsCurrent = host.historyCompare({ beforeId: baselineId });
  assert.equal(vsCurrent.ok, true);
  assert.equal(vsCurrent.after.id, "current");
  assert.equal(vsCurrent.after.kind, "current");
  assert.equal(vsCurrent.comparison.changed, true);
  assert.equal(vsCurrent.comparison.summary.added, 1);
  assert.equal(vsCurrent.comparison.added[0].id, "rule-b");
  assert.equal(vsCurrent.comparison.summary.removed, 0);

  const vsAuto = host.historyCompare({ beforeId: baselineId, afterId: autoId });
  assert.equal(vsAuto.after.id, autoId);
  assert.equal(vsAuto.comparison.summary.added, 1);
  assert.equal(vsAuto.comparison.changed, true);

  // Export the snapshot as JSON, then import it into a fresh host for the same repo.
  const exported = host.historyExport({ id: autoId });
  assert.equal(exported.ok, true);
  assert.match(exported.filename, /\.json$/);
  assert.equal(typeof exported.json, "string");
  const bundle = JSON.parse(exported.json);
  assert.equal(bundle.snapshot?.standards?.length, 2);

  const hostB = (await setup()).host;
  let statusB = hostB.getStatus();
  assert.equal(statusB.history.length, 1);
  const imported = await hostB.historyImport({ text: exported.json });
  assert.equal(imported.ok, true);
  assert.equal(imported.action, "import");
  assert.equal(imported.entry.kind, "import");
  assert.equal(imported.entry.current, false);
  assert.equal(imported.entry.totalStandards, 2);
  const importedId = imported.importedId;

  statusB = hostB.getStatus();
  assert.equal(statusB.history.length, 2);
  assert.equal(statusB.standards.length, 1, "import alone must not change the working copy");
  assert.equal(statusB.history[0].id, importedId);
  assert.equal(statusB.history[0].kind, "import");

  // Restore: working copy becomes the imported snapshot, a before-restore entry is kept,
  // and the stale ETag is cleared so the next fetch revalidates against GitHub.
  const restored = await hostB.historyRestore({ id: importedId });
  assert.equal(restored.ok, true);
  assert.equal(restored.action, "restore");
  assert.equal(restored.restoredId, importedId);
  assert.ok(restored.beforeRestoreId);
  assert.equal(hostB.cache.etag, null);
  statusB = hostB.getStatus();
  assert.equal(statusB.standards.length, 2);
  assert.equal(statusB.status.state, "ok");
  assert.equal(statusB.cache.restoredFrom, importedId);
  assert.ok(statusB.cache.restoredAt);
  const restoredView = statusB.history.find((item) => item.id === importedId);
  assert.equal(restoredView.current, true);
  const beforeView = statusB.history.find((item) => item.id === restored.beforeRestoreId);
  assert.equal(beforeView.kind, "before-restore");
  assert.equal(beforeView.current, false);
  assert.equal(statusB.history.length, 3);

  // Delete the manual snapshot and confirm invalid ids are rejected.
  const deleted = await host.historyDelete({ id: manualId });
  assert.equal(deleted.ok, true);
  assert.equal(host.getStatus().history.some((item) => item.id === manualId), false);
  await assert.rejects(() => host.historyDelete({ id: manualId }), /找不到/);
  assert.throws(() => host.historyCompare({ beforeId: "missing-id" }), /请选择|找不到/);
  await assert.rejects(() => host.historyImport({ text: '{"not":"a snapshot"}' }), /快照|格式|JSON|版本/);
});

test("explicit snapshot creation at the 24-entry cap evicts the oldest entry and reports it", async () => {
  const { host, store } = await setup();
  for (let i = 0; i < 23; i += 1) {
    await host.historyCreate({ label: `填充 ${i}` });
  }
  assert.equal(host.getStatus().history.length, 24);
  assert.equal(store.history.length, 24);

  const created = await host.historyCreate({ label: "满仓后的新快照" });
  assert.equal(created.ok, true);
  assert.equal(created.evicted.length, 1);
  const status = host.getStatus();
  assert.equal(status.history.length, 24);
  assert.equal(status.history[0].id, created.entry.id);
  assert.equal(status.history.some((item) => item.id === created.evicted[0]), false);
  assert.equal(store.history.length, 24);
  assert.equal(store.history.some((item) => item.id === created.entry.id), true);
});

test("doctorRun performs one read-only probe, diffs consecutive reports, and never mutates", async () => {
  const { host, state } = await setup();
  host.toolNames = ["onboard_list", "onboard_get", "onboard_search", "onboard_sync"];

  state.probeFail = true;
  const first = await host.doctorRun({});
  assert.equal(first.ok, true);
  assert.equal(first.diff, null);
  assert.equal(first.report.sections.length, 5);
  assert.equal(first.report.summary.fail, 0);
  const firstReach = first.report.sections[0].checks.find((item) => item.id === "connection.reach");
  assert.equal(firstReach.status, "warn");
  assert.match(firstReach.detail, /GitHub 探测失败/);
  const firstWrites = state.probeCalls.length;
  assert.ok(firstWrites >= 1);
  assert.ok(state.probeCalls.every((call) => call.method === "GET"), "probe must only issue GET requests");
  assert.ok(state.probeCalls.every((call) => call.url.startsWith("https://api.github.test/repos/acme/alpha")), "probe must not leave the configured repository");
  // Large standards bodies are never fetched by the probe.
  assert.equal(state.probeCalls.some((call) => /rule-a\.md|rule-b\.md/.test(call.url)), false);
  // The probe call did not run through fetchSnapshot or write anything.
  assert.equal(state.fetchCalls, 1);

  state.probeFail = false;
  const second = await host.doctorRun({});
  assert.equal(second.ok, true);
  assert.equal(second.previousAt, first.report.checkedAt);
  const reach = second.report.sections[0].checks.find((item) => item.id === "connection.reach");
  assert.equal(reach.status, "pass");
  assert.match(reach.detail, /私有仓库/);
  const tools = second.report.sections[2].checks.find((item) => item.id === "injection.tools");
  assert.equal(tools.status, "pass");
  assert.ok(second.diff.fixed.some((entry) => entry.id === "connection.reach" && entry.to === "pass"), "fixed checks are reported");
  assert.equal(second.diff.regressed.length, 0);
  assert.match(second.report.reportMarkdown, /# 同频 Onboard Sync 体检报告/);
  assert.equal(host.getStatus().doctor.lastCheckedAt, second.report.checkedAt);
  assert.equal(host.getStatus().doctor.overall, second.report.overall);

  // Re-running with unchanged state produces no diff.
  const third = await host.doctorRun({});
  assert.equal(third.diff.hasChanges, false);
  assert.equal(third.diff.fixed.length, 0);
  assert.equal(third.diff.regressed.length, 0);

  // Local-only mode skips the probe entirely.
  const before = state.probeCalls.length;
  const local = await host.doctorRun({ probe: false });
  assert.equal(state.probeCalls.length, before);
  const skipped = local.report.sections[0].checks.find((item) => item.id === "connection.reach");
  assert.equal(skipped.status, "skip");

  // A restored working copy is surfaced as a warning in the history section.
  const autoId = host.getStatus().history[0].id;
  await host.historyRestore({ id: autoId });
  const afterRestore = await host.doctorRun({ probe: false });
  const restoreCheck = afterRestore.report.sections[4].checks.find((item) => item.id === "history.restore");
  assert.equal(restoreCheck.status, "warn");
  assert.match(restoreCheck.detail, /本机快照/);
});

test("history import rejects another repository's bundle", async () => {
  const { host } = await setup();
  const exported = host.historyExport({ id: host.getStatus().history[0].id });
  const foreign = JSON.parse(exported.json);
  foreign.snapshot.repository = { owner: "other", repo: "beta", ref: "main" };
  if (foreign.snapshot.repositoryKey) foreign.snapshot.repositoryKey = "other/beta";
  await assert.rejects(
    () => host.historyImport({ text: JSON.stringify(foreign) }),
    /仓库|不一致|不匹配/
  );
  assert.equal(host.getStatus().history.length, 1);
});
