import test from "node:test";
import assert from "node:assert/strict";
import { buildReleaseReport, buildSetupGuide, renderReleaseReportMarkdown } from "../src/host/delivery.js";
import { analyzeInsights, createEmptyInsights, recordInjection, recordToolCall } from "../src/host/insights.js";

const NOW = "2026-12-21T09:10:00.000Z";
const NOW_MS = Date.parse(NOW);

function makeStatus(overrides = {}) {
  const base = {
    version: "10.0.0",
    repository: { owner: "acme", repo: "standards", ref: "main", key: "acme/standards@main", url: "https://github.com/acme/standards" },
    settings: {
      repository: { owner: "acme", repo: "standards", ref: "main" },
      refreshIntervalSeconds: 1800,
      paused: false,
      injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 }
    },
    status: {
      source: "github",
      revision: "abcdef1234567890abcdef1234567890abcdef12",
      paused: false,
      error: null,
      lastSuccessAt: "2026-12-21T08:50:00.000Z"
    },
    counts: { total: 11, enabled: 9, always: 4, matching: 3, manual: 2 },
    injection: {
      enabled: true,
      bound: true,
      promptError: null,
      resident: { chars: 1100, maxChars: 1600 },
      activeSessions: [{ cwd: "D:/work/app", chars: 1100 }]
    },
    doctor: { lastCheckedAt: "2026-12-21T09:00:00.000Z", overall: "pass" },
    history: [
      { label: "旧快照", kind: "manual", capturedAt: "2026-12-20T08:50:00.000Z" },
      { label: "本机基线", kind: "baseline", capturedAt: "2026-12-21T08:50:00.000Z" }
    ],
    historyLimit: 24,
    cache: { restoredFrom: null },
    activity: [
      { at: "2026-12-21T08:55:00.000Z", kind: "sync", message: "synced" },
      { at: "2026-12-21T09:05:00.000Z", kind: "inject", message: "injected" }
    ],
    recipe: {
      total: 2,
      activeRecipeId: "recipe-release",
      activeName: "发版检查",
      applied: true,
      selectedCount: 4,
      validCount: 4,
      missingCount: 0,
      alwaysCount: 4,
      matchingCount: 0,
      maxChars: 2400,
      contextualMaxChars: 300,
      warning: null
    }
  };
  return deepMerge(base, overrides);
}

