#!/usr/bin/env node
// Live Team Insights acceptance for a running DSH instance.
//
//   ONBOARD_E2E_LOG=.tmp/server-v9b.log ONBOARD_E2E_SHOTS=.tmp/v9-e2e \
//   PLAYWRIGHT_PATH="D:/agent working/dsh-deepseek-flow/node_modules/playwright" \
//   node scripts/e2e-insights.mjs
//
// Drives the real DSH web UI with Playwright. It first resets the local
// observation ledger through the reset dialog (checking focus, Escape, cancel
// and the final confirm), then seeds exactly one real acceptance-session turn
// that asks the model to call the five onboard tools under test. It compares
// the rendered Insights page with the persisted ledger and the pure analysis
// engine, exercises Markdown export/copy, the standard drawer and the
// recommendation link, and captures desktop light/dark + 390px screenshots.
//
// It NEVER writes to GitHub, never opens the main conversation, and never
// stores the prompt, search queries or credentials in the ledger. The ledger
// is left populated for the independent reviewer; a re-run resets it first.
//
// Env: ONBOARD_E2E_URL or ONBOARD_E2E_LOG (reads the "dsh web:" line),
// ONBOARD_E2E_SESSION, ONBOARD_E2E_SHOTS, ONBOARD_E2E_STATE_DIR, PLAYWRIGHT_PATH.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { effectiveStandards } from "../src/host/core.js";
import { analyzeInsights } from "../src/host/insights.js";

const require = createRequire(import.meta.url);
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "同频 Onboard Sync 插件验收测试";
const shots = process.env.ONBOARD_E2E_SHOTS || ".tmp/v9-e2e";
const stateDir = process.env.ONBOARD_E2E_STATE_DIR || join(homedir(), ".dsh", "onboard-sync");
const statePath = join(stateDir, "state.json");
const historyPath = join(stateDir, "history.json");
const insightsPath = join(stateDir, "insights.json");
const failures = [];
let checks = 0;

function assert(condition, label, detail = "") {
  checks += 1;
  if (condition) console.log(`  ✓ ${label}`);
  else {
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
    failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
  }
}
function loadPlaywright() {
  for (const candidate of ["playwright", process.env.PLAYWRIGHT_PATH].filter(Boolean)) {
    try { return require(candidate); } catch { /* next */ }
  }
  console.error("Playwright not found. Install it (`npm i -D playwright`) or set PLAYWRIGHT_PATH.");
  process.exit(2);
}
let url = process.argv[2] || process.env.ONBOARD_E2E_URL || "";
if (!url) {
  const logFile = process.env.ONBOARD_E2E_LOG || ".tmp/server-v9b.log";
  if (existsSync(logFile)) {
    const match = readFileSync(logFile, "utf8").match(/dsh web:\s*(http:\/\/\S+)/);
    if (match) url = match[1];
  }
}
if (!url) {
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" (or ONBOARD_E2E_LOG=server.log) node scripts/e2e-insights.mjs");
  process.exit(2);
}
if (!existsSync(statePath)) {
  console.error(`state.json not found at ${statePath}; set ONBOARD_E2E_STATE_DIR or start the verification profile first.`);
  process.exit(2);
}

const token = (() => { try { return new URL(url).searchParams.get("token") || ""; } catch { return ""; } })();
const fmt = (value) => (Number(value) || 0).toLocaleString("en-US");
const num = (text) => Number(String(text).replace(/[^\d.-]/g, "")) || 0;
const oneLine = (text) => String(text || "").replace(/\s+/g, " ").trim();

function readJsonFile(path) {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; }
}
function readInsightsEnvelope() { return readJsonFile(insightsPath); }
function readLedger() { return readInsightsEnvelope()?.insights || null; }
function readState() { return readJsonFile(statePath); }
function activityCount(part) {
  return (readState()?.activity || []).filter((entry) => String(entry.message || "").includes(part)).length;
}
async function waitForNewStateActivity(part, previousCount, timeout = 7000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const state = readState();
    const count = (state?.activity || []).filter((entry) => String(entry.message || "").includes(part)).length;
    if (count > previousCount) return state;
    await page.waitForTimeout(150);
  }
  return null;
}
// The host deliberately runs a local refresh every refreshIntervalSeconds.
// The acceptance profile's interval is 300 s, so a long run can legitimately
// cross one auto-refresh tick. Only timestamps/etag may differ in that case,
// and only after a full interval has elapsed since the previous successful
// check; settings, drafts and every synced content field must still match.
function cacheInvariant(before, after) {
  if (isDeepStrictEqual(before, after)) return { ok: true, mode: "exact" };
  if (!before || !after) return { ok: false, mode: "missing" };
  const prevAt = Date.parse(before.lastCheckedAt || "");
  const nextAt = Date.parse(after.lastCheckedAt || "");
  const intervalMs = 300 * 1000;
  const autoWindowElapsed = Number.isFinite(prevAt) && Date.now() - prevAt >= intervalMs - 5000;
  const advancedByInterval = Number.isFinite(prevAt) && Number.isFinite(nextAt) && nextAt - prevAt >= intervalMs - 5000 && nextAt - prevAt <= intervalMs + 20000;
  const stripVolatile = ({ savedAt: _savedAt, lastCheckedAt: _lastCheckedAt, etag: _etag, treeEtag: _treeEtag, ...rest }) => rest;
  return { ok: autoWindowElapsed && advancedByInterval && isDeepStrictEqual(stripVolatile(before), stripVolatile(after)), mode: "auto-refresh" };
}
function readHistoryRaw() {
  try { return readFileSync(historyPath, "utf8"); } catch { return ""; }
}
function computeExpected() {
  const state = readState();
  const ledger = readLedger();
  if (!state || !ledger) return null;
  const standards = effectiveStandards(state.cache, state.settings);
  return { state, ledger, analysis: analyzeInsights(ledger, { standards }) };
}
function stateInvariant(state) {
  return { settings: state?.settings ?? null, cache: state?.cache ?? null, drafts: state?.drafts ?? null };
}

// Start from a clean screenshots directory owned by this script.
mkdirSync(shots, { recursive: true });
for (const name of readdirSync(shots)) {
  if (/\.(png|md|json)$/i.test(name)) {
    try { unlinkSync(join(shots, name)); } catch { /* best effort */ }
  }
}

