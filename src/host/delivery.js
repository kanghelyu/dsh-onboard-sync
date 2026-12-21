/**
 * v10 — Guided setup + delivery health report.
 *
 * Pure module: takes the same status object the client already receives and
 * produces a deterministic, local-only report. It never fetches, never writes,
 * and never includes prompt/standard bodies, search queries or credentials.
 */
import { nowIso } from "./core.js";
import { escapeMd as escapeInsightMd } from "./insights.js";

// Reuse the v9 Markdown escaper (HTML entities + emphasis/backtick/bracket
// backslashes) and also neutralize parentheses so untrusted text can never
// even look like `](javascript:…)` to a downstream viewer or scanner.
function escapeMd(value) {
  return escapeInsightMd(value).replace(/[()]/g, "\\$&");
}

export const RELEASE_REPORT_VERSION = 1;

const VERDICT_META = {
  ready: { label: "可以交付", tone: "ok" },
  attention: { label: "先看提醒", tone: "warn" },
  blocked: { label: "需要处理", tone: "error" }
};

const BOUNDARIES = [
  "本报告由本机数据即时生成，不上传任何服务器；只有你主动复制或导出时才会离开本机。",
  "报告不包含标准正文、提示词正文、检索关键词、会话内容、GitHub token 或数据库连接串。",
  "体检对 GitHub 只读；恢复快照与导入只影响本机工作副本，不会改动团队仓库。",
  "洞察只保留计数、规范 id、工作区路径与时间；场景配方只影响自动注入，onboard_list / onboard_get / onboard_search 仍可检索全库标准。"
];

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function arr(value) {
  return Array.isArray(value) ? value : [];
}

