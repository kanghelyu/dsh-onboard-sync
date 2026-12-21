// Team Insights — local, privacy-first usage telemetry for Onboard Sync.
//
// Nothing here stores prompt text, search queries, session content or secrets.
// The ledger keeps only counters, standard ids, normalized workspace paths and
// timestamps so the Team Insights view can show what the team actually uses
// and where the written standards have gaps. Everything stays on this machine.
import { nowIso } from "../../src/host/core.js";

export const INSIGHTS_VERSION = 1;
export const INSIGHTS_LIMITS = Object.freeze({
  maxRecent: 40,
  maxWorkspaces: 24,
  maxDaily: 14,
  perStandardWorkspaces: 12
});

export const INSIGHT_STATUSES = Object.freeze({
  active: { label: "已注入", tone: "mint", description: "至少进入过一次系统提示词；覆盖分布中优先按此主渠道归类。" },
  read: { label: "仅读取", tone: "cyan", description: "尚未进入系统提示词，只在工具里读取过全文。" },
  searched: { label: "仅检索", tone: "violet", description: "尚未注入或读取全文，只在搜索结果里出现过。" },
  budget: { label: "预算外", tone: "amber", description: "已启用，但被注入预算挤出过，尚未实际注入。" },
  disabled: { label: "已停用", tone: "slate", description: "当前在本机停用。" },
  silent: { label: "尚未用到", tone: "slate", description: "已启用，暂时没有观测到注入或读取。" }
});

export const INSIGHT_TOOL_KINDS = Object.freeze(["list", "get", "search"]);

const RECENT_KINDS = new Set(["injection", "tool_get", "tool_search", "tool_list"]);
const RECENT_KIND_LABELS = Object.freeze({
  injection: "上下文注入",
  tool_get: "读取规范",
  tool_search: "检索规范",
  tool_list: "浏览规范"
});

function isoOr(value, fallback) {
  if (typeof value !== "string") return fallback;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : fallback;
}

function finiteCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return 0;
  return Math.min(Math.floor(number), 1_000_000_000);
}

function cleanId(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().slice(0, 72);
}

function cleanCwd(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\\/g, "/").replace(/\/+$/, "").slice(0, 320);
}

export function workspaceLabel(cwd) {
  const clean = cleanCwd(cwd);
  return clean || "未绑定工作区";
}

export function dayKey(at) {
  const time = Date.parse(at);
  if (!Number.isFinite(time)) return new Date().toISOString().slice(0, 10);
  return new Date(time).toISOString().slice(0, 10);
}

export function createEmptyInsights(now = nowIso()) {
  const stamp = isoOr(now, new Date().toISOString());
  return {
    version: INSIGHTS_VERSION,
    since: stamp,
    updatedAt: stamp,
    totals: {
      promptRenders: 0,
      promptChars: 0,
      toolCalls: 0,
      toolGets: 0,
      toolSearches: 0,
      toolLists: 0,
      searchMisses: 0,
      omitted: 0,
      truncatedRenders: 0
    },
    standards: {},
    workspaces: {},
    daily: {},
    recent: []
  };
}

function emptyTotals(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  return {
    promptRenders: finiteCount(source.promptRenders),
    promptChars: finiteCount(source.promptChars),
    toolCalls: finiteCount(source.toolCalls),
    toolGets: finiteCount(source.toolGets),
    toolSearches: finiteCount(source.toolSearches),
    toolLists: finiteCount(source.toolLists),
    searchMisses: finiteCount(source.searchMisses),
    omitted: finiteCount(source.omitted),
    truncatedRenders: finiteCount(source.truncatedRenders)
  };
}

function cleanWorkspaceCounts(raw, limit) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const entries = Object.entries(source)
    .map(([cwd, count]) => [cleanCwd(cwd), finiteCount(count)])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit);
  return Object.fromEntries(entries);
}

function cleanStandards(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const result = {};
  Object.entries(source).forEach(([rawId, rawStats]) => {
    const id = cleanId(rawId);
    if (!id || !rawStats || typeof rawStats !== "object") return;
    result[id] = {
      injections: finiteCount(rawStats.injections),
      lastInjectedAt: isoOr(rawStats.lastInjectedAt, null),
      reads: finiteCount(rawStats.reads),
      lastReadAt: isoOr(rawStats.lastReadAt, null),
      searchHits: finiteCount(rawStats.searchHits),
      lastSearchAt: isoOr(rawStats.lastSearchAt, null),
      omissions: finiteCount(rawStats.omissions),
      lastOmittedAt: isoOr(rawStats.lastOmittedAt, null),
      workspaces: cleanWorkspaceCounts(rawStats.workspaces, INSIGHTS_LIMITS.perStandardWorkspaces)
    };
  });
  return result;
}

