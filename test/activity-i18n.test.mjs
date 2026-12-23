// English localization for persisted host activity messages. Templates follow
// the real addActivity call sites in src/host/onboard.js; user data embedded in
// a message (standard titles, recipe names, error text) stays verbatim.
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { activityDetailHint, activityMessage } from "../src/client/activity-i18n.js";
import { getLanguage, setLanguage } from "../src/client/i18n.js";

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;

afterEach(() => setLanguage("zh"));

test("translates startup recovery, seed, and non-failure sync messages", () => {
  setLanguage("en");
  const cases = [
    ["本地状态文件损坏，已备份并恢复默认配置（C:/data/state.json.bak）。", "Local state file was corrupted; a backup was saved and default settings were restored (C:/data/state.json.bak)."],
    ["本机历史文件损坏，已备份并重置历史（C:/data/history.bak）。", "Local history file was corrupted; a backup was saved and history was reset (C:/data/history.bak)."],
    ["本机历史文件读取失败，本次以空历史继续（EACCES）。", "Failed to read the local history file; continuing with empty history this time (EACCES)."],
    ["洞察台账损坏，已备份并重置（C:/data/insights.bak）。", "Insights ledger was corrupted; a backup was saved and it was reset (C:/data/insights.bak)."],
    ["洞察台账读取失败，本次以空台账继续（ENOENT）。", "Failed to read the insights ledger; continuing with an empty ledger this time (ENOENT)."],
    ["场景配方文件损坏，已备份并重置（C:/data/recipes.bak）。", "Context recipes file was corrupted; a backup was saved and it was reset (C:/data/recipes.bak)."],
    ["场景配方读取失败，本次以空配方列表继续（bad json）。", "Failed to read context recipes; continuing with an empty recipe list this time (bad json)."],
    ["首次启动：载入内置种子快照（11 条），等待连接 GitHub 获取最新版本。", "First launch: loaded the built-in seed snapshot (11 standards), waiting to connect to GitHub for the latest version."],
    ["首次启动：载入内置种子快照（1 条），等待连接 GitHub 获取最新版本。", "First launch: loaded the built-in seed snapshot (1 standard), waiting to connect to GitHub for the latest version."],
    ["手动检查：远端没有变化，当前规范已是最新。", "Manual check: no changes on the remote; the current standards are up to date."],
    ["同步完成：从 acme/standards 载入 11 条标准（rev abcdef1234）。", "Sync complete: loaded 11 standards from acme/standards (rev abcdef1234)."],
    ["同步完成：新增 2 · 更新 1 · 移除 0（共 11 条，rev abcdef1234）。", "Sync complete: 2 added · 1 updated · 0 removed (11 standards total, rev abcdef1234)."],
    ["同步完成：新增 1 · 更新 0 · 移除 0（共 1 条，rev abcdef1234）。", "Sync complete: 1 added · 0 updated · 0 removed (1 standard total, rev abcdef1234)."],
    ["手动刷新完成：远端文件有更新，但标准内容无变化（rev abcdef1234）。", "Manual refresh complete: remote files were updated, but the standard content is unchanged (rev abcdef1234)."]
  ];
  for (const [zh, en] of cases) {
    assert.equal(activityMessage({ message: zh }), en, zh);
    assert.equal(CJK.test(activityMessage({ message: zh })), false, `left Chinese: ${en}`);
  }
});

test("translates sync failures while preserving unrecognized inner error text", () => {
  setLanguage("en");
  assert.equal(
    activityMessage({ message: "同步失败：GitHub 凭据无效或已过期，无法读取私有仓库。" }),
    "Sync failed: GitHub credentials are invalid or expired; cannot read the private repository."
  );
  assert.equal(
    activityMessage({ message: "同步失败：当前 GitHub 凭据没有权限读取该仓库。" }),
    "Sync failed: The current GitHub credentials are not allowed to read this repository."
  );
  assert.equal(
    activityMessage({ message: "同步失败：连接 GitHub 超时，请检查网络或代理后重试。" }),
    "Sync failed: Connecting to GitHub timed out; check your network or proxy and try again."
  );
  assert.equal(activityMessage({ message: "同步失败：接口返回 503，账户 acme 被限流。" }), "Sync failed: 接口返回 503，账户 acme 被限流。");
  assert.equal(activityMessage({ message: "同步失败：" }), "Sync failed.");
});

