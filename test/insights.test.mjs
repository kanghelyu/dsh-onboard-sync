import test from "node:test";
import assert from "node:assert/strict";
import {
  INSIGHT_STATUSES,
  INSIGHTS_LIMITS,
  analyzeInsights,
  analyzeRuleQuality,
  createEmptyInsights,
  dayKey,
  normalizeInsights,
  recordInjection,
  recordToolCall,
  renderInsightsMarkdown,
  ruleTokens,
  workspaceLabel
} from "../src/host/insights.js";

const NOW = "2026-12-21T09:00:00.000Z";

function standard(overrides = {}) {
  return {
    id: "verify-before-delivery",
    title: "交付前先验证",
    rule: "交付前必须运行相关测试并核对结果，未验证不得声称完成。",
    priority: "core",
    activation: "always",
    effectiveActivation: "always",
    enabled: true,
    owner: "平台组",
    checks: ["测试已运行", "结果已核对", "限制已说明"],
    match: { workspaces: [] },
    order: 1,
    ...overrides
  };
}

test("empty ledger has the documented shape and starts at now", () => {
  const ledger = createEmptyInsights(NOW);
  assert.equal(ledger.version, 1);
  assert.equal(ledger.since, NOW);
  assert.equal(ledger.updatedAt, NOW);
  assert.deepEqual(ledger.standards, {});
  assert.equal(ledger.totals.promptRenders, 0);
  assert.deepEqual(ledger.recent, []);
});

test("normalizeInsights rejects garbage and older/unknown schemas", () => {
  assert.deepEqual(normalizeInsights(null, { now: NOW }), createEmptyInsights(NOW));
  assert.deepEqual(normalizeInsights([], { now: NOW }), createEmptyInsights(NOW));
  assert.deepEqual(normalizeInsights({ version: 99, totals: { promptRenders: 9 } }, { now: NOW }), createEmptyInsights(NOW));
  const cleaned = normalizeInsights({
    version: 1,
    since: "not-a-date",
    totals: { promptRenders: -4, toolCalls: "3", promptChars: 2.9, searchMisses: 1 },
    standards: { " Rule-A ": { injections: 2, reads: -1, workspaces: { "C:\\Repo\\": 2 } } },
    daily: { "2026-12-20": { promptRenders: 2, toolCalls: 1 }, "bad": { promptRenders: 99 } },
    recent: [{ at: NOW, kind: "injection", ids: ["rule-a", "RULE-A"], chars: 10, query: "secret" }, { kind: "evil" }, { at: "bad", kind: "tool_get" }]
  }, { now: NOW });
  assert.equal(cleaned.since, NOW);
  assert.equal(cleaned.totals.promptRenders, 0);
  assert.equal(cleaned.totals.toolCalls, 3);
  assert.equal(cleaned.totals.promptChars, 2);
  assert.equal(cleaned.standards["rule-a"].reads, 0);
  assert.deepEqual(cleaned.standards["rule-a"].workspaces, { "C:/Repo": 2 });
  assert.equal(cleaned.daily.bad, undefined);
  assert.equal(cleaned.recent.length, 1);
  assert.deepEqual(cleaned.recent[0].ids, ["rule-a"]);
  assert.equal(cleaned.recent[0].query, undefined);
});

test("recordInjection counts included and omitted standards without double counting", () => {
  const base = createEmptyInsights("2026-12-20T00:00:00.000Z");
  const next = recordInjection(base, {
    at: "2026-12-20T08:00:00.000Z",
    cwd: "D:\\Repo\\One\\",
    includedIds: ["Rule-A", "rule-b", "rule-a"],
    omittedIds: ["rule-b", "rule-c"],
    chars: 812,
    truncated: true
  });
  assert.equal(base.totals.promptRenders, 0, "input must not be mutated");
  assert.equal(next.totals.promptRenders, 1);
  assert.equal(next.totals.promptChars, 812);
  assert.equal(next.totals.omitted, 1);
  assert.equal(next.totals.truncatedRenders, 1);
  assert.equal(next.standards["rule-a"].injections, 1);
  assert.equal(next.standards["rule-a"].lastInjectedAt, "2026-12-20T08:00:00.000Z");
  assert.deepEqual(next.standards["rule-a"].workspaces, { "D:/Repo/One": 1 });
  assert.equal(next.standards["rule-b"].injections, 1);
  assert.equal(next.standards["rule-b"].omissions, 0, "an injected standard is not also omitted");
  assert.equal(next.standards["rule-c"].omissions, 1);
  assert.equal(next.standards["rule-c"].injections, 0);
  assert.deepEqual(next.workspaces["D:/Repo/One"], { renders: 1, lastAt: "2026-12-20T08:00:00.000Z", chars: 812 });
  assert.deepEqual(next.daily["2026-12-20"], { promptRenders: 1, toolCalls: 0 });
  assert.equal(next.recent[0].kind, "injection");
  assert.deepEqual(next.recent[0].ids, ["rule-a", "rule-b"]);
  assert.equal(next.recent[0].omitted, 1);
  assert.equal(next.recent[0].chars, 812);
  assert.equal(next.recent[0].truncated, true);
  assert.equal(next.updatedAt, "2026-12-20T08:00:00.000Z");
});

