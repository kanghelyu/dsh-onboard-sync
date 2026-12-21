#!/usr/bin/env node
// R09 concurrency probe for Team Insights: an in-flight read that started before
// a reset must not overwrite the empty analysis after the reset completes.
//
//   ONBOARD_E2E_LOG=.tmp/server-v9i.log PLAYWRIGHT_PATH=".../playwright" \
//   node scripts/e2e-insights-race.mjs
//
// The profile must ALREADY contain a seeded ledger (run e2e-insights.mjs first).
// This script RESETS that ledger and leaves it empty; re-run e2e-insights.mjs
// afterwards if you need the seeded state again. It never writes to GitHub.
//
// The probe holds the real POST /api/onsync/insights response of a refresh with
// page.route, clicks the visible reset confirmation (the user path), then
// releases the stale response only after the empty ledger has rendered. The
// refresh button sits behind the modal's inert background, so it is triggered
// programmatically; that exercises the same handleRefresh/loadInsights path as
// a background silent reload racing the reset.
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { ensureOnboardApp } from "./lib/e2e-open.mjs";

const require = createRequire(import.meta.url);
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "同频 Onboard Sync 插件验收测试";
const stateDir = process.env.ONBOARD_E2E_STATE_DIR || join(homedir(), ".dsh", "onboard-sync");
const insightsPath = join(stateDir, "insights.json");
const timelinePath = process.env.ONBOARD_E2E_RACE_JSON || ".tmp/v9j-race-timeline.json";
const failures = [];
let checks = 0;
const timeline = [];
const t0 = Date.now();
function mark(event, detail = {}) {
  const entry = { t: Date.now() - t0, event, ...detail };
  timeline.push(entry);
  const extra = Object.keys(detail).length ? ` ${JSON.stringify(detail)}` : "";
  console.log(`  · +${entry.t}ms ${event}${extra}`);
  return Date.now();
}
function bodyHasPreResetCoverage(text) {
  try {
    const stack = [JSON.parse(text)];
    while (stack.length) {
      const value = stack.pop();
      if (!value || typeof value !== "object") continue;
      const coverage = value.coverage;
      if (coverage && typeof coverage === "object") {
        const reached = (Number(coverage.active) || 0) + (Number(coverage.read) || 0) + (Number(coverage.searched) || 0);
        if (reached > 0 || (Number(coverage.injectedStandards) || 0) > 0) return true;
      }
      for (const key of Object.keys(value)) stack.push(value[key]);
    }
  } catch { /* fall through: unparseable body is not a valid pre-reset analysis */ }
  return false;
}
function assert(condition, label, detail = "") {
  checks += 1;
  if (condition) console.log(`  ✓ ${label}`);
  else {
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
    failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
  }
}
function readLedger() {
  try { return JSON.parse(readFileSync(insightsPath, "utf8"))?.insights || null; } catch { return null; }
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
  console.error("Usage: ONBOARD_E2E_LOG=.tmp/server-v9i.log (or ONBOARD_E2E_URL=...) node scripts/e2e-insights-race.mjs");
  process.exit(2);
}
const before = readLedger();
if (!before || !(before.totals?.promptRenders > 0) || !(before.recent?.length > 0)) {
  console.error("Seeded ledger required: run `node scripts/e2e-insights.mjs` first (a stale response with real data is the point of this probe).");
  process.exit(2);
}
console.log(`\n[R09 concurrency] seeded ledger: renders=${before.totals.promptRenders}, recent=${before.recent.length}`);

function loadPlaywright() {
  for (const candidate of ["playwright", process.env.PLAYWRIGHT_PATH].filter(Boolean)) {
    try { return require(candidate); } catch { /* next */ }
  }
  console.error("Playwright not found. Install it (`npm i -D playwright`) or set PLAYWRIGHT_PATH.");
  process.exit(2);
}
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on("pageerror", (error) => pageErrors.push(String(error)));
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
let holdNext = false;
let held = null;
let requestCount = 0;
let holdStartedAt = 0;
let fetchedAt = 0;
let releasedAt = 0;
await page.route("**/api/onsync/insights", async (route) => {
  const request = route.request();
  requestCount += 1;
  if (!holdNext) {
    await route.continue();
    return;
  }
  holdNext = false;
  holdStartedAt = mark("refresh-request-intercepted", { request: requestCount });
  // Fetch the real response now (captured BEFORE reset), then hold delivery.
  const response = await route.fetch();
  const body = await response.text();
  const preReset = bodyHasPreResetCoverage(body);
  fetchedAt = mark("stale-response-captured-before-reset", {
    status: response.status(),
    bytes: Buffer.byteLength(body),
    rpc: "onsync/insights",
    preReset,
  });
  held = { route, response, preReset };
});