function cleanWorkspaces(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const entries = Object.entries(source)
    .map(([path, rawStats]) => {
      const cwd = cleanCwd(path);
      const stats = rawStats && typeof rawStats === "object" ? rawStats : {};
      return [cwd, {
        renders: finiteCount(stats.renders),
        lastAt: isoOr(stats.lastAt, null),
        chars: finiteCount(stats.chars)
      }];
    })
    .filter(([, stats]) => stats.renders > 0)
    .sort((a, b) => String(b[1].lastAt || "").localeCompare(String(a[1].lastAt || "")) || b[1].renders - a[1].renders)
    .slice(0, INSIGHTS_LIMITS.maxWorkspaces);
  return Object.fromEntries(entries);
}

function cleanDaily(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const entries = Object.entries(source)
    .filter(([day]) => /^\d{4}-\d{2}-\d{2}$/.test(day))
    .map(([day, rawStats]) => {
      const stats = rawStats && typeof rawStats === "object" ? rawStats : {};
      return [day, {
        promptRenders: finiteCount(stats.promptRenders),
        toolCalls: finiteCount(stats.toolCalls)
      }];
    })
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-INSIGHTS_LIMITS.maxDaily);
  return Object.fromEntries(entries);
}

function cleanRecent(raw) {
  if (!Array.isArray(raw)) return [];
  const result = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || !RECENT_KINDS.has(item.kind)) continue;
    const at = isoOr(item.at, null);
    if (!at) continue;
    const entry = { at, kind: item.kind };
    const ids = Array.isArray(item.ids) ? item.ids.map(cleanId).filter(Boolean).slice(0, 32) : [];
    if (ids.length) entry.ids = [...new Set(ids)];
    if (typeof item.cwd === "string") entry.cwd = cleanCwd(item.cwd);
    if (item.kind === "injection") {
      entry.chars = finiteCount(item.chars);
      entry.truncated = item.truncated === true;
      entry.omitted = finiteCount(item.omitted);
    } else if (item.kind === "tool_search") {
      entry.hits = finiteCount(item.hits);
      entry.miss = item.miss === true;
    } else if (item.kind === "tool_list") {
      entry.count = finiteCount(item.count);
    }
    result.push(entry);
    if (result.length >= INSIGHTS_LIMITS.maxRecent) break;
  }
  return result;
}

/** Defensive normalization for data read from disk or an older build. */
export function normalizeInsights(raw, { now = nowIso() } = {}) {
  const empty = createEmptyInsights(now);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return empty;
  if (raw.version !== undefined && raw.version !== INSIGHTS_VERSION) return empty;
  return {
    version: INSIGHTS_VERSION,
    since: isoOr(raw.since, empty.since),
    updatedAt: isoOr(raw.updatedAt, empty.since),
    totals: emptyTotals(raw.totals),
    standards: cleanStandards(raw.standards),
    workspaces: cleanWorkspaces(raw.workspaces),
    daily: cleanDaily(raw.daily),
    recent: cleanRecent(raw.recent)
  };
}

function cloneInsights(insights) {
  return normalizeInsights(insights, { now: insights?.updatedAt ?? nowIso() });
}

function bumpDaily(daily, at, field) {
  const day = dayKey(at);
  const next = { ...daily };
  const current = next[day] && typeof next[day] === "object" ? next[day] : { promptRenders: 0, toolCalls: 0 };
  next[day] = { promptRenders: finiteCount(current.promptRenders), toolCalls: finiteCount(current.toolCalls) };
  next[day][field] = finiteCount(next[day][field]) + 1;
  const keys = Object.keys(next).sort();
  if (keys.length > INSIGHTS_LIMITS.maxDaily) {
    for (const key of keys.slice(0, keys.length - INSIGHTS_LIMITS.maxDaily)) delete next[key];
  }
  return next;
}

function pushRecent(insights, entry) {
  const next = [entry, ...insights.recent].slice(0, INSIGHTS_LIMITS.maxRecent);
  return next;
}

function trimWorkspaces(workspaces) {
  const entries = Object.entries(workspaces).sort(
    (a, b) => String(b[1].lastAt || "").localeCompare(String(a[1].lastAt || "")) || b[1].renders - a[1].renders
  );
  return Object.fromEntries(entries.slice(0, INSIGHTS_LIMITS.maxWorkspaces));
}

function standardStats(insights, id) {
  return insights.standards[id] ?? {
    injections: 0,
    lastInjectedAt: null,
    reads: 0,
    lastReadAt: null,
    searchHits: 0,
    lastSearchAt: null,
    omissions: 0,
    lastOmittedAt: null,
    workspaces: {}
  };
}

function updateStandard(insights, id, mutate) {
  const stats = standardStats(insights, id);
  const next = { ...stats, ...mutate(stats) };
  next.workspaces = cleanWorkspaceCounts(next.workspaces, INSIGHTS_LIMITS.perStandardWorkspaces);
  insights.standards[id] = next;
}

