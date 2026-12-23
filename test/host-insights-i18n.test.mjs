// English localization for host-generated Team Insights strings.
//
// The host builds its analysis payload in Chinese; the client helper maps
// that prose to English at render time while keeping team content (standard
// titles, rules, ids, paths) and numeric/timestamp data untouched.
import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  localizeInsightsAnalysis,
  localizeInsightsGap,
  localizeInsightsGaps,
  localizeInsightsRecent,
  localizeInsightsRows,
  localizeInsightsSuggestion,
  localizeInsightsSuggestions,
  renderEnglishInsightsMarkdown
} from "../src/client/host-insights-i18n.js";
import { getLanguage, setLanguage } from "../src/client/i18n.js";
import {
  analyzeInsights,
  createEmptyInsights,
  recordInjection,
  recordToolCall
} from "../src/host/insights.js";

const NOW = "2026-10-30T09:00:00.000Z";

beforeEach(() => setLanguage("en"));
afterEach(() => setLanguage("zh"));

// ---------------------------------------------------------------------------
// Source tables (verbatim host copy and its expected English)
// ---------------------------------------------------------------------------

const STATUS_CASES = [
  {
    status: "active",
    zh: "已注入",
    en: "Injected",
    tone: "mint",
    descZh: "至少进入过一次系统提示词；覆盖分布中优先按此主渠道归类。",
    descEn: "Has entered the system prompt at least once; grouped under this primary channel in coverage."
  },
  {
    status: "read",
    zh: "仅读取",
    en: "Read only",
    tone: "cyan",
    descZh: "尚未进入系统提示词，只在工具里读取过全文。",
    descEn: "Has not entered the system prompt yet; only read in full through a tool."
  },
  {
    status: "searched",
    zh: "仅检索",
    en: "Lookup only",
    tone: "violet",
    descZh: "尚未注入或读取全文，只在搜索结果里出现过。",
    descEn: "Not injected or read in full yet; has only appeared in search results."
  },
  {
    status: "budget",
    zh: "预算外",
    en: "Over budget",
    tone: "amber",
    descZh: "已启用，但被注入预算挤出过，尚未实际注入。",
    descEn: "Enabled, but pushed out by the injection budget and not actually injected yet."
  },
  {
    status: "disabled",
    zh: "已停用",
    en: "Disabled",
    tone: "slate",
    descZh: "当前在本机停用。",
    descEn: "Currently disabled on this machine."
  },
  {
    status: "silent",
    zh: "尚未用到",
    en: "Not used yet",
    tone: "slate",
    descZh: "已启用，暂时没有观测到注入或读取。",
    descEn: "Enabled, but no injection or read has been observed yet."
  }
];

const RECENT_CASES = [
  { kind: "injection", zh: "上下文注入", en: "Context injection" },
  { kind: "tool_get", zh: "读取规范", en: "Standard read" },
  { kind: "tool_search", zh: "检索规范", en: "Standard search" },
  { kind: "tool_list", zh: "浏览规范", en: "Standard list" }
];

const REASON_CASES = [
  { zh: "规则文本几乎完全相同", en: "Rule text is almost identical" },
  { zh: "规则用词与主题高度重合，可能重复", en: "Wording and topic overlap heavily and may be duplicates" },
  { zh: "两条规则极性相反且用词高度重合，可能互相冲突，请人工确认", en: "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually" }
];

const GAP_TITLE_CASES = [
  { zh: "还没有可分析的标准", en: "No standards to analyze yet" },
  { zh: "「界面质感基准」缺少负责人", en: "「界面质感基准」 has no owner" },
  { zh: "「交付说明写法」缺少验收清单", en: "「交付说明写法」 has no checks" },
  { zh: "「检索纪律」声明的场景层没有匹配规则", en: "「检索纪律」 declares a matching layer with no match rules" },
  { zh: "可能重复：界面质感基准 × 交付说明写法", en: "Possible duplicate: 界面质感基准 × 交付说明写法" },
  { zh: "可能冲突：大版本迭代纪律 × 交付说明写法", en: "Possible conflict: 大版本迭代纪律 × 交付说明写法" },
  { zh: "有 1 次规范检索没有命中", en: "1 standard search returned no matches" },
  { zh: "有 3 次规范检索没有命中", en: "3 standard searches returned no matches" },
  { zh: "1 条已启用规范被预算挤出", en: "1 enabled standard was pushed out by the budget" },
  { zh: "4 条已启用规范被预算挤出", en: "4 enabled standards were pushed out by the budget" },
  { zh: "1 条按需规范尚未被读取过", en: "1 on-demand standard has not been read yet" },
  { zh: "3 条按需规范尚未被读取过", en: "3 on-demand standards have not been read yet" },
  { zh: "6 条按需规范尚未被读取过", en: "6 on-demand standards have not been read yet" }
];

const GAP_DETAIL_CASES = [
  {
    zh: "同步团队仓库后，这里会显示覆盖与质量分析。",
    en: "Sync the team repository to see coverage and quality analysis here."
  },
  {
    zh: "在标准正文中补上 owner，出现分歧时才能找到决策人。",
    en: "Add an owner field to the standard so the decision-maker can be found when opinions diverge."
  },
  {
    zh: "补充 checks，让 Agent 和评审者都能逐项核对。",
    en: "Add checks so both the Agent and reviewers can verify each item."
  },
  {
    zh: "在 match.workspaces 中补充工作区规则，否则它不会被任何项目触发。",
    en: "Add workspace rules in match.workspaces, or no project will ever trigger it."
  },
  {
    zh: "说明团队可能还缺少某个主题的书面标准。检索原文不会被记录，建议向团队收集最近查过但没找到的主题。",
    en: "The team may be missing a written standard on some topic. Search text isn't recorded, so consider asking the team which topics they recently searched for without success."
  },
  {
    zh: "规则文本几乎完全相同（相似度 100%）。建议合并为一条权威规范，或明确两条的适用边界。",
    en: "Rule text is almost identical (100% similarity). Consider merging them into one authoritative standard, or clarify where each applies."
  },
  {
    zh: "规则用词与主题高度重合，可能重复（相似度 78%）。建议合并为一条权威规范，或明确两条的适用边界。",
    en: "Wording and topic overlap heavily and may be duplicates (78% similarity). Consider merging them into one authoritative standard, or clarify where each applies."
  },
  {
    zh: "规则用词与主题高度重合，可能重复（相似度 62%）。建议合并为一条权威规范，或明确两条的适用边界。",
    en: "Wording and topic overlap heavily and may be duplicates (62% similarity). Consider merging them into one authoritative standard, or clarify where each applies."
  },
  {
    zh: "两条规则极性相反且用词高度重合，可能互相冲突，请人工确认（主题重合度 100%）。请核对一条是否要求「做」、另一条要求「不做」同一件事，并统一表述或限定条件。",
    en: "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually (topic overlap 100%). Check whether one rule requires what the other forbids, then align the wording or limit the conditions."
  },
  {
    zh: "两条规则极性相反且用词高度重合，可能互相冲突，请人工确认（主题重合度 75%）。请核对一条是否要求「做」、另一条要求「不做」同一件事，并统一表述或限定条件。",
    en: "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually (topic overlap 75%). Check whether one rule requires what the other forbids, then align the wording or limit the conditions."
  },
  {
    zh: "包括 「界面质感基准」。可在注入实验室调高预算，或把低频规范改为按需。",
    en: "Includes 「界面质感基准」. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
  },
  {
    zh: "包括 「界面质感基准」、「大版本迭代纪律」、「交付说明写法」。可在注入实验室调高预算，或把低频规范改为按需。",
    en: "Includes 「界面质感基准」, 「大版本迭代纪律」, 「交付说明写法」. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
  },
  {
    zh: "包括 「界面质感基准」、「大版本迭代纪律」、「交付说明写法」、「检索纪律」 等。可在注入实验室调高预算，或把低频规范改为按需。",
    en: "Includes 「界面质感基准」, 「大版本迭代纪律」, 「交付说明写法」, 「检索纪律」 and others. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
  },
  {
    zh: "如 「界面质感基准」。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。",
    en: "Such as 「界面质感基准」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer."
  },
  {
    zh: "如 「界面质感基准」、「大版本迭代纪律」、「交付说明写法」。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。",
    en: "Such as 「界面质感基准」, 「大版本迭代纪律」, 「交付说明写法」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer."
  }
];

