#!/usr/bin/env node
// Live v10 acceptance: Context Recipes (overlay) + Guided setup / Delivery health.
//
//   ONBOARD_E2E_LOG=.tmp/server-v10c.log \
//   ONBOARD_E2E_STATE_DIR="D:/agent working/dsh-onboard-sync/.tmp/v10-data" \
//   ONBOARD_E2E_SHOTS=.tmp/v10-e2e \
//   PLAYWRIGHT_PATH="D:/agent working/dsh-deepseek-flow/node_modules/playwright" \
//   node scripts/e2e-recipes-delivery.mjs
//
// Drives the real DSH web UI with Playwright against an isolated verification
// profile. It cleans local recipes through the real UI first, then walks:
// empty state -> editor validation -> live preview -> save -> duplicate-name
// rejection -> activate -> effective counts in Overview / Injection -> edit ->
// duplicate -> deactivate -> preset apply (including unique-name suffix) ->
// delete guards -> delivery report (copy/download/raw) -> light theme + 390px.
//
// It NEVER writes to GitHub and never touches any other session. The recipe
// store and settings live in ONBOARD_E2E_STATE_DIR; the run leaves a populated
// demo state (one active preset, two saved recipes) for the independent review.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { effectiveStandards } from "../src/host/core.js";
import { ensureOnboardApp } from "./lib/e2e-open.mjs";

const require = createRequire(import.meta.url);
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "同频 Onboard Sync 插件验收测试";
const shots = process.env.ONBOARD_E2E_SHOTS || ".tmp/v10-e2e";
const stateDir = process.env.ONBOARD_E2E_STATE_DIR || join(homedir(), ".dsh", "onboard-sync");
const statePath = join(stateDir, "state.json");
const recipesPath = join(stateDir, "recipes.json");
const historyPath = join(stateDir, "history.json");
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
  const logFile = process.env.ONBOARD_E2E_LOG || ".tmp/server-v10c.log";
  if (existsSync(logFile)) {
    const match = readFileSync(logFile, "utf8").match(/dsh web:\s*(http:\/\/\S+)/);
    if (match) url = match[1];
  }
}
if (!url) {
  console.error("Usage: ONBOARD_E2E_URL or ONBOARD_E2E_LOG is required.");
  process.exit(2);
}
if (!existsSync(statePath)) {
  console.error(`state.json not found at ${statePath}; set ONBOARD_E2E_STATE_DIR or start the isolated profile first.`);
  process.exit(2);
}

const token = (() => { try { return new URL(url).searchParams.get("token") || ""; } catch { return ""; } })();
const fmt = (value) => (Number(value) || 0).toLocaleString("en-US");
const oneLine = (text) => String(text || "").replace(/\s+/g, " ").trim();
const readJson = (path) => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
const readState = () => readJson(statePath);
const readRecipesFile = () => readJson(recipesPath);
const readHistoryRaw = () => { try { return readFileSync(historyPath, "utf8"); } catch { return ""; } };
const stateSnapshot = (state) => ({ settings: state?.settings ?? null, cache: state?.cache ?? null, drafts: state?.drafts ?? null });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitUntil(fn, timeout = 12000, interval = 180) {
  const deadline = Date.now() + timeout;
  let last;
  while (Date.now() < deadline) {
    try { last = await fn(); if (last) return last; } catch { /* keep polling */ }
    await sleep(interval);
  }
  return last;
}
function cacheInvariant(before, after) {
  if (isDeepStrictEqual(before, after)) return { ok: true, mode: "exact" };
  if (!before || !after) return { ok: false, mode: "missing" };
  const prevAt = Date.parse(before.lastCheckedAt || "");
  const nextAt = Date.parse(after.lastCheckedAt || "");
  const autoWindow = Number.isFinite(prevAt) && Date.now() - prevAt >= 295000;
  const advanced = Number.isFinite(prevAt) && Number.isFinite(nextAt) && nextAt >= prevAt && nextAt - prevAt <= 60000;
  const strip = ({ lastCheckedAt: _l, etag: _e, treeEtag: _t, ...rest }) => rest;
  return { ok: autoWindow && advanced && isDeepStrictEqual(strip(before), strip(after)), mode: "auto-refresh" };
}
function expectedGlobalCounts(state) {
  const standards = effectiveStandards(state.cache, state.settings);
  const counts = { total: standards.length, enabled: 0, disabled: 0, always: 0, matching: 0, manual: 0 };
  for (const std of standards) {
    if (!std.enabled) { counts.disabled += 1; continue; }
    counts.enabled += 1;
    if (std.effectiveActivation === "matching") counts.matching += 1;
    else if (std.effectiveActivation === "manual") counts.manual += 1;
    else counts.always += 1;
  }
  return counts;
}
function expectedRecipeCounts(state, recipe) {
  const standards = effectiveStandards(state.cache, state.settings);
  const byId = new Map(standards.map((std) => [std.id, std]));
  const counts = { total: standards.length, enabled: 0, disabled: 0, always: 0, matching: 0, manual: 0, selected: 0, missing: 0 };
  const selected = new Set(recipe.standardIds || []);
  for (const std of standards) {
    if (!std.enabled) counts.disabled += 1;
    if (!selected.has(std.id) || !std.enabled) continue;
    counts.enabled += 1;
    counts.selected += 1;
    const own = recipe.layers?.[std.id];
    const layer = own === "always" || own === "matching" ? own : std.effectiveActivation;
    if (layer === "matching") counts.matching += 1;
    else if (layer === "manual") counts.manual += 1;
    else counts.always += 1;
  }
  counts.missing = (recipe.standardIds || []).filter((id) => !byId.has(id)).length;
  return counts;
}