function text(value) {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function clip(value, max = 200) {
  return text(value).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function nonneg(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

// Errors can be strings or structured objects coming from the host/GitHub
// client. Never let an object fall through String() as "[object Object]".
function errorText(value, fallback = "未知错误") {
  if (isObject(value)) {
    for (const key of ["message", "hint", "error", "code"]) {
      const part = value[key];
      if (typeof part === "string" && part.trim()) return clip(part, 160) || fallback;
    }
    return fallback;
  }
  return clip(value, 160) || fallback;
}

function cleanReason(value) {
  return clip(value, 200).replace(/[。；;，,\s]+$/u, "");
}

function uniqueReasons(list) {
  return [...new Set(list.map(cleanReason).filter(Boolean))];
}

function syncInfo(st) {
  const source = clip(st?.source, 16) || "none";
  const revision = text(st?.revision) || null;
  const connected = source === "github" && Boolean(revision);
  const error = st?.error ? errorText(st.error, "未知错误") : null;
  return { source, revision, connected, error, ok: connected && !error };
}

function isoOf(now) {
  const date = now instanceof Date ? now : new Date(now);
  return Number.isFinite(date.getTime()) ? date.toISOString() : nowIso();
}

function shortRevision(value) {
  const rev = clip(value, 64);
  return rev ? rev.slice(0, 10) : "—";
}

function whenLabel(value) {
  const ms = Date.parse(text(value));
  if (!Number.isFinite(ms)) return "—";
  return `${new Date(ms).toISOString().replace("T", " ").slice(0, 16)} UTC`;
}

function repoShort(repository) {
  const owner = clip(repository?.owner, 60);
  const repo = clip(repository?.repo, 80);
  if (!owner || !repo) return "未配置仓库";
  return `${owner}/${repo}`;
}

function repoLabel(repository) {
  const ref = clip(repository?.ref, 80);
  const short = repoShort(repository);
  if (short === "未配置仓库") return short;
  return ref && ref !== "auto" ? `${short}@${ref}` : short;
}

function normalizeRecipeSummary(recipeSummary, statusRecipe) {
  const source = isObject(recipeSummary)
    ? isObject(recipeSummary.summary)
      ? recipeSummary.summary
      : recipeSummary
    : isObject(statusRecipe?.summary)
      ? statusRecipe.summary
      : isObject(statusRecipe)
        ? statusRecipe
        : {};
  const effective = isObject(source.effectiveCounts)
    ? source.effectiveCounts
    : isObject(recipeSummary?.effectiveCounts)
      ? recipeSummary.effectiveCounts
      : isObject(statusRecipe?.effectiveCounts)
        ? statusRecipe.effectiveCounts
        : null;
  const effectiveInjectable =
    effective && effective.injectable !== undefined && effective.injectable !== null
      ? nonneg(effective.injectable)
      : null;
  const injectableCount =
    effectiveInjectable !== null
      ? effectiveInjectable
      : source.injectableCount !== undefined && source.injectableCount !== null
        ? nonneg(source.injectableCount)
        : nonneg(source.validCount);
  const summary = {
    total: nonneg(source.total),
    activeRecipeId: clip(source.activeRecipeId, 64) || null,
    activeName: clip(source.activeName, 80) || null,
    applied: Boolean(source.applied),
    selectedCount: nonneg(source.selectedCount),
    validCount: nonneg(source.validCount),
    injectableCount,
    missingCount: nonneg(source.missingCount),
    alwaysCount: nonneg(source.alwaysCount),
    matchingCount: nonneg(source.matchingCount),
    maxChars: nonneg(source.maxChars) || null,
    contextualMaxChars: nonneg(source.contextualMaxChars) || null,
    warning: clip(source.warning, 200) || null
  };
  // The overview's explicit layer counts only cover overrides. When the host
  // supplies the overlay's effective counts (inherited defaults included), use
  // those so a report never shows "0 always / 0 matching" for an active recipe.
  if (summary.applied && effective) {
    summary.alwaysCount = nonneg(effective.always);
    summary.matchingCount = nonneg(effective.matching);
    summary.selectedCount = nonneg(effective.enabled);
    // Only prompt-capable, enabled rules are effective. Effective counts now
    // carry `injectable`; older fixtures without it fall back to the summary.
    if (effectiveInjectable !== null) {
      summary.validCount = effectiveInjectable;
      summary.injectableCount = effectiveInjectable;
    }
  }
  return summary;
}

/**
 * Ready for automatic injection: at least one really injectable selected rule
 * AND at least one rule on an automatic lane. A recipe made only of prompt-less
 * legacy rules (or only on-demand rules) must never make delivery look ready.
 */
function recipeHealthyForAuto(recipe) {
  return Boolean(
    recipe?.applied &&
      recipe.validCount > 0 &&
      recipe.injectableCount > 0 &&
      recipe.missingCount === 0 &&
      !recipe.warning &&
      recipe.alwaysCount + recipe.matchingCount > 0
  );
}

function summarizeDoctor(doctorReport, doctorMeta) {
  const report = isObject(doctorReport) ? doctorReport : null;
  const meta = isObject(doctorMeta) ? doctorMeta : {};
  const overall = clip(report?.overall ?? meta.overall, 16) || null;
  const checkedAt = report?.checkedAt ?? meta.lastCheckedAt ?? null;
  let summary = null;
  if (isObject(report?.summary)) {
    summary = {
      pass: nonneg(report.summary.pass),
      warn: nonneg(report.summary.warn),
      fail: nonneg(report.summary.fail),
      skip: nonneg(report.summary.skip)
    };
  }
  const sections = arr(report?.sections).map((section, index) => {
    const counts = { pass: 0, warn: 0, fail: 0, skip: 0 };
    for (const item of arr(section?.checks)) {
      if (item && Object.hasOwn(counts, item.status)) counts[item.status] += 1;
    }
    return {
      id: clip(section?.id ?? `section-${index + 1}`, 48),
      title: clip(section?.title ?? "检查分组", 60),
      counts,
      status: counts.fail > 0 ? "fail" : counts.warn > 0 ? "warn" : counts.pass > 0 ? "pass" : "skip"
    };
  });
  if (!summary && sections.length) {
    summary = sections.reduce(
      (total, section) => ({
        pass: total.pass + section.counts.pass,
        warn: total.warn + section.counts.warn,
        fail: total.fail + section.counts.fail,
        skip: total.skip + section.counts.skip
      }),
      { pass: 0, warn: 0, fail: 0, skip: 0 }
    );
  }
  const fallbackLabel = overall === "pass" ? "全部通过" : overall === "warn" ? "有需关注项" : overall === "fail" ? "有未通过项" : "尚未体检";
  return {
    checkedAt,
    overall,
    overallLabel: clip(report?.overallLabel ?? fallbackLabel, 24) || fallbackLabel,
    summary,
    sections
  };
}

function summarizeInsights(insights) {
  const source = isObject(insights) ? insights : null;
  const totals = isObject(source?.totals) ? source.totals : {};
  const promptRenders = nonneg(totals.promptRenders);
  const promptChars = nonneg(totals.promptChars);
  const toolCalls = nonneg(totals.toolCalls);
  const avgPromptChars =
    totals.avgPromptChars == null ? (promptRenders ? Math.round(promptChars / promptRenders) : 0) : nonneg(totals.avgPromptChars);
  const rawCoverage = isObject(source?.coverage) ? source.coverage : {};
  const coverage = {
    total: nonneg(rawCoverage.total),
    active: nonneg(rawCoverage.active),
    read: nonneg(rawCoverage.read),
    searched: nonneg(rawCoverage.searched),
    budget: nonneg(rawCoverage.budget),
    disabled: nonneg(rawCoverage.disabled),
    silent: nonneg(rawCoverage.silent),
    injectedStandards: nonneg(rawCoverage.injectedStandards),
    readStandards: nonneg(rawCoverage.readStandards)
  };
  const gaps = arr(source?.gaps)
    .filter(isObject)
    .map((gap) => ({
      kind: clip(gap.kind, 40),
      tone: ["warn", "error", "info"].includes(gap.tone) ? gap.tone : "warn",
      title: clip(gap.title, 140),
      detail: clip(gap.detail, 320)
    }))
    .slice(0, 12);
  const suggestions = arr(source?.suggestions)
    .filter(isObject)
    .map((item) => ({
      id: clip(item.id, 48),
      tone: ["warn", "error", "info"].includes(item.tone) ? item.tone : "info",
      title: clip(item.title, 140),
      detail: clip(item.detail, 320),
      action:
        isObject(item.action) && clip(item.action.view, 24)
          ? { view: clip(item.action.view, 24), label: clip(item.action.label, 40) }
          : null
    }))
    .slice(0, 10);
  return {
    hasActivity: Boolean(source?.hasActivity ?? promptRenders + toolCalls > 0),
    since: source?.since ?? null,
    totals: {
      promptRenders,
      promptChars,
      avgPromptChars,
      toolCalls,
      toolGets: nonneg(totals.toolGets),
      toolSearches: nonneg(totals.toolSearches),
      toolLists: nonneg(totals.toolLists),
      searchMisses: nonneg(totals.searchMisses),
      omitted: nonneg(totals.omitted),
      truncatedRenders: nonneg(totals.truncatedRenders)
    },
    coverage,
    duplicates: arr(source?.duplicates).length,
    conflicts: arr(source?.conflicts).length,
    gaps,
    suggestions,
    privacy: {
      storesPromptText: false,
      storesSearchQueries: false,
      storesSessionContent: false,
      localOnly: true
    }
  };
}

function buildChecklist({ source, st, repository, revision, injection, doctor, recipe, history, insights }) {
  const repo = repoLabel(repository);
  const sync = syncInfo(st);
  const sourceTone = sync.ok ? "ok" : sync.error ? "error" : source === "seed" ? "warn" : "error";
  const sourceDetail = sync.error
    ? `${repo}${revision ? ` · rev ${shortRevision(revision)}` : ""} · 上次同步失败：${sync.error}`
    : source === "github" && revision
      ? `${repo} · rev ${shortRevision(revision)}`
      : source === "seed"
        ? "当前为内置种子快照，尚未接入团队仓库"
        : "尚未配置或同步团队仓库";
  const injectionOk = Boolean(injection.enabled && injection.bound && !injection.promptError);
  const injectionTone = injectionOk ? "ok" : "error";
  const injectionDetail = injection.promptError
    ? `systemPrompt ${injection.bound ? "已挂载" : "尚未挂载"}${injection.enabled ? "" : "（注入开关已关闭）"}；最近一次注入报错：${injection.promptError}`
    : !injection.enabled
      ? "注入开关已关闭，标准不会进入会话上下文"
      : injection.bound
        ? "systemPrompt 已挂载，当前没有注入报错"
        : "尚未挂载 systemPrompt";
  const doctorTone = doctor.overall === "pass" ? "ok" : doctor.overall === "warn" ? "warn" : doctor.overall === "fail" ? "error" : "muted";
  const doctorDetail =
    doctor.overall === "pass"
      ? `最近体检通过（${whenLabel(doctor.checkedAt)}）`
      : doctor.overall === "warn"
        ? `体检有 ${doctor.summary?.warn ?? 0} 项需关注（${whenLabel(doctor.checkedAt)}）`
        : doctor.overall === "fail"
          ? `体检有 ${doctor.summary?.fail ?? 0} 项未通过（${whenLabel(doctor.checkedAt)}）`
          : "尚未运行体检";
  const recipeHealthy = recipeHealthyForAuto(recipe);
  const recipeTone = recipeHealthy ? "ok" : recipe.applied ? "warn" : "muted";
  const recipeDetail = recipe.applied
    ? recipeHealthy
      ? `「${recipe.activeName ?? "未命名配方"}」已生效 · ${recipe.selectedCount} 条标准（常驻 ${recipe.alwaysCount} · 匹配 ${recipe.matchingCount}）`
      : `「${recipe.activeName ?? "未命名配方"}」已激活，但没有可自动注入的标准：${recipe.warning ? cleanReason(recipe.warning) : recipe.missingCount > 0 ? `${recipe.missingCount} 条标准已不在仓库` : recipe.injectableCount === 0 ? "所选标准缺少有效英文 prompt" : "所选标准都在按需层，不会进入自动注入"}`
    : recipe.total
      ? `已有 ${recipe.total} 个配方，但当前未激活`
      : "尚未创建场景配方";
  const historyTone = history.count > 0 ? "ok" : "muted";
  const historyDetail = history.latest
    ? `${history.count}/${history.limit} 份 · 最新「${history.latest.label}」`
    : `0/${history.limit} 份 · 首次同步会自动保留基线`;
  const insightTone = insights.hasActivity ? "ok" : "muted";
  const insightDetail = insights.hasActivity
    ? `注入 ${insights.totals.promptRenders} 次 · 工具调用 ${insights.totals.toolCalls} 次`
    : "尚无本地洞察记录";
  const items = [
    { key: "source", label: "真实仓库同步", tone: sourceTone, detail: sourceDetail },
    { key: "injection", label: "标准注入已挂载", tone: injectionTone, detail: injectionDetail },
    { key: "doctor", label: "体检通过", tone: doctorTone, detail: doctorDetail },
    { key: "recipe", label: "场景配方已激活", tone: recipeTone, detail: recipeDetail },
    { key: "history", label: "本机历史可回退", tone: historyTone, detail: historyDetail },
    { key: "insights", label: "本地洞察已启用", tone: insightTone, detail: insightDetail }
  ];
  return items.map((item) => ({ ...item, ok: item.tone === "ok" }));
}

function buildVerdict({ source, st, injection, doctor, recipe }) {
  const blocked = [];
  const attention = [];
  const sync = syncInfo(st);
  if (source === "none") blocked.push("还没有任何标准快照");
  // A seed snapshot is a legitimate local starter state (attention, never
  // "ready"); only a GitHub source without a synced revision is blocking.
  else if (!sync.connected && source !== "seed") {
    blocked.push("团队仓库尚未完成同步");
    if (sync.error) blocked.push(`上次同步失败：${sync.error}`);
  }
  if (!injection.enabled) blocked.push("标准注入已关闭");
  else if (!injection.bound) blocked.push("注入尚未挂载到 systemPrompt");
  else if (injection.promptError) blocked.push(`最近一次注入报错：${injection.promptError}`);
  if (doctor.overall === "fail") blocked.push(`体检有 ${doctor.summary?.fail ?? 0} 项未通过`);
  if (blocked.length) {
    const meta = VERDICT_META.blocked;
    const reasons = uniqueReasons(blocked);
    return { level: "blocked", label: meta.label, tone: meta.tone, summary: `${reasons.join("；")}。`, reasons };
  }
  if (source === "seed") attention.push("当前使用内置种子快照，尚未接入团队仓库");
  if (sync.error) attention.push(`上次同步失败：${sync.error}`);
  if (st.paused) attention.push("自动刷新已暂停");
  if (doctor.overall === "warn") attention.push(`体检有 ${doctor.summary?.warn ?? 0} 项需关注`);
  else if (doctor.overall !== "pass") attention.push("尚未运行体检");
  // One reminder per root cause: an invalid active recipe usually carries a
  // warning that already says how many standards are missing.
  if (recipe.warning) attention.push(recipe.warning);
  else if (recipe.missingCount > 0) attention.push(`场景配方中有 ${recipe.missingCount} 条标准已不在仓库`);
  else if (recipe.applied && (recipe.validCount === 0 || recipe.injectableCount === 0)) attention.push("当前场景配方没有可注入的标准（所选标准可能缺少有效英文 prompt）");
  else if (recipe.applied && recipe.alwaysCount + recipe.matchingCount === 0) attention.push("当前场景配方没有可自动注入的标准（所选标准可能都在按需层）");
  if (attention.length) {
    const meta = VERDICT_META.attention;
    const reasons = uniqueReasons(attention);
    return { level: "attention", label: meta.label, tone: meta.tone, summary: `${reasons.join("；")}。`, reasons };
  }
  const meta = VERDICT_META.ready;
  const parts = ["同步、注入与体检均正常"];
  if (recipe.applied) parts.push(`场景配方「${recipe.activeName ?? "未命名"}」有 ${recipe.alwaysCount + recipe.matchingCount} 条标准自动注入`);
  return { level: "ready", label: meta.label, tone: meta.tone, summary: `${parts.join("，")}。`, reasons: [] };
}

/**
 * Four-step guided onboarding derived from the live status object.
 * Steps are never persisted; they always reflect current facts.
 */
export function buildSetupGuide(status = {}) {
  const root = isObject(status) ? status : {};
  const st = isObject(root.status) ? root.status : {};
  const repository = isObject(root.repository) ? root.repository : {};
  const injection = isObject(root.injection) ? root.injection : {};
  const doctorMeta = isObject(root.doctor) ? root.doctor : {};
  const recipe = normalizeRecipeSummary(null, root.recipe);
  const sync = syncInfo(st);
  const { source, revision, connected, error: syncError } = sync;
  const syncOk = sync.ok;
  const injectionReady = Boolean(injection.enabled && injection.bound);
  const promptError = injection.promptError ? errorText(injection.promptError, "未知错误") : "";
  const injectionDone = injectionReady && !promptError;
  const doctorOverall = clip(doctorMeta.overall, 16);
  const doctorAt = doctorMeta.lastCheckedAt ?? null;
  const doctorDone = doctorOverall === "pass";
  const recipeDone = recipeHealthyForAuto(recipe);

  const steps = [
    {
      key: "connect",
      index: 1,
      title: "连接团队仓库",
      done: syncOk,
      state: syncOk ? "done" : syncError ? "attention" : "todo",
      detail: syncError
        ? `上次同步失败：${syncError}。${connected ? `当前仍使用 ${repoLabel(repository)} · rev ${shortRevision(revision)} 的本机快照` : "尚未建立可用的团队仓库连接"}，自动注入可能仍是旧标准。`
        : connected
          ? `已连接 ${repoLabel(repository)} · rev ${shortRevision(revision)}${st.paused ? " · 自动刷新已暂停" : ""}`
          : source === "seed"
            ? "当前是内置种子快照（演示数据）。配置团队 GitHub 仓库并完成同步，才会注入团队真实标准。"
            : "还没有团队标准快照。配置仓库并完成首次同步，标准才会进入会话上下文。",
      action: connected
        ? { type: "sync", label: syncOk ? "重新同步" : "重试同步", view: "settings" }
        : { type: "navigate", label: "去连接仓库", view: "settings" }
    },
    {
      key: "injection",
      index: 2,
      title: "把标准注入会话",
      done: injectionDone,
      state: promptError ? "attention" : injectionDone ? "done" : "todo",
      detail: promptError
        ? `${injectionReady ? "systemPrompt 已挂载" : "注入尚未就绪"}；最近一次注入报错：${promptError}。修复前标准可能没有进入上下文。`
        : injectionReady
          ? `systemPrompt 已挂载${injection.resident?.chars ? `；常驻 ${injection.resident.chars}/${injection.resident.maxChars ?? "?"} 字符` : ""}；当前没有注入报错`
          : !injection.enabled
            ? "注入开关已关闭，标准不会进入任何会话的上下文。"
            : "注入尚未挂载到 systemPrompt，标准不会进入任何会话的上下文。",
      action: { type: "navigate", label: injectionDone ? "查看注入" : "检查注入", view: "injection" }
    },
    {
      key: "doctor",
      index: 3,
      title: "运行一次体检",
      done: doctorDone,
      state: doctorDone ? "done" : doctorOverall === "warn" || doctorOverall === "fail" ? "attention" : "todo",
      detail: doctorDone
        ? `最近体检通过（${whenLabel(doctorAt)}），连接、同步、注入、协作与历史均正常。`
        : doctorOverall === "warn" || doctorOverall === "fail"
          ? `最近体检结论：${doctorOverall === "warn" ? "有需关注项" : "有未通过项"}（${whenLabel(doctorAt)}），建议打开体检查看提醒。`
          : "还没有体检记录。体检会只读检查连接、同步、注入、协作与历史，不会改动远端。",
      action: { type: "navigate", label: doctorDone ? "查看体检" : "去体检", view: "doctor" }
    },
    {
      key: "recipe",
      index: 4,
      title: "激活场景配方",
      done: recipeDone,
      state: recipeDone ? "done" : recipe.applied || recipe.warning || recipe.missingCount > 0 ? "attention" : "todo",
      detail: recipeDone
        ? `当前配方「${recipe.activeName ?? "未命名"}」已生效：${recipe.selectedCount} 条标准（自动注入 ${recipe.alwaysCount + recipe.matchingCount} 条）${recipe.missingCount ? `，其中 ${recipe.missingCount} 条已不在仓库` : ""}。`
        : recipe.applied
          ? `${recipe.warning ? `当前配方需要处理：${cleanReason(recipe.warning)}` : recipe.missingCount > 0 ? `当前配方引用的 ${recipe.missingCount} 条标准已不在仓库` : recipe.injectableCount === 0 ? `当前配方已激活，但没有可自动注入的标准：所选标准缺少有效英文 prompt（可注入 0 条 · 常驻 ${recipe.alwaysCount} · 匹配 ${recipe.matchingCount}）` : `当前配方已激活，但没有可自动注入的标准：所选标准都在按需层（可注入 ${recipe.injectableCount} 条 · 常驻 ${recipe.alwaysCount} · 匹配 ${recipe.matchingCount}）`}。请在「场景配方」中修正或停用。`
          : recipe.warning
            ? `场景配方需要处理：${cleanReason(recipe.warning)}`
            : recipe.total
              ? `已有 ${recipe.total} 个配方，但当前未激活；自动注入继续使用全局设置。`
              : "还没有场景配方。用「新人上手 / 发版检查 / 代码审查」模板按任务裁剪注入内容。",
      action: { type: "navigate", label: recipeDone ? "管理配方" : recipe.applied || recipe.warning ? "修正配方" : "选择配方", view: "recipes" }
    }
  ];
  const done = steps.filter((step) => step.done).length;
  const next = steps.find((step) => !step.done) ?? null;
  return {
    steps,
    total: steps.length,
    done,
    percent: Math.round((done / steps.length) * 100),
    complete: done === steps.length,
    next: next ? next.key : null
  };
}

/**
 * Build a full local delivery report from live host data.
 * `doctorReport` is the optional last `doctorRun` result (for group counts);
 * when absent, `status.doctor` still contributes the last verdict.
 */
export function buildReleaseReport({ status = {}, insights = null, recipeSummary = null, doctorReport = null, now = Date.now() } = {}) {
  const root = isObject(status) ? status : {};
  const st = isObject(root.status) ? root.status : {};
  const repository = isObject(root.repository) ? root.repository : {};
  const settings = isObject(root.settings) ? root.settings : {};
  const injectionRaw = isObject(root.injection) ? root.injection : {};
  const activeSessions = arr(injectionRaw.activeSessions);
  // When a Context Recipe is active the effective counts/budgets differ from the
  // global working copy. Prefer the effective values so the report can never
  // claim "11 enabled / 1600 chars" while a recipe actually injects 6 / 2400.
  const counts = isObject(root.recipe?.effectiveCounts)
    ? root.recipe.effectiveCounts
    : isObject(root.counts)
      ? root.counts
      : {};
  const sync = syncInfo(st);
  const source = sync.source;
  const revision = sync.revision;
  const recipe = normalizeRecipeSummary(recipeSummary, root.recipe);
  const doctor = summarizeDoctor(doctorReport, root.doctor);
  // The guide prefers the freshest recipe summary supplied to this report.
  const guide = buildSetupGuide({ ...root, status: st, repository, recipe });
  const injection = {
    enabled: Boolean(injectionRaw.enabled),
    bound: Boolean(injectionRaw.bound),
    promptError: injectionRaw.promptError ? errorText(injectionRaw.promptError, "未知错误") : null,
    budget: {
      maxChars: nonneg(
        injectionRaw.resident?.maxChars ?? (recipe.applied ? recipe.maxChars : null) ?? settings.injection?.maxChars
      ),
      contextualMaxChars: nonneg(
        activeSessions[0]?.contextual?.maxChars ??
          (recipe.applied ? recipe.contextualMaxChars : null) ??
          settings.injection?.contextualMaxChars
      )
    },
    activeSessions: activeSessions.length
  };
  const insightSummary = summarizeInsights(insights);
  const rawHistory = arr(root.history).filter(isObject);
  let latestHistory = null;
  for (const entry of rawHistory) {
    const at = entry.capturedAt ?? entry.createdAt ?? entry.at ?? null;
    if (!latestHistory || Date.parse(at) > Date.parse(latestHistory.at)) {
      latestHistory = { label: clip(entry.label, 80) || "未命名快照", kind: clip(entry.kind, 24) || "manual", at };
    }
  }
  const history = {
    count: rawHistory.length,
    limit: nonneg(root.historyLimit) || 24,
    latest: latestHistory,
    restoredFrom: clip(root.cache?.restoredFrom, 64) || null
  };
  let lastActivityAt = null;
  for (const item of arr(root.activity)) {
    if (item && (!lastActivityAt || Date.parse(item.at) > Date.parse(lastActivityAt))) lastActivityAt = item.at ?? null;
  }
  const verdict = buildVerdict({ source, st, injection, doctor, recipe });
  const checklist = buildChecklist({
    source,
    st,
    repository,
    revision,
    injection,
    doctor,
    recipe,
    history,
    insights: insightSummary
  });
  const owner = clip(repository.owner, 60);
  const repo = clip(repository.repo, 80);
  return {
    reportVersion: RELEASE_REPORT_VERSION,
    generatedAt: isoOf(now),
    version: clip(root.version, 24) || "unknown",
    repository: {
      owner,
      repo,
      ref: clip(repository.ref ?? settings.repository?.ref, 80) || "auto",
      key: clip(repository.key, 160) || null,
      slug: owner && repo ? `${owner}/${repo}` : "",
      revision,
      source
    },
    standards: {
      total: nonneg(counts.total),
      enabled: nonneg(counts.enabled),
      always: nonneg(counts.always),
      matching: nonneg(counts.matching),
      manual: nonneg(counts.manual)
    },
    injection,
    guide,
    verdict,
    checklist,
    doctor,
    insights: insightSummary,
    recipes: recipe,
    history,
    activity: { lastAt: lastActivityAt },
    boundaries: [...BOUNDARIES]
  };
}

function markdownCell(value) {
  return escapeMd(value);
}

function toneWord(tone) {
  if (tone === "ok") return "通过";
  if (tone === "warn") return "提醒";
  if (tone === "error") return "未通过";
  return "—";
}

/** User-initiated Markdown export. Deterministic for a given report. */
export function renderReleaseReportMarkdown(report) {
  const r = isObject(report) ? report : {};
  const verdict = isObject(r.verdict) ? r.verdict : {};
  const lines = [];
  lines.push("# 同频 Onboard Sync 交付健康报告", "");
  lines.push(`- 生成时间：${escapeMd(r.generatedAt ?? "—")}`);
  lines.push(`- 版本：v${escapeMd(text(r.version).replace(/^v/, "") || "unknown")}`);
  lines.push(`- 仓库：${escapeMd(repoLabel(r.repository))}${r.repository?.revision ? ` · rev ${escapeMd(shortRevision(r.repository.revision))}` : ""}`);
  lines.push(`- 结论：**${escapeMd(verdict.label ?? "—")}** — ${escapeMd(verdict.summary ?? "")}`);
  lines.push("");

  lines.push("## 接入引导", "");
  if (r.guide?.steps?.length) {
    for (const step of r.guide.steps) {
      lines.push(`- [${step.done ? "x" : " "}] ${step.index}. **${escapeMd(step.title)}** — ${escapeMd(step.detail)}`);
    }
    lines.push("");
    lines.push(
      r.guide.complete
        ? `- 四步接入已全部完成（${r.guide.done}/${r.guide.total}）。`
        : `- 已完成 ${r.guide.done}/${r.guide.total} 步，下一步：${escapeMd(r.guide.steps.find((step) => step.key === r.guide.next)?.title ?? "—")}。`
    );
  } else {
    lines.push("- 暂无引导数据。");
  }
  lines.push("");

  lines.push("## 核心清单", "", "| 检查 | 结果 | 说明 |", "| --- | --- | --- |");
  for (const item of arr(r.checklist)) {
    lines.push(`| ${markdownCell(item.label)} | ${toneWord(item.tone)} | ${markdownCell(item.detail)} |`);
  }
  lines.push("");

  lines.push("## 体检摘要", "");
  if (r.doctor?.checkedAt || r.doctor?.overall) {
    lines.push(`- 最近体检：${escapeMd(whenLabel(r.doctor.checkedAt))} · ${escapeMd(r.doctor.overallLabel)}`);
    if (r.doctor.summary) {
      lines.push(`- 检查结果：通过 ${r.doctor.summary.pass} · 需关注 ${r.doctor.summary.warn} · 未通过 ${r.doctor.summary.fail} · 未检查 ${r.doctor.summary.skip}`);
    }
    if (r.doctor.sections?.length) {
      lines.push("", "| 分组 | 通过 | 需关注 | 未通过 | 未检查 |", "| --- | --- | --- | --- | --- |");
      for (const section of r.doctor.sections) {
        lines.push(`| ${escapeMd(section.title)} | ${section.counts.pass} | ${section.counts.warn} | ${section.counts.fail} | ${section.counts.skip} |`);
      }
    }
  } else {
    lines.push("- 尚未运行体检。");
  }
  lines.push("");

  lines.push("## 团队洞察（仅本机）", "");
  if (r.insights?.hasActivity) {
    const t = r.insights.totals;
    const c = r.insights.coverage;
    lines.push(`- 统计窗口：${escapeMd(whenLabel(r.insights.since))} 至今`);
    lines.push(`- 注入 ${t.promptRenders} 次 · 平均 ${t.avgPromptChars} 字符 · 超出预算 ${t.truncatedRenders} 次 · 省略 ${t.omitted} 条次`);
    lines.push(`- 工具调用 ${t.toolCalls} 次（list ${t.toolLists} / get ${t.toolGets} / search ${t.toolSearches}）· 检索未命中 ${t.searchMisses} 次`);
    lines.push(
      `- 覆盖：${c.total} 条标准中，活跃 ${c.active}、仅查阅 ${c.read}、检索命中 ${c.searched}、预算挤出 ${c.budget}、未启用 ${c.disabled}、尚未触达 ${c.silent}；已注入 ${c.injectedStandards} 条，已读取 ${c.readStandards} 条`
    );
    if (r.insights.gaps?.length) {
      lines.push("", "可改进项：", "");
      for (const gap of r.insights.gaps.slice(0, 6)) {
        lines.push(`- **${escapeMd(gap.title)}** — ${escapeMd(gap.detail)}`);
      }
      if (r.insights.gaps.length > 6) lines.push(`- …另有 ${r.insights.gaps.length - 6} 项见 JSON 报告。`);
    }
    if (r.insights.suggestions?.length) {
      lines.push("", "建议动作：", "");
      for (const suggestion of r.insights.suggestions.slice(0, 4)) {
        lines.push(`- **${escapeMd(suggestion.title)}** — ${escapeMd(suggestion.detail)}`);
      }
    }
  } else {
    lines.push("- 尚无本地洞察数据。发起一次真实会话，或让 Agent 调用 onboard_list / onboard_get / onboard_search 后，这里会开始积累覆盖与趋势。");
  }
  lines.push("");

  lines.push("## 场景配方", "");
  if (r.recipes?.applied) {
    lines.push(
      `- 已激活：${escapeMd(r.recipes.activeName ?? "未命名")} · ${
        (r.recipes.injectableCount ?? r.recipes.validCount) === r.recipes.selectedCount
          ? `${r.recipes.selectedCount} 条标准`
          : `${r.recipes.injectableCount ?? r.recipes.validCount} 条可注入标准（所选 ${r.recipes.selectedCount} 条）`
      }（常驻 ${r.recipes.alwaysCount} · 匹配 ${r.recipes.matchingCount}）${r.recipes.missingCount ? ` · ${r.recipes.missingCount} 条已不在仓库` : ""}${r.recipes.warning ? ` · ${escapeMd(r.recipes.warning)}` : ""}`
    );
    if (r.recipes.maxChars || r.recipes.contextualMaxChars) {
      lines.push(`- 预算：常驻 ${r.recipes.maxChars ?? "继承"} 字符 · 场景层 ${r.recipes.contextualMaxChars ?? "继承"} 字符`);
    }
  } else if (r.recipes?.total) {
    lines.push(`- 共 ${r.recipes.total} 个配方，当前未激活；自动注入使用全局设置。`);
  } else {
    lines.push("- 尚未创建场景配方。");
  }
  lines.push("");

  lines.push("## 本机历史", "");
  lines.push(`- 快照：${r.history?.count ?? 0}/${r.history?.limit ?? 24}${r.history?.latest ? ` · 最新「${escapeMd(r.history.latest.label)}」· ${escapeMd(whenLabel(r.history.latest.at))}` : ""}`);
  if (r.history?.restoredFrom) {
    lines.push("- 当前工作副本由本机快照恢复；下一次同步会重新校验远端，并在内容有变化时更新。");
  }
  lines.push("");

  lines.push("## 边界与隐私", "");
  for (const boundary of arr(r.boundaries)) lines.push(`- ${escapeMd(boundary)}`);
  lines.push("");
  return lines.join("\n");
}

export const DELIVERY_BOUNDARIES = [...BOUNDARIES];