/**
 * Record one real system-prompt render. `includedIds` are the standards whose
 * rules actually made it into the text; `omittedIds` were dropped by budgets.
 * Callers must invoke this only from the real prompt callback / tool handlers.
 */
export function recordInjection(insights, { at = nowIso(), cwd = "", includedIds = [], omittedIds = [], chars = 0, truncated = false } = {}) {
  const base = cloneInsights(insights);
  const stamp = isoOr(at, base.updatedAt);
  const workspace = cleanCwd(cwd);
  const included = [...new Set((Array.isArray(includedIds) ? includedIds : []).map(cleanId).filter(Boolean))];
  const rawOmitted = [...new Set((Array.isArray(omittedIds) ? omittedIds : []).map(cleanId).filter(Boolean))];
  // A standard that still fit into the prompt is not also an omission.
  const omitted = rawOmitted.filter((id) => !included.includes(id));
  const next = { ...base, updatedAt: stamp };

  next.totals = {
    ...base.totals,
    promptRenders: base.totals.promptRenders + 1,
    promptChars: base.totals.promptChars + finiteCount(chars),
    omitted: base.totals.omitted + omitted.length,
    truncatedRenders: base.totals.truncatedRenders + (truncated === true ? 1 : 0)
  };

  next.standards = { ...base.standards };
  for (const id of included) {
    updateStandard(next, id, (stats) => ({
      injections: stats.injections + 1,
      lastInjectedAt: stamp,
      workspaces: { ...stats.workspaces, [workspace]: finiteCount(stats.workspaces[workspace]) + 1 }
    }));
  }
  for (const id of omitted) {
    updateStandard(next, id, (stats) => ({
      omissions: stats.omissions + 1,
      lastOmittedAt: stamp
    }));
  }

  const currentWorkspace = base.workspaces[workspace] ?? { renders: 0, lastAt: null, chars: 0 };
  next.workspaces = trimWorkspaces({
    ...base.workspaces,
    [workspace]: {
      renders: finiteCount(currentWorkspace.renders) + 1,
      lastAt: stamp,
      chars: finiteCount(currentWorkspace.chars) + finiteCount(chars)
    }
  });
  next.daily = bumpDaily(base.daily, stamp, "promptRenders");
  next.recent = pushRecent(base, {
    at: stamp,
    kind: "injection",
    ...(included.length ? { ids: included } : {}),
    cwd: workspace,
    chars: finiteCount(chars),
    truncated: truncated === true,
    omitted: omitted.length
  });
  return next;
}

/**
 * Record one tool call. `tool` is "list" | "get" | "search"; other tools are
 * ignored. We deliberately do not accept or persist the search query text.
 */
export function recordToolCall(insights, { at = nowIso(), tool = "", ids = [], cwd = "", count = 0 } = {}) {
  const base = cloneInsights(insights);
  if (!INSIGHT_TOOL_KINDS.includes(tool)) return base;
  const stamp = isoOr(at, base.updatedAt);
  const workspace = cleanCwd(cwd);
  const cleanIds = [...new Set((Array.isArray(ids) ? ids : []).map(cleanId).filter(Boolean))];
  const next = { ...base, updatedAt: stamp };
  const tools = { ...base.totals, toolCalls: base.totals.toolCalls + 1 };

  if (tool === "get") {
    tools.toolGets = base.totals.toolGets + 1;
    next.standards = { ...base.standards };
    for (const id of cleanIds.slice(0, 1)) {
      updateStandard(next, id, (stats) => ({ reads: stats.reads + 1, lastReadAt: stamp }));
    }
    next.totals = tools;
    next.daily = bumpDaily(base.daily, stamp, "toolCalls");
    next.recent = pushRecent(base, {
      at: stamp,
      kind: "tool_get",
      ...(cleanIds.length ? { ids: cleanIds.slice(0, 1) } : {}),
      ...(cwd ? { cwd: workspace } : {})
    });
    return next;
  }

  if (tool === "search") {
    tools.toolSearches = base.totals.toolSearches + 1;
    const miss = cleanIds.length === 0;
    if (miss) tools.searchMisses = base.totals.searchMisses + 1;
    next.standards = { ...base.standards };
    for (const id of cleanIds) {
      updateStandard(next, id, (stats) => ({ searchHits: stats.searchHits + 1, lastSearchAt: stamp }));
    }
    next.totals = tools;
    next.daily = bumpDaily(base.daily, stamp, "toolCalls");
    next.recent = pushRecent(base, {
      at: stamp,
      kind: "tool_search",
      ...(cleanIds.length ? { ids: cleanIds } : {}),
      hits: cleanIds.length,
      miss,
      ...(cwd ? { cwd: workspace } : {})
    });
    return next;
  }

  // list
  tools.toolLists = base.totals.toolLists + 1;
  next.totals = tools;
  next.daily = bumpDaily(base.daily, stamp, "toolCalls");
  next.recent = pushRecent(base, {
    at: stamp,
    kind: "tool_list",
    ...(cleanIds.length ? { ids: cleanIds.slice(0, 32) } : {}),
    count: finiteCount(count || cleanIds.length),
    ...(cwd ? { cwd: workspace } : {})
  });
  return next;
}

