#!/usr/bin/env node
// Live Authoring Studio acceptance for a running DSH instance.
//
//   ONBOARD_E2E_URL="http://127.0.0.1:56873/?token=..." node scripts/e2e-authoring.mjs
//
// Optional:
//   ONBOARD_E2E_SESSION  session title containing the Onboard Sync tab
//   ONBOARD_E2E_SHOTS    directory for evidence screenshots
//   PLAYWRIGHT_PATH      path to a Playwright package when it is not installed here
//
// This script creates ONE throwaway local draft, checks the invalid -> valid
// validation path, saves it, reloads to prove persistence, proves the optimistic
// lock against a real second browser page, checks the authoring dialogs'
// modal/focus/Escape semantics, previews the draft, then deletes it through the
// real confirmation UI. It never submits a PR, touches GitHub, or edits any
// existing draft / standard / setting.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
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
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" node scripts/e2e-authoring.mjs [url]");
  process.exit(2);
}

const stamp = Date.now().toString(36);
const testId = `e2e-authoring-${stamp}`;
const testTitle = `E2E 验收草稿 ${stamp}`;
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
let page2 = null;
const consoleErrors = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
page.on("pageerror", (error) => consoleErrors.push(`PAGEERROR ${error.message}`));

async function openOnboardTabOn(target) {
  if (await target.locator(".ob-root").isVisible().catch(() => false)) return;
  let session = target.getByText(sessionTitle, { exact: true }).first();
  if (!(await session.count())) {
    // A fresh DSH process collapses older conversations behind this control.
    const expand = target.getByText(/展开其余\s*\d+\s*个会话/).first();
    if (await expand.count()) { await expand.click(); await target.waitForTimeout(900); }
    session = target.getByText(sessionTitle, { exact: true }).first();
  }
  if (await session.count()) { await session.click(); await target.waitForTimeout(2200); }
  const tab = target.getByText("同频 Onboard", { exact: true }).first();
  if (await tab.count()) await tab.click();
  await target.waitForSelector(".ob-root", { timeout: 25000 });
  await target.waitForTimeout(1600);
}
async function openAppOn(target) {
  await target.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await target.waitForTimeout(3500);
  const resume = target.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await target.waitForTimeout(500); }
  await openOnboardTabOn(target);
}

async function openApp() {
  await openAppOn(page);
}

async function gotoAuthoringOn(target) {
  await target.locator(".ob-nav__item", { hasText: "创作工坊" }).first().click();
  await target.waitForTimeout(700);
}

async function gotoAuthoring() {
  await gotoAuthoringOn(page);
}

async function openTestDraft() {
  const card = page.locator(".ob-draftcard", { hasText: testTitle }).first();
  await card.waitFor({ state: "visible", timeout: 10000 });
  await card.click();
  await page.waitForSelector("#ob-draft-id", { timeout: 12000 });
  await page.waitForTimeout(650);
}

async function deleteTestDraft({ verifyDialog = false } = {}) {
  const trigger = page.getByRole("button", { name: "删除当前草稿", exact: true });
  await trigger.click();
  const dialog = page.getByRole("alertdialog");
  await dialog.waitFor({ state: "visible", timeout: 5000 });
  if (verifyDialog) {
    const opened = await dialog.evaluate((node) => {
      const shell = document.querySelector(".ob-shell");
      const layer = node.closest(".ob-amodal");
      return {
        modal: node.getAttribute("aria-modal") === "true",
        labelled: Boolean(node.getAttribute("aria-labelledby") && document.getElementById(node.getAttribute("aria-labelledby"))),
        portal: Boolean(layer) && layer.parentElement === document.querySelector(".ob-root") && !node.closest(".ob-shell"),
        shellInert: shell?.inert === true,
        activeInside: node.contains(document.activeElement),
        activeLabel: document.activeElement?.textContent?.trim() || "",
      };
    });
    assert(
      opened.modal && opened.labelled && opened.portal && opened.shellInert && opened.activeInside,
      "删除确认是 Portal 渲染的 aria-modal 对话框：背景 inert，初始焦点在弹窗内",
      JSON.stringify(opened),
    );
    let trapped = true;
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      if (!(await dialog.evaluate((node) => node.contains(document.activeElement)))) { trapped = false; break; }
    }
    assert(trapped, "删除确认内连续 Tab 循环，焦点不会逃逸到背景");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(650);
    const closed = await dialog.isVisible().catch(() => false);
    const after = await page.evaluate(() => {
      const active = document.activeElement;
      return {
        shellInert: document.querySelector(".ob-shell")?.inert === true,
        activeLabel: active?.getAttribute("aria-label") || "",
        activeText: active?.textContent?.trim() || "",
      };
    });
    assert(
      !closed && !after.shellInert && (after.activeLabel === "删除当前草稿" || after.activeText.includes("删除当前草稿")),
      "Escape 关闭删除确认、解除 inert，并把焦点还给删除按钮",
      JSON.stringify({ closed, ...after }),
    );
    await trigger.click();
    await dialog.waitFor({ state: "visible", timeout: 5000 });
  }
  await dialog.getByRole("button", { name: "确认删除", exact: true }).click();
  await page.waitForTimeout(1000);
}