function deepMerge(base, patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return patch === undefined ? base : patch;
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value) && base[key] && typeof base[key] === "object" && !Array.isArray(base[key])) {
      out[key] = deepMerge(base[key], value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function doctorReport(overall = "pass") {
  const counts = overall === "pass" ? { pass: 22, warn: 0, fail: 0, skip: 0 } : overall === "warn" ? { pass: 21, warn: 1, fail: 0, skip: 0 } : { pass: 20, warn: 0, fail: 2, skip: 0 };
  const titles = ["连接与凭据", "同步与数据", "注入与上下文", "协作与权限", "本机历史"];
  const per = [6, 6, 5, 3, 2];
  const sections = titles.map((title, index) => ({
    id: `s${index + 1}`,
    title,
    checks: Array.from({ length: per[index] }, (_, i) => ({
      id: `c-${index}-${i}`,
      status:
        overall === "warn" && index === 1 && i === 0
          ? "warn"
          : overall === "fail" && index === 0 && i < 2
            ? "fail"
            : "pass"
    }))
  }));
  return {
    checkedAt: "2026-12-21T09:00:00.000Z",
    overall,
    overallLabel: overall === "pass" ? "全部通过" : overall === "warn" ? "有需关注项" : "有未通过项",
    summary: counts,
    sections
  };
}

function activeInsights() {
  const standards = [
    { id: "verify-before-delivery", title: "验证后再交付", priority: "core", effectiveActivation: "always", enabled: true, owner: "team", checks: ["test"] },
    { id: "clear-delivery-notes", title: "交付说明写清楚", priority: "optional", effectiveActivation: "manual", enabled: true, owner: "team", checks: ["note"] }
  ];
  let state = createEmptyInsights("2026-12-19T00:00:00.000Z");
  state = recordInjection(state, {
    at: "2026-12-21T08:50:00.000Z",
    cwd: "D:/work/app",
    includedIds: ["verify-before-delivery"],
    omittedIds: ["clear-delivery-notes"],
    chars: 1100,
    truncated: true
  });
  state = recordToolCall(state, { at: "2026-12-21T08:51:00.000Z", tool: "get", ids: ["verify-before-delivery"], cwd: "D:/work/app" });
  state = recordToolCall(state, { at: "2026-12-21T08:52:00.000Z", tool: "search", cwd: "D:/work/app", ids: [] });
  return analyzeInsights(state, { standards, now: NOW });
}

test("buildSetupGuide reflects real progress and never persists", () => {
  const fresh = makeStatus({
    status: { source: "seed", revision: null, error: null },
    injection: { enabled: true, bound: true, promptError: null, resident: { chars: 400, maxChars: 1600 } },
    doctor: { lastCheckedAt: null, overall: null },
    recipe: { total: 0, applied: false, activeName: null }
  });
  let guide = buildSetupGuide(fresh);
  assert.equal(guide.total, 4);
  assert.equal(guide.done, 1);
  assert.equal(guide.percent, 25);
  assert.equal(guide.complete, false);
  assert.equal(guide.next, "connect");
  assert.equal(guide.steps[0].state, "todo");
  assert.equal(guide.steps[1].state, "done");
  assert.match(guide.steps[0].detail, /种子快照/);
  assert.equal(guide.steps[0].action.type, "navigate");

  guide = buildSetupGuide(makeStatus());
  assert.equal(guide.complete, true);
  assert.equal(guide.done, 4);
  assert.equal(guide.percent, 100);
  assert.equal(guide.next, null);
  assert.match(guide.steps[0].detail, /acme\/standards@main/);
  assert.match(guide.steps[3].detail, /发版检查/);
});

test("prompt errors and a warn doctor stay in attention and are never counted done", () => {
  const status = makeStatus({
    doctor: { lastCheckedAt: "2026-12-21T09:00:00.000Z", overall: "warn" },
    injection: { promptError: "boom" }
  });
  const guide = buildSetupGuide(status);
  assert.equal(guide.steps[1].done, false);
  assert.equal(guide.steps[1].state, "attention");
  assert.equal(guide.steps[2].done, false);
  assert.equal(guide.steps[2].state, "attention");
  assert.equal(guide.steps[3].done, true);
  assert.equal(guide.steps[3].state, "done");
  assert.equal(guide.next, "injection");
  assert.equal(guide.done, 2);
  assert.equal(guide.complete, false);
  assert.match(guide.steps[1].detail, /boom/);

  const disconnected = buildSetupGuide(makeStatus({ injection: { enabled: false, bound: false } }));
  assert.equal(disconnected.steps[1].done, false);
  assert.equal(disconnected.steps[1].state, "todo");
  assert.match(disconnected.steps[1].detail, /开关已关闭/);
});

test("a bound prompt error blocks ready and marks injection incomplete", () => {
  const status = makeStatus({ injection: { promptError: "section registry unavailable" } });
  const { report, markdown } = buildReport({ status, doctorReport: doctorReport("pass") });
  assert.equal(report.verdict.level, "blocked");
  assert.match(report.verdict.summary, /最近一次注入报错：section registry unavailable/);
  assert.equal(report.guide.complete, false);
  assert.equal(report.guide.done, 3);
  const injectionStep = report.guide.steps.find((step) => step.key === "injection");
  assert.equal(injectionStep.done, false);
  assert.equal(injectionStep.state, "attention");
  assert.equal(report.guide.next, "injection");
  const injectionItem = report.checklist.find((item) => item.key === "injection");
  assert.equal(injectionItem.ok, false);
  assert.equal(injectionItem.tone, "error");
  assert.doesNotMatch(report.verdict.summary, /均正常/);
  assert.doesNotMatch(markdown, /可以交付/);
  assert.doesNotMatch(markdown, /- \[x\] 2\. \*\*把标准注入会话\*\*/);
  assert.doesNotMatch(markdown, /四步接入已全部完成/);
  assert.match(markdown, /- \[ \] 2\. \*\*把标准注入会话\*\*/);
});

test("empty status produces a safe blocked report and markdown", () => {
  const { report, markdown } = buildReport({});
  assert.equal(report.verdict.level, "blocked");
  assert.deepEqual(report.repository.slug, "");
  assert.equal(report.guide.total, 4);
  assert.equal(report.guide.done, 0);
  assert.equal(report.checklist.length, 6);
  assert.equal(report.doctor.overall, null);
  assert.equal(report.insights.hasActivity, false);
  assert.equal(report.history.limit, 24);
  assert.equal(report.version, "unknown");
  assert.doesNotMatch(markdown, /undefined|NaN|\[object Object\]/);
  assert.match(markdown, /^# 同频 Onboard Sync 交付健康报告/);
  assert.match(markdown, /需要处理/);
  assert.match(markdown, /尚未运行体检/);
  assert.match(markdown, /尚未创建场景配方/);
});

test("healthy status with doctor report and insights yields a ready report", () => {
  const insights = activeInsights();
  const { report, markdown } = buildReport({ status: makeStatus(), insights, doctorReport: doctorReport("pass") });
  assert.equal(report.verdict.level, "ready");
  assert.equal(report.verdict.label, "可以交付");
  assert.match(report.verdict.summary, /发版检查/);
  assert.equal(report.reportVersion, 1);
  assert.equal(report.generatedAt, NOW);
  assert.equal(report.repository.slug, "acme/standards");
  assert.equal(report.repository.revision, "abcdef1234567890abcdef1234567890abcdef12");
  assert.equal(report.guide.complete, true);
  assert.equal(report.doctor.overall, "pass");
  assert.deepEqual(report.doctor.summary, { pass: 22, warn: 0, fail: 0, skip: 0 });
  assert.equal(report.doctor.sections.length, 5);
  assert.equal(report.doctor.sections[0].title, "连接与凭据");
  assert.equal(report.insights.hasActivity, true);
  assert.equal(report.insights.totals.promptRenders, 1);
  assert.equal(report.insights.totals.toolCalls, 2);
  assert.equal(report.insights.totals.toolGets, 1);
  assert.equal(report.insights.totals.searchMisses, 1);
  assert.equal(report.insights.totals.truncatedRenders, 1);
  assert.equal(report.insights.coverage.total, 2);
  assert.equal(report.insights.coverage.active, 1);
  assert.equal(report.insights.coverage.budget, 1);
  assert.equal(report.insights.privacy.storesPromptText, false);
  assert.equal(report.recipes.applied, true);
  assert.equal(report.recipes.activeName, "发版检查");
  assert.equal(report.history.count, 2);
  assert.equal(report.history.latest.label, "本机基线");
  assert.equal(report.activity.lastAt, "2026-12-21T09:05:00.000Z");
  assert.ok(report.checklist.every((item) => item.ok), "all checklist items should pass in the healthy fixture");
  assert.match(markdown, /可以交付/);
  assert.match(markdown, /- \[x\] 1\. \*\*连接团队仓库\*\*/);
  assert.match(markdown, /四步接入已全部完成（4\/4）/);
  assert.match(markdown, /\| 连接与凭据 \| 6 \| 0 \| 0 \| 0 \|/);
  assert.match(markdown, /注入 1 次 · 平均 1100 字符 · 超出预算 1 次/);
  assert.match(markdown, /工具调用 2 次（list 0 \/ get 1 \/ search 1）/);
  assert.match(markdown, /已激活：发版检查 · 4 条标准/);
  assert.match(markdown, /预算：常驻 2400 字符 · 场景层 300 字符/);
  assert.match(markdown, /快照：2\/24 · 最新「本机基线」/);
  assert.match(markdown, /## 边界与隐私/);
  // JSON-serializable and deterministic for the same inputs.
  const again = buildReport({ status: makeStatus(), insights, doctorReport: doctorReport("pass") });
  assert.deepEqual(JSON.parse(JSON.stringify(report)), again.report);
  assert.equal(markdown, again.markdown);
});

test("healthy sync and injection without any doctor run stays honestly attention", () => {
  const status = makeStatus({
    doctor: { lastCheckedAt: null, overall: null },
    recipe: { total: 0, activeRecipeId: null, activeName: null, applied: false, selectedCount: 0, validCount: 0, missingCount: 0, maxChars: 1600, contextualMaxChars: 800, warning: null }
  });
  const { report, markdown } = buildReport({ status, doctorReport: null });
  assert.equal(report.verdict.level, "attention");
  assert.equal(report.verdict.label, "先看提醒");
  assert.match(report.verdict.summary, /尚未运行体检/);
  assert.equal(report.guide.done, 2);
  assert.equal(report.guide.complete, false);
  assert.equal(report.guide.steps.find((step) => step.key === "doctor").state, "todo");
  assert.equal(report.checklist.find((item) => item.key === "doctor").tone, "muted");
  assert.match(markdown, /尚未运行体检/);
});

test("verdict escalates on real blockers and reminds on non-fatal issues", () => {
  let { report } = buildReport({ status: makeStatus({ status: { source: "seed", revision: null }, recipe: { total: 0, applied: false } }), doctorReport: doctorReport("pass") });
  assert.equal(report.verdict.level, "attention");
  assert.match(report.verdict.summary, /种子快照/);
  assert.equal(report.checklist.find((item) => item.key === "source").tone, "warn");

  const structuredError = {
    code: "sync_failed",
    message: "network down while fetching standards",
    hint: "检查网络后重试",
    at: "2026-12-21T09:04:00.000Z"
  };
  let markdown = "";
  ({ report, markdown } = buildReport({
    status: makeStatus({ status: { error: structuredError, paused: true } }),
    doctorReport: doctorReport("pass")
  }));
  assert.equal(report.verdict.level, "attention");
  assert.match(report.verdict.summary, /上次同步失败：network down while fetching standards/);
  assert.match(report.verdict.summary, /自动刷新已暂停/);
  assert.doesNotMatch(JSON.stringify(report) + markdown, /\[object Object\]/);
  assert.equal(report.guide.steps[0].done, false);
  assert.equal(report.guide.steps[0].state, "attention");
  assert.equal(report.guide.next, "connect");
  const sourceItem = report.checklist.find((item) => item.key === "source");
  assert.equal(sourceItem.ok, false);
  assert.equal(sourceItem.tone, "error");
  assert.match(sourceItem.detail, /上次同步失败：network down while fetching standards/);
  assert.doesNotMatch(markdown, /- \[x\] 1\. \*\*连接团队仓库\*\*/);

  ({ report } = buildReport({ status: makeStatus({ doctor: { overall: "warn" } }), doctorReport: doctorReport("warn") }));
  assert.equal(report.verdict.level, "attention");
  assert.match(report.verdict.summary, /1 项需关注/);
  assert.equal(report.checklist.find((item) => item.key === "doctor").tone, "warn");

  ({ report } = buildReport({ status: makeStatus({ doctor: { overall: "fail" } }), doctorReport: doctorReport("fail") }));
  assert.equal(report.verdict.level, "blocked");
  assert.match(report.verdict.summary, /2 项未通过/);

  ({ report } = buildReport({ status: makeStatus({ injection: { enabled: false, bound: false } }), doctorReport: doctorReport("pass") }));
  assert.equal(report.verdict.level, "blocked");
  assert.match(report.verdict.summary, /注入已关闭/);
  assert.equal(report.checklist.find((item) => item.key === "injection").tone, "error");

  ({ report } = buildReport({ status: makeStatus({ injection: { bound: false } }), doctorReport: doctorReport("pass") }));
  assert.equal(report.verdict.level, "blocked");
  assert.match(report.verdict.summary, /尚未挂载/);

  ({ report } = buildReport({ status: makeStatus({ recipe: { missingCount: 1, warning: "配方引用的标准已不存在" } }), doctorReport: doctorReport("pass") }));
  assert.equal(report.verdict.level, "attention");
  assert.match(report.verdict.summary, /配方引用的标准已不存在/);
  assert.doesNotMatch(report.verdict.summary, /1 条标准已不在仓库/);
  assert.equal(report.verdict.reasons.length, 1);
  assert.equal(/。；/.test(report.verdict.summary), false);
  const missingRecipe = report.guide.steps.find((step) => step.key === "recipe");
  assert.equal(missingRecipe.done, false);
  assert.equal(missingRecipe.state, "attention");
  assert.equal(report.guide.next, "recipe");
  assert.equal(report.guide.complete, false);
  assert.equal(report.checklist.find((item) => item.key === "recipe").tone, "warn");

  ({ report } = buildReport({ status: makeStatus({ recipe: { missingCount: 1, warning: null } }), doctorReport: doctorReport("pass") }));
  assert.equal(report.verdict.level, "attention");
  assert.match(report.verdict.summary, /1 条标准已不在仓库/);
  assert.equal(report.verdict.reasons.length, 1);
  assert.equal(report.guide.complete, false);
});

test("a recipe with missing standards is never counted as a completed step", () => {
  const summary = {
    applied: true,
    activeName: "缺一条",
    selectedCount: 2,
    validCount: 1,
    missingCount: 1,
    alwaysCount: 2,
    matchingCount: 0,
    maxChars: 1600,
    contextualMaxChars: 800,
    warning: "配方「缺一条」有 1 条标准不在当前清单中：rule-b。"
  };
  const { report, markdown } = buildReport({ status: makeStatus(), recipeSummary: summary, doctorReport: doctorReport("pass") });
  assert.equal(report.verdict.level, "attention");
  assert.equal(report.guide.done, 3);
  assert.equal(report.guide.complete, false);
  const recipeStep = report.guide.steps.find((step) => step.key === "recipe");
  assert.equal(recipeStep.done, false);
  assert.equal(recipeStep.state, "attention");
  assert.equal(recipeStep.action.label, "修正配方");
  assert.equal(report.guide.next, "recipe");
  assert.equal(report.checklist.find((item) => item.key === "recipe").tone, "warn");
  assert.doesNotMatch(markdown, /- \[x\] 4\. \*\*激活场景配方\*\*/);
  assert.match(markdown, /- \[ \] 4\. \*\*激活场景配方\*\*/);
  assert.doesNotMatch(markdown, /四步接入已全部完成/);
  assert.doesNotMatch(markdown, /\[object Object\]/);
  assert.equal(/。；/.test(markdown), false);
});

test("effective overlay counts, including inherited defaults, drive the exported report", () => {
  const summary = {
    applied: true,
    activeName: "继承层",
    selectedCount: 2,
    validCount: 2,
    missingCount: 0,
    alwaysCount: 0,
    matchingCount: 0,
    maxChars: 1600,
    contextualMaxChars: 800,
    warning: null,
    effectiveCounts: { enabled: 2, always: 1, matching: 1, manual: 0 }
  };
  const { report, markdown } = buildReport({ status: makeStatus(), recipeSummary: summary, doctorReport: doctorReport("pass") });
  assert.equal(report.verdict.level, "ready");
  assert.equal(report.recipes.alwaysCount, 1);
  assert.equal(report.recipes.matchingCount, 1);
  assert.match(markdown, /已激活：继承层 · 2 条标准（常驻 1 · 匹配 1）/);
  assert.doesNotMatch(markdown, /常驻 0 · 匹配 0/);
});

test("R16: promptless or on-demand-only recipe counts can never look ready or complete", () => {
  const cases = [
    { name: "无prompt", effective: { enabled: 2, always: 0, matching: 0, manual: 2, injectable: 0, missingPrompt: 2 }, reason: /有效英文 prompt/ },
    { name: "仅按需", effective: { enabled: 2, always: 0, matching: 0, manual: 2, injectable: 2, missingPrompt: 0 }, reason: /按需层/ },
    { name: "有缺prompt", warning: "配方「有缺prompt」有 1 条所选标准缺少有效英文 prompt。", effective: { enabled: 2, always: 1, matching: 0, manual: 1, injectable: 1, missingPrompt: 1 }, reason: /缺少有效英文 prompt/ }
  ];
  for (const item of cases) {
    const summary = {
      applied: true,
      activeName: item.name,
      selectedCount: 2,
      validCount: 2,
      injectableCount: 2,
      missingCount: 0,
      alwaysCount: 2,
      matchingCount: 0,
      maxChars: 2400,
      contextualMaxChars: 300,
      warning: item.warning ?? null,
      effectiveCounts: item.effective
    };
    const report = buildReleaseReport({
      status: makeStatus({ recipe: summary }),
      recipeSummary: summary,
      doctorReport: doctorReport("pass")
    });
    const markdown = renderReleaseReportMarkdown(report);
    assert.notEqual(report.verdict.level, "ready", `${item.name}: must never be ready`);
    assert.equal(report.verdict.level, "attention");
    assert.equal(report.guide.complete, false);
    const recipeStep = report.guide.steps.find((step) => step.key === "recipe");
    assert.equal(recipeStep.done, false);
    assert.match(recipeStep.detail, item.reason);
    assert.equal(report.checklist.find((entry) => entry.key === "recipe").tone, "warn");
    assert.doesNotMatch(markdown, /四步接入已全部完成|可以交付/);
  }
});

test("exported Markdown escapes untrusted labels into inert text", () => {
  const insights = activeInsights();
  insights.gaps = [
    {
      kind: "g",
      tone: "warn",
      title: '<img src=x onerror=alert(1)> [点我](javascript:alert(1))',
      detail: "<script>alert(1)</script> | 带竖线"
    }
  ];
  insights.suggestions = [{ id: "s", tone: "info", title: "[x](javascript:alert(1))", detail: "<b>hi</b>", action: null }];
  const summary = {
    applied: true,
    activeName: "[x](javascript:alert(1))<img src=x onerror=alert(1)>",
    selectedCount: 2,
    validCount: 2,
    missingCount: 0,
    alwaysCount: 1,
    matchingCount: 1,
    maxChars: 1600,
    contextualMaxChars: 800,
    warning: null
  };
  const status = makeStatus({
    repository: { owner: "acme|corp<script>", repo: "standards" },
    history: [{ label: "<img src=x onerror=alert(1)>", kind: "manual", capturedAt: NOW }]
  });
  const { report, markdown } = buildReport({ status, recipeSummary: summary, insights, doctorReport: doctorReport("pass") });
  const lowered = markdown.toLowerCase();
  for (const raw of ["<img", "<script", "<b>", "](javascript:"]) {
    assert.equal(lowered.includes(raw), false, `raw markup leaked: ${raw}`);
  }
  assert.match(markdown, /&lt;img src=x onerror=alert\\\(1\\\)&gt;/);
  assert.match(markdown, /&lt;script&gt;alert\\\(1\\\)&lt;\/script&gt;/);
  assert.match(markdown, /acme\\\|corp&lt;script&gt;\/standards/);
  assert.doesNotMatch(markdown, /\[object Object\]/);
});

test("doctor fallback works without a full report and recomputes section counts", () => {
  const status = makeStatus({ doctor: { lastCheckedAt: "2026-12-21T09:00:00.000Z", overall: "pass" } });
  let { report, markdown } = buildReport({ status });
  assert.equal(report.doctor.overall, "pass");
  assert.equal(report.doctor.overallLabel, "全部通过");
  assert.equal(report.doctor.summary, null);
  assert.deepEqual(report.doctor.sections, []);
  assert.match(markdown, /最近体检：2026-12-21 09:00 UTC · 全部通过/);

  const minimal = {
    checkedAt: "2026-12-21T09:00:00.000Z",
    overall: "warn",
    sections: [
      { id: "a", title: "A", checks: [{ status: "pass" }, { status: "warn" }] },
      { id: "b", checks: [{ status: "pass" }] }
    ]
  };
  ({ report, markdown } = buildReport({ status, doctorReport: minimal }));
  assert.deepEqual(report.doctor.summary, { pass: 2, warn: 1, fail: 0, skip: 0 });
  assert.equal(report.doctor.overallLabel, "有需关注项");
  assert.equal(report.doctor.sections[1].title, "检查分组");
  assert.match(markdown, /\| A \| 1 \| 1 \| 0 \| 0 \|/);
});

test("recipeSummary override drives guide, verdict and markdown", () => {
  const status = makeStatus({
    recipe: { total: 1, activeRecipeId: null, activeName: "草稿", applied: false, selectedCount: 0, validCount: 0, missingCount: 0, alwaysCount: 0, matchingCount: 0, maxChars: 1600, contextualMaxChars: 800, warning: null }
  });
  const fresh = {
    total: 1,
    activeRecipeId: "recipe-x",
    activeName: "新人上手",
    applied: true,
    selectedCount: 11,
    validCount: 11,
    missingCount: 0,
    alwaysCount: 6,
    matchingCount: 5,
    maxChars: 1600,
    contextualMaxChars: 800,
    warning: null
  };
  const { report, markdown } = buildReport({ status, recipeSummary: fresh, doctorReport: doctorReport("pass") });
  assert.equal(report.recipes.activeName, "新人上手");
  assert.equal(report.recipes.selectedCount, 11);
  assert.equal(report.guide.steps[3].done, true);
  assert.equal(report.guide.complete, true);
  assert.match(report.verdict.summary, /新人上手/);
  assert.match(markdown, /已激活：新人上手 · 11 条标准/);
});

test("report never leaks prompt bodies, token fields or activity messages", () => {
  const status = makeStatus({
    token: "ghp_SUPERSECRETTOKEN123",
    standards: [{ id: "x", title: "x", rule: "SENSITIVE_RULE_BODY" }],
    injection: {
      resident: { chars: 1100, maxChars: 1600, text: "SENSITIVE_RESIDENT_PROMPT" },
      all: { text: "SENSITIVE_ALL_PROMPT" },
      contextualRules: []
    },
    activity: [{ at: "2026-12-21T09:05:00.000Z", message: "SENSITIVE_ACTIVITY_MESSAGE" }]
  });
  const insights = activeInsights();
  insights.recent = [{ query: "SENSITIVE_SEARCH_QUERY" }];
  insights.standards[0].rule = "SENSITIVE_RULE_BODY";
  const { report, markdown } = buildReport({ status, insights, doctorReport: doctorReport("pass") });
  const json = JSON.stringify(report);
  for (const secret of ["ghp_SUPERSECRETTOKEN123", "SENSITIVE_RULE_BODY", "SENSITIVE_RESIDENT_PROMPT", "SENSITIVE_ALL_PROMPT", "SENSITIVE_ACTIVITY_MESSAGE", "SENSITIVE_SEARCH_QUERY"]) {
    assert.equal(json.includes(secret), false, `JSON leaked ${secret}`);
    assert.equal(markdown.includes(secret), false, `markdown leaked ${secret}`);
  }
  assert.equal(report.insights.privacy.storesSearchQueries, false);
  assert.equal(report.insights.privacy.localOnly, true);
});

test("markdown truncates long gap lists, escapes table cells and stays readable", () => {
  const insights = activeInsights();
  insights.gaps = Array.from({ length: 9 }, (_, i) => ({ kind: `g${i}`, tone: "warn", title: `问题 ${i} | 带竖线`, detail: `详情 ${i}` }));
  insights.suggestions = Array.from({ length: 7 }, (_, i) => ({ id: `s${i}`, tone: "info", title: `建议 ${i}`, detail: `内容 ${i}`, action: null }));
  const status = makeStatus({
    history: [],
    recipe: { total: 0, applied: false, activeName: null },
    cache: { restoredFrom: "snap-1" },
    repository: { owner: "acme|corp" }
  });
  const { report, markdown } = buildReport({ status, insights, doctorReport: doctorReport("pass") });
  assert.equal(report.insights.gaps.length, 9);
  assert.equal(markdown.includes("…另有 3 项见 JSON 报告。"), true);
  assert.equal((markdown.match(/^- \*\*建议 /gm) ?? []).length, 4);
  assert.equal(markdown.includes("\\|"), true);
  assert.equal(markdown.includes("由于本机快照恢复"), false);
  assert.match(markdown, /当前工作副本由本机快照恢复/);
  assert.match(markdown, /快照：0\/24/);
  assert.match(markdown, /尚未创建场景配方/);
});

function buildReport(input) {
  const report = buildReleaseReport({ ...input, now: NOW_MS });
  return { report, markdown: renderReleaseReportMarkdown(report) };
}