const { chromium } = loadPlaywright();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  colorScheme: "dark",
  acceptDownloads: true,
  permissions: ["clipboard-read", "clipboard-write"]
});
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(`PAGEERROR ${e.message}`));

let step = 0;
async function snap(name) {
  await dismissToasts();
  await page.waitForTimeout(220);
  const file = join(shots, `${String(++step).padStart(2, "0")}-${name}.png`);
  await page.screenshot({ path: file });
  console.log(`  · screenshot ${file}`);
  return file;
}

async function toast(part, timeout = 30000) {
  const loc = page.locator(".ob-toast", { hasText: part }).first();
  await loc.waitFor({ state: "visible", timeout });
  return oneLine(await loc.innerText());
}
async function dismissToasts() {
  for (let i = 0; i < 4; i += 1) {
    if (!(await page.locator(".ob-toast__close").count())) break;
    await page.evaluate(() => { for (const button of document.querySelectorAll(".ob-toast__close")) button.click(); });
    await page.waitForTimeout(260);
  }
  await page.waitForFunction(() => !document.querySelector(".ob-toast"), null, { timeout: 2500 }).catch(() => {});
}
async function scrollMain(top) {
  await page.evaluate((value) => {
    const main = document.querySelector(".ob-main__scroll");
    if (main) main.scrollTop = value === "bottom" ? main.scrollHeight : value;
  }, top);
  await page.waitForTimeout(420);
}
async function scrollToSelector(selector, offset = 76) {
  const target = await page.evaluate(({ sel, extra }) => {
    const main = document.querySelector(".ob-main__scroll");
    const el = document.querySelector(sel);
    if (!main || !el) return null;
    return Math.max(0, el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - extra);
  }, { sel: selector, extra: offset });
  if (target === null) throw new Error(`scroll target not found: ${selector}`);
  await scrollMain(target);
}
async function openNav() {
  if (await page.locator(".ob-topbar__menu").isVisible().catch(() => false)) {
    const sidebar = page.locator(".ob-sidebar");
    const hidden = await sidebar.getAttribute("aria-hidden");
    const open = await sidebar.evaluate((node) => node.classList.contains("is-open"));
    if (hidden === "true" || !open) { await page.locator(".ob-topbar__menu").click(); await page.waitForTimeout(420); }
  }
}
async function gotoView(label) {
  await openNav();
  await page.locator(".ob-nav__item", { hasText: label }).first().click();
  await page.waitForTimeout(540);
}
async function findAcceptanceSession() {
  let session = page.getByText(sessionTitle, { exact: true }).first();
  if (!(await session.count())) {
    // After a restart the sidebar collapses its long session list, and the
    // "展开其余" list can stay virtualized. The DSH workspace search is the
    // reliable way to surface a session created by an earlier acceptance run.
    const search = page.locator('button[aria-label="搜索会话"]').first();
    if (await search.count()) {
      await search.click();
      const input = page.locator('input[placeholder="搜索会话名称"]').first();
      await input.waitFor({ state: "visible", timeout: 6000 });
      await input.fill(sessionTitle);
      await page.waitForTimeout(1600);
      session = page.getByText(sessionTitle, { exact: true }).first();
    }
  }
  if (!(await session.count())) {
    const expand = page.getByText(/展开其余\s*\d+\s*个会话/).first();
    if (await expand.count()) { await expand.click(); await page.waitForTimeout(900); }
    session = page.getByText(sessionTitle, { exact: true }).first();
  }
  if (!(await session.count())) throw new Error(`acceptance session not found: ${sessionTitle}`);
  return session;
}
async function clickOnboardTab() {
  let tab = page.locator('[role="tab"]').filter({ hasText: /同频 Onboard/ }).first();
  if (!(await tab.count())) tab = page.getByText("同频 Onboard", { exact: true }).first();
  await tab.click();
  await page.waitForSelector(".ob-root", { state: "visible", timeout: 25000 });
  await page.waitForTimeout(780);
}
async function openInsights({ refresh = false } = {}) {
  await clickOnboardTab();
  if (!(await page.locator(".ob-ins").isVisible().catch(() => false))) {
    await gotoView("团队洞察");
  }
  await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 20000 });
  await page.waitForTimeout(850);
  if (refresh) {
    await dismissToasts();
    await page.locator('[data-ins-action="refresh"]').click();
    const text = await toast("洞察数据已刷新");
    assert(/已从本机观测台账重新聚合/.test(text), "manual refresh confirms it re-aggregated the local ledger", text);
    await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 15000 });
    await page.waitForTimeout(700);
  }
  return await page.locator(".ob-ins").getAttribute("data-ins-activity");
}
async function enterApp() {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3300);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(650); }
  if (!(await page.locator(".ob-root").isVisible().catch(() => false))) {
    const session = await findAcceptanceSession();
    await session.click();
    await page.waitForTimeout(2200);
  }
  // The app may reopen on the conversation tab of the acceptance session;
  // switch to the plugin tab explicitly instead of assuming it is active.
  if (!(await page.locator(".ob-root").isVisible().catch(() => false))) {
    await clickOnboardTab();
  }
  await page.waitForSelector(".ob-root", { timeout: 25000 });
  await page.waitForTimeout(650);
}

const seedPrompt = [
  "这是同频 Onboard Sync 团队洞察的真实观测会话。请严格按顺序调用以下 5 个工具，不要调用其他工具，不要修改任何文件，也不要运行命令：",
  "1. onboard_list，参数 query=\"发布\"",
  "2. onboard_search，参数 query=\"验证\"",
  "3. onboard_get，参数 id=\"verify-before-delivery\"",
  "4. onboard_get，参数 id=\"clear-delivery-notes\"",
  "5. onboard_search，参数 query=\"回滚\"",
  "最后用两句中文概括读到的两条标准要点。"
].join("\n");