test("recordInjection with an empty cwd uses the explicit unbounded workspace", () => {
  const next = recordInjection(createEmptyInsights(NOW), { at: NOW, includedIds: ["a"], chars: 10 });
  assert.equal(workspaceLabel(""), "未绑定工作区");
  assert.equal(next.recent[0].cwd, "");
  assert.deepEqual(next.workspaces[""], { renders: 1, lastAt: NOW, chars: 10 });
});

test("recordToolCall tracks get, search and list; ignores unknown tools and never stores queries", () => {
  let ledger = createEmptyInsights(NOW);
  ledger = recordToolCall(ledger, { at: "2026-12-21T09:01:00.000Z", tool: "get", ids: ["Rule-A"], cwd: "D:\\Repo" });
  assert.equal(ledger.totals.toolCalls, 1);
  assert.equal(ledger.totals.toolGets, 1);
  assert.equal(ledger.standards["rule-a"].reads, 1);
  assert.equal(ledger.standards["rule-a"].lastReadAt, "2026-12-21T09:01:00.000Z");
  assert.equal(ledger.recent[0].kind, "tool_get");

  ledger = recordToolCall(ledger, { at: "2026-12-21T09:02:00.000Z", tool: "search", ids: ["rule-a", "rule-b"], cwd: "D:\\Repo", query: "TOPSECRET QUERY" });
  assert.equal(ledger.totals.toolSearches, 1);
  assert.equal(ledger.totals.searchMisses, 0);
  assert.equal(ledger.standards["rule-a"].searchHits, 1);
  assert.equal(ledger.standards["rule-b"].searchHits, 1);
  assert.equal(JSON.stringify(ledger).includes("TOPSECRET"), false);
  assert.equal(ledger.recent[0].hits, 2);
  assert.equal(ledger.recent[0].miss, false);

  ledger = recordToolCall(ledger, { at: "2026-12-21T09:03:00.000Z", tool: "search", ids: [], cwd: "D:\\Repo" });
  assert.equal(ledger.totals.toolSearches, 2);
  assert.equal(ledger.totals.searchMisses, 1);
  assert.equal(ledger.recent[0].miss, true);
  assert.equal(ledger.recent[0].ids, undefined);

  ledger = recordToolCall(ledger, { at: "2026-12-21T09:04:00.000Z", tool: "list", ids: ["rule-a", "rule-b"], count: 2 });
  assert.equal(ledger.totals.toolLists, 1);
  assert.equal(ledger.recent[0].kind, "tool_list");
  assert.equal(ledger.recent[0].count, 2);

  const before = JSON.stringify(ledger);
  assert.equal(JSON.stringify(recordToolCall(ledger, { at: NOW, tool: "sync", ids: ["rule-a"] })), before);
  assert.equal(ledger.totals.toolCalls, 4);
  assert.equal(JSON.stringify(ledger).includes("TOPSECRET"), false);
});