const SUGGESTION_CASES = [
  {
    id: "start-observing",
    tone: "info",
    view: "injection",
    zh: {
      title: "尚无观测数据",
      detail: "发起一次真实会话或让 Agent 调用 onboard_list / onboard_get / onboard_search，这里就会开始积累覆盖与趋势。预览或测试渲染不会计入。",
      actionLabel: "查看注入实验室"
    },
    en: {
      title: "No observation data yet",
      detail: "Start a real session or have the Agent call onboard_list / onboard_get / onboard_search, and coverage and trends will start accumulating here. Previews and test renders don't count.",
      actionLabel: "Open Injection Lab"
    }
  },
  {
    id: "merge-duplicates",
    tone: "warn",
    view: "standards",
    zh: {
      title: "合并或区分 2 组可能重复的标准",
      detail: "重复规则会同时占用预算，并让 Agent 在两套近似表述之间做无意义的权衡。",
      actionLabel: "打开规范库"
    },
    en: {
      title: "Merge or separate 2 possible duplicate pairs",
      detail: "Duplicate rules both consume budget and make the Agent weigh two near-identical wordings for no benefit.",
      actionLabel: "Open Standards"
    }
  },
  {
    id: "resolve-conflicts",
    tone: "error",
    view: "standards",
    zh: {
      title: "人工核对 1 组可能冲突的标准",
      detail: "先确认两条规则是否真的约束同一动作；若冲突，在团队仓库中修订其中一条，再通过审阅室合并。",
      actionLabel: "核对规范原文"
    },
    en: {
      title: "Manually review 1 possible standard conflict",
      detail: "First confirm whether both rules really govern the same action; if they conflict, revise one in the team repository and merge it through Review Room.",
      actionLabel: "Review the source standards"
    }
  },
  {
    id: "tune-budget",
    tone: "warn",
    view: "injection",
    zh: {
      title: "把预算留给最关键的规则",
      detail: "常驻规范被挤出意味着模板开头的约束没有到达 Agent。可重新排序 / 调整激活层 / 调高预算，或在场景配方中按任务裁剪。",
      actionLabel: "调整注入预算"
    },
    en: {
      title: "Save the budget for the most critical rules",
      detail: "When always-on standards get pushed out, the constraints at the top of the template never reach the Agent. Reorder them, adjust the activation layer, raise the budget, or trim by task in Context Recipes.",
      actionLabel: "Adjust injection budget"
    }
  },
  {
    id: "fill-search-gap",
    tone: "warn",
    view: "authoring",
    zh: {
      title: "补充检索未命中的主题",
      detail: "团队可能缺少某些主题的规范。跟提问者确认关键词后，在创作工坊起草一条新标准。",
      actionLabel: "去创作工坊"
    },
    en: {
      title: "Cover topics that searches missed",
      detail: "The team may lack standards on some topics. Confirm the keywords with whoever searched, then draft a new standard in Authoring Studio.",
      actionLabel: "Go to Authoring Studio"
    }
  },
  {
    id: "healthy",
    tone: "good",
    view: "doctor",
    zh: {
      title: "规范库目前没有明显的覆盖缺口",
      detail: "继续保持：当出现新的重复、冲突或检索未命中时，这里会主动提示。",
      actionLabel: "运行完整体检"
    },
    en: {
      title: "No obvious coverage gaps in the standards library",
      detail: "Keep it up: new duplicates, conflicts, or missed searches will show up here proactively.",
      actionLabel: "Run full checkup"
    }
  }
];

const PRIVACY_ZH = "只记录计数、规范 id、工作区路径与时间；不记录提示词正文、检索原文或会话内容，全部保存在本机。";
const PRIVACY_EN = "Only counts, standard IDs, workspace paths, and timestamps are recorded; prompt text, search queries, and session content are never recorded. Everything stays on this machine.";

// ---------------------------------------------------------------------------
// Fixture builders: a complete host-shaped payload, once in Chinese and once
// with the expected English. Team content (titles, rules, summaries, paths,
// ids, timestamps) is identical in both.
// ---------------------------------------------------------------------------

function buildSuggestion(item, english) {
  const copy = english ? item.en : item.zh;
  return {
    id: item.id,
    tone: item.tone,
    title: copy.title,
    detail: copy.detail,
    action: { view: item.view, label: copy.actionLabel }
  };
}

