// Real-browser acceptance for the large v9 fixture (R01/R04/R05/R06/R07 re-review).
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ensureOnboardApp } from "../scripts/lib/e2e-open.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "D:/agent working/dsh-deepseek-flow/node_modules/playwright");
const logFile = process.env.ONBOARD_E2E_LOG || ".tmp/server-v9h.log";
const url = (readFileSync(logFile, "utf8").match(/dsh web:\s*(http:\/\/\S+)/) || [])[1];
if (!url) throw new Error("no URL in " + logFile);
const shots = ".tmp/v9-large";
mkdirSync(shots, { recursive: true });
const failures = [];
let checks = 0;
function assert(condition, label, detail = "") {
  checks += 1;
  if (condition) console.log(`  ✓ ${label}`);
  else {
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
    failures.push(label);
  }
}
const oneLine = (t) => String(t || "").replace(/\s+/g, " ").trim();
const num = (t) => Number(String(t).replace(/[^\d.-]/g, "")) || 0;

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "dark" });
const page = await context.newPage();
const consoleErrors = [];
page.on("pageerror", (err) => consoleErrors.push(String(err)));
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
try {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1200);
  const opened = await ensureOnboardApp(page, "同频 Onboard Sync 插件验收测试");
  console.log("  · entry", JSON.stringify(opened));
  await page.locator(".ob-nav__item", { hasText: "团队洞察" }).first().click();
  await page.waitForSelector('.ob-ins[data-ins-ready="true"]', { timeout: 20000 });
  await page.waitForTimeout(700);

  const caps = await page.evaluate(() => {
    const root = document.querySelector(".ob-ins");
    const text = root.innerText;
    const actions = [...root.querySelectorAll(".ob-ins-act, .ob-ins-suggest__go")].map((el) => ({ h: Math.round(el.getBoundingClientRect().height), w: Math.round(el.getBoundingClientRect().width) }));
    return {
      text,
      eventCount: root.querySelectorAll("[data-ins-event]").length,
      wsCount: root.querySelectorAll("[data-ins-workspace]").length,
      standardCount: root.querySelectorAll("[data-ins-standard]").length,
      many: Boolean(root.querySelector(".ob-ins-grid--many")),
      injected: root.querySelector('[data-ins-stat="renders"] .ob-ins-stat__sub')?.getAttribute("data-ins-injected"),
      rendersSub: root.querySelector('[data-ins-stat="renders"] .ob-ins-stat__sub')?.innerText,
      rendersValue: root.querySelector('[data-ins-stat="renders"] .ob-ins-stat__value')?.innerText,
      toolsValue: root.querySelector('[data-ins-stat="tools"] .ob-ins-stat__value')?.innerText,
      recentCount: root.querySelector(".ob-ins-recent .ob-ins-panel__count")?.innerText,
      wsCountText: root.querySelector(".ob-ins-workspaces .ob-ins-panel__count")?.innerText,
      donut: root.querySelector(".ob-ins-donut")?.getAttribute("aria-label"),
      legends: Object.fromEntries([...root.querySelectorAll("[data-ins-legend]")].map((el) => [el.getAttribute("data-ins-legend"), Number(el.querySelector("b")?.innerText.replace(/[^\d]/g, "")) || 0])),
      dayRoles: [...root.querySelectorAll("[data-ins-day]")].map((el) => el.getAttribute("role")),
      statuses: [...root.querySelectorAll("[data-ins-standard]")].map((el) => ({ id: el.getAttribute("data-ins-standard"), status: el.getAttribute("data-ins-status") })),
      actions
    };
  });
  const text = oneLine(caps.text);
  assert(caps.rendersValue.replace(/[^\d]/g, "") === "40", "large fixture: 40 renders are shown");
  assert(caps.injected === "9" && oneLine(caps.rendersSub).includes("已注入 9 条规范") && oneLine(caps.rendersSub).includes("占标准库 82%"), "R05: card uses cumulative injectedStandards (9) while only 8 are active", caps.rendersSub);
  assert(caps.legends.active === 8 && caps.legends.disabled === 1 && caps.legends.read === 1 && caps.legends.silent === 1, "R05: exclusive legend separates active 8 from disabled 1", JSON.stringify(caps.legends));
  assert(caps.statuses.find((s) => s.id === "ui-craft-bar")?.status === "disabled" && caps.statuses.length === 11, "R05: historically injected but disabled standard stays in the disabled lane");
  assert((caps.donut || "").includes("82%：9 / 11"), "R05: donut reached ratio counts active+read+searched = 9/11", caps.donut);
  assert(caps.eventCount === 40 && oneLine(caps.recentCount).includes("40"), "R01: all 40 recent observations are rendered (cap = 40)", JSON.stringify({ dom: caps.eventCount, counter: caps.recentCount }));
  assert(caps.wsCount === 24 && caps.many && /24/.test(oneLine(caps.wsCountText)), "R04: all 24 trimmed workspaces are rendered with the wide layout", JSON.stringify({ dom: caps.wsCount, many: caps.many, counter: caps.wsCountText }));
  assert(!/仅显示渲染次数最高的\s*6\s*个/.test(text), "R04: no hidden-six disclosure remains");
  assert(caps.dayRoles.length === 14 && caps.dayRoles.every((role) => role === "img"), "R07: all 14 daily buckets expose role=img");
  await page.screenshot({ path: join(shots, "large-1440-top.png") });
  await page.evaluate(() => { const m = document.querySelector(".ob-main__scroll"); const el = document.querySelector(".ob-ins-recent"); if (m && el) m.scrollTop = el.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 72; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(shots, "large-1440-recent.png") });
  const recentVisible = await page.evaluate(() => { const nodes = [...document.querySelectorAll("[data-ins-event]")]; const main = document.querySelector(".ob-main__scroll").getBoundingClientRect(); return { total: nodes.length, inView: nodes.filter((n) => { const r = n.getBoundingClientRect(); return r.top >= main.top && r.bottom <= main.bottom; }).length }; });
  assert(recentVisible.total === 40 && recentVisible.inView >= 10, "R01: scrolling to recent shows the full 40-event panel", JSON.stringify(recentVisible));
  await page.evaluate(() => { const m = document.querySelector(".ob-main__scroll"); const el = document.querySelector(".ob-ins-works"); if (m && el) m.scrollTop = el.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 72; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(shots, "large-1440-workspaces.png") });
  const wsLayout = await page.evaluate(() => [...document.querySelectorAll("[data-ins-workspace]")].slice(0, 3).map((el) => ({ top: Math.round(el.getBoundingClientRect().top), left: Math.round(el.getBoundingClientRect().left) })));
  assert(wsLayout[0].top === wsLayout[1].top && wsLayout[2].top > wsLayout[0].top, "R04: wide layout arranges 24 workspaces in two columns", JSON.stringify(wsLayout));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.evaluate(() => { const m = document.querySelector(".ob-main__scroll"); if (m) m.scrollTop = 0; });
  await page.waitForTimeout(500);
  const mobile = await page.evaluate(() => {
    const root = document.querySelector(".ob-ins");
    const main = document.querySelector(".ob-main__scroll");
    const mr = main.getBoundingClientRect();
    const overflow = [];
    for (const el of root.querySelectorAll("*")) {
      if (el.closest(".ob-ins-hero__bg")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && (rect.right > mr.right + 1 || rect.left < mr.left - 1)) overflow.push({ tag: el.tagName, cls: String(el.className || "").slice(0, 60), left: Math.round(rect.left), right: Math.round(rect.right) });
    }
    const ws = [...document.querySelectorAll("[data-ins-workspace]")].slice(0, 2).map((el) => ({ top: Math.round(el.getBoundingClientRect().top), left: Math.round(el.getBoundingClientRect().left) }));
    const actions = [...root.querySelectorAll(".ob-ins-act, .ob-ins-suggest__go")].map((el) => {
      const rect = el.getBoundingClientRect();
      return { cls: String(el.className).split(" ").slice(0, 2).join("."), w: Math.round(rect.width), h: Math.round(rect.height) };
    });
    return { scroll: main.scrollWidth, client: main.clientWidth, overflow: overflow.slice(0, 6), ws, actions };
  });
  assert(mobile.scroll <= mobile.client && mobile.overflow.length === 0, "R04/R06: 390px large fixture has no horizontal overflow", JSON.stringify(mobile));
  assert(mobile.ws.length === 2 && mobile.ws[0].top < mobile.ws[1].top, "R04: 390px large fixture uses one workspace column", JSON.stringify(mobile.ws));
  assert(mobile.actions.length >= 5 && mobile.actions.every((a) => a.h >= 44 && a.w >= 44), "R06: primary actions keep 44px targets at 390px", JSON.stringify(mobile.actions));
  await page.screenshot({ path: join(shots, "large-390-top.png") });
  const errors = consoleErrors.filter((line) => !/favicon/i.test(line));
  assert(errors.length === 0, "no console or page errors", errors.slice(0, 2).join(" | "));
  writeFileSync(join(shots, "large-summary.json"), JSON.stringify({ checks, failures, caps: { eventCount: caps.eventCount, wsCount: caps.wsCount, injected: caps.injected, rendersSub: caps.rendersSub, legends: caps.legends, donut: caps.donut, actions: caps.actions }, recentVisible, wsLayout, mobile }, null, 2));
  console.log(`\nLARGE FIXTURE: ${checks} checks, ${failures.length} failure(s)`);
} catch (error) {
  console.error("LARGE FIXTURE ABORTED:", error?.stack || error);
  await page.screenshot({ path: join(shots, "99-aborted.png") }).catch(() => {});
  failures.push(String(error?.message || error));
  process.exitCode = 1;
} finally {
  await browser.close();
}
if (failures.length) process.exitCode = 1;
