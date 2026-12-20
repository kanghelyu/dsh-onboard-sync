#!/usr/bin/env node
// Live Review Room acceptance for a running DSH instance.
//
//   ONBOARD_E2E_URL="http://127.0.0.1:56873/?token=..." \
//   ONBOARD_E2E_REVIEW_WRITE=1 ONBOARD_E2E_REVIEW_PRS=.tmp/v7-prs.json node scripts/e2e-review.mjs
//
// The PR fixture file describes two real open PRs in the configured standards
// repository plus the queue baseline before they are acted on:
//   mergeable: { number, title, titlePart?, bodySnippet? }  — passes all gates
//   blocked:   { number, title, titlePart? }                — touches README.md only
//   baseline:  { total, open: 2, merged, closed }           — counts before the run
//
// THIS SCRIPT MUTATES GITHUB: it merges the mergeable PR (squash) and closes the
// blocked PR through the real Review Room UI. It is intentionally not rerunnable
// against the same fixtures. Run it only against the verification profile and a
// standards repository where those mutations are expected. ONBOARD_E2E_REVIEW_WRITE=1
// is a deliberate second opt-in so an ordinary `node scripts/e2e-review.mjs` cannot
// merge real PRs by accident.
//
// Optional:
//   ONBOARD_E2E_SESSION  session title containing the Onboard Sync tab
//   ONBOARD_E2E_SHOTS    directory for evidence screenshots
//   PLAYWRIGHT_PATH      path to a Playwright package when not installed here
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const url = process.argv[2] || process.env.ONBOARD_E2E_URL;
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "可视化项目规范共享与自动同步插件";
const shots = process.env.ONBOARD_E2E_SHOTS || "";
const fixturePath = process.env.ONBOARD_E2E_REVIEW_PRS || ".tmp/v7-prs.json";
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

function shotPath(name) {
  if (!shots) return undefined;
  mkdirSync(shots, { recursive: true });
  return join(shots, name);
}

function loadPlaywright() {
  for (const candidate of ["playwright", process.env.PLAYWRIGHT_PATH].filter(Boolean)) {
    try { return require(candidate); } catch { /* try next */ }
  }
  console.error("Playwright not found. Install it (`npm i -D playwright`) or set PLAYWRIGHT_PATH.");
  process.exit(2);
}

if (!url) {
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" node scripts/e2e-review.mjs [url]");
  process.exit(2);
}
if (process.env.ONBOARD_E2E_REVIEW_WRITE !== "1") {
  console.error("Refusing to run: this script MERGES one real PR and CLOSES another in the configured repository.");
  console.error("Set ONBOARD_E2E_REVIEW_WRITE=1 only for the disposable verification fixtures described in docs/ACCEPTANCE.md.");
  process.exit(2);
}
if (!existsSync(fixturePath)) {
  console.error(`Missing PR fixture file: ${fixturePath}`);
  console.error("Seed two managed-branch PRs first (one mergeable standards update, one README-only blocker) and point ONBOARD_E2E_REVIEW_PRS at the JSON describing their numbers/titles.");
  process.exit(2);
}
const fixture = JSON.parse(readFileSync(fixturePath, "utf8"));
const mergeable = fixture.mergeable;
const blocked = fixture.blocked;
if (!mergeable?.number || !blocked?.number) {
  console.error("Fixture must contain { mergeable: { number, title }, blocked: { number, title } }.");
  process.exit(2);
}
const baseline = {
  total: Number(fixture.baseline?.total ?? 4),
  open: Number(fixture.baseline?.open ?? 2),
  merged: Number(fixture.baseline?.merged ?? 2),
  closed: Number(fixture.baseline?.closed ?? 0)
};
if (baseline.open !== 2 || baseline.total !== baseline.open + baseline.merged + baseline.closed) {
  console.error("Fixture baseline must be consistent and contain exactly 2 open PRs (the mergeable and blocked ones).");
  process.exit(2);
}
const bodySnippet = mergeable.bodySnippet || "在审阅室里完成合并前检查";

const { chromium } = loadPlaywright();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const consoleErrors = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
page.on("pageerror", (error) => consoleErrors.push(`PAGEERROR ${error.message}`));

async function openApp() {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(500); }
  const session = page.getByText(sessionTitle, { exact: true }).first();
  if (await session.count()) { await session.click(); await page.waitForTimeout(2200); }
  const tab = page.getByText("同频 Onboard", { exact: true }).first();
  if (await tab.count()) await tab.click();
  await page.waitForSelector(".ob-root", { timeout: 25000 });
  await page.waitForTimeout(1500);
}

