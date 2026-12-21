#!/usr/bin/env node
// Live UI acceptance for a running DSH instance.
//
//   ONBOARD_E2E_URL="http://127.0.0.1:56873/?token=..." node scripts/e2e.mjs
//
// Optional:
//   ONBOARD_E2E_SESSION  session title containing the Onboard Sync tab
//   ONBOARD_E2E_SHOTS    directory for evidence screenshots
//   PLAYWRIGHT_PATH      path to a Playwright package when it is not installed here
//
// The script drives the real DSH web UI with Playwright (Chromium/Edge), checks
// layout, modal focus/inert semantics, clipboard failure handling and compact
// navigation, and exits non-zero on any failed assertion. It never mutates team
// settings or standards: only read flows, focus movement and a rejected
// clipboard copy are exercised.
// Install once with `npm i -D playwright` (or point PLAYWRIGHT_PATH at another
// checkout that has it); the browser channel defaults to Edge.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ensureOnboardApp } from "./lib/e2e-open.mjs";

const require = createRequire(import.meta.url);
const url = process.argv[2] || process.env.ONBOARD_E2E_URL;
const sessionTitle = process.env.ONBOARD_E2E_SESSION || "同频 Onboard Sync 插件验收测试";
const shots = process.env.ONBOARD_E2E_SHOTS || "";
const failures = [];
let checks = 0;

function loadPlaywright() {
  const candidates = [
    "playwright",
    process.env.PLAYWRIGHT_PATH
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { return require(candidate); } catch { /* try next */ }
  }
  console.error("Playwright not found. Install it (`npm i -D playwright`) or set PLAYWRIGHT_PATH.");
  process.exit(2);
}

function assert(condition, label, detail = "") {
  checks += 1;
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
    failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function shotPath(name) {
  if (!shots) return undefined;
  mkdirSync(shots, { recursive: true });
  return join(shots, name);
}

if (!url) {
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" node scripts/e2e.mjs [url]");
  process.exit(2);
}

const { chromium } = loadPlaywright();
// Local acceptance must not depend on the desktop's HTTP proxy state: the DSH
// shell may fetch an account avatar from static.deepseek.com while loading.
// A dead system proxy would otherwise surface as a console error unrelated to
// the plugin. Direct connections work on the validation machine.
const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--no-proxy-server"] });
const consoleErrors = [];

async function openApp(page) {
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", (error) => consoleErrors.push(`PAGEERROR ${error.message}`));
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) {
    await resume.first().click();
    await page.waitForTimeout(500);
  }
  // Restart-safe: switches tab when already inside the session, otherwise
  // finds the acceptance session through DSH's own sidebar search.
  await ensureOnboardApp(page, sessionTitle, { waitMs: 1800 });
}

const VIEWS = [
  ["overview", "总览"],
  ["standards", "规范库"],
  ["authoring", "创作工坊"],
  ["review", "审阅室"],
  ["bridge", "流程桥"],
  ["injection", "注入实验室"],
  ["recipes", "场景配方"],
  ["flow", "标准流"],
  ["activity", "同步动态"],
  ["insights", "团队洞察"],
  ["delivery", "交付健康"],
  ["doctor", "体检与时光机"],
  ["settings", "设置"]
];
const SIZES = [
  [1440, 900],
  [1180, 860],
  [1080, 860],
  [900, 800],
  [768, 900],
  [390, 844]
];

async function openNav(page) {
  if (await page.locator(".ob-topbar__menu").isVisible()) {
    const sidebar = page.locator(".ob-sidebar");
    const hidden = await sidebar.getAttribute("aria-hidden");
    if (hidden === "true" || !(await sidebar.evaluate((node) => node.classList.contains("is-open")))) {
      await page.locator(".ob-topbar__menu").click();
      await page.waitForTimeout(420);
    }
  }
}

async function gotoView(page, label) {
  await openNav(page);
  await page.locator(".ob-nav__item", { hasText: label }).first().click();
  await page.waitForTimeout(520);
}

function layoutProbe() {
  const root = document.querySelector(".ob-root");
  const main = root.querySelector(".ob-main__scroll");
  const topbar = root.querySelector(".ob-topbar");
  const topRect = topbar.getBoundingClientRect();
  const clipped = [];
  for (const element of topbar.querySelectorAll("*")) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && (rect.right > topRect.right + 1 || rect.left < topRect.left - 1)) {
      clipped.push(String(element.className).slice(0, 40));
    }
  }
  const rootRect = root.getBoundingClientRect();
  const overflow = [];
  for (const element of root.querySelectorAll("*")) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden" || style.pointerEvents === "none") continue;
    if (element.closest(".ob-orbit, .ob-scrim, .ob-toasts")) continue; // clipped / transient decoration
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.right > rootRect.right + 2 && !element.closest(".ob-main__scroll")) {
      overflow.push(String(element.className).slice(0, 40));
    }
  }
  return {
    rootWidth: Math.round(rootRect.width),
    rootHeight: Math.round(rootRect.height),
    innerHeight: window.innerHeight,
    mainClientWidth: main.clientWidth,
    mainScrollWidth: main.scrollWidth,
    bodyClientWidth: document.body.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
    topbarClipped: clipped,
    overflow: overflow.slice(0, 5)
  };
}