test("translates settings updates and local overrides, preserving titles and old values", () => {
  setLanguage("en");
  const cases = [
    ["设置已更新：已开启上下文注入；刷新间隔 300s → 600s；常驻预算 1600 → 2400 字符；项目触发预算 800 → 1200 字符。", "Settings updated: context injection enabled; refresh interval 300s → 600s; always-on budget 1600 → 2400 chars; matching budget 800 → 1200 chars."],
    ["设置已更新：已暂停自动刷新。", "Settings updated: auto-refresh paused."],
    ["设置已更新：数据源切换为 acme/standards@main。", "Settings updated: data source switched to acme/standards@main."],
    ["本地覆盖：「Release checklist」已在本机停用，生效方式改为 manual。", 'Local override for "Release checklist": disabled locally, activation changed to manual.'],
    ["本地覆盖：「接口规范」已在本机启用。", 'Local override for "接口规范": enabled locally.'],
    ["本地覆盖：「接口规范」启用状态恢复仓库默认。", 'Local override for "接口规范": enabled state reset to repository default.'],
    ["本地覆盖：「接口规范」已更新。", 'Local override for "接口规范": updated.'],
    ["本地覆盖：「接口规范」生效方式恢复仓库默认。", 'Local override for "接口规范": activation reset to repository default.'],
    ["已清空全部本地覆盖，恢复仓库默认。", "Cleared all local overrides; repository defaults were restored."]
  ];
  for (const [zh, en] of cases) {
    const actual = activityMessage({ message: zh });
    assert.equal(actual, en, zh);
    assert.equal(CJK.test(actual.replace(/接口规范/g, "")), false, `left Chinese: ${actual}`);
  }
});

test("translates drafts, reviewer outcomes, PR submissions, and snapshots", () => {
  setLanguage("en");
  const cases = [
    ["已删除本地草稿「旧草稿」；GitHub 上的 PR #42 不受影响。", 'Deleted local draft "旧草稿"; PR #42 on GitHub is unaffected.'],
    ["已删除本地草稿「旧草稿」。", 'Deleted local draft "旧草稿".'],
    ["审阅室已合并 PR #42：「Release checklist」", 'Review Room merged PR #42: "Release checklist".'],
    ["审阅室已关闭 PR #42：「Release checklist」（未合并）", 'Review Room closed PR #42 (not merged): "Release checklist".'],
    ["PR #42 已合并：「Release checklist」进入远端规范库。", 'PR #42 merged: "Release checklist" entered the remote standards library.'],
    ["PR #42 已关闭（未合并）：「Release checklist」仍保留为本地草稿。", 'PR #42 closed (not merged): "Release checklist" remains a local draft.'],
    ["已提交 PR #7：新增「Release checklist」", 'Submitted PR #7: added "Release checklist".'],
    ["已提交 PR #7：修订「Release checklist」", 'Submitted PR #7: updated "Release checklist".'],
    ["已提交 PR #7：原地重命名「Release checklist」", 'Submitted PR #7: renamed in place "Release checklist".'],
    ["已创建本机快照：「发版前」 （11 条，rev abcdef1234）。", 'Created local snapshot: "发版前" (11 standards, rev abcdef1234).'],
    ["已删除本机快照：「发版前」。", 'Deleted local snapshot: "发版前".'],
    ["已导入本机快照：「发版前」（1 条，rev abcdef1234）。", 'Imported local snapshot: "发版前" (1 standard, rev abcdef1234).'],
    ["已恢复到本机快照「发版前」（rev abcdef1234）；恢复前副本已自动存档。下一次同步会重新校验 GitHub 远端。", 'Restored local snapshot "发版前" (rev abcdef1234); the pre-restore copy was archived automatically. The next sync will re-verify the GitHub remote.'],
    ["已恢复到本机快照「发版前」（rev abcdef1234）。下一次同步会重新校验 GitHub 远端。", 'Restored local snapshot "发版前" (rev abcdef1234). The next sync will re-verify the GitHub remote.'],
    ["自动保存历史快照失败：disk full", "Failed to auto-save a history snapshot: disk full."]
  ];
  for (const [zh, en] of cases) {
    // The snapshot-create template has no space before the full-width paren.
    const message = zh.replace("」 （", "」（");
    const actual = activityMessage({ message });
    assert.equal(actual, en, zh);
    assert.equal(CJK.test(actual.replace(/发版前|旧草稿/g, "")), false, `left Chinese: ${actual}`);
  }
});

