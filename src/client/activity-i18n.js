// English rendering for host-generated activity messages and error hints.
//
// Activity messages are produced and persisted by the host in Chinese
// (`this.addActivity(...)` in src/host/onboard.js). They are not part of the
// client translation table, so English clients re-render them here on read.
// The persisted message stays the source of truth: unknown messages pass
// through untouched, and every embedded value (repository refs, titles,
// names, counts, revisions, file paths, arbitrary errors) is carried into the
// English sentence verbatim.

import { getLanguage } from "./i18n.js";

function quantity(count, singular, plural = `${singular}s`) {
  return `${count} ${Number(count) === 1 ? singular : plural}`;
}

function sentence(value) {
  const text = String(value ?? "");
  return /[.!?。！？]$/.test(text) ? text : `${text}.`;
}

function errorSentence(prefix, detail) {
  const text = String(detail ?? "");
  return text ? `${prefix}: ${sentence(text)}` : `${prefix}.`;
}

function backupPath(value) {
  return value === "未知路径" ? "unknown path" : value;
}

// ---------------------------------------------------------------------------
// Source error messages and hints (GitHub transport + validation)
// ---------------------------------------------------------------------------

const ACTION_EXACT_EN = new Map([
  ["读取 GitHub 响应", "read the GitHub response"],
  ["读取仓库信息", "read repository info"],
  ["读取仓库文件树", "read the repository file tree"],
  ["读取 Pull Requests", "list Pull Requests"],
  ["读取目标分支", "read the target branch"],
  ["读取 PR 文件树", "read the PR file tree"],
  ["创建提交分支", "create the submission branch"],
  ["创建 Pull Request", "create the Pull Request"],
  ["清理失败的提交分支", "clean up the failed submission branch"]
]);