// A previous aborted run can leave its throwaway draft behind (older builds
// used a non-modal confirm). Clean only our own E2E drafts, never real work.
async function cleanupStaleE2eDrafts() {
  for (let i = 0; i < 8; i += 1) {
    const stale = page.locator(".ob-draftcard", { hasText: "E2E 验收草稿" }).first();
    if (!(await stale.count())) break;
    await stale.click();
    await page.waitForSelector("#ob-draft-id", { timeout: 8000 });
    await page.waitForTimeout(350);
    await deleteTestDraft();
    await page.waitForTimeout(450);
  }
}

try {
  console.log("\n[1/3] Start from a template, reject invalid fields");
  await openApp();
  await gotoAuthoring();
  await cleanupStaleE2eDrafts();
  const shelfVisible = await page.locator(".ob-draftshelf").isVisible();
  assert(shelfVisible, "创作工坊展示草稿箱与创作台入口");
  await page.getByRole("button", { name: /新建草稿/ }).click();
  await page.waitForSelector(".ob-template", { timeout: 10000 });
  assert((await page.locator(".ob-template").count()) === 4, "四个模板起点可见（空白 / SOP / 避坑 / 快速上手）", String(await page.locator(".ob-template").count()));
  await page.locator(".ob-template", { hasText: "避坑清单" }).click();
  await page.waitForSelector("#ob-draft-id", { timeout: 15000 });
  await page.waitForTimeout(700);
  assert((await page.locator("#ob-draft-title").inputValue()) === "常见踩坑清单", "套用避坑清单模板后标题与清单已预填");
  assert((await page.locator(".ob-draftcard", { hasText: "常见踩坑清单" }).count()) > 0, "套用模板后新草稿立即出现在草稿箱");

  // Wait for the automatic debounce save of the newly created draft, then
  // establish the deterministic test identity and fill required owner.
  await page.locator("#ob-draft-id").fill(testId);
  await page.locator("#ob-draft-title").fill(testTitle);
  await page.locator("#ob-draft-owner").fill("qa-guild");
  await page.waitForTimeout(450);

  // 1) invalid validation: id with a space + empty summary + empty rule.
  await page.locator("#ob-draft-id").fill("bad id");
  await page.locator("#ob-draft-summary").fill("");
  await page.locator("#ob-draft-rule").fill("");
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "校验" }).click();
  await page.waitForSelector(".ob-studio__errors", { timeout: 12000 });
  await page.waitForTimeout(500);
  const invalidText = (await page.locator(".ob-studio__errors").innerText()).replace(/\s+/g, " ");
  assert(invalidText.includes("还需要修正"), "不合法草稿被校验器拦截并给出错误摘要", invalidText.slice(0, 120));
  assert((await page.locator(".ob-inputwrap--id.is-invalid").count()) > 0, "非法 ID 输入框标记 is-invalid / aria-invalid");
  assert((await page.locator(".ob-studio__bar .ob-btn", { hasText: "提交 PR" }).isEnabled()) === true, "仍可点击提交 PR 由宿主先保存并校验（拦截在服务端重复发生）");
  await page.screenshot({ path: shotPath("authoring-invalid-1440.png") });

  // 2) make it valid: restore required fields; template already carries rule,
  //    summary, checks, body and a safe activation mode (always).
  await page.locator("#ob-draft-id").fill(testId);
  await page.locator("#ob-draft-summary").fill("这是 E2E 验收自动生成的草稿，用来验证校验、保存、重载与删除路径。");
  await page.locator("#ob-draft-rule").fill("E2E 草稿仅用于验收，不进入团队规范，也不会被提交。");
  await page.waitForTimeout(450);
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "校验" }).click();
  await page.waitForFunction(() => {
    const box = document.querySelector(".ob-inspector");
    return box && !document.querySelector(".ob-studio__errors") && /通过|可以提交/.test(box.innerText || "");
  }, { timeout: 15000 });
  await page.waitForTimeout(500);
  const validText = (await page.locator(".ob-inspector").innerText()).replace(/\s+/g, " ");
  assert(!validText.includes("还需要修正"), "补齐必填字段后校验通过，错误摘要消失", validText.slice(0, 140));
  assert(validText.includes("常驻预算模拟") && validText.includes("可纳入常驻注入"), "发布体检展示真实的常驻预算模拟结果", validText.slice(0, 160));
  assert(/注入前 \d+ 字符/.test(validText) && /加入后 \d+ \/ \d+ 字符/.test(validText), "预算模拟给出注入前、加入后与上限的真实数值", validText.slice(0, 200));
  assert(/已纳入 \d+ 条/.test(validText), "预算模拟展示纳入后的常驻规则条数", validText.slice(0, 200));
  await page.screenshot({ path: shotPath("authoring-valid-1440.png") });

  console.log("\n[2/5] Save, reload, prove persistence, and reject a stale concurrent save");
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "保存" }).click();
  await page.waitForTimeout(1100);
  const toastText = (await page.locator(".ob-toasts").innerText().catch(() => "")).replace(/\s+/g, " ");
  assert(toastText.includes("草稿已保存"), "保存后反馈「草稿已保存」", toastText.slice(0, 80));

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3300);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(500); }
  await openOnboardTabOn(page);
  await page.waitForTimeout(1400);
  await gotoAuthoring();
  await openTestDraft();
  assert((await page.locator("#ob-draft-title").inputValue()) === testTitle, "刷新 DSH 页面后草稿标题仍在");
  assert((await page.locator("#ob-draft-rule").inputValue()).includes("E2E 草稿仅用于验收"), "刷新后规则与正文持久化");
  assert((await page.locator(".ob-draftcard", { hasText: testTitle }).count()) === 1, "刷新后草稿箱中仅保留一篇本次测试草稿");

  // Open a real second browser window against the same DSH host. Both windows
  // load the same draft, window 1 saves first, then window 2's stale save must
  // be rejected by the host's optimistic lock instead of overwriting window 1.
  page2 = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page2Errors = [];
  page2.on("console", (message) => { if (message.type() === "error") page2Errors.push(message.text()); });
  page2.on("pageerror", (error) => page2Errors.push(`PAGEERROR ${error.message}`));
  await openAppOn(page2);
  await gotoAuthoringOn(page2);
  const card2 = page2.locator(".ob-draftcard", { hasText: testTitle }).first();
  await card2.waitFor({ state: "visible", timeout: 10000 });
  await card2.click();
  await page2.waitForSelector("#ob-draft-id", { timeout: 12000 });
  await page2.waitForTimeout(650);

  // Make window 2 dirty FIRST so a background poll cannot silently adopt
  // window 1's later version underneath its unsaved edit.
  await page2.locator("#ob-draft-rule").fill("E2E 草稿仅用于验收，不进入团队规范，也不会被提交。过期窗口更新标记");
  await page2.waitForTimeout(350);

  const mainRule = "E2E 草稿仅用于验收，不进入团队规范，也不会被提交。主窗口更新标记";
  await page.locator("#ob-draft-rule").fill(mainRule);
  await page.waitForTimeout(400);
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "保存" }).click();
  await page.waitForTimeout(1100);
  const savedMain = (await page.locator(".ob-toasts").innerText().catch(() => "")).replace(/\s+/g, " ");
  assert(savedMain.includes("草稿已保存"), "第一个窗口保存成功（成为服务端最新版本）", savedMain.slice(0, 80));

  await page2.locator(".ob-studio__bar .ob-btn", { hasText: "保存" }).click();
  await page2.waitForTimeout(800);
  await page2.waitForSelector(".ob-conflict.is-error", { timeout: 10000 });
  await page2.waitForTimeout(450);
  const conflictText = (await page2.locator(".ob-conflict").innerText()).replace(/\s+/g, " ");
  assert(conflictText.includes("已在其他窗口被更新"), "第二个窗口的过期保存被乐观锁拒绝并显示冲突提示", conflictText.slice(0, 160));
  await page2.screenshot({ path: shotPath("authoring-conflict-1440.png") });
  await page2.getByRole("button", { name: "载入最新版本", exact: true }).click();
  await page2.waitForTimeout(1200);
  const latestRule = await page2.locator("#ob-draft-rule").inputValue();
  const conflictGone = (await page2.locator(".ob-conflict.is-error").count()) === 0;
  assert(
    latestRule.includes("主窗口更新标记") && !latestRule.includes("过期窗口更新标记") && conflictGone,
    "冲突后「载入最新版本」采用对方内容并清除冲突状态",
    latestRule.slice(-90),
  );
  assert(page2Errors.length === 0, "第二窗口的并发冲突流程 0 console error / pageerror", page2Errors.slice(0, 3).join(" | "));
  await page2.close();
  page2 = null;

  console.log("\n[3/5] Markdown preview, responsive depth");
  await page.getByRole("button", { name: "预览", exact: true }).click();
  await page.waitForSelector(".ob-docpreview", { timeout: 8000 });
  await page.waitForTimeout(550);
  const previewText = (await page.locator(".ob-docpreview").innerText()).replace(/\s+/g, " ");
  assert(previewText.includes(testTitle) && previewText.includes("E2E 草稿仅用于验收"), "预览模式渲染标题、规则与完整标准");
  await page.screenshot({ path: shotPath("authoring-preview-1440.png") });
  await page.getByRole("button", { name: "编写", exact: true }).click();
  await page.waitForTimeout(400);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  const mobile = await page.evaluate(() => {
    const root = document.querySelector(".ob-root").getBoundingClientRect();
    const main = document.querySelector(".ob-main__scroll");
    return { mainOverflow: main.scrollWidth - main.clientWidth, rootWidth: Math.round(root.width), studio: Boolean(document.querySelector(".ob-studio")) };
  });
  assert(mobile.mainOverflow <= 1 && mobile.studio, "390px 下创作台仍可编辑且主区无横向溢出", JSON.stringify(mobile));
  await page.screenshot({ path: shotPath("authoring-editor-390.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(650);

  console.log("\n[4/5] PR dialog is a real modal: Portal, inert background, focus trap, Escape restore, 390px fit");
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "校验" }).click();
  await page.waitForFunction(() => {
    const box = document.querySelector(".ob-inspector");
    return box && !document.querySelector(".ob-studio__errors") && /通过|可以提交/.test(box.innerText || "");
  }, { timeout: 15000 });
  await page.waitForTimeout(500);
  const submitTrigger = page.locator(".ob-studio__bar .ob-btn", { hasText: "提交 PR" }).first();
  await submitTrigger.click();
  // The host shell can expose its own responsive navigation dialog at 390px;
  // scope this locator to the authoring PR sheet rendered in our portal layer.
  const prDialog = page.locator('.ob-amodal [role="dialog"].ob-submitbox');
  await prDialog.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(450);
  const prOpened = await prDialog.evaluate((node) => {
    const shell = document.querySelector(".ob-shell");
    const layer = node.closest(".ob-amodal");
    return {
      modal: node.getAttribute("aria-modal") === "true",
      labelled: Boolean(node.getAttribute("aria-labelledby") && document.getElementById(node.getAttribute("aria-labelledby"))),
      described: Boolean(node.getAttribute("aria-describedby") && document.getElementById(node.getAttribute("aria-describedby"))),
      portal: Boolean(layer) && layer.parentElement === document.querySelector(".ob-root") && !node.closest(".ob-shell"),
      shellInert: shell?.inert === true,
      activeInside: node.contains(document.activeElement),
      activeId: document.activeElement?.id || "",
    };
  });
  assert(
    prOpened.modal && prOpened.labelled && prOpened.described && prOpened.portal && prOpened.shellInert && prOpened.activeInside,
    "提交 PR 对话框经 Portal 渲染为 aria-modal，背景 inert，初始焦点在标题输入框",
    JSON.stringify(prOpened),
  );
  let prTrapped = true;
  for (let i = 0; i < 14; i += 1) {
    await page.keyboard.press("Tab");
    if (!(await prDialog.evaluate((node) => node.contains(document.activeElement)))) { prTrapped = false; break; }
  }
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Shift+Tab");
    if (!(await prDialog.evaluate((node) => node.contains(document.activeElement)))) { prTrapped = false; break; }
  }
  assert(prTrapped, "提交 PR 对话框内 Tab / Shift+Tab 循环，焦点不会逃逸到背景");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(650);
  const prClosed = !(await prDialog.isVisible().catch(() => false));
  const prAfter = await page.evaluate(() => {
    const active = document.activeElement;
    return {
      shellInert: document.querySelector(".ob-shell")?.inert === true,
      activeText: active?.textContent?.trim() || "",
      activeLabel: active?.getAttribute("aria-label") || "",
    };
  });
  assert(
    prClosed && !prAfter.shellInert && (prAfter.activeText.includes("提交 PR") || prAfter.activeLabel.includes("提交")),
    "Escape 关闭 PR 对话框、解除背景 inert，并把焦点还给「提交 PR」按钮（未创建任何 PR）",
    JSON.stringify({ prClosed, ...prAfter }),
  );
  // Make the editor dirty again, save, and immediately submit while the
  // "草稿已保存" toast is still alive. With the PR sheet opening at 390px this
  // is the exact fast path that used to bury its two CTAs under the toast.
  await page.locator("#ob-draft-summary").fill("这是 E2E 验收自动生成的草稿，用来验证校验、保存、重载与删除路径；移动端验收补充。");
  await page.locator(".ob-studio__bar .ob-btn", { hasText: "保存" }).click();
  await page.waitForFunction(() => {
    const toast = document.querySelector(".ob-toast");
    return toast && /草稿已保存/.test(toast.textContent || "");
  }, { timeout: 15000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(120);
  await submitTrigger.click();
  await prDialog.waitFor({ state: "visible", timeout: 15000 });
  // Wait for the modal stack to flip the toast viewport off-screen; keep this
  // immediate so the live toast has not reached the end of its 3.2s lifetime.
  await page.waitForFunction(() => document.querySelector(".ob-toasts")?.hidden === true, { timeout: 1500 }).catch(() => {});
  const toastOverlap = await page.evaluate(() => {
    // At compact widths the closed navigation drawer also carries role=dialog;
    // the PR sheet lives inside its own portal layer.
    const dialog = document.querySelector('.ob-amodal [role="dialog"]') || document.querySelector('[role="dialog"]:not(.ob-sidebar)');
    const toasts = document.querySelector(".ob-toasts");
    const toastEls = Array.from(document.querySelectorAll(".ob-toast"));
    const visibleToasts = toastEls.filter((el) => el.getClientRects().length > 0);
    const buttons = dialog ? Array.from(dialog.querySelectorAll("button")).filter((button) => /确认创建 Pull Request|再检查一下/.test(button.textContent || "")) : [];
    const hits = buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return {
        label: (button.textContent || "").trim(),
        hitInDialog: Boolean(hit && dialog.contains(hit)),
        hitInToast: Boolean(hit && toasts && toasts.contains(hit)),
      };
    });
    const dialogRect = dialog ? dialog.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0 };
    const overlap = visibleToasts.filter((toast) => {
      const rect = toast.getBoundingClientRect();
      return !(rect.right <= dialogRect.left || rect.left >= dialogRect.right || rect.bottom <= dialogRect.top || rect.top >= dialogRect.bottom);
    }).length;
    return {
      toastCount: toastEls.length,
      hidden: toasts?.hidden === true,
      display: toasts ? getComputedStyle(toasts).display : "",
      visibleToasts: visibleToasts.length,
      overlap,
      hits,
      dialogFound: Boolean(dialog),
    };
  });
  assert(toastOverlap.toastCount > 0, "提交前自动保存仍产生活跃 Toast（用于验证模态期间的隐藏）", JSON.stringify(toastOverlap));
  assert(
    toastOverlap.hidden && toastOverlap.display === "none" && toastOverlap.visibleToasts === 0 && toastOverlap.overlap === 0,
    "390px 下模态打开时 Toast 容器真正隐藏（display:none），不与对话框重叠",
    JSON.stringify(toastOverlap),
  );
  assert(
    toastOverlap.hits.length === 2 && toastOverlap.hits.every((hit) => hit.hitInDialog && !hit.hitInToast),
    "390px 下「再检查一下」与「确认创建 Pull Request」的中心命中对话框按钮而非 Toast",
    JSON.stringify(toastOverlap.hits),
  );
  const prMobile = await prDialog.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return {
      left: Math.round(rect.left),
      right: Math.round(rect.right),
      top: Math.round(rect.top),
      bottom: Math.round(rect.bottom),
      vw: window.innerWidth,
      vh: window.innerHeight,
      overflowX: node.scrollWidth - node.clientWidth,
    };
  });
  assert(
    prMobile.left >= 0 && prMobile.right <= prMobile.vw + 1 && prMobile.top >= 0 && prMobile.bottom <= prMobile.vh + 1 && prMobile.overflowX <= 1,
    "390px 下 PR 对话框完整落在视口内，无横向溢出且可滚动",
    JSON.stringify(prMobile),
  );
  // Let the dialog's 180–260ms enter animation settle before capturing evidence.
  await page.waitForTimeout(320);
  await page.screenshot({ path: shotPath("authoring-pr-dialog-390.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(550);
  await prDialog.getByRole("button", { name: "再检查一下", exact: true }).click();
  await page.waitForTimeout(650);
  assert(!(await prDialog.isVisible().catch(() => false)), "「再检查一下」关闭 PR 对话框且没有发起 PR");

  console.log("\n[5/5] Delete confirm modal semantics, then clean up");
  await deleteTestDraft({ verifyDialog: true });
  await page.waitForTimeout(500);
  const stillThere = await page.locator(".ob-draftcard", { hasText: testTitle }).count();
  assert(stillThere === 0, "通过确认弹窗删除测试草稿后，草稿箱不再出现它", String(stillThere));

  assert(consoleErrors.length === 0, "全程 0 console error / pageerror", consoleErrors.slice(0, 3).join(" | "));
} catch (error) {
  failures.push(`脚本异常：${error?.stack || error}`);
  console.error(error);
  if (page2 && !page2.isClosed()) await page2.close().catch(() => {});
  // Best-effort cleanup so an aborted run does not leave throwaway drafts.
  try {
    if (await page.locator(".ob-root").count()) {
      const openDialog = page.getByRole("alertdialog");
      if (await openDialog.isVisible().catch(() => false)) {
        await openDialog.getByRole("button", { name: "确认删除", exact: true }).click().catch(() => {});
        await page.waitForTimeout(800);
      }
      const card = page.locator(".ob-draftcard", { hasText: testTitle }).first();
      if (await card.count()) {
        await card.click();
        await page.waitForTimeout(500);
        if (await page.locator("#ob-draft-id").count()) await deleteTestDraft();
      }
    }
  } catch { /* best effort */ }
} finally {
  await browser.close();
}

console.log(`\n${failures.length ? "FAIL" : "PASS"} — ${checks - failures.length}/${checks} 项检查通过${shots ? `，截图目录：${shots}` : ""}`);
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
}