const filterButton = (label) => page.locator(".ob-review-filter", { hasText: label }).first();
const card = (number) => page.locator(".ob-review-card", { hasText: `#${number}` }).first();

async function filterCounts() {
  const labels = await page.locator(".ob-review-filter").evaluateAll((nodes) => nodes.map((node) => node.innerText.replace(/\s+/g, " ").trim()));
  return Object.fromEntries(labels.map((text) => {
    const match = text.match(/^(.+?)\s+(\d+)$/);
    return match ? [match[1], Number(match[2])] : [text, -1];
  }));
}

async function selectPr(number, titlePart) {
  await card(number).click();
  await page.waitForFunction(
    (part) => document.querySelector(".ob-review-hero__title")?.innerText?.includes(part),
    titlePart,
    { timeout: 60000 }
  );
  await page.waitForTimeout(900);
}

async function detailText() {
  return page.locator(".ob-review-detail").innerText();
}

async function heroButtons() {
  return page.locator(".ob-review-hero__actions button").evaluateAll((nodes) => nodes.map((node) => ({
    text: node.innerText.replace(/\s+/g, " ").trim(),
    disabled: node.disabled
  })));
}

async function openConfirmModal(kind) {
  const label = kind === "merge" ? "合并 PR" : "关闭 PR";
  await page.locator(".ob-review-hero__actions button", { hasText: label }).first().click();
  const dialog = page.locator(".ob-review-confirm");
  await dialog.waitFor({ state: "visible", timeout: 8000 });
  await page.waitForTimeout(350);
  return dialog;
}

async function waitToast(textPart) {
  await page.locator(".ob-toast", { hasText: textPart }).first().waitFor({ state: "visible", timeout: 30000 });
}

async function noOverflow(label) {
  const metrics = await page.evaluate(() => {
    const root = document.querySelector(".ob-root");
    const review = document.querySelector(".ob-review");
    const vw = window.innerWidth;
    const rootRect = root?.getBoundingClientRect();
    const reviewRect = review?.getBoundingClientRect();
    return {
      vw,
      rootScroll: root ? root.scrollWidth : 0,
      rootClient: root ? root.clientWidth : 0,
      reviewRight: reviewRect ? Math.round(reviewRect.right) : 0,
      reviewLeft: reviewRect ? Math.round(reviewRect.left) : 0,
      rootLeft: rootRect ? Math.round(rootRect.left) : 0,
      rootRight: rootRect ? Math.round(rootRect.right) : 0,
      docScroll: document.documentElement.scrollWidth
    };
  });
  assert(
    metrics.rootScroll <= metrics.rootClient + 1 && metrics.reviewRight <= metrics.rootRight + 1 && metrics.reviewLeft >= metrics.rootLeft - 1,
    `${label}: no horizontal overflow inside the plugin`,
    JSON.stringify(metrics)
  );
  return metrics;
}