// ---------------------------------------------------------------------------
// Rule quality analysis: duplicate, polarity conflicts, coverage gaps
// ---------------------------------------------------------------------------

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "are", "must", "should", "shall",
  "always", "never", "not", "before", "after", "when", "you", "your", "it", "to", "of", "in", "on",
  "a", "an", "or", "is", "be", "do", "does", "every", "all", "any", "as", "at", "by", "have", "has"
]);

const POLARITY_WORDS = [
  "必须", "务必", "应当", "应该", "需要", "总是", "始终", "一律", "严禁", "禁止", "不得", "不要",
  "不可", "切勿", "避免", "绝不", "无需", "不必", "不能", "不准", "must not", "must", "should",
  "never", "always", "do not", "don't", "avoid", "forbid", "forbidden", "required", "require",
  "prohibited", "prohibit", "shall not", "shall", "no"
];

function lowerRule(rule) {
  return String(rule ?? "")
    .toLowerCase()
    .replace(/[`*_>#~]/g, " ")
    .replace(/https?:\/\/\S+/g, " ");
}

function cjkBigrams(segment) {
  const chars = Array.from(segment).filter((ch) => /[\u3400-\u9fff]/.test(ch));
  const grams = [];
  for (let index = 0; index < chars.length - 1; index += 1) grams.push(chars[index] + chars[index + 1]);
  if (chars.length === 1) grams.push(chars[0]);
  return grams;
}

export function ruleTokens(rule) {
  const tokens = new Set();
  const text = lowerRule(rule);
  const latin = text.match(/[a-z0-9][a-z0-9+#._-]*/g) ?? [];
  for (const word of latin) {
    const clean = word.replace(/[._-]+$/g, "");
    if (clean.length >= 2 && !STOP_WORDS.has(clean)) tokens.add(clean);
  }
  for (const segment of text.split(/[\s,.;:!?，。；：！？、（）()【】\[\]{}"'“”‘’/\\|]+/)) {
    if (/[\u3400-\u9fff]/.test(segment)) for (const gram of cjkBigrams(segment)) tokens.add(gram);
  }
  return tokens;
}

function jaccard(left, right) {
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const token of left) if (right.has(token)) intersection += 1;
  const union = left.size + right.size - intersection;
  return union ? intersection / union : 0;
}

function compactRule(rule) {
  return lowerRule(rule).replace(/[\s,.;:!?，。；：！？、（）()【】\[\]{}"'“”‘’/\\|]+/g, "");
}

const NEGATIVE_CUES = /(?:不得|不要|不可|不能|不准|不应|不必|无需|切勿|避免|禁止|严禁|绝不)|\b(?:do not|don't|must not|shall not|should not|never|avoid|forbid|forbidden|prohibited|no)\b/;
const POSITIVE_CUES = /(?:必须|务必|应当|应该|需要|总是|始终|一律|必需)|\b(?:must|should|shall|always|required|require|ensure)\b/;
const NEGATIVE_STRIP = /(?:不得|不要|不可|不能|不准|不应|不必|无需|切勿|避免|禁止|严禁|绝不)|\b(?:do not|don't|must not|shall not|should not|never|avoid|forbid|forbidden|prohibited|no)\b/g;

function polarity(rule) {
  const text = lowerRule(rule);
  const negative = NEGATIVE_CUES.test(text);
  // Remove negation phrases before looking for a positive requirement, so
  // "must not" is negative and a rule that mixes both cues is treated as
  // mixed rather than as a clean polarity.
  const positive = POSITIVE_CUES.test(text.replace(NEGATIVE_STRIP, " "));
  if (negative && positive) return { positive: false, negative: false };
  return { positive: positive && !negative, negative: negative && !positive };
}

function conflictTokens(rule) {
  let text = lowerRule(rule);
  const sorted = [...POLARITY_WORDS].sort((a, b) => b.length - a.length);
  for (const word of sorted) text = text.split(word).join(" ");
  return { tokens: ruleTokens(text), polarity: polarity(rule) };
}

function publicFindingPair(a, b, similarity) {
  return {
    a: { id: a.id, title: a.title },
    b: { id: b.id, title: b.title },
    similarity: Math.round(similarity * 100) / 100
  };
}

/**
 * Heuristic library audit. These are prompts to review, never automatic edits:
 * wording duplicates and possible polarity conflicts need a human decision.
 */
export function analyzeRuleQuality(standards) {
  const list = (Array.isArray(standards) ? standards : []).filter((item) => item && item.id);
  const duplicates = [];
  const conflicts = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const a = list[i];
      const b = list[j];
      if (a.id === b.id) continue;
      const compactA = compactRule(a.rule);
      const compactB = compactRule(b.rule);
      const tokenA = ruleTokens(a.rule);
      const tokenB = ruleTokens(b.rule);
      const similarity = compactA && compactA === compactB ? 1 : jaccard(tokenA, tokenB);
      // Check polarity first: "must update the changelog" vs "never update the
      // changelog" are near-identical wording but a conflict, not a duplicate.
      const left = conflictTokens(a.rule);
      const right = conflictTokens(b.rule);
      const opposite =
        left.polarity.positive !== left.polarity.negative &&
        right.polarity.positive !== right.polarity.negative &&
        left.polarity.positive !== right.polarity.positive;
      if (opposite) {
        const sameTopic = jaccard(left.tokens, right.tokens);
        if (sameTopic >= 0.5 && left.tokens.size >= 2 && right.tokens.size >= 2) {
          conflicts.push({
            ...publicFindingPair(a, b, sameTopic),
            reason: "两条规则极性相反且用词高度重合，可能互相冲突，请人工确认"
          });
          continue;
        }
      }
      if (similarity >= 0.62 && (tokenA.size >= 3 || similarity === 1)) {
        duplicates.push({
          ...publicFindingPair(a, b, similarity),
          reason: similarity === 1 ? "规则文本几乎完全相同" : "规则用词与主题高度重合，可能重复"
        });
      }
    }
  }
  return { duplicates, conflicts };
}

function coverageStatus(stats, standard) {
  if (!standard.enabled) return "disabled";
  if (stats.injections > 0) return "active";
  if (stats.reads > 0) return "read";
  if (stats.omissions > 0) return "budget";
  if (stats.searchHits > 0) return "searched";
  return "silent";
}

function emptyStats() {
  return { injections: 0, reads: 0, searchHits: 0, omissions: 0, lastInjectedAt: null, lastReadAt: null, lastSearchAt: null, lastOmittedAt: null, workspaces: {} };
}

function humanNumber(value) {
  const number = finiteCount(value);
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (number >= 10_000) return `${(number / 1000).toFixed(1)}k`;
  return String(number);
}

/**
 * Turn the raw ledger into everything the Team Insights view renders.
 * `standards` is the effective standard list from the host (enabled/effectiveActivation).
 */
export function analyzeInsights(insights, { standards = [], now = nowIso() } = {}) {
  const base = normalizeInsights(insights, { now });
  const effective = (Array.isArray(standards) ? standards : []).filter((item) => item && item.id);
  const since = base.since;
  const totals = { ...base.totals };
  const hasActivity = totals.promptRenders + totals.toolCalls > 0;

  const rows = effective
    .map((standard, index) => {
      const stats = base.standards[standard.id] ?? emptyStats();
      const status = coverageStatus(stats, standard);
      const meta = INSIGHT_STATUSES[status];
      const workspaces = Object.entries(stats.workspaces ?? {})
        .map(([cwd, count]) => ({ cwd, label: workspaceLabel(cwd), count: finiteCount(count) }))
        .sort((a, b) => b.count - a.count || a.cwd.localeCompare(b.cwd));
      return {
        id: standard.id,
        title: standard.title || standard.id,
        priority: standard.priority || "recommended",
        activation: standard.effectiveActivation || standard.activation || "manual",
        enabled: standard.enabled !== false,
        order: Number.isFinite(standard.order) ? standard.order : index,
        status,
        statusLabel: meta.label,
        statusTone: meta.tone,
        statusDescription: meta.description,
        injections: stats.injections,
        reads: stats.reads,
        searchHits: stats.searchHits,
        omissions: stats.omissions,
        lastInjectedAt: stats.lastInjectedAt,
        lastReadAt: stats.lastReadAt,
        lastSearchAt: stats.lastSearchAt,
        lastOmittedAt: stats.lastOmittedAt,
        workspaces
      };
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  const coverage = {
    total: rows.length,
    active: rows.filter((row) => row.status === "active").length,
    read: rows.filter((row) => row.status === "read").length,
    searched: rows.filter((row) => row.status === "searched").length,
    budget: rows.filter((row) => row.status === "budget").length,
    disabled: rows.filter((row) => row.status === "disabled").length,
    silent: rows.filter((row) => row.status === "silent").length,
    injectedStandards: rows.filter((row) => row.injections > 0).length,
    readStandards: rows.filter((row) => row.reads > 0).length
  };

  const workspaces = Object.entries(base.workspaces)
    .map(([cwd, stats]) => ({
      cwd,
      label: workspaceLabel(cwd),
      renders: finiteCount(stats.renders),
      chars: finiteCount(stats.chars),
      lastAt: stats.lastAt
    }))
    .sort((a, b) => b.renders - a.renders || String(b.lastAt || "").localeCompare(String(a.lastAt || "")))
    .slice(0, INSIGHTS_LIMITS.maxWorkspaces);

  // Fourteen-day series: always show a continuous window ending today (UTC).
  const today = new Date(isoOr(now, new Date().toISOString()));
  const daily = [];
  for (let offset = INSIGHTS_LIMITS.maxDaily - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
    const key = date.toISOString().slice(0, 10);
    const stats = base.daily[key] ?? { promptRenders: 0, toolCalls: 0 };
    daily.push({ date: key, label: key.slice(5), promptRenders: finiteCount(stats.promptRenders), toolCalls: finiteCount(stats.toolCalls) });
  }

  const { duplicates, conflicts } = analyzeRuleQuality(effective);
  const gaps = [];
  const suggestions = [];
  const anyStandards = rows.length > 0;
  const byId = new Map(rows.map((row) => [row.id, row]));

  if (!anyStandards) {
    gaps.push({ kind: "no-standards", tone: "warn", title: "还没有可分析的标准", detail: "同步团队仓库后，这里会显示覆盖与质量分析。" });
  }

  for (const standard of effective) {
    const row = byId.get(standard.id);
    if (!row) continue;
    if (!String(standard.owner ?? "").trim()) {
      gaps.push({ kind: "missing-owner", tone: "warn", title: `「${standard.title || standard.id}」缺少负责人`, detail: "在标准正文中补上 owner，出现分歧时才能找到决策人。", standardId: standard.id });
    }
    if (!Array.isArray(standard.checks) || !standard.checks.length) {
      gaps.push({ kind: "missing-checks", tone: "warn", title: `「${standard.title || standard.id}」缺少验收清单`, detail: "补充 checks，让 Agent 和评审者都能逐项核对。", standardId: standard.id });
    }
    if (standard.effectiveActivation === "matching" && !(standard.match?.workspaces ?? []).length) {
      gaps.push({ kind: "matching-without-workspace", tone: "warn", title: `「${standard.title || standard.id}」声明的场景层没有匹配规则`, detail: "在 match.workspaces 中补充工作区规则，否则它不会被任何项目触发。", standardId: standard.id });
    }
  }

  for (const pair of duplicates) {
    gaps.push({
      kind: "duplicate",
      tone: "warn",
      title: `可能重复：${pair.a.title} × ${pair.b.title}`,
      detail: `${pair.reason}（相似度 ${Math.round(pair.similarity * 100)}%）。建议合并为一条权威规范，或明确两条的适用边界。`,
      standardIds: [pair.a.id, pair.b.id]
    });
  }
  for (const pair of conflicts) {
    gaps.push({
      kind: "conflict",
      tone: "error",
      title: `可能冲突：${pair.a.title} × ${pair.b.title}`,
      detail: `${pair.reason}（主题重合度 ${Math.round(pair.similarity * 100)}%）。请核对一条是否要求「做」、另一条要求「不做」同一件事，并统一表述或限定条件。`,
      standardIds: [pair.a.id, pair.b.id]
    });
  }
  if (totals.searchMisses > 0) {
    gaps.push({
      kind: "search-miss",
      tone: "warn",
      title: `有 ${totals.searchMisses} 次规范检索没有命中`,
      detail: "说明团队可能还缺少某个主题的书面标准。检索原文不会被记录，建议向团队收集最近查过但没找到的主题。",
    });
  }
  const budgetRows = rows.filter((row) => row.status === "budget");
  if (budgetRows.length) {
    gaps.push({
      kind: "budget",
      tone: "warn",
      title: `${budgetRows.length} 条已启用规范被预算挤出`,
      detail: `包括 ${budgetRows.slice(0, 4).map((row) => `「${row.title}」`).join("、")}${budgetRows.length > 4 ? " 等" : ""}。可在注入实验室调高预算，或把低频规范改为按需。`,
    });
  }
  if (hasActivity) {
    const silentManual = rows.filter((row) => row.status === "silent" && row.activation === "manual");
    if (silentManual.length) {
      gaps.push({
        kind: "manual-never-read",
        tone: "info",
        title: `${silentManual.length} 条按需规范尚未被读取过`,
        detail: `如 ${silentManual.slice(0, 4).map((row) => `「${row.title}」`).join("、")}。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。`,
      });
    }
  }

  if (!hasActivity) {
    suggestions.push({
      id: "start-observing",
      tone: "info",
      title: "尚无观测数据",
      detail: "发起一次真实会话或让 Agent 调用 onboard_list / onboard_get / onboard_search，这里就会开始积累覆盖与趋势。预览或测试渲染不会计入。",
      action: { view: "injection", label: "查看注入实验室" }
    });
  }
  if (duplicates.length) {
    suggestions.push({
      id: "merge-duplicates",
      tone: "warn",
      title: `合并或区分 ${duplicates.length} 组可能重复的标准`,
      detail: "重复规则会同时占用预算，并让 Agent 在两套近似表述之间做无意义的权衡。",
      action: { view: "standards", label: "打开规范库" }
    });
  }
  if (conflicts.length) {
    suggestions.push({
      id: "resolve-conflicts",
      tone: "error",
      title: `人工核对 ${conflicts.length} 组可能冲突的标准`,
      detail: "先确认两条规则是否真的约束同一动作；若冲突，在团队仓库中修订其中一条，再通过审阅室合并。",
      action: { view: "standards", label: "核对规范原文" }
    });
  }
  if (budgetRows.length) {
    suggestions.push({
      id: "tune-budget",
      tone: "warn",
      title: "把预算留给最关键的规则",
      detail: "常驻规范被挤出意味着模板开头的约束没有到达 Agent。可重新排序 / 调整激活层 / 调高预算，或在场景配方中按任务裁剪。",
      action: { view: "injection", label: "调整注入预算" }
    });
  }
  if (totals.searchMisses > 0) {
    suggestions.push({
      id: "fill-search-gap",
      tone: "warn",
      title: "补充检索未命中的主题",
      detail: "团队可能缺少某些主题的规范。跟提问者确认关键词后，在创作工坊起草一条新标准。",
      action: { view: "authoring", label: "去创作工坊" }
    });
  }
  if (hasActivity && !budgetRows.length && !duplicates.length && !conflicts.length && !totals.searchMisses) {
    suggestions.push({
      id: "healthy",
      tone: "good",
      title: "规范库目前没有明显的覆盖缺口",
      detail: "继续保持：当出现新的重复、冲突或检索未命中时，这里会主动提示。",
      action: { view: "doctor", label: "运行完整体检" }
    });
  }

  const recent = base.recent.slice(0, INSIGHTS_LIMITS.maxRecent).map((entry) => ({
    ...entry,
    kindLabel: RECENT_KIND_LABELS[entry.kind] ?? entry.kind,
    workspace: typeof entry.cwd === "string" ? workspaceLabel(entry.cwd) : null
  }));

  return {
    generatedAt: isoOr(now, new Date().toISOString()),
    since,
    updatedAt: base.updatedAt,
    hasActivity,
    totals: {
      ...totals,
      avgPromptChars: totals.promptRenders ? Math.round(totals.promptChars / totals.promptRenders) : 0
    },
    coverage,
    standards: rows,
    workspaces,
    daily,
    gaps,
    duplicates,
    conflicts,
    suggestions,
    recent,
    limits: { ...INSIGHTS_LIMITS },
    privacy: {
      storesPromptText: false,
      storesSearchQueries: false,
      storesSessionContent: false,
      localOnly: true,
      note: "只记录计数、规范 id、工作区路径与时间；不记录提示词正文、检索原文或会话内容，全部保存在本机。"
    }
  };
}

function formatWhen(value) {
  if (!value) return "—";
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "—";
  return new Date(time).toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

// The export leaves the product as Markdown that people paste into issues,
// weekly reports and review tools. Everything that can originate in a synced
// repository or a local path (titles, ids, workspace labels, gap/suggestion
// text, recent-event labels) is treated as untrusted text:
//   - HTML metacharacters are entity-encoded, so no raw tag/event attribute
//     can come from the ledger;
//   - Markdown formatting characters are backslash-escaped, so brackets never
//     form a link (no javascript: links from titles) and emphasis/headings stay
//     literal;
//   - table cells flatten newlines and escape pipes so columns stay aligned.
export function escapeMd(value) {
  return String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/([\\`*_\[\]|~])/g, "\\$1");
}