async function openConversation() {
  let tab = page.locator('[role="tab"]').filter({ hasText: /^\s*对话\s*$/ }).first();
  if (!(await tab.count())) tab = page.getByText("对话", { exact: true }).first();
  await tab.click();
  await page.waitForSelector('[contenteditable="true"]', { state: "visible", timeout: 15000 });
  await page.waitForTimeout(650);
}
async function seedObservations() {
  await openConversation();
  const composer = page.locator('[contenteditable="true"]').last();
  await composer.click();
  await page.waitForTimeout(250);
  await composer.fill(seedPrompt);
  await page.waitForTimeout(550);
  const send = page.getByRole("button", { name: "发送消息", exact: true });
  await send.waitFor({ state: "visible", timeout: 10000 });
  await send.click();
  const startedAt = Date.now();
  let lastLog = 0;
  let lastInfo = null;
  while (Date.now() - startedAt < 150000) {
    await page.waitForTimeout(1500);
    const current = computeExpected();
    const totals = current?.ledger?.totals || {};
    const stop = await page.getByRole("button", { name: /停止/ }).count();
    lastInfo = { stop, toolCalls: totals.toolCalls, gets: totals.toolGets, searches: totals.toolSearches, lists: totals.toolLists, renders: totals.promptRenders };
    if (Date.now() - lastLog > 10000) { console.log("  · seed wait", JSON.stringify(lastInfo)); lastLog = Date.now(); }
    // Tool results are rendered inside collapsed cards, so checking for
    // standard text in the transcript is not a reliable completion signal.
    // The observable contract of this seed turn is the recorded tool calls
    // plus the disappearance of the stop button; the ledger itself counts
    // the five tools in order.
    if (stop === 0 && (totals.toolCalls || 0) >= 5 && (totals.toolGets || 0) >= 2 && (totals.toolLists || 0) >= 1 && (totals.toolSearches || 0) >= 2) {
      await page.waitForTimeout(2600);
      return computeExpected();
    }
  }
  throw new Error(`seed turn did not settle: ${JSON.stringify(lastInfo)}`);
}

