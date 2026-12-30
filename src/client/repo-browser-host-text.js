// Localise human-readable strings produced by the host onboarding manager.
//
// The host is intentionally language-neutral: its job messages, inspection
// titles and errors are written in Chinese, independent of the active client
// locale. The rest of the client goes through `t()`, which has an English
// table. This module bridges the gap for host text rendered by RepoBrowser so
// an English Harness session does not end up with a mostly-Chinese dialog.
//
// Keep this mapping conservative: repository content (standard titles, file
// paths, PR URLs) must never be translated. Unknown strings pass through
// untouched, and all user-controlled data is preserved byte for byte.

import { getLanguage } from "./i18n.js";

const EN = Object.freeze({
  // Onboarding step labels.
  "检查仓库与现有规范": "Inspect repository and existing standards",
  "Subagent 生成团队规范": "Subagent generates team standards",
  "校验生成的标准与清单": "Validate generated standards and manifest",
  "提交分支并创建 Pull Request": "Commit the branch and create a Pull Request",
  "打开可编辑的规范工作区": "Open the editable standards workspace",

  // Inspection titles and messages.
  "仓库符合 Onboard Sync 规范": "Repository follows the Onboard Sync standard",
  "可以为这个仓库生成团队规范": "Team standards can be generated for this repository",
  "不符合规范，无法打开": "Not compliant — cannot open",
  "仓库不存在，或当前 GitHub 账号没有访问权限。": "The repository does not exist, or your GitHub account cannot access it.",
  "该仓库已归档，无法生成或修改团队规范。": "This repository is archived, so team standards cannot be generated or changed.",
  "该仓库已被禁用，无法打开。": "This repository is disabled and cannot be opened.",
  "当前账号对该仓库没有写入权限，无法生成规范、创建 Pull Request 或打开可编辑工作区。": "The current account cannot write to this repository, so it cannot generate standards, create a Pull Request or open an editable workspace.",
  "仓库中的 .onboard-sync.json 或标准文件不符合 Onboard Sync 规范。": "The .onboard-sync.json or standards files in this repository do not meet the Onboard Sync specification.",
  "该仓库是空仓库，没有可供 Subagent 阅读的仓库资料，无法生成团队规范。": "This repository is empty. There is no repository material for a Subagent to read, so team standards cannot be generated.",
  "无法按规范读取该仓库的内容。": "The repository content could not be read in the required format.",
  "仓库虽然包含 .onboard-sync.json，但其中的标准未通过校验。": "The repository has .onboard-sync.json, but its standards did not pass validation.",
  "仓库已有标准文件，但缺少有效的 .onboard-sync.json 清单。": "The repository has standards files, but it is missing a valid .onboard-sync.json manifest.",
  "仓库中的 standards/*.md 未通过 Onboard Sync 规范校验。": "The standards/*.md files in the repository did not pass Onboard Sync validation.",
  "仓库不符合 Onboard Sync 规范，无法打开。": "This repository does not meet the Onboard Sync specification and cannot be opened.",
  "缺少用于生成规范的仓库资料，无法启动 Subagent。": "Repository material for generating standards is missing. The Subagent cannot start.",
  "仓库资料为空；请重新检查仓库。": "The repository material is empty. Inspect the repository again.",
  "仓库没有默认分支内容或首个提交。": "The repository has no default-branch content or initial commit.",

  // Job titles and messages.
  "任务超时，无法打开": "Task timed out — cannot open",
  "任务不存在": "Task not found",
  "任务已结束": "Task already finished",
  "已取消": "Cancelled",
  "任务失败": "Task failed",
  "操作失败": "Operation failed",
  "GitHub 操作失败": "GitHub operation failed",
  "暂时无法开始任务": "Cannot start the task right now",
  "无法启动 Subagent": "Could not start the Subagent",
  "已有任务正在进行": "A task is already in progress",
  "该仓库已有任务正在进行": "This repository already has a task in progress",
  "已有任务正在启动": "A task is already starting",
  "工作区打开失败": "Could not open the workspace",
  "提交生成内容失败，无法打开": "Could not commit the generated content — cannot open",
  "生成分支复核失败，无法打开": "Could not verify the generated branch — cannot open",
  "生成的规范未通过校验，无法打开": "Generated standards failed validation — cannot open",
  "需要确认后才能生成团队规范": "Confirmation is required before generating team standards",
  "仓库已符合规范，准备打开工作区…": "Repository is already compliant. Preparing to open the workspace…",
  "任务已创建，准备启动 Subagent…": "Task created. Starting the Subagent…",
  "仓库已符合规范，正在打开可编辑的规范工作区…": "Repository is compliant. Opening the editable standards workspace…",
  "Subagent 正在阅读仓库资料并生成团队规范…": "Subagent is reading repository material and generating team standards…",
  "正在校验生成的标准与清单…": "Validating the generated standards and manifest…",
  "正在创建分支、提交团队规范并创建 Pull Request…": "Creating the branch, committing team standards and creating a Pull Request…",
  "Pull Request 已创建，正在打开可编辑的规范工作区…": "Pull Request created. Opening the editable standards workspace…",
  "工作区已打开": "Workspace opened",
  "当前会话已有正在进行的仓库生成任务，请先等待完成或取消后再选择其他仓库。": "This session already has a generation task in progress. Wait for it to finish or cancel it before choosing another repository.",
  "缺少当前会话信息，无法启动 Subagent 生成团队规范。请从会话中重新打开这个面板。": "Session information is missing, so the Subagent cannot generate team standards. Reopen this panel from the session.",
  "插件正在重载，请稍后重试。": "The plugin is reloading. Try again shortly.",
  "仓库需要生成团队规范，但本次确认缺失、已过期或与当前仓库内容不一致。请重新检查仓库并确认后再试；不会启动 Subagent。": "This repository needs generated team standards, but the confirmation is missing, expired or does not match the current repository content. Inspect the repository again and reconfirm; no Subagent has been started.",
  "已有生成任务正在启动，请稍候再试。": "Another generation task is starting. Try again shortly.",
  "该仓库已有正在进行的生成任务，请等待其完成或取消后再试。": "This repository already has a generation task in progress. Wait for it to finish or cancel it, then try again.",
  "该仓库已有生成任务正在启动，请稍候再试。": "A generation task is already starting for this repository. Try again shortly.",
  "当前会话已有生成任务正在启动，请稍候再试。": "Another generation task is starting in this session. Try again shortly.",
  "找不到该生成任务，可能已过期或被清理。": "The generation task could not be found. It may have expired or been cleaned up.",
  "该任务已结束，无法取消。": "The task has already finished and cannot be cancelled.",
  "已取消生成。": "Generation cancelled.",
  "已取消本次生成，工作区未打开。": "This generation was cancelled and the workspace was not opened.",
  "生成或打开工作区超时，已停止等待。工作区尚未打开。": "Timed out while generating or opening the workspace. The workspace is not open yet.",
  "插件正在重载，任务已取消。": "The plugin is reloading, so the task was cancelled.",
  "Subagent 没有返回任何内容。": "The Subagent returned no content.",
  "Subagent 输出为空。": "The Subagent output is empty.",
  // Confirmation and start-up error details.
  "缺少确认令牌（confirmationToken）。": "The confirmation token is missing.",
  "确认令牌无效或已被使用。": "The confirmation token is invalid or has already been used.",
  "确认令牌已过期。": "The confirmation token has expired.",
  "确认令牌与当前会话不匹配。": "The confirmation token does not match this session.",
  "确认令牌与当前仓库不匹配。": "The confirmation token does not match this repository.",
  "仓库内容在确认之后发生了变化。": "The repository content changed after you confirmed it.",
  "请重新检查仓库后确认生成。": "Inspect the repository again, then confirm generation.",
  "请确认该仓库仍然存在，并检查当前 gh 登录账号的访问权限。": "Check that the repository still exists and that the signed-in gh account can access it.",
  "GitHub 权限不包含 push/admin。": "The GitHub permission does not include push/admin.",
  "request.sessionId 为空。": "request.sessionId is empty.",
  "同一仓库已有另一个启动请求正在处理。": "Another start request for this repository is being processed.",
  "当前会话已有另一个启动请求正在处理。": "Another start request is being processed in this session.",

  // Common validation warnings.
  "缺少 .onboard-sync.json 清单；仅有自动发现的 standards/*.md，不符合可打开的规范仓库要求。": "Missing .onboard-sync.json; auto-discovered standards/*.md alone do not meet the requirements for an openable standards workspace."
});

