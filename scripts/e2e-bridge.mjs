#!/usr/bin/env node
// Live Flow Bridge acceptance for a running DSH instance with deepseek-flow.
//
//   ONBOARD_E2E_URL="http://127.0.0.1:56873/?token=..." node scripts/e2e-bridge.mjs
//
// Optional:
//   ONBOARD_E2E_SESSION  session title containing the Onboard Sync tab
//   ONBOARD_E2E_SHOTS    directory for evidence screenshots / exported JSON
//   PLAYWRIGHT_PATH      path to a Playwright package when it is not installed here
//
// The script exercises the real UI: default loop topology, generated prompts,
// linear mode, iteration stepper and boundaries, standard selection limits,
// portable JSON export, a real dflow/put + dflow/activate into the current
// verification session, the DeepSeek Flow Studio canvas, and the narrow layout.
// It only touches the verification session's own DSF flow; it never writes to
// GitHub or changes standards / settings / drafts.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir, tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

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

// Read the imported flow back from the real DeepSeek Flow session store and
// evaluate its Boolean gate with the same evaluator flow_evaluate uses.
function resolveDsfEvaluator() {
  const profileHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const candidates = [
    process.env.ONBOARD_DSF_PACKAGE,
    join(profileHome, "profiles", "onboard-verify", "node_modules", "deepseek-flow"),
    join(profileHome, "profiles", "desktop", "node_modules", "deepseek-flow"),
    "D:/agent working/dsh-deepseek-flow",
  ].filter(Boolean);
  for (const root of candidates) {
    const entry = join(root, "lib", "logic-semantics.js");
    if (existsSync(entry)) return entry;
  }
  throw new Error("找不到 deepseek-flow/lib/logic-semantics.js；请设置 ONBOARD_DSF_PACKAGE");
}

function readImportedFlow(flowId) {
  const profileHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const dirs = [process.env.ONBOARD_DSF_SESSIONS, join(profileHome, "deepseek-flow", "sessions")].filter(Boolean);
  let newest = null;
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (!name.endsWith(".json")) continue;
      const path = join(dir, name);
      let session;
      try { session = JSON.parse(readFileSync(path, "utf8")); } catch { continue; }
      const flows = Array.isArray(session?.flows) ? session.flows : [];
      const flow = flows.find((item) => item?.id === flowId);
      if (!flow) continue;
      const time = statSync(path).mtimeMs;
      if (!newest || time > newest.time) newest = { path, time, flow, activeFlowId: session.activeFlowId, sessionId: name.replace(/\.json$/, "") };
    }
  }
  return newest;
}

if (!url) {
  console.error("Usage: ONBOARD_E2E_URL=\"http://127.0.0.1:<port>/?token=...\" node scripts/e2e-bridge.mjs [url]");
  process.exit(2);
}

const { chromium } = loadPlaywright();
const { evaluateFlowLogic } = await import(pathToFileURL(resolveDsfEvaluator()).href);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const consoleErrors = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
page.on("pageerror", (error) => consoleErrors.push(`PAGEERROR ${error.message}`));

async function openApp() {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  const resume = page.getByRole("button", { name: "继续", exact: true });
  if (await resume.count()) { await resume.first().click(); await page.waitForTimeout(500); }
  let session = page.getByText(sessionTitle, { exact: true }).first();
  if (!(await session.count())) {
    // A fresh DSH process collapses older conversations behind this control.
    const expand = page.getByText(/展开其余\s*\d+\s*个会话/).first();
    if (await expand.count()) { await expand.click(); await page.waitForTimeout(900); }
    session = page.getByText(sessionTitle, { exact: true }).first();
  }
  if (await session.count()) { await session.click(); await page.waitForTimeout(2200); }
  const tab = page.getByText("同频 Onboard", { exact: true }).first();
  if (await tab.count()) await tab.click();
  await page.waitForSelector(".ob-root", { timeout: 25000 });
  await page.waitForTimeout(1600);
}

async function gotoBridge() {
  const nav = page.locator(".ob-nav__item", { hasText: "流程桥" }).first();
  if (!(await nav.isVisible())) {
    await page.locator(".ob-topbar__menu").click();
    await page.waitForTimeout(400);
  }
  await nav.click();
  await page.waitForSelector(".ob-bridge-result", { timeout: 25000 });
  await page.waitForTimeout(700);
}

async function flowId() {
  return (await page.locator(".ob-bridge-id code").innerText()).trim();
}