function buildFixture(english = false) {
  const pick = (item) => (english ? item.en : item.zh);
  const standards = STATUS_CASES.map((item, index) => ({
    id: `std-${index + 1}`,
    title: index === 0 ? "界面质感基准" : `Standard ${index + 1}`,
    priority: "core",
    activation: "manual",
    enabled: true,
    order: index,
    status: item.status,
    statusLabel: english ? item.en : item.zh,
    statusTone: item.tone,
    statusDescription: english ? item.descEn : item.descZh,
    injections: index,
    reads: 0,
    searchHits: 0,
    omissions: 0,
    rule: "必须保留的团队规则原文。",
    summary: "必须保留的团队摘要。",
    workspaces: index === 0 ? [
      { cwd: "", label: english ? "Unbound workspace" : "未绑定工作区", count: 1 },
      { cwd: "/repo/onboard", label: "/repo/onboard", count: 2 }
    ] : []
  }));

  const gaps = [
    ...GAP_TITLE_CASES.map((item, index) => ({
      kind: `title-${index}`,
      tone: index % 2 ? "warn" : "info",
      title: pick(item),
      detail: "detail-left-alone",
      ...(index % 2 ? { standardId: "std-1" } : {})
    })),
    ...GAP_DETAIL_CASES.map((item, index) => ({
      kind: `detail-${index}`,
      tone: "warn",
      title: "title-left-alone",
      detail: pick(item),
      ...(index % 3 === 0 ? { standardIds: ["std-1", "std-2"] } : {})
    }))
  ];

  const recent = RECENT_CASES.map((item, index) => {
    const base = {
      at: `2026-10-30T08:1${index}:00.000Z`,
      kind: item.kind,
      kindLabel: english ? item.en : item.zh,
      ids: index === 0 ? ["std-1"] : index === 3 ? ["std-1", "std-2"] : []
    };
    if (index === 0) {
      return {
        ...base,
        cwd: "",
        workspace: english ? "Unbound workspace" : "未绑定工作区",
        chars: 800,
        truncated: false,
        omitted: 0
      };
    }
    if (index === 1) return { ...base, cwd: "/repo/onboard", workspace: "/repo/onboard" };
    if (index === 2) return { ...base, hits: 0, miss: true, workspace: null };
    return { ...base, cwd: "/repo/onboard", workspace: "/repo/onboard", count: 2 };
  });

  const workspaces = [
    { cwd: "/repo/onboard", label: "/repo/onboard", renders: 3, chars: 2400, lastAt: "2026-10-30T08:13:00.000Z" },
    { cwd: "", label: english ? "Unbound workspace" : "未绑定工作区", renders: 1, chars: 400, lastAt: "2026-10-30T08:10:00.000Z" }
  ];

  return {
    generatedAt: NOW,
    since: "2026-10-29T09:00:00.000Z",
    updatedAt: "2026-10-30T08:15:00.000Z",
    hasActivity: true,
    totals: {
      promptRenders: 2,
      promptChars: 1200,
      toolCalls: 3,
      toolGets: 1,
      toolSearches: 1,
      toolLists: 1,
      searchMisses: 1,
      omitted: 5,
      truncatedRenders: 0,
      avgPromptChars: 600
    },
    coverage: { total: 6, active: 1, read: 1, searched: 1, budget: 1, disabled: 1, silent: 1, injectedStandards: 1, readStandards: 3 },
    standards,
    workspaces,
    daily: [
      { date: "2026-10-29", label: "10-29", promptRenders: 0, toolCalls: 0 },
      { date: "2026-10-30", label: "10-30", promptRenders: 2, toolCalls: 3 }
    ],
    gaps,
    duplicates: [
      {
        a: { id: "std-1", title: "界面质感基准" },
        b: { id: "std-2", title: "交付说明写法" },
        similarity: 0.78,
        reason: english ? REASON_CASES[1].en : REASON_CASES[1].zh
      }
    ],
    conflicts: [
      {
        a: { id: "std-3", title: "大版本迭代纪律" },
        b: { id: "std-4", title: "交付说明写法" },
        similarity: 0.67,
        reason: english ? REASON_CASES[2].en : REASON_CASES[2].zh
      }
    ],
    suggestions: SUGGESTION_CASES.map((item) => buildSuggestion(item, english)),
    recent,
    limits: { maxRecent: 40, maxWorkspaces: 24, maxDaily: 14, perStandardWorkspaces: 12 },
    privacy: {
      storesPromptText: false,
      storesSearchQueries: false,
      storesSessionContent: false,
      localOnly: true,
      note: english ? PRIVACY_EN : PRIVACY_ZH
    },
    // Non-UI fields must survive untouched, including Chinese export Markdown
    // and raw error text that embeds a path.
    hostError: "EACCES: permission denied, open 'C:\\repo\\标准.md'",
    summaryMarkdown: "# 团队洞察\n- 已注入 3 条"
  };
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

// ---------------------------------------------------------------------------
// Per-template unit coverage
// ---------------------------------------------------------------------------

test("English: every row status label and description is translated; row data is kept", () => {
  for (const item of STATUS_CASES) {
    const row = {
      id: "std-1",
      title: "界面质感基准",
      status: item.status,
      statusTone: item.tone,
      statusLabel: item.zh,
      statusDescription: item.descZh,
      injections: 2,
      reads: 1,
      searchHits: 3,
      omissions: 4,
      activation: "always",
      workspaces: [
        { cwd: "", label: "未绑定工作区", count: 1 },
        { cwd: "/repo/onboard", label: "/repo/onboard", count: 2 }
      ]
    };
    const [out] = localizeInsightsRows([row]);
    assert.equal(out.statusLabel, item.en, `statusLabel for ${item.zh}`);
    assert.equal(out.statusDescription, item.descEn, `statusDescription for ${item.zh}`);
    assert.deepEqual(out.workspaces, [
      { cwd: "", label: "Unbound workspace", count: 1 },
      { cwd: "/repo/onboard", label: "/repo/onboard", count: 2 }
    ]);
    assert.equal(out.title, "界面质感基准");
    assert.equal(out.id, "std-1");
    assert.equal(out.status, item.status);
    assert.equal(out.statusTone, item.tone);
    assert.deepEqual([out.injections, out.reads, out.searchHits, out.omissions, out.activation], [2, 1, 3, 4, "always"]);
  }
});

test("English: unknown status copy and non-string fields pass through unchanged", () => {
  const row = {
    id: "std-1",
    title: "界面质感基准",
    statusLabel: "主机新增状态",
    statusDescription: "尚未翻译的主机新描述",
    workspaces: [{ cwd: "", label: "未绑定工作区", count: 1 }]
  };
  const [out] = localizeInsightsRows([row]);
  assert.equal(out.statusLabel, "主机新增状态");
  assert.equal(out.statusDescription, "尚未翻译的主机新描述");
  assert.equal(out.workspaces[0].label, "Unbound workspace");
  assert.equal(out.title, "界面质感基准");

  const odd = { id: "std-2", statusLabel: null, statusDescription: 42 };
  const [outOdd] = localizeInsightsRows([odd]);
  assert.equal(outOdd.statusLabel, null);
  assert.equal(outOdd.statusDescription, 42);
  assert.deepEqual(localizeInsightsRows([]), []);
  assert.equal(localizeInsightsRows(undefined), undefined);
});

test("English: every recent-event kind label and workspace label is translated", () => {
  for (const item of RECENT_CASES) {
    const [out] = localizeInsightsRecent([{
      at: "2026-10-30T08:10:00.000Z",
      kind: item.kind,
      kindLabel: item.zh,
      ids: ["std-1"],
      cwd: "",
      workspace: "未绑定工作区"
    }]);
    assert.equal(out.kindLabel, item.en, `kindLabel for ${item.zh}`);
    assert.equal(out.workspace, "Unbound workspace");
    assert.equal(out.at, "2026-10-30T08:10:00.000Z");
    assert.equal(out.kind, item.kind);
    assert.deepEqual(out.ids, ["std-1"]);
    assert.equal(out.cwd, "");
  }

  const [pathEntry] = localizeInsightsRecent([{ kindLabel: "浏览规范", workspace: "/repo/onboard", cwd: "/repo/onboard" }]);
  assert.equal(pathEntry.kindLabel, "Standard list");
  assert.equal(pathEntry.workspace, "/repo/onboard");

  const [nullWorkspace] = localizeInsightsRecent([{ kindLabel: "检索规范", workspace: null }]);
  assert.equal(nullWorkspace.kindLabel, "Standard search");
  assert.equal(nullWorkspace.workspace, null);

  const [unknown] = localizeInsightsRecent([{ kindLabel: "主机新增事件", workspace: "未绑定工作区" }]);
  assert.equal(unknown.kindLabel, "主机新增事件");
  assert.equal(unknown.workspace, "Unbound workspace");
  assert.deepEqual(localizeInsightsRecent([]), []);
  assert.equal(localizeInsightsRecent(undefined), undefined);
});

test("English: every gap title template is translated without touching embedded titles", () => {
  for (const item of GAP_TITLE_CASES) {
    const gap = { kind: "test", tone: "warn", title: item.zh, detail: "detail-left-alone", standardId: "std-1" };
    const out = localizeInsightsGap(gap);
    assert.equal(out.title, item.en, `gap title for ${item.zh}`);
    assert.equal(out.detail, "detail-left-alone");
    assert.equal(out.kind, "test");
    assert.equal(out.tone, "warn");
    assert.equal(out.standardId, "std-1");
  }
  assert.equal(localizeInsightsGap(undefined), undefined);
});

test("English: every gap detail template is translated", () => {
  for (const item of GAP_DETAIL_CASES) {
    const gap = { kind: "test", tone: "info", title: "title-left-alone", detail: item.zh };
    const out = localizeInsightsGap(gap);
    assert.equal(out.detail, item.en, `gap detail for ${item.zh}`);
    assert.equal(out.title, "title-left-alone");
  }
});

test("English: embedded titles, ids, counts, percentages and error text survive gap translation", () => {
  const titleCases = [
    ["「A」与「B」缺少负责人", "「A」与「B」 has no owner"],
    ["「$& $1 $$ 界面」缺少负责人", "「$& $1 $$ 界面」 has no owner"],
    ["「「嵌套」标题」缺少验收清单", "「「嵌套」标题」 has no checks"],
    ["「Line 1\nLine 2」缺少验收清单", "「Line 1\nLine 2」 has no checks"],
    ["可能重复：Native UI（v2） × API/DB 规范", "Possible duplicate: Native UI（v2） × API/DB 规范"],
    ["可能冲突：A 必须做 × A 不得做", "Possible conflict: A 必须做 × A 不得做"]
  ];
  for (const [zh, en] of titleCases) {
    assert.equal(localizeInsightsGap({ title: zh, detail: "x" }).title, en);
  }

  const detailCases = [
    [
      "包括 「A」与「B」、「C、D」 等。可在注入实验室调高预算，或把低频规范改为按需。",
      "Includes 「A」与「B」, 「C、D」 and others. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
    ],
    [
      "包括 「发布 等 流程」 等。可在注入实验室调高预算，或把低频规范改为按需。",
      "Includes 「发布 等 流程」 and others. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
    ],
    [
      "包括 「发布 等 流程」。可在注入实验室调高预算，或把低频规范改为按需。",
      "Includes 「发布 等 流程」. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
    ],
    [
      "如 「A」与「B」、「C、D」。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。",
      "Such as 「A」与「B」, 「C、D」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer."
    ]
  ];
  for (const [zh, en] of detailCases) {
    assert.equal(localizeInsightsGap({ title: "x", detail: zh }).detail, en, zh);
  }

  // Unknown / malformed host prose is never partially rewritten.
  const untouchedDetails = [
    "包括 未加引号的标题。可在注入实验室调高预算，或把低频规范改为按需。",
    "包括 「没有闭合的标题。可在注入实验室调高预算，或把低频规范改为按需。",
    "共计 「A」。可在注入实验室调高预算，或把低频规范改为按需。",
    "如 没有引号。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。",
    "EACCES: permission denied, open 'C:\\repo\\标准.md'",
    "主机未来新增的一句话，包含「标题」和 12 个数字。"
  ];
  for (const detail of untouchedDetails) {
    assert.equal(localizeInsightsGap({ title: "x", detail }).detail, detail);
  }

  // An unknown duplicate reason falls back to the whole original detail.
  const unknownReason = "主机新增原因（相似度 50%）。建议合并为一条权威规范，或明确两条的适用边界。";
  assert.equal(localizeInsightsGap({ detail: unknownReason }).detail, unknownReason);
  const unknownTitle = "主机新增缺口标题";
  assert.equal(localizeInsightsGap({ title: unknownTitle, detail: "主机新增详情" }).title, unknownTitle);
});

test("English: every suggestion template (title, detail, action label) is translated", () => {
  for (const item of SUGGESTION_CASES) {
    const out = localizeInsightsSuggestion(buildSuggestion(item, false));
    assert.deepEqual(out, buildSuggestion(item, true), `suggestion ${item.id}`);
  }

  for (const [zh, en] of [
    ["合并或区分 1 组可能重复的标准", "Merge or separate 1 possible duplicate pair"],
    ["人工核对 2 组可能冲突的标准", "Manually review 2 possible standard conflicts"]
  ]) {
    assert.equal(localizeInsightsSuggestion({ title: zh }).title, en);
  }

  const untouched = {
    id: "host-new-suggestion",
    tone: "info",
    title: "主机新增建议",
    detail: "主机新增建议详情，含「界面质感基准」与 3 个数字。",
    action: { view: "custom", label: "自定义按钮" }
  };
  assert.deepEqual(localizeInsightsSuggestion(untouched), untouched);
  assert.equal(localizeInsightsSuggestion(undefined), undefined);

  // Arrays map item by item; non-English returns the array itself (see below).
  const suggestions = SUGGESTION_CASES.map((item) => buildSuggestion(item, false));
  assert.deepEqual(localizeInsightsSuggestions(suggestions), SUGGESTION_CASES.map((item) => buildSuggestion(item, true)));
  assert.deepEqual(localizeInsightsSuggestions([]), []);
  assert.equal(localizeInsightsSuggestions(undefined), undefined);
});

test("English: gaps array helper maps each gap; non-object items pass through", () => {
  const gaps = [
    { kind: "a", title: "还没有可分析的标准", detail: "同步团队仓库后，这里会显示覆盖与质量分析。" },
    null,
    { kind: "b", title: "主机新标题", detail: "主机新详情" }
  ];
  const out = localizeInsightsGaps(gaps);
  assert.deepEqual(out[0], {
    kind: "a",
    title: "No standards to analyze yet",
    detail: "Sync the team repository to see coverage and quality analysis here."
  });
  assert.equal(out[1], null);
  assert.deepEqual(out[2], gaps[2]);
  assert.deepEqual(localizeInsightsGaps([]), []);
  assert.equal(localizeInsightsGaps(undefined), undefined);
});

// ---------------------------------------------------------------------------
// Full payload: translation, data preservation, no mutation, idempotence
// ---------------------------------------------------------------------------

test("English: full host-shaped payload translates every surface and preserves all data", () => {
  const input = buildFixture(false);
  const snapshot = structuredClone(input);
  deepFreeze(input);

  const out = localizeInsightsAnalysis(input);
  assert.notStrictEqual(out, input);
  assert.deepEqual(input, snapshot, "input payload must not be mutated");
  assert.deepEqual(out, buildFixture(true));

  // Readable spot checks for the strings called out in the task.
  assert.equal(out.suggestions.find((item) => item.id === "healthy").action.label, "Run full checkup");
  assert.equal(out.recent.find((entry) => entry.kind === "injection").kindLabel, "Context injection");
  assert.ok(out.gaps.some((gap) => gap.title === "3 on-demand standards have not been read yet"));
  const manualDetail =
    "Such as 「界面质感基准」, 「大版本迭代纪律」, 「交付说明写法」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer.";
  assert.ok(out.gaps.some((gap) => gap.detail === manualDetail));

  // Team content, export Markdown (still Chinese by design) and raw error text stay verbatim.
  assert.equal(out.standards[0].title, "界面质感基准");
  assert.equal(out.standards[0].rule, "必须保留的团队规则原文。");
  assert.equal(out.standards[0].summary, "必须保留的团队摘要。");
  assert.equal(out.summaryMarkdown, "# 团队洞察\n- 已注入 3 条");
  assert.equal(out.hostError, "EACCES: permission denied, open 'C:\\repo\\标准.md'");
  assert.deepEqual(out.duplicates[0].a, { id: "std-1", title: "界面质感基准" });
  assert.deepEqual(out.conflicts[0].b, { id: "std-4", title: "交付说明写法" });
  assert.equal(out.duplicates[0].similarity, 0.78);
  assert.equal(out.conflicts[0].similarity, 0.67);
});

test("English: localization is idempotent and re-reads the current language on every call", () => {
  const input = buildFixture(false);
  const once = localizeInsightsAnalysis(input);
  const twice = localizeInsightsAnalysis(once);
  assert.deepEqual(twice, once);
  assert.deepEqual(once, buildFixture(true));

  setLanguage("zh");
  assert.strictEqual(localizeInsightsAnalysis(input), input);
  setLanguage("en");
  assert.deepEqual(localizeInsightsAnalysis(input), buildFixture(true));
});

test("non-English: host payload and every helper return the input unchanged (same reference)", () => {
  setLanguage("zh");
  const fixture = buildFixture(false);
  assert.equal(getLanguage(), "zh");

  assert.strictEqual(localizeInsightsAnalysis(fixture), fixture);
  assert.strictEqual(localizeInsightsRows(fixture.standards), fixture.standards);
  assert.strictEqual(localizeInsightsRecent(fixture.recent), fixture.recent);
  assert.strictEqual(localizeInsightsGaps(fixture.gaps), fixture.gaps);
  assert.strictEqual(localizeInsightsGap(fixture.gaps[0]), fixture.gaps[0]);
  assert.strictEqual(localizeInsightsSuggestions(fixture.suggestions), fixture.suggestions);
  assert.strictEqual(localizeInsightsSuggestion(fixture.suggestions[0]), fixture.suggestions[0]);

  // The payload still contains all its Chinese host copy, and nothing was cloned or rewritten.
  assert.match(fixture.standards[0].statusLabel, /已注入/);
  assert.match(fixture.gaps.at(-1).detail, /如 「界面质感基准」/);
  assert.equal(fixture.suggestions.at(-1).action.label, "运行完整体检");

  // Invalid input passes through in both languages.
  for (const value of [null, undefined, "text", 42, []]) {
    assert.strictEqual(localizeInsightsAnalysis(value), value);
  }
  assert.strictEqual(localizeInsightsRows(null), null);
  assert.strictEqual(localizeInsightsGaps(null), null);
  assert.strictEqual(localizeInsightsSuggestions(null), null);
  assert.strictEqual(localizeInsightsRecent(null), null);
  assert.strictEqual(localizeInsightsGap(null), null);
  assert.strictEqual(localizeInsightsSuggestion(null), null);
});

// ---------------------------------------------------------------------------
// Integration: payloads generated by the real host analyzeInsights()
// ---------------------------------------------------------------------------

function makeStandard(id, title, rule, overrides = {}) {
  return {
    id,
    title,
    rule,
    priority: "recommended",
    activation: "manual",
    enabled: true,
    owner: "onboard-team",
    checks: ["Reviewed by the onboarding team."],
    match: { workspaces: [] },
    ...overrides
  };
}

const BUDGET_IDS = ["std-budget-1", "std-budget-2", "std-budget-3", "std-budget-4", "std-budget-5"];

function buildRichScenario() {
  const standards = [
    makeStandard("std-owner", "Owner Gap Standard", "Record every release note in the changelog.", { owner: "" }),
    makeStandard("std-checks", "Checks Gap Standard", "Review API changes with the platform team.", { checks: [] }),
    makeStandard("std-match", "Matching Gap Standard", "Use structured logging in every service.", { effectiveActivation: "matching", match: { workspaces: [] } }),
    makeStandard("std-active", "Active Standard", "Write clear commit messages for every change.", { activation: "always" }),
    makeStandard("std-read", "Read Standard", "Document public endpoints with examples."),
    makeStandard("std-search", "Search Standard", "Name database migrations by date."),
    makeStandard("std-disabled", "Disabled Standard", "Sign every release artifact.", { enabled: false }),
    makeStandard("std-dup-a", "Duplicate Exact Alpha", "Always add screenshots to user interface pull requests."),
    makeStandard("std-dup-b", "Duplicate Exact Beta", "Always add screenshots to user interface pull requests."),
    makeStandard("std-dup-c", "Duplicate Near Alpha", "Always run the full test suite before merging any pull request."),
    makeStandard("std-dup-d", "Duplicate Near Beta", "Always run the full test suite before merging a pull request and update the changelog."),
    makeStandard("std-conflict-a", "Conflict Alpha", "Always update the changelog before merging."),
    makeStandard("std-conflict-b", "Conflict Beta", "Never update the changelog before merging."),
    makeStandard("std-budget-1", "Budget Standard One", "Pin every dependency to an exact version.", { activation: "always" }),
    makeStandard("std-budget-2", "Budget Standard Two", "Keep the readme table of contents current.", { activation: "always" }),
    makeStandard("std-budget-3", "Budget Standard Three", "Label every issue with a component and priority.", { activation: "always" }),
    makeStandard("std-budget-4", "Budget Standard Four", "Delete feature flags after two releases.", { activation: "always" }),
    makeStandard("std-budget-5", "Budget Standard Five", "Archive old release notes once a year.", { activation: "always" })
  ];

  let ledger = createEmptyInsights(NOW);
  ledger = recordInjection(ledger, {
    at: "2026-10-30T08:10:00.000Z",
    cwd: "/repo/onboard",
    includedIds: ["std-active"],
    omittedIds: BUDGET_IDS,
    chars: 1200,
    truncated: true
  });
  ledger = recordInjection(ledger, {
    at: "2026-10-30T08:11:00.000Z",
    cwd: "",
    includedIds: ["std-active"],
    chars: 400
  });
  ledger = recordToolCall(ledger, { at: "2026-10-30T08:12:00.000Z", tool: "get", ids: ["std-read"], cwd: "/repo/onboard" });
  ledger = recordToolCall(ledger, { at: "2026-10-30T08:13:00.000Z", tool: "search", ids: ["std-search"], cwd: "/repo/onboard" });
  ledger = recordToolCall(ledger, { at: "2026-10-30T08:14:00.000Z", tool: "search", ids: [], cwd: "" });
  ledger = recordToolCall(ledger, {
    at: "2026-10-30T08:15:00.000Z",
    tool: "list",
    ids: ["std-active", "std-read"],
    count: 2,
    cwd: "/repo/onboard"
  });

  return { standards, ledger, analysis: analyzeInsights(ledger, { standards, now: NOW }) };
}

test("host integration (rich): all six statuses, all gap kinds and all four suggestions render in English", () => {
  const { analysis } = buildRichScenario();
  const rawSnapshot = structuredClone(analysis);
  assert.match(JSON.stringify(analysis), /[\u3400-\u9fff]/, "host payload starts out Chinese");

  const out = localizeInsightsAnalysis(analysis);
  assert.deepEqual(analysis, rawSnapshot, "host payload must not be mutated");

  // Every visible host string is English; the scenario uses English team titles,
  // so not a single CJK ideograph may remain anywhere in the payload.
  assert.doesNotMatch(JSON.stringify(out), /[\u3400-\u9fff]/);

  // --- gaps ---------------------------------------------------------------
  const expectedGaps = [
    [
      "missing-owner",
      "「Owner Gap Standard」 has no owner",
      "Add an owner field to the standard so the decision-maker can be found when opinions diverge."
    ],
    [
      "missing-checks",
      "「Checks Gap Standard」 has no checks",
      "Add checks so both the Agent and reviewers can verify each item."
    ],
    [
      "matching-without-workspace",
      "「Matching Gap Standard」 declares a matching layer with no match rules",
      "Add workspace rules in match.workspaces, or no project will ever trigger it."
    ],
    [
      "duplicate",
      "Possible duplicate: Duplicate Exact Alpha × Duplicate Exact Beta",
      "Rule text is almost identical (100% similarity). Consider merging them into one authoritative standard, or clarify where each applies."
    ],
    [
      "duplicate",
      "Possible duplicate: Duplicate Near Alpha × Duplicate Near Beta",
      "Wording and topic overlap heavily and may be duplicates (78% similarity). Consider merging them into one authoritative standard, or clarify where each applies."
    ],
    [
      "conflict",
      "Possible conflict: Conflict Alpha × Conflict Beta",
      "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually (topic overlap 100%). Check whether one rule requires what the other forbids, then align the wording or limit the conditions."
    ],
    [
      "search-miss",
      "1 standard search returned no matches",
      "The team may be missing a written standard on some topic. Search text isn't recorded, so consider asking the team which topics they recently searched for without success."
    ],
    [
      "budget",
      "5 enabled standards were pushed out by the budget",
      "Includes 「Budget Standard One」, 「Budget Standard Two」, 「Budget Standard Three」, 「Budget Standard Four」 and others. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
    ],
    [
      "manual-never-read",
      "8 on-demand standards have not been read yet",
      "Such as 「Owner Gap Standard」, 「Checks Gap Standard」, 「Duplicate Exact Alpha」, 「Duplicate Exact Beta」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer."
    ]
  ];
  assert.deepEqual(out.gaps.map((gap) => [gap.kind, gap.title, gap.detail]), expectedGaps);

  // Stable ids and tones are data, not prose.
  const gapByKind = Object.fromEntries(out.gaps.map((gap) => [gap.kind, gap]));
  assert.equal(gapByKind["missing-owner"].standardId, "std-owner");
  assert.equal(gapByKind["missing-checks"].standardId, "std-checks");
  assert.equal(gapByKind["matching-without-workspace"].standardId, "std-match");
  assert.deepEqual(
    out.gaps.filter((gap) => gap.kind === "duplicate").map((gap) => gap.standardIds),
    [["std-dup-a", "std-dup-b"], ["std-dup-c", "std-dup-d"]]
  );
  assert.deepEqual(gapByKind["conflict"].standardIds, ["std-conflict-a", "std-conflict-b"]);
  assert.deepEqual(out.gaps.map((gap) => gap.tone), [
    "warn", "warn", "warn", "warn", "warn", "error", "warn", "warn", "info"
  ]);
  assert.deepEqual(out.duplicates.map((pair) => [pair.a.id, pair.b.id, pair.reason]), [
    ["std-dup-a", "std-dup-b", "Rule text is almost identical"],
    ["std-dup-c", "std-dup-d", "Wording and topic overlap heavily and may be duplicates"]
  ]);
  assert.deepEqual(out.conflicts.map((pair) => [pair.a.id, pair.b.id, pair.reason]), [
    ["std-conflict-a", "std-conflict-b", "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually"]
  ]);

  // --- suggestions --------------------------------------------------------
  assert.deepEqual(out.suggestions, [
    {
      id: "merge-duplicates",
      tone: "warn",
      title: "Merge or separate 2 possible duplicate pairs",
      detail: "Duplicate rules both consume budget and make the Agent weigh two near-identical wordings for no benefit.",
      action: { view: "standards", label: "Open Standards" }
    },
    {
      id: "resolve-conflicts",
      tone: "error",
      title: "Manually review 1 possible standard conflict",
      detail: "First confirm whether both rules really govern the same action; if they conflict, revise one in the team repository and merge it through Review Room.",
      action: { view: "standards", label: "Review the source standards" }
    },
    {
      id: "tune-budget",
      tone: "warn",
      title: "Save the budget for the most critical rules",
      detail: "When always-on standards get pushed out, the constraints at the top of the template never reach the Agent. Reorder them, adjust the activation layer, raise the budget, or trim by task in Context Recipes.",
      action: { view: "injection", label: "Adjust injection budget" }
    },
    {
      id: "fill-search-gap",
      tone: "warn",
      title: "Cover topics that searches missed",
      detail: "The team may lack standards on some topics. Confirm the keywords with whoever searched, then draft a new standard in Authoring Studio.",
      action: { view: "authoring", label: "Go to Authoring Studio" }
    }
  ]);

  // --- rows ---------------------------------------------------------------
  const expectedStatusByRow = [
    ["std-owner", "Not used yet", 5],
    ["std-checks", "Not used yet", 5],
    ["std-match", "Not used yet", 5],
    ["std-active", "Injected", 0],
    ["std-read", "Read only", 1],
    ["std-search", "Lookup only", 2],
    ["std-disabled", "Disabled", 4],
    ["std-dup-a", "Not used yet", 5],
    ["std-dup-b", "Not used yet", 5],
    ["std-dup-c", "Not used yet", 5],
    ["std-dup-d", "Not used yet", 5],
    ["std-conflict-a", "Not used yet", 5],
    ["std-conflict-b", "Not used yet", 5],
    ["std-budget-1", "Over budget", 3],
    ["std-budget-2", "Over budget", 3],
    ["std-budget-3", "Over budget", 3],
    ["std-budget-4", "Over budget", 3],
    ["std-budget-5", "Over budget", 3]
  ];
  assert.deepEqual(out.standards.map((row) => [row.id, row.statusLabel, row.statusTone && STATUS_CASES.findIndex((item) => item.en === row.statusLabel)]), expectedStatusByRow);
  for (const row of out.standards) {
    const item = STATUS_CASES.find((entry) => entry.en === row.statusLabel);
    assert.ok(item, `known status for ${row.id}`);
    assert.equal(row.statusDescription, item.descEn, `description for ${row.id}`);
    assert.equal(row.status, item.status);
  }
  // Row metadata, titles and counters are unchanged.
  assert.deepEqual(
    out.standards.map((row) => [row.id, row.title, row.status, row.injections, row.reads, row.searchHits, row.omissions, row.activation, row.enabled]),
    analysis.standards.map((row) => [row.id, row.title, row.status, row.injections, row.reads, row.searchHits, row.omissions, row.activation, row.enabled])
  );
  const activeRow = out.standards.find((row) => row.id === "std-active");
  assert.deepEqual(
    Object.fromEntries(activeRow.workspaces.map((item) => [item.cwd, item.label])),
    { "": "Unbound workspace", "/repo/onboard": "/repo/onboard" }
  );
  assert.equal(activeRow.injections, 2);

  // --- workspaces, recent --------------------------------------------------
  assert.deepEqual(
    Object.fromEntries(out.workspaces.map((item) => [item.cwd, item.label])),
    { "": "Unbound workspace", "/repo/onboard": "/repo/onboard" }
  );
  assert.deepEqual(
    out.workspaces.map((item) => [item.cwd, item.renders, item.chars, item.lastAt]),
    analysis.workspaces.map((item) => [item.cwd, item.renders, item.chars, item.lastAt])
  );

  const rawRecent = analysis.recent;
  assert.equal(out.recent.length, rawRecent.length);
  assert.equal(out.recent.length, 6);
  assert.deepEqual(new Set(out.recent.map((entry) => entry.kindLabel)), new Set(["Context injection", "Standard read", "Standard search", "Standard list"]));
  out.recent.forEach((entry, index) => {
    const raw = rawRecent[index];
    assert.equal(entry.kindLabel, RECENT_CASES.find((item) => item.kind === raw.kind).en);
    assert.equal(entry.workspace, raw.workspace === "未绑定工作区" ? "Unbound workspace" : raw.workspace);
    assert.deepEqual(
      [entry.at, entry.kind, entry.ids, entry.cwd, entry.workspace === "Unbound workspace" ? "未绑定工作区" : entry.workspace],
      [raw.at, raw.kind, raw.ids, raw.cwd, raw.workspace]
    );
    assert.equal(entry.workspace, raw.cwd === "" ? "Unbound workspace" : raw.cwd ?? null);
  });
  assert.ok(out.recent.some((entry) => entry.workspace === "Unbound workspace"), "unbound recent workspace is translated");
  assert.ok(out.recent.some((entry) => entry.workspace === null), "null recent workspace stays null");
  const rawMiss = rawRecent.find((entry) => entry.kind === "tool_search" && entry.miss);
  const outMiss = out.recent.find((entry) => entry.kind === "tool_search" && entry.miss);
  assert.ok(rawMiss && outMiss);
  assert.deepEqual([outMiss.at, outMiss.hits, outMiss.miss, outMiss.workspace], [rawMiss.at, 0, true, rawMiss.workspace]);
  assert.equal(outMiss.workspace, null);

  // --- untouched payload surfaces -----------------------------------------
  assert.deepEqual(out.totals, analysis.totals);
  assert.deepEqual(out.coverage, analysis.coverage);
  assert.deepEqual(out.daily, analysis.daily);
  assert.deepEqual(out.limits, analysis.limits);
  assert.deepEqual(
    [out.generatedAt, out.since, out.updatedAt, out.hasActivity],
    [analysis.generatedAt, analysis.since, analysis.updatedAt, analysis.hasActivity]
  );
  assert.deepEqual(
    Object.keys(out.privacy).filter((key) => key !== "note").map((key) => out.privacy[key]),
    Object.keys(analysis.privacy).filter((key) => key !== "note").map((key) => analysis.privacy[key])
  );
  assert.equal(out.privacy.note, PRIVACY_EN);
});

test("host integration (fresh): empty ledger translates the no-standards gap and start-observing suggestion", () => {
  const analysis = analyzeInsights(createEmptyInsights(NOW), { standards: [], now: NOW });
  assert.match(analysis.gaps[0].title, /还没有可分析的标准/);

  const out = localizeInsightsAnalysis(analysis);
  assert.doesNotMatch(JSON.stringify(out), /[\u3400-\u9fff]/);
  assert.deepEqual(out.gaps, [{
    kind: "no-standards",
    tone: "warn",
    title: "No standards to analyze yet",
    detail: "Sync the team repository to see coverage and quality analysis here."
  }]);
  assert.deepEqual(out.suggestions, [{
    id: "start-observing",
    tone: "info",
    title: "No observation data yet",
    detail: "Start a real session or have the Agent call onboard_list / onboard_get / onboard_search, and coverage and trends will start accumulating here. Previews and test renders don't count.",
    action: { view: "injection", label: "Open Injection Lab" }
  }]);
  assert.equal(out.privacy.note, PRIVACY_EN);
  assert.equal(out.hasActivity, false);
  assert.deepEqual(out.standards, []);
  assert.deepEqual(out.recent, []);
});

test("host integration (healthy): healthy suggestion and its 'Run full checkup' action are English", () => {
  const standards = [
    makeStandard("std-healthy", "Healthy Standard", "Write clear commit messages for every change.", { activation: "always" })
  ];
  let ledger = createEmptyInsights(NOW);
  ledger = recordInjection(ledger, {
    at: "2026-10-30T08:30:00.000Z",
    cwd: "/repo/onboard",
    includedIds: ["std-healthy"],
    chars: 640
  });
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  assert.equal(analysis.gaps.length, 0);
  assert.equal(analysis.suggestions[0].action.label, "运行完整体检");

  const out = localizeInsightsAnalysis(analysis);
  assert.doesNotMatch(JSON.stringify(out), /[\u3400-\u9fff]/);
  assert.deepEqual(out.gaps, []);
  assert.deepEqual(out.suggestions, [{
    id: "healthy",
    tone: "good",
    title: "No obvious coverage gaps in the standards library",
    detail: "Keep it up: new duplicates, conflicts, or missed searches will show up here proactively.",
    action: { view: "doctor", label: "Run full checkup" }
  }]);
  assert.equal(out.standards[0].statusLabel, "Injected");
  assert.equal(out.standards[0].statusDescription, "Has entered the system prompt at least once; grouped under this primary channel in coverage.");
  assert.equal(out.recent[0].kindLabel, "Context injection");
  assert.equal(out.recent[0].workspace, "/repo/onboard");
});

test("host integration (small): singular counts, a single-title budget list and one manual standard translate correctly", () => {
  const standards = [
    makeStandard("std-owner", "Owner Gap Standard", "Record every release note in the changelog.", { owner: "" }),
    makeStandard("std-active", "Active Standard", "Write clear commit messages for every change.", { activation: "always" }),
    makeStandard("std-budget-1", "Budget Standard One", "Pin every dependency to an exact version.", { activation: "always" })
  ];
  const ledger = recordInjection(createEmptyInsights(NOW), {
    at: "2026-10-30T08:20:00.000Z",
    cwd: "/repo/onboard",
    includedIds: ["std-active"],
    omittedIds: ["std-budget-1"],
    chars: 700,
    truncated: true
  });
  const analysis = analyzeInsights(ledger, { standards, now: NOW });

  const out = localizeInsightsAnalysis(analysis);
  assert.doesNotMatch(JSON.stringify(out), /[\u3400-\u9fff]/);
  assert.deepEqual(out.gaps.map((gap) => [gap.kind, gap.title, gap.detail]), [
    [
      "missing-owner",
      "「Owner Gap Standard」 has no owner",
      "Add an owner field to the standard so the decision-maker can be found when opinions diverge."
    ],
    [
      "budget",
      "1 enabled standard was pushed out by the budget",
      "Includes 「Budget Standard One」. Raise the budget in Injection Lab, or switch low-frequency standards to on demand."
    ],
    [
      "manual-never-read",
      "1 on-demand standard has not been read yet",
      "Such as 「Owner Gap Standard」. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer."
    ]
  ]);
  assert.deepEqual(out.suggestions, [{
    id: "tune-budget",
    tone: "warn",
    title: "Save the budget for the most critical rules",
    detail: "When always-on standards get pushed out, the constraints at the top of the template never reach the Agent. Reorder them, adjust the activation layer, raise the budget, or trim by task in Context Recipes.",
    action: { view: "injection", label: "Adjust injection budget" }
  }]);
  assert.deepEqual(out.standards.map((row) => [row.id, row.statusLabel]), [
    ["std-owner", "Not used yet"],
    ["std-active", "Injected"],
    ["std-budget-1", "Over budget"]
  ]);

  // English strings were produced at render time; the original host payload is untouched.
  assert.equal(analysis.gaps[1].title, "1 条已启用规范被预算挤出");
  assert.equal(analysis.suggestions[0].action.label, "调整注入预算");
});

// ---------------------------------------------------------------------------
// English Markdown export
// ---------------------------------------------------------------------------

test("renderEnglishInsightsMarkdown: returns null outside English so the view falls back to the host export", () => {
  const { analysis } = buildRichScenario();
  setLanguage("zh");
  assert.equal(renderEnglishInsightsMarkdown(analysis), null);
  setLanguage("en");
  assert.equal(renderEnglishInsightsMarkdown(null), null);
  assert.equal(renderEnglishInsightsMarkdown("nope"), null);
});

test("renderEnglishInsightsMarkdown: renders the full rich report in English without mutating the host analysis", () => {
  const { analysis } = buildRichScenario();
  const rawSnapshot = structuredClone(analysis);
  const markdown = renderEnglishInsightsMarkdown(analysis);
  assert.equal(typeof markdown, "string");
  assert.deepEqual(analysis, rawSnapshot, "host payload must not be mutated");
  assert.doesNotMatch(markdown, /[\u3400-\u9fff]/, "English report must not contain CJK host copy");

  // Header, privacy note and the five sections.
  assert.match(markdown, /^# Team Insights · Onboard Sync\n/);
  assert.match(markdown, /Local observations since 2026-10-30 09:00 UTC, generated at 2026-10-30 09:00 UTC\./);
  for (const heading of ["## Overview", "## Standard coverage", "## Workspaces", "## Quality & gaps", "## Recommendations", "## Recent activity"]) {
    assert.ok(markdown.includes(heading), `missing ${heading}`);
  }

  // Totals and coverage use the same numbers as the host analysis.
  const t = analysis.totals;
  assert.ok(markdown.includes(`Context injections: **${t.promptRenders}** (total ${t.promptChars} chars`));
  assert.ok(markdown.includes(`Tool calls: **${t.toolCalls}** (get ${t.toolGets} / search ${t.toolSearches} / list ${t.toolLists}); searches with no match: ${t.searchMisses}`));
  assert.ok(markdown.includes(`Budget push-outs: ${t.omitted} item-times; injections with truncation: ${t.truncatedRenders}`));
  assert.ok(markdown.includes("Coverage (mutually exclusive by primary channel):"));

  // Standard coverage table: every row with its localized status label.
  assert.ok(markdown.includes("| Standard | Activation | Status | Injections | Reads | Search hits | Push-outs | Last injected |"));
  assert.ok(markdown.includes("| Active Standard (`std-active`) | always | Injected |"));
  assert.ok(markdown.includes("| Disabled Standard (`std-disabled`) | manual | Disabled |"));
  assert.ok(markdown.includes("| Owner Gap Standard (`std-owner`) | manual | Not used yet |"));

  // Workspace table.
  assert.ok(markdown.includes("| Workspace | Injections | Total chars | Last injection |"));
  assert.ok(markdown.includes("`/repo/onboard`"));

  // Quality gaps and recommendations use the localized prose.
  assert.ok(markdown.includes("- **「Owner Gap Standard」 has no owner**: Add an owner field to the standard"));
  assert.ok(markdown.includes("- **Possible duplicate: Duplicate Exact Alpha × Duplicate Exact Beta**: Rule text is almost identical (100% similarity)."));
  assert.ok(markdown.includes("- **Save the budget for the most critical rules**: When always-on standards get pushed out"));

  // Recent activity: one line per localized event kind, with data details.
  assert.ok(markdown.includes("· Context injection · `/repo/onboard` · 1200 chars, 5 pushed out, truncated"));
  assert.ok(markdown.includes("· Context injection · `Unbound workspace` · 400 chars"));
  assert.ok(markdown.includes("· Standard read · `/repo/onboard` · std-read"));
  assert.ok(markdown.includes("· Standard search · `/repo/onboard` · 1 hit"));
  assert.ok(markdown.includes("· Standard search · 0 hits (no match)"));
  assert.ok(markdown.includes("· Standard list · `/repo/onboard` · 2 items"));
  assert.ok(markdown.includes("Generated locally by Onboard Sync · Team Insights."));
});

test("renderEnglishInsightsMarkdown: escapes untrusted team content and keeps tables intact", () => {
  const standards = [
    makeStandard(
      "std-active",
      'Evil <img src=x onerror=alert(1)> [click](javascript:alert(1)) | `tick`',
      "Always test every change.",
      { activation: "always" }
    )
  ];
  let ledger = createEmptyInsights(NOW);
  ledger = recordInjection(ledger, {
    at: "2026-10-30T08:20:00.000Z",
    cwd: "/repo/a|b",
    includedIds: ["std-active"],
    chars: 100
  });
  const analysis = analyzeInsights(ledger, { standards, now: NOW });
  const markdown = renderEnglishInsightsMarkdown(analysis);
  assert.equal(typeof markdown, "string");
  assert.doesNotMatch(markdown, /<img\s/, "raw HTML from a title must never appear");
  assert.doesNotMatch(markdown, /(?<!\\)\[click\]\(javascript:/, "raw Markdown link from a title must never appear");
  assert.ok(markdown.includes("Evil &lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(markdown.includes("\\[click\\](javascript:alert(1))"));
  assert.ok(markdown.includes("\\|"), "pipes in a title must be escaped in a table row");
  assert.ok(markdown.includes("`/repo/a\\|b`"), "pipe in a workspace label must be escaped in a table row");
});