// Start with a screenshots directory owned by this run.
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
  await page.waitForTimeout(240);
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
  for (let i = 0; i < 5; i += 1) {
    if (!(await page.locator(".ob-toast__close").count())) break;
    await page.evaluate(() => { for (const button of document.querySelectorAll(".ob-toast__close")) button.click(); });
    await page.waitForTimeout(220);
  }
  await page.waitForFunction(() => !document.querySelector(".ob-toast"), null, { timeout: 2500 }).catch(() => {});
}
async function scrollMain(top) {
  await page.evaluate((value) => {
    const main = document.querySelector(".ob-main__scroll");
    if (main) main.scrollTop = value === "bottom" ? main.scrollHeight : value;
  }, top);
  await page.waitForTimeout(360);
}
async function scrollToSelector(selector, offset = 84) {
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
    if (hidden === "true" || !open) {
      await page.locator(".ob-topbar__menu").click();
      await page.waitForTimeout(480);
    }
  }
}
async function gotoView(label) {
  await openNav();
  await page.locator(".ob-nav__item", { hasText: label }).first().click();
  await page.waitForTimeout(560);
}
async function enterApp() {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4500);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(700); }
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (await page.locator(".ob-root").isVisible().catch(() => false)) break;
    try {
      await ensureOnboardApp(page, sessionTitle, { waitMs: 900 });
      break;
    } catch (error) {
      if (attempt === 2) throw error;
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(2200);
    }
  }
  await page.waitForSelector(".ob-root", { timeout: 25000 });
  await page.waitForTimeout(650);
}
async function openRecipes() {
  if (!(await page.locator(".ob-rec[data-rec-ready='true']").isVisible().catch(() => false))) {
    await gotoView("场景配方");
  }
  await page.waitForSelector(".ob-rec[data-rec-ready='true']", { timeout: 20000 });
  await page.waitForTimeout(500);
}
async function openDelivery() {
  if (!(await page.locator(".ob-del[data-del-ready='true']").isVisible().catch(() => false))) {
    await gotoView("交付健康");
  }
  await page.waitForSelector(".ob-del[data-del-ready='true']", { timeout: 20000 });
  await page.waitForTimeout(550);
}
async function openOverview() {
  await gotoView("总览");
  await page.waitForSelector(".ob-stats", { timeout: 20000 });
  await page.waitForTimeout(600);
}
async function openInjection() {
  await gotoView("注入实验室");
  await page.waitForSelector(".ob-inj-preview", { timeout: 20000 });
  await page.waitForFunction(() => {
    const el = document.querySelector(".ob-inj-preview");
    return el && !/渲染中/.test(el.textContent || "");
  }, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(750);
}
async function recipesUi() {
  return {
    activeId: await page.locator(".ob-rec").getAttribute("data-rec-active").catch(() => ""),
    now: await page.locator(".ob-rec-now").getAttribute("data-rec-now").catch(() => ""),
    cards: await page.locator("[data-rec-card]").count(),
    ready: await page.locator(".ob-rec").getAttribute("data-rec-ready").catch(() => "")
  };
}
async function waitRecipesActive(id, timeout = 12000) {
  return waitUntil(async () => {
    const value = await page.locator(".ob-rec").getAttribute("data-rec-active").catch(() => null);
    return value === id;
  }, timeout);
}
async function waitRecipesStable(timeout = 15000) {
  return waitUntil(async () => {
    const ready = await page.locator(".ob-rec").getAttribute("data-rec-ready").catch(() => "");
    const busy = await page.locator(".ob-rec .ob-spin").count().catch(() => 0);
    return ready === "true" && busy === 0;
  }, timeout);
}
async function cleanRecipes() {
  await openRecipes();
  await dismissToasts();
  let guard = 0;
  while (guard < 4) {
    const active = await page.locator(".ob-rec").getAttribute("data-rec-active");
    if (!active) break;
    const button = page.locator(".ob-rec-now [data-rec-action='deactivate']").first();
    if (!(await button.count())) break;
    await button.click();
    await toast("已回到全局注入");
    await waitRecipesActive("");
    await dismissToasts();
    guard += 1;
  }
  let deleted = 0;
  while (deleted < 20 && (await page.locator("[data-rec-card]").count()) > 0) {
    const before = await page.locator("[data-rec-card]").count();
    await page.locator("[data-rec-action='card-delete']").first().click();
    await page.waitForSelector("[data-ob-layer='recipe-delete'] [role='alertdialog']", { state: "visible", timeout: 6000 });
    await page.locator("[data-rec-action='confirm-delete']").click();
    await toast("配方已删除");
    await page.waitForFunction((count) => document.querySelectorAll("[data-rec-card]").length < count, before, { timeout: 9000 });
    await dismissToasts();
    deleted += 1;
  }
  await waitRecipesStable();
  return deleted;
}
async function chooseStandard(id, { layer = null } = {}) {
  const row = page.locator(`[data-rec-standard="${id}"]`);
  const input = row.locator("input[type='checkbox']");
  if (!(await input.isChecked())) await row.locator(".ob-rec-std__check").click();
  if (layer) await row.locator("select").selectOption(layer);
}
async function waitPreview(predicate, timeout = 10000) {
  return waitUntil(async () => {
    const text = await page.locator("[data-rec-preview-text]").innerText().catch(() => "");
    return predicate(text) ? text : null;
  }, timeout);
}
async function createEditor(trigger = "[data-rec-action='new']") {
  await dismissToasts();
  await page.locator(trigger).first().click();
  await page.waitForSelector("[data-ob-layer='recipe-editor'] [role='dialog']", { state: "visible", timeout: 6000 });
  await page.waitForTimeout(350);
}
async function closeEditor() {
  const cancel = page.locator("[data-rec-action='cancel']").first();
  if (await cancel.isVisible().catch(() => false)) {
    await cancel.click();
    await page.waitForSelector("[data-ob-layer='recipe-editor']", { state: "detached", timeout: 6000 });
    await page.waitForTimeout(300);
  }
}
async function statValue(tone) {
  return oneLine(await page.locator(`.ob-stat[data-tone="${tone}"] .ob-stat__value`).first().innerText());
}
async function laneValues() {
  const rows = page.locator(".ob-inj-lanes__row b");
  const values = [];
  for (let i = 0; i < (await rows.count()); i += 1) values.push(Number(oneLine(await rows.nth(i).innerText())) || 0);
  return values;
}
function layerLine(expected) {
  return `常驻 ${expected.always}，匹配 ${expected.matching}，按需 ${expected.manual}`;
}

const NAME = "验收配方 · 发布与交付";
const NAME2 = `${NAME} 2`;
const DUPLICATE_NAME = `${NAME2} · 副本`;
try {
  console.log("\n[1/11] Open the real workbench");
  await enterApp();
  assert((await page.locator(".ob-root").getAttribute("data-theme")) === "dark", "dark theme is active on a clean 1440x900 browser");
  assert((await page.locator(".ob-nav__item").count()) === 13, "navigation exposes thirteen views including Recipes and Delivery");
  const navText = oneLine(await page.locator(".ob-nav").innerText());
  assert(navText.includes("场景配方") && navText.includes("交付健康"), "both v10 entries are visible in the real sidebar");
  await openRecipes();
  assert((await page.locator(".ob-rec").getAttribute("data-rec-ready")) === "true", "Recipes view reaches ready state");
  assert((await page.locator(".ob-pagehead").innerText()).includes("场景配方"), "Recipes heading is rendered in the DSH shell");
  assert((await page.locator(".ob-rec-hero").innerText()).includes("交给此刻的 Agent"), "Recipes hero renders its editorial headline");

  console.log("\n[2/11] Clean previous recipes through the UI, then inspect baseline");
  const initial = readState();
  assert(Boolean(initial?.settings && initial?.cache), "isolated verification state contains settings and a synced cache");
  const settingsBefore = initial.settings;
  const draftsBefore = initial.drafts;
  const cacheBefore = initial.cache;
  const historyBefore = readHistoryRaw();
  const globalCounts = expectedGlobalCounts(initial);
  const deletedOld = await cleanRecipes();
  console.log(`  · removed ${deletedOld} pre-existing recipe(s)`);
  const afterClean = await recipesUi();
  assert(afterClean.cards === 0, "all previous recipes are removed; the library starts empty");
  assert(afterClean.activeId === "", "no recipe is active after cleanup");
  assert(afterClean.now === "global", "the NOW panel falls back to global injection settings");
  assert((await page.locator(".ob-rec-empty").count()) > 0 || (await page.getByText("新建第一条配方", { exact: true }).count()) > 0, "empty state offers creating the first recipe");
  await snap("recipes-empty-1440");
  const baseline = { guideDone: 0, verdict: "", verdictLabel: "", doctorTone: "" };
  await openDelivery();
  baseline.guideDone = Number(await page.locator(".ob-del").getAttribute("data-del-guide-done"));
  baseline.verdict = await page.locator(".ob-del").getAttribute("data-del-verdict");
  baseline.verdictLabel = oneLine(await page.locator("[data-del-verdict-label]").innerText());
  baseline.doctorTone = await page.locator("[data-del-check='doctor']").getAttribute("data-del-check-tone");
  assert(Number.isFinite(baseline.guideDone), "Delivery view renders a numeric guide progress");
  // The Doctor view runs a check when opened. If another suite visited it first,
  // a passing report legitimately makes the verdict ready; with no passing
  // report (muted / warn / fail) the verdict must remain honest attention.
  if (baseline.doctorTone === "ok") {
    assert(baseline.verdict === "ready", "with a passing doctor run and healthy sync/injection, the honest verdict is ready", JSON.stringify(baseline));
    assert(baseline.verdictLabel.includes("可以交付"), "verdict label reads 可以交付 after a passing doctor run", baseline.verdictLabel);
  } else {
    assert(baseline.verdict === "attention", "without a passing doctor run the honest verdict is attention, not ready", JSON.stringify(baseline));
    assert(baseline.verdictLabel.includes("先看提醒"), "verdict label reads 先看提醒 without a passing doctor run", baseline.verdictLabel);
  }
  assert((await page.locator("[data-del-check='recipe']").getAttribute("data-del-check-tone")) === "muted", "delivery checklist says no recipe exists before creation");
  assert((await page.locator("[data-del-check='recipe']").innerText()).includes("尚未创建场景配方"), "recipe checklist explains the missing state");
  assert((await page.locator("[data-del-markdown]").textContent()).includes("尚未创建场景配方"), "raw report states that no recipe exists");
  assert((await page.locator(".ob-pagehead").innerText()).includes("交付健康"), "Delivery heading is rendered in the DSH shell");
  assert((await page.locator(".ob-del-hero").innerText()).includes("可核对的交付健康"), "Delivery hero renders its editorial headline");
  await snap("delivery-baseline-1440");
  await openOverview();
  assert((await page.locator("[data-ob-overview-recipe]").count()) === 0, "Overview shows no recipe takeover while inactive");
  assert((await statValue("mint")).startsWith(String(globalCounts.always).padStart(2, "0")), "global always count is shown before recipes are used", await statValue("mint"));
  assert((await statValue("cyan")).startsWith(String(globalCounts.matching).padStart(2, "0")), "global matching count is shown before recipes are used");
  assert((await statValue("amber")).startsWith(String(globalCounts.manual).padStart(2, "0")), "global manual count is shown before recipes are used");
  await openInjection();
  assert((await page.locator("[data-ob-injection-recipe]").count()) === 0, "Injection shows no recipe takeover while inactive");
  assert(!(await page.locator("#ob-budget-resident").isDisabled()), "global resident budget slider is editable while no recipe is active");
  assert(JSON.stringify(await laneValues()) === JSON.stringify([globalCounts.always, globalCounts.matching, globalCounts.manual]), "Injection lanes match the global counts before recipes", JSON.stringify(await laneValues()));

  console.log("\n[3/11] Editor: focus, validation, standards, layers, live preview");
  await openRecipes();
  await createEditor();
  const dialog = page.locator("[data-ob-layer='recipe-editor'] [role='dialog']");
  assert((await dialog.getAttribute("aria-modal")) === "true", "recipe editor is a real modal dialog");
  assert((await dialog.getAttribute("aria-labelledby")) === "ob-rec-editor-title", "recipe editor is labelled by its title");
  assert((await page.evaluate(() => document.activeElement?.id)) === "ob-rec-name", "initial focus lands in the recipe name field");
  assert((await page.locator("#ob-rec-editor-title").innerText()).includes("为此刻，挑一组标准"), "new-recipe copy sets the tone");
  await page.locator("[data-rec-action='save']").click();
  await page.waitForSelector(".ob-rec-editor__saveerror", { state: "visible", timeout: 5000 });
  const emptyNameError = oneLine(await page.locator(".ob-rec-editor__saveerror").innerText());
  assert(emptyNameError.includes("请先给配方起一个名字"), "saving without a name is rejected inline", emptyNameError);
  await page.locator("#ob-rec-name").fill(NAME);
  await page.locator(".ob-rec-editor__pickall button", { hasText: "清空" }).click();
  await page.locator("[data-rec-action='save']").click();
  await page.waitForFunction(() => /至少选择一条标准/.test(document.querySelector(".ob-rec-editor__saveerror")?.textContent || ""), null, { timeout: 5000 });
  assert(true, "saving without any standard is rejected inline");
  await chooseStandard("verify-before-delivery");
  await chooseStandard("rollback-before-rollout");
  await chooseStandard("dependency-upgrade-read-changelog", { layer: "always" });
  await page.locator("#ob-rec-desc").fill("E2E：验证、回滚与依赖升级三条标准；常驻 1200 / 场景 420。");
  await page.locator("[aria-label='常驻预算字数']").fill("1200");
  await page.locator("[aria-label='场景预算字数']").fill("420");
  await page.locator("[aria-label='常驻预算字数']").press("Tab");
  const preview = await waitPreview((text) => text.includes("Run change-relevant checks before claiming done") && text.includes("Define rollback trigger") && text.includes("Read upstream changelogs and migration guides"), 12000);
  assert(Boolean(preview), "live preview includes the three chosen standards for the active workspace");
  await page.waitForFunction(() => !document.querySelector(".ob-rec-editor__saveerror"), null, { timeout: 5000 });
  assert((await page.locator(".ob-rec-editor__saveerror").count()) === 0, "fixing the draft clears the stale validation error");
  assert((await dialog.locator("[role='alert']").count()) === 0, "no stale role=alert remains once the standards are chosen and preview recovers");
  assert(preview.includes("- [core] verify-before-delivery: Run change-relevant checks before claiming done") && preview.includes("Details: onboard_get(id). Index: onboard_list.") && !preview.includes("交付前先验证"), "preview is the real rendered prompt (concise English prompt line + retrieval hint), not a Chinese rule summary");
  assert(!preview.includes("review-before-merge") && !preview.includes("Complete an independent review before merge"), "an unchosen standard is absent from the live preview");
  const layerPreview = oneLine(await page.locator(".ob-rec-layerpreview").innerText());
  assert(layerPreview.includes("常驻 2") && layerPreview.includes("匹配 1") && layerPreview.includes("按需 0"), "editor layer preview reflects the inherited and overridden layers", layerPreview);
  const metrics = oneLine(await page.locator(".ob-rec-preview__metrics").innerText());
  assert(metrics.includes("装入 3 条"), "preview metrics report three included standards", metrics);
  assert((await page.locator(".ob-rec-pvpill").innerText()).includes("完整装入"), "preview reports a complete fit inside budget");
  await page.locator("#ob-rec-preview-cwd").fill("D:/definitely-not-matching");
  const unmatched = await waitPreview((text) => text.includes("Run change-relevant checks before claiming done") && text.includes("Read upstream changelogs and migration guides") && !text.includes("Define rollback trigger"), 10000);
  assert(Boolean(unmatched), "changing the preview workspace removes matching-layer standards from the preview");
  const unmatchedMetrics = oneLine(await page.locator(".ob-rec-preview__metrics").innerText());
  assert(unmatchedMetrics.includes("装入 2 条"), "workspace preview correctly drops the contextual standard while keeping the two resident ones", unmatchedMetrics);
  await page.locator("#ob-rec-preview-cwd").fill("D:/agent working");
  const rematched = await waitPreview((text) => text.includes("Read upstream changelogs and migration guides") && text.includes("Define rollback trigger"), 10000);
  assert(Boolean(rematched), "matching the workspace again brings the contextual standards back");
  await snap("editor-live-preview-1440");

  console.log("\n[4/11] Save without activating; duplicate-name guard; activation");
  await dismissToasts();
  await page.locator("[data-rec-action='save']").click();
  const savedToast = await toast("场景配方已保存", 15000);
  assert(savedToast.includes("已加入配方库"), "saving without activation confirms it is stored but not active", savedToast);
  await page.waitForSelector("[data-ob-layer='recipe-editor']", { state: "detached", timeout: 8000 });
  await waitRecipesStable();
  assert((await page.locator("[data-rec-card]").count()) === 1, "the saved recipe appears once in My Recipes");
  let recipesFile = readRecipesFile();
  let first = recipesFile.recipes[0];
  assert(recipesFile.activeRecipeId === null, "recipes.json has no active recipe after save-only");
  assert(first.name === NAME && first.standardIds.length === 3, "stored recipe keeps its name and three selected standards");
  assert(first.maxChars === 1200 && first.contextualMaxChars === 420, "stored recipe keeps the chosen budgets");
  assert(first.layers["dependency-upgrade-read-changelog"] === "always", "stored recipe keeps the explicit layer override");
  assert(first.layers["verify-before-delivery"] === undefined && first.layers["rollback-before-rollout"] === undefined, "inherited layers are not duplicated as overrides");
  assert(isDeepStrictEqual(readState().settings, settingsBefore), "saving a recipe does not mutate global settings");
  assert((await page.locator(".ob-rec").getAttribute("data-rec-active")) === "", "the workbench still reports no active recipe");

  await createEditor();
  await page.locator("#ob-rec-name").fill(NAME);
  await chooseStandard("verify-before-delivery");
  await page.locator("[data-rec-action='save']").click();
  await page.waitForSelector(".ob-rec-editor__saveerror", { state: "visible", timeout: 10000 });
  const duplicateError = oneLine(await page.locator(".ob-rec-editor__saveerror").innerText());
  assert(/同名|已存在/.test(duplicateError), "the host rejects a duplicate recipe name and the editor shows the reason inline", duplicateError);
  assert((await page.locator("[data-ob-layer='recipe-editor'] [role='dialog']").count()) === 1, "the editor stays open after a rejected save");
  assert(readRecipesFile().recipes.length === 1, "the rejected duplicate did not create a second recipe");
  await page.locator("#ob-rec-name").fill(`${NAME}（草稿）`);
  await page.waitForFunction(() => !document.querySelector(".ob-rec-editor__saveerror"), null, { timeout: 5000 });
  assert((await dialog.locator(".ob-rec-editor__saveerror[role='alert'], .ob-rec-editor__error[role='alert']").count()) === 0, "editing the name clears the previous server rejection too");
  await closeEditor();
  assert((await page.locator("[data-ob-layer='recipe-editor']").count()) === 0, "Cancel closes the editor without changes");
  assert((await page.locator("[data-rec-card]").count()) === 1, "cancelling leaves the saved library at one recipe");

  await page.locator("[data-rec-card] [data-rec-action='card-activate']").click();
  const activeToast = await toast("场景配方已生效", 15000);
  assert(activeToast.includes(NAME), "activation toast names the recipe", activeToast);
  const firstId = first.id;
  assert(Boolean(await waitRecipesActive(firstId)), "the workbench reports the new recipe as active");
  const firstCounts = expectedRecipeCounts(readState(), first);
  assert(firstCounts.always === 2 && firstCounts.matching === 1 && firstCounts.manual === 0, "expected effective layers are 2 always / 1 matching / 0 manual", JSON.stringify(firstCounts));
  await waitRecipesStable();
  const activeFacts = oneLine(await page.locator(".ob-rec-now__facts").innerText());
  assert(activeFacts.includes("生效 3 条") && activeFacts.includes("常驻 1,200 字") && activeFacts.includes("场景 420 字"), "NOW panel shows effective count and recipe budgets", activeFacts);
  assert((await page.locator(".ob-rec-now").innerText()).includes("正在接管"), "NOW panel names the active takeover");
  assert((await page.locator(".ob-rec-now__note").innerText()).includes("onboard_list / onboard_get / onboard_search"), "the tool-catalog promise is stated where the user chooses a recipe");
  assert((await page.locator(".ob-main__recipepill").innerText()).includes(NAME), "the shell banner pill names the active recipe");
  const activeCountPill = oneLine(await page.locator(".ob-main__datapill--muted").innerText());
  assert(activeCountPill.includes(`配方生效 ${firstCounts.enabled} / ${firstCounts.total}`), "the shell count pill reports the effective recipe overlay instead of global counts", activeCountPill);
  assert((await page.locator(".ob-main__datapill--muted").getAttribute("title")).includes("配方"), "the shell count pill explains recipe takeover on hover");
  recipesFile = readRecipesFile();
  assert(recipesFile.activeRecipeId === firstId, "recipes.json persists the active recipe id");
  assert(recipesFile.recipes.find((r) => r.id === firstId).name === NAME, "the active id points at the stored recipe");
  assert(isDeepStrictEqual(readState().settings, settingsBefore), "activating a recipe leaves global settings byte-for-byte unchanged");
  await snap("recipes-active-1440");

  console.log("\n[5/11] Effective counts and takeover in Overview / Injection");
  await openOverview();
  const takeover = oneLine(await page.locator("[data-ob-overview-recipe]").innerText());
  assert(takeover.includes(NAME) && takeover.includes("3 条标准"), "Overview explains the recipe takeover and its effective count", takeover);
  assert((await statValue("mint")).startsWith("02"), "Overview always card uses the effective count (2)", await statValue("mint"));
  assert((await statValue("cyan")).startsWith("01"), "Overview matching card uses the effective count (1)", await statValue("cyan"));
  assert((await statValue("amber")).startsWith("00"), "Overview manual card uses the effective count (0)", await statValue("amber"));
  const budgetText = oneLine(await page.locator(".ob-budget").innerText());
  assert(budgetText.includes("1,200") && budgetText.includes("420"), "Overview budget display uses the recipe's 1200 / 420 limits");
  assert((await page.locator(".ob-budget").innerText()).includes(`1,200 / 1,200`) || (await page.locator(".ob-budget").innerText()).includes("1,200"), "Overview budget renders the recipe resident cap");
  await snap("overview-recipe-1440");
  await openInjection();
  const injectionTakeover = oneLine(await page.locator("[data-ob-injection-recipe]").innerText());
  assert(injectionTakeover.includes(NAME) && injectionTakeover.includes("工具检索"), "Injection explains that unselected standards remain tool-searchable", injectionTakeover);
  assert(await page.locator("#ob-budget-resident").isDisabled(), "global resident slider is locked while a recipe is active");
  assert(await page.locator("#ob-budget-contextual").isDisabled(), "global contextual slider is locked while a recipe is active");
  assert((await laneValues()).join(",") === "2,1,0", "Injection lanes show 2 always / 1 matching / 0 manual under the recipe", JSON.stringify(await laneValues()));
  assert((await page.locator(".ob-pagehead__count").innerText()).includes("字本次注入"), "Injection header shows the real injected length for this recipe");
  const injectionPreview = oneLine(await page.locator(".ob-inj-preview").innerText());
  assert(injectionPreview.includes("Run change-relevant checks before claiming done") && injectionPreview.includes("Define rollback trigger") && injectionPreview.includes("Read upstream changelogs and migration guides"), "Injection preview contains the three selected standards' English prompts");
  const injectionPrompt = oneLine(await page.locator(".ob-layer--mint pre.ob-prompt__code").innerText());
  assert(!injectionPrompt.includes("合并前独立评审") && !injectionPrompt.includes("review-before-merge") && !injectionPrompt.includes("Complete an independent review before merge"), "Injection resident prompt omits an unselected always standard");
  assert(injectionPreview.includes("合并前独立评审"), "the tool-only layer still lists an unselected standard for on-demand retrieval");
  const residentOutput = oneLine(await page.locator(".ob-slider").first().locator("output").innerText());
  assert(residentOutput.includes("1,200"), "resident preview budget shows the recipe limit", residentOutput);
  await snap("injection-recipe-1440");

  console.log("\n[6/11] Edit active recipe; duplicate; effective budget update");
  await openRecipes();
  await page.locator("[data-rec-action='edit-active']").click();
  await page.waitForSelector("[data-ob-layer='recipe-editor'] [role='dialog']", { state: "visible", timeout: 6000 });
  assert((await page.locator(".ob-rec-editor__live").innerText()).includes("当前生效的配方"), "editing the active recipe warns that it is live");
  await page.locator("#ob-rec-name").fill(NAME2);
  await page.locator("[aria-label='常驻预算字数']").fill("1300");
  await page.locator("[aria-label='场景预算字数']").fill("460");
  await page.locator("#ob-rec-name").press("Tab");
  await page.waitForFunction(() => /1,300/.test(document.querySelector(".ob-rec-editor__preview")?.textContent || ""), null, { timeout: 5000 }).catch(() => {});
  await dismissToasts();
  await page.locator("[data-rec-action='save']").click();
  const editToast = await toast("场景配方已保存", 15000);
  assert(editToast.includes(NAME2), "editing saves and names the renamed recipe", editToast);
  await page.waitForSelector("[data-ob-layer='recipe-editor']", { state: "detached", timeout: 8000 });
  assert(Boolean(await waitRecipesActive(firstId)), "saving an edit keeps the same active recipe id");
  await waitRecipesStable();
  assert((await page.locator(".ob-rec-now").innerText()).includes(NAME2), "NOW panel reflects the renamed recipe");
  assert((await page.locator(".ob-main__recipepill").innerText()).includes(NAME2), "shell pill reflects the renamed recipe");
  const edited = readRecipesFile().recipes.find((r) => r.id === firstId);
  assert(edited.maxChars === 1300 && edited.contextualMaxChars === 460, "edited budgets persist in recipes.json");
  assert(oneLine(await page.locator(".ob-rec-now__facts").innerText()).includes("常驻 1,300 字"), "NOW panel shows the edited resident budget");
  assert(isDeepStrictEqual(readState().settings, settingsBefore), "editing the active recipe still leaves global settings untouched");

  await dismissToasts();
  await page.locator(`[data-rec-card="${firstId}"] [data-rec-action='card-duplicate']`).click();
  const dupToast = await toast("配方已复制", 15000);
  assert(dupToast.includes(DUPLICATE_NAME), "duplicate toast gives the unique copy name", dupToast);
  await waitRecipesStable();
  assert((await page.locator("[data-rec-card]").count()) === 2, "duplicate adds a second card");
  recipesFile = readRecipesFile();
  const duplicate = recipesFile.recipes.find((r) => r.name === DUPLICATE_NAME);
  assert(Boolean(duplicate) && duplicate.id !== firstId, "the duplicate is a distinct stored recipe");
  assert(recipesFile.activeRecipeId === firstId, "duplicating never changes which recipe is active");
  assert(duplicate.standardIds.length === 3 && duplicate.maxChars === 1300 && duplicate.contextualMaxChars === 460, "the duplicate copies standards and budgets");
  assert(isDeepStrictEqual(edited.standardIds, duplicate.standardIds), "the copy preserves standard selection order");

  console.log("\n[7/11] Deactivate restores global injection; presets apply with unique names");
  await dismissToasts();
  await page.locator(".ob-rec-now [data-rec-action='deactivate']").click();
  const offToast = await toast("已回到全局注入", 15000);
  assert(offToast.includes("全局"), "deactivation confirms the return to global injection", offToast);
  assert(Boolean(await waitRecipesActive("")), "no active recipe remains after deactivation");
  await waitRecipesStable();
  assert((await page.locator(".ob-rec-now").getAttribute("data-rec-now")) === "global", "NOW panel returns to global");
  assert((await page.locator(".ob-main__recipepill").count()) === 0, "shell pill disappears when no recipe is active");
  const restoredCountPill = oneLine(await page.locator(".ob-main__datapill--muted").innerText());
  assert(restoredCountPill.includes(`已启用 ${globalCounts.enabled} / ${globalCounts.total}`), "the shell count pill returns to global counts after deactivation", restoredCountPill);
  assert(readRecipesFile().activeRecipeId === null, "recipes.json clears the active id");
  assert(isDeepStrictEqual(readState().settings, settingsBefore), "deactivation leaves global settings intact");
  await openOverview();
  assert((await page.locator("[data-ob-overview-recipe]").count()) === 0, "Overview takeover notice disappears after deactivation");
  assert((await statValue("mint")).startsWith(String(globalCounts.always).padStart(2, "0")), "Overview always card returns to the global count");
  await openInjection();
  assert((await page.locator("[data-ob-injection-recipe]").count()) === 0, "Injection takeover notice disappears after deactivation");
  assert(!(await page.locator("#ob-budget-resident").isDisabled()), "global resident slider is editable again");
  assert((await laneValues()).join(",") === [globalCounts.always, globalCounts.matching, globalCounts.manual].join(","), "Injection lanes return to the global counts", JSON.stringify(await laneValues()));
  await openRecipes();

  await dismissToasts();
  await page.locator("[data-rec-action='preset-apply-release']").click();
  const presetToast = await toast("预设已保存并启用", 20000);
  assert(presetToast.includes("发版检查"), "release preset is saved and activated under its own name", presetToast);
  await waitRecipesStable();
  recipesFile = readRecipesFile();
  const presetA = recipesFile.recipes.find((r) => r.name === "发版检查");
  assert(Boolean(presetA) && recipesFile.activeRecipeId === presetA.id, "the release preset becomes the active recipe");
  assert(presetA.standardIds.length === 5 && presetA.maxChars === 2400 && presetA.contextualMaxChars === 300, "release preset stores its five standards and 2400/300 budgets");
  const presetCounts = expectedRecipeCounts(readState(), presetA);
  assert(presetCounts.always === 5 && presetCounts.matching === 0 && presetCounts.manual === 0, "release preset yields 5 always standards", JSON.stringify(presetCounts));
  assert(oneLine(await page.locator(".ob-rec-now__facts").innerText()).includes("生效 5 条"), "NOW panel shows five effective standards for the preset");
  assert((await page.locator(".ob-main__recipepill").innerText()).includes("发版检查"), "shell pill names the release preset");
  const presetCountPill = oneLine(await page.locator(".ob-main__datapill--muted").innerText());
  assert(presetCountPill.includes(`配方生效 ${presetCounts.enabled} / ${presetCounts.total}`), "the shell count pill follows a newly applied preset", presetCountPill);
  await snap("recipes-preset-active-1440");

  await dismissToasts();
  await page.locator("[data-rec-action='preset-apply-release']").click();
  const preset2Toast = await toast("预设已保存并启用", 20000);
  assert(preset2Toast.includes("发版检查 · 2"), "applying the same preset again gets a unique suffixed name", preset2Toast);
  await waitRecipesStable();
  recipesFile = readRecipesFile();
  const presetB = recipesFile.recipes.find((r) => r.name === "发版检查 · 2");
  assert(Boolean(presetB) && presetB.id !== presetA.id && recipesFile.activeRecipeId === presetB.id, "the second preset copy is a new active recipe while the first stays saved");
  assert(recipesFile.recipes.filter((r) => r.name === "发版检查").length === 1, "the first preset keeps its original unique name");
  assert((await page.locator("[data-rec-card]").count()) === 4, "four saved recipes are now visible");

  console.log("\n[8/11] Delete guards, Escape/cancel, active deletion fallback, cleanup");
  await dismissToasts();
  await page.locator(`[data-rec-card="${presetB.id}"] [data-rec-action='card-delete']`).click();
  const deleteDialog = page.locator("[data-ob-layer='recipe-delete'] [role='alertdialog']");
  await deleteDialog.waitFor({ state: "visible", timeout: 6000 });
  assert((await deleteDialog.innerText()).includes(`删除场景配方「发版检查 · 2」？`), "delete confirmation names the active preset");
  await page.waitForTimeout(350);
  assert((await page.evaluate(() => document.activeElement?.getAttribute("data-rec-action"))) === "cancel-delete", "initial focus sits on the safe cancel button");
  await page.keyboard.press("Escape");
  await page.waitForSelector("[data-ob-layer='recipe-delete']", { state: "detached", timeout: 5000 });
  assert(readRecipesFile().recipes.length === 4 && readRecipesFile().activeRecipeId === presetB.id, "Escape closes the delete dialog without changing recipes or active state");
  assert(Boolean(await waitRecipesActive(presetB.id)), "the preset remains active after cancelling deletion");

  await page.locator(`[data-rec-card="${presetB.id}"] [data-rec-action='card-delete']`).click();
  await page.waitForSelector("[data-ob-layer='recipe-delete'] [role='alertdialog']", { state: "visible", timeout: 6000 });
  assert((await page.locator("#ob-rec-delete-desc").innerText()).includes("自动回到"), "deleting the active recipe warns that injection falls back to global settings");
  await page.locator("[data-rec-action='confirm-delete']").click();
  const deleteToast = await toast("配方已删除", 15000);
  assert(deleteToast.includes("自动注入已回到全局设置"), "deleting the active recipe reports the fallback to global injection", deleteToast);
  assert(Boolean(await waitRecipesActive("")), "deleting the active recipe clears active state in the UI");
  await waitRecipesStable();
  recipesFile = readRecipesFile();
  assert(recipesFile.recipes.length === 3 && recipesFile.activeRecipeId === null, "active deletion removes the recipe and clears activeRecipeId");
  assert(!recipesFile.recipes.some((r) => r.id === presetB.id), "the deleted preset is gone from recipes.json");
  assert((await page.locator(".ob-main__recipepill").count()) === 0, "shell pill disappears after deleting the active recipe");
  assert((await page.locator(".ob-rec-now").getAttribute("data-rec-now")) === "global", "NOW panel returns to global after deleting the active recipe");

  await dismissToasts();
  await page.locator(`[data-rec-card="${duplicate.id}"] [data-rec-action='card-delete']`).click();
  await page.waitForSelector("[data-ob-layer='recipe-delete'] [role='alertdialog']", { state: "visible", timeout: 6000 });
  await page.locator("[data-rec-action='cancel-delete']").click();
  await page.waitForSelector("[data-ob-layer='recipe-delete']", { state: "detached", timeout: 5000 });
  assert(readRecipesFile().recipes.length === 3, "the explicit cancel button also leaves the library untouched");
  await page.locator(`[data-rec-card="${duplicate.id}"] [data-rec-action='card-delete']`).click();
  await page.waitForSelector("[data-ob-layer='recipe-delete'] [role='alertdialog']", { state: "visible", timeout: 6000 });
  await page.locator("[data-rec-action='confirm-delete']").click();
  const dupDeleteToast = await toast("配方已删除", 15000);
  assert(dupDeleteToast.includes(DUPLICATE_NAME), "deleting an inactive duplicate names it in the toast", dupDeleteToast);
  await waitRecipesStable();
  recipesFile = readRecipesFile();
  assert(recipesFile.recipes.length === 2 && !recipesFile.recipes.some((r) => r.id === duplicate.id), "the duplicate is removed while both named recipes remain");
  assert((await page.locator("[data-rec-card]").count()) === 2, "two saved recipes remain in the UI");

  await dismissToasts();
  await page.locator("[data-rec-action='preset-apply-release']").click();
  await toast("预设已保存并启用", 20000);
  await waitRecipesStable();
  recipesFile = readRecipesFile();
  const finalPreset = recipesFile.recipes.find((r) => r.name === "发版检查 · 2");
  assert(Boolean(finalPreset) && recipesFile.activeRecipeId === finalPreset.id, "re-applying the preset reuses the freed suffixed name and activates it");
  assert(recipesFile.recipes.length === 3, "final demo state has three saved recipes (custom edited + first preset + active preset)");
  assert((await page.locator("[data-rec-card]").count()) === 3, "three recipe cards are visible in the final demo state");

  console.log("\n[9/11] Delivery health: active recipe, guide, checklist, raw, copy/download");
  await openDelivery();
  await page.waitForSelector(".ob-del[data-del-ready='true']", { timeout: 20000 });
  await page.waitForTimeout(800);
  const deliveryState = {
    verdict: await page.locator(".ob-del").getAttribute("data-del-verdict"),
    guideDone: Number(await page.locator(".ob-del").getAttribute("data-del-guide-done"))
  };
  assert(deliveryState.guideDone === baseline.guideDone + 1, "activating the recipe advances exactly one setup step", JSON.stringify({ baseline: baseline.guideDone, now: deliveryState.guideDone }));
  assert((await page.locator("[data-del-step='recipe']").getAttribute("data-del-step-state")) === "done", "the recipe guide step is marked done");
  assert((await page.locator("[data-del-check='recipe']").getAttribute("data-del-check-tone")) === "ok", "the delivery checklist marks an active recipe as ok");
  assert((await page.locator("[data-del-check='recipe']").innerText()).includes("发版检查 · 2"), "checklist names the active preset");
  assert((await page.locator("[data-del-check='recipe']").innerText()).includes("5 条标准"), "checklist reports five selected standards");
  assert(deliveryState.verdict === baseline.verdict, "activating a valid recipe keeps the doctor-backed verdict unchanged", JSON.stringify({ baseline: baseline.verdict, now: deliveryState.verdict }));
  const activeVerdictLabel = oneLine(await page.locator("[data-del-verdict-label]").innerText());
  if (deliveryState.verdict === "ready") {
    assert(activeVerdictLabel.includes("可以交付"), "verdict label reads 可以交付 after a passing doctor run", activeVerdictLabel);
  } else {
    assert(activeVerdictLabel.includes("先看提醒"), "verdict label reads 先看提醒 without a passing doctor run", activeVerdictLabel);
  }
  const checklistCount = await page.locator("[data-del-check]").count();
  assert(checklistCount === 6, "delivery checklist always shows six checks");
  const markdown = (await page.locator("[data-del-markdown]").textContent()) || "";
  assert(markdown.startsWith("# 同频 Onboard Sync 交付健康报告"), "raw report opens with the real Markdown title");
  assert(markdown.includes("## 接入引导") && markdown.includes("## 核心清单") && markdown.includes("## 场景配方") && markdown.includes("## 边界与隐私"), "raw report includes guide, checklist, recipe and boundaries sections");
  assert(markdown.includes("已激活：发版检查 · 2 · 5 条标准（常驻 5 · 匹配 0）"), "recipe section reports the active selection in full");
  assert(markdown.includes("常驻 2400 字符 · 场景层 300 字符"), "recipe section reports the recipe budgets");
  assert(markdown.includes(`- [x] 4. **激活场景配方**`), "guide step 4 is checked in the raw report");
  assert(markdown.includes("场景配方已激活"), "checklist includes the recipe row in the raw report");
  assert(!markdown.includes(token), "report never contains the DSH URL token");
  const sampleRule = effectiveStandards(readState().cache, readState().settings).find((std) => std.id === "verify-before-delivery")?.rule || "";
  assert(sampleRule.length > 20 && !markdown.includes(sampleRule), "report never leaks standard rule bodies");
  assert((await page.locator(".ob-del-boundaries").innerText()).includes("报告不包含标准正文"), "boundary section states the no-body privacy promise");
  assert((await page.locator(".ob-del-boundaries").innerText()).includes("不上传任何服务器"), "boundary section states the local-only promise");
  await snap("delivery-recipe-active-1440");

  await dismissToasts();
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 15000 }),
    page.locator("[data-del-action='download']").click()
  ]);
  const downloadName = download.suggestedFilename();
  const downloadPath = join(shots, downloadName);
  await download.saveAs(downloadPath);
  const downloaded = readFileSync(downloadPath, "utf8");
  assert(/\.md$/.test(downloadName), "download is a Markdown file", downloadName);
  assert(downloaded.replace(/\r\n/g, "\n") === markdown.replace(/\r\n/g, "\n"), "downloaded report is byte-identical (modulo line endings) to the visible raw Markdown");
  assert(downloaded.length > 1000, "downloaded report has substantive content", String(downloaded.length));
  await dismissToasts();
  await page.getByRole("button", { name: "复制报告 Markdown", exact: true }).click();
  const copyToast = await toast("复制报告 Markdown", 10000);
  assert(copyToast.includes("复制报告 Markdown"), "copy report button confirms clipboard success", copyToast);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert(clipboard.replace(/\r\n/g, "\n") === markdown.replace(/\r\n/g, "\n"), "clipboard contains exactly the visible Markdown report");
  await dismissToasts();
  await page.locator("[data-del-action='refresh']").click();
  await page.waitForFunction(() => {
    const btn = document.querySelector("[data-del-action='refresh']");
    return btn && !btn.disabled;
  }, null, { timeout: 15000 });
  await page.waitForTimeout(700);
  assert((await page.locator("[data-del-check='recipe']").getAttribute("data-del-check-tone")) === "ok", "refreshing the report keeps the active recipe state");
  assert(((await page.locator("[data-del-markdown]").textContent()) || "").includes("已激活：发版检查 · 2"), "refreshed report still names the active recipe");

  console.log("\n[10/11] Visual pass: dark, light and 390px with layout measurements");
  await openRecipes();
  await scrollMain(0);
  await snap("recipes-final-1440");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(750);
  assert((await page.locator(".ob-root").getAttribute("data-theme")) === "light", "light theme switches with the system color scheme");
  await snap("recipes-final-light-1440");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(550);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await openRecipes();
  await scrollMain(0);
  const mobileRecipes = await page.evaluate(() => {
    const root = document.querySelector(".ob-rec");
    const nodes = root ? [...root.querySelectorAll("p,span,small,em,strong,code,button,label,output")] : [];
    // Readability is judged on text a person can actually see. Decorative /
    // hidden branches still exist in the DOM and must not mask a tiny label.
    const visibleText = nodes.map((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || rect.width < 1 || rect.height < 1) return null;
      const ownText = [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join("").replace(/\s+/g, " ").trim();
      if (!ownText) return null;
      return { text: ownText.slice(0, 40), fs: parseFloat(style.fontSize) || 0, cls: String(el.className || "").slice(0, 32) };
    }).filter(Boolean).filter((item) => item.fs > 0);
    const smallVisible = visibleText.filter((item) => item.fs < 11);
    const buttons = [...(root?.querySelectorAll("button") || [])].map((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { label: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 28), w: Math.round(rect.width), h: Math.round(rect.height), display: style.display };
    }).filter((item) => item.display !== "none" && item.w > 0 && item.h > 0);
    return {
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      mainW: document.querySelector(".ob-main__scroll")?.getBoundingClientRect().width || 0,
      mainScrollW: document.querySelector(".ob-main__scroll")?.scrollWidth || 0,
      minFont: visibleText.length ? Math.min(...visibleText.map((item) => item.fs)) : 0,
      smallVisible,
      buttons
    };
  });
  writeFileSync(join(shots, "mobile-recipes-metrics.json"), JSON.stringify(mobileRecipes, null, 2));
  assert(mobileRecipes.docW <= mobileRecipes.winW + 1, "Recipes has no horizontal page overflow at 390px", JSON.stringify({ docW: mobileRecipes.docW, winW: mobileRecipes.winW }));
  assert(mobileRecipes.mainScrollW <= mobileRecipes.mainW + 2, "Recipes main scroller has no horizontal overflow at 390px", JSON.stringify({ mainScrollW: mobileRecipes.mainScrollW, mainW: mobileRecipes.mainW }));
  assert(mobileRecipes.smallVisible.length === 0, "every visible text element in Recipes is at least 11px at 390px", JSON.stringify(mobileRecipes.smallVisible.slice(0, 8)));
  const tinyButtons = mobileRecipes.buttons.filter((b) => b.h > 0 && b.h < 32);
  assert(tinyButtons.length === 0, "no interactive Recipes button is shorter than 32px at 390px", JSON.stringify(tinyButtons));
  await snap("recipes-390-top");
  await scrollToSelector(".ob-rec-mine, [data-rec-card]", 120);
  await page.waitForTimeout(350);
  await snap("recipes-390-cards");

  await openDelivery();
  await scrollMain(0);
  const mobileDelivery = await page.evaluate(() => {
    const root = document.querySelector(".ob-del");
    const nodes = root ? [...root.querySelectorAll("p,span,small,em,strong,code,button,label,output,summary,dt,dd,li")] : [];
    const visibleText = nodes.map((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || rect.width < 1 || rect.height < 1) return null;
      const ownText = [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join("").replace(/\s+/g, " ").trim();
      if (!ownText) return null;
      return { text: ownText.slice(0, 40), fs: parseFloat(style.fontSize) || 0, cls: String(el.className || "").slice(0, 32) };
    }).filter(Boolean).filter((item) => item.fs > 0);
    return {
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      mainW: document.querySelector(".ob-main__scroll")?.getBoundingClientRect().width || 0,
      mainScrollW: document.querySelector(".ob-main__scroll")?.scrollWidth || 0,
      minFont: visibleText.length ? Math.min(...visibleText.map((item) => item.fs)) : 0,
      smallVisible: visibleText.filter((item) => item.fs < 11)
    };
  });
  writeFileSync(join(shots, "mobile-delivery-metrics.json"), JSON.stringify(mobileDelivery, null, 2));
  assert(mobileDelivery.docW <= mobileDelivery.winW + 1, "Delivery has no horizontal page overflow at 390px", JSON.stringify(mobileDelivery));
  assert(mobileDelivery.mainScrollW <= mobileDelivery.mainW + 2, "Delivery main scroller has no horizontal overflow at 390px", JSON.stringify(mobileDelivery));
  assert(mobileDelivery.smallVisible.length === 0, "every visible text element in Delivery is at least 11px at 390px", JSON.stringify(mobileDelivery.smallVisible.slice(0, 8)));
  await snap("delivery-390-top");
  await scrollToSelector("#ob-del-checks-title", 110);
  await page.waitForTimeout(350);
  await snap("delivery-390-checklist");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(700);
  await page.emulateMedia({ colorScheme: "dark" });
  await openRecipes();
  await scrollMain(0);

  console.log("\n[11/11] Final invariants: local-only, no settings drift, no console errors");
  const endState = readState();
  assert(isDeepStrictEqual(endState.settings, settingsBefore), "global settings are byte-for-byte unchanged after the full v10 exercise");
  assert(isDeepStrictEqual(endState.drafts, draftsBefore), "authoring drafts are untouched");
  const cacheCheck = cacheInvariant(cacheBefore, endState.cache);
  assert(cacheCheck.ok, "synced cache content is untouched (timestamps/etag may advance only via the 300s auto refresh)", JSON.stringify(cacheCheck));
  assert(readHistoryRaw() === historyBefore, "snapshot history is untouched by every recipe/delivery operation");
  recipesFile = readRecipesFile();
  assert(recipesFile.recipes.length === 3 && recipesFile.activeRecipeId === finalPreset.id, "final recipes.json is coherent and leaves an active preset for review");
  assert(new Set(recipesFile.recipes.map((r) => r.name)).size === recipesFile.recipes.length, "every saved recipe name is unique");
  assert(recipesFile.recipes.every((r) => Array.isArray(r.standardIds) && r.standardIds.length > 0), "every saved recipe has at least one standard");
  assert(recipesFile.recipes.filter((r) => r.id === recipesFile.activeRecipeId).length === 1, "exactly one stored recipe matches activeRecipeId");
  const snapshot = {
    urlPort: (() => { try { return new URL(url).port; } catch { return ""; } })(),
    sessionTitle,
    stateDir,
    recipes: recipesFile.recipes.map((r) => ({ id: r.id, name: r.name, standards: r.standardIds.length, maxChars: r.maxChars, contextualMaxChars: r.contextualMaxChars })),
    activeRecipeId: recipesFile.activeRecipeId,
    baselineGuideDone: baseline.guideDone,
    finalGuideDone: deliveryState.guideDone,
    finalVerdict: deliveryState.verdict,
    mobileRecipes: { minFont: mobileRecipes.minFont, smallVisible: mobileRecipes.smallVisible.length, buttons: mobileRecipes.buttons.length, tinyButtons },
    mobileDelivery: { minFont: mobileDelivery.minFont, smallVisible: mobileDelivery.smallVisible.length },
    downloads: { name: downloadName, bytes: downloaded.length },
    checks
  };
  writeFileSync(join(shots, "v10-summary.json"), JSON.stringify(snapshot, null, 2));
  const relevantErrors = consoleErrors.filter((line) => !/favicon|favicon\.ico/i.test(line));
  assert(relevantErrors.length === 0, "no browser console or page errors occurred during the run", relevantErrors.slice(0, 3).join(" | "));
  console.log(`\n  · final state ${JSON.stringify({ recipes: snapshot.recipes, active: snapshot.activeRecipeId })}`);
  console.log(`  · guide ${baseline.guideDone} -> ${deliveryState.guideDone}; verdict ${deliveryState.verdict}; mobile min font ${mobileRecipes.minFont}px`);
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
console.log("PASS — Context Recipes & Delivery live acceptance");