try {
  console.log("REVIEW ROOM E2E — real PRs", JSON.stringify({ mergeable: mergeable.number, blocked: blocked.number }));
  await openApp();
  if (!(await page.locator(".ob-nav__item", { hasText: "审阅室" }).first().isVisible())) {
    await page.locator(".ob-topbar__menu").click();
    await page.waitForTimeout(350);
  }
  await page.locator(".ob-nav__item", { hasText: "审阅室" }).first().click();
  await page.waitForSelector(".ob-review", { timeout: 25000 });
  await page.waitForSelector(".ob-review-card", { timeout: 30000 });
  await page.evaluate(() => { document.querySelector(".ob-main__scroll")?.scrollTo(0, 0); });
  await page.waitForTimeout(500);

  console.log("  · initial queue");
  const counts0 = await filterCounts();
  assert(counts0["开放"] === 2 && counts0["已合并"] === baseline.merged && counts0["已关闭"] === baseline.closed && counts0["全部"] === baseline.total, `initial filters count ${baseline.total} total / 2 open / ${baseline.merged} merged / ${baseline.closed} closed`, JSON.stringify(counts0));
  const header0 = await page.locator(".ob-review__headside").innerText();
  assert(header0.includes(`${fixture.repo || "kanghelyu/dsh-onboard-sync-standards"}`) && header0.includes(`${baseline.total} 个 PR · 2 开放`), `header shows repository and ${baseline.total} PR · 2 open`, header0.replace(/\s+/g, " "));
  await page.waitForSelector(".ob-review-hero__title", { timeout: 30000 });
  assert(await page.locator(".ob-review-detail").count() === 1, "first open PR detail loads without extra clicks");

  console.log("  · blocked PR (README-only managed branch)");
  await selectPr(blocked.number, blocked.titlePart || "修改 README 的探针");
  const blockedText = await detailText();
  assert(blockedText.includes(`PR #${blocked.number}`), `blocked detail is PR #${blocked.number}`);
  assert(blockedText.includes("门禁未通过，暂不能合并"), "blocked PR shows the blocked verdict");
  assert(blockedText.includes("超出受管范围") && blockedText.includes("README.md"), "blocker names README.md as out of managed scope");
  assert(blockedText.includes("1 个受管文件") === false && /1\/\s*1 个受管/.test(blockedText) === false, "blocked PR does not claim all changes are in managed scope");
  const blockedButtons = await heroButtons();
  const blockedMerge = blockedButtons.find((entry) => entry.text.includes("合并 PR"));
  const blockedClose = blockedButtons.find((entry) => entry.text.includes("关闭 PR"));
  assert(blockedMerge?.disabled === true, "blocked PR merge button is disabled", JSON.stringify(blockedMerge));
  assert(blockedClose?.disabled === false, "blocked PR close button is enabled", JSON.stringify(blockedClose));
  const blockedToasts = await page.locator(".ob-toast").count();
  if (shotPath("01-open-blocked-1440.png")) await page.screenshot({ path: shotPath("01-open-blocked-1440.png") });

  console.log("  · mergeable PR (existing standard body update)");
  await selectPr(mergeable.number, mergeable.titlePart || "审阅室合并前检查补充");
  const readyText = await detailText();
  assert(readyText.includes(`PR #${mergeable.number}`), `mergeable detail is PR #${mergeable.number}`);
  assert(readyText.includes("门禁通过，可以合并"), "mergeable PR shows the ready verdict");
  assert(readyText.includes("4/4 通过"), "all four gates report passed on mergeable PR");
  assert(readyText.includes("规范变更") && readyText.includes("更新 1"), "mergeable PR metrics report one updated standard");
  assert(readyText.includes("BODY DIFF") && readyText.includes(bodySnippet), "body diff renders the appended review-room section");
  assert(/@@ -\d+,\d+ \+\d+,\d+ @@/.test(readyText), "body diff contains a hunk header with line numbers");
  const readyButtons = await heroButtons();
  assert(readyButtons.find((entry) => entry.text.includes("合并 PR"))?.disabled === false, "mergeable PR merge button is enabled");
  assert(readyButtons.find((entry) => entry.text.includes("关闭 PR"))?.disabled === false, "mergeable PR close button is enabled");
  assert(blockedToasts === 0, "no error toast is present on a healthy view");
  if (shotPath("02-open-ready-1440.png")) await page.screenshot({ path: shotPath("02-open-ready-1440.png") });

  console.log("  · merge confirmation modal (portal, focus trap, Escape)");
  let dialog = await openConfirmModal("merge");
  const modalShape = await dialog.evaluate((node) => {
    const layer = node.closest(".ob-amodal");
    const shell = document.querySelector(".ob-shell");
    return {
      role: node.getAttribute("role"),
      modal: node.getAttribute("aria-modal"),
      labelled: Boolean(node.getAttribute("aria-labelledby") && document.getElementById(node.getAttribute("aria-labelledby"))),
      described: Boolean(node.getAttribute("aria-describedby") && document.getElementById(node.getAttribute("aria-describedby"))),
      portal: layer?.parentElement === document.querySelector(".ob-root") && !node.closest(".ob-shell"),
      shellInert: shell?.inert === true,
      activeInside: node.contains(document.activeElement),
      activeText: document.activeElement?.innerText?.replace(/\s+/g, " ").trim() || ""
    };
  });
  assert(modalShape.role === "alertdialog" && modalShape.modal === "true", "merge confirmation is an aria-modal alertdialog", JSON.stringify(modalShape));
  assert(modalShape.labelled && modalShape.described, "merge confirmation is labelled and described");
  assert(modalShape.portal && modalShape.shellInert, "merge confirmation is portaled and the shell is inert");
  assert(modalShape.activeInside && modalShape.activeText.includes("再检查一下"), "initial focus lands on the safe cancel action", modalShape.activeText);
  const mergeModalText = await dialog.innerText();
  assert(mergeModalText.includes(`合并 PR #${mergeable.number}`) && mergeModalText.includes("4/4 项通过") && mergeModalText.includes("squash"), "merge modal restates PR, gates and squash semantics");
  if (shotPath("03-merge-confirm-1440.png")) await page.screenshot({ path: shotPath("03-merge-confirm-1440.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(450);
  assert(await page.locator(".ob-review-confirm").count() === 0, "Escape cancels the merge confirmation");
  const refocus = await page.evaluate(() => ({
    text: document.activeElement?.innerText?.replace(/\s+/g, " ").trim() || "",
    insideHero: Boolean(document.activeElement?.closest(".ob-review-hero__actions"))
  }));
  assert(refocus.insideHero && refocus.text.includes("合并 PR"), "focus returns to the merge trigger after Escape", JSON.stringify(refocus));

  console.log("  · real merge through the UI");
  dialog = await openConfirmModal("merge");
  const mergeStarted = Date.now();
  await dialog.locator(".ob-amodal__actions button", { hasText: "确认合并并同步" }).click();
  await waitToast("已合并并同步");
  const mergeToast = await page.locator(".ob-toast", { hasText: "已合并并同步" }).first().innerText();
  assert(mergeToast.includes(`#${mergeable.number}`) && mergeToast.includes("规范已刷新到团队上下文"), "merge toast confirms squash merge and sync refresh", mergeToast.replace(/\s+/g, " "));
  assert(mergeToast.includes("受管分支已清理"), "merge toast confirms managed branch cleanup", mergeToast.replace(/\s+/g, " "));
  await page.waitForFunction(() => !document.querySelector(".ob-review-confirm"), null, { timeout: 20000 });
  await page.waitForFunction(
    (part) => {
      const hero = document.querySelector(".ob-review-hero");
      return hero && !document.querySelector(".ob-review-confirm") && hero.innerText.includes(part);
    },
    mergeable.titlePart || "审阅室合并前检查补充",
    { timeout: 60000 }
  );
  await page.waitForTimeout(1500);
  console.log(`    merge + list/detail refresh took ${((Date.now() - mergeStarted) / 1000).toFixed(1)}s`);
  const mergedText = await detailText();
  assert(mergedText.includes("已合并，仅保留记录") || mergedText.includes("已合并，规范回到同步链路"), "detail shows archived merged state after merge", mergedText.slice(0, 220));
  assert(mergedText.includes("MERGED / 已归档"), "merged hero kicker is present");
  const mergeButtonsAfter = await heroButtons();
  assert(mergeButtonsAfter.length === 1 && mergeButtonsAfter[0].text.includes("刷新快照"), "merge and close actions disappear for a merged PR", JSON.stringify(mergeButtonsAfter));
  assert(await filterButton("已合并").getAttribute("aria-pressed") === "true", "filter switches to merged after merge");
  const counts1 = await filterCounts();
  assert(counts1["开放"] === 1 && counts1["已合并"] === baseline.merged + 1 && counts1["已关闭"] === baseline.closed && counts1["全部"] === baseline.total, `counts after merge: ${baseline.total} total / 1 open / ${baseline.merged + 1} merged / ${baseline.closed} closed`, JSON.stringify(counts1));
  if (shotPath("04-merged-1440.png")) await page.screenshot({ path: shotPath("04-merged-1440.png") });

  console.log("  · close blocked PR through the UI");
  await filterButton("开放").click();
  await page.waitForTimeout(400);
  await selectPr(blocked.number, blocked.titlePart || "修改 README 的探针");
  const blockedAgain = await detailText();
  assert(blockedAgain.includes("门禁未通过，暂不能合并"), "blocked PR stays blocked when reopened after the merge");
  dialog = await openConfirmModal("close");
  const closeModal = await dialog.innerText();
  assert(closeModal.includes(`关闭 PR #${blocked.number}，不合并？`) && closeModal.includes("保留 PR"), "close modal restates the blocked PR and offers a safe cancel");
  if (shotPath("05-close-confirm-1440.png")) await page.screenshot({ path: shotPath("05-close-confirm-1440.png") });
  await dialog.locator(".ob-amodal__actions button", { hasText: "保留 PR" }).click();
  await page.waitForTimeout(400);
  assert(await page.locator(".ob-review-confirm").count() === 0, "『保留 PR』closes the dialog without acting");
  const focusAfterCloseCancel = await page.evaluate(() => ({
    text: document.activeElement?.innerText?.replace(/\s+/g, " ").trim() || "",
    insideHero: Boolean(document.activeElement?.closest(".ob-review-hero__actions"))
  }));
  assert(focusAfterCloseCancel.insideHero && focusAfterCloseCancel.text.includes("关闭 PR"), "focus returns to the close trigger after cancelling", JSON.stringify(focusAfterCloseCancel));
  dialog = await openConfirmModal("close");
  await dialog.locator(".ob-amodal__actions button", { hasText: "确认关闭 PR" }).click();
  await waitToast("PR 已关闭，未合并");
  const closeToast = await page.locator(".ob-toast", { hasText: "PR 已关闭，未合并" }).first().innerText();
  assert(closeToast.includes(`#${blocked.number}`) && closeToast.includes("受管分支已清理"), "close toast confirms PR closed and branch cleaned", closeToast.replace(/\s+/g, " "));
  await page.waitForFunction(() => !document.querySelector(".ob-review-confirm"), null, { timeout: 20000 });
  await page.waitForFunction(
    (part) => {
      const hero = document.querySelector(".ob-review-hero");
      return hero && !document.querySelector(".ob-review-confirm") && hero.innerText.includes(part);
    },
    blocked.titlePart || "修改 README 的探针",
    { timeout: 60000 }
  );
  await page.waitForTimeout(1500);
  const closedText = await detailText();
  assert(closedText.includes("已关闭，未合入任何变更") && closedText.includes("CLOSED / 已归档"), "closed PR detail switches to the archived closed verdict");
  assert(await filterButton("已关闭").getAttribute("aria-pressed") === "true", "filter switches to closed after closing");
  const counts2 = await filterCounts();
  assert(counts2["开放"] === 0 && counts2["已合并"] === baseline.merged + 1 && counts2["已关闭"] === baseline.closed + 1 && counts2["全部"] === baseline.total, `final counts: ${baseline.total} total / 0 open / ${baseline.merged + 1} merged / ${baseline.closed + 1} closed`, JSON.stringify(counts2));
  const closedButtons = await heroButtons();
  assert(closedButtons.length === 1 && closedButtons[0].text.includes("刷新快照"), "actions are archived on closed PR", JSON.stringify(closedButtons));
  if (shotPath("06-closed-1440.png")) await page.screenshot({ path: shotPath("06-closed-1440.png") });

  console.log("  · all-PR archive view + responsive layouts");
  await filterButton("全部").click();
  await page.waitForTimeout(500);
  await page.waitForSelector(".ob-review-card", { timeout: 15000 });
  const allCards = await page.locator(".ob-review-card").count();
  assert(allCards === baseline.total, `all filter lists all ${baseline.total} PRs`, String(allCards));
  const allText = await page.locator(".ob-review-list").innerText();
  assert(allText.includes(`#${mergeable.number}`) && allText.includes(`#${blocked.number}`), "archive list keeps both tested PRs");
  await noOverflow("1440");
  for (const [width, height, tag] of [[1180, 960, "1180"], [900, 960, "900"], [768, 960, "768"], [390, 844, "390"]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(700);
    await noOverflow(tag);
    await page.evaluate(() => { document.querySelector(".ob-main__scroll")?.scrollTo(0, 0); });
    await page.waitForTimeout(250);
    if (shotPath(`07-all-${tag}.png`)) await page.screenshot({ path: shotPath(`07-all-${tag}.png`) });
    if (tag === "390") {
      const stacked = await page.evaluate(() => {
        const queue = document.querySelector(".ob-review-queue")?.getBoundingClientRect();
        const detail = document.querySelector(".ob-review-detailcol")?.getBoundingClientRect();
        return { queueBottom: Math.round(queue?.bottom || 0), detailTop: Math.round(detail?.top || 0), detailWidth: Math.round(detail?.width || 0) };
      });
      assert(stacked.detailTop >= stacked.queueBottom - 2 && stacked.detailWidth >= 320, "390: detail column stacks below the queue without shrinking to an unreadable strip", JSON.stringify(stacked));
      await page.screenshot({ path: shotPath("08-all-390-top.png") });
      await page.locator(".ob-review-detailcol").scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      await page.screenshot({ path: shotPath("09-all-390-detail.png") });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(600);

  console.log("  · console health");
  assert(consoleErrors.length === 0, "no browser console errors or page errors during the run", consoleErrors.slice(0, 3).join(" | "));
} catch (error) {
  console.error("REVIEW E2E FAILED —", error.message);
  failures.push(error.message);
  if (shotPath("error.png")) await page.screenshot({ path: shotPath("error.png") }).catch(() => {});
  try {
    console.error("detailcol text:", (await page.locator(".ob-review-detailcol").innerText()).slice(0, 800));
  } catch { /* ignore */ }
} finally {
  await browser.close();
}

console.log(`\nREVIEW ROOM E2E — ${checks - failures.length}/${checks} checks passed`);
if (failures.length) {
  console.error(`FAIL — ${failures.length} failure(s)`);
  process.exit(1);
}
console.log("PASS — all checks passed");