async function waitPreview() {
  await page.waitForTimeout(700);
  await page.waitForSelector(".ob-bridge-result", { timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector(".ob-bridge-result.is-refreshing"), null, { timeout: 15000 });
  await page.waitForTimeout(250);
}

async function counts() {
  return page.evaluate(() => ({
    selected: document.querySelectorAll(".ob-bridge-pick input:checked").length,
    nodes: document.querySelectorAll(".ob-bridge-node").length,
    edges: document.querySelectorAll(".ob-bridge-edge").length,
    steps: document.querySelectorAll(".ob-bridge-step").length,
    countText: (document.querySelector(".ob-bridge-count")?.textContent || "").replace(/\s+/g, " ").trim(),
    facts: [...document.querySelectorAll(".ob-bridge-facts dd")].map((node) => node.textContent.replace(/\s+/g, " ").trim()),
    flowId: (document.querySelector(".ob-bridge-id code")?.textContent || "").trim(),
    flowName: (document.querySelector(".ob-bridge-flowhead h3")?.textContent || "").trim(),
    dsfState: (document.querySelector(".ob-bridge-dsfstate")?.textContent || "").replace(/\s+/g, " ").trim(),
    importLabel: (document.querySelector(".ob-bridge-actions__primary")?.textContent || "").replace(/\s+/g, " ").trim(),
  }));
}

async function scrollTo(selector, offset = 0) {
  await page.locator(selector).first().evaluate((node, top) => {
    const scroller = node.closest(".ob-main__scroll");
    if (!scroller) return;
    const rect = node.getBoundingClientRect();
    const base = scroller.getBoundingClientRect().top;
    scroller.scrollTop = scroller.scrollTop + rect.top - base + top;
  }, offset);
  await page.waitForTimeout(400);
}

try {
  console.log("\n[1/9] Default loop compile & generated content");
  await openApp();
  await gotoBridge();
  let state = await counts();
  assert(state.selected === 3, "默认选中 3 条常驻/核心标准", JSON.stringify(state.countText));
  assert(/^3\s*\/\s*6\s*条$/.test(state.countText), "选择计数显示 3 / 6 条", state.countText);
  assert(state.nodes === 6 && state.edges === 6 && state.steps === 6, "门禁闭环拓扑：6 节点、6 条边、6 个步骤说明", JSON.stringify({ nodes: state.nodes, edges: state.edges, steps: state.steps }));
  const loopId = state.flowId;
  const loopName = state.flowName;
  assert(/^onboard-[a-f0-9]{8}$/.test(loopId), "流程 ID 为稳定的 onboard-xxxx 摘要", loopId);
  assert(/^同频门禁/.test(loopName), "流程名由标准与模式推导", loopName);
  assert(state.facts[0].startsWith("3") && state.facts[1].includes("6") && state.facts[1].includes("6 条边"), "事实栏显示 3 条标准 / 6 个节点 · 6 条边", JSON.stringify(state.facts));
  assert(!state.dsfState.includes("不可用"), "当前会话的 DeepSeek Flow 可用", state.dsfState);
  if (shots) {
    await scrollTo(".ob-bridge", 0);
    await page.screenshot({ path: shotPath("bridge-1440-top.png") });
    await scrollTo(".ob-bridge-preview", -12);
    await page.screenshot({ path: shotPath("bridge-1440-preview.png") });
  }

  await page.locator(".ob-bridge-inspect > summary").click();
  await page.waitForTimeout(450);
  const prompt = await page.locator(".ob-bridge-pre").innerText();
  assert(prompt.includes("团队标准") && prompt.includes("检查点"), "步骤提示词包含标准规则与检查点", `length=${prompt.length}`);
  assert(prompt.length > 300 && prompt.length <= 4200, "步骤提示词为有界精简编译（≤ 4200 字）", `length=${prompt.length}`);
  assert(!prompt.includes("<standard") && !prompt.includes("onboard-sync-standards"), "提示词未转储原始仓库文档或本地路径");
  await page.locator(".ob-bridge-tab", { hasText: "WORKFLOW.md" }).click();
  await page.waitForTimeout(350);
  const workflowDoc = await page.locator(".ob-bridge-pre--doc").innerText();
  assert(workflowDoc.length > 500 && /^#\s/m.test(workflowDoc), "WORKFLOW.md 预览含真实文档标题与正文", `length=${workflowDoc.length}`);
  assert(workflowDoc.includes("flow_evaluate") && workflowDoc.includes("onboard_get"), "WORKFLOW.md 说明 flow_evaluate 与 onboard_get 的分工");
  await page.locator(".ob-bridge-tab", { hasText: "步骤提示词" }).click();
  await page.waitForTimeout(300);

  console.log("\n[2/9] Linear mode & feedback depth");
  await page.getByRole("radio", { name: /直通执行/ }).click();
  await waitPreview();
  state = await counts();
  assert(state.selected === 3 && state.nodes === 3 && state.edges === 2 && state.steps === 3, "直通执行：3 节点、2 条边、3 个步骤说明", JSON.stringify({ nodes: state.nodes, edges: state.edges, steps: state.steps }));
  assert(state.flowId !== loopId && /^onboard-[a-f0-9]{8}$/.test(state.flowId), "模式变化产生不同的流程 ID", state.flowId);
  assert(state.facts[2].includes("直通无环"), "直通模式反馈上限显示「直通无环」", state.facts[2]);
  assert(state.dsfState.includes("尚未导入当前会话"), "直通流程未被误报为已导入", state.dsfState);
  assert(state.importLabel === "导入并激活 DeepSeek Flow", "直通流程主按钮为首次导入文案", state.importLabel);
  if (shots) {
    await scrollTo(".ob-bridge-preview", -12);
    await page.screenshot({ path: shotPath("bridge-1440-linear.png") });
  }
  await page.getByRole("radio", { name: /门禁闭环/ }).click();
  await waitPreview();
  state = await counts();
  assert(state.nodes === 6 && state.edges === 6 && state.flowId === loopId, "切回门禁闭环恢复同一流程 ID 与拓扑", state.flowId);

  await page.getByRole("button", { name: "增加反馈轮次" }).click();
  await waitPreview();
  state = await counts();
  const fourId = state.flowId;
  assert((await page.locator(".ob-bridge-stepper__value").innerText()).replace(/\s+/g, "").includes("4轮"), "反馈轮次步进到 4 轮");
  assert(state.facts[2].startsWith("4") && state.facts[2].includes("4"), "事实栏反馈上限同步为 4 轮", state.facts[2]);
  assert(fourId !== loopId, "轮次变化产生不同流程 ID", fourId);
  const graphLabel = await page.locator(".ob-bridge-graph__svg").getAttribute("aria-label");
  assert(graphLabel.includes("最多 4 轮"), "SVG 无障碍描述同步反馈上限", graphLabel);
  await page.getByRole("button", { name: "减少反馈轮次" }).click();
  await waitPreview();
  assert((await flowId()) === loopId, "减回 3 轮返回原流程 ID（同源同配置复用）", await flowId());
  await page.getByRole("button", { name: "减少反馈轮次" }).click();
  await page.getByRole("button", { name: "减少反馈轮次" }).click();
  await waitPreview();
  const minDisabled = await page.getByRole("button", { name: "减少反馈轮次" }).isDisabled();
  const oneState = await counts();
  assert(minDisabled && oneState.facts[2].startsWith("1"), "反馈轮次下限为 1，减号禁用", oneState.facts[2]);
  assert(oneState.flowId !== loopId, "1 轮流程使用独立 ID", oneState.flowId);
  await page.getByRole("button", { name: "增加反馈轮次" }).click();
  await page.getByRole("button", { name: "增加反馈轮次" }).click();
  await waitPreview();
  assert((await flowId()) === loopId, "恢复到 3 轮与默认流程 ID", await flowId());

  console.log("\n[3/9] Selection limits & empty state");
  const picks = page.locator(".ob-bridge-pick");
  const totalStandards = await picks.count();
  assert(totalStandards >= 7, "规范库有足够标准验证上限", `total=${totalStandards}`);
  for (let index = 0; index < totalStandards; index += 1) {
    const pick = picks.nth(index);
    const box = pick.locator('input[type="checkbox"]');
    if (!(await box.isChecked()) && !(await box.isDisabled())) {
      await pick.click();
      await page.waitForTimeout(380);
    }
  }
  await waitPreview();
  state = await counts();
  assert(state.selected === 6 && /^6\s*\/\s*6\s*条$/.test(state.countText), "最多选入 6 条标准", JSON.stringify({ selected: state.selected, countText: state.countText }));
  const disabledLeft = await page.locator('.ob-bridge-pick input[type="checkbox"]:disabled').count();
  assert(disabledLeft === totalStandards - 6 && disabledLeft >= 1, "到达上限后其余标准被禁用", `disabled=${disabledLeft}`);
  await page.locator(".ob-bridge-pick.is-locked").first().click({ force: true });
  await page.waitForTimeout(350);
  assert((await page.locator(".ob-bridge-pick input:checked").count()) === 6, "强制点击禁用项也不能越过 6 条上限");
  if (shots) {
    await scrollTo(".ob-bridge-config", -8);
    await page.screenshot({ path: shotPath("bridge-1440-limit.png") });
  }
  await page.getByRole("button", { name: "清空", exact: true }).click();
  await page.waitForTimeout(500);
  assert(await page.locator(".ob-bridge-placeholder", { hasText: "选择至少一条标准，开始编译" }).isVisible(), "清空后展示选择占位与引导");
  assert((await page.locator(".ob-bridge-actions").count()) === 0, "未选标准时不显示导入/导出操作");
  await page.getByRole("button", { name: "使用推荐选择" }).click();
  await page.waitForSelector(".ob-bridge-result", { timeout: 15000 });
  await page.waitForTimeout(650);
  state = await counts();
  assert(state.selected === 3 && state.flowId === loopId, "使用推荐选择恢复 3 条常驻标准与原流程", state.flowId);

  console.log("\n[4/9] Portable JSON export");
  const downloadPromise = page.waitForEvent("download", { timeout: 12000 });
  await page.getByRole("button", { name: "导出 JSON", exact: true }).click();
  const download = await downloadPromise;
  const fileName = download.suggestedFilename();
  const jsonPath = shots ? shotPath("bridge-export.json") : join(tmpdir(), fileName);
  await download.saveAs(jsonPath);
  const parsed = JSON.parse(readFileSync(jsonPath, "utf8"));
  assert(fileName === `${loopId}.json`, "导出文件名使用稳定流程 ID", fileName);
  assert(parsed.id === loopId && parsed.name === loopName, "导出 flow 的 id/name 与界面一致", `${parsed.id} · ${parsed.name}`);
  assert(Array.isArray(parsed.nodes) && parsed.nodes.length === 6 && Array.isArray(parsed.edges) && parsed.edges.length === 6, "导出 flow 含 6 节点 / 6 边", JSON.stringify({ nodes: parsed.nodes?.length, edges: parsed.edges?.length }));
  assert(parsed.nodes.some((node) => node.id === "gate" && node.data?.gateType === "ifElse"), "导出 flow 含真实的 ifElse 条件门");
  assert(parsed.edges.some((edge) => edge.feedback && edge.feedback.maxIterations === 3), "导出 flow 含最多 3 轮的 feedback 边");
  assert(typeof parsed.workflowContent === "string" && parsed.workflowContent.length > 500, "导出 flow 携带可移植 WORKFLOW.md");
  const rawExport = readFileSync(jsonPath, "utf8");
  assert(!rawExport.includes("D:\\\\") && !rawExport.includes("C:\\\\Users") && !rawExport.includes("token="), "导出 JSON 不包含本机路径或 token");
  assert(!("docRoot" in parsed) && !("revision" in parsed), "导出 JSON 为可移植 flow（剥去本地 docRoot / 会话 revision）");

  console.log("\n[5/9] Real import into the current DeepSeek Flow session");
  await scrollTo(".ob-bridge-actions", -110);
  const importButton = page.locator(".ob-bridge-actions__primary");
  const labelBefore = (await importButton.innerText()).replace(/\s+/g, " ").trim();
  assert(["导入并激活 DeepSeek Flow", "更新并重新激活流程", "更新并激活流程"].includes(labelBefore), "导入按钮文案与应用状态一致", labelBefore);
  await importButton.click();
  const importOk = page.locator(".ob-bridge-importnote.is-success");
  const importErr = page.locator(".ob-bridge-callout--compact.is-error");
  await Promise.race([
    importOk.waitFor({ state: "visible", timeout: 20000 }).catch(() => {}),
    importErr.waitFor({ state: "visible", timeout: 20000 }).catch(() => {}),
  ]);
  await page.waitForTimeout(800);
  const errText = await importErr.count() ? (await importErr.innerText()).replace(/\s+/g, " ").trim() : "";
  assert((await importOk.count()) === 1 && !errText, "真实 dflow/put + dflow/activate 成功，显示导入并激活回执", errText);
  assert((await importOk.innerText()).includes("已导入并激活到当前会话"), "回执包含「已导入并激活到当前会话」");
  state = await counts();
  assert(state.dsfState.includes("已在当前会话激活"), "DSF 状态刷新为当前会话已激活", state.dsfState);
  assert(state.importLabel === "更新并重新激活流程", "已激活后主按钮变为原地更新文案", state.importLabel);
  await page.waitForTimeout(400);
  if (shots) {
    await scrollTo(".ob-bridge-actions", -220);
    await page.screenshot({ path: shotPath("bridge-1440-imported.png") });
  }
  // Re-importing must update the same flow in place rather than creating a copy.
  await importButton.click();
  await page.waitForTimeout(1200);
  const successAfterSecond = await page.locator(".ob-bridge-importnote.is-success").count();
  assert(successAfterSecond === 1, "再次导入同一配置仍成功（乐观修订号更新）");

  console.log("\n[6/9] Real DSF evaluator on the imported session flow");
  await page.waitForTimeout(500);
  const imported = readImportedFlow(loopId);
  assert(Boolean(imported), "已激活流程已写入真实 DSF 会话存储", imported?.sessionId);
  if (imported) {
    assert(imported.activeFlowId === loopId, "DSF 会话 activeFlowId 指向导入流程", String(imported.activeFlowId));
    assert(Array.isArray(imported.flow.nodes) && imported.flow.nodes.length === 6 && imported.flow.edges.length === 6, "DSF 存储中的流程为 6 节点 / 6 边", `${imported.flow.nodes?.length}/${imported.flow.edges?.length}`);
    const truthy = evaluateFlowLogic(imported.flow, { verify: true });
    const falsy = evaluateFlowLogic(imported.flow, { verify: false });
    assert(truthy.conditions?.gate?.result === true && JSON.stringify(truthy.activeTargets) === '["output"]', "flow_evaluate 同一求值器：verify=true → output", JSON.stringify(truthy.activeTargets));
    assert(falsy.conditions?.gate?.result === false && JSON.stringify(falsy.activeTargets) === '["fix"]', "flow_evaluate 同一求值器：verify=false → fix（进入修正回环）", JSON.stringify(falsy.activeTargets));
    if (shots) {
      writeFileSync(shotPath("dsf-evaluate.json"), JSON.stringify({
        flowId: loopId,
        sessionId: imported.sessionId,
        evaluator: "deepseek-flow/lib/logic-semantics.js evaluateFlowLogic (the engine called by flow_evaluate)",
        cases: [
          { values: { verify: true }, activeTargets: truthy.activeTargets, conditions: truthy.conditions },
          { values: { verify: false }, activeTargets: falsy.activeTargets, conditions: falsy.conditions },
        ],
      }, null, 2));
    }
  }

  console.log("\n[7/9] DeepSeek Flow Studio reflects the imported workflow");
  await page.getByRole("tab", { name: "DeepSeek Flow", exact: true }).click();
  await page.waitForTimeout(3200);
  const studioText = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  assert(studioText.includes("DSF-同频门禁"), "DSF Studio 顶部/画布出现编译出的 DSF-同频门禁 流程", studioText.slice(0, 180));
  assert(studioText.includes("修正未通过项") || studioText.includes("独立复核"), "DSF Studio 画布/文档含门禁闭环步骤");
  if (shots) {
    await page.screenshot({ path: shotPath("bridge-1440-dsf-studio.png") });
  }

  console.log("\n[8/9] DSF unavailable guard (intercepted dflow/allFlows RPC)");
  await page.getByRole("tab", { name: /同频 Onboard/ }).click();
  await page.waitForSelector(".ob-bridge", { timeout: 15000 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(700);
  await page.route("**/api/dflow/allFlows", async (route) => {
    const request = JSON.parse(route.request().postData() || "{}");
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ type: "server-response", rpcId: request.rpcId, result: { ok: false, error: { code: "e2e-dsf-unavailable", message: "e2e probe: DSF unavailable" } } }),
    });
  });
  const refreshDsf = page.getByRole("button", { name: "刷新 DeepSeek Flow 状态" });
  await refreshDsf.click();
  await page.waitForFunction(() => (document.querySelector(".ob-bridge-dsfstate")?.textContent || "").includes("不可用"), null, { timeout: 10000 });
  await page.waitForTimeout(350);
  const down = await page.evaluate(() => {
    const buttonText = (selector) => (document.querySelector(selector)?.textContent || "").replace(/\s+/g, " ").trim();
    const disabled = (selector) => Boolean(document.querySelector(selector)?.disabled);
    return {
      dsfState: buttonText(".ob-bridge-dsfstate"),
      primaryDisabled: disabled(".ob-bridge-actions__primary"),
      primaryLabel: buttonText(".ob-bridge-actions__primary"),
      hint: buttonText(".ob-bridge-actionhint"),
      warn: buttonText(".ob-bridge-note.is-warn"),
      exportDisabled: disabled('.ob-bridge-actions button:nth-of-type(2)'),
      actionLabels: [...document.querySelectorAll(".ob-bridge-actions button")].map((button) => ({ label: button.textContent.replace(/\s+/g, " ").trim(), disabled: button.disabled })),
    };
  });
  assert(down.dsfState.includes("DeepSeek Flow 不可用"), "DSF 不可用时状态区明确显示不可用", down.dsfState);
  assert(down.primaryDisabled === true, "DSF 不可用时导入按钮被禁用", JSON.stringify(down));
  assert(down.hint.includes("导入已禁用"), "禁用态提示解释原因并指向导出 JSON", down.hint);
  assert(down.warn.includes("仍可复制或导出 JSON"), "不可用说明仍保留导出/复制路径", down.warn);
  assert(down.actionLabels.some((item) => item.label === "导出 JSON" && item.disabled === false) && down.actionLabels.some((item) => item.label === "复制 JSON" && item.disabled === false), "DSF 不可用时导出与复制 JSON 仍可用", JSON.stringify(down.actionLabels));
  if (shots) {
    await scrollTo(".ob-bridge-actions", -150);
    await page.screenshot({ path: shotPath("bridge-1440-dsf-unavailable.png") });
  }
  await page.unroute("**/api/dflow/allFlows");
  await refreshDsf.click();
  await page.waitForFunction(() => {
    const text = document.querySelector(".ob-bridge-dsfstate")?.textContent || "";
    return !text.includes("不可用") && !text.includes("检查");
  }, null, { timeout: 10000 });
  await page.waitForTimeout(450);
  state = await counts();
  assert(state.dsfState.includes("已在当前会话激活") || state.dsfState.includes("尚未导入当前会话"), "取消拦截并刷新后 DSF 状态恢复", state.dsfState);
  assert(down.primaryLabel !== "" && (await page.locator(".ob-bridge-actions__primary").isEnabled()), "DSF 恢复后导入按钮重新可用");

  console.log("\n[9/9] Narrow layout");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(900);
  if (await page.locator(".ob-sidebar.is-open").count()) {
    await page.locator(".ob-sidebar__mobilehead .ob-iconbtn").click();
    await page.waitForTimeout(350);
  }
  await scrollTo(".ob-bridge-steps", -10);
  const narrow = await page.evaluate(() => {
    const main = document.querySelector(".ob-main__scroll");
    const steps = document.querySelector(".ob-bridge-steps");
    const graph = document.querySelector(".ob-bridge-graph__svg");
    const visible = (node) => Boolean(node && node.getClientRects().length && getComputedStyle(node).display !== "none");
    return {
      width: main.clientWidth,
      scrollWidth: main.scrollWidth,
      bodyWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      steps: visible(steps),
      graph: visible(graph),
      stepCount: document.querySelectorAll(".ob-bridge-step").length,
    };
  });
  assert(narrow.scrollWidth <= narrow.width && narrow.bodyScrollWidth <= narrow.bodyWidth, "390 宽流程桥无横向溢出", JSON.stringify(narrow));
  assert(narrow.steps && !narrow.graph && narrow.stepCount === 6, "390 宽隐藏 SVG 图并以 6 步纵向步骤呈现", JSON.stringify(narrow));
  if (shots) {
    await page.screenshot({ path: shotPath("bridge-390-steps.png") });
  }

  assert(consoleErrors.length === 0, "全程 0 console error / pageerror", JSON.stringify(consoleErrors.slice(0, 5)));
} catch (error) {
  console.error(`  ✗ 未捕获错误：${error?.stack || error}`);
  failures.push(String(error?.message || error));
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`\nFAIL — ${checks - failures.length}/${checks} 项检查通过`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`\nPASS — ${checks}/${checks} 项检查通过${shots ? `，截图目录：${shots}` : ""}`);