await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(3300);
try {
  await ensureOnboardApp(page, sessionTitle);
} catch (error) {
  console.error("DEBUG open failure:", JSON.stringify({
    inputs: await page.locator("input").evaluateAll((els) => els.map((e) => ({ placeholder: e.getAttribute("placeholder"), visible: !!(e.offsetWidth || e.offsetHeight), value: e.value }))).catch(() => []),
    titleCount: await page.getByText(sessionTitle, { exact: true }).count().catch(() => -1),
    hasOb: await page.locator(".ob-root").count().catch(() => -1),
    bodyTail: (await page.locator("body").innerText().catch(() => "")).slice(-900),
  }));
  await page.screenshot({ path: ".tmp/v9j-race-open-fail.png" }).catch(() => {});
  await browser.close();
  throw error;
}
if (await page.locator(".ob-topbar__menu").isVisible().catch(() => false)) {
  const sidebar = page.locator(".ob-sidebar");
  const hidden = await sidebar.getAttribute("aria-hidden");
  const open = await sidebar.evaluate((node) => node.classList.contains("is-open"));
  if (hidden === "true" || !open) { await page.locator(".ob-topbar__menu").click(); await page.waitForTimeout(420); }
}
await page.locator(".ob-nav__item").filter({ hasText: "团队洞察" }).first().click();
await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 20000 });
await page.waitForTimeout(1000);
const preText = await page.locator(".ob-ins").innerText();
const beforePct = Number((preText.match(/(\d+)%\s*\n?\s*规范被触达/) || [])[1] || 0);
assert(beforePct > 0, "seeded non-zero coverage is visible before the race", `expected a positive percentage, got ${beforePct}%`);
mark("seeded-insights-visible");

await page.locator('[data-ins-action="reset"]').click();
await page.waitForSelector('[role="alertdialog"]');
mark("reset-dialog-open");
holdNext = true;
// The modal's inert background keeps a pointer from reaching this button; a
// programmatic click fires the same React onClick as a background reload.
await page.locator('[data-ins-action="refresh"]').evaluate((el) => el.click());
const holdDeadline = Date.now() + 10000;
while (!held && Date.now() < holdDeadline) await page.waitForTimeout(25);
assert(Boolean(held), "a real refresh read is in flight while the reset dialog is still open");
assert(held?.preReset === true, "the held response carries the pre-reset non-zero analysis", `fetched in ${fetchedAt - holdStartedAt}ms`);

const confirmDisabled = await page.locator('[data-ins-action="confirm-reset"]').isDisabled();
assert(confirmDisabled === false, "the reset confirmation stays available while a refresh is in flight");
const confirmAt = Date.now();
await page.locator('[data-ins-action="confirm-reset"]').click();
await page.waitForSelector('[role="alertdialog"]', { state: "detached", timeout: 10000 }).catch(() => {});
const resetDoneAt = Date.now();
mark("reset-confirmed-and-dialog-closed", { confirmMs: resetDoneAt - confirmAt });
// The reset handler writes the empty analysis immediately; also wait for the
// silence of the follow-up read so the empty state is fully rendered.
await page.waitForFunction(() => {
  const root = document.querySelector(".ob-ins");
  if (!root || root.getAttribute("data-ins-ready") !== "true") return false;
  const text = root.innerText || "";
  return root.getAttribute("data-ins-activity") === "false" && /(^|\s)0%(\s|$)/.test(text) && text.includes("尚未用到");
}, null, { timeout: 12000 });
await page.waitForTimeout(500);
const emptyAt = mark("empty-ledger-rendered");
assert(emptyAt > holdStartedAt && releasedAt === 0, "the reset rendered zero coverage while the stale refresh was still held", `held for ${emptyAt - holdStartedAt}ms`);
const emptyText = await page.locator(".ob-ins").innerText();
assert(!emptyText.includes(`${beforePct}%`) && emptyText.includes("0%"), "reset replaced the prior coverage with 0% before the stale response returns");

// Release the stale pre-reset response only now. Without the sequence guard it
// would restore the old coverage and counts.
releasedAt = Date.now();
await held.route.fulfill({ response: held.response });
mark("stale-pre-reset-response-released", { heldMs: releasedAt - holdStartedAt, afterResetMs: releasedAt - resetDoneAt });
await page.waitForTimeout(1400);
const afterText = await page.locator(".ob-ins").innerText();
const afterActivity = await page.locator(".ob-ins").getAttribute("data-ins-activity");
const afterLedger = readLedger();
assert(!afterText.includes(`${beforePct}%`) && afterText.includes("0%"), "the stale response did not overwrite the post-reset empty analysis", `still ${beforePct}%? ${afterText.includes(`${beforePct}%`)}`);
assert(afterActivity === "false", "the Insights view still reports an empty ledger after the stale response");
assert(afterText.includes("0 / 11 条") || afterText.includes("0 / 11"), "post-reset coverage still reads 0 / 11 after the stale response");
assert((afterLedger?.recent?.length || 0) === 0 && (afterLedger?.totals?.promptRenders || 0) === 0, "the on-disk ledger also stays reset (no recent events, zero renders)");
assert(pageErrors.length === 0, "no page errors occurred during the race", pageErrors.join(" | "));
assert(consoleErrors.length === 0, "no console errors were emitted during the race");

timeline.push({ t: Date.now() - t0, event: "probe-finished", checks, failures: failures.length });
writeFileSync(timelinePath, `${JSON.stringify({ startedAt: new Date(t0).toISOString(), before: { renders: before.totals.promptRenders, recent: before.recent.length, reachedPct: beforePct }, timeline }, null, 2)}\n`, "utf8");
await page.screenshot({ path: ".tmp/v9j-race-after.png" });
await browser.close();
console.log(`\n${checks} checks, ${failures.length} failure(s)`);
if (failures.length) {
  console.error("FAIL — Team Insights R09 concurrency probe");
  process.exit(1);
}
console.log("PASS — Team Insights R09 concurrency probe");