test("ledger limits cap recent activity, workspaces, per-standard workspaces, and daily buckets", () => {
  let ledger = createEmptyInsights("2026-12-01T00:00:00.000Z");
  for (let index = 0; index < 60; index += 1) {
    const at = new Date(Date.parse("2026-12-20T00:00:00.000Z") + index * 60000).toISOString();
    ledger = recordInjection(ledger, { at, cwd: `D:/repo/w${index}`, includedIds: ["rule-a"], chars: 10 });
  }
  assert.equal(ledger.recent.length, INSIGHTS_LIMITS.maxRecent);
  assert.equal(ledger.recent[0].cwd, "D:/repo/w59");
  assert.equal(Object.keys(ledger.workspaces).length, INSIGHTS_LIMITS.maxWorkspaces);
  assert.equal(Object.keys(ledger.standards["rule-a"].workspaces).length, INSIGHTS_LIMITS.perStandardWorkspaces);
  assert.equal(Object.keys(ledger.daily).length, 1);
  assert.equal(ledger.daily["2026-12-20"].promptRenders, 60);
  assert.equal(ledger.totals.promptRenders, 60);

  // Daily buckets keep only the most recent 14 calendar days.
  for (let day = 1; day <= 20; day += 1) {
    const at = `2026-12-${String(day).padStart(2, "0")}T12:00:00.000Z`;
    ledger = recordInjection(ledger, { at, cwd: "D:/repo/daily", includedIds: ["rule-a"], chars: 1 });
  }
  assert.equal(Object.keys(ledger.daily).length, INSIGHTS_LIMITS.maxDaily);
  assert.equal(ledger.daily["2026-12-20"].promptRenders, 61);
  assert.equal(ledger.daily["2026-12-01"], undefined);
  assert.equal(ledger.daily["2026-12-07"].promptRenders, 1);
  assert.equal(ledger.totals.promptRenders, 80);
});

test("record functions ignore invalid timestamps by using the previous updatedAt", () => {
  const next = recordInjection(createEmptyInsights(NOW), { at: "garbage", includedIds: ["a"] });
  assert.equal(next.updatedAt, NOW);
  assert.equal(next.recent[0].at, NOW);
});

test("rule similarity finds exact and near duplicates but not unrelated rules", () => {
  const a = standard({ id: "a", title: "A", rule: "交付前必须运行相关测试并核对结果。" });
  const b = standard({ id: "b", title: "B", rule: "交付前必须运行相关测试并核对结果！" });
  const c = standard({ id: "c", title: "C", rule: "提交前不要写入任何密钥或真实令牌。" });
  const quality = analyzeRuleQuality([a, b, c]);
  assert.equal(quality.duplicates.length, 1);
  assert.deepEqual([quality.duplicates[0].a.id, quality.duplicates[0].b.id], ["a", "b"]);
  assert.equal(quality.duplicates[0].similarity, 1);
  assert.equal(quality.conflicts.length, 0);
});

test("rule similarity catches near-duplicate wording that is not byte-identical", () => {
  const a = standard({ id: "a", title: "A", rule: "发布前必须核对版本号、变更记录与回滚方式。" });
  const b = standard({ id: "b", title: "B", rule: "发布前必须核对版本号、变更记录以及回滚方式。" });
  const { duplicates } = analyzeRuleQuality([a, b]);
  assert.equal(duplicates.length, 1);
  assert.ok(duplicates[0].similarity >= 0.62 && duplicates[0].similarity < 1);
});

test("rule similarity flags opposite-polarity rules on the same topic as possible conflicts", () => {
  const a = standard({ id: "a", title: "更新日志", rule: "发布前必须更新变更日志并告知用户。" });
  const b = standard({ id: "b", title: "禁止改日志", rule: "发布前禁止更新变更日志并告知用户。" });
  const quality = analyzeRuleQuality([a, b]);
  assert.equal(quality.duplicates.length, 0);
  assert.equal(quality.conflicts.length, 1);
  assert.equal(quality.conflicts[0].a.id, "a");
  assert.equal(quality.conflicts[0].b.id, "b");
  assert.ok(quality.conflicts[0].similarity >= 0.5);
});

test("mixed-polarity rules and unrelated opposite rules are not reported as conflicts", () => {
  const mixed = standard({ id: "mixed", title: "混合", rule: "发布前必须更新日志，但不得修改版本号。" });
  const a = standard({ id: "a", title: "A", rule: "发布前必须更新变更日志。" });
  const unrelated = standard({ id: "u", title: "U", rule: "禁止在日志中打印访问令牌。" });
  const quality = analyzeRuleQuality([a, mixed, unrelated]);
  assert.equal(quality.conflicts.length, 0);
});

test("ruleTokens captures Chinese bigrams and Latin words while dropping stop words", () => {
  const tokens = ruleTokens("Always update the CHANGELOG before release; 发布前必须更新变更日志。");
  assert.ok(tokens.has("changelog"));
  assert.ok(tokens.has("update"));
  assert.ok(tokens.has("发布"));
  assert.ok(tokens.has("日志"));
  assert.equal(tokens.has("always"), false);
  assert.equal(tokens.has("更新"), true);
});