const RULES = [
  [
    /^已找到有效的 \.onboard-sync\.json 与 (\d+) 条团队规范，可直接打开可编辑工作区。$/,
    (_, count) => `Found a valid .onboard-sync.json and ${count} team standards. You can open an editable workspace now.`
  ],
  [
    /^该仓库还没有 \.onboard-sync\.json 与团队规范。Subagent 将阅读仓库资料，生成 (\d+) 条标准草案和清单，并通过 Pull Request 提交；合并前工作区固定在该提案分支。$/,
    (_, count) => `This repository has no .onboard-sync.json or team standards yet. The Subagent will read the repository, generate ${count} draft standards and a manifest, and submit them in a Pull Request. Until it merges, the workspace stays pinned to that proposal branch.`
  ],
  [/^已等待超过 (\d+) 分钟。工作区尚未打开；如已创建 Pull Request，可在 GitHub 查看。$/, (_, minutes) => `Waited more than ${minutes} minutes. The workspace is not open; if a Pull Request was created, check it on GitHub.`],
  [/^进行中的仓库：(.+)$/, (_, repo) => `Active repository: ${repo}`],
  [/^Subagent 未正常完成生成（(.+)）。$/, (_, reason) => `The Subagent did not finish generating normally (${reason}).`],
  [/^无法启动 Subagent：(.+)$/, (_, reason) => `Could not start the Subagent: ${reason}`],
  [/^提交 Pull Request 失败：(.+)$/, (_, reason) => `Could not create the Pull Request: ${reason}`],
  [/^第 (\d+) 项不是对象。$/, (_, index) => `Item ${index} is not an object.`],
  [/^第 (\d+) 项缺少 (title|summary|rule|prompt)。$/, (_, index, field) => `Item ${index} is missing ${field}.`],
  [/^第 (\d+) 项 title 为空。$/, (_, index) => `Item ${index} has an empty title.`],
  [/^第 (\d+) 项正文过短（至少 (\d+) 个字符）。$/, (_, index, count) => `Item ${index} body is too short (at least ${count} characters).`],
  [/^第 (\d+) 项正文超过 (\d+) 字符上限。$/, (_, index, count) => `Item ${index} body exceeds the ${count}-character limit.`]
];

/** Translate one host-generated UI string for the active client language. */
export function localizeHostText(value) {
  const text = value === null || value === undefined ? "" : String(value);
  if (!text || getLanguage() !== "en") return text;
  if (Object.prototype.hasOwnProperty.call(EN, text)) return EN[text];
  for (const [pattern, render] of RULES) {
    const match = pattern.exec(text);
    if (match) {
      const translated = render(...match);
      if (translated) return translated;
    }
  }
  return text;
}

export const __hostTextTranslations = EN;