test("translates context recipe lifecycle messages, including the comma form used by activation", () => {
  setLanguage("en");
  const cases = [
    ["场景配方「Release check」已创建（4 条标准，2400/300 字）。", 'Created context recipe "Release check" (4 standards, 2400/300 chars).'],
    ["场景配方「Release check」已更新（1 条标准，2400/300 字）。", 'Updated context recipe "Release check" (1 standard, 2400/300 chars).'],
    ["场景配方「Release check」已更新并立即生效（4 条标准，2400/300 字）。", 'Updated context recipe "Release check" and it is now in effect (4 standards, 2400/300 chars).'],
    ["已激活场景配方「Release check」，自动注入改用 4 条标准（2400/300 字）。", 'Activated context recipe "Release check": auto-injection now uses 4 standards (2400/300 chars).'],
    ["已激活场景配方「Release check」：自动注入改用 1 条标准（2400/300 字）。", 'Activated context recipe "Release check": auto-injection now uses 1 standard (2400/300 chars).'],
    ["已激活场景配方「Release check」，但配方「Release check」有 1 条标准不在当前清单中：guide-a。", 'Activated context recipe "Release check", but recipe "Release check" has 1 standard not in the current list: guide-a.'],
    ["已停用场景配方「Release check」，自动注入恢复为全局设置。", 'Disabled context recipe "Release check"; auto-injection is back to the global settings.'],
    ["已停用场景配方，自动注入恢复为全局设置。", "Disabled the context recipe; auto-injection is back to the global settings."],
    ["已删除场景配方「Release check」。", 'Deleted context recipe "Release check".'],
    ["已删除场景配方「Release check」；自动注入恢复为全局设置。", 'Deleted context recipe "Release check"; auto-injection is back to the global settings.'],
    ["保存场景配方「Release check」失败：quota exceeded。未写入磁盘，当前配方与自动注入保持不变。", 'Failed to save context recipe "Release check": quota exceeded. Nothing was written to disk; the current recipes and auto-injection are unchanged.'],
    ["激活场景配方「Release check」失败：not found。未写入磁盘，自动注入保持不变。", 'Failed to activate context recipe "Release check": not found. Nothing was written to disk; auto-injection is unchanged.'],
    ["停用场景配方失败：boom。未写入磁盘，自动注入保持不变。", "Failed to disable the context recipe: boom. Nothing was written to disk; auto-injection is unchanged."],
    ["删除场景配方「Release check」失败：denied。未写入磁盘，当前配方与自动注入保持不变。", 'Failed to delete context recipe "Release check": denied. Nothing was written to disk; the current recipes and auto-injection are unchanged.']
  ];
  for (const [zh, en] of cases) {
    const actual = activityMessage({ message: zh });
    assert.equal(actual, en, zh);
    assert.equal(CJK.test(actual), false, `left Chinese: ${actual}`);
  }
});

test("non-English UI keeps host messages untouched and unknown messages pass through", () => {
  setLanguage("zh");
  const zh = "同步完成：新增 2 · 更新 1 · 移除 0（共 11 条，rev abcdef1234）。";
  assert.equal(activityMessage({ message: zh }), zh);
  setLanguage("en");
  assert.equal(activityMessage({ message: "一条未知的宿主消息" }), "一条未知的宿主消息");
  assert.equal(activityMessage({}), "");
  assert.equal(activityMessage(null), "");
  assert.equal(activityMessage({ message: "" }), "");
  assert.equal(getLanguage(), "en");
});

test("translates battery error hints in English and leaves raw hints untouched otherwise", () => {
  setLanguage("en");
  const hint = "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。";
  assert.equal(
    activityDetailHint({ detail: { hint } }),
    "Run gh auth login in a terminal, or set ONBOARD_SYNC_GITHUB_TOKEN (repo permission required)."
  );
  assert.equal(activityDetailHint({ detail: { hint: "raw hint" } }), "raw hint");
  assert.equal(activityDetailHint({ detail: {} }), "");
  assert.equal(activityDetailHint(null), "");
  setLanguage("zh");
  assert.equal(activityDetailHint({ detail: { hint } }), hint);
});