async function state(page) {
  return page.evaluate(() => {
    const active = document.activeElement;
    const style = document.querySelector(".ob-sidebar");
    return {
      activeClass: active ? String(active.className || "") : "",
      activeLabel: active ? active.getAttribute("aria-label") || "" : "",
      drawer: Boolean(document.querySelector(".ob-drawer")),
      palette: Boolean(document.querySelector(".ob-cmd")),
      shellInert: document.querySelector(".ob-shell")?.hasAttribute("inert") || false,
      topbarInert: document.querySelector(".ob-topbar")?.hasAttribute("inert") || false,
      mainInert: document.querySelector(".ob-main")?.hasAttribute("inert") || false,
      drawerLayerInert: document.querySelector(".ob-drawer-layer")?.hasAttribute("inert") || false,
      menuExpanded: document.querySelector(".ob-topbar__menu")?.getAttribute("aria-expanded"),
      sidebar: style ? {
        open: style.classList.contains("is-open"),
        ariaHidden: style.getAttribute("aria-hidden"),
        inert: style.hasAttribute("inert"),
        role: style.getAttribute("role"),
        modal: style.getAttribute("aria-modal")
      } : null
    };
  });
}

try {
  // -------------------------------------------------------------------------
  // 1) Responsive matrix: every view at every width has no page overflow.
  // -------------------------------------------------------------------------
  console.log("\n[1/3] Responsive matrix");
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await openApp(page);
  const failuresBefore = failures.length;
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(520);
    if (await page.locator(".ob-sidebar.is-open").count()) {
      await page.locator(".ob-sidebar__mobilehead .ob-iconbtn").click();
      await page.waitForTimeout(300);
    }
    await gotoView(page, "总览");
    for (const [id, label] of VIEWS) {
      if (id !== "overview") await gotoView(page, label);
      if (id === "review") await page.waitForTimeout(700);
      if (id === "insights") {
        await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 12000 });
        await page.waitForTimeout(900);
      }
      if (id === "recipes") {
        await page.waitForSelector('.ob-rec[data-rec-ready="true"]', { timeout: 12000 });
        await page.waitForTimeout(700);
      }
      if (id === "delivery") {
        await page.waitForSelector('.ob-del[data-del-ready="true"]', { timeout: 12000 });
        await page.waitForTimeout(700);
      }
      if (id === "doctor") {
        await page.waitForSelector(".ob-doc-hero", { timeout: 12000 });
        await page.waitForTimeout(900);
      }
      const info = await page.evaluate(layoutProbe);
      const ok = info.mainScrollWidth <= info.mainClientWidth
        && info.bodyScrollWidth <= info.bodyClientWidth
        && info.topbarClipped.length === 0
        && info.overflow.length === 0;
      assert(ok, `${width}×${height} · ${label} 无横向溢出/顶栏夹断`,
        `main ${info.mainScrollWidth}/${info.mainClientWidth}, body ${info.bodyScrollWidth}/${info.bodyClientWidth}, clipped=${JSON.stringify(info.topbarClipped)}, overflow=${JSON.stringify(info.overflow)}`);
      if ((width === 1440 || width === 1080 || width === 768 || width === 390) && shotPath("")) {
        await page.screenshot({ path: shotPath(`${width}-${id}.png`) });
      }
    }
  }
  assert(failures.length === failuresBefore, "十三视图 × 六视口全部通过");

  // -------------------------------------------------------------------------
  // 2) Accessibility & modal layering at desktop width.
  // -------------------------------------------------------------------------
  console.log("\n[2/3] Modal focus, inert layering and clipboard fallback");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  await gotoView(page, "总览");
  const quickRows = page.locator(".ob-quick-row");
  const hasStandards = (await quickRows.count()) > 0;
  if (hasStandards) {
    const openerLabel = (await quickRows.first().innerText()).replace(/\s+/g, " ").slice(0, 24);
    await quickRows.first().click();
    await page.waitForTimeout(500);
    let current = await state(page);
    assert(current.drawer, "总览快捷行打开规范详情抽屉");
    assert(current.activeClass.includes("ob-drawer__close"), "抽屉打开后焦点落在关闭按钮", current.activeClass);
    assert(current.shellInert && current.topbarInert && current.mainInert, "背景（shell / 顶栏 / 主区）全部 inert");
    let escapes = 0;
    for (let i = 0; i < 22; i += 1) {
      await page.keyboard.press("Tab");
      if (!(await page.evaluate(() => Boolean(document.activeElement?.closest(".ob-drawer"))))) escapes += 1;
    }
    assert(escapes === 0, "抽屉内 Tab 循环 22 次不逃逸");
    await page.screenshot({ path: shotPath("a11y-drawer.png") });

    await page.keyboard.press("Control+k");
    await page.waitForTimeout(480);
    current = await state(page);
    assert(current.drawer && current.palette, "抽屉上方可叠加命令面板");
    assert(current.activeClass.includes("ob-cmd__input"), "命令面板获得焦点（输入框）", current.activeClass);
    assert(current.drawerLayerInert, "被覆盖的抽屉层 inert");
    await page.screenshot({ path: shotPath("a11y-palette-over-drawer.png") });

    await page.keyboard.press("Escape");
    await page.waitForTimeout(450);
    current = await state(page);
    assert(!current.palette && current.drawer, "Escape 只关闭最上层命令面板，抽屉保留");
    assert(current.shellInert && !current.drawerLayerInert && current.topbarInert, "关闭面板后抽屉恢复可交互、背景仍 inert");

    await page.keyboard.press("Escape");
    await page.waitForTimeout(480);
    current = await state(page);
    assert(!current.drawer && !current.shellInert, "Escape 关闭抽屉并释放背景 inert");
    const restored = await page.evaluate(() => (document.activeElement?.innerText || "").replace(/\s+/g, " ").slice(0, 24));
    assert(await page.evaluate(() => Boolean(document.activeElement?.closest(".ob-quick-list, .ob-quick-row, .ob-main"))), "抽屉关闭后焦点回到主区", restored || current.activeClass);

    // Clipboard failure path: real browser click, forced rejection.
    await quickRows.first().click();
    await page.waitForTimeout(450);
    await page.evaluate(() => {
      try {
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } });
      } catch { /* webview may make it non-configurable */ }
      document.execCommand = () => false;
    });
    const copyButton = page.locator(".ob-copy").first();
    assert((await copyButton.count()) > 0, "抽屉内存在复制按钮");
    if (await copyButton.count()) {
      await copyButton.click();
      await page.waitForTimeout(520);
      const toast = (await page.locator(".ob-toasts").innerText().catch(() => "")).replace(/\s+/g, " ");
      assert(toast.includes("复制失败"), "剪贴板被拒绝时提示失败而非误报成功", toast.slice(0, 80));
      const stillButton = await copyButton.innerText().catch(() => "");
      assert(!stillButton.includes("已复制"), "复制失败后按钮不显示「已复制」", stillButton);
      await page.screenshot({ path: shotPath("a11y-copy-failure.png") });
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
  } else {
    console.log("  (skip) 当前仓库没有规范，跳过抽屉/复制路径");
  }

  // Palette search + open standard, scroll reset, activity tabs.
  await page.locator(".ob-topbar__search").click();
  await page.waitForTimeout(430);
  await page.locator(".ob-cmd__input").fill("注入");
  await page.waitForTimeout(420);
  const cmdCount = await page.locator(".ob-cmd__item").count();
  assert(cmdCount > 0, "命令面板中文搜索「注入」有结果", String(cmdCount));
  const optionTabIndexes = await page.locator(".ob-cmd__item").evaluateAll((nodes) => nodes.map((node) => node.tabIndex));
  assert(optionTabIndexes.every((value) => value === -1), "命令面板选项不进入原生 Tab 顺序", JSON.stringify(optionTabIndexes));
  const listTabIndex = await page.locator(".ob-cmd__list").getAttribute("tabindex");
  assert(listTabIndex === "-1", "命令面板滚动列表不是原生 Tab 停留点", String(listTabIndex));
  const paletteTabStops = [];
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press(i < 3 ? "Tab" : "Shift+Tab");
    paletteTabStops.push(await page.evaluate(() => ({
      inPalette: Boolean(document.activeElement?.closest(".ob-cmd")),
      isInput: document.activeElement?.classList?.contains("ob-cmd__input") || false,
      tag: document.activeElement?.tagName || "none"
    })));
  }
  assert(paletteTabStops.every((item) => item.inPalette && item.isInput),
    "命令面板 Tab/Shift+Tab 循环始终停在搜索框，不落到选项、滚动区或宿主按钮", JSON.stringify(paletteTabStops));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);

  await gotoView(page, "总览");
  await page.evaluate(() => {
    const main = document.querySelector(".ob-main__scroll");
    main.scrollTop = main.scrollHeight;
  });
  await page.waitForTimeout(300);
  const beforeScroll = await page.evaluate(() => document.querySelector(".ob-main__scroll").scrollTop);
  await gotoView(page, "同步动态");
  const afterScroll = await page.evaluate(() => document.querySelector(".ob-main__scroll").scrollTop);
  assert(afterScroll === 0, "切换视图后主滚动区回到顶部", `before=${beforeScroll} after=${afterScroll}`);

  const activeTab = page.locator(".ob-activity-filter.is-active");
  if (await activeTab.count()) {
    const firstId = await activeTab.first().getAttribute("id");
    await activeTab.first().focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(240);
    const second = await page.evaluate(() => ({
      id: document.activeElement?.id,
      selected: document.activeElement?.getAttribute("aria-selected"),
      labelledby: document.querySelector("#ob-activity-panel")?.getAttribute("aria-labelledby")
    }));
    assert(second.id !== firstId && second.selected === "true" && second.labelledby === second.id,
      "同步动态筛选 Tab：方向键移动焦点并同步选中/面板标签", JSON.stringify(second));
  } else {
    console.log("  (skip) 未找到同步动态筛选 Tab");
  }
  await page.close();

  // -------------------------------------------------------------------------
  // 3) Compact navigation at a narrow host viewport.
  // -------------------------------------------------------------------------
  console.log("\n[3/3] Compact navigation dialog & focus trap");
  const mobile = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await openApp(mobile);
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.waitForTimeout(750);
  let m = await state(mobile);
  assert(m.sidebar?.role === "dialog" && m.sidebar?.ariaHidden === "true" && m.sidebar?.inert === true,
    "窄容器初始：侧栏为隐藏 dialog 且 inert", JSON.stringify(m.sidebar));
  assert(m.menuExpanded === "false", "菜单按钮 aria-expanded=false");

  await mobile.locator(".ob-topbar__menu").click();
  await mobile.waitForTimeout(500);
  m = await state(mobile);
  assert(m.sidebar?.open && m.sidebar?.ariaHidden !== "true" && m.sidebar?.modal === "true" && m.sidebar?.inert === false,
    "打开导航：侧栏 dialog 可见、aria-modal=true 且非 inert", JSON.stringify(m.sidebar));
  assert(m.menuExpanded === "true", "菜单按钮 aria-expanded=true");
  assert(m.topbarInert && m.mainInert, "导航打开时顶栏与主区 inert");
  assert(m.activeLabel === "关闭导航", "打开导航后焦点落在关闭按钮", m.activeClass);
  await mobile.screenshot({ path: shotPath("390-nav-open.png") });

  let mobileEscapes = 0;
  for (let i = 0; i < 18; i += 1) {
    await mobile.keyboard.press("Tab");
    if (!(await mobile.evaluate(() => Boolean(document.activeElement?.closest(".ob-sidebar"))))) mobileEscapes += 1;
  }
  assert(mobileEscapes === 0, "移动导航内 Tab 循环 18 次不逃逸");

  await mobile.keyboard.press("Escape");
  await mobile.waitForTimeout(520);
  m = await state(mobile);
  assert(!m.sidebar?.open && m.sidebar?.ariaHidden === "true" && m.sidebar?.inert === true && m.menuExpanded === "false",
    "Escape 关闭导航并恢复隐藏/ inert 状态");
  assert(!m.topbarInert && !m.mainInert, "导航关闭后顶栏与主区解除 inert");
  assert(m.activeLabel === "打开导航" || m.activeClass.includes("ob-topbar__menu"), "Escape 后焦点回到菜单按钮", `${m.activeClass} / ${m.activeLabel}`);

  await mobile.locator(".ob-topbar__menu").click();
  await mobile.waitForTimeout(430);
  await mobile.locator(".ob-nav__item", { hasText: "同步动态" }).first().click();
  await mobile.waitForTimeout(600);
  m = await state(mobile);
  const activityVisible = await mobile.locator(".ob-activity-filter").first().isVisible().catch(() => false);
  assert(activityVisible && !m.sidebar?.open && !m.mainInert && !m.topbarInert,
    "窄屏通过导航切换视图后自动收起导航并解除 inert");
  await mobile.close();

  assert(consoleErrors.length === 0, "全程 0 console error / pageerror", consoleErrors.slice(0, 3).join(" | "));
} catch (error) {
  failures.push(`脚本异常：${error?.stack || error}`);
  console.error(error);
} finally {
  await browser.close();
}

console.log(`\n${failures.length ? "FAIL" : "PASS"} — ${checks - failures.length}/${checks} 项检查通过${shots ? `，截图目录：${shots}` : ""}`);
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
}