const ACTION_RULES = [
  [/^读取 PR #(\d+) 的文件$/, (number) => `read the files of PR #${number}`],
  [/^读取 PR #(\d+)$/, (number) => `read PR #${number}`],
  [/^读取 (.+)$/, (path) => `read ${path}`],
  [/^写入 (.+)$/, (path) => `write ${path}`],
  [/^合并 PR #(\d+)$/, (number) => `merge PR #${number}`],
  [/^关闭 PR #(\d+)$/, (number) => `close PR #${number}`],
  [/^清理分支 (.+)$/, (branch) => `clean up branch ${branch}`]
];

function translateAction(action) {
  const exact = ACTION_EXACT_EN.get(action);
  if (exact) return exact;
  for (const [pattern, render] of ACTION_RULES) {
    const match = pattern.exec(action);
    if (match) return render(...match.slice(1));
  }
  return null;
}

const COMMIT_FALLBACK_ZH = "请检查分支是否已存在、内容是否冲突，以及凭据是否有写权限。";

const SOURCE_ERROR_RULES = [
  // Request / transport
  [/^当前运行环境没有可用的 fetch，无法访问 GitHub。$/, () => "No fetch is available in this runtime, so GitHub cannot be accessed."],
  [/^同步已取消。$/, () => "Sync was cancelled."],
  [/^连接 GitHub 超时，请检查网络或代理后重试。$/, () => "Connecting to GitHub timed out; check your network or proxy and try again."],
  [/^无法连接 GitHub：([\s\S]*)$/, (detail) => errorSentence("Unable to connect to GitHub", detail)],
  [
    /^([\s\S]+?)失败：GitHub 返回了无法解析的响应（([\s\S]*)）。$/,
    (action, detail) => {
      const translated = translateAction(action);
      const prefix = translated ? `Failed to ${translated}` : `${action} failed`;
      return `${prefix}: GitHub returned an unparseable response (${detail}).`;
    }
  ],
  [/^GitHub 没有返回 (.+) 的内容。$/, (path) => `GitHub did not return the content of ${path}.`],

  // Repository snapshot validation
  [/^GitHub 文件树响应格式异常。$/, () => "GitHub returned a file-tree response with an unexpected format."],
  [/^仓库文件树过大，GitHub 返回了截断结果，无法安全同步。$/, () => "The repository file tree is too large; GitHub returned a truncated result, so it cannot be synced safely."],
  [/^GitHub 文件树缺少 sha。$/, () => "The GitHub file tree is missing its sha."],
  [
    /^(清单|标准列表)引用的文件不存在或不是普通文件：([\s\S]*)$/,
    (reason, path) =>
      `A file referenced by ${reason === "清单" ? "the manifest" : "the standard list"} does not exist or is not a regular file: ${path}.`
  ],
  [/^标准文件总大小超过 (\d+) 字节上限，请精简仓库。$/, (max) => `Total standard file size exceeds the ${max}-byte limit; trim the repository.`],
  [/^标准文件解码后的总大小超过 (\d+) 字节上限，请精简仓库。$/, (max) => `Total decoded size of standard files exceeds the ${max}-byte limit; trim the repository.`],
  [/^标准文件解码后的总大小 (\d+) 字节，超过 (\d+) 字节上限。$/, (bytes, max) => `Total decoded size of standard files is ${bytes} bytes, exceeding the ${max}-byte limit.`],
  [/^标准文件数量 (\d+) 超过上限 (\d+)。$/, (count, max) => `The number of standard files (${count}) exceeds the limit of ${max}.`],
  [/^清单中的标准路径非法：([\s\S]*)$/, (path) => `Invalid standard path in the manifest: ${path}.`],
  [/^清单引用的标准文件不存在：([\s\S]*)$/, (file) => `A standard file referenced by the manifest does not exist: ${file}.`],
  [/^([\s\S]+?) 解码后大小 (\d+) 字节，超过单文件上限。$/, (path, bytes) => `Decoded size of ${path} is ${bytes} bytes, exceeding the per-file limit.`],
  [/^([\s\S]+?) 大小 (\d+) 字节，超过单文件 (\d+) 字节上限。$/, (path, size, max) => `${path} is ${size} bytes, exceeding the per-file limit of ${max} bytes.`],

  // Pull Request reads
  [/^Pull Request 编号不合法。$/, () => "Invalid Pull Request number."],
  [/^GitHub 返回了无法识别的 Pull Request。$/, () => "GitHub returned an unrecognized Pull Request."],
  [/^GitHub 返回了无法识别的 Pull Request 列表。$/, () => "GitHub returned an unrecognized Pull Request list."],
  [/^GitHub 返回了无法识别的 PR 文件列表。$/, () => "GitHub returned an unrecognized PR file list."],
  [/^GitHub 创建了无法识别的 Pull Request 响应。$/, () => "GitHub returned an unrecognized Pull Request response after creating it."],

  // Merge / close / branch cleanup
  [/^合并需要锁定 PR 的 headSha，当前值不合法。$/, () => "Merging requires locking the PR headSha; the current value is invalid."],
  [/^合并 PR 需要已登录且具备写权限的 GitHub 凭据。$/, () => "Merging a PR requires signed-in GitHub credentials with write permission."],
  [/^GitHub 没有确认合并成功，请刷新 PR 状态后再确认。$/, () => "GitHub did not confirm that the merge succeeded; refresh the PR status and confirm again."],
  [/^关闭 PR 需要已登录且具备写权限的 GitHub 凭据。$/, () => "Closing a PR requires signed-in GitHub credentials with write permission."],
  [/^只允许清理审阅室受管的 onboard\/… 分支。$/, () => "Only Review Room-managed onboard/… branches can be cleaned up."],
  [/^清理分支需要 GitHub 写权限。$/, () => "Cleaning up a branch requires GitHub write permission."],

  // Submitting changes
  [/^提交变更需要已登录且具备写权限的 GitHub 凭据。$/, () => "Submitting changes requires signed-in GitHub credentials with write permission."],
  [/^提交分支名称不合法。$/, () => "Invalid submission branch name."],
  [/^请填写 Pull Request 标题。$/, () => "Please enter a Pull Request title."],
  [/^没有可提交的文件变更。$/, () => "There are no file changes to submit."],
  [/^提交路径不合法：([\s\S]*)$/, (path) => `Invalid submission path: ${path}.`],
  [/^提交文件重复：([\s\S]*)$/, (path) => `Duplicate submission file: ${path}.`],
  [/^([\s\S]+?) 内容为空，无法提交。$/, (path) => `${path} is empty and cannot be submitted.`],
  [/^清单更新参数不合法。$/, () => "Invalid manifest update parameters."],
  [/^GitHub 没有返回目标分支的最新提交。$/, () => "GitHub did not return the latest commit on the target branch."],
  [/^GitHub 没有返回标准清单内容。$/, () => "GitHub did not return the standards manifest content."],
  [/^无法更新标准清单。$/, () => "Unable to update the standards manifest."],
  [/^标准清单更新结果为空，已取消提交。$/, () => "The standards manifest update returned empty; submission was cancelled."],
  [/^标准清单超过单文件大小上限。$/, () => "The standards manifest exceeds the per-file size limit."],

  // HTTP status mapping
  [
    /^GitHub 拒绝了提交（422）：([\s\S]*)$/,
    (message) =>
      message === COMMIT_FALLBACK_ZH
        ? "GitHub rejected the commit (422): check whether the branch already exists, whether the content conflicts, and whether the credentials have write permission."
        : errorSentence("GitHub rejected the commit (422)", message)
  ],
  [/^GitHub 拒绝了请求（422）：请检查分支或 tag 是否存在。$/, () => "GitHub rejected the request (422): check whether the branch or tag exists."],
  [/^GitHub API 速率受限，约 (\d+) 分钟后恢复。$/, (minutes) => `GitHub API rate limit reached; it resets in about ${quantity(minutes, "minute")}.`],
  [/^GitHub API 速率受限，请稍后重试。$/, () => "GitHub API rate limit reached; try again later."],
  [/^GitHub 凭据无效或已过期，无法提交变更。$/, () => "GitHub credentials are invalid or expired; cannot submit changes."],
  [/^GitHub 凭据无效或已过期，无法读取私有仓库。$/, () => "GitHub credentials are invalid or expired; cannot read the private repository."],
  [/^当前 GitHub 凭据没有权限向该仓库提交变更。$/, () => "The current GitHub credentials are not allowed to submit changes to this repository."],
  [/^当前 GitHub 凭据没有权限读取该仓库。$/, () => "The current GitHub credentials are not allowed to read this repository."],
  [/^找不到仓库、分支或文件，或当前凭据无权写入。$/, () => "Repository, branch, or file not found, or the current credentials are not allowed to write."],
  [/^找不到仓库或分支，或当前凭据无权访问。$/, () => "Repository or branch not found, or the current credentials are not allowed to access it."],
  [/^GitHub 服务暂时不可用（HTTP (\d+)），请稍后重试。$/, (status) => `GitHub is temporarily unavailable (HTTP ${status}); try again later.`],
  [/^GitHub 请求失败（HTTP (\d+)）。$/, (status) => `GitHub request failed (HTTP ${status}).`],
  [/^GitHub 请求失败（HTTP (\d+)）：([\s\S]*)$/, (status, message) => errorSentence(`GitHub request failed (HTTP ${status})`, message)],

  // Repository settings validation (core.js)
  [/^仓库地址格式不正确，应为 owner\/repo（例如 kanghelyu\/dsh-onboard-sync-standards）。$/, () => "Invalid repository format; expected owner/repo (for example kanghelyu/dsh-onboard-sync-standards)."],
  [/^GitHub 用户名格式不正确（仅字母、数字与连字符）。$/, () => "Invalid GitHub username format (letters, digits, and hyphens only)."],
  [/^GitHub 仓库名格式不正确。$/, () => "Invalid GitHub repository name format."],
  [/^分支或 tag 名称格式不正确（例如 main、release\/2026.12，或填 auto 自动识别默认分支）。$/, () => "Invalid branch or tag name format (for example main, release/2026.12, or auto to detect the default branch)."],

  // Manifest YAML / JSON validation (core.js)
  [/^缺少 YAML frontmatter（文件必须以 --- 开头）。$/, () => "Missing YAML frontmatter (the file must start with ---)."],
  [/^YAML frontmatter 没有结束标记 ---。$/, () => "YAML frontmatter is missing its closing --- marker."],
  [/^YAML frontmatter 结束标记后必须换行。$/, () => "The YAML frontmatter closing marker must be followed by a newline."],
  [/^YAML frontmatter 解析失败：([\s\S]*)$/, (detail) => errorSentence("Failed to parse YAML frontmatter", detail)],
  [/^YAML frontmatter 必须是一个对象。$/, () => "YAML frontmatter must be an object."],
  [/^([\s\S]+?) 不是合法 JSON：([\s\S]*)$/, (path, detail) => errorSentence(`${path} is not valid JSON`, detail)],
  [/^([\s\S]+?) 顶层必须是对象。$/, (path) => `${path} top level must be an object.`],
  [/^([\s\S]+?) 的 schemaVersion 必须是 (\S+)（当前 ([\s\S]+)）。$/, (path, want, current) => `${path} schemaVersion must be ${want} (currently ${current}).`],
  [/^([\s\S]+?) 的 standards 必须是数组。$/, (path) => `${path} standards must be an array.`],
  [/^([\s\S]+?) 的 standards 条目必须是路径字符串或包含 file 的对象。$/, (path) => `${path} standards entries must be path strings or objects containing file.`],
  [/^非法文件路径：([\s\S]*)$/, (file) => `Invalid file path: ${file}.`],
  [
    /^缺少或非法 id「([\s\S]*)」：需为 2–63 位小写字母、数字或连字符，且以字母\/数字开头结尾。$/,
    (id) => `Missing or invalid id "${id}": it must be 2–63 lowercase letters, digits, or hyphens, and start and end with a letter or digit.`
  ],

  // Standard field validation (core.js)
  [/^标准 (\S+) 缺少 title。$/, (id) => `Standard ${id} is missing a title.`],
  [/^标准 (\S+) 的 title 长 (\d+) 字符，超过 (\d+) 字符硬上限，请缩短标题。$/, (id, length, max) => `Standard ${id}'s title is ${length} characters long, exceeding the ${max}-character hard limit; shorten the title.`],
  [/^标准 (\S+) 缺少 rule（常驻只放这一句可执行指令）。$/, (id) => `Standard ${id} is missing a rule (always-on injection contains only this one executable instruction).`],
  [/^标准 (\S+) 的 rule 长 (\d+) 字符，超过 (\d+) 字符硬上限；请把细节移入正文。$/, (id, length, max) => `Standard ${id}'s rule is ${length} characters long, exceeding the ${max}-character hard limit; move details into the body.`],
  [/^标准 (\S+) 的 prompt 长 (\d+) 字符，超过 (\d+) 字符硬上限；请压成一句英文指令。$/, (id, length, max) => `Standard ${id}'s prompt is ${length} characters long, exceeding the ${max}-character hard limit; compress it into one English instruction.`],
  [/^标准 (\S+) 的 prompt 必须是一句不超过 (\d+) 字符的单行英文指令（仅 ASCII）。$/, (id, max) => `Standard ${id}'s prompt must be a single-line English instruction of at most ${max} characters (ASCII only).`],
  [/^标准 (\S+) 的 activation「([\s\S]*)」非法：只能是 always \/ matching \/ manual。$/, (id, value) => `Standard ${id}'s activation "${value}" is invalid; it must be always / matching / manual.`],
  [/^标准 (\S+) 的 priority「([\s\S]*)」非法：只能是 core \/ recommended \/ optional。$/, (id, value) => `Standard ${id}'s priority "${value}" is invalid; it must be core / recommended / optional.`],
  [/^标准 (\S+) 使用 matching 但没有 match\.workspaces（至少一个工作目录 glob）。$/, (id) => `Standard ${id} uses matching but has no match.workspaces (at least one workspace directory glob).`],
  [/^标准 (\S+) 的 summary 长 (\d+) 字符，超过 (\d+) 字符硬上限，请精简摘要。$/, (id, length, max) => `Standard ${id}'s summary is ${length} characters long, exceeding the ${max}-character hard limit; shorten the summary.`],
  [/^标准 (\S+) 正文超过 (\d+) 字符上限，请拆分或精简。$/, (id, max) => `Standard ${id}'s body exceeds the ${max}-character limit; split or shorten it.`]
];

const SOURCE_HINT_EN = new Map([
  ["已有缓存保持可用。", "The existing cache remains usable."],
  ["已有缓存会继续生效；稍后会自动重试。", "The existing cache stays active; it will retry automatically shortly."],
  ["已有缓存会继续生效；插件会按刷新周期自动重试。", "The existing cache stays active; the plugin will retry automatically on the refresh interval."],
  ["请把标准集中在 standards/ 目录，或拆分仓库。", "Keep standards under the standards/ directory, or split the repository."],
  ["在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。", "Run gh auth login in a terminal, or set ONBOARD_SYNC_GITHUB_TOKEN (repo permission required)."],
  ["在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN 后重试。", "Run gh auth login in a terminal, or set ONBOARD_SYNC_GITHUB_TOKEN and try again."],
  ["确认 token 具有 repo 权限（Contents 与 Pull requests 写入）、SSO 已授权，且仓库所有者正确。", "Confirm the token has repo permission (Contents and Pull requests write), SSO is authorized, and the repository owner is correct."],
  ["确认 token 具有 repo 读取权限、SSO 已授权，且仓库所有者正确。", "Confirm the token has repo read permission, SSO is authorized, and the repository owner is correct."],
  ["运行 gh auth login 并授予 repo 权限。", "Run gh auth login and grant repo permission."],
  ["检查 owner/repo/ref 是否拼写正确、目标分支是否存在，且 token 对私有仓库有写入权限。", "Check that owner/repo/ref are spelled correctly, the target branch exists, and the token can write to private repositories."],
  ["检查 owner/repo/ref 是否拼写正确、仓库是否为私有且 token 有权限。", "Check that owner/repo/ref are spelled correctly, whether the repository is private, and whether the token has access."],
  ["私有仓库需要登录：在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN。", "Private repositories require sign-in: run gh auth login in a terminal, or set ONBOARD_SYNC_GITHUB_TOKEN."],
  ["修正仓库内容后，下一次刷新会自动重试；旧缓存继续生效。", "Fix the repository contents and the next refresh will retry automatically; the existing cache stays active."]
]);

function translateSourceErrorText(message) {
  if (typeof message !== "string" || !message) return message;
  for (const [pattern, render] of SOURCE_ERROR_RULES) {
    const match = pattern.exec(message);
    if (match) return render(...match.slice(1));
  }
  return message;
}

// ---------------------------------------------------------------------------
// Sub-fragments embedded in activity messages
// ---------------------------------------------------------------------------

const SETTING_NOTE_EXACT_EN = new Map([
  ["已暂停自动刷新", "auto-refresh paused"],
  ["已恢复自动刷新", "auto-refresh resumed"],
  ["已开启上下文注入", "context injection enabled"],
  ["已关闭上下文注入", "context injection disabled"]
]);

function translateSettingNote(note) {
  const exact = SETTING_NOTE_EXACT_EN.get(note);
  if (exact) return exact;
  let match;
  if ((match = /^数据源切换为 ([\s\S]+)$/.exec(note))) return `data source switched to ${match[1]}`;
  if ((match = /^刷新间隔 (\d+)s → (\d+)s$/.exec(note))) return `refresh interval ${match[1]}s → ${match[2]}s`;
  if ((match = /^常驻预算 (\d+) → (\d+) 字符$/.exec(note))) return `always-on budget ${match[1]} → ${match[2]} chars`;
  if ((match = /^项目触发预算 (\d+) → (\d+) 字符$/.exec(note))) return `matching budget ${match[1]} → ${match[2]} chars`;
  return null;
}

function translateSettingNotes(text) {
  if (!text) return [];
  const notes = text.split("；").map(translateSettingNote);
  return notes.every((note) => note !== null) ? notes : null;
}

const OVERRIDE_NOTE_EXACT_EN = new Map([
  ["已在本机停用", "disabled locally"],
  ["已在本机启用", "enabled locally"],
  ["生效方式恢复仓库默认", "activation reset to repository default"],
  ["启用状态恢复仓库默认", "enabled state reset to repository default"],
  ["已更新", "updated"]
]);

function translateOverrideNote(note) {
  const exact = OVERRIDE_NOTE_EXACT_EN.get(note);
  if (exact) return exact;
  const match = /^生效方式改为 (\S+)$/.exec(note);
  if (match) return `activation changed to ${match[1]}`;
  return null;
}

function translateOverrideNotes(text) {
  if (!text) return [];
  const notes = text.split("，").map(translateOverrideNote);
  return notes.every((note) => note !== null) ? notes : null;
}

const DIFF_FIELD_EN = new Map([
  ["新增", "added"],
  ["更新", "updated"],
  ["移除", "removed"]
]);

function translateDiffDetails(text) {
  if (!text) return "";
  const parts = [];
  for (const part of text.split(" · ")) {
    const match = /^(新增|更新|移除) (\d+)$/.exec(part);
    if (!match) return null;
    parts.push(`${match[2]} ${DIFF_FIELD_EN.get(match[1])}`);
  }
  return parts.join(" · ");
}

const RECIPE_WARNING_RULES = [
  [
    /^当前激活的配方已不存在，已回退为全局注入设置。$/,
    () => "the previously active recipe no longer exists, so auto-injection fell back to the global settings."
  ],
  [
    /^配方「([\s\S]*)」所选标准都不在当前清单中，已回退为全局注入设置。$/,
    (name) => `none of the standards selected by recipe "${name}" are in the current list, so auto-injection fell back to the global settings.`
  ],
  [
    /^配方「([\s\S]*)」有 (\d+) 条标准不在当前清单中：([\s\S]*)。$/,
    (name, count, ids) => `recipe "${name}" has ${quantity(count, "standard")} not in the current list: ${ids.split("、").join(", ")}.`
  ],
  [
    /^配方「([\s\S]*)」有 (\d+) 条所选标准缺少有效英文 prompt，不会进入自动注入；请补充 prompt 或改选标准。$/,
    (name, count) => {
      const one = Number(count) === 1;
      return `recipe "${name}" has ${quantity(count, "selected standard")} without a valid English prompt; ${one ? "it will not enter" : "they will not enter"} auto-injection. Add ${one ? "a prompt" : "prompts"} or choose different standards.`;
    }
  ]
];

function translateRecipeWarning(warning) {
  for (const [pattern, render] of RECIPE_WARNING_RULES) {
    const match = pattern.exec(warning);
    if (match) return render(...match.slice(1));
  }
  return null;
}

const SUBMIT_VERB_EN = new Map([
  ["新增", "added"],
  ["修订", "updated"],
  ["原地重命名", "renamed in place"],
  ["更新", "updated"]
]);

// ---------------------------------------------------------------------------
// Activity messages (src/host/onboard.js `addActivity` call sites)
// ---------------------------------------------------------------------------

const ACTIVITY_RULES = [
  // Startup state / file recovery
  [
    /^本地状态文件损坏，已备份并恢复默认配置（([\s\S]*)）。$/,
    (path) => `Local state file was corrupted; a backup was saved and default settings were restored (${backupPath(path)}).`
  ],
  [
    /^本机历史文件损坏，已备份并重置历史（([\s\S]*)）。$/,
    (path) => `Local history file was corrupted; a backup was saved and history was reset (${backupPath(path)}).`
  ],
  [
    /^本机历史文件读取失败，本次以空历史继续（([\s\S]*)）。$/,
    (error) => `Failed to read the local history file; continuing with empty history this time (${error}).`
  ],
  [
    /^洞察台账损坏，已备份并重置（([\s\S]*)）。$/,
    (path) => `Insights ledger was corrupted; a backup was saved and it was reset (${backupPath(path)}).`
  ],
  [
    /^洞察台账读取失败，本次以空台账继续（([\s\S]*)）。$/,
    (error) => `Failed to read the insights ledger; continuing with an empty ledger this time (${error}).`
  ],
  [
    /^场景配方文件损坏，已备份并重置（([\s\S]*)）。$/,
    (path) => `Context recipes file was corrupted; a backup was saved and it was reset (${backupPath(path)}).`
  ],
  [
    /^场景配方读取失败，本次以空配方列表继续（([\s\S]*)）。$/,
    (error) => `Failed to read context recipes; continuing with an empty recipe list this time (${error}).`
  ],
  [
    /^首次启动：载入内置种子快照（(\d+) 条），等待连接 GitHub 获取最新版本。$/,
    (count) => `First launch: loaded the built-in seed snapshot (${quantity(count, "standard")}), waiting to connect to GitHub for the latest version.`
  ],

  // Sync results
  [/^手动检查：远端没有变化，当前规范已是最新。$/, () => "Manual check: no changes on the remote; the current standards are up to date."],
  [
    /^同步完成：从 ([\s\S]+?) 载入 (\d+) 条标准（rev ([^）]+)）。$/,
    (source, count, revision) => `Sync complete: loaded ${quantity(count, "standard")} from ${source} (rev ${revision}).`
  ],
  [
    /^同步完成：([\s\S]*)（共 (\d+) 条，rev ([^）]+)）。$/,
    (detail, count, revision) => {
      const translated = translateDiffDetails(detail);
      if (translated === null) return null;
      return translated
        ? `Sync complete: ${translated} (${quantity(count, "standard")} total, rev ${revision}).`
        : `Sync complete: ${quantity(count, "standard")} total (rev ${revision}).`;
    }
  ],
  [
    /^手动刷新完成：远端文件有更新，但标准内容无变化（rev ([^）]+)）。$/,
    (revision) => `Manual refresh complete: remote files were updated, but the standard content is unchanged (rev ${revision}).`
  ],
  [
    /^同步失败：([\s\S]*)$/,
    (message) => errorSentence("Sync failed", translateSourceErrorText(message))
  ],

  // Settings and local overrides
  [
    /^设置已更新：([\s\S]*)。$/,
    (text) => {
      const notes = translateSettingNotes(text);
      return notes === null ? null : `Settings updated: ${notes.join("; ")}.`;
    }
  ],
  [
    /^本地覆盖：「([\s\S]*)」([\s\S]*)。$/,
    (title, text) => {
      const notes = translateOverrideNotes(text);
      if (notes === null) return null;
      return `Local override for "${title}": ${notes.length ? notes.join(", ") : "updated"}.`;
    }
  ],
  [/^已清空全部本地覆盖，恢复仓库默认。$/, () => "Cleared all local overrides; repository defaults were restored."],

  // Draft deletion
  [
    /^已删除本地草稿「([\s\S]*)」；GitHub 上的 PR #(\d+) 不受影响。$/,
    (label, number) => `Deleted local draft "${label}"; PR #${number} on GitHub is unaffected.`
  ],
  [/^已删除本地草稿「([\s\S]*)」。$/, (label) => `Deleted local draft "${label}".`],

  // Review Room merge / close and author PR outcomes
  [/^审阅室已合并 PR #(\d+)：「([\s\S]*)」$/, (number, title) => `Review Room merged PR #${number}: "${title}".`],
  [/^审阅室已关闭 PR #(\d+)：「([\s\S]*)」（未合并）$/, (number, title) => `Review Room closed PR #${number} (not merged): "${title}".`],
  [
    /^PR #(\d+) 已合并：「([\s\S]*)」进入远端规范库。$/,
    (number, title) => `PR #${number} merged: "${title}" entered the remote standards library.`
  ],
  [
    /^PR #(\d+) 已关闭（未合并）：「([\s\S]*)」仍保留为本地草稿。$/,
    (number, title) => `PR #${number} closed (not merged): "${title}" remains a local draft.`
  ],
  [
    /^已提交 PR #(\d+)：([^「]+)「([\s\S]*)」$/,
    (number, verb, title) => `Submitted PR #${number}: ${SUBMIT_VERB_EN.get(verb) ?? verb} "${title}".`
  ],
  [/^自动保存历史快照失败：([\s\S]*)$/, (error) => errorSentence("Failed to auto-save a history snapshot", error)],

  // Local history snapshots
  [
    /^已创建本机快照：「([\s\S]*)」（(\d+) 条，rev ([^）]+)）。$/,
    (label, count, revision) => `Created local snapshot: "${label}" (${quantity(count, "standard")}, rev ${revision}).`
  ],
  [/^已删除本机快照：「([\s\S]*)」。$/, (label) => `Deleted local snapshot: "${label}".`],
  [
    /^已导入本机快照：「([\s\S]*)」（(\d+) 条，rev ([^）]+)）。$/,
    (label, count, revision) => `Imported local snapshot: "${label}" (${quantity(count, "standard")}, rev ${revision}).`
  ],
  [
    /^已恢复到本机快照「([\s\S]*)」（rev ([^）]+)）(；恢复前副本已自动存档)?。下一次同步会重新校验 GitHub 远端。$/,
    (label, revision, archived) =>
      `Restored local snapshot "${label}" (rev ${revision})${archived ? "; the pre-restore copy was archived automatically" : ""}. The next sync will re-verify the GitHub remote.`
  ],

  // Context recipes
  [
    /^保存场景配方「([\s\S]*)」失败：([\s\S]*)。未写入磁盘，当前配方与自动注入保持不变。$/,
    (name, error) =>
      `${errorSentence(`Failed to save context recipe "${name}"`, error)} Nothing was written to disk; the current recipes and auto-injection are unchanged.`
  ],
  [
    /^场景配方「([\s\S]*)」已更新并立即生效（(\d+) 条标准，(\d+)\/(\d+) 字）。$/,
    (name, count, max, contextualMax) =>
      `Updated context recipe "${name}" and it is now in effect (${quantity(count, "standard")}, ${max}/${contextualMax} chars).`
  ],
  [
    /^场景配方「([\s\S]*)」已更新（(\d+) 条标准，(\d+)\/(\d+) 字）。$/,
    (name, count, max, contextualMax) => `Updated context recipe "${name}" (${quantity(count, "standard")}, ${max}/${contextualMax} chars).`
  ],
  [
    /^场景配方「([\s\S]*)」已创建（(\d+) 条标准，(\d+)\/(\d+) 字）。$/,
    (name, count, max, contextualMax) => `Created context recipe "${name}" (${quantity(count, "standard")}, ${max}/${contextualMax} chars).`
  ],
  [
    /^停用场景配方「([\s\S]*)」失败：([\s\S]*)。未写入磁盘，自动注入保持不变。$/,
    (name, error) =>
      `${errorSentence(`Failed to disable context recipe "${name}"`, error)} Nothing was written to disk; auto-injection is unchanged.`
  ],
  [
    /^停用场景配方失败：([\s\S]*)。未写入磁盘，自动注入保持不变。$/,
    (error) => `${errorSentence("Failed to disable the context recipe", error)} Nothing was written to disk; auto-injection is unchanged.`
  ],
  [
    /^已停用场景配方「([\s\S]*)」，自动注入恢复为全局设置。$/,
    (name) => `Disabled context recipe "${name}"; auto-injection is back to the global settings.`
  ],
  [
    /^已停用场景配方，自动注入恢复为全局设置。$/,
    () => "Disabled the context recipe; auto-injection is back to the global settings."
  ],
  [
    /^激活场景配方「([\s\S]*)」失败：([\s\S]*)。未写入磁盘，自动注入保持不变。$/,
    (name, error) =>
      `${errorSentence(`Failed to activate context recipe "${name}"`, error)} Nothing was written to disk; auto-injection is unchanged.`
  ],
  [
    /^已激活场景配方「([\s\S]*)」，但([\s\S]*)$/,
    (name, warning) => `Activated context recipe "${name}", but ${translateRecipeWarning(warning) ?? warning}`
  ],
  [
    /^已激活场景配方「([\s\S]*)」[：，]自动注入改用 (\d+) 条标准（(\d+)\/(\d+) 字）。$/,
    (name, count, max, contextualMax) =>
      `Activated context recipe "${name}": auto-injection now uses ${quantity(count, "standard")} (${max}/${contextualMax} chars).`
  ],
  [
    /^删除场景配方「([\s\S]*)」失败：([\s\S]*)。未写入磁盘，当前配方与自动注入保持不变。$/,
    (name, error) =>
      `${errorSentence(`Failed to delete context recipe "${name}"`, error)} Nothing was written to disk; the current recipes and auto-injection are unchanged.`
  ],
  [
    /^已删除场景配方「([\s\S]*)」(；自动注入恢复为全局设置)?。$/,
    (name, active) => `Deleted context recipe "${name}"${active ? "; auto-injection is back to the global settings" : ""}.`
  ]
];

function translateActivityMessage(raw) {
  for (const [pattern, render] of ACTIVITY_RULES) {
    const match = pattern.exec(raw);
    if (!match) continue;
    const translated = render(...match.slice(1));
    return typeof translated === "string" ? translated : raw;
  }
  return raw;
}

/**
 * Render a persisted host activity message for the active UI language.
 *
 * Non-English UI languages keep the host message exactly as persisted.
 * English translates recognized host templates and returns unrecognized
 * messages unchanged.
 *
 * @param {{message?: string}|null|undefined} event Activity record.
 * @returns {string}
 */
export function activityMessage(event) {
  const raw = event?.message || "";
  if (getLanguage() !== "en" || typeof raw !== "string" || !raw) return raw;
  return translateActivityMessage(raw);
}

/**
 * Render an optional host error hint attached to an activity record.
 *
 * @param {{detail?: {hint?: string}}|null|undefined} event Activity record.
 * @returns {string}
 */
export function activityDetailHint(event) {
  const raw = event?.detail?.hint;
  if (getLanguage() !== "en") return raw || "";
  if (typeof raw !== "string" || !raw) return raw || "";
  return SOURCE_HINT_EN.get(raw) ?? raw;
}