try {
  console.log("\n[1/10] Open Team Insights");
  await enterApp();
  const initialActivity = await openInsights();
  console.log("  · initial ledger activity:", initialActivity);
  assert(await page.locator(".ob-nav__item").count() === 11, "navigation exposes eleven views including Team Insights");
  assert((await page.locator(".ob-ins-head").innerText()).includes("团队洞察"), "Team Insights view is open in the real DSH shell");
  assert((await page.locator(".ob-ins-head").innerText()).includes("不含提示词正文"), "privacy promise is visible before observing anything");

  console.log("\n[2/10] Reset dialog: focus, Escape, cancel, confirm, local-only invariants");
  const beforeReset = {
    state: stateInvariant(readState()),
    history: readHistoryRaw()
  };
  await dismissToasts();
  await page.locator('[data-ins-action="reset"]').click();
  await page.waitForSelector('[role="alertdialog"]', { timeout: 10000 });
  await page.waitForTimeout(400);
  const dialogTitle = oneLine(await page.locator("#ob-ins-modal-title").innerText());
  const dialogDesc = oneLine(await page.locator("#ob-ins-modal-desc").innerText());
  assert(dialogTitle === "重置本机洞察数据？", "reset confirmation is an alert dialog with a clear question", dialogTitle);
  assert(/不会修改规范、同步缓存、快照或 GitHub 仓库；此操作不可撤销/.test(dialogDesc), "dialog explains that only the insights ledger is cleared", dialogDesc.slice(0, 160));
  assert((await page.locator(".ob-ins-dialog").getAttribute("aria-modal")) === "true", "reset dialog declares aria-modal");
  const initialFocus = await page.evaluate(() => document.activeElement?.getAttribute("data-ins-action") || document.activeElement?.tagName || "");
  assert(initialFocus === "cancel-reset", "reset dialog opens with focus on the safe cancel button", initialFocus);
  // Capture the archived dialog in its real initial state: focus on the safe
  // cancel action. The Tab-cycle check below deliberately moves focus, so it
  // must happen after this frame (the previous order put the focus ring on the
  // destructive action in the archived evidence).
  await snap("insights-reset-dialog-1440");
  for (let i = 0; i < 4; i += 1) await page.keyboard.press("Tab");
  assert(await page.evaluate(() => Boolean(document.activeElement?.closest(".ob-ins-dialog"))), "Tab keeps focus trapped inside the reset dialog");

  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".ob-ins-dialog"), null, { timeout: 5000 });
  await page.waitForTimeout(350);
  assert((await page.locator('[role="alertdialog"]').count()) === 0, "Escape closes the reset dialog without resetting");
  const afterEscapeFocus = await page.evaluate(() => document.activeElement?.getAttribute("data-ins-action") || "");
  assert(afterEscapeFocus === "reset", "focus returns to the reset trigger after Escape", afterEscapeFocus);

  await page.locator('[data-ins-action="reset"]').click();
  await page.waitForSelector('.ob-ins-dialog', { timeout: 5000 });
  await page.locator('[data-ins-action="cancel-reset"]').click();
  await page.waitForFunction(() => !document.querySelector(".ob-ins-dialog"), null, { timeout: 5000 });
  await page.waitForTimeout(250);
  const afterCancelFocus = await page.evaluate(() => document.activeElement?.getAttribute("data-ins-action") || "");
  assert(afterCancelFocus === "reset", "cancel returns focus to the reset trigger", afterCancelFocus);

  await page.locator('[data-ins-action="reset"]').click();
  await page.waitForSelector('.ob-ins-dialog', { timeout: 5000 });
  const resetMarkCountBefore = activityCount("团队洞察已重置");
  await page.locator('[data-ins-action="confirm-reset"]').click();
  const resetToast = await toast("洞察数据已重置");
  assert(/本机观测计数已清空，起点重置为现在；规范与快照不受影响/.test(resetToast), "reset toast states that only local observation counters were cleared", resetToast);
  await page.waitForSelector('.ob-ins[data-ins-activity="false"]', { timeout: 15000 });
  // addActivity() persists state.json asynchronously right after the reset RPC
  // resolves. Wait for a NEW activity entry (count greater than before this
  // click, not any old entry from a previous run) before snapshotting.
  const persistedResetState = await waitForNewStateActivity("团队洞察已重置", resetMarkCountBefore);
  assert(Boolean(persistedResetState), "reset wrote a new activity marker to state.json");
  await page.waitForTimeout(500);

  const afterResetState = readState();
  assert(isDeepStrictEqual(stateInvariant(afterResetState), beforeReset.state), "reset keeps local settings, sync cache and drafts exactly unchanged", JSON.stringify({ settings: isDeepStrictEqual(afterResetState.settings, beforeReset.state.settings), cache: isDeepStrictEqual(afterResetState.cache, beforeReset.state.cache), drafts: isDeepStrictEqual(afterResetState.drafts, beforeReset.state.drafts) }));
  assert(!isDeepStrictEqual(afterResetState.cache, undefined), "sync cache still exists after reset");
  const resetActivity = (afterResetState.activity || []).slice(0, 3).map((entry) => entry.message || "");
  assert(resetActivity.some((message) => message.includes("团队洞察已重置")), "reset-only activity mark was recorded", JSON.stringify(resetActivity));
  assert(!resetActivity.slice(0, 1).some((message) => message.includes("手动检查")), "reset does not trigger a GitHub sync round-trip", JSON.stringify(resetActivity));
  assert((await page.locator(".ob-ins-head").innerText()).includes("团队洞察") && (await page.locator(".ob-ins").getAttribute("data-ins-activity")) === "false", "reset leaves the Insights view open with an empty ledger");
  assert(readHistoryRaw() === beforeReset.history, "reset leaves the snapshot history file byte-identical");
  const resetLedger = readLedger();
  assert(resetLedger && resetLedger.totals.promptRenders === 0 && resetLedger.totals.toolCalls === 0 && resetLedger.recent.length === 0 && Object.keys(resetLedger.standards || {}).length === 0, "insights.json now holds zero counts and no observations");

  const resetExpected = computeExpected();
  assert(resetExpected && resetExpected.analysis.hasActivity === false, "analysis reports an empty ledger after reset");
  const resetCoverage = resetExpected.analysis.coverage;
  assert(resetCoverage.total === 11 && resetCoverage.active === 0 && resetCoverage.read === 0 && resetCoverage.searched === 0 && resetCoverage.silent === 11, "empty coverage marks all eleven standards as not yet used", JSON.stringify(resetCoverage));
  const emptyText = oneLine(await page.locator(".ob-ins").innerText());
  assert(/第一手数据，来自一次真实使用/.test(emptyText), "empty state invites the first real use instead of showing fake data");
  assert((await page.locator(".ob-ins-donut").getAttribute("aria-label")) === "规范触达覆盖 0%：0 / 11 条规范已被注入、读取或检索命中", "donut announces 0% coverage after reset");
  assert(await page.locator('[data-ins-legend="silent"] b').innerText() === "11", "legend shows all standards as not yet used");
  assert(await page.locator("[data-ins-standard]").count() === 11 && (await page.locator("[data-ins-standard]").evaluateAll((nodes) => nodes.every((node) => node.getAttribute("data-ins-status") === "silent"))), "coverage table renders eleven silent rows after reset");
  assert(await page.locator("[data-ins-event]").count() === 0 && await page.locator("[data-ins-workspace]").count() === 0, "no recent activity or workspaces remain after reset");
  for (const key of ["renders", "chars", "tools", "gaps"]) {
    assert(num(await page.locator(`[data-ins-stat="${key}"] .ob-ins-stat__value`).innerText()) === 0, `empty stat ${key} shows zero`);
  }
  await snap("insights-empty-1440");

  console.log("\n[3/10] Seed one real acceptance-session turn with five onboard tool calls");
  await dismissToasts();
  await scrollMain(0);
  await seedObservations();
  const seeded = computeExpected();
  assert(seeded && seeded.analysis.hasActivity === true, "seeding produced a non-empty observation ledger");
  const a = seeded.analysis;
  const c = a.coverage;
  const t = a.totals;
  console.log("  · seeded totals:", JSON.stringify(t));
  console.log("  · seeded coverage:", JSON.stringify(c));
  assert(t.toolLists === 1 && t.toolGets === 2 && t.toolSearches === 2 && t.toolCalls === 5, "the seed turn recorded exactly five tool calls (1 list, 2 get, 2 search)", JSON.stringify(t));
  assert(t.searchMisses === 0 && t.omitted === 0 && t.truncatedRenders === 0, "no search misses, budget omissions or truncations in the seed turn", JSON.stringify(t));
  assert(t.promptRenders >= 1 && t.promptChars > 0 && t.avgPromptChars === Math.round(t.promptChars / t.promptRenders), "prompt render and character totals are internally consistent", JSON.stringify({ renders: t.promptRenders, chars: t.promptChars, avg: t.avgPromptChars }));
  assert(c.total === 11 && c.active === 8 && c.read === 1 && c.searched === 0 && c.silent === 2 && c.budget === 0 && c.disabled === 0, "exclusive main-channel coverage is active 8 / read-only 1 / silent 2", JSON.stringify(c));
  assert(c.injectedStandards === 8 && c.readStandards === 2, "secondary counters show 8 injected and 2 read standards");
  const readRow = a.standards.find((row) => row.id === "clear-delivery-notes");
  const verifyRow = a.standards.find((row) => row.id === "verify-before-delivery");
  assert(readRow?.status === "read" && readRow.statusLabel === "仅读取" && readRow.injections === 0 && readRow.reads === 1 && readRow.searchHits === 1, "an on-demand standard read via tools is classified as '仅读取', not injected", JSON.stringify(readRow));
  assert(verifyRow?.status === "active" && verifyRow.injections >= 1 && verifyRow.reads === 1 && verifyRow.searchHits >= 1, "'verify-before-delivery' keeps its primary active status while secondary counters accumulate", JSON.stringify(verifyRow));
  for (const id of ["ui-craft-bar", "versioned-iterations"]) {
    const row = a.standards.find((item) => item.id === id);
    assert(row?.status === "silent" && row.injections === 0 && row.reads === 0 && row.searchHits === 0, `${id} stays in the silent group (outside prompt budget and not touched)`, JSON.stringify(row));
  }
  assert(a.workspaces.length === 1 && a.workspaces[0].label === "D:/agent working" && a.workspaces[0].renders === t.promptRenders && a.workspaces[0].chars === t.promptChars, "workspace heat maps the real session cwd to D:/agent working", JSON.stringify(a.workspaces));
  assert(a.recent.length === t.promptRenders + t.toolCalls && a.recent.every((entry) => entry.workspace === "D:/agent working" && entry.cwd === "D:/agent working"), "every observation — injection, list, get and search — inherits the real session workspace", JSON.stringify(a.recent.slice(0, 3)));
  const seededState = seeded.state;
  const seededCacheCheck = cacheInvariant(afterResetState.cache, seededState.cache);
  assert(isDeepStrictEqual(seededState.settings, afterResetState.settings) && isDeepStrictEqual(seededState.drafts, afterResetState.drafts) && seededCacheCheck.ok, "real observations do not mutate settings, drafts or synced content", JSON.stringify({ settings: isDeepStrictEqual(seededState.settings, afterResetState.settings), drafts: isDeepStrictEqual(seededState.drafts, afterResetState.drafts), cacheMode: seededCacheCheck.mode }));
  assert(readHistoryRaw() === beforeReset.history, "real observations leave the snapshot history file byte-identical");

  console.log("\n[4/10] Reload Insights and verify every number against the ledger");
  const activityAfterSeed = await openInsights({ refresh: true });
  assert(activityAfterSeed === "true", "Insights reloads as an active view after returning from the conversation");
  await page.waitForTimeout(700);
  const fresh = computeExpected();
  const fa = fresh.analysis;
  const fc = fa.coverage;
  const ft = fa.totals;
  const insText = oneLine(await page.locator(".ob-ins").innerText());
  assert(num(await page.locator('[data-ins-stat="renders"] .ob-ins-stat__value').innerText()) === ft.promptRenders, "stat 01 matches promptRenders from the ledger");
  assert(num(await page.locator('[data-ins-stat="chars"] .ob-ins-stat__value').innerText()) === ft.avgPromptChars, "stat 02 shows average prompt characters per render");
  assert(num(await page.locator('[data-ins-stat="tools"] .ob-ins-stat__value').innerText()) === ft.toolCalls, "stat 03 matches toolCalls from the ledger");
  assert(num(await page.locator('[data-ins-stat="gaps"] .ob-ins-stat__value').innerText()) === fa.gaps.length, "stat 04 matches the analyzer's attention-signal count");
  const rendersSub = oneLine(await page.locator('[data-ins-stat="renders"] .ob-ins-stat__sub').innerText());
  assert(rendersSub.includes(`已注入 ${fmt(fc.injectedStandards)} 条规范`) && rendersSub.includes(`占标准库 ${Math.round((fc.injectedStandards / fc.total) * 100)}%`), "render stat explains the cumulative injected-standard share", rendersSub);
  assert((await page.locator('[data-ins-stat="renders"] .ob-ins-stat__sub').getAttribute("data-ins-injected")) === String(fc.injectedStandards), "render stat exposes the cumulative injected count as a data hook");
  const charsSub = oneLine(await page.locator('[data-ins-stat="chars"] .ob-ins-stat__sub').innerText());
  assert(charsSub.includes(`累计 ${fmt(ft.promptChars)} 字`) && charsSub.includes(`预算截断 ${fmt(ft.truncatedRenders)} 次`), "character stat reports cumulative chars and truncations", charsSub);
  const toolsSub = oneLine(await page.locator('[data-ins-stat="tools"] .ob-ins-stat__sub').innerText());
  assert(toolsSub.includes(`读取 ${fmt(ft.toolGets)}`) && toolsSub.includes(`检索 ${fmt(ft.toolSearches)}`) && toolsSub.includes(`浏览 ${fmt(ft.toolLists)}`), "tool stat breaks calls down into get / search / list", toolsSub);
  const gapsSub = oneLine(await page.locator('[data-ins-stat="gaps"] .ob-ins-stat__sub').innerText());
  assert(gapsSub.includes(`被预算挤出 ${fmt(ft.omitted)} 次`) && gapsSub.includes(`检索未命中 ${fmt(ft.searchMisses)} 次`), "signal stat reports omissions and search misses", gapsSub);

  const reached = fc.active + fc.read + fc.searched;
  const percent = Math.round((reached / fc.total) * 100);
  assert((await page.locator(".ob-ins-donut").getAttribute("aria-label")) === `规范触达覆盖 ${percent}%：${reached} / ${fc.total} 条规范已被注入、读取或检索命中`, "donut announces the computed coverage percentage");
  for (const key of ["active", "read", "searched", "budget", "silent", "disabled"]) {
    const value = num(await page.locator(`[data-ins-legend="${key}"] b`).innerText());
    assert(value === (fc[key] || 0), `legend ${key} equals analysis ${fc[key] || 0}`, String(value));
  }
  const coverSummary = oneLine(await page.locator(".ob-ins-cover__summary").innerText());
  assert(coverSummary.includes(`已注入 ${fmt(fc.active)}`) && coverSummary.includes(`仅读取 ${fmt(fc.read)}`) && coverSummary.includes(`仅检索 ${fmt(fc.searched)}`) && coverSummary.includes(`触达 ${reached} / ${fc.total}`), "coverage summary uses exclusive labels and the reached ratio", coverSummary);

  const rowNodes = page.locator("[data-ins-standard]");
  assert(await rowNodes.count() === fa.standards.length, "coverage table lists every standard", `${await rowNodes.count()} rows`);
  let rowsMismatch = "";
  for (const expectedRow of fa.standards) {
    const node = page.locator(`[data-ins-standard="${expectedRow.id}"]`);
    const status = await node.getAttribute("data-ins-status");
    const values = (await node.locator(".ob-ins-col--num").allInnerTexts()).map(num);
    const label = oneLine(await node.innerText());
    if (status !== expectedRow.status || values.length !== 4 || values[0] !== expectedRow.injections || values[1] !== expectedRow.reads || values[2] !== expectedRow.searchHits || values[3] !== expectedRow.omissions || !label.includes(expectedRow.statusLabel)) {
      rowsMismatch = `${expectedRow.id}: dom=${status}/${JSON.stringify(values)} expected=${expectedRow.status}/${expectedRow.injections},${expectedRow.reads},${expectedRow.searchHits},${expectedRow.omissions}`;
      break;
    }
  }
  assert(!rowsMismatch, "every coverage row mirrors its status, counters and exclusive status label", rowsMismatch);
  const readRowText = oneLine(await page.locator('[data-ins-standard="clear-delivery-notes"]').innerText());
  assert(readRowText.includes("仅读取") && readRowText.includes("按需检索"), "on-demand read row shows its exclusive status and activation layer", readRowText.slice(0, 120));
  assert(insText.includes("仅读取") && insText.includes("仅检索") && !insText.includes("已读取"), "the UI consistently uses '仅读取' / '仅检索' instead of the misleading old labels");

  const sumRenders = fa.daily.reduce((sum, day) => sum + day.promptRenders, 0);
  const sumTools = fa.daily.reduce((sum, day) => sum + day.toolCalls, 0);
  assert((await page.locator(".ob-ins-chart").getAttribute("aria-label")) === `最近 14 天使用趋势：提示词渲染 ${sumRenders} 次，工具调用 ${sumTools} 次`, "trend chart aria-label equals the summed fourteen-day series");
  const dayNodes = page.locator("[data-ins-day]");
  assert(await dayNodes.count() === 14, "trend chart renders fourteen daily buckets");
  const lastDay = fa.daily[fa.daily.length - 1];
  const dayRoles = await dayNodes.evaluateAll((nodes) => nodes.map((node) => ({ role: node.getAttribute("role"), label: node.getAttribute("aria-label"), date: node.getAttribute("data-ins-day") })));
  assert(dayRoles.every((day, index) => day.role === "img" && day.date === fa.daily[index].date && day.label === `${fa.daily[index].date}：注入 ${fa.daily[index].promptRenders} 次，工具调用 ${fa.daily[index].toolCalls} 次`), "every daily trend bucket exposes role=img and its daily counts to assistive technology", JSON.stringify(dayRoles.filter((day) => day.role !== "img").slice(0, 2)));
  const trendA11y = await page.locator(".ob-ins-chart").ariaSnapshot();
  assert(trendA11y.includes(`${lastDay.date}：注入 ${lastDay.promptRenders} 次，工具调用 ${lastDay.toolCalls} 次`), "the trend accessibility tree includes the per-day injection and tool counts", trendA11y.slice(0, 300));
  assert((await dayNodes.last().getAttribute("data-ins-day")) === lastDay.date, "the last trend bucket is today (UTC)", lastDay.date);
  assert((await dayNodes.last().getAttribute("aria-label")) === `${lastDay.date}：注入 ${lastDay.promptRenders} 次，工具调用 ${lastDay.toolCalls} 次`, "today's bucket shows today's render and tool counts", await dayNodes.last().getAttribute("aria-label"));

  const gapKinds = await page.locator("[data-ins-gap]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-ins-gap")));
  assert(isDeepStrictEqual(gapKinds, fa.gaps.slice(0, 6).map((gap) => gap.kind || "gap")), "quality signals match the analyzer's gap list", JSON.stringify(gapKinds));
  assert(fa.gaps.some((gap) => gap.kind === "manual-never-read"), "the two unread on-demand standards surface as an actionable quality signal", JSON.stringify(fa.gaps.map((gap) => gap.kind)));
  const qualityText = oneLine(await page.locator(".ob-ins-quality").innerText());
  assert(fa.gaps.every((gap) => qualityText.includes(gap.title)), "each rendered quality signal shows its title from the analyzer");
  const suggestionIds = await page.locator("[data-ins-suggestion]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-ins-suggestion")));
  assert(isDeepStrictEqual(suggestionIds, fa.suggestions.map((item) => item.id)), "next-move suggestions match the analyzer", JSON.stringify(suggestionIds));
  assert(suggestionIds.includes("healthy"), "a healthy library yields the 'run full doctor' recommendation");

  const wsNodes = page.locator("[data-ins-workspace]");
  assert(await wsNodes.count() === fa.workspaces.length, "workspace heat lists each observed workspace", `${await wsNodes.count()}`);
  assert(!/仅显示渲染次数最高的\s*6\s*个/.test(insText), "workspace heat does not silently cap the displayed list at six");
  const wsText = oneLine(await wsNodes.first().innerText());
  assert((await wsNodes.first().getAttribute("data-ins-workspace")) === "D:/agent working" && wsText.includes(`${fmt(fa.workspaces[0].renders)} 次`) && wsText.includes(`${fmt(fa.workspaces[0].chars)} 字`) && wsText.includes("D:/agent working"), "workspace heat shows the real path, render count and characters", wsText);
  const eventKinds = await page.locator("[data-ins-event]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-ins-event")));
  assert(isDeepStrictEqual(eventKinds, fa.recent.map((entry) => entry.kind || "event")), "recent timeline renders every recorded observation in order", JSON.stringify({ dom: eventKinds.length, ledger: fa.recent.length }));
  const whereTexts = (await page.locator(".ob-ins-event__where").allInnerTexts()).map((text) => text.trim());
  assert(whereTexts.length === fa.recent.length && whereTexts.every((text) => text === "D:/agent working"), "every rendered observation is attributed to D:/agent working", JSON.stringify({ where: whereTexts.length, ledger: fa.recent.length }));
  assert(!/未归属工作区/.test(insText), "the old 'unassigned workspace' fallback no longer appears in real observations");
  assert(oneLine(await page.locator(".ob-ins-recent .ob-ins-panel__count").innerText()).includes(`${fmt(fa.recent.length)}`), "recent panel counter matches the number of recorded events");
  const listObserved = fa.recent.find((entry) => entry.kind === "tool_list");
  assert(Boolean(listObserved) && insText.includes(`列出当前可见的 ${fmt(listObserved.count)} 条规范索引`) && !insText.includes("浏览当前注入预算内的"), "tool_list observation describes the catalog listing without claiming an injection-budget subset", JSON.stringify(listObserved));
  assert(/提示词正文|只保存计数、规范 ID、工作区标签与时间戳/.test(insText), "privacy footer explains what is and is not stored");

  console.log("\n[5/10] Privacy: ledger, page and export contain no prompt, query text or token");
  const rawLedger = readFileSync(insightsPath, "utf8");
  const secretNeedles = ["严格按顺序调用以下 5 个工具", "团队洞察的真实观测会话", "最后用两句中文概括"];
  assert(secretNeedles.every((needle) => !rawLedger.includes(needle)), "insights.json stores no prompt or model-response text");
  assert(!/"(?:query|queries|prompt|promptText|promptBody|sessionTitle|transcript|messages)"/.test(rawLedger), "insights.json has no query, prompt or transcript fields");
  assert(!token || (!rawLedger.includes(token) && !insText.includes(token)), "no access token leaks into the ledger or the Insights page", token ? "token string present" : "");

  console.log("\n[6/10] Markdown export and clipboard copy");
  await dismissToasts();
  await scrollMain(0);
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 25000 }),
    page.locator('[data-ins-action="export"]').click()
  ]);
  const suggested = download.suggestedFilename();
  const exportPath = join(shots, "insights-report.md");
  await download.saveAs(exportPath);
  const report = readFileSync(exportPath, "utf8");
  const exportToast = await toast("洞察报告已导出");
  assert(/Markdown 已下载到本机/.test(exportToast), "export reports that the Markdown download started", exportToast);
  const repository = fresh.state.cache.repository || fresh.state.settings.repository;
  const slug = `${repository.owner}-${repository.repo}`.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  assert(suggested === `onboard-insights-${slug}-${new Date().toISOString().slice(0, 10)}.md`, "export filename names the repository and UTC date", suggested);
  assert(report.startsWith("# 团队洞察 · Onboard Sync"), "exported Markdown has the Team Insights heading");
  assert(report.includes("覆盖（按主渠道互斥归类）") && report.includes(`共 11 条；已注入 ${fc.active}、仅读取 ${fc.read}、仅检索 ${fc.searched}、预算外 ${fc.budget}、已停用 ${fc.disabled}、尚未用到 ${fc.silent}`), "export contains the exclusive coverage summary from the live ledger");
  assert(report.includes("`clear-delivery-notes`") && report.includes("`D:/agent working`"), "export includes the on-demand standard id and real workspace label");
  assert(secretNeedles.every((needle) => !report.includes(needle)) && (!token || !report.includes(token)), "exported report contains no prompt text, query text or token");

  await dismissToasts();
  const copyButton = page.locator("button.ob-ins-copy").first();
  assert(await copyButton.count() === 1, "copy Markdown button is available once analysis is loaded");
  await copyButton.click();
  const copyToast = await toast("复制 Markdown", 8000);
  assert(/复制 Markdown/.test(copyToast), "copy action reports success through a toast", copyToast);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
  // Windows returns CRLF from the clipboard even though navigator.clipboard.writeText
  // received LF. Compare line endings normalized, plus the one generation timestamp.
  const normalizeClipboard = (text) => text.replace(/\r\n/g, "\n").replace(/生成于 [^。]+。/, "生成于 X。");
  const clipNormalized = normalizeClipboard(clip);
  const reportNormalized = normalizeClipboard(report);
  if (!(clip.length > 500 && clipNormalized === reportNormalized)) {
    writeFileSync(join(shots, "insights-clipboard.debug.md"), clip);
    const clipLines = clip.split("\n");
    const reportLines = report.split("\n");
    let firstDiff = -1;
    for (let i = 0; i < Math.max(clipLines.length, reportLines.length); i += 1) {
      if (clipLines[i] !== reportLines[i]) { firstDiff = i; break; }
    }
    console.log("  · clipboard diagnostic:", JSON.stringify({ clipLength: clip.length, reportLength: report.length, firstDiff, clipLine: clipLines[firstDiff]?.slice(0, 180), reportLine: reportLines[firstDiff]?.slice(0, 180), clipboardHead: clip.slice(0, 100) }));
  }
  assert(clip.length > 500 && clipNormalized === reportNormalized, "clipboard Markdown matches the downloaded report (ignoring the generation timestamp)");
  await dismissToasts();

  console.log("\n[7/10] Open a standard from the coverage map; Escape returns focus");
  await scrollToSelector(".ob-ins-cover", 70);
  const rowLink = page.locator('[data-ins-standard="clear-delivery-notes"] button.ob-ins-std__link').first();
  await rowLink.click();
  await page.waitForSelector(".ob-drawer", { state: "visible", timeout: 8000 });
  await page.waitForTimeout(350);
  const drawerText = oneLine(await page.locator(".ob-drawer").innerText());
  assert(drawerText.includes("交付说明写法") && drawerText.includes("clear-delivery-notes"), "clicking the '仅读取' row opens its standard detail drawer", drawerText.slice(0, 100));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".ob-drawer"), null, { timeout: 5000 });
  await page.waitForTimeout(350);
  assert(await page.locator(".ob-ins").isVisible() && await page.locator(".ob-drawer").count() === 0, "Escape closes the drawer and returns to Team Insights");
  const drawerReturnFocus = await page.evaluate(() => document.activeElement?.getAttribute("title") || "");
  assert(drawerReturnFocus === "打开规范：交付说明写法", "focus returns to the coverage-row trigger after closing the drawer", drawerReturnFocus);

  console.log("\n[8/10] Follow the recommendation to the Doctor view and come back");
  await scrollToSelector(".ob-ins-suggests", 70);
  const suggestionButton = page.locator('[data-ins-suggestion="healthy"] .ob-ins-suggest__go').first();
  await suggestionButton.click();
  await page.waitForSelector(".ob-doc", { timeout: 10000 });
  await page.waitForTimeout(450);
  assert((await page.locator(".ob-pagehead__title").innerText()).includes("体检与时光机"), "the recommendation link navigates to the Doctor & Time Machine view");
  await gotoView("团队洞察");
  await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 15000 });
  await page.waitForTimeout(800);
  assert((await page.locator(".ob-ins").getAttribute("data-ins-activity")) === "true", "returning to Insights keeps the real ledger visible");
  await scrollMain(0);

  console.log("\n[9/10] Screenshots: dark desktop, light desktop, 390px mobile");
  await dismissToasts();
  await snap("insights-top-1440");
  await scrollToSelector(".ob-ins-trend", 72);
  await snap("insights-trend-1440");
  await scrollToSelector(".ob-ins-cover", 72);
  await snap("insights-coverage-1440");
  await scrollToSelector(".ob-ins-quality", 72);
  await snap("insights-quality-1440");
  await scrollToSelector(".ob-ins-recent", 72);
  await snap("insights-recent-1440");
  await scrollMain(0);

  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(700);
  await scrollMain(0);
  await snap("insights-light-1440");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(500);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  await gotoView("团队洞察");
  if (await page.locator(".ob-sidebar.is-open").count()) {
    await page.locator(".ob-sidebar__mobilehead .ob-iconbtn").click();
    await page.waitForTimeout(450);
  }
  await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 15000 });
  await page.waitForTimeout(650);
  await scrollMain(0);
  const mobile = await page.evaluate(() => {
    const main = document.querySelector(".ob-main__scroll");
    const root = document.querySelector(".ob-ins");
    const mr = main.getBoundingClientRect();
    const overflow = [];
    for (const el of root.querySelectorAll("*")) {
      if (el.closest(".ob-ins-hero__bg")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && (rect.right > mr.right + 1 || rect.left < mr.left - 1)) {
        overflow.push({ tag: el.tagName, cls: String(el.className || "").slice(0, 70), left: Math.round(rect.left), right: Math.round(rect.right) });
      }
    }
    return { scroll: main.scrollWidth, client: main.clientWidth, body: document.body.scrollWidth, bodyClient: document.body.clientWidth, overflow: overflow.slice(0, 8) };
  });
  assert(mobile.scroll <= mobile.client && mobile.body <= mobile.bodyClient && mobile.overflow.length === 0, "390px Team Insights has no horizontal overflow", JSON.stringify(mobile));
  const mobileA11y = await page.evaluate(() => {
    const root = document.querySelector(".ob-ins");
    const probe = (selector) => {
      const el = root.querySelector(selector);
      if (!el) return null;
      const style = getComputedStyle(el);
      return { fs: parseFloat(style.fontSize), visible: style.display !== "none" && style.visibility !== "hidden" };
    };
    const actions = [...root.querySelectorAll(".ob-ins-act, .ob-ins-suggest__go")].map((el) => {
      const rect = el.getBoundingClientRect();
      return { cls: String(el.className).split(" ").slice(0, 2).join("."), w: Math.round(rect.width), h: Math.round(rect.height) };
    });
    return {
      fonts: {
        kicker: probe(".ob-ins-kicker"),
        heroBody: probe(".ob-ins-hero__copy>p:not(.ob-ins-kicker)"),
        heroMeta: probe(".ob-ins-hero__meta>span"),
        donutLabel: probe(".ob-ins-donut__center span"),
        donutSub: probe(".ob-ins-donut__center em"),
        legend: probe(".ob-ins-legend li"),
        statLabel: probe(".ob-ins-stat__label"),
        statSub: probe(".ob-ins-stat__sub"),
        chartY: probe(".ob-ins-chart__y"),
        chartX: probe(".ob-ins-day>span"),
        privacyP: probe(".ob-ins-privacy p"),
        privacyLimit: probe(".ob-ins-privacy__limit"),
        footnote: probe(".ob-ins-cover__foot"),
        rowText: probe(".ob-ins-std__link, .ob-ins-std>strong")
      },
      actions
    };
  });
  const fontFloors = { kicker: 11, heroBody: 12.5, heroMeta: 12, donutLabel: 12, donutSub: 11.5, legend: 12, statLabel: 12, statSub: 12, chartY: 11, chartX: 11, privacyP: 12, privacyLimit: 11.5, footnote: 12, rowText: 12.5 };
  const badFonts = Object.entries(fontFloors).filter(([key, floor]) => !mobileA11y.fonts[key] || mobileA11y.fonts[key].fs < floor).map(([key, floor]) => `${key}=${mobileA11y.fonts[key] ? mobileA11y.fonts[key].fs : "missing"}<${floor}`);
  assert(badFonts.length === 0, "390px explanatory copy, legends, axes and privacy text meet readable minimum sizes", JSON.stringify(badFonts));
  const smallActions = mobileA11y.actions.filter((action) => action.h < 44 || action.w < 44);
  assert(mobileA11y.actions.length >= 5 && smallActions.length === 0, "390px primary actions provide 44px touch targets", JSON.stringify({ count: mobileA11y.actions.length, small: smallActions }));
  await snap("insights-390-top");
  await scrollToSelector(".ob-ins-cover", 68);
  await snap("insights-390-coverage");
  await scrollToSelector(".ob-ins-trend", 68);
  await snap("insights-390-trend");

  console.log("\n[10/10] Final consistency and artifacts");
  const finalExpected = computeExpected();
  const finalState = finalExpected.state;
  const finalCacheCheck = cacheInvariant(afterResetState.cache, finalState.cache);
  const finalStable = isDeepStrictEqual(finalState.settings, afterResetState.settings) && isDeepStrictEqual(finalState.drafts, afterResetState.drafts) && finalCacheCheck.ok;
  assert(finalStable, `the full insights exercise left settings, drafts and synced content untouched${finalCacheCheck.mode === "auto-refresh" ? " (only timestamps/etag advanced via the scheduled auto-refresh)" : ""}`, JSON.stringify({ settings: isDeepStrictEqual(finalState.settings, afterResetState.settings), drafts: isDeepStrictEqual(finalState.drafts, afterResetState.drafts), cacheMode: finalCacheCheck.mode }));
  assert(readHistoryRaw() === beforeReset.history, "the full insights exercise left the snapshot history file untouched");
  assert(finalExpected.analysis.totals.toolCalls === t.toolCalls && finalExpected.analysis.totals.promptRenders === t.promptRenders, "browser navigation, refresh and screenshots did not change observation totals");
  writeFileSync(join(shots, "insights-ledger.json"), JSON.stringify(readInsightsEnvelope(), null, 2));
  writeFileSync(join(shots, "insights-summary.json"), JSON.stringify({ totals: ft, coverage: fc, workspaces: fa.workspaces, gapKinds: fa.gaps.map((gap) => gap.kind), suggestionIds: fa.suggestions.map((item) => item.id), recentKinds: fa.recent.map((entry) => entry.kind) }, null, 2));

  const relevantErrors = consoleErrors.filter((line) => !/favicon|favicon\.ico/i.test(line));
  assert(relevantErrors.length === 0, "no browser console or page errors occurred during the run", relevantErrors.slice(0, 3).join(" | "));
  console.log(`\n  · final totals ${JSON.stringify(ft)} · coverage ${JSON.stringify(fc)} · recent ${fa.recent.length}`);
} catch (error) {
  console.error("\nE2E ABORTED:", error?.stack || error);
  failures.push(`aborted: ${error?.message || error}`);
  await page.screenshot({ path: join(shots, "99-aborted.png") }).catch(() => {});
  const errs = consoleErrors.filter((line) => !/favicon/i.test(line));
  if (errs.length) console.error("console errors:", errs.slice(0, 5).join(" | "));
} finally {
  await browser.close();
}

console.log(`\n${checks} checks, ${failures.length} failure(s)`);
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("PASS — Team Insights live acceptance");
