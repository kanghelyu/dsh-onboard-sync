// English localization layer for host-generated Delivery Health and
// Doctor & Time Machine payloads.
//
// The host modules (`src/host/delivery.js`, `src/host/doctor.js`,
// `src/host/time-machine.js`, plus recipe warnings and insight gaps folded
// into the delivery report) generate user-visible labels, summaries, check
// details, and Markdown in Chinese. The static client i18n table only covers
// UI keys, so this pure module rewrites those payloads to natural English
// when the active DSH locale is English (`getLanguage() === "en"`).
//
// Rules:
// - When the language is not English every public function returns its input
//   unchanged (same reference), so Chinese mode is byte-for-byte untouched.
// - English mode returns new objects/arrays; inputs are never mutated.
// - Embedded data — owner/repo labels, revisions, counts, timestamps,
//   recipe/standard names, user snapshot labels, error text, parse warnings,
//   and arbitrary standard bodies — is preserved verbatim. Only host-authored
//   labels, message templates, and known host fallback strings are translated.
import { countUnit, getLanguage } from "./i18n.js";

function isEnglish() {
  return getLanguage() === "en";
}

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function mapList(value, fn) {
  return Array.isArray(value) ? value.map(fn) : value;
}

function text(value) {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

// ---------------------------------------------------------------------------
// Known exact host strings (labels, titles, hints, status names, boundaries)
// ---------------------------------------------------------------------------

const PHRASES = new Map(
  Object.entries({
    // Delivery verdict labels and overall fallbacks.
    "可以交付": "Ready to deliver",
    "先看提醒": "Review warnings first",
    "需要处理": "Action needed",
    "全部通过": "All passed",
    "有需关注项": "Some items need attention",
    "有未通过项": "Some checks failed",
    "尚未体检": "Checkup not run yet",
    "尚未运行体检": "Checkup not run yet",
    "检查分组": "Check group",
    "尚未创建场景配方": "No context recipe created yet",
    "未命名配方": "Untitled recipe",
    "未命名": "Untitled",
    "未命名快照": "Untitled snapshot",
    "未配置仓库": "No repository configured",
    "未配置": "Not configured",
    "未知错误": "Unknown error",
    "未知时间": "Unknown time",
    "同步失败": "Sync failed",
    "格式错误": "Format error",
    "实时请求 GitHub 失败。": "Live GitHub request failed.",

    // Delivery checklist labels.
    "真实仓库同步": "GitHub repo sync",
    "标准注入已挂载": "Standards injection mounted",
    "体检通过": "Checkup passed",
    "场景配方已激活": "Context recipe active",
    "本机历史可回退": "Local history restorable",
    "本地洞察已启用": "Local insights enabled",
    "常驻注入预算": "Resident injection budget",

    // Built-in context recipe template names (user-defined names pass through).
    "新人上手": "New hire onboarding",
    "发版检查": "Release check",
    "代码审查": "Code review",

    // Delivery boundaries.
    "本报告由本机数据即时生成，不上传任何服务器；只有你主动复制或导出时才会离开本机。":
      "This report is generated locally from live data and uploads nothing to any server; it leaves this machine only when you explicitly copy or export it.",
    "报告不包含标准正文、提示词正文、检索关键词、会话内容、GitHub token 或数据库连接串。":
      "The report contains no standard bodies, prompt bodies, search queries, session content, GitHub tokens, or database connection strings.",
    "体检对 GitHub 只读；恢复快照与导入只影响本机工作副本，不会改动团队仓库。":
      "The checkup is read-only against GitHub; restoring or importing snapshots only affects the local working copy and never changes the team repository.",
    "洞察只保留计数、规范 id、工作区路径与时间；场景配方只影响自动注入，onboard_list / onboard_get / onboard_search 仍可检索全库标准。":
      "Insights keep only counts, standard IDs, workspace paths, and timestamps; context recipes only affect automatic injection, and onboard_list / onboard_get / onboard_search can still search the full standards library.",

    // Standalone verdict reasons and delivery sentences.
    "还没有任何标准快照": "No standards snapshot yet",
    "团队仓库尚未完成同步": "The team repository has not finished syncing",
    "标准注入已关闭": "Standards injection is off",
    "注入尚未挂载到 systemPrompt": "Injection is not mounted to systemPrompt yet",
    "当前使用内置种子快照，尚未接入团队仓库": "Using the built-in seed snapshot; team repository not connected yet",
    "自动刷新已暂停": "Auto-refresh is paused",
    "当前配方没有可自动注入的标准（所选标准可能缺少有效英文 prompt）":
      "The active context recipe has no standards that can be auto-injected (selected standards may lack a valid English prompt)",
    "当前场景配方没有可注入的标准（所选标准可能缺少有效英文 prompt）":
      "The active context recipe has no injectable standards (selected standards may lack a valid English prompt)",
    "当前场景配方没有可自动注入的标准（所选标准可能都在按需层）":
      "The active context recipe has no standards for auto-injection (selected standards may all be on the on-demand layer)",
    "所选标准缺少有效英文 prompt": "the selected standards lack a valid English prompt",
    "所选标准都在按需层，不会进入自动注入": "the selected standards are all on the on-demand layer, so they will not enter automatic injection",
    "注入开关已关闭，标准不会进入会话上下文": "Injection is off; standards will not enter the session context",
    "systemPrompt 已挂载，当前没有注入报错": "systemPrompt is mounted; no injection errors",
    "尚未挂载 systemPrompt": "systemPrompt is not mounted yet",
    "当前为内置种子快照，尚未接入团队仓库": "Currently using the built-in seed snapshot; team repository not connected yet",
    "尚未配置或同步团队仓库": "Team repository not configured or synced yet",
    "尚无本地洞察记录": "No local insights recorded yet",

    // Delivery guide / verdict sentences.
    "当前是内置种子快照（演示数据）。配置团队 GitHub 仓库并完成同步，才会注入团队真实标准。":
      "This is the built-in seed snapshot (demo data). Configure a team GitHub repository and complete a sync to inject real team standards.",
    "还没有团队标准快照。配置仓库并完成首次同步，标准才会进入会话上下文。":
      "No team standards snapshot yet. Configure the repository and complete the first sync to bring standards into the session context.",
    "注入开关已关闭，标准不会进入任何会话的上下文。":
      "Injection is off; standards will not enter any session context.",
    "注入尚未挂载到 systemPrompt，标准不会进入任何会话的上下文。":
      "Injection is not mounted to systemPrompt yet; standards will not enter any session context.",
    "还没有体检记录。体检会只读检查连接、同步、注入、协作与历史，不会改动远端。":
      "No checkup on record yet. The checkup read-only inspects connection, sync, injection, authoring, and history; it never changes the remote.",
    "还没有场景配方。用「新人上手 / 发版检查 / 代码审查」模板按任务裁剪注入内容。":
      "No context recipe yet. Use the “New hire onboarding / Release check / Code review” templates to tailor what gets injected for each task.",
    "同步、注入与体检均正常。": "Sync, injection, and checkup are all healthy.",

    // Recipe warnings (also appear embedded in guide/attention details).
    "当前激活的配方已不存在，已回退为全局注入设置。":
      "The active recipe no longer exists; fell back to global injection settings",
    "当前激活的配方已不存在，已回退为全局注入设置":
      "The active recipe no longer exists; fell back to global injection settings",

    // Doctor status / overall labels.
    "通过": "Passed",
    "需关注": "Attention",
    "未通过": "Failed",
    "未检查": "Skipped",
    "跳过": "Skipped",
    "一切正常": "All clear",
    "可以使用，但有需要留意的地方": "Usable, with things to watch",
    "存在阻断问题": "Blocking issues found",

    // Doctor section titles and hints.
    "连接与凭据": "Connection & credentials",
    "同步与数据": "Sync & data",
    "注入与上下文": "Injection & context",
    "协作与权限": "Authoring & permissions",
    "本机历史": "Local history",
    "这次体检实时请求了 GitHub，只读取仓库与文件树，不会同步或写入任何内容。":
      "This checkup queried GitHub live, reading only the repository and file tree; it does not sync or write anything.",
    "检查定时刷新、缓存新鲜度、清单与解析警告。":
      "Checks scheduled refresh, cache freshness, manifest, and parse warnings.",
    "核对系统提示词挂载、预算占用与活动工作区匹配。":
      "Verifies system-prompt mounting, budget usage, and active workspace matching.",
    "核对写权限与草稿 PR 状态。": "Verifies write permissions and draft PR status.",
    "快照仅保存在本机，用于对比与恢复；恢复不会改变远端仓库。":
      "Snapshots stay on this machine for comparison and restore; restoring never changes the remote repository.",

    // Doctor check labels and the one host-authored detail that is a plain sentence.
    "仓库配置": "Repository configuration",
    "实时访问 GitHub": "Live GitHub access",
    "仓库可见性": "Repository visibility",
    "仓库归档状态": "Repository archive state",
    "分支解析": "Branch resolution",
    "远端清单解析": "Remote manifest parsing",
    "API 速率余量": "API rate-limit headroom",
    "数据来源": "Data source",
    "最近一次同步": "Last sync",
    "缓存新鲜度": "Cache freshness",
    "自动刷新": "Auto-refresh",
    "标准清单": "Standards manifest",
    "解析警告": "Parse warnings",
    "系统提示词注入": "System-prompt injection",
    "可检索规范库": "Searchable standards library",
    "工具注入": "Tool injection",
    "活动工作区": "Active workspaces",
    "GitHub 写权限": "GitHub write access",
    "创作工坊草稿": "Authoring Studio drafts",
    "待审阅 PR": "PRs awaiting review",
    "历史快照": "History snapshots",
    "恢复状态": "Restore status",
    "仓库为私有，只有获授权的成员可以读取。":
      "The repository is private; only authorized members can read it.",

    // Delivery guide step titles and action labels.
    "连接团队仓库": "Connect the team repository",
    "把标准注入会话": "Inject standards into sessions",
    "运行一次体检": "Run a checkup",
    "激活场景配方": "Activate a context recipe",
    "重新同步": "Resync",
    "重试同步": "Retry sync",
    "去连接仓库": "Connect repository",
    "查看注入": "View injection",
    "检查注入": "Check injection",
    "查看体检": "View checkup",
    "去体检": "Run checkup",
    "管理配方": "Manage recipes",
    "修正配方": "Fix recipe",
    "选择配方": "Choose recipe",

    // Doctor probe failure labels and fallback hints.
    "凭据无效或权限不足": "Invalid credentials or insufficient permissions",
    "找不到仓库或分支": "Repository or branch not found",
    "GitHub API 速率受限": "GitHub API rate limited",
    "网络无法连接 GitHub": "Cannot reach GitHub",
    "GitHub 服务暂时不可用": "GitHub service temporarily unavailable",
    "仓库或分支配置无效": "Invalid repository or branch configuration",
    "探测被取消": "Probe was cancelled",
    "GitHub 响应异常": "Unexpected GitHub response",
    "连接失败": "Connection failed",
    "检查网络/代理、gh auth login 或 ONBOARD_SYNC_GITHUB_TOKEN 后重新体检。":
      "Check the network/proxy, gh auth login, or ONBOARD_SYNC_GITHUB_TOKEN, then rerun the checkup.",
    "在设置中填写团队规范仓库，例如 kanghelyu/dsh-onboard-sync-standards。":
      "Enter the team standards repository in Settings, e.g. kanghelyu/dsh-onboard-sync-standards.",
    "如果规范包含内部流程，请在 GitHub 仓库设置中改为 Private；高敏内容不要写进标准。":
      "If the standards cover internal processes, switch the repository to Private in GitHub settings; never put sensitive material in standards.",
    "如需继续在创作工坊提交 PR，请先在 GitHub 取消归档。":
      "To keep submitting PRs from the Authoring Studio, unarchive the repository on GitHub first.",
    "修复仓库中的清单文件；解析失败时同步会回退/失败，详见仓库文档。":
      "Fix the manifest in the repository; sync falls back or fails when parsing fails. See the repository docs.",
    "余量较低；普通读取有 ETag，通常只消耗 1 次请求。等待重置窗口后再连续提交 PR。":
      "Low remaining quota; normal reads use ETags and usually cost one request. Wait for the reset window before submitting PRs in a row.",

    // Doctor sync checks.
    "当前显示的是内置示例/空数据，尚未成功拉取团队仓库。":
      "Showing built-in sample/empty data; the team repository has not been pulled successfully yet.",
    "检查仓库配置与凭据后点击“立即同步”。":
      "Check the repository configuration and credentials, then click “Sync now”.",
    "已有缓存会继续生效；确认网络/凭据后重试。连续失败会按退避策略自动重试。":
      "The existing cache stays active; check network/credentials and retry. Repeated failures retry automatically with backoff.",
    "尚无成功同步记录。": "No successful sync on record yet.",
    "点击“立即同步”或在设置中确认仓库与凭据。":
      "Click “Sync now” or confirm the repository and credentials in Settings.",
    "尚无成功同步记录，无法判断新鲜度。":
      "No successful sync on record yet, so freshness is unknown.",
    "在设置或概览中恢复自动刷新。": "Resume auto-refresh in Settings or Overview.",
    "使用清单文件，但未显式登记条目；按约定自动发现":
      "Using a manifest file with no explicit entries; auto-discovery by convention",
    "没有解析或校验警告。": "No parse or validation warnings.",

    // Doctor injection checks.
    "注入已关闭：上下文不会自动获得团队标准，但 onboard_* 工具仍可手动读取。":
      "Injection is off: the context will not automatically receive team standards, but onboard_* tools can still read them on demand.",
    "在设置中开启“注入到系统提示词”。": "Turn on “Inject into system prompt” in Settings.",
    "重启 DSH 会话或检查插件是否已启用。": "Restart the DSH session or check that the plugin is enabled.",
    "已挂载团队标准区段（order 610），只注入 always / 当前工作区匹配的规则与元信息。":
      "Mounted the team standards section (order 610); injects only always rules, rules matching the current workspace, and metadata.",
    "当前没有检测到系统提示词挂载点；可能是宿主版本变化或插件未在主 profile 启用。":
      "No system-prompt mount point detected; the host version may have changed or the plugin is not enabled in the main profile.",
    "确认 dsh-onboard-sync 在 DSH profile 中启用，并已重启应用。":
      "Confirm dsh-onboard-sync is enabled in the DSH profile and restart the app.",
    "提高“常驻预算”或降低低优先级标准的规则长度；被省略的规范仍可通过 onboard_search / onboard_get 按需读取。":
      "Raise the resident budget or shorten low-priority rules; omitted standards can still be read on demand via onboard_search / onboard_get.",
    "没有常驻规则进入系统提示词。": "No resident rules made it into the system prompt.",
    "确认至少有一条“总是注入”的标准且处于启用状态；场景规则需匹配工作目录。":
      "Make sure at least one “Always inject” standard is enabled; workspace rules must match the working directory.",
    "再增加常驻规则可能挤掉低优先级条目；可提高预算或精简规则。":
      "Adding more resident rules may push out low-priority entries; raise the budget or trim rules.",
    "未提供工具清单，跳过工具级检查。": "No tool list supplied; skipped tool-level checks.",
    "重启 DSH 或检查插件是否完整安装。": "Restart DSH or check that the plugin is installed completely.",
    "当前没有活动工作区会话；场景规则（matching）会在 agent 会话匹配到工作目录时注入。":
      "No active workspace sessions; workspace (matching) rules are injected when an agent session matches the working directory.",
    "提高“场景预算”或缩短规则；被省略的场景规则仍可用 onboard_search 找到。":
      "Raise the contextual budget or shorten rules; omitted workspace rules can still be found via onboard_search.",

    // Doctor authoring / history checks.
    "当前凭据可向受管分支提交 PR，并可在审阅室 squash 合并/关闭 PR。":
      "Current credentials can push PRs to managed branches and squash-merge or close PRs in the Review Room.",
    "当前凭据没有 push 权限：可以同步与查看规范，但创作工坊无法提交 PR，审阅室无法合并或关闭 PR。":
      "Current credentials lack push permission: you can sync and view standards, but the Authoring Studio cannot submit PRs and the Review Room cannot merge or close PRs.",
    "在终端运行 gh auth login 并授予 repo 权限，或设置具备 Contents + Pull requests 写权限的 ONBOARD_SYNC_GITHUB_TOKEN 后重启 DSH。":
      "Run gh auth login in a terminal and grant repo scope, or set ONBOARD_SYNC_GITHUB_TOKEN with Contents + Pull requests write access, then restart DSH.",
    "实时连接失败，无法确认写权限。": "Live connection failed; write permission could not be confirmed.",
    "本次未执行实时探测，无法确认写权限。": "Live probe was not run this time; write permission could not be confirmed.",
    "没有等待审阅的开放 PR。": "No open PRs are awaiting review.",
    "打开审阅室核对四则门禁；合并与关闭都会二次校验 headSha / 受管分支，并清理受管分支。":
      "Open the Review Room to check the four gates; merge and close both re-verify headSha / managed branches and clean up managed branches.",
    "尚无历史快照；下次同步内容变化时会自动保存第 1 条，也可在时光机手动创建。":
      "No history snapshots yet; the next sync with content changes saves the first one automatically, or create one manually in the Time Machine.",
    "如果还要保留当前副本，请在时光机手动创建快照或导出 JSON；如需长期偏离远端，请先与团队确认。":
      "If you want to keep this copy, create a snapshot or export JSON in the Time Machine first; check with the team before diverging from the remote long-term.",
    "如仍需保留当前副本，请先创建快照或导出 JSON。":
      "If you still need to keep this copy, create a snapshot or export JSON first.",
    "当前工作副本不是由本机快照恢复的。": "The current working copy was not restored from a local snapshot.",

    // Doctor snapshot kinds (also handled by localizeSnapshotLabel).
    "自动同步快照": "Auto-sync snapshot",
    "基线快照": "Baseline snapshot",
    "手动快照": "Manual snapshot",
    "导入快照": "Imported snapshot",
    "恢复前存档": "Pre-restore backup",
    "恢复前自动存档": "Pre-restore auto-backup",
    "当前状态": "Current state",
    "首次同步基线": "First sync baseline",
    "自动同步": "Auto-sync",
    "本机基线": "Local baseline",

    // Insight gaps and suggestions (delivery report Markdown).
    "还没有可分析的标准": "No standards to analyze yet",
    "同步团队仓库后，这里会显示覆盖与质量分析。":
      "Sync the team repository and coverage and quality analysis will appear here.",
    "在标准正文中补上 owner，出现分歧时才能找到决策人。":
      "Add an owner to the standard so a decision-maker is clear when opinions differ.",
    "补充 checks，让 Agent 和评审者都能逐项核对。":
      "Add checks so the Agent and reviewers can verify each item.",
    "在 match.workspaces 中补充工作区规则，否则它不会被任何项目触发。":
      "Add workspace rules under match.workspaces; otherwise no project will trigger it.",
    "两条规则极性相反且用词高度重合，可能互相冲突，请人工确认":
      "The rules have opposite polarity and heavily overlapping wording, so they may conflict; confirm manually",
    "规则文本几乎完全相同": "Rule text is almost identical",
    "规则用词与主题高度重合，可能重复": "Wording and topic overlap heavily; may be a duplicate",
    "说明团队可能还缺少某个主题的书面标准。检索原文不会被记录，建议向团队收集最近查过但没找到的主题。":
      "The team may be missing a written standard on that topic. Search queries are never recorded; collect recently searched-for topics from the team.",
    "尚无观测数据": "No observations yet",
    "发起一次真实会话或让 Agent 调用 onboard_list / onboard_get / onboard_search，这里就会开始积累覆盖与趋势。预览或测试渲染不会计入。":
      "Start a real session or have the Agent call onboard_list / onboard_get / onboard_search, and coverage and trends will accumulate here. Previews and test renders are not counted.",
    "查看注入实验室": "Open Injection Lab",
    "重复规则会同时占用预算，并让 Agent 在两套近似表述之间做无意义的权衡。":
      "Duplicate rules consume budget twice and make the Agent weigh two near-identical statements.",
    "打开规范库": "Open Standards Library",
    "先确认两条规则是否真的约束同一动作；若冲突，在团队仓库中修订其中一条，再通过审阅室合并。":
      "Confirm whether both rules constrain the same action; if they conflict, revise one in the team repository and merge it through the Review Room.",
    "核对规范原文": "Review source standards",
    "把预算留给最关键的规则": "Save budget for the most critical rules",
    "常驻规范被挤出意味着模板开头的约束没有到达 Agent。可重新排序 / 调整激活层 / 调高预算，或在场景配方中按任务裁剪。":
      "Resident standards pushed out by the budget never reach the Agent at the top of the prompt. Reorder them, adjust their activation layer, raise the budget, or tailor them with a context recipe.",
    "调整注入预算": "Adjust injection budget",
    "补充检索未命中的主题": "Add standards for unmatched search topics",
    "团队可能缺少某些主题的规范。跟提问者确认关键词后，在创作工坊起草一条新标准。":
      "The team may lack standards on some topics. Confirm keywords with the asker, then draft a new standard in the Authoring Studio.",
    "去创作工坊": "Go to Authoring Studio",
    "规范库目前没有明显的覆盖缺口": "No obvious coverage gaps in the standards library",
    "继续保持：当出现新的重复、冲突或检索未命中时，这里会主动提示。":
      "Keep it up: new duplicates, conflicts, or search misses will surface here.",
    "运行完整体检": "Run full checkup",
  })
);

// Snapshot kind labels and default snapshot labels are host-generated names.
// User-chosen snapshot labels are embedded data and are left untouched, except
// for the host-added "（导入）" import suffix.
const KIND_LABELS = new Map([
  ["auto", "Auto-sync snapshot"],
  ["baseline", "Baseline snapshot"],
  ["manual", "Manual snapshot"],
  ["import", "Imported snapshot"],
  ["before-restore", "Pre-restore backup"],
  ["current", "Current state"],
]);

const SNAPSHOT_LABELS = new Map([
  ["首次同步基线", "First sync baseline"],
  ["自动同步", "Auto-sync"],
  ["自动同步快照", "Auto-sync snapshot"],
  ["基线快照", "Baseline snapshot"],
  ["手动快照", "Manual snapshot"],
  ["导入快照", "Imported snapshot"],
  ["恢复前存档", "Pre-restore backup"],
  ["恢复前自动存档", "Pre-restore auto-backup"],
  ["本机基线", "Local baseline"],
  ["当前状态", "Current state"],
  ["未命名快照", "Untitled snapshot"],
]);

export function localizeSnapshotLabel(value) {
  if (!isEnglish() || typeof value !== "string" || !value) return value;
  if (SNAPSHOT_LABELS.has(value)) return SNAPSHOT_LABELS.get(value);
  if (value.endsWith("（导入）")) {
    const base = value.slice(0, -"（导入）".length);
    return `${SNAPSHOT_LABELS.get(base) ?? base} (imported)`;
  }
  return value;
}

function localizeKindLabel(kind, kindLabel) {
  if (KIND_LABELS.has(kind)) return KIND_LABELS.get(kind);
  if (typeof kindLabel === "string" && KIND_LABELS.has(kindLabel)) return KIND_LABELS.get(kindLabel);
  if (kindLabel === "当前状态") return "Current state";
  return kindLabel;
}

// ---------------------------------------------------------------------------
// Small value translators
// ---------------------------------------------------------------------------

function localizeName(value) {
  if (typeof value !== "string") return value;
  if (!isEnglish()) return value;
  if (value === "未命名配方") return "Untitled recipe";
  if (value === "未命名") return "Untitled";
  if (value === "未命名快照") return "Untitled snapshot";
  return localizeText(value);
}

function localizeRepo(value) {
  return value === "未配置仓库" ? "No repository configured" : value;
}

function localizeErrorText(value) {
  if (typeof value !== "string") return value;
  if (value === "未知错误") return "Unknown error";
  if (value === "同步失败") return "Sync failed";
  if (value === "格式错误") return "Format error";
  if (value === "实时请求 GitHub 失败。") return "Live GitHub request failed.";
  // Arbitrary error messages from the host/GitHub probe are embedded data and
  // pass through verbatim.
  return value;
}

function localizeTimeText(value) {
  if (value === "未知时间") return "Unknown time";
  return value;
}

function localizeDuration(value) {
  if (typeof value !== "string") return value;
  let match = /^(\d+(?:\.\d+)?) 秒$/.exec(value);
  if (match) {
    const n = Number(match[1]);
    return `${match[1]} second${n === 1 ? "" : "s"}`;
  }
  match = /^(\d+) 分钟$/.exec(value);
  if (match) return `${match[1]} minute${Number(match[1]) === 1 ? "" : "s"}`;
  match = /^(\d+(?:\.\d+)?) 小时$/.exec(value);
  if (match) return `${match[1]} hour${Number(match[1]) === 1 ? "" : "s"}`;
  match = /^(\d+(?:\.\d+)?) 天$/.exec(value);
  if (match) return `${match[1]} day${Number(match[1]) === 1 ? "" : "s"}`;
  return value;
}

function localizeTitleList(value) {
  let list = text(value).trim();
  let etc = false;
  if (list.endsWith(" 等")) {
    etc = true;
    list = list.slice(0, -2).trim();
  }
  const items = list
    .split("、")
    .map((part) => {
      const item = part.trim();
      const quoted = /^「(.+)」$/.exec(item);
      return quoted ? `“${quoted[1]}”` : item;
    })
    .filter(Boolean);
  return `${items.join(", ")}${etc ? ", etc." : ""}`;
}

function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${Number(count) === 1 ? singular : pluralForm}`;
}

// ---------------------------------------------------------------------------
// Host template rules. Every rule is anchored; captured values are embedded
// data (names, revisions, counts, error text, timestamps) and are re-emitted
// verbatim. Host fallbacks ("未命名配方", "未知错误", …) are mapped only where
// they are known host constants.
// ---------------------------------------------------------------------------

const DELIVERY_RULES = [
  // ── Setup guide: step 1, source ──────────────────────────────────────────
  [
    /^上次同步失败：([\s\S]+?)。当前仍使用 (.+?) · rev (\S+) 的本机快照，自动注入可能仍是旧标准。$/,
    (m) => `Last sync failed: ${localizeErrorText(m[1])}. Still using the local snapshot for ${localizeRepo(m[2])} · rev ${m[3]}; auto-injection may still use older standards.`,
  ],
  [
    /^上次同步失败：([\s\S]+?)。尚未建立可用的团队仓库连接，自动注入可能仍是旧标准。$/,
    (m) => `Last sync failed: ${localizeErrorText(m[1])}. No usable team repository connection yet; auto-injection may still use older standards.`,
  ],
  [
    /^已连接 (.+?) · rev (\S+)( · 自动刷新已暂停)?$/,
    (m) => `Connected to ${localizeRepo(m[1])} · rev ${m[2]}${m[3] ? " · auto-refresh paused" : ""}`,
  ],
  // ── Source checklist detail ───────────────────────────────────────────────
  [
    /^(.+?) · rev (\S+) · 上次同步失败：([\s\S]+)$/,
    (m) => `${localizeRepo(m[1])} · rev ${m[2]} · Last sync failed: ${localizeErrorText(m[3])}`,
  ],
  [
    /^(.+?) · 上次同步失败：([\s\S]+)$/,
    (m) => `${localizeRepo(m[1])} · Last sync failed: ${localizeErrorText(m[2])}`,
  ],
  // ── Setup guide: step 2, injection ───────────────────────────────────────
  [
    /^systemPrompt 已挂载；最近一次注入报错：([\s\S]+?)。修复前标准可能没有进入上下文。$/,
    (m) => `systemPrompt is mounted; last injection error: ${m[1]}. Standards may not reach the context until this is fixed.`,
  ],
  [
    /^注入尚未就绪；最近一次注入报错：([\s\S]+?)。修复前标准可能没有进入上下文。$/,
    (m) => `Injection is not ready; last injection error: ${m[1]}. Standards may not reach the context until this is fixed.`,
  ],
  [
    /^systemPrompt 已挂载；常驻 (\d+)\/(\d+|\?) 字符；当前没有注入报错$/,
    (m) => `systemPrompt is mounted; resident prompt ${m[1]}/${m[2]} chars; no injection errors`,
  ],
  // ── Setup guide: step 3, doctor ──────────────────────────────────────────
  [
    /^最近体检通过（(.+?)），连接、同步、注入、协作与历史均正常。$/,
    (m) => `Last checkup passed (${m[1]}); connection, sync, injection, authoring, and history are all healthy.`,
  ],
  [
    /^最近体检结论：(有需关注项|有未通过项)（(.+?)），建议打开体检查看提醒。$/,
    (m) => `Latest checkup: ${m[1] === "有需关注项" ? "items need attention" : "some checks failed"} (${m[2]}). Open the Doctor tab to review.`,
  ],
  // ── Setup guide: step 4, recipe ──────────────────────────────────────────
  [
    /^当前配方「(.+?)」已生效：(\d+) 条标准（自动注入 (\d+) 条）(，其中 (\d+) 条已不在仓库)?。$/,
    (m) => `Recipe “${localizeName(m[1])}” is active: ${plural(m[2], "standard")} (${m[3]} auto-injected)${m[5] ? `, with ${m[5]} no longer in the repository` : ""}.`,
  ],
  [
    /^当前配方需要处理：([\s\S]+?)。请在「场景配方」中修正或停用。$/,
    (m) => `The active recipe needs attention: ${translate(m[1])}. Fix or disable it in Context Recipes.`,
  ],
  [
    /^当前配方引用的 (\d+) 条标准已不在仓库。请在「场景配方」中修正或停用。$/,
    (m) => `The active recipe references ${plural(m[1], "standard")} no longer in the repository. Fix or disable it in Context Recipes.`,
  ],
  [
    /^当前配方已激活，但没有可自动注入的标准：所选标准缺少有效英文 prompt（可注入 (\d+) 条 · 常驻 (\d+) · 匹配 (\d+)）。请在「场景配方」中修正或停用。$/,
    (m) => `The active recipe has no standards that can be auto-injected: the selected standards lack a valid English prompt (${m[1]} injectable · ${m[2]} always · ${m[3]} matching). Fix or disable it in Context Recipes.`,
  ],
  [
    /^当前配方已激活，但没有可自动注入的标准：所选标准都在按需层（可注入 (\d+) 条 · 常驻 (\d+) · 匹配 (\d+)）。请在「场景配方」中修正或停用。$/,
    (m) => `The active recipe has no standards for auto-injection: the selected standards are all on the on-demand layer (${m[1]} injectable · ${m[2]} always · ${m[3]} matching). Fix or disable it in Context Recipes.`,
  ],
  [
    /^场景配方需要处理：([\s\S]+)$/,
    (m) => `Context recipe needs attention: ${translate(m[1])}.`,
  ],
  [
    /^已有 (\d+) 个配方，但当前未激活；自动注入继续使用全局设置。$/,
    (m) => `${plural(m[1], "recipe")} exist, but none is active; auto-injection keeps using global settings.`,
  ],
  // ── Injection checklist detail ───────────────────────────────────────────
  [
    /^systemPrompt (已挂载|尚未挂载)（注入开关已关闭）；最近一次注入报错：([\s\S]+)$/,
    (m) => `systemPrompt ${m[1] === "已挂载" ? "is mounted" : "is not mounted"} (injection switch is off); last injection error: ${m[2]}`,
  ],
  [
    /^systemPrompt (已挂载|尚未挂载)；最近一次注入报错：([\s\S]+)$/,
    (m) => `systemPrompt ${m[1] === "已挂载" ? "is mounted" : "is not mounted"}; last injection error: ${m[2]}`,
  ],
  // ── Recipe checklist detail ──────────────────────────────────────────────
  [
    /^「(.+?)」已生效 · (\d+) 条标准（常驻 (\d+) · 匹配 (\d+)）$/,
    (m) => `“${localizeName(m[1])}” is active · ${plural(m[2], "standard")} (${m[3]} always · ${m[4]} matching)`,
  ],
  [
    /^「(.+?)」已激活，但没有可自动注入的标准：([\s\S]+)$/,
    (m) => `“${localizeName(m[1])}” is active, but has no standards for auto-injection: ${translate(m[2])}`,
  ],
  [
    /^(\d+) 条标准已不在仓库$/,
    (m) => `${plural(m[1], "standard")} no longer in the repository`,
  ],
  [
    /^已有 (\d+) 个配方，但当前未激活$/,
    (m) => `${plural(m[1], "recipe")} exist, but none is active`,
  ],
  // ── Doctor / history / insights checklist details ───────────────────────
  [
    /^最近体检通过（(.+?)）$/,
    (m) => `Last checkup passed (${m[1]})`,
  ],
  [
    /^体检有 (\d+) 项需关注（(.+?)）$/,
    (m) => `Checkup has ${plural(m[1], "item")} needing attention (${m[2]})`,
  ],
  [
    /^体检有 (\d+) 项未通过（(.+?)）$/,
    (m) => `Checkup has ${plural(m[1], "failed item")} (${m[2]})`,
  ],
  [
    /^(\d+)\/(\d+) 份 · 最新「(.+?)」$/,
    (m) => `${m[1]}/${m[2]} snapshots · latest “${localizeSnapshotLabel(m[3])}”`,
  ],
  [
    /^(\d+)\/(\d+) 份 · 首次同步会自动保留基线$/,
    (m) => `${m[1]}/${m[2]} snapshots · the first sync keeps a baseline automatically`,
  ],
  [
    /^注入 (\d+) 次 · 工具调用 (\d+) 次$/,
    (m) => `${m[1]}${countUnit(m[1], " 次", "prompt injection", "prompt injections")} · ${m[2]}${countUnit(m[2], " 次", "tool call", "tool calls")}`,
  ],
  // ── Verdict / attention reasons ──────────────────────────────────────────
  [
    /^体检有 (\d+) 项未通过$/,
    (m) => `Checkup has ${plural(m[1], "failed item")}`,
  ],
  [
    /^体检有 (\d+) 项需关注$/,
    (m) => `Checkup has ${plural(m[1], "item")} needing attention`,
  ],
  [
    /^上次同步失败：([\s\S]+)$/,
    (m) => `Last sync failed: ${localizeErrorText(m[1])}`,
  ],
  [
    /^最近一次注入报错：([\s\S]+)$/,
    (m) => `Last injection error: ${m[1]}`,
  ],
  [
    /^场景配方中有 (\d+) 条标准已不在仓库$/,
    (m) => `${plural(m[1], "standard")} in the context recipe are no longer in the repository`,
  ],
  [
    /^同步、注入与体检均正常，场景配方「(.+?)」有 (\d+) 条标准自动注入。$/,
    (m) => `Sync, injection, and checkup are all healthy; context recipe “${localizeName(m[1])}” auto-injects ${plural(m[2], "standard")}.`,
  ],
  // ── Recipe warnings (from resolveActiveRecipe) ───────────────────────────
  [
    /^配方「(.+?)」所选标准都不在当前清单中，已回退为全局注入设置。?$/,
    (m) => `All standards selected by recipe “${localizeName(m[1])}” are missing from the current catalog; fell back to global injection settings`,
  ],
  [
    /^配方「(.+?)」有 (\d+) 条标准不在当前清单中：([\s\S]+?)。?$/,
    (m) => `Recipe “${localizeName(m[1])}” has ${plural(m[2], "standard")} not in the current catalog: ${m[3].split("、").join(", ")}`,
  ],
  [
    /^配方「(.+?)」有 (\d+) 条所选标准缺少有效英文 prompt，不会进入自动注入；请补充 prompt 或改选标准。?$/,
    (m) => `Recipe “${localizeName(m[1])}” has ${plural(m[2], "selected standard")} without a valid English prompt; they will not be auto-injected. Add a prompt or choose other standards`,
  ],
];

const INSIGHT_RULES = [
  // Gaps.
  [/^「(.+?)」缺少负责人$/, (m) => `“${m[1]}” has no owner`],
  [/^「(.+?)」缺少验收清单$/, (m) => `“${m[1]}” has no verification checklist`],
  [/^「(.+?)」声明的场景层没有匹配规则$/, (m) => `“${m[1]}” declares the workspace layer but has no match rule`],
  [/^可能重复：(.+?) × (.+)$/, (m) => `Possible duplicate: ${m[1]} × ${m[2]}`],
  [/^可能冲突：(.+?) × (.+)$/, (m) => `Possible conflict: ${m[1]} × ${m[2]}`],
  [
    /^([\s\S]+?)（相似度 (\d+)%）。建议合并为一条权威规范，或明确两条的适用边界。$/,
    (m) => `${translate(m[1])} (${m[2]}% similarity). Merge into one authoritative standard or clarify where each applies.`,
  ],
  [
    /^([\s\S]+?)（主题重合度 (\d+)%）。请核对一条是否要求「做」、另一条要求「不做」同一件事，并统一表述或限定条件。$/,
    (m) => `${translate(m[1])} (${m[2]}% topic overlap). Check whether one requires doing and the other forbids the same action, then align wording or narrow the scope.`,
  ],
  [/^有 (\d+) 次规范检索没有命中$/, (m) => `${plural(m[1], "standards search")} returned no hit`],
  [/^(\d+) 条已启用规范被预算挤出$/, (m) => `${plural(m[1], "enabled standard")} pushed out by the budget`],
  [
    /^包括 (.+?)。可在注入实验室调高预算，或把低频规范改为按需。$/,
    (m) => `Includes ${localizeTitleList(m[1])}. Raise the budget in the Injection Lab or move low-frequency standards to on-demand.`,
  ],
  [/^(\d+) 条按需规范尚未被读取过$/, (m) => `${plural(m[1], "on-demand standard")} never read yet`],
  [
    /^如 (.+?)。若长期没人查阅，考虑把规则改写成更易检索的关键词，或调整激活层。$/,
    (m) => `E.g. ${localizeTitleList(m[1])}. If nobody checks them over time, rewrite the rules with more searchable keywords or adjust their activation layer.`,
  ],
  // Suggestions.
  [/^合并或区分 (\d+) 组可能重复的标准$/, (m) => `Merge or distinguish ${plural(m[1], "pair")} of possibly duplicate standards`],
  [/^人工核对 (\d+) 组可能冲突的标准$/, (m) => `Manually check ${plural(m[1], "pair")} of possibly conflicting standards`],
];

const DOCTOR_RULES = [
  // ── Connection & credentials ─────────────────────────────────────────────
  [
    /^(\S+)\/(\S+) · (跟随默认分支|固定分支 (.+))$/,
    (m) => `${m[1]}/${m[2]} · ${m[3] === "跟随默认分支" ? "tracks the default branch" : `pinned to branch ${m[4]}`}`,
  ],
  [/^尚未配置 owner\/repo。$/, () => "No owner/repo configured yet."],
  [
    /^已连接 (.+?) · (公开仓库|私有仓库)( · 已归档)?$/,
    (m) => `Connected to ${m[1]} · ${m[2] === "公开仓库" ? "public repository" : "private repository"}${m[3] ? " · archived" : ""}`,
  ],
  [
    /^实际读取 (.+?)（默认分支 (.+?)）(；当前固定分支，不会自动跟随默认分支变化|；已跟随默认分支)$/,
    (m) => `Reading ${m[1]} (default branch ${m[2]})${m[3].startsWith("；当前固定") ? "; pinned to a fixed branch, so default-branch changes are not followed" : "; following the default branch"}`,
  ],
  [/^实际读取 (.+)$/, (m) => `Reading ${m[1]}`],
  [
    /^\.onboard-sync\.json 解析失败：(.+)$/,
    (m) => `.onboard-sync.json failed to parse: ${localizeErrorText(m[1])}`,
  ],
  [/^清单合法，显式登记 (\d+) 条标准$/, (m) => `Manifest is valid and explicitly registers ${plural(m[1], "standard")}`],
  [
    /^(\d+)(?: \/ (\d+))? 次剩余(?: · 重置于 (.+))?$/,
    (m) => `${m[1]}${m[2] ? ` / ${m[2]}` : ""} requests remaining${m[3] ? ` · resets at ${localizeTimeText(m[3])}` : ""}`,
  ],
  [
    /^(凭据无效或权限不足|找不到仓库或分支|GitHub API 速率受限|网络无法连接 GitHub|GitHub 服务暂时不可用|仓库或分支配置无效|探测被取消|GitHub 响应异常|连接失败)：([\s\S]+)$/,
    (m) => `${PHRASES.get(m[1]) ?? m[1]}: ${m[2]}`,
  ],
  // ── Sync & data ──────────────────────────────────────────────────────────
  [
    /^来自 GitHub 实时快照 · revision (\S+) · 缓存 (\d+) 条标准$/,
    (m) => `Live GitHub snapshot · revision ${m[1]} · ${plural(m[2], "standard")} cached`,
  ],
  [
    /^([\s\S]+) · 已连续失败 (\d+) 次 · 上次成功 (.+)$/,
    (m) => `${localizeErrorText(m[1])} · failed ${m[2]} times in a row · last success ${localizeTimeText(m[3])}`,
  ],
  [
    /^([\s\S]+) · 已连续失败 (\d+) 次$/,
    (m) => `${localizeErrorText(m[1])} · failed ${m[2]} times in a row`,
  ],
  [
    /^([\s\S]+) · 上次成功 (.+)$/,
    (m) => `${localizeErrorText(m[1])} · last success ${localizeTimeText(m[2])}`,
  ],
  [
    /^(.+?) 成功 · (当前正在刷新|当前空闲)$/,
    (m) => `${localizeTimeText(m[1])} succeeded · ${m[2] === "当前正在刷新" ? "refreshing now" : "idle now"}`,
  ],
  [
    /^(.+?)前更新( · 刷新间隔 (\d+) 秒)?( · 已暂停自动刷新)?$/,
    (m) => `${localizeDuration(m[1])} ago${m[2] ? ` · refresh interval ${m[3]} s` : ""}${m[4] ? " · auto-refresh paused" : ""}`,
  ],
  [/^自动刷新已暂停(，不会在后台拉取团队更新)?。$/, (m) => `Auto-refresh is paused${m[1] ? "; no team updates are pulled in the background" : ""}.`],
  [/^每 (.+?) 自动刷新( · 下次约 (.+))?$/, (m) => `Auto-refresh every ${localizeDuration(m[1])}${m[2] ? ` · next around ${localizeTimeText(m[3])}` : ""}`],
  [/^显式清单登记 (\d+) 条；缓存 (\d+) 条标准$/, (m) => `Manifest explicitly registers ${plural(m[1], "standard")}; ${m[2]} standards cached`],
  [
    /^自动发现模式：读取 standards\/\*\.md（缓存 (\d+) 条）；新增未登记文件也会出现$/,
    (m) => `Auto-discovery mode: reads standards/*.md (${m[1]} cached); newly added unregistered files appear too`,
  ],
  [
    /^(\d+) 条警告：([\s\S]+?)( …)?$/,
    (m) => `${plural(m[1], "warning")}: ${m[2]}${m[3] ? " …" : ""}`,
  ],
  // ── Injection & context ──────────────────────────────────────────────────
  [
    /^注入失败：([\s\S]+)$/,
    (m) => `Injection failed: ${m[1]}`,
  ],
  [
    /^(\d+) \/ (\d+) 字符 · 已纳入 (\d+) 条 · 因预算未纳入 (\d+) 条$/,
    (m) => `${m[1]} / ${m[2]} chars · ${m[3]} included · ${m[4]} excluded by budget`,
  ],
  [
    /^(\d+) \/ (\d+) 字符 · 已纳入 (\d+) 条，接近上限$/,
    (m) => `${m[1]} / ${m[2]} chars · ${m[3]} included, near the limit`,
  ],
  [
    /^(\d+) \/ ([^ ]+) 字符 · 已纳入 (\d+) 条，未触发截断$/,
    (m) => `${m[1]} / ${m[2]} chars · ${m[3]} included, no truncation`,
  ],
  [/^缓存 (\d+) 条 · 启用 (\d+) 条 · 按需读取（manual）(\d+) 条$/, (m) => `${m[1]} cached · ${m[2]} enabled · ${m[3]} on-demand (manual)`],
  [/^缺少工具：(.+)$/, (m) => `Missing tools: ${m[1].split("、").join(", ")}`],
  [
    /^已注册 (onboard_list \/ onboard_get \/ onboard_search \/ onboard_sync)( 等 (\d+) 个工具)?$/,
    (m) => `Registered ${m[1]}${m[3] ? ` and ${m[3]} tools in total` : ""}`,
  ],
  [
    /^(\d+) 个活动工作区 · 匹配 (\d+) 条场景规则 · 因预算省略 (\d+) 条$/,
    (m) => `${plural(m[1], "active workspace")} · ${m[2]} workspace rules matched · ${m[3]} omitted by budget`,
  ],
  [
    /^(\d+) 个活动工作区 · 匹配 (\d+) 条场景规则 · 合并预算使用 (\d+) 字符(（场景层上限 (\d+)）)?$/,
    (m) => `${plural(m[1], "active workspace")} · ${m[2]} workspace rules matched · merged budget uses ${m[3]} chars${m[5] ? ` (contextual layer cap ${m[5]})` : ""}`,
  ],
  // ── Authoring & permissions ──────────────────────────────────────────────
  [
    /^本地草稿 (\d+) 份：未提交 (\d+) · 开放 PR (\d+) · 已合并 (\d+) · 已关闭 (\d+)$/,
    (m) => `${plural(m[1], "local draft")}: ${m[2]} unsubmitted · ${m[3]} open PRs · ${m[4]} merged · ${m[5]} closed`,
  ],
  [
    /^(\d+) 个草稿 PR 等待审阅（(.+)）$/,
    (m) => `${plural(m[1], "draft PR")} awaiting review (${m[2].split("、").join(", ")})`,
  ],
  // ── Local history ────────────────────────────────────────────────────────
  [
    /^(\d+) \/ (\d+) 条 · (.+?) → (.+?) · 最新：(.+?)(?:（([A-Za-z0-9_-]+)）)?$/,
    (m) => `${m[1]} / ${m[2]} snapshots · ${localizeTimeText(m[3])} → ${localizeTimeText(m[4])} · latest: ${localizeSnapshotLabel(m[5])}${m[6] ? ` (${localizeKindLabel(m[6]) ?? m[6]})` : ""}`,
  ],
  [
    /^当前工作副本来自本机快照 (.+?)(?:（(.+?)）)?；下一次同步会用 GitHub 最新 revision 覆盖当前副本。$/,
    (m) => `The current working copy came from local snapshot ${m[1]}${m[2] ? ` (${localizeTimeText(m[2])})` : ""}; the next sync will overwrite it with the latest GitHub revision.`,
  ],
  [
    /^当前工作副本在 (.+?) 被本机快照恢复过；下一次同步会用 GitHub 最新 revision 覆盖当前副本。$/,
    (m) => `The current working copy was restored from a local snapshot at ${localizeTimeText(m[1])}; the next sync will overwrite it with the latest GitHub revision.`,
  ],
];

// Keep "尚未配置 owner/repo。" and similar exact strings in one table.
const EXTRA_RULES = [
  ["尚未配置 owner/repo。", "No owner/repo configured yet."],
  [
    "注入开关已关闭，标准不会进入会话上下文",
    "Injection is off; standards will not enter the session context",
  ],
  [
    "还没有团队标准快照。配置仓库并完成首次同步，标准才会进入会话上下文。",
    "No team standards snapshot yet. Configure the repository and complete the first sync to bring standards into the session context.",
  ],
];

const RULES = [...DELIVERY_RULES, ...INSIGHT_RULES, ...DOCTOR_RULES].map(([pattern, format]) => [pattern, format]);

/** Translate one host-authored string/template; unknown text passes through. */
export function localizeText(value) {
  if (!isEnglish() || typeof value !== "string" || !value) return value;
  if (!/[\u3400-\u9fff]/.test(value)) return value;
  if (PHRASES.has(value)) return PHRASES.get(value);
  for (const [literal, replacement] of EXTRA_RULES) {
    if (value === literal) return replacement;
  }
  for (const [pattern, format] of RULES) {
    const match = pattern.exec(value);
    if (match) return format(match);
  }
  return value;
}

function translate(value) {
  return localizeText(value);
}

// ---------------------------------------------------------------------------
// Delivery Health payloads
// ---------------------------------------------------------------------------

export function localizeVerdict(verdict) {
  if (!isEnglish() || !isObject(verdict)) return verdict;
  const reasons = mapList(verdict.reasons, (reason) => localizeText(reason));
  let summary = localizeText(verdict.summary);
  if (Array.isArray(reasons) && reasons.length) {
    summary = `${reasons.join("; ")}.`;
  }
  return {
    ...verdict,
    label: localizeText(verdict.label),
    summary,
    reasons,
  };
}

export function localizeSetupGuide(guide) {
  if (!isEnglish() || !isObject(guide)) return guide;
  return {
    ...guide,
    steps: mapList(guide.steps, (step) =>
      isObject(step)
        ? {
            ...step,
            title: localizeText(step.title),
            detail: localizeText(step.detail),
            action: isObject(step.action)
              ? { ...step.action, label: localizeText(step.action.label) }
              : step.action,
          }
        : step
    ),
  };
}

export function localizeChecklist(items) {
  if (!isEnglish() || !Array.isArray(items)) return items;
  return items.map((item) =>
    isObject(item)
      ? { ...item, label: localizeText(item.label), detail: localizeText(item.detail) }
      : item
  );
}

function localizeInsights(insights) {
  if (!isEnglish() || !isObject(insights)) return insights;
  return {
    ...insights,
    totals: isObject(insights.totals) ? { ...insights.totals } : insights.totals,
    coverage: isObject(insights.coverage) ? { ...insights.coverage } : insights.coverage,
    privacy: isObject(insights.privacy) ? { ...insights.privacy } : insights.privacy,
    gaps: mapList(insights.gaps, (gap) =>
      isObject(gap) ? { ...gap, title: localizeText(gap.title), detail: localizeText(gap.detail) } : gap
    ),
    suggestions: mapList(insights.suggestions, (item) =>
      isObject(item)
        ? {
            ...item,
            title: localizeText(item.title),
            detail: localizeText(item.detail),
            action: isObject(item.action)
              ? { ...item.action, label: localizeText(item.action.label) }
              : item.action,
          }
        : item
    ),
  };
}

function localizeDoctorSummary(doctor) {
  if (!isEnglish() || !isObject(doctor)) return doctor;
  return {
    ...doctor,
    overallLabel: localizeText(doctor.overallLabel),
    summary: isObject(doctor.summary) ? { ...doctor.summary } : doctor.summary,
    sections: mapList(doctor.sections, (section) =>
      isObject(section) ? { ...section, title: localizeText(section.title) } : section
    ),
  };
}

function localizeRecipeSummary(recipe) {
  if (!isEnglish() || !isObject(recipe)) return recipe;
  return {
    ...recipe,
    activeName: typeof recipe.activeName === "string" ? localizeName(recipe.activeName) : recipe.activeName,
    warning: typeof recipe.warning === "string" ? localizeText(recipe.warning) : recipe.warning,
  };
}

function localizeDeliveryHistory(history) {
  if (!isEnglish() || !isObject(history)) return history;
  return {
    ...history,
    latest: isObject(history.latest)
      ? { ...history.latest, label: localizeSnapshotLabel(history.latest.label) }
      : history.latest,
  };
}

export function localizeDeliveryReport(report) {
  if (!isEnglish() || !isObject(report)) return report;
  return {
    ...report,
    repository: isObject(report.repository) ? { ...report.repository } : report.repository,
    injection: isObject(report.injection)
      ? {
          ...report.injection,
          promptError: typeof report.injection.promptError === "string"
            ? localizeErrorText(report.injection.promptError)
            : report.injection.promptError,
          budget: isObject(report.injection.budget) ? { ...report.injection.budget } : report.injection.budget,
        }
      : report.injection,
    guide: localizeSetupGuide(report.guide),
    verdict: localizeVerdict(report.verdict),
    checklist: localizeChecklist(report.checklist),
    doctor: localizeDoctorSummary(report.doctor),
    insights: localizeInsights(report.insights),
    recipes: localizeRecipeSummary(report.recipes),
    history: localizeDeliveryHistory(report.history),
    boundaries: mapList(report.boundaries, (boundary) => localizeText(boundary)),
  };
}

// ── Markdown rendering in English (mirrors the host renderers) ─────────────

function escapeMd(value) {
  return text(value)
    .replace(/\r?\n/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/([\\`*_\[\]|~])/g, "\\$1")
    .replace(/[()]/g, "\\$&");
}

function escapeInline(value) {
  return text(value).replace(/\s+/g, " ").trim().slice(0, 500).replace(/\|/g, "\\|");
}

function shortRevision(value) {
  const rev = text(value).trim();
  return rev ? rev.slice(0, 10) : "—";
}

function whenLabel(value) {
  const ms = Date.parse(text(value));
  if (!Number.isFinite(ms)) return "—";
  return `${new Date(ms).toISOString().replace("T", " ").slice(0, 16)} UTC`;
}

function deliveryRepoLabel(repository) {
  const owner = text(repository?.owner).trim();
  const repo = text(repository?.repo).trim();
  if (!owner || !repo) return "No repository configured";
  const ref = text(repository?.ref).trim();
  return `${owner}/${repo}${ref && ref !== "auto" ? `@${ref}` : ""}`;
}

function toneWord(tone) {
  if (tone === "ok") return "Passed";
  if (tone === "warn") return "Attention";
  if (tone === "error") return "Failed";
  return "—";
}

/** Render the localized Delivery Health report as English Markdown. */
export function renderLocalizedReleaseMarkdown(report) {
  const r = isObject(report) ? report : {};
  const verdict = isObject(r.verdict) ? r.verdict : {};
  const lines = [];
  lines.push("# Onboard Sync Delivery Health Report", "");
  lines.push(`- Generated at: ${escapeMd(r.generatedAt ?? "—")}`);
  lines.push(`- Version: v${escapeMd(text(r.version).replace(/^v/, "") || "unknown")}`);
  lines.push(
    `- Repository: ${escapeMd(deliveryRepoLabel(r.repository))}${r.repository?.revision ? ` · rev ${escapeMd(shortRevision(r.repository.revision))}` : ""}`
  );
  lines.push(`- Verdict: **${escapeMd(verdict.label ?? "—")}** — ${escapeMd(verdict.summary ?? "")}`);
  lines.push("");

  lines.push("## Setup Guide", "");
  if (r.guide?.steps?.length) {
    for (const step of r.guide.steps) {
      lines.push(`- [${step.done ? "x" : " "}] ${step.index}. **${escapeMd(step.title)}** — ${escapeMd(step.detail)}`);
    }
    lines.push("");
    if (r.guide.complete) {
      lines.push(`- All four setup steps are complete (${r.guide.done}/${r.guide.total}).`);
    } else {
      const nextTitle = r.guide.steps.find((step) => step.key === r.guide.next)?.title ?? "—";
      lines.push(`- ${r.guide.done}/${r.guide.total} steps done; next: ${escapeMd(nextTitle)}.`);
    }
  } else {
    lines.push("- No guide data yet.");
  }
  lines.push("");

  lines.push("## Core Checklist", "", "| Check | Result | Details |", "| --- | --- | --- |");
  for (const item of Array.isArray(r.checklist) ? r.checklist : []) {
    lines.push(`| ${escapeMd(item.label)} | ${toneWord(item.tone)} | ${escapeMd(item.detail)} |`);
  }
  lines.push("");

  lines.push("## Checkup Summary", "");
  if (r.doctor?.checkedAt || r.doctor?.overall) {
    lines.push(`- Last checkup: ${escapeMd(whenLabel(r.doctor.checkedAt))} · ${escapeMd(r.doctor.overallLabel)}`);
    if (r.doctor.summary) {
      lines.push(
        `- Results: ${r.doctor.summary.pass} passed · ${r.doctor.summary.warn} need attention · ${r.doctor.summary.fail} failed · ${r.doctor.summary.skip} skipped`
      );
    }
    if (r.doctor.sections?.length) {
      lines.push("", "| Group | Passed | Attention | Failed | Skipped |", "| --- | --- | --- | --- | --- |");
      for (const section of r.doctor.sections) {
        lines.push(
          `| ${escapeMd(section.title)} | ${section.counts.pass} | ${section.counts.warn} | ${section.counts.fail} | ${section.counts.skip} |`
        );
      }
    }
  } else {
    lines.push("- Checkup has not been run yet.");
  }
  lines.push("");

  lines.push("## Team Insights (local only)", "");
  if (r.insights?.hasActivity) {
    const t = r.insights.totals;
    const c = r.insights.coverage;
    lines.push(`- Window: ${escapeMd(whenLabel(r.insights.since))} to now`);
    lines.push(
      `- Injections: ${t.promptRenders} · avg ${t.avgPromptChars} chars · over budget ${t.truncatedRenders} · omitted ${t.omitted}`
    );
    lines.push(
      `- Tool calls: ${t.toolCalls} (list ${t.toolLists} / get ${t.toolGets} / search ${t.toolSearches}) · search misses ${t.searchMisses}`
    );
    lines.push(
      `- Coverage: of ${c.total} standards, ${c.active} active, ${c.read} read only, ${c.searched} search hits, ${c.budget} over budget, ${c.disabled} disabled, ${c.silent} not yet reached; ${c.injectedStandards} injected, ${c.readStandards} read`
    );
    if (r.insights.gaps?.length) {
      lines.push("", "Improvement opportunities:", "");
      for (const gap of r.insights.gaps.slice(0, 6)) {
        lines.push(`- **${escapeMd(gap.title)}** — ${escapeMd(gap.detail)}`);
      }
      if (r.insights.gaps.length > 6) {
        lines.push(`- …${r.insights.gaps.length - 6} more in the JSON report.`);
      }
    }
    if (r.insights.suggestions?.length) {
      lines.push("", "Suggested actions:", "");
      for (const suggestion of r.insights.suggestions.slice(0, 4)) {
        lines.push(`- **${escapeMd(suggestion.title)}** — ${escapeMd(suggestion.detail)}`);
      }
    }
  } else {
    lines.push(
      "- No local insight data yet. Start a real session or have the Agent call onboard_list / onboard_get / onboard_search, and coverage and trends will accumulate here."
    );
  }
  lines.push("");

  lines.push("## Context Recipes", "");
  if (r.recipes?.applied) {
    const injectable = r.recipes.injectableCount ?? r.recipes.validCount ?? 0;
    const selected = r.recipes.selectedCount ?? 0;
    const countText =
      injectable === selected
        ? plural(selected, "standard")
        : `${injectable} injectable standard${injectable === 1 ? "" : "s"} (${selected} selected)`;
    const missing = r.recipes.missingCount ? ` · ${r.recipes.missingCount} no longer in the repository` : "";
    const warning = r.recipes.warning ? ` · ${escapeMd(r.recipes.warning)}` : "";
    lines.push(
      `- Active: ${escapeMd(localizeName(r.recipes.activeName) ?? "Untitled recipe")} · ${countText} (always ${r.recipes.alwaysCount} · matching ${r.recipes.matchingCount})${missing}${warning}`
    );
    if (r.recipes.maxChars || r.recipes.contextualMaxChars) {
      lines.push(
        `- Budget: resident ${r.recipes.maxChars ?? "inherited"} chars · contextual layer ${r.recipes.contextualMaxChars ?? "inherited"} chars`
      );
    }
  } else if (r.recipes?.total) {
    lines.push(`- ${plural(r.recipes.total, "recipe")} exist, none is active; auto-injection uses global settings.`);
  } else {
    lines.push("- No context recipe created yet.");
  }
  lines.push("");

  lines.push("## Local History", "");
  lines.push(
    `- Snapshots: ${r.history?.count ?? 0}/${r.history?.limit ?? 24}${r.history?.latest ? ` · latest “${escapeMd(r.history.latest.label)}” · ${escapeMd(whenLabel(r.history.latest.at))}` : ""}`
  );
  if (r.history?.restoredFrom) {
    lines.push(
      "- The current working copy was restored from a local snapshot; the next sync will revalidate the remote and update when content changes."
    );
  }
  lines.push("");

  lines.push("## Boundaries & Privacy", "");
  for (const boundary of Array.isArray(r.boundaries) ? r.boundaries : []) {
    lines.push(`- ${escapeMd(boundary)}`);
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * Localize a `deliveryReport` RPC result: both the structured report and the
 * Markdown that the page displays/copies/downloads.
 */
export function localizeDeliveryResponse(result) {
  if (!isEnglish() || !isObject(result)) return result;
  if (!isObject(result.report)) {
    return { ...result };
  }
  const report = localizeDeliveryReport(result.report);
  return {
    ...result,
    report,
    markdown: renderLocalizedReleaseMarkdown(report),
  };
}

// ---------------------------------------------------------------------------
// Doctor & Time Machine payloads
// ---------------------------------------------------------------------------

function sectionChecks(section) {
  return mapList(section?.checks, (check) =>
    isObject(check)
      ? {
          ...check,
          label: localizeText(check.label),
          statusLabel: localizeText(check.statusLabel),
          detail: localizeText(check.detail),
          hint: localizeText(check.hint),
        }
      : check
  );
}

/**
 * Localize a `doctorRun` report: section titles/hints, every check's
 * label/status/detail/hint, the overall label, and the Markdown report.
 */
export function localizeDoctor(report) {
  if (!isEnglish() || !isObject(report)) return report;
  const localized = {
    ...report,
    overallLabel: localizeText(report.overallLabel),
    summary: isObject(report.summary) ? { ...report.summary } : report.summary,
    repository: isObject(report.repository) ? { ...report.repository } : report.repository,
    sections: mapList(report.sections, (section) =>
      isObject(section)
        ? {
            ...section,
            title: localizeText(section.title),
            hint: localizeText(section.hint),
            checks: sectionChecks(section),
          }
        : section
    ),
  };
  localized.reportMarkdown = renderLocalizedDoctorMarkdown(localized);
  return localized;
}

/** Render the localized doctor report as English Markdown. */
export function renderLocalizedDoctorMarkdown(report) {
  const r = isObject(report) ? report : {};
  const summary = isObject(r.summary) ? r.summary : { pass: 0, warn: 0, fail: 0, skip: 0 };
  const overall = isObject(r.overall) ? r.overall : { label: r.overallLabel ?? "—" };
  const repository = r.repository ?? {};
  const lines = [];
  lines.push("# Onboard Sync Checkup Report", "");
  lines.push(`- Generated at: ${escapeInline(r.checkedAt)}`);
  lines.push(
    `- Repository: ${repository?.owner && repository?.repo ? `${repository.owner}/${repository.repo} @ ${repository.ref || "auto"}` : "Not configured"}`
  );
  lines.push(
    `- Verdict: ${escapeInline(overall.label ?? r.overallLabel)} (${summary.pass} passed · ${summary.warn} attention · ${summary.fail} failed · ${summary.skip} skipped)`
  );
  lines.push("");
  for (const section of Array.isArray(r.sections) ? r.sections : []) {
    lines.push(`## ${section.title}`);
    for (const item of Array.isArray(section.checks) ? section.checks : []) {
      const icon = { pass: "✅", warn: "⚠️", fail: "❌", skip: "⏭️" }[item.status] ?? "•";
      lines.push(`- ${icon} **${escapeInline(item.label)}**: ${escapeInline(item.detail)}`);
      if (item.hint) lines.push(`  - Suggestion: ${escapeInline(item.hint)}`);
    }
    lines.push("");
  }
  lines.push("---");
  lines.push(
    "This report was generated from live local state and one read-only GitHub probe; it contains no tokens, request headers, or full remote responses."
  );
  return lines.join("\n");
}

export function localizeDoctorDiff(diff) {
  if (!isEnglish() || !isObject(diff)) return diff;
  const localizeEntries = (entries) =>
    mapList(entries, (entry) => (isObject(entry) ? { ...entry, label: localizeText(entry.label) } : entry));
  return {
    ...diff,
    changed: localizeEntries(diff.changed),
    fixed: localizeEntries(diff.fixed),
    regressed: localizeEntries(diff.regressed),
    removed: localizeEntries(diff.removed),
  };
}

/** Localize a `doctorRun` RPC result (`report` + `diff`); `previousAt` is data. */
export function localizeDoctorResponse(result) {
  if (!isEnglish() || !isObject(result)) return result;
  return {
    ...result,
    report: isObject(result.report) ? localizeDoctor(result.report) : result.report,
    diff: isObject(result.diff) ? localizeDoctorDiff(result.diff) : result.diff,
  };
}

// ── Time Machine (snapshots, fields, config diffs) ─────────────────────────

const CONFIG_LABELS = new Map([
  ["自动刷新间隔", "Auto-refresh interval"],
  ["自动刷新", "Auto-refresh"],
  ["上下文注入", "Context injection"],
  ["常驻注入预算", "Resident injection budget"],
  ["场景注入预算", "Contextual injection budget"],
]);

const FIELD_LABELS = new Map([
  ["标识", "ID"],
  ["标题", "Title"],
  ["摘要", "Summary"],
  ["常驻规则", "Resident rule"],
  ["分类", "Category"],
  ["优先级", "Priority"],
  ["触发方式", "Activation"],
  ["负责人", "Owner"],
  ["标签", "Tags"],
  ["适用目录", "Workspaces"],
  ["检查点", "Checks"],
  ["版本", "Version"],
  ["更新日期", "Updated"],
]);

function localizeConfigLabel(label) {
  if (typeof label !== "string") return label;
  return CONFIG_LABELS.get(label) ?? localizeText(label);
}

function localizeConfigValue(key, value) {
  if (typeof value !== "string") return value;
  if (key === "refreshIntervalSeconds") {
    const match = /^(\d+) 秒$/.exec(value);
    if (match) return `${match[1]} seconds`;
  }
  if (key === "injection.maxChars" || key === "injection.contextualMaxChars") {
    const match = /^(\d+) 字符$/.exec(value);
    if (match) return `${match[1]} chars`;
  }
  if (key === "paused") {
    if (value === "已暂停") return "Paused";
    if (value === "运行中") return "Running";
  }
  if (key === "injection.enabled") {
    if (value === "开启") return "On";
    if (value === "关闭") return "Off";
  }
  return localizeText(value);
}

const OVERRIDE_SEGMENTS = new Map([
  ["无覆盖", "No override"],
  ["启用", "Enabled"],
  ["停用", "Disabled"],
  ["常驻", "Always"],
  ["项目触发", "Workspace match"],
  ["按需", "On demand"],
]);

function localizeOverrideLabel(label) {
  if (typeof label !== "string") return label;
  if (OVERRIDE_SEGMENTS.has(label)) return OVERRIDE_SEGMENTS.get(label);
  const parts = label.split(" · ");
  if (!parts.some((part) => OVERRIDE_SEGMENTS.has(part))) return localizeText(label);
  return parts.map((part) => OVERRIDE_SEGMENTS.get(part) ?? localizeText(part)).join(" · ");
}

function localizeFieldLabel(label) {
  if (typeof label !== "string") return label;
  return FIELD_LABELS.get(label) ?? localizeText(label);
}

export function localizeHistoryEntry(entry) {
  if (!isEnglish() || !isObject(entry)) return entry;
  return {
    ...entry,
    label: localizeSnapshotLabel(entry.label),
    kindLabel: localizeKindLabel(entry.kind, entry.kindLabel),
    settings: isObject(entry.settings) ? { ...entry.settings } : entry.settings,
  };
}

/** Localize the `history` array rendered by the Doctor & Time Machine view. */
export function localizeHistoryEntries(entries) {
  if (!isEnglish() || !Array.isArray(entries)) return entries;
  return entries.map((entry) => localizeHistoryEntry(entry));
}

/**
 * Localize a `historyCompare` comparison: snapshot metadata, per-field labels
 * for updated standards, and settings-diff labels/values. Standard titles,
 * bodies, ids, and paths are data and are preserved verbatim.
 */
export function localizeComparison(comparison) {
  if (!isEnglish() || !isObject(comparison)) return comparison;
  const config = isObject(comparison.config) ? comparison.config : null;
  const copyItem = (item) => (isObject(item) ? { ...item } : item);
  return {
    ...comparison,
    added: mapList(comparison.added, copyItem),
    removed: mapList(comparison.removed, copyItem),
    updated: mapList(comparison.updated, (item) =>
      isObject(item)
        ? {
            ...item,
            fields: mapList(item.fields, (field) =>
              isObject(field) ? { ...field, label: localizeFieldLabel(field.label ?? field.key) } : field
            ),
            body: isObject(item.body) ? { ...item.body } : item.body,
          }
        : item
    ),
    config: config
      ? {
          ...config,
          changes: mapList(config.changes, (change) =>
            isObject(change)
              ? {
                  ...change,
                  label: localizeConfigLabel(change.label),
                  before: localizeConfigValue(change.key, change.before),
                  after: localizeConfigValue(change.key, change.after),
                }
              : change
          ),
          overrides: mapList(config.overrides, (override) =>
            isObject(override)
              ? {
                  ...override,
                  beforeLabel: localizeOverrideLabel(override.beforeLabel),
                  afterLabel: localizeOverrideLabel(override.afterLabel),
                }
              : override
          ),
        }
      : config,
    summary: isObject(comparison.summary) ? { ...comparison.summary } : comparison.summary,
  };
}

/** Localize a `historyCompare` RPC result (`before`, `after`, `comparison`). */
export function localizeHistoryCompareResponse(answer) {
  if (!isEnglish() || !isObject(answer)) return answer;
  return {
    ...answer,
    before: localizeHistoryEntry(answer.before),
    after: localizeHistoryEntry(answer.after),
    comparison: localizeComparison(answer.comparison),
  };
}
