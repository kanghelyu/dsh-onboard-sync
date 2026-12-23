// English localization for host-generated Team Insights strings.
//
// src/host/insights.js builds its analysis payload in Chinese: status labels
// and descriptions, coverage-gap and recommendation copy, action labels, and
// recent-event labels. Team content (standard titles, ids, rules, summaries,
// workspace paths, counts and timestamps) is data and must never be rewritten
// here.
//
// localizeInsightsAnalysis() returns a translated copy when DSH runs in
// English, and the input value itself unchanged for every other language.
// Translation entries are exact maps or anchored patterns, so unknown or
// future host copy passes through untouched instead of being partially
// rewritten. Embedded data (titles inside 「」 or separated by " × ", counts,
// percentages, ids and timestamps) is carried over verbatim.
import { getLanguage } from "./i18n.js";

function isEnglish() {
  return getLanguage() === "en";
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function lookup(map, value) {
  return typeof value === "string" && map.has(value) ? map.get(value) : value;
}

// ---------------------------------------------------------------------------
// Row status and recent-event labels
// ---------------------------------------------------------------------------

const STATUS_LABELS = new Map([
  ["已注入", "Injected"],
  ["仅读取", "Read only"],
  ["仅检索", "Lookup only"],
  ["预算外", "Over budget"],
  ["已停用", "Disabled"],
  ["尚未用到", "Not used yet"]
]);

const STATUS_DESCRIPTIONS = new Map([
  ["至少进入过一次系统提示词；覆盖分布中优先按此主渠道归类。", "Has entered the system prompt at least once; grouped under this primary channel in coverage."],
  ["尚未进入系统提示词，只在工具里读取过全文。", "Has not entered the system prompt yet; only read in full through a tool."],
  ["尚未注入或读取全文，只在搜索结果里出现过。", "Not injected or read in full yet; has only appeared in search results."],
  ["已启用，但被注入预算挤出过，尚未实际注入。", "Enabled, but pushed out by the injection budget and not actually injected yet."],
  ["当前在本机停用。", "Currently disabled on this machine."],
  ["已启用，暂时没有观测到注入或读取。", "Enabled, but no injection or read has been observed yet."]
]);

const RECENT_KIND_LABELS = new Map([
  ["上下文注入", "Context injection"],
  ["读取规范", "Standard read"],
  ["检索规范", "Standard search"],
  ["浏览规范", "Standard list"]
]);

/** Host workspaceLabel("") renders this placeholder; real paths pass through. */
const WORKSPACE_LABELS = new Map([["未绑定工作区", "Unbound workspace"]]);

function translateWorkspaceLabel(label) {
  return lookup(WORKSPACE_LABELS, label);
}

function translateWorkspace(workspace) {
  if (!isRecord(workspace)) return workspace;
  const label = translateWorkspaceLabel(workspace.label);
  return label === workspace.label ? workspace : { ...workspace, label };
}

function translateRow(row) {
  if (!isRecord(row)) return row;
  const next = { ...row };
  if (typeof next.statusLabel === "string") next.statusLabel = lookup(STATUS_LABELS, next.statusLabel);
  if (typeof next.statusDescription === "string") next.statusDescription = lookup(STATUS_DESCRIPTIONS, next.statusDescription);
  if (Array.isArray(next.workspaces)) next.workspaces = next.workspaces.map(translateWorkspace);
  return next;
}

function translateRecentEntry(entry) {
  if (!isRecord(entry)) return entry;
  const next = { ...entry };
  if (typeof next.kindLabel === "string") next.kindLabel = lookup(RECENT_KIND_LABELS, next.kindLabel);
  if (typeof next.workspace === "string") next.workspace = translateWorkspaceLabel(next.workspace);
  return next;
}

/**
 * Localize the standard rows of an analysis payload: statusLabel,
 * statusDescription and each row's workspace labels. Titles, ids and counters
 * are left exactly as the host sent them.
 */
export function localizeInsightsRows(rows) {
  if (!isEnglish() || !Array.isArray(rows)) return rows;
  return rows.map(translateRow);
}

/** Localize the recent-activity entries: kindLabel and workspace label only. */
export function localizeInsightsRecent(entries) {
  if (!isEnglish() || !Array.isArray(entries)) return entries;
  return entries.map(translateRecentEntry);
}

// ---------------------------------------------------------------------------
// Quality gaps
// ---------------------------------------------------------------------------

/** Reasons the host puts into both `duplicates`/`conflicts` and gap details. */
const REASONS = new Map([
  ["规则文本几乎完全相同", "Rule text is almost identical"],
  ["规则用词与主题高度重合，可能重复", "Wording and topic overlap heavily and may be duplicates"],
  ["两条规则极性相反且用词高度重合，可能互相冲突，请人工确认", "The two rules have opposite polarity and heavily overlapping wording, so they may conflict; please confirm manually"]
]);

function translateReason(reason) {
  return typeof reason === "string" && REASONS.has(reason) ? REASONS.get(reason) : null;
}

/**
 * Parse the exact list shape the host builds for standard titles:
 * `「Title A」、「Title B」!`. A "」" inside a title is kept unless it is
 * followed by "、「" (the item boundary). Returns title contents without their
 * outer 「」, or null when the text is not a well-formed list so callers can
 * fall back to the original copy rather than mangle a title.
 */
function parseQuotedTitles(text) {
  if (typeof text !== "string" || !text.startsWith("「")) return null;
  const titles = [];
  let index = 0;
  while (index < text.length) {
    if (text[index] !== "「") return null;
    const start = index + 1;
    let cursor = start;
    let end = -1;
    while (cursor < text.length) {
      const close = text.indexOf("」", cursor);
      if (close === -1) return null;
      const next = close + 1;
      if (next === text.length) {
        end = close;
        index = next;
        break;
      }
      if (text[next] === "、" && text[next + 1] === "「") {
        end = close;
        index = next;
        break;
      }
      // A closing bracket that is not an item boundary belongs to the title.
      cursor = close + 1;
    }
    if (end === -1) return null;
    titles.push(text.slice(start, end));
    if (index < text.length) {
      if (text[index] !== "、") return null;
      index += 1;
    }
  }
  return titles.length ? titles : null;
}

function formatTitleList(titles) {
  return titles.map((title) => `「${title}」`).join(", ");
}

function translateBudgetDetail(detail) {
  const prefix = "包括 ";
  const suffix = "。可在注入实验室调高预算，或把低频规范改为按需。";
  if (!detail.startsWith(prefix) || !detail.endsWith(suffix)) return null;
  let body = detail.slice(prefix.length, detail.length - suffix.length);
  let more = false;
  if (body.endsWith(" 等")) {
    more = true;
    body = body.slice(0, -2);
  }
  const titles = parseQuotedTitles(body);
  if (!titles) return null;
  return `Includes ${formatTitleList(titles)}${more ? " and others" : ""}. Raise the budget in Injection Lab, or switch low-frequency standards to on demand.`;
}

function translateNeverReadDetail(detail) {
  const prefix = "如 ";
  const suffix = "。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。";
  if (!detail.startsWith(prefix) || !detail.endsWith(suffix)) return null;
  const titles = parseQuotedTitles(detail.slice(prefix.length, detail.length - suffix.length));
  if (!titles) return null;
  return `Such as ${formatTitleList(titles)}. If nobody looks them up over time, consider rewriting the rules with more searchable keywords, or adjusting the activation layer.`;
}

const GAP_TITLE_RULES = [
  [/^还没有可分析的标准$/, () => "No standards to analyze yet"],
  [/^「([\s\S]+)」缺少负责人$/, (match) => `「${match[1]}」 has no owner`],
  [/^「([\s\S]+)」缺少验收清单$/, (match) => `「${match[1]}」 has no checks`],
  [/^「([\s\S]+)」声明的场景层没有匹配规则$/, (match) => `「${match[1]}」 declares a matching layer with no match rules`],
  [/^可能重复：([\s\S]+) × ([\s\S]+)$/, (match) => `Possible duplicate: ${match[1]} × ${match[2]}`],
  [/^可能冲突：([\s\S]+) × ([\s\S]+)$/, (match) => `Possible conflict: ${match[1]} × ${match[2]}`],
  [/^有 (\d+) 次规范检索没有命中$/, (match) => `${match[1]} standard ${match[1] === "1" ? "search" : "searches"} returned no matches`],
  [/^(\d+) 条已启用规范被预算挤出$/, (match) => `${match[1]} enabled standard${match[1] === "1" ? "" : "s"} ${match[1] === "1" ? "was" : "were"} pushed out by the budget`],
  [/^(\d+) 条按需规范尚未被读取过$/, (match) => `${match[1]} on-demand standard${match[1] === "1" ? "" : "s"} ${match[1] === "1" ? "has" : "have"} not been read yet`]
];

const GAP_DETAIL_EXACT = new Map([
  ["同步团队仓库后，这里会显示覆盖与质量分析。", "Sync the team repository to see coverage and quality analysis here."],
  ["在标准正文中补上 owner，出现分歧时才能找到决策人。", "Add an owner field to the standard so the decision-maker can be found when opinions diverge."],
  ["补充 checks，让 Agent 和评审者都能逐项核对。", "Add checks so both the Agent and reviewers can verify each item."],
  ["在 match.workspaces 中补充工作区规则，否则它不会被任何项目触发。", "Add workspace rules in match.workspaces, or no project will ever trigger it."],
  ["说明团队可能还缺少某个主题的书面标准。检索原文不会被记录，建议向团队收集最近查过但没找到的主题。", "The team may be missing a written standard on some topic. Search text isn't recorded, so consider asking the team which topics they recently searched for without success."]
]);

const DUPLICATE_DETAIL = /^([\s\S]+)（相似度 (\d+)%）。建议合并为一条权威规范，或明确两条的适用边界。$/;
const CONFLICT_DETAIL = /^([\s\S]+)（主题重合度 (\d+)%）。请核对一条是否要求「做」、另一条要求「不做」同一件事，并统一表述或限定条件。$/;

function translateGapTitle(title) {
  if (typeof title !== "string") return title;
  for (const [pattern, render] of GAP_TITLE_RULES) {
    const match = title.match(pattern);
    if (match) return render(match);
  }
  return title;
}

function translateGapDetail(detail) {
  if (typeof detail !== "string") return detail;
  if (GAP_DETAIL_EXACT.has(detail)) return GAP_DETAIL_EXACT.get(detail);
  const duplicate = detail.match(DUPLICATE_DETAIL);
  if (duplicate) {
    const reason = translateReason(duplicate[1]);
    if (!reason) return detail;
    return `${reason} (${duplicate[2]}% similarity). Consider merging them into one authoritative standard, or clarify where each applies.`;
  }
  const conflict = detail.match(CONFLICT_DETAIL);
  if (conflict) {
    const reason = translateReason(conflict[1]);
    if (!reason) return detail;
    return `${reason} (topic overlap ${conflict[2]}%). Check whether one rule requires what the other forbids, then align the wording or limit the conditions.`;
  }
  return translateBudgetDetail(detail) ?? translateNeverReadDetail(detail) ?? detail;
}

function translateGap(gap) {
  if (!isRecord(gap)) return gap;
  return { ...gap, title: translateGapTitle(gap.title), detail: translateGapDetail(gap.detail) };
}

/** Localize one quality gap: title and detail; kind, tone and standardIds stay. */
export function localizeInsightsGap(gap) {
  if (!isEnglish() || !isRecord(gap)) return gap;
  return translateGap(gap);
}

/** Localize a list of quality gaps. Non-English returns the input array itself. */
export function localizeInsightsGaps(gaps) {
  if (!isEnglish() || !Array.isArray(gaps)) return gaps;
  return gaps.map(translateGap);
}

function translateFinding(finding) {
  if (!isRecord(finding)) return finding;
  const reason = translateReason(finding.reason);
  return reason === null ? finding : { ...finding, reason };
}

// ---------------------------------------------------------------------------
// Suggestions (recommendations) and their action buttons
// ---------------------------------------------------------------------------

const ACTION_LABELS = new Map([
  ["查看注入实验室", "Open Injection Lab"],
  ["打开规范库", "Open Standards"],
  ["核对规范原文", "Review the source standards"],
  ["调整注入预算", "Adjust injection budget"],
  ["去创作工坊", "Go to Authoring Studio"],
  ["运行完整体检", "Run full checkup"]
]);

const SUGGESTION_TITLE_RULES = [
  [/^尚无观测数据$/, () => "No observation data yet"],
  [/^合并或区分 (\d+) 组可能重复的标准$/, (match) => `Merge or separate ${match[1]} possible duplicate ${match[1] === "1" ? "pair" : "pairs"}`],
  [/^人工核对 (\d+) 组可能冲突的标准$/, (match) => `Manually review ${match[1]} possible standard ${match[1] === "1" ? "conflict" : "conflicts"}`],
  [/^把预算留给最关键的规则$/, () => "Save the budget for the most critical rules"],
  [/^补充检索未命中的主题$/, () => "Cover topics that searches missed"],
  [/^规范库目前没有明显的覆盖缺口$/, () => "No obvious coverage gaps in the standards library"]
];

const SUGGESTION_DETAILS = new Map([
  ["发起一次真实会话或让 Agent 调用 onboard_list / onboard_get / onboard_search，这里就会开始积累覆盖与趋势。预览或测试渲染不会计入。", "Start a real session or have the Agent call onboard_list / onboard_get / onboard_search, and coverage and trends will start accumulating here. Previews and test renders don't count."],
  ["重复规则会同时占用预算，并让 Agent 在两套近似表述之间做无意义的权衡。", "Duplicate rules both consume budget and make the Agent weigh two near-identical wordings for no benefit."],
  ["先确认两条规则是否真的约束同一动作；若冲突，在团队仓库中修订其中一条，再通过审阅室合并。", "First confirm whether both rules really govern the same action; if they conflict, revise one in the team repository and merge it through Review Room."],
  ["常驻规范被挤出意味着模板开头的约束没有到达 Agent。可重新排序 / 调整激活层 / 调高预算，或在场景配方中按任务裁剪。", "When always-on standards get pushed out, the constraints at the top of the template never reach the Agent. Reorder them, adjust the activation layer, raise the budget, or trim by task in Context Recipes."],
  ["团队可能缺少某些主题的规范。跟提问者确认关键词后，在创作工坊起草一条新标准。", "The team may lack standards on some topics. Confirm the keywords with whoever searched, then draft a new standard in Authoring Studio."],
  ["继续保持：当出现新的重复、冲突或检索未命中时，这里会主动提示。", "Keep it up: new duplicates, conflicts, or missed searches will show up here proactively."]
]);

function translateSuggestionTitle(title) {
  if (typeof title !== "string") return title;
  for (const [pattern, render] of SUGGESTION_TITLE_RULES) {
    const match = title.match(pattern);
    if (match) return render(match);
  }
  return title;
}

function translateSuggestion(item) {
  if (!isRecord(item)) return item;
  const next = { ...item };
  next.title = translateSuggestionTitle(next.title);
  next.detail = lookup(SUGGESTION_DETAILS, next.detail);
  if (isRecord(next.action) && ACTION_LABELS.has(next.action.label)) {
    next.action = { ...next.action, label: ACTION_LABELS.get(next.action.label) };
  }
  return next;
}

/** Localize one suggestion: title, detail and its action label; ids/views stay. */
export function localizeInsightsSuggestion(item) {
  if (!isEnglish() || !isRecord(item)) return item;
  return translateSuggestion(item);
}

/** Localize a list of suggestions. Non-English returns the input array itself. */
export function localizeInsightsSuggestions(suggestions) {
  if (!isEnglish() || !Array.isArray(suggestions)) return suggestions;
  return suggestions.map(translateSuggestion);
}

// ---------------------------------------------------------------------------
// Privacy note and the whole analysis payload
// ---------------------------------------------------------------------------

const PRIVACY_NOTES = new Map([
  ["只记录计数、规范 id、工作区路径与时间；不记录提示词正文、检索原文或会话内容，全部保存在本机。", "Only counts, standard IDs, workspace paths, and timestamps are recorded; prompt text, search queries, and session content are never recorded. Everything stays on this machine."]
]);

/**
 * Localize a Team Insights analysis payload produced by analyzeInsights().
 *
 * Translated: standards[].statusLabel/statusDescription (+ nested workspace
 * labels), gaps[].title/detail, suggestions[].title/detail/action.label,
 * recent[].kindLabel/workspace, workspaces[].label, duplicates[].reason,
 * conflicts[].reason and privacy.note.
 *
 * Never translated: standard titles, ids, rules, summaries, workspace paths,
 * timestamps, counts, tones, kinds, view names, limits or flags. When the
 * language is not English the payload object is returned unchanged (same
 * reference); in English a new object is returned and the input is not
 * mutated.
 */
export function localizeInsightsAnalysis(analysis) {
  if (!isEnglish() || !isRecord(analysis)) return analysis;
  const next = { ...analysis };
  if (Array.isArray(next.standards)) next.standards = next.standards.map(translateRow);
  if (Array.isArray(next.gaps)) next.gaps = next.gaps.map(translateGap);
  if (Array.isArray(next.suggestions)) next.suggestions = next.suggestions.map(translateSuggestion);
  if (Array.isArray(next.recent)) next.recent = next.recent.map(translateRecentEntry);
  if (Array.isArray(next.workspaces)) next.workspaces = next.workspaces.map(translateWorkspace);
  if (Array.isArray(next.duplicates)) next.duplicates = next.duplicates.map(translateFinding);
  if (Array.isArray(next.conflicts)) next.conflicts = next.conflicts.map(translateFinding);
  if (isRecord(next.privacy)) {
    next.privacy = { ...next.privacy, note: lookup(PRIVACY_NOTES, next.privacy.note) };
  }
  return next;
}

// ---------------------------------------------------------------------------
// English Markdown export
// ---------------------------------------------------------------------------

// Mirrors renderInsightsMarkdown() in src/host/insights.js. The host export is
// always Chinese; when the UI runs in English the view calls this renderer over
// the localized analysis instead. Team-controlled fields (titles, ids, rules,
// paths, snapshot labels) remain data and are escaped exactly like the host
// export so no synced repository content can inject Markdown or HTML.

function mdEscape(value) {
  return String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/([\\`*_\[\]|~])/g, "\\$1");
}

function mdCode(value, { table = false } = {}) {
  let text = String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  if (table) text = text.replace(/\|/g, "\\|");
  const runs = text.match(/`+/g) || [];
  const fence = "`".repeat(Math.max(0, ...runs.map((run) => run.length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") || text.startsWith(" ") || text.endsWith(" ");
  return `${fence}${pad ? ` ${text} ` : text}${fence}`;
}

function mdCell(value) {
  return mdEscape(value);
}

function finiteCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

function humanCount(value) {
  const number = finiteCount(value);
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (number >= 10_000) return `${(number / 1000).toFixed(1)}k`;
  return String(number);
}

function when(value) {
  if (!value) return "—";
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "—";
  return new Date(time).toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

/**
 * Render the Team Insights Markdown export in English.
 *
 * Returns `null` outside English (the view falls back to the host export), so
 * callers can write `renderEnglishInsightsMarkdown(analysis) ?? hostMarkdown`.
 * The input analysis is localised on a copy; it is never mutated.
 */
export function renderEnglishInsightsMarkdown(analysis) {
  if (!isEnglish() || !isRecord(analysis)) return null;
  const data = localizeInsightsAnalysis(analysis);
  const totals = isRecord(data.totals) ? data.totals : {};
  const coverage = isRecord(data.coverage) ? data.coverage : {};
  const rows = Array.isArray(data.standards) ? data.standards : [];
  const gaps = Array.isArray(data.gaps) ? data.gaps : [];
  const suggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
  const workspaces = Array.isArray(data.workspaces) ? data.workspaces : [];
  const recent = Array.isArray(data.recent) ? data.recent : [];
  const lines = [];
  lines.push("# Team Insights · Onboard Sync", "");
  lines.push(
    `> Local observations since ${when(data.since)}, generated at ${when(data.generatedAt)}. Only counts, standard IDs, workspace paths, and timestamps are recorded; prompt text, search queries, and session content are never recorded.`
  );
  lines.push("", "## Overview", "");
  lines.push(
    `- Context injections: **${humanCount(totals.promptRenders)}** (total ${humanCount(totals.promptChars)} chars, average ${humanCount(totals.avgPromptChars)} chars per injection)`
  );
  lines.push(
    `- Tool calls: **${humanCount(totals.toolCalls)}** (get ${humanCount(totals.toolGets)} / search ${humanCount(totals.toolSearches)} / list ${humanCount(totals.toolLists)}); searches with no match: ${humanCount(totals.searchMisses)}`
  );
  lines.push(
    `- Budget push-outs: ${humanCount(totals.omitted)} item-times; injections with truncation: ${humanCount(totals.truncatedRenders)}`
  );
  lines.push(
    `- Coverage (mutually exclusive by primary channel): ${coverage.total ?? 0} total; injected ${coverage.active ?? 0}, read only ${coverage.read ?? 0}, lookup only ${coverage.searched ?? 0}, over budget ${coverage.budget ?? 0}, disabled ${coverage.disabled ?? 0}, not used yet ${coverage.silent ?? 0}`
  );
  lines.push("", "## Standard coverage", "");
  if (!rows.length) {
    lines.push("_(No standards have been synced yet.)_");
  } else {
    lines.push("| Standard | Activation | Status | Injections | Reads | Search hits | Push-outs | Last injected |");
    lines.push("|---|---|---|---:|---:|---:|---:|---|");
    for (const row of rows) {
      lines.push(
        `| ${mdCell(row.title)} (${mdCode(row.id, { table: true })}) | ${mdCell(row.activation)} | ${mdCell(row.statusLabel)} | ${row.injections} | ${row.reads} | ${row.searchHits} | ${row.omissions} | ${when(row.lastInjectedAt)} |`
      );
    }
  }
  lines.push("", "## Workspaces", "");
  if (!workspaces.length) {
    lines.push("_(No injection records with a workspace yet.)_");
  } else {
    lines.push("| Workspace | Injections | Total chars | Last injection |");
    lines.push("|---|---:|---:|---|");
    for (const workspace of workspaces) {
      lines.push(
        `| ${mdCode(workspace.label, { table: true })} | ${workspace.renders} | ${workspace.chars} | ${when(workspace.lastAt)} |`
      );
    }
  }
  lines.push("", "## Quality & gaps", "");
  if (!gaps.length) {
    lines.push("No obvious duplicates, conflicts, or coverage gaps were found.");
  } else {
    for (const gap of gaps) lines.push(`- **${mdCell(gap.title)}**: ${mdCell(gap.detail)}`);
  }
  lines.push("", "## Recommendations", "");
  if (!suggestions.length) {
    lines.push("_(No recommendations.)_");
  } else {
    for (const suggestion of suggestions) {
      lines.push(`- **${mdCell(suggestion.title)}**: ${mdCell(suggestion.detail)}`);
    }
  }
  lines.push("", "## Recent activity", "");
  if (!recent.length) {
    lines.push("_(No observations yet.)_");
  } else {
    for (const entry of recent.slice(0, 20)) {
      const idsText = mdCell((entry.ids || []).join(", "));
      const detail =
        entry.kind === "injection"
          ? `${entry.chars} chars${entry.omitted ? `, ${entry.omitted} pushed out` : ""}${entry.truncated ? ", truncated" : ""}`
          : entry.kind === "tool_search"
            ? `${entry.hits} hit${entry.hits === 1 ? "" : "s"}${entry.miss ? " (no match)" : ""}`
            : entry.kind === "tool_list"
              ? `${entry.count} item${entry.count === 1 ? "" : "s"}`
              : idsText;
      lines.push(
        `- ${when(entry.at)} · ${mdEscape(entry.kindLabel)}${entry.workspace ? ` · ${mdCode(entry.workspace)}` : ""}${detail ? ` · ${detail}` : ""}`
      );
    }
  }
  lines.push("", "---");
  lines.push("Generated locally by Onboard Sync · Team Insights. These are local observations and heuristic checks, not a substitute for human judgment.");
  lines.push("");
  return lines.join("\n");
}