// Inline code for ids and workspace paths. A backtick run longer than any run
// in the value closes the span safely; values that begin or end with a
// backtick/space get CommonMark's padding so the content survives rendering.
// `<`, `>`, `&` are entity-encoded even inside the span so no ledger text can
// look like raw HTML to a scanner or be reinterpreted if the fence is copied.
function markdownCode(value, { table = false } = {}) {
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

function markdownCell(value) {
  return escapeMd(value);
}

/** User-initiated Markdown export. Deterministic for a given analysis object. */
export function renderInsightsMarkdown(analysis) {
  const data = analysis || {};
  const totals = data.totals || emptyTotals({});
  const coverage = data.coverage || {};
  const rows = Array.isArray(data.standards) ? data.standards : [];
  const gaps = Array.isArray(data.gaps) ? data.gaps : [];
  const suggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
  const workspaces = Array.isArray(data.workspaces) ? data.workspaces : [];
  const recent = Array.isArray(data.recent) ? data.recent : [];
  const lines = [];
  lines.push("# 团队洞察 · Onboard Sync");
  lines.push("");
  lines.push(`> 本机统计自 ${formatWhen(data.since)} 起，生成于 ${formatWhen(data.generatedAt)}。只记录计数、规范 id、工作区路径与时间；不记录提示词正文、检索原文或会话内容。`);
  lines.push("");
  lines.push("## 总览");
  lines.push("");
  lines.push(`- 上下文注入：**${humanNumber(totals.promptRenders)}** 次（累计 ${humanNumber(totals.promptChars)} 字符，平均每次 ${humanNumber(totals.avgPromptChars)} 字符）`);
  lines.push(`- 工具调用：**${humanNumber(totals.toolCalls)}** 次（get ${humanNumber(totals.toolGets)} / search ${humanNumber(totals.toolSearches)} / list ${humanNumber(totals.toolLists)}），检索未命中 ${humanNumber(totals.searchMisses)} 次`);
  lines.push(`- 预算挤出：${humanNumber(totals.omitted)} 条次；发生截断的注入：${humanNumber(totals.truncatedRenders)} 次`);
  lines.push(`- 覆盖（按主渠道互斥归类）：共 ${coverage.total ?? 0} 条；已注入 ${coverage.active ?? 0}、仅读取 ${coverage.read ?? 0}、仅检索 ${coverage.searched ?? 0}、预算外 ${coverage.budget ?? 0}、已停用 ${coverage.disabled ?? 0}、尚未用到 ${coverage.silent ?? 0}`);
  lines.push("");
  lines.push("## 标准覆盖");
  lines.push("");
  if (!rows.length) {
    lines.push("（尚未同步任何标准。）");
  } else {
    lines.push("| 标准 | 激活 | 状态 | 注入 | 读取 | 检索命中 | 预算挤出 | 最近注入 |");
    lines.push("|---|---|---|---:|---:|---:|---:|---|");
    for (const row of rows) {
      lines.push(`| ${markdownCell(row.title)} (${markdownCode(row.id, { table: true })}) | ${markdownCell(row.activation)} | ${markdownCell(row.statusLabel)} | ${row.injections} | ${row.reads} | ${row.searchHits} | ${row.omissions} | ${formatWhen(row.lastInjectedAt)} |`);
    }
  }
  lines.push("");
  lines.push("## 工作区");
  lines.push("");
  if (!workspaces.length) {
    lines.push("（尚无带工作区的注入记录。）");
  } else {
    lines.push("| 工作区 | 注入次数 | 累计字符 | 最近注入 |");
    lines.push("|---|---:|---:|---|");
    for (const workspace of workspaces) {
      lines.push(`| ${markdownCode(workspace.label, { table: true })} | ${workspace.renders} | ${workspace.chars} | ${formatWhen(workspace.lastAt)} |`);
    }
  }
  lines.push("");
  lines.push("## 质量与缺口");
  lines.push("");
  if (!gaps.length) {
    lines.push("未发现明显的重复、冲突或覆盖缺口。");
  } else {
    for (const gap of gaps) {
      lines.push(`- **${markdownCell(gap.title)}**：${markdownCell(gap.detail)}`);
    }
  }
  lines.push("");
  lines.push("## 建议");
  lines.push("");
  if (!suggestions.length) {
    lines.push("（暂无建议。）");
  } else {
    for (const suggestion of suggestions) lines.push(`- **${markdownCell(suggestion.title)}**：${markdownCell(suggestion.detail)}`);
  }
  lines.push("");
  lines.push("## 最近活动");
  lines.push("");
  if (!recent.length) {
    lines.push("（尚无观测记录。）");
  } else {
    for (const entry of recent.slice(0, 20)) {
      const idsText = markdownCell((entry.ids || []).join("、"));
      const detail = entry.kind === "injection"
        ? `${entry.chars} 字符${entry.omitted ? `，挤出 ${entry.omitted} 条` : ""}${entry.truncated ? "，有截断" : ""}`
        : entry.kind === "tool_search"
          ? `${entry.hits} 条命中${entry.miss ? "（未命中）" : ""}`
          : entry.kind === "tool_list"
            ? `${entry.count} 条`
            : idsText;
      lines.push(`- ${formatWhen(entry.at)} · ${escapeMd(entry.kindLabel)}${entry.workspace ? ` · ${markdownCode(entry.workspace)}` : ""}${detail ? ` · ${detail}` : ""}`);
    }
  }
  lines.push("");
  lines.push("---");
  lines.push("由 Onboard Sync · Team Insights 在本机生成；以上为本地观测与启发式检查，不替代人工判断。");
  lines.push("");
  return lines.join("\n");
}
