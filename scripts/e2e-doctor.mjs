#!/usr/bin/env node
// Live Doctor & Time Machine acceptance for a running DSH instance.
//
//   ONBOARD_E2E_URL="http://127.0.0.1:56873/?token=..." \
//   ONBOARD_E2E_SHOTS=.tmp/v8-e2e node scripts/e2e-doctor.mjs
//
// Drives the real DSH web UI with Playwright. It creates, exports, imports,
// compares, restores and deletes LOCAL snapshots, temporarily restores one
// snapshot into the local working copy, then restores the baseline and runs a
// real sync to revalidate. It NEVER writes to GitHub. Snapshot history must
// start with only baseline snapshots (the verification profile); the script
// removes every snapshot it creates, including before-restore copies.
//
// Optional: ONBOARD_E2E_SESSION, ONBOARD_E2E_SHOTS, PLAYWRIGHT_PATH.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const url = process.argv[2] || process.env.ONBOARD_E2E_URL;
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "可视化项目规范共享与自动同步插件";
const shots = process.env.ONBOARD_E2E_SHOTS || "";
const failures = [];
let checks = 0;

function assert(condition, label, detail = "") {
  checks += 1;
  if (condition) console.log(`  ✓ ${label}`);
  else { console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`); failures.push(`${label}${detail ? ` — ${detail}` : ""}`); }
}
function shotPath(name) {
  if (!shots) return undefined;
  mkdirSync(shots, { recursive: true });
  return join(shots, name);
}
function loadPlaywright() {
  for (const candidate of ["playwright", process.env.PLAYWRIGHT_PATH].filter(Boolean)) {
    try { return require(candidate); } catch { /* next */ }
  }
  console.error("Playwright not found. Install it (`npm i -D playwright`) or set PLAYWRIGHT_PATH.");
  process.exit(2);
}
if (!url) {
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" node scripts/e2e-doctor.mjs [url]");
  process.exit(2);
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

async function openSessionIfListed() {
  if (await page.locator(".ob-root").isVisible().catch(() => false)) return;
  let session = page.getByText(sessionTitle, { exact: true }).first();
  if (!(await session.count())) {
    // A fresh DSH process collapses older conversations behind this control.
    const expand = page.getByText(/展开其余\s*\d+\s*个会话/).first();
    if (await expand.count()) { await expand.click(); await page.waitForTimeout(900); }
    session = page.getByText(sessionTitle, { exact: true }).first();
  }
  if (await session.count()) { await session.click(); await page.waitForTimeout(2200); }
}
async function openOnboardTab() {
  await openSessionIfListed();
  const tab = page.getByText("同频 Onboard", { exact: true }).first();
  if (await tab.count()) await tab.click();
  await page.waitForSelector(".ob-root", { timeout: 25000 });
  await page.waitForTimeout(900);
}
async function enterApp() {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(500); }
  await openOnboardTab();
}
async function openNav() {
  if (await page.locator(".ob-topbar__menu").isVisible()) {
    const sidebar = page.locator(".ob-sidebar");
    const hidden = await sidebar.getAttribute("aria-hidden");
    const open = await sidebar.evaluate((node) => node.classList.contains("is-open"));
    if (hidden === "true" || !open) { await page.locator(".ob-topbar__menu").click(); await page.waitForTimeout(420); }
  }
}
async function gotoView(label) {
  await openNav();
  await page.locator(".ob-nav__item", { hasText: label }).first().click();
  await page.waitForTimeout(520);
}
async function toast(part, timeout = 30000) {
  const loc = page.locator(".ob-toast", { hasText: part }).first();
  await loc.waitFor({ state: "visible", timeout });
  return (await loc.innerText()).replace(/\s+/g, " ");
}
async function waitDoctorIdle(timeout = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const hero = await page.locator(".ob-doc-hero").innerText().catch(() => "");
    const buttons = await page.locator(".ob-doc-report button").allInnerTexts().catch(() => []);
    const busy = /体检中|正在重新体检/.test(hero) || buttons.some((t) => /体检中/.test(t));
    if (!busy && (await page.locator(".ob-doc-check").count()) > 0) return;
    await page.waitForTimeout(400);
  }
  throw new Error("doctor run did not settle");
}
async function syncNow() {
  const btn = page.locator(".ob-topbar__syncbtn");
  await btn.waitFor({ state: "visible", timeout: 15000 });
  for (let i = 0; i < 40; i++) {
    if ((await btn.getAttribute("aria-label")) === "立即同步" && !(await btn.isDisabled())) break;
    await page.waitForTimeout(300);
  }
  await btn.click();
  const deadline = Date.now() + 30000;
  let text = "";
  while (Date.now() < deadline) {
    if ((await page.locator(".ob-topbar__syncbtn").getAttribute("aria-label")) === "立即同步") break;
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(700);
  const toasts = await page.locator(".ob-toast").allInnerTexts();
  text = toasts.map((t) => t.replace(/\s+/g, " ")).join(" | ");
  return text;
}
async function scrollMain(top) {
  await page.evaluate((value) => {
    const main = document.querySelector(".ob-main__scroll");
    if (main) main.scrollTop = value === "bottom" ? main.scrollHeight : value;
  }, top);
  await page.waitForTimeout(420);
}
async function scrollToTabs(offset = 0) {
  const target = await page.evaluate((extra) => {
    const main = document.querySelector(".ob-main__scroll");
    const tabs = document.querySelector(".ob-doc-tabs");
    if (!main || !tabs) return 0;
    return Math.max(0, tabs.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12 + extra);
  }, offset);
  await scrollMain(target);
}
async function dismissToasts() {
  for (let i = 0; i < 3; i += 1) {
    const count = await page.locator(".ob-toast__close").count();
    if (!count) break;
    await page.evaluate(() => {
      for (const button of document.querySelectorAll(".ob-toast__close")) button.click();
    });
    await page.waitForTimeout(260);
  }
  await page.waitForFunction(() => !document.querySelector(".ob-toast"), null, { timeout: 2500 }).catch(() => {});
}

let step = 0;
async function snap(name) {
  await dismissToasts();
  await page.waitForTimeout(180);
  const file = shotPath(`${String(++step).padStart(2, "0")}-${name}.png`);
  if (file) await page.screenshot({ path: file });
  return file;
}

try {
  console.log("\n[1/8] Open Doctor");
  await enterApp();
  await gotoView("体检与时光机");
  await page.waitForSelector(".ob-doc");
  await waitDoctorIdle();

  // Keyboard tabs (arrow keys) before the explicit run.
  const tabDoctor = page.locator("#ob-doc-tab-doctor");
  const tabTime = page.locator("#ob-doc-tab-time");
  await tabDoctor.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(350);
  assert((await tabTime.getAttribute("aria-selected")) === "true" && (await page.locator(".ob-doc-time").count()) === 1, "ArrowRight switches to Time Machine tab");
  await tabTime.focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(350);
  assert((await tabDoctor.getAttribute("aria-selected")) === "true" && (await page.locator(".ob-doc-report").count()) === 1, "ArrowLeft returns to Doctor tab");

  // Touch the real remote once to clear any restored-from marker left by a previous run.
  const syncToast = await syncNow();
  console.log("  · sync toast:", syncToast || "(none)");
  if ((await page.locator(".ob-doc-report").count()) === 0) { await gotoView("体检与时光机"); await page.waitForSelector(".ob-doc"); }
  await waitDoctorIdle();

  console.log("  · run doctor explicitly");
  const runBtn = page.locator(".ob-doc-report button", { hasText: "重新体检" }).first();
  if (await runBtn.count()) {
    await runBtn.click();
    await toast("体检完成");
    await waitDoctorIdle();
  } else {
    await waitDoctorIdle();
  }
  const hero = (await page.locator(".ob-doc-hero").innerText()).replace(/\s+/g, " ");
  assert(/一切正常/.test(hero) && /通过/.test(hero), "hero reports a healthy sync chain", hero.slice(0, 180));
  assert((await page.locator(".ob-doc-error").count()) === 0, "no error state in doctor report");
  const checkCount = await page.locator(".ob-doc-check").count();
  const sectionCount = await page.locator(".ob-doc-sections > *").count();
  assert(checkCount >= 20, "doctor renders the full check list", `${checkCount} checks`);
  assert(sectionCount >= 4, "doctor renders grouped sections", `${sectionCount} sections`);
  const passMarks = await page.locator(".ob-doc-check.is-pass").count();
  assert(passMarks === checkCount, "all checks pass on healthy state", `${passMarks}/${checkCount}`);
  const diffbar = (await page.locator(".ob-doc-diffbar").innerText().catch(() => "")).replace(/\s+/g, " ");
  assert(/与上次体检一致|与上次体检相比有变化/.test(diffbar), "re-run renders report diff bar", diffbar.slice(0, 140));
  await page.waitForTimeout(400);
  await snap("doctor-top-1440");

  // Copy Markdown
  const copyBtn = page.locator("button", { hasText: "复制 Markdown" }).first();
  if (await copyBtn.count()) {
    await copyBtn.click();
    let copyToast = "";
    try { copyToast = await toast("复制", 8000); } catch { /* recorded below */ }
    assert(/已复制 Markdown|复制失败|^复制 Markdown$/.test(copyToast), "copy Markdown reports clipboard result", copyToast || "(no toast)");
    if (!/复制失败/.test(copyToast)) {
      const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
      assert(/体检报告/.test(clip), "clipboard contains the Markdown report heading", clip.slice(0, 40));
    }
  }

  // JSON export
  const [docDl] = await Promise.all([
    page.waitForEvent("download", { timeout: 20000 }),
    page.locator(".ob-doc-report button", { hasText: "导出 JSON" }).first().click()
  ]);
  const exportPath = shotPath("doctor-report.json") || ".tmp/doctor-report.json";
  mkdirSync(join(exportPath, ".."), { recursive: true });
  await docDl.saveAs(exportPath);
  const exported = JSON.parse(readFileSync(exportPath, "utf8"));
  assert(exported?.report && Array.isArray(exported.report.sections), "doctor JSON export wraps a structured report", Object.keys(exported || {}).join(","));
  assert(exported.report.overall === "pass" && exported.report.summary?.fail === 0 && exported.report.summary?.warn === 0, "exported report is all-pass", JSON.stringify(exported.report.summary));
  assert(typeof exported.report.reportMarkdown === "string" && exported.report.reportMarkdown.includes("体检报告"), "export includes the Markdown report");
  assert(!/ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|Bearer\s+[A-Za-z0-9_-]{20,}/.test(JSON.stringify(exported)), "export contains no credential material");

  await scrollMain(430);
  await snap("doctor-sections-1440");
  await scrollMain("bottom");
  await page.waitForTimeout(300);
  await snap("doctor-bottom-1440");
  await scrollMain(0);

  console.log("\n[2/8] Timeline baseline + create snapshot");
  await page.locator("#ob-doc-tab-time").click();
  await page.waitForSelector(".ob-doc-time");
  await page.waitForTimeout(700);
  const baselineCards = page.locator('.ob-doc-snap[data-kind="baseline"]');
  const initialBaseline = await baselineCards.count();
  const initialCount = await page.locator(".ob-doc-snap").count();
  assert(initialBaseline >= 1, "at least one baseline snapshot exists", String(initialBaseline));
  assert(initialCount === initialBaseline, "timeline starts with baseline snapshots only", `${initialCount} total / ${initialBaseline} baseline`);
  assert(/点击快照标题可设为对比基准/.test(await page.locator(".ob-doc-time").innerText()), "timeline privacy and compare hints are shown");
  await snap("time-initial-1440");

  const stamp = Date.now().toString(36);
  const label = `E2E 检查点 ${stamp}`;
  await page.locator(".ob-doc-timeline button", { hasText: "创建快照" }).first().click();
  await page.waitForSelector(".ob-doc-dialog.is-create");
  assert((await page.locator(".ob-doc-dialog").getAttribute("role")) === "alertdialog", "create dialog uses alertdialog semantics");
  const createFocus = await page.evaluate(() => ({ id: document.activeElement?.id || "", tag: document.activeElement?.tagName || "" }));
  assert(createFocus.id === "ob-doc-snapshot-label", "create dialog opens with focus in the label input", JSON.stringify(createFocus));
  // Focus trap + Escape
  let trapped = true;
  for (let i = 0; i < 7; i += 1) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest?.(".ob-doc-dialog")));
    if (!inside) trapped = false;
  }
  assert(trapped, "focus stays trapped inside the create dialog");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".ob-doc-dialog"), null, { timeout: 5000 });
  assert((await page.locator(".ob-doc-dialog").count()) === 0, "Escape closes the create dialog");

  await page.locator(".ob-doc-timeline button", { hasText: "创建快照" }).first().click();
  await page.waitForSelector(".ob-doc-dialog.is-create");
  await snap("create-dialog-1440");
  await page.fill("#ob-doc-snapshot-label", label);
  await page.locator(".ob-doc-dialog button[type=submit]").click();
  const createToast = await toast("快照已创建");
  assert(createToast.includes(label), "create toast names the new snapshot", createToast);
  const card = page.locator(".ob-doc-snap", { hasText: label }).first();
  await card.waitFor({ state: "visible", timeout: 20000 });
  const createdId = await card.getAttribute("data-snapshot-id");
  assert(Boolean(createdId), "created snapshot has an id", createdId);
  await page.waitForFunction((n) => document.querySelectorAll(".ob-doc-snap").length === n, initialCount + 1, { timeout: 15000 });
  assert((await page.locator(".ob-doc-timeline__count").innerText()).includes(`${initialCount + 1}`), "timeline counter increments");
  await page.waitForTimeout(500);
  await snap("time-created-1440");

  console.log("\n[3/8] Reload persistence");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3200);
  const resume2 = page.getByRole("button", { name: "继续", exact: true });
  if (await resume2.count()) { await resume2.first().click(); await page.waitForTimeout(500); }
  await openOnboardTab();
  await gotoView("体检与时光机");
  if (!(await page.locator(".ob-doc-time").isVisible().catch(() => false))) await page.locator("#ob-doc-tab-time").click();
  await page.locator(".ob-doc-time").waitFor({ state: "visible", timeout: 10000 });
  const reloadedCard = page.locator(".ob-doc-snap", { hasText: label }).first();
  await reloadedCard.waitFor({ state: "visible", timeout: 15000 });
  assert((await page.locator(".ob-doc-snap").count()) === initialCount + 1, "snapshot persists across a page reload");
  assert((await reloadedCard.getAttribute("data-snapshot-id")) === createdId, "snapshot id is stable after reload");

  console.log("\n[4/8] Export, guard, import a modified snapshot");
  const [snapDl] = await Promise.all([
    page.waitForEvent("download", { timeout: 20000 }),
    reloadedCard.locator('button[aria-label^="导出快照"]').click()
  ]);
  const snapshotExportPath = shotPath("snapshot-export.json") || ".tmp/snapshot-export.json";
  await snapDl.saveAs(snapshotExportPath);
  const rawExport = readFileSync(snapshotExportPath, "utf8");
  const bundle = JSON.parse(rawExport);
  assert(bundle.format === "onboard-sync-snapshot" && bundle.formatVersion === 1, "snapshot export uses the documented format", `${bundle.format} v${bundle.formatVersion}`);
  assert(Array.isArray(bundle.snapshot?.standards) && bundle.snapshot.standards.length >= 1, "snapshot export contains standards", String(bundle.snapshot?.standards?.length));
  assert(!("token" in (bundle.snapshot?.settings || {})) && !/ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}/.test(rawExport), "snapshot export contains no access token");

  // Wrong-repository guard (real UI error path)
  const wrongPath = shotPath("snapshot-wrong-repo.json") || ".tmp/snapshot-wrong-repo.json";
  const wrong = JSON.parse(JSON.stringify(bundle));
  wrong.snapshot.repository = { ...wrong.snapshot.repository, owner: "someone-else", repo: "unrelated-repo" };
  wrong.snapshot.repositoryKey = "someone-else/unrelated-repo";
  wrong.snapshot.label = `${label} 跨仓库`;
  delete wrong.snapshot.contentRevision;
  writeFileSync(wrongPath, JSON.stringify(wrong, null, 2), "utf8");
  const input = page.locator('input[aria-label="选择要导入的快照 JSON 文件"]');
  await input.setInputFiles(wrongPath);
  const rejectToast = await toast("导入失败");
  assert(/仓库|不一致/.test(rejectToast), "cross-repository import is rejected with a clear message", rejectToast.slice(0, 200));
  assert((await page.locator(".ob-doc-snap").count()) === initialCount + 1, "rejected import creates no snapshot");

  // Valid imported bundle with a changed standard rule
  const importPath = shotPath("snapshot-import.json") || ".tmp/snapshot-import.json";
  const next = JSON.parse(JSON.stringify(bundle));
  next.snapshot.label = `${label} 变体`;
  const target = next.snapshot.standards.find((item) => item.id === "verify-before-delivery") || next.snapshot.standards[0];
  target.rule = `${target.rule}\n\nE2E 导入校验：这条规则仅存在于本机导入快照中。`;
  delete next.snapshot.contentRevision;
  writeFileSync(importPath, JSON.stringify(next, null, 2), "utf8");
  await input.setInputFiles(importPath);
  const importToast = await toast("快照已导入");
  assert(/加入本机时间线/.test(importToast), "import success toast confirms the local-only snapshot", importToast.slice(0, 180));
  await page.waitForFunction((n) => document.querySelectorAll(".ob-doc-snap").length === n, initialCount + 2, { timeout: 20000 });
  const importCard = page.locator('.ob-doc-snap[data-kind="import"]').first();
  await importCard.waitFor({ state: "visible", timeout: 15000 });
  const importText = (await importCard.innerText()).replace(/\s+/g, " ");
  assert(/导入/.test(importText) && importText.includes("导入"), "imported snapshot is badged and labelled", importText.slice(0, 130));

  console.log("\n[5/8] Compare + restore");
  // Import is auto-selected as the comparison base; current differs by one rule.
  const baselineCard = page.locator('.ob-doc-snap[data-kind="baseline"]').first();
  let compareText = "";
  for (let i = 0; i < 30; i += 1) {
    compareText = (await page.locator(".ob-doc-compare").innerText()).replace(/\s+/g, " ");
    if (/更新规范/.test(compareText) && !/正在对比/.test(compareText)) break;
    await page.waitForTimeout(500);
  }
  assert(/更新规范/.test(compareText) && /更新 1/.test(compareText), "imported snapshot compares as one updated standard", compareText.slice(0, 180));
  assert(/E2E 导入校验/.test(compareText), "diff shows the changed rule text");
  assert(!/完全一致/.test(compareText), "diff does not claim equality while content differs");
  await page.locator(".ob-doc-compare").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await snap("time-diff-1440");
  await scrollMain(0);

  await baselineCard.locator('button[aria-label^="以「"]').click();
  for (let i = 0; i < 24; i += 1) {
    compareText = (await page.locator(".ob-doc-compare").innerText()).replace(/\s+/g, " ");
    if (/完全一致/.test(compareText)) break;
    await page.waitForTimeout(450);
  }
  assert(/完全一致/.test(compareText), "baseline vs current reports zero changes");

  await importCard.locator('button[aria-label^="恢复快照"]').click();
  await page.waitForSelector(".ob-doc-dialog");
  assert(/恢复本机快照/.test(await page.locator("#ob-doc-modal-title").innerText()), "restore dialog names its action");
  const restoreFocus = await page.evaluate(() => (document.activeElement?.textContent || "").trim());
  assert(/先不恢复/.test(restoreFocus), "restore dialog opens with focus on the safe cancel action", restoreFocus.slice(0, 40));
  await snap("restore-dialog-1440");
  await page.locator(".ob-doc-dialog button[type=submit]").click();
  const restoreToast = await toast("已恢复本机快照");
  assert(/下一次同步会重新校验/.test(restoreToast), "restore toast explains next-sync revalidation", restoreToast.slice(0, 200));
  await page.waitForFunction((n) => document.querySelectorAll(".ob-doc-snap").length === n, initialCount + 3, { timeout: 20000 });
  await page.waitForTimeout(900);
  const currentCard = page.locator(".ob-doc-snap.is-current").first();
  const currentText = (await currentCard.innerText()).replace(/\s+/g, " ");
  assert(/导入/.test(currentText), "imported snapshot becomes the current working copy", currentText.slice(0, 120));
  assert((await page.locator(".ob-doc-snap").count()) === initialCount + 3, "restore adds a before-restore snapshot");
  await snap("time-restored-import-1440");

  console.log("\n[6/8] Doctor detects the restored-state regression");
  // Regression lock for the same-view restore path: never leave the Doctor view
  // between restoring and checking. A previous report must not be shown as if it
  // described the restored copy; the view must re-check on its own.
  await page.locator("#ob-doc-tab-doctor").click();
  const justRestoredHero = (await page.locator(".ob-doc-hero").innerText()).replace(/\s+/g, " ");
  assert(!/一切正常/.test(justRestoredHero), "switching back after a same-view restore never shows the stale all-green report", justRestoredHero.slice(0, 170));
  await waitDoctorIdle();
  await page.waitForTimeout(500);
  const warnHero = (await page.locator(".ob-doc-hero").innerText()).replace(/\s+/g, " ");
  const warnDiff = (await page.locator(".ob-doc-diffbar").innerText().catch(() => "")).replace(/\s+/g, " ");
  assert(/需关注|建议关注|有.*项需关注/.test(warnHero) || !/一切正常/.test(warnHero), "doctor no longer reports all-green after an un-revalidated restore", warnHero.slice(0, 170));
  assert(/与上次体检相比有变化/.test(warnDiff), "report diff bar detects the health change", warnDiff.slice(0, 180));
  assert(/回退/.test(warnDiff), "report diff explicitly counts regressed checks", warnDiff.slice(0, 200));
  const warnChecks = await page.locator(".ob-doc-check").count();
  const warnPass = await page.locator(".ob-doc-check.is-pass").count();
  assert(warnPass < warnChecks, "at least one check is no longer passing after restore", `${warnPass}/${warnChecks}`);
  await snap("doctor-regression-1440");

  console.log("\n[7/8] Restore baseline, revalidate remotely, confirm green");
  await page.locator("#ob-doc-tab-time").click();
  await page.waitForSelector(".ob-doc-time");
  const baselineCard2 = page.locator('.ob-doc-snap[data-kind="baseline"]').first();
  await baselineCard2.locator('button[aria-label^="恢复快照"]').click();
  await page.waitForSelector(".ob-doc-dialog");
  await page.locator(".ob-doc-dialog button[type=submit]").click();
  await toast("已恢复本机快照");
  await page.waitForFunction((n) => document.querySelectorAll(".ob-doc-snap").length === n, initialCount + 4, { timeout: 20000 });
  await page.waitForTimeout(700);
  assert(await baselineCard2.evaluate((el) => el.classList.contains("is-current")), "baseline restored as the current working copy");
  await snap("time-restored-baseline-1440");
  const syncToast2 = await syncNow();
  console.log("  · revalidation sync toast:", syncToast2 || "(none)");
  assert(/已是最新|规范已更新|已同步到 rev/.test(syncToast2) && !/同步未完成|同步请求失败/.test(syncToast2), "manual sync revalidates the restored cache", syncToast2.slice(0, 180));

  await gotoView("总览");
  await gotoView("体检与时光机");
  await page.waitForSelector(".ob-doc");
  await waitDoctorIdle();
  await page.waitForTimeout(500);
  const finalHero = (await page.locator(".ob-doc-hero").innerText()).replace(/\s+/g, " ");
  const finalDiff = (await page.locator(".ob-doc-diffbar").innerText().catch(() => "")).replace(/\s+/g, " ");
  const finalChecks = await page.locator(".ob-doc-check").count();
  const finalPass = await page.locator(".ob-doc-check.is-pass").count();
  assert(/一切正常/.test(finalHero) && finalPass === finalChecks, "doctor returns to all-green after baseline + sync", `${finalPass}/${finalChecks}`);
  assert(/与上次体检相比有变化/.test(finalDiff) && /改善/.test(finalDiff), "report diff records the improvement back to green", finalDiff.slice(0, 200));
  await scrollMain(0);
  await snap("doctor-recovered-1440");

  console.log("\n[8/8] Cleanup, light theme, mobile");
  await page.locator("#ob-doc-tab-time").click();
  await page.waitForSelector(".ob-doc-time");
  let guard = 0;
  while (guard < 16) {
    guard += 1;
    const nextCard = page.locator('.ob-doc-snap:not([data-kind="baseline"])').first();
    if (!(await nextCard.count())) break;
    const sid = await nextCard.getAttribute("data-snapshot-id");
    await nextCard.locator('button[aria-label^="删除快照"]').click();
    await page.waitForSelector(".ob-doc-dialog.is-danger");
    await page.locator(".ob-doc-dialog button[type=submit]").click();
    await page.waitForFunction((id) => !document.querySelector(`.ob-doc-snap[data-snapshot-id="${id}"]`), sid, { timeout: 20000 });
    await page.waitForTimeout(350);
  }
  const finalCount = await page.locator(".ob-doc-snap").count();
  assert(finalCount === initialBaseline, "cleanup removes every snapshot created or copied by this run", `${finalCount}/${initialBaseline}`);
  assert(/本机基线/.test(await page.locator('.ob-doc-snap[data-kind="baseline"]').first().innerText()), "adopted baseline remains in the timeline");
  await page.waitForTimeout(700);
  await snap("time-clean-1440");

  // Light theme at desktop
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(500);
  await gotoView("总览");
  await gotoView("体检与时光机");
  await page.waitForSelector(".ob-doc");
  await page.locator("#ob-doc-tab-doctor").click();
  await waitDoctorIdle();
  await scrollMain(0);
  await snap("doctor-light-1440");
  await page.locator("#ob-doc-tab-time").click();
  await page.waitForSelector(".ob-doc-time");
  await page.waitForTimeout(600);
  await snap("time-light-1440");
  await page.emulateMedia({ colorScheme: "dark" });

  // Mobile 390×844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(650);
  await gotoView("体检与时光机");
  if (await page.locator(".ob-sidebar.is-open").count()) {
    await page.locator(".ob-sidebar__mobilehead .ob-iconbtn").click();
    await page.waitForTimeout(400);
  }
  await page.waitForSelector(".ob-doc");
  await page.locator("#ob-doc-tab-doctor").click();
  await waitDoctorIdle();
  await scrollMain(0);
  const mobileDoctor = await page.evaluate(() => {
    const root = document.querySelector(".ob-root");
    const main = root.querySelector(".ob-main__scroll");
    const r = root.getBoundingClientRect();
    const overflow = [];
    for (const el of root.querySelectorAll(".ob-doc *")) {
      if (el.closest(".ob-doc-hero__bg")) continue; // decorative, clipped by its own overflow:hidden container
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.right > r.right + 2) overflow.push(String(el.className).slice(0, 48));
    }
    return { scroll: main.scrollWidth, client: main.clientWidth, body: document.body.scrollWidth, bodyClient: document.body.clientWidth, overflow: overflow.slice(0, 5) };
  });
  assert(mobileDoctor.scroll <= mobileDoctor.client && mobileDoctor.body <= mobileDoctor.bodyClient && mobileDoctor.overflow.length === 0, "390px doctor view has no horizontal overflow", JSON.stringify(mobileDoctor));
  await scrollToTabs(0);
  await snap("doctor-390");
  await page.locator("#ob-doc-tab-time").click();
  await page.locator(".ob-doc-time").waitFor({ state: "visible", timeout: 10000 });
  await scrollToTabs(0);
  await page.waitForTimeout(500);
  const mobileTime = await page.evaluate(() => {
    const root = document.querySelector(".ob-root");
    const main = root.querySelector(".ob-main__scroll");
    const r = root.getBoundingClientRect();
    const overflow = [];
    for (const el of root.querySelectorAll(".ob-doc *")) {
      if (el.closest(".ob-doc-hero__bg")) continue; // decorative, clipped by its own overflow:hidden container
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.right > r.right + 2) overflow.push(String(el.className).slice(0, 48));
    }
    return { scroll: main.scrollWidth, client: main.clientWidth, body: document.body.scrollWidth, bodyClient: document.body.clientWidth, overflow: overflow.slice(0, 5) };
  });
  assert(mobileTime.scroll <= mobileTime.client && mobileTime.body <= mobileTime.bodyClient && mobileTime.overflow.length === 0, "390px Time Machine view has no horizontal overflow", JSON.stringify(mobileTime));
  await snap("time-390");
  await scrollMain("bottom");
  await snap("time-390-compare");

  const relevantErrors = consoleErrors.filter((line) => !/favicon|favicon\.ico/i.test(line));
  assert(relevantErrors.length === 0, "no browser console or page errors during the run", relevantErrors.slice(0, 3).join(" | "));
} catch (error) {
  console.error("\nE2E ABORTED:", error?.stack || error);
  failures.push(`aborted: ${error?.message || error}`);
  if (shotPath("")) await page.screenshot({ path: shotPath("99-aborted.png") }).catch(() => {});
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
console.log("PASS — Doctor & Time Machine live acceptance");