test("analyzeInsights reports an honest empty state before any observation", () => {
  const analysis = analyzeInsights(createEmptyInsights(NOW), { standards: [standard()], now: NOW });
  assert.equal(analysis.hasActivity, false);
  assert.equal(analysis.coverage.total, 1);
  assert.equal(analysis.coverage.silent, 1);
  assert.equal(analysis.standards[0].status, "silent");
  assert.equal(analysis.suggestions.some((item) => item.id === "start-observing"), true);
  assert.equal(analysis.daily.length, 14);
  assert.equal(analysis.daily[13].date, "2026-12-21");
  assert.equal(analysis.daily[0].date, "2026-12-08");
  assert.equal(analysis.gaps.some((gap) => gap.kind === "manual-never-read"), false);
});

test("analyzeInsights maps observed usage to coverage statuses and gaps", () => {
  let ledger = createEmptyInsights("2026-12-20T00:00:00.000Z");
  ledger = recordInjection(ledger, { at: "2026-12-20T10:00:00.000Z", cwd: "D:\\a", includedIds: ["always-ok"], omittedIds: ["always-budget"], chars: 500 });
  ledger = recordToolCall(ledger, { at: "2026-12-20T10:05:00.000Z", tool: "get", ids: ["manual-read"], cwd: "D:\\a" });
  ledger = recordToolCall(ledger, { at: "2026-12-20T10:06:00.000Z", tool: "search", ids: ["manual-searched"], cwd: "D:\\a" });
  const standards = [
    standard({ id: "always-ok", title: "常驻命中", order: 1 }),
    standard({ id: "always-budget", title: "常驻被挤出", order: 2, activation: "always", effectiveActivation: "always" }),
    standard({ id: "manual-read", title: "按需已读", order: 3, activation: "manual", effectiveActivation: "manual" }),
    standard({ id: "manual-searched", title: "按需命中", order: 4, activation: "manual", effectiveActivation: "manual" }),
    standard({ id: "manual-never", title: "按需未读", order: 5, activation: "manual", effectiveActivation: "manual" }),
    standard({ id: "off", title: "已停用", order: 6, enabled: false, effectiveActivation: "manual" })
  ];
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  const byId = Object.fromEntries(analysis.standards.map((row) => [row.id, row]));
  assert.equal(byId["always-ok"].status, "active");
  assert.equal(byId["always-budget"].status, "budget");
  assert.equal(byId["manual-read"].status, "read");
  assert.equal(byId["manual-searched"].status, "searched");
  assert.equal(byId["manual-never"].status, "silent");
  assert.equal(byId.off.status, "disabled");
  assert.equal(analysis.coverage.active, 1);
  assert.equal(analysis.coverage.budget, 1);
  assert.equal(analysis.coverage.read, 1);
  assert.equal(analysis.coverage.searched, 1);
  assert.equal(analysis.coverage.silent, 1);
  assert.equal(analysis.coverage.disabled, 1);
  assert.equal(analysis.hasActivity, true);
  assert.equal(analysis.gaps.some((gap) => gap.kind === "budget"), true);
  assert.equal(analysis.gaps.some((gap) => gap.kind === "manual-never-read"), true);
  assert.equal(analysis.suggestions.some((item) => item.id === "tune-budget"), true);
  assert.equal(analysis.workspaces[0].label, "D:/a");
  assert.equal(analysis.totals.avgPromptChars, 500);
  assert.equal(analysis.daily[12].promptRenders, 1, "2026-12-20 is two days before 2026-12-21");
  assert.equal(analysis.daily[12].toolCalls, 2);
  const markdown = renderInsightsMarkdown(analysis);
  assert.match(markdown, /# 团队洞察 · Onboard Sync/);
  assert.match(markdown, /常驻被挤出/);
  assert.match(markdown, /不记录提示词正文/);
  assert.match(markdown, /可能被预算挤出|预算挤出/);
  assert.equal(Object.keys(INSIGHT_STATUSES).length, 6);
});

test("coverage classification uses a deterministic exclusive precedence", () => {
  let ledger = createEmptyInsights("2026-12-20T00:00:00.000Z");
  ledger = recordInjection(ledger, {
    at: "2026-12-20T10:00:00.000Z",
    cwd: "D:\\a",
    includedIds: ["active", "off"],
    omittedIds: ["budget", "off"],
    chars: 300
  });
  ledger = recordToolCall(ledger, { at: "2026-12-20T10:01:00.000Z", tool: "get", ids: ["read", "off"], cwd: "D:\\a" });
  ledger = recordToolCall(ledger, { at: "2026-12-20T10:02:00.000Z", tool: "search", ids: ["read", "budget", "searched", "off"], cwd: "D:\\a" });
  const standards = [
    standard({ id: "active", title: "有注入也有读取", order: 1 }),
    standard({ id: "off", title: "停用优先于一切", order: 2, enabled: false }),
    standard({ id: "read", title: "读取加检索", order: 3, activation: "manual", effectiveActivation: "manual" }),
    standard({ id: "budget", title: "预算挤出加检索命中", order: 4, effectiveActivation: "always" }),
    standard({ id: "searched", title: "只检索命中", order: 5, activation: "manual", effectiveActivation: "manual" }),
    standard({ id: "silent", title: "尚未触达", order: 6, activation: "manual", effectiveActivation: "manual" })
  ];
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  const byId = Object.fromEntries(analysis.standards.map((row) => [row.id, row]));
  assert.equal(byId.active.status, "active");
  assert.equal(byId.off.status, "disabled", "disabled wins over injection, read and search");
  assert.equal(byId.read.status, "read", "read wins over search");
  assert.equal(byId.budget.status, "budget", "an omission wins over a search hit");
  assert.equal(byId.searched.status, "searched");
  assert.equal(byId.silent.status, "silent");
  assert.deepEqual(
    {
      active: analysis.coverage.active,
      read: analysis.coverage.read,
      budget: analysis.coverage.budget,
      searched: analysis.coverage.searched,
      disabled: analysis.coverage.disabled,
      silent: analysis.coverage.silent
    },
    { active: 1, read: 1, budget: 1, searched: 1, disabled: 1, silent: 1 }
  );
  const reached = analysis.coverage.active + analysis.coverage.read + analysis.coverage.searched;
  assert.equal(reached, 3, "disabled and budget rows are outside the UI's reached count (active + read + searched)");
});

test("analyzeInsights surfaces quality findings, metadata gaps and search misses", () => {
  let ledger = createEmptyInsights("2026-12-20T00:00:00.000Z");
  ledger = recordToolCall(ledger, { at: "2026-12-20T12:00:00.000Z", tool: "search", ids: [], cwd: "" });
  const standards = [
    standard({ id: "dup-a", title: "重复 A", rule: "交付前必须运行相关测试并核对结果。", order: 1 }),
    standard({ id: "dup-b", title: "重复 B", rule: "交付前必须运行相关测试并核对结果。", order: 2 }),
    standard({
      id: "missing-meta",
      title: "缺负责人与清单",
      rule: "任何提交都必须附带可复现的验证步骤。",
      owner: "",
      checks: [],
      activation: "matching",
      effectiveActivation: "matching",
      match: { workspaces: [] },
      order: 3
    })
  ];
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  assert.equal(analysis.duplicates.length, 1);
  assert.equal(analysis.conflicts.length, 0);
  const kinds = analysis.gaps.map((gap) => gap.kind);
  assert.ok(kinds.includes("duplicate"));
  assert.ok(kinds.includes("missing-owner"));
  assert.ok(kinds.includes("missing-checks"));
  assert.ok(kinds.includes("matching-without-workspace"));
  assert.ok(kinds.includes("search-miss"));
  assert.ok(analysis.suggestions.some((item) => item.id === "merge-duplicates"));
  assert.ok(analysis.suggestions.some((item) => item.id === "fill-search-gap"));
  assert.equal(analysis.recent[0].miss, true);
  assert.equal(analysis.recent[0].hits, 0);
  assert.equal(analysis.recent[0].query, undefined);
});

test("markdown export handles empty and populated data without raw queries", () => {
  let ledger = createEmptyInsights("2026-12-20T00:00:00.000Z");
  ledger = recordToolCall(ledger, { at: "2026-12-20T12:00:00.000Z", tool: "search", ids: ["a"], cwd: "D:\\repo", query: "RAW_QUERY_VALUE" });
  ledger = recordToolCall(ledger, { at: "2026-12-20T12:01:00.000Z", tool: "list", ids: ["a", "b"], count: 2 });
  ledger = recordInjection(ledger, { at: "2026-12-20T12:02:00.000Z", cwd: "D:\\repo", includedIds: ["a"], chars: 100 });
  const analysis = analyzeInsights(ledger, { standards: [standard({ id: "a", title: "A | 管道", rule: "规则。" })], now: NOW });
  const markdown = renderInsightsMarkdown(analysis);
  assert.match(markdown, /本机统计自/);
  assert.match(markdown, /A \\\| 管道/);
  assert.match(markdown, /最近活动/);
  assert.match(markdown, /上下文注入/);
  assert.match(markdown, /浏览规范/);
  assert.equal(markdown.includes("RAW_QUERY_VALUE"), false);
  const empty = renderInsightsMarkdown(analyzeInsights(createEmptyInsights(NOW), { standards: [], now: NOW }));
  assert.match(empty, /尚未同步任何标准/);
  assert.match(empty, /尚无观测数据/);
});

test("markdown export neutralizes hostile HTML, links, pipes and backticks from ledger text", () => {
  const hostileTitle = "发布 <img src=x onerror=alert(1)> | [点我](javascript:alert(1)) `tick`";
  const hostileId = "rule`id";
  const hostileCwd = "D:\\repo\\`evil` <script>alert(9)</script> | x";
  let ledger = createEmptyInsights(NOW);
  ledger = recordInjection(ledger, {
    at: "2026-12-21T08:01:00.000Z",
    cwd: hostileCwd,
    includedIds: [hostileId],
    chars: 42
  });
  ledger = recordToolCall(ledger, { at: "2026-12-21T08:02:00.000Z", tool: "search", ids: [hostileId], cwd: hostileCwd });
  ledger = recordToolCall(ledger, { at: "2026-12-21T08:03:00.000Z", tool: "get", ids: [hostileId], cwd: hostileCwd });
  const standards = [
    standard({ id: hostileId, title: hostileTitle, owner: "", order: 1 }),
    standard({ id: "rule-b", title: "重复 <b>标题</b>", owner: "", order: 2 })
  ];
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  const markdown = renderInsightsMarkdown(analysis);

  // No raw HTML/event attributes and no Markdown link built from hostile text.
  assert.equal(markdown.includes("<img"), false, "raw <img> never reaches the Markdown output");
  assert.equal(markdown.includes("<script"), false, "raw <script> never reaches the Markdown output");
  assert.equal(markdown.includes("<b>"), false, "raw inline HTML from titles is escaped");
  assert.equal(/(?<!\\)\]\(javascript:/.test(markdown), false, "no unescaped link tail to javascript: is ever produced");
  assert.equal(markdown.includes("[点我]("), false, "brackets are escaped so no link syntax is formed");
  assert.ok(markdown.includes("&lt;img src=x onerror=alert(1)&gt;"), "HTML metacharacters are entity-encoded");
  assert.ok(markdown.includes("\\[点我\\](javascript:alert(1))"), "hostile link text is rendered literally");
  assert.ok(markdown.includes("\\`tick\\`"), "inline backticks in titles are escaped");
  assert.ok(markdown.includes("&lt;script&gt;alert(9)&lt;/script&gt;"), "HTML inside code values is entity-encoded too");
  assert.ok(markdown.includes("&lt;b&gt;标题&lt;/b&gt;"), "gap/suggestion titles derived from standard titles are escaped");

  // The standard table keeps its eight columns (nine unescaped pipe separators)
  // even when a title and an id contain literal pipes/backticks.
  const rowLine = markdown.split("\n").find((line) => line.includes("发布 &lt;img"));
  assert.ok(rowLine, "the hostile standard still has a table row");
  assert.equal(rowLine.includes("\r") || rowLine.includes("\n"), false, "the table row stays on one line");
  const unescapedPipes = (rowLine.match(/(?<!\\)\|/g) || []).length;
  assert.equal(unescapedPipes, 9, "the row keeps exactly eight table columns despite pipes in content");
  assert.ok(rowLine.includes("(``rule`id``)"), "an id containing a backtick is fenced with a longer backtick run");

  // Workspace values in both the table and the timeline use a fence longer
  // than any backtick run in the value, and keep table rows on one line.
  const workspaceLines = markdown.split("\n").filter((line) => line.includes("D:/repo/`evil`"));
  assert.ok(workspaceLines.length >= 2, "workspace appears in the table and in recent activity");
  for (const line of workspaceLines) {
    assert.ok(line.includes("``"), "backtick-bearing workspace uses a double-backtick fence");
  }
  const tableWorkspaceLine = workspaceLines.find((line) => line.startsWith("|"));
  assert.ok(tableWorkspaceLine, "workspace row exists in the table");
  assert.equal((tableWorkspaceLine.match(/(?<!\\)\|/g) || []).length, 5, "the workspace row keeps four columns");
});
