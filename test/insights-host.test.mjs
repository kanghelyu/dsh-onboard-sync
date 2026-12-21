import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles, renderCombinedPrompt } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";
import { INSIGHTS_LIMITS, INSIGHT_STATUSES } from "../src/host/insights.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const CWD = "D:\\work\\alpha\\service";

class MemoryStore {
  constructor() {
    this.state = null;
    this.history = null;
    this.insights = null;
    this.failState = false;
    this.failInsights = false;
    this.stateWrites = 0;
    this.historyWrites = 0;
    this.insightsWrites = 0;
    this.statePath = "memory://state.json";
    this.insightsPath = "memory://insights.json";
  }
  async ensure() {}
  async readState() {
    return this.state ? JSON.parse(JSON.stringify(this.state)) : null;
  }
  async writeState(state) {
    if (this.failState) throw new Error("EIO(state)");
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
  async readInsights() {
    return this.insights ? JSON.parse(JSON.stringify(this.insights)) : null;
  }
  async writeInsights(insights) {
    if (this.failInsights) throw new Error("EIO(insights)");
    this.insights = JSON.parse(JSON.stringify({ version: 1, savedAt: "2026-12-21T09:00:00.000Z", insights }));
    this.insightsWrites += 1;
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
    'owner: "platform"',
    'activation: "always"',
    'version: "1"',
    'updated: "2026-12-21"',
    "match:",
    "  workspaces: []",
    "checks:",
    '  - "check one"',
    `rule: ${JSON.stringify(rule)}`,
    `prompt: ${JSON.stringify(`Follow ${id} as written; cite evidence.`)}`,
    "---",
    "",
    `# ${title}`,
    "",
    "Details.",
    ""
  ].join("\n");
}

const files = {
  ".onboard-sync.json": JSON.stringify({
    name: "Fixture",
    version: "1.0.0",
    standards: [{ file: "standards/rule-a.md" }, { file: "standards/rule-b.md" }]
  }),
  "standards/rule-a.md": standardMd({ id: "rule-a", title: "Rule A", rule: "Always run tests." }),
  "standards/rule-b.md": standardMd({ id: "rule-b", title: "Rule B", rule: "Always write a rollback plan." })
};
const snapshot = buildSnapshotFromFiles({ files, repository: repoA, treeSha: "a".repeat(8) });

const silentLogger = { warn() {}, error() {}, info() {} };

async function setup() {
  const store = new MemoryStore();
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await host.init();
  host.cache = {
    ...JSON.parse(JSON.stringify(snapshot)),
    repositoryKey: "acme/alpha@main",
    seed: false,
    sourceUrl: "https://github.com/acme/alpha"
  };
  return { host, store };
}

test("real prompt renders are counted exactly once; previews and status polling are never counted", async () => {
  const { host } = await setup();
  host.preview(CWD);
  host.getInjectionInfo();
  host.getStatus();
  host.getStatus();
  assert.equal(host.insights.totals.promptRenders, 0, "preview/status do not count as injections");

  const expected = renderCombinedPrompt(host.cache, host.settings, CWD);
  assert.ok(expected.included.includes("rule-a"), "fixture rule is resident");
  const text = host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(text, expected.text, "recording must not alter rendered prompt text");
  assert.equal(host.insights.totals.promptRenders, 1);
  assert.equal(host.insights.totals.promptChars, expected.chars);
  assert.equal(host.insights.totals.truncatedRenders, expected.truncated ? 1 : 0);
  assert.equal(host.insights.standards["rule-a"].injections, 1);
  assert.equal(Object.keys(host.insights.workspaces).length, 1);
  assert.equal(host.insights.recent[0].kind, "injection");
  assert.deepEqual(host.insights.recent[0].ids, expected.included);

  host.renderPromptForContext({ session: { header: { cwd: "D:\\other\\repo" } } });
  assert.equal(host.insights.totals.promptRenders, 2, "each real prompt render counts once");
  assert.equal(host.preview(CWD).chars, expected.chars);
  assert.equal(host.insights.totals.promptRenders, 2, "preview after real render does not increment");
  await host.stop();
});

test("onboard_list/get/search record real usage, search misses, and never persist the query text", async () => {
  const { host, store } = await setup();
  const list = host.toolList({ cwd: CWD });
  assert.ok(list.count >= 2);
  const got = host.toolGet({ id: "rule-a" });
  assert.equal(got.id, "rule-a");
  const hit = host.toolSearch({ query: "rollback" });
  assert.ok(hit.count >= 1 && hit.matches.some((item) => item.id === "rule-b"), "search hits rule-b");
  const missToken = "quasar-unknown-topic-8842";
  const miss = host.toolSearch({ query: missToken });
  assert.equal(miss.count, 0);
  // A validation failure is not usage and must not mutate the ledger.
  assert.throws(() => host.toolGet({ id: "no-such-id" }));
  assert.throws(() => host.toolSearch({ query: "  " }));

  assert.equal(host.insights.totals.toolCalls, 4);
  assert.equal(host.insights.totals.toolLists, 1);
  assert.equal(host.insights.totals.toolGets, 1);
  assert.equal(host.insights.totals.toolSearches, 2);
  assert.equal(host.insights.totals.searchMisses, 1);
  assert.equal(host.insights.standards["rule-a"].reads, 1);
  assert.ok(host.insights.standards["rule-b"].searchHits >= 1);

  await host.flushInsights();
  assert.equal(store.insightsWrites, 1, "explicit flush writes the ledger once");
  assert.equal(store.insights.insights.totals.toolCalls, 4);
  const raw = JSON.stringify(store.insights);
  assert.ok(!raw.includes(missToken), "search query text is not persisted");
  assert.ok(!raw.includes("test-token"), "no credential material is persisted");

  const status = host.getStatus();
  assert.equal(status.insights.promptRenders, 0);
  assert.equal(status.insights.toolCalls, 4);
  assert.equal(status.insights.hasActivity, true);

  const analysis = host.insightsAnalysis();
  assert.equal(analysis.coverage.total, 2);
  assert.equal(analysis.coverage.read, 1, "rule-a was read via onboard_get");
  assert.equal(analysis.coverage.searched, 1, "rule-b was reached by search");
  assert.ok(analysis.gaps.some((gap) => gap.kind === "search-miss"), "search miss becomes a coverage gap");
  assert.ok(analysis.totals.toolCalls === 4);

  const exported = host.insightsExport();
  assert.match(exported.filename, /^onboard-insights-acme-alpha-\d{4}-\d{2}-\d{2}\.md$/);
  assert.match(exported.markdown, /^# 团队洞察 · Onboard Sync/);
  assert.match(exported.markdown, /标准覆盖/);
  assert.match(exported.markdown, /Rule A/);
  assert.ok(!exported.markdown.includes(missToken), "exported report contains no search query text");
  await host.stop();
});

test("ledger survives a restart, auto-persists after debounce, and corrupt data is backed up and reset", async () => {
  const { host, store } = await setup();
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  host.toolGet({ id: "rule-a" });
  await host.flushInsights();
  await host.stop();

  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await restarted.init();
  assert.equal(restarted.insights.totals.promptRenders, 1, "prompt renders survive restart");
  assert.equal(restarted.insights.totals.toolGets, 1, "tool reads survive restart");
  assert.equal(restarted.getStatus().insights.hasActivity, true);
  assert.equal(store.insightsWrites, 1, "restart reads rather than rewriting");

  // Pending debounced writes are flushed by stop().
  restarted.cache = host.cache;
  restarted.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(store.insightsWrites, 1, "render only schedules a write");
  await restarted.stop();
  assert.equal(store.insightsWrites, 2, "stop() flushes the pending ledger write");
  assert.equal(store.insights.insights.totals.promptRenders, 2);

  // A corrupt file is preserved for inspection and starts a fresh ledger.
  const corruptStore = new MemoryStore();
  corruptStore.insights = { __corrupt: "Unexpected token", __backup: "memory://insights.corrupt-1.json" };
  const corrupt = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store: corruptStore,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await corrupt.init();
  assert.equal(corrupt.insights.totals.promptRenders, 0);
  assert.ok(corrupt.activity.some((item) => item.kind === "error" && /洞察台账损坏/.test(item.message)), "corruption is surfaced in activity");
  await corrupt.stop();
});

test("tool observations inherit the calling session cwd for workspace attribution", async () => {
  const { host } = await setup();
  const exec = { agent: { session: { header: { cwd: CWD } } } };
  host.toolList({}, exec);
  host.toolGet({ id: "rule-a" }, exec);
  host.toolSearch({ query: "rollback" }, exec);
  assert.deepEqual(
    host.insights.recent.map((item) => [item.kind, item.cwd]),
    [
      ["tool_search", "D:/work/alpha/service"],
      ["tool_get", "D:/work/alpha/service"],
      ["tool_list", "D:/work/alpha/service"]
    ],
    "all three tool kinds inherit the session workspace instead of showing unbound"
  );
  // An explicit cwd still wins; the workingDirectory service is the last-resort fallback.
  host.toolGet({ id: "rule-a", cwd: "D:\\explicit\\repo" }, exec);
  assert.equal(host.insights.recent[0].cwd, "D:/explicit/repo");
  host.ctx = { get: (name) => (name === "workingDirectory" ? { get: () => "E:\\from\\service" } : null) };
  host.toolSearch({ query: "rollback" }, { session: { header: {} } });
  assert.equal(host.insights.recent[0].cwd, "E:/from/service");
  host.ctx = null;

  // The UI's coverage labels are exclusive primary channels, not raw counters.
  assert.equal(INSIGHT_STATUSES.read.label, "仅读取");
  assert.equal(INSIGHT_STATUSES.searched.label, "仅检索");
  const analysis = host.insightsAnalysis();
  assert.equal(analysis.coverage.read, 1, "rule-a is read-only until a real prompt render");
  assert.equal(analysis.coverage.searched, 1);
  await host.stop();
});

test("reset clears only the local observation ledger and export reflects the reset", async () => {
  const { host, store } = await setup();
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  host.toolList({ cwd: CWD });
  await host.flushInsights();
  const cacheBefore = JSON.stringify(host.cache);
  const historyBefore = JSON.stringify(host.history);
  const settingsBefore = JSON.stringify(host.settings);
  const writesBefore = store.insightsWrites;

  const result = await host.insightsReset();
  assert.equal(result.ok, true);
  assert.equal(result.analysis.totals.promptRenders, 0);
  assert.equal(result.analysis.totals.toolCalls, 0);
  assert.equal(result.analysis.coverage.active, 0);
  assert.equal(result.analysis.coverage.read, 0);
  assert.equal(result.analysis.coverage.searched, 0);
  assert.equal(result.analysis.hasActivity, false);
  assert.ok(result.analysis.standards.length === 2, "standards list still comes from the synced working copy");
  assert.equal(JSON.stringify(host.cache), cacheBefore, "reset never touches cache");
  assert.equal(JSON.stringify(host.history), historyBefore, "reset never touches snapshots");
  assert.equal(JSON.stringify(host.settings), settingsBefore, "reset never touches settings");
  assert.equal(host.getStatus().insights.hasActivity, false);
  assert.equal(store.insightsWrites, writesBefore + 1, "reset persists the empty ledger immediately");
  assert.equal(store.insights.insights.totals.promptRenders, 0);
  assert.ok(host.activity.some((item) => item.kind === "insights" && /重置/.test(item.message)), "reset is visible in activity");
  assert.ok(result.analysis.since, "a fresh observation window start is recorded");

  // New observations after the reset start from zero and are bounded.
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(host.insights.totals.promptRenders, 1);
  assert.ok(host.insights.since <= host.insights.updatedAt);
  assert.ok(INSIGHTS_LIMITS.maxRecent > 0);
  const exported = host.insightsExport();
  assert.match(exported.markdown, /上下文注入：\*\*1\*\* 次/);
  await host.stop();
});

test("failed reset keeps the old ledger in memory and on disk; stop() and a retry never lose it", async () => {
  for (const mode of ["state", "insights"]) {
    const { host, store } = await setup();
    host.renderPromptForContext({ session: { header: { cwd: CWD } } });
    host.toolGet({ id: "rule-a" });
    await host.flushInsights();
    assert.equal(store.insights.insights.totals.promptRenders, 1);
    assert.equal(store.insights.insights.totals.toolGets, 1);
    const memoryBefore = JSON.stringify(host.insights);
    const stateBefore = JSON.stringify(store.state);
    const activityBefore = JSON.stringify(host.activity);
    const persistedBefore = JSON.stringify(store.insights);
    const insightsWritesBefore = store.insightsWrites;

    if (mode === "state") store.failState = true;
    else store.failInsights = true;

    await assert.rejects(host.insightsReset(), /重置失败，当前洞察数据已保留/);
    assert.equal(JSON.stringify(host.insights), memoryBefore, `${mode} failure leaves the in-memory ledger untouched`);
    assert.equal(JSON.stringify(host.activity), activityBefore, `${mode} failure leaves the in-memory activity untouched`);
    assert.equal(JSON.stringify(store.insights), persistedBefore, `${mode} failure leaves the persisted ledger untouched`);
    assert.equal(JSON.stringify(store.state), stateBefore, `${mode} failure leaves state.json untouched (no orphan reset marker)`);
    assert.equal(host.insightsDirty, false, `${mode} failure must not leave an empty ledger queued for a later flush`);
    assert.equal(host.insights.totals.promptRenders, 1);
    assert.equal(host.insights.totals.toolGets, 1);
    if (mode === "insights") assert.equal(store.insightsWrites, insightsWritesBefore, "failed insights write attempts nothing further");
    else assert.equal(store.insightsWrites, insightsWritesBefore + 2, "a state failure restores the old ledger after the empty write");
    assert.ok(!JSON.stringify(store.state ?? "").includes("团队洞察已重置"), "no reset is recorded on failure");

    // A later transient failure recovery (debounced flush / stop()) must keep
    // the old ledger, not persist the cleared one.
    store.failState = false;
    store.failInsights = false;
    await host.stop();
    assert.equal(store.insights.insights.totals.promptRenders, 1, `${mode}: stop() still persists the old ledger`);
    assert.equal(store.insights.insights.totals.toolGets, 1, `${mode}: stop() keeps all old counters`);
    assert.equal(host.insights.totals.promptRenders, 1);
    assert.ok(!JSON.stringify(store.state ?? "").includes("团队洞察已重置"), `${mode}: stop() records no reset marker`);

    // Retrying when the disk recovers succeeds and only then clears the ledger.
    const retried = await host.insightsReset();
    assert.equal(retried.ok, true, `${mode}: retry succeeds after the disk recovers`);
    assert.equal(host.insights.totals.promptRenders, 0);
    assert.equal(store.insights.insights.totals.promptRenders, 0);
    assert.ok(host.activity.some((item) => item.kind === "insights" && /重置/.test(item.message)));
    await host.stop();
  }
});

test("observations and a queued flush during a successful reset cannot resurrect the old ledger", async () => {
  const { host, store } = await setup();
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  host.toolGet({ id: "rule-a" });
  assert.equal(host.insightsDirty, true, "the pending debounce starts dirty");

  // Hold the empty-ledger write in flight so a real observation and a flush
  // request both arrive inside the reset commit window.
  const originalWriteInsights = store.writeInsights.bind(store);
  let releaseEmpty;
  let markStarted;
  const started = new Promise((resolve) => { markStarted = resolve; });
  const gate = new Promise((resolve) => { releaseEmpty = resolve; });
  let held = false;
  store.writeInsights = async (ledger) => {
    if (!held && ledger.totals.promptRenders === 0) {
      held = true;
      markStarted();
      await gate;
    }
    return originalWriteInsights(ledger);
  };

  const reset = host.insightsReset();
  await started;
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(host.insights.totals.promptRenders, 2, "observation landed during the reset window");
  const queuedFlush = host.flushInsights();
  releaseEmpty();
  const result = await reset;
  assert.equal(result.ok, true);
  assert.equal(await queuedFlush, false, "the flush queued behind reset re-checks dirty and becomes a no-op");
  assert.equal(host.insights.totals.promptRenders, 0, "successful reset clears the in-memory old window");
  assert.equal(store.insights.insights.totals.promptRenders, 0, "the empty ledger is still on disk");
  assert.equal(host.insightsDirty, false);
  await host.flushInsights();
  await host.stop();
  assert.equal(store.insights.insights.totals.promptRenders, 0, "stop() does not resurrect the old window");

  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await restarted.init();
  assert.equal(restarted.insights.totals.promptRenders, 0, "a restart reads the empty ledger, not a resurrected one");
  assert.equal(restarted.insights.totals.toolGets, 0);
  await restarted.stop();
});

test("a failed reset keeps observations made during the attempt and reconciles them to disk", async () => {
  const { host, store } = await setup();
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  host.toolGet({ id: "rule-a" });
  await host.flushInsights();
  assert.equal(store.insights.insights.totals.promptRenders, 1);

  const originalWriteInsights = store.writeInsights.bind(store);
  let releaseEmpty;
  let markStarted;
  const started = new Promise((resolve) => { markStarted = resolve; });
  const gate = new Promise((resolve) => { releaseEmpty = resolve; });
  let held = false;
  store.writeInsights = async (ledger) => {
    if (!held && ledger.totals.promptRenders === 0) {
      held = true;
      markStarted();
      await gate;
    }
    return originalWriteInsights(ledger);
  };
  store.failState = true;
  const reset = host.insightsReset();
  await started;
  host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(host.insights.totals.promptRenders, 2);
  const queuedFlush = host.flushInsights();
  releaseEmpty();
  await assert.rejects(reset, /重置失败，当前洞察数据已保留/);
  assert.equal(await queuedFlush, true, "the queued flush reconciles the retained in-memory ledger");
  assert.equal(host.insights.totals.promptRenders, 2, "old + new observations are both retained in memory");
  assert.equal(host.insights.totals.toolGets, 1);
  assert.equal(store.insights.insights.totals.promptRenders, 2, "disk matches memory after the flush");
  assert.equal(host.insightsDirty, false);
  assert.ok(!JSON.stringify(store.state ?? "").includes("团队洞察已重置"), "failed reset records no marker");
  await host.stop();

  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await restarted.init();
  assert.equal(restarted.insights.totals.promptRenders, 2, "the retained observation survives a restart");
  assert.equal(restarted.insights.totals.toolGets, 1);
  await restarted.stop();
});
