import test from "node:test";
import assert from "node:assert/strict";
import {
  DOCTOR_OVERALL_LABELS,
  DOCTOR_SECTIONS,
  DOCTOR_STATUS_LABELS,
  diffDoctorReports,
  renderDoctorReport,
  runDoctor
} from "../src/host/doctor.js";

const NOW = "2026-12-21T06:00:00.000Z";
const REPO = { owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "auto", key: "kanghelyu/dsh-onboard-sync-standards@auto", resolvedRef: "main" };

function settings(overrides = {}) {
  return {
    repository: REPO,
    refreshIntervalSeconds: 300,
    paused: false,
    injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 },
    overrides: {},
    ...overrides
  };
}

function standard(overrides = {}) {
  return { id: "release-checklist", title: "发布前检查", activation: "always", priority: "core", enabled: true, ...overrides };
}

function status(overrides = {}) {
  return {
    ok: true,
    version: "8.0.0",
    settings: settings(),
    repository: REPO,
    status: {
      state: "idle",
      paused: false,
      syncing: false,
      source: "github",
      lastAttemptAt: "2026-12-21T05:59:30.000Z",
      lastSuccessAt: "2026-12-21T05:59:30.000Z",
      lastCheckedAt: "2026-12-21T05:59:30.000Z",
      nextSyncAt: "2026-12-21T06:04:30.000Z",
      revision: "c26e832",
      error: null,
      failures: 0
    },
    manifest: { entries: new Array(11).fill({ file: "standards/x.md" }) },
    manifestSource: "manifest",
    standards: [standard(), standard({ id: "manual-rule", activation: "manual", enabled: true })],
    counts: { total: 2, enabled: 2, always: 1, matching: 0, manual: 1 },
    drafts: [],
    warnings: [],
    storage: { dataDir: "/tmp/onboard-sync", statePath: "/tmp/onboard-sync/state.json", seed: false },
    injection: {
      enabled: true,
      bound: true,
      promptError: "",
      resident: { text: "## Team Onboarding", chars: 320, maxChars: 1600, included: [{ id: "release-checklist" }], omitted: [], total: 1, truncated: false },
      contextualRules: [],
      activeSessions: [{ cwd: "D:/proj", chars: 420, contextual: { included: [{ id: "ts-rule" }], omitted: [], maxChars: 800, total: 1 } }],
      all: { text: "", chars: 0 }
    },
    ...overrides
  };
}

function probe(overrides = {}) {
  return {
    ok: true,
    checkedAt: NOW,
    repository: { owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "auto" },
    resolvedRef: "main",
    defaultBranch: "main",
    private: true,
    archived: false,
    disabled: false,
    permissions: { admin: true, maintain: true, push: true, triage: true, pull: true },
    treeSha: "d".repeat(40),
    truncated: false,
    entryCount: 20,
    manifestPresent: true,
    manifestValid: true,
    manifestError: "",
    manifestEntries: 11,
    manifestVersion: "1.0.0",
    standardFiles: [],
    standardFileCount: 11,
    rateLimit: { remaining: 4980, limit: 5000, resetAt: "2026-12-21T07:00:00.000Z", resource: "core" },
    ...overrides
  };
}

function run(overrides = {}) {
  return runDoctor({ status: status(overrides.status), probe: overrides.probe === undefined ? probe(overrides.probeOverrides) : overrides.probe, history: overrides.history ?? [], tools: overrides.tools ?? ["onboard_list", "onboard_get", "onboard_search", "onboard_sync"], now: NOW });
}

function check(result, id) {
  for (const section of result.sections) {
    const found = section.checks.find((item) => item.id === id);
    if (found) return found;
  }
  return null;
}

test("healthy status passes every check and produces a readable report", () => {
  const result = run();
  assert.equal(result.overall, "pass");
  assert.equal(result.overallLabel, DOCTOR_OVERALL_LABELS.pass);
  assert.equal(result.sections.length, 5);
  assert.deepEqual(result.sections.map((section) => section.id), DOCTOR_SECTIONS.map((section) => section.id));
  assert.deepEqual(result.summary, { pass: 22, warn: 0, fail: 0, skip: 0 });
  assert.equal(check(result, "connection.reach").status, "pass");
  assert.match(check(result, "connection.reach").detail, /私有仓库/);
  assert.match(check(result, "connection.branch").detail, /跟随默认分支/);
  assert.match(check(result, "sync.freshness").detail, /300 秒/);
  assert.match(check(result, "injection.budget").detail, /320 \/ 1600/);
  assert.match(check(result, "injection.sessions").detail, /匹配 1 条场景规则/);
  assert.equal(check(result, "authoring.write").status, "pass");
  assert.equal(check(result, "history.restore").status, "pass");
  assert.match(result.reportMarkdown, /^# 同频 Onboard Sync 体检报告/);
  assert.match(result.reportMarkdown, /结论：一切正常/);
  assert.match(result.reportMarkdown, /## 连接与凭据/);
  assert.match(result.reportMarkdown, /✅ \*\*实时访问 GitHub\*\*/);
  assert.match(result.reportMarkdown, /未包含 token/);
});

test("auth failure downgrades to warning when cache survives and fails without cache", () => {
  const authProbe = { ok: false, error: { code: "auth", message: "GitHub 凭据无效或已过期。", hint: "运行 gh auth login。" } };
  const withCache = run({ probe: authProbe });
  assert.equal(withCache.overall, "warn");
  assert.equal(check(withCache, "connection.reach").status, "warn");
  assert.match(check(withCache, "connection.reach").detail, /凭据无效或权限不足/);
  assert.equal(check(withCache, "connection.visibility").status, "skip");
  assert.equal(check(withCache, "authoring.write").status, "skip");
  assert.match(withCache.reportMarkdown, /⚠️ \*\*实时访问 GitHub\*\*/);

  const withoutCache = run({
    probe: authProbe,
    status: {
      status: { state: "error", paused: false, syncing: false, source: "none", lastAttemptAt: null, lastSuccessAt: null, nextSyncAt: null, revision: null, error: { message: "GitHub 凭据无效或已过期。" }, failures: 2 },
      standards: [],
      counts: { total: 0 },
      manifest: null,
      manifestSource: "auto",
      storage: { seed: false },
      injection: { enabled: true, bound: true, promptError: "", resident: { text: "", chars: 0, maxChars: 1600, included: [], omitted: [], total: 0 }, activeSessions: [] },
      drafts: []
    }
  });
  assert.equal(withoutCache.overall, "fail");
  assert.equal(check(withoutCache, "connection.reach").status, "fail");
  assert.equal(check(withoutCache, "sync.last").status, "fail");
  assert.equal(check(withoutCache, "sync.source").status, "warn");
});

test("seed or unconfigured cache is reported clearly", () => {
  const seed = run({
    status: {
      status: { state: "idle", paused: false, syncing: false, source: "seed", lastAttemptAt: null, lastSuccessAt: null, nextSyncAt: null, revision: null, error: null, failures: 0 },
      standards: [standard()],
      counts: { total: 1 },
      manifest: null,
      manifestSource: "auto",
      storage: { seed: true }
    },
    history: []
  });
  assert.equal(seed.overall, "warn");
  assert.equal(check(seed, "sync.source").status, "warn");
  assert.equal(check(seed, "sync.last").status, "warn");
  assert.equal(check(seed, "sync.freshness").status, "skip");
  assert.equal(check(seed, "sync.manifest").status, "pass");
  assert.match(check(seed, "sync.source").detail, /内置示例/);

  const unconfigured = run({ status: { settings: settings({ repository: { owner: "", repo: "", ref: "auto" } }), repository: { owner: "", repo: "", ref: "auto" }, status: { source: "none", paused: false, error: null, failures: 0, lastSuccessAt: null }, standards: [], counts: { total: 0 }, injection: { enabled: true, bound: false, promptError: "", resident: { chars: 0, maxChars: 1600, included: [], omitted: [], total: 0 }, activeSessions: [] }, drafts: [], warnings: [], manifest: null, storage: { seed: false } } });
  assert.equal(check(unconfigured, "config.repo").status, "fail");
  assert.equal(unconfigured.overall, "fail");
});

test("stale cache and paused refresh produce distinct warnings", () => {
  const result = run({
    status: {
      settings: settings({ paused: true, refreshIntervalSeconds: 300 }),
      status: { state: "paused", paused: true, syncing: false, source: "github", lastAttemptAt: "2026-12-19T20:00:00.000Z", lastSuccessAt: "2026-12-19T20:00:00.000Z", nextSyncAt: null, revision: "c26e832", error: null, failures: 0 }
    }
  });
  assert.equal(result.overall, "warn");
  assert.equal(check(result, "sync.freshness").status, "warn");
  assert.match(check(result, "sync.freshness").detail, /已暂停自动刷新/);
  assert.equal(check(result, "sync.auto").status, "warn");
  assert.match(check(result, "sync.auto").detail, /已暂停/);
});

test("sync error is a warning with cache, includes failure count after repeated failures", () => {
  const result = run({
    status: {
      status: { state: "error", paused: false, syncing: false, source: "github", lastAttemptAt: "2026-12-21T05:59:40.000Z", lastSuccessAt: "2026-12-21T05:00:00.000Z", nextSyncAt: "2026-12-21T06:05:00.000Z", revision: "c26e832", error: { message: "GitHub API 速率受限，约 2 分钟后恢复。" }, failures: 4 }
    }
  });
  assert.equal(result.overall, "warn");
  const last = check(result, "sync.last");
  assert.equal(last.status, "warn");
  assert.match(last.detail, /连续失败 4 次/);
  assert.match(last.detail, /速率受限/);
});

test("manifest parse failure and LFS-style warnings are surfaced", () => {
  const result = run({ probeOverrides: { manifestPresent: true, manifestValid: false, manifestError: ".onboard-sync.json 不是合法 JSON：Unexpected token" } });
  assert.equal(result.overall, "fail");
  assert.equal(check(result, "connection.manifest").status, "fail");
  assert.match(check(result, "connection.manifest").detail, /不是合法 JSON/);
  const warned = run({ status: { warnings: ["standards/a.md 规则超过 240 字符已被截断", "standards/b.md 缺少 title"] } });
  assert.equal(check(warned, "sync.warnings").status, "warn");
  assert.match(check(warned, "sync.warnings").detail, /2 条警告/);
});

test("public repo, missing push permission and open PR drafts are flagged", () => {
  const result = run({
    probeOverrides: { private: false, permissions: { admin: false, maintain: false, push: false, triage: false, pull: true } },
    status: { drafts: [{ id: "draft-1", proposal: { state: "open", number: 12 } }, { id: "draft-2" }] }
  });
  assert.equal(result.overall, "warn");
  assert.equal(check(result, "connection.visibility").status, "warn");
  assert.equal(check(result, "authoring.write").status, "warn");
  assert.equal(check(result, "authoring.drafts").status, "pass");
  assert.match(check(result, "authoring.drafts").detail, /开放 PR 1/);
  assert.equal(check(result, "authoring.reviews").status, "warn");
  assert.match(check(result, "authoring.reviews").detail, /#12/);
});

test("archived repository and low remaining rate limit are warnings", () => {
  const result = run({ probeOverrides: { archived: true, rateLimit: { remaining: 5, limit: 5000, resetAt: "2026-12-21T07:00:00.000Z" } } });
  assert.equal(check(result, "connection.archived").status, "warn");
  assert.equal(check(result, "connection.rate").status, "warn");
  assert.equal(result.overall, "warn");
});

test("injection issues: omitted budget, disabled injection, missing hook, tools and session truncation", () => {
  const omitted = run({
    status: {
      injection: {
        enabled: true,
        bound: true,
        promptError: "",
        resident: { chars: 1590, maxChars: 1600, included: [{ id: "a" }], omitted: [{ id: "b" }], total: 2 },
        activeSessions: []
      }
    }
  });
  assert.equal(check(omitted, "injection.budget").status, "warn");
  assert.match(check(omitted, "injection.budget").detail, /因预算未纳入 1 条/);
  assert.equal(check(omitted, "injection.sessions").status, "pass");

  const disabled = run({ status: { settings: settings({ injection: { enabled: false, maxChars: 1600, contextualMaxChars: 800 } }), injection: { enabled: false, bound: true, promptError: "", resident: { chars: 300, maxChars: 1600, included: [{ id: "a" }], omitted: [], total: 1 }, activeSessions: [] } } });
  assert.equal(check(disabled, "injection.enabled").status, "warn");
  assert.equal(check(disabled, "injection.hook"), null);

  const broken = run({
    status: {
      injection: {
        enabled: true,
        bound: false,
        promptError: "systemPrompt.section 不可用",
        resident: { chars: 300, maxChars: 1600, included: [], omitted: [], total: 0 },
        activeSessions: []
      }
    },
    tools: ["onboard_list", "onboard_get"]
  });
  const hook = check(broken, "injection.hook");
  assert.equal(hook.status, "fail");
  assert.match(hook.detail, /systemPrompt\.section 不可用/);
  assert.equal(check(broken, "injection.budget").status, "warn");
  assert.equal(check(broken, "injection.tools").status, "fail");
  assert.match(check(broken, "injection.tools").detail, /onboard_search、onboard_sync/);

  const sessions = run({
    status: {
      injection: {
        enabled: true,
        bound: true,
        promptError: "",
        resident: { chars: 300, maxChars: 1600, included: [{ id: "a" }], omitted: [], total: 1 },
        activeSessions: [
          { cwd: "D:/a", chars: 800, contextual: { included: [{ id: "x" }], omitted: [{ id: "y" }], maxChars: 800 } },
          { cwd: "D:/b", chars: 700, contextual: { included: [], omitted: [], maxChars: 800 } }
        ]
      }
    }
  });
  assert.equal(check(sessions, "injection.sessions").status, "warn");
  assert.match(check(sessions, "injection.sessions").detail, /2 个活动工作区 · 匹配 1 条场景规则 · 因预算省略 1 条/);
});

test("near-budget usage warns at 85 percent and missing tool list is skipped", () => {
  const near = run({
    status: {
      injection: {
        enabled: true,
        bound: true,
        promptError: "",
        resident: { chars: 1400, maxChars: 1600, included: [{ id: "a" }], omitted: [], total: 1 },
        activeSessions: []
      }
    },
    tools: []
  });
  assert.equal(check(near, "injection.budget").status, "warn");
  assert.match(check(near, "injection.budget").detail, /接近上限/);
  assert.equal(check(near, "injection.tools").status, "skip");
  assert.equal(check(near, "injection.tools").detail, "未提供工具清单，跳过工具级检查。");
});

test("history entries, restored state and restore/export hints are reflected", () => {
  const entries = [
    { id: "snap-two-0002", label: "发布后", kind: "auto", createdAt: "2026-12-21T05:50:00.000Z" },
    { id: "snap-one-0001", label: "基线", kind: "baseline", createdAt: "2026-12-20T10:00:00.000Z" }
  ];
  const result = run({ history: entries, status: { cache: { restoredFrom: "snap-one-0001", restoredAt: "2026-12-21T05:55:00.000Z" } } });
  assert.equal(check(result, "history.entries").status, "pass");
  assert.match(check(result, "history.entries").detail, /2 \/ 24 条/);
  assert.match(check(result, "history.entries").detail, /2026-12-20 10:00 UTC → 2026-12-21 05:50 UTC/);
  assert.equal(check(result, "history.restore").status, "warn");
  assert.match(check(result, "history.restore").detail, /snap-one-0001/);
  assert.match(result.reportMarkdown, /如果不还要保留|如仍需保留|如果还要保留/);
});

test("diffDoctorReports classifies fixed, regressed, changed and removed checks", () => {
  const before = run({ status: { settings: settings({ paused: true }), status: { state: "paused", paused: true, syncing: false, source: "github", lastAttemptAt: "2026-12-19T20:00:00.000Z", lastSuccessAt: "2026-12-19T20:00:00.000Z", nextSyncAt: null, revision: "c26e832", error: null, failures: 0 } } });
  assert.equal(before.overall, "warn");
  const after = run();
  const diff = diffDoctorReports(before, after);
  assert.equal(diff.hasChanges, true);
  assert.ok(diff.fixed.some((item) => item.id === "sync.auto"));
  assert.ok(diff.fixed.some((item) => item.id === "sync.freshness"));
  assert.equal(diff.regressed.length, 0);

  const mutated = structuredClone(after);
  const target = mutated.sections.find((section) => section.id === "injection").checks.find((item) => item.id === "injection.hook");
  target.status = "fail";
  target.statusLabel = "未通过";
  const regression = diffDoctorReports(after, mutated);
  assert.ok(regression.regressed.some((item) => item.id === "injection.hook" && item.from === "pass" && item.to === "fail"));
  assert.equal(regression.fixed.length, 0);
  assert.equal(diffDoctorReports(after, after).hasChanges, false);
});

test("report escapes pipes and never includes unknown secret fields", () => {
  const poisoned = run({ probeOverrides: { secret: "ghp_leak", token: "ghp_leak" }, status: { warnings: ["a | b | c"], settings: { ...settings(), token: "ghp_leak" } } });
  const report = renderDoctorReport({
    checkedAt: poisoned.checkedAt,
    repository: { ...poisoned.repository, key: "a|b" },
    overall: poisoned.overall,
    summary: poisoned.summary,
    sections: [{ id: "x", title: "测试", checks: [{ id: "x", label: "A|B", status: "warn", statusLabel: DOCTOR_STATUS_LABELS.warn, detail: "x | y", hint: "h | h" }] }]
  });
  assert.equal(report.includes("ghp_leak"), false);
  assert.match(report, /A\\\|B/);
  assert.match(report, /x \\\| y/);
});

test("tool names and counts are summarized when extra tools exist", () => {
  const result = run({ tools: ["onboard_list", "onboard_get", "onboard_search", "onboard_sync", "extra_tool"] });
  const tools = check(result, "injection.tools");
  assert.equal(tools.status, "pass");
  assert.match(tools.detail, /已注册 onboard_list \/ onboard_get \/ onboard_search \/ onboard_sync 等 5 个工具/);
});
