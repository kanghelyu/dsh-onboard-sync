import test from "node:test";
import assert from "node:assert/strict";
import {
  BRIDGE_LIMITS,
  BRIDGE_MODES,
  BridgeError,
  bridgeFlowId,
  bridgeRuleLines,
  buildBridgeFlow,
  defaultBridgeSelection,
  isBridgeFlowId,
  previewBridgeFlow
} from "../src/host/flow-bridge.js";

const repository = { owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "main" };
const revision = "c26e832abcdef";

function standard(overrides = {}) {
  return {
    id: "release-checklist",
    title: "发布前检查",
    rule: "发布前必须核对版本号、变更记录与回滚方式，缺一项不得发布。",
    prompt: "Check version, changelog, and rollback before release.",
    summary: "这是不会进入流程提示词的完整摘要，避免把长文塞进上下文。",
    priority: "core",
    activation: "always",
    effectiveActivation: "always",
    enabled: true,
    checks: ["核对版本号", "核对变更记录", "确认回滚步骤"],
    body: "这是一段很长的规范正文，不应该出现在流程提示词中。".repeat(20),
    tags: ["release"],
    ...overrides
  };
}

const STANDARDS = [
  standard(),
  standard({
    id: "api-compat",
    title: "接口兼容性",
    rule: "修改对外接口时必须保持向后兼容，或提供明确的迁移说明。",
    prompt: "Keep public APIs backward compatible or document migration.",
    priority: "recommended",
    effectiveActivation: "matching",
    enabled: true,
    checks: ["列出受影响的调用方", "给出迁移说明"],
    body: "接口正文".repeat(50)
  }),
  standard({
    id: "test-first",
    title: "先写失败的测试",
    rule: "修复缺陷前先写一个能稳定复现问题的失败测试。",
    prompt: "Write a failing regression test before fixing a bug.",
    priority: "optional",
    effectiveActivation: "manual",
    enabled: true,
    checks: [],
    body: ""
  }),
  standard({
    id: "disabled-rule",
    title: "已停用规则",
    rule: "本机停用的标准仍可手动编入流程，但会给出提醒。",
    prompt: "Include disabled standards manually and show a warning.",
    priority: "optional",
    effectiveActivation: "always",
    enabled: false,
    checks: []
  })
];

function loopRequest(overrides = {}) {
  return { standardIds: ["release-checklist", "api-compat"], mode: "loop", maxIterations: 3, ...overrides };
}

test("defaultBridgeSelection picks resident standards first and falls back safely", () => {
  assert.deepEqual(defaultBridgeSelection(STANDARDS), ["release-checklist"]);
  const noResident = STANDARDS.map((s) => ({ ...s, enabled: true, effectiveActivation: "manual" }));
  assert.deepEqual(defaultBridgeSelection(noResident), ["release-checklist", "api-compat", "test-first"]);
  assert.deepEqual(defaultBridgeSelection([]), []);
});

test("bridgeFlowId is deterministic, order-insensitive and changes with mode/depth/repo", () => {
  const base = { repository, standardIds: ["a-rule", "b-rule"], mode: "loop", maxIterations: 3 };
  const id = bridgeFlowId(base);
  assert.match(id, /^onboard-[a-f0-9]{8}$/);
  assert.ok(isBridgeFlowId(id));
  assert.equal(bridgeFlowId({ ...base, standardIds: ["b-rule", "a-rule"] }), id);
  assert.equal(bridgeFlowId({ ...base, repository: { owner: "KangHeLyu", repo: "DSH-ONBOARD-SYNC-STANDARDS" } }), id);
  assert.notEqual(bridgeFlowId({ ...base, mode: "linear" }), id);
  assert.notEqual(bridgeFlowId({ ...base, maxIterations: 4 }), id);
  assert.notEqual(bridgeFlowId({ ...base, standardIds: ["a-rule"] }), id);
  assert.notEqual(bridgeFlowId({ ...base, repository: { owner: "other", repo: "repo" } }), id);
  // Revision/content is not part of identity: re-import updates the same DSF flow.
  assert.equal(bridgeFlowId({ ...base, revision: "different" }), id);
  assert.equal(bridgeFlowId({ ...base, mode: "linear", maxIterations: 99 }), bridgeFlowId({ ...base, mode: "linear", maxIterations: 1 }));
  assert.equal(isBridgeFlowId("__proto__"), false);
});

test("loop mode produces a DSF-shaped flow with a real feedback loop", () => {
  const { flow, summary, warnings } = buildBridgeFlow({ standards: STANDARDS, repository, revision, request: loopRequest() });
  assert.equal(flow.id, summary.flowId);
  assert.equal(flow.name, "Onboard Gate · release-checklist +1");
  assert.equal(flow.language, "zh-CN");
  assert.equal(flow.workflowDoc, "WORKFLOW.md");
  assert.equal(flow.version, 1);
  assert.equal(flow.inputs.length, 1);
  assert.equal(flow.outputs.length, 1);
  assert.ok(flow.nodes.some((node) => node.id === flow.inputs[0] && node.kind === "input"));
  assert.ok(flow.nodes.some((node) => node.id === flow.outputs[0] && node.kind === "output"));
  assert.deepEqual(flow.nodes.map((node) => node.id), ["input", "execute", "verify", "gate", "fix", "output"]);
  assert.equal(summary.nodeCount, 6);
  assert.equal(summary.edgeCount, 6);
  assert.equal(summary.feedbackCount, 1);
  assert.equal(summary.maxIterations, 3);
  assert.deepEqual(warnings, []);
  for (const node of flow.nodes) {
    assert.ok(Number.isFinite(node.position.x) && Number.isFinite(node.position.y), `${node.id} needs a position`);
    assert.ok(node.data.label && node.data.label.length > 0);
  }
  const byId = Object.fromEntries(flow.nodes.map((node) => [node.id, node]));
  assert.equal(byId.gate.kind, "condition");
  assert.equal(byId.gate.data.gateType, "ifElse");
  assert.equal(byId.gate.data.predicate, "truthy");
  assert.equal(typeof byId.execute.data.prompt, "string");
  assert.equal(typeof byId.verify.data.prompt, "string");
  assert.equal(typeof byId.fix.data.prompt, "string");
  assert.equal(typeof byId.input.data.instructions, "string");
  assert.equal(typeof byId.output.data.instructions, "string");

  const gateOut = flow.edges.filter((edge) => edge.source === "gate");
  assert.equal(gateOut.length, 2);
  assert.deepEqual(gateOut.find((edge) => edge.sourceHandle === "true").target, "output");
  assert.deepEqual(gateOut.find((edge) => edge.sourceHandle === "false").target, "fix");
  for (const edge of flow.edges) {
    assert.ok(flow.nodes.some((node) => node.id === edge.source), `edge ${edge.id} source exists`);
    assert.ok(flow.nodes.some((node) => node.id === edge.target), `edge ${edge.id} target exists`);
    assert.notEqual(edge.source, edge.target);
  }
  const feedback = flow.edges.find((edge) => edge.feedback);
  assert.equal(feedback.source, "fix");
  assert.equal(feedback.target, "verify");
  assert.equal(feedback.feedback.maxIterations, 3);
  assert.ok(feedback.feedback.exitCondition.length > 0);
  const ids = [...flow.nodes.map((n) => n.id), ...flow.edges.map((e) => e.id)];
  assert.equal(new Set(ids).size, ids.length);
});

test("loop prompts are compact, grounded in selected rules and point to onboard_get", () => {
  const { flow, summary } = buildBridgeFlow({ standards: STANDARDS, repository, revision, request: loopRequest() });
  const byId = Object.fromEntries(flow.nodes.map((node) => [node.id, node]));
  const exec = byId.execute.data.prompt;
  const verify = byId.verify.data.prompt;
  const fix = byId.fix.data.prompt;
  for (const prompt of [exec, verify, fix]) {
    assert.match(prompt, /Check version, changelog, and rollback before release\./);
    assert.match(prompt, /Keep public APIs backward compatible or document migration\./);
    assert.match(prompt, /\[core · release-checklist\]/);
    assert.match(prompt, /\[rec · api-compat\]/);
    assert.match(prompt, /onboard_get/);
    assert.ok(!prompt.includes("这是一段很长的规范正文"), "full body must never be pasted into prompts");
    assert.ok(!prompt.includes("这是不会进入流程提示词的完整摘要"));
    assert.ok(!prompt.includes("Write a failing regression test"), "unselected standard prompt must not leak in");
    assert.ok(!/[\u4e00-\u9fff]/.test(prompt), "agent-facing prompt text must be English");
    // Core rules lead recommended rules even if selected in the other order.
    assert.ok(prompt.indexOf("Check version, changelog") < prompt.indexOf("Keep public APIs backward compatible"));
  }
  assert.match(verify, /verify-report\.md/);
  assert.match(verify, /You are the independent reviewer/);
  assert.match(verify, /only the boolean true or false/);
  assert.match(verify, /do not redo the task/);
  assert.match(verify, /flow_evaluate/);
  assert.match(verify, /values=\{"verify": <true\|false>\}/);
  assert.ok(!exec.includes("核对版本号"), "long checks stay on demand via onboard_get");
  assert.match(exec, /Verify each standard; cite concrete evidence/);
  assert.match(exec, /Never claim an unchecked item passed; state unverified risks\./);
  assert.match(exec, /Pass the result and evidence to review; never declare the gate passed\./);
  assert.match(fix, /verify-report\.md/);
  assert.match(fix, /fix only the listed failures and missing evidence/);
  assert.match(fix, /Do not edit verify-report\.md to hide failures/);
  assert.match(fix, /report remaining failures truthfully/);
  assert.ok(exec.length < 4200 && verify.length < 4200 && fix.length < 4200);
  assert.equal(summary.promptChars, exec.length + verify.length + fix.length);
  assert.ok(summary.promptChars < BRIDGE_LIMITS.promptChars, "prompt budget must hold");
  assert.ok(summary.ruleChars <= BRIDGE_LIMITS.ruleBlockChars);
  assert.ok(summary.workflowChars > summary.ruleChars);
});

test("workflow document explains nodes, gate, feedback exit and provenance", () => {
  const { flow } = buildBridgeFlow({ standards: STANDARDS, repository, revision, request: loopRequest() });
  const doc = flow.workflowContent;
  assert.ok(doc.startsWith(`# ${flow.name}\n`));
  assert.match(doc, /mode: gate loop/);
  assert.match(doc, /allows at most 3 rounds/);
  assert.match(doc, /c26e832abcdef/);
  assert.match(doc, /kanghelyu\/dsh-onboard-sync-standards/);
  assert.match(doc, /flow_evaluate/);
  assert.match(doc, /\{"verify": <boolean>\}/);
  assert.match(doc, /verify-report\.md/);
  assert.match(doc, /evaluates the gate only; run the active fix or verify node/);
  assert.match(doc, /Agent prompt \| Priority/);
  assert.match(doc, /\| 1 \| release-checklist \| Check version, changelog, and rollback before release\. \| core \|/);
  assert.match(doc, /\| 1 \| release-checklist \|/);
  assert.match(doc, /\| 2 \| api-compat \|/);
});

test("linear mode has no verifier, gate or feedback edge", () => {
  const { flow, summary, warnings } = buildBridgeFlow({
    standards: STANDARDS,
    repository,
    revision,
    request: { standardIds: ["release-checklist"], mode: "linear", maxIterations: 5 }
  });
  assert.equal(flow.name, "Onboard Run · release-checklist");
  assert.equal(summary.mode, "linear");
  assert.equal(summary.maxIterations, 0);
  assert.equal(summary.feedbackCount, 0);
  assert.deepEqual(flow.nodes.map((node) => node.id), ["input", "execute", "output"]);
  assert.ok(flow.edges.every((edge) => !edge.feedback && !edge.sourceHandle));
  assert.equal(summary.nodeCount, 3);
  assert.equal(summary.edgeCount, 2);
  assert.ok(flow.nodes.every((node) => node.kind !== "condition"));
  const exec = flow.nodes.find((node) => node.id === "execute").data.prompt;
  assert.match(exec, /Verify each standard; cite concrete evidence/);
  assert.match(exec, /Deliver the result with evidence for every standard\./);
  assert.ok(!/[\u4e00-\u9fff]/.test(exec));
  assert.deepEqual(warnings, []);
  assert.match(flow.workflowContent, /mode: linear run/);
  assert.match(flow.workflowContent, /This mode has no gate or feedback loop/);
  const linearId = bridgeFlowId({ repository, standardIds: ["release-checklist"], mode: "linear", maxIterations: 5 });
  assert.equal(flow.id, linearId);
});

test("rule lines carry only the concise English prompt; long checks stay on demand", () => {
  const many = standard({
    checks: Array.from({ length: 7 }, (_, index) => `检查点 ${index + 1}：${"细节".repeat(60)}`)
  });
  const lines = bridgeRuleLines([many]);
  assert.equal(lines.length, 1);
  assert.equal(lines[0], "- [core · release-checklist] Check version, changelog, and rollback before release.");
  assert.ok(lines[0].length < 200, "one rule line stays tiny no matter how long its checks are");
  assert.ok(!lines[0].includes("检查点"));
});

test("preview returns structured Chinese errors instead of throwing", () => {
  const cases = [
    [{ standardIds: [], mode: "loop" }, "bridge-no-standards", /至少选择一条/],
    [{ standardIds: ["release-checklist"], mode: "weird" }, "bridge-invalid-mode", /未知的流程模式/],
    [{ standardIds: ["release-checklist"], mode: "loop", maxIterations: 0 }, "bridge-invalid-iterations", /1–5/],
    [{ standardIds: ["release-checklist"], mode: "loop", maxIterations: 9 }, "bridge-invalid-iterations", /1–5/],
    [{ standardIds: ["release-checklist"], mode: "loop", maxIterations: 1.5 }, "bridge-invalid-iterations", /整数/],
    [{ standardIds: ["missing-rule"], mode: "loop" }, "bridge-unknown-standard", /missing-rule/],
    [{ standardIds: Array.from({ length: 7 }, (_, i) => `rule-${i}`), mode: "loop" }, "bridge-too-many", /最多/]
  ];
  for (const [request, code, pattern] of cases) {
    const result = previewBridgeFlow({ standards: STANDARDS, repository, revision, request });
    assert.equal(result.ok, false, `${code} should fail`);
    assert.equal(result.error.code, code);
    assert.match(result.error.message, pattern);
    assert.equal(result.flow, undefined);
  }
  assert.throws(() => buildBridgeFlow({ standards: STANDARDS, repository, request: { standardIds: [], mode: "loop" } }), BridgeError);
});

test("overlong or missing English prompts are rejected with actionable details", () => {
  const huge = Array.from({ length: 6 }, (_, index) => standard({
    id: `huge-${index}`,
    title: `超长规范 ${index + 1}`,
    priority: "core",
    rule: "很长的规范要求，必须逐条核对并留下证据。".repeat(14),
    prompt: "This is an overlong prompt that should never enter an agent context. ".repeat(4)
  }));
  const result = previewBridgeFlow({
    standards: huge,
    repository,
    request: { standardIds: huge.map((s) => s.id), mode: "loop" }
  });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, "bridge-prompt-missing");
  assert.equal(result.error.details.ids.length, 6);
  assert.match(result.error.message, /英文 prompt/);
  const missing = previewBridgeFlow({
    standards: [standard({ prompt: "", rule: "只有中文正文的旧标准。" })],
    repository,
    request: { standardIds: ["release-checklist"], mode: "loop" }
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.error.code, "bridge-prompt-missing");
});

test("disabled standards warn but remain selectable; duplicate ids are deduplicated", () => {
  const { flow, summary, warnings } = buildBridgeFlow({
    standards: STANDARDS,
    repository,
    revision,
    request: { standardIds: ["disabled-rule", "disabled-rule"], mode: "loop", maxIterations: 2 }
  });
  assert.equal(summary.standardCount, 1);
  assert.equal(summary.mode, "loop");
  assert.match(warnings.join(" "), /已停用/);
  assert.match(warnings.join(" "), /disabled-rule/);
  assert.equal(flow.nodes.find((node) => node.id === "fix").data.prompt.includes("Include disabled standards manually and show a warning."), true);
});

test("preview succeeds with parseable JSON, stable order and revision-only content changes", () => {
  const first = previewBridgeFlow({ standards: STANDARDS, repository, revision, request: loopRequest() });
  assert.equal(first.ok, true);
  const parsed = JSON.parse(first.flowJson);
  assert.deepEqual(parsed, first.flow);
  assert.match(first.summary.flowId, /^onboard-[a-f0-9]{8}$/);
  assert.equal(first.summary.source, `kanghelyu/dsh-onboard-sync-standards@${revision}`);
  const second = previewBridgeFlow({ standards: STANDARDS, repository, revision: "next-revision", request: loopRequest({ standardIds: ["api-compat", "release-checklist"] }) });
  assert.equal(second.ok, true);
  assert.equal(second.flow.id, first.flow.id, "selection order and revision must not fork the flow id");
  assert.notEqual(second.flow.workflowContent, first.flow.workflowContent);
  assert.match(second.flow.workflowContent, /next-revision/);
  assert.equal(second.summary.standardIds[0], "release-checklist", "priority order is independent of click order");
});

test("defaults: maxIterations defaults to 3 for loop and does not leak loop wording into linear", () => {
  const loop = buildBridgeFlow({ standards: STANDARDS, repository, request: { standardIds: ["release-checklist"], mode: "loop" } });
  assert.equal(loop.summary.maxIterations, 3);
  assert.equal(loop.flow.edges.find((edge) => edge.feedback).feedback.maxIterations, 3);
  const linear = buildBridgeFlow({ standards: STANDARDS, repository, request: { standardIds: ["release-checklist"], mode: "linear" } });
  assert.equal(linear.flow.nodes.some((node) => node.data.prompt && node.data.prompt.includes("门禁")), false);
  assert.equal(BRIDGE_MODES.linear.label, "直通执行");
  assert.deepEqual(Object.keys(BRIDGE_MODES), ["loop", "linear"]);
});

test("case-variant duplicate standard ids collapse to one canonical standard", () => {
  const result = previewBridgeFlow({
    standards: [standard({ id: "ui-craft-bar", title: "界面工艺", rule: "对齐、留白与对比度必须经得起真实浏览器检查。", prompt: "Apply craft bar: align spacing before claiming polish." })],
    repository,
    revision,
    request: { standardIds: ["ui-craft-bar", "UI-CRAFT-BAR", " Ui-Craft-Bar "], mode: "loop" }
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.summary.standardIds, ["ui-craft-bar"]);
  const execute = result.flow.nodes.find((node) => node.id === "execute");
  assert.equal(execute.data.prompt.split("Apply craft bar: align spacing before claiming polish.").length - 1, 1);
  assert.ok(!execute.data.prompt.includes("界面工艺"));
});

test("pipes and backslashes in agent prompts cannot break the WORKFLOW.md standards table", () => {
  const tricky = [
    standard({ id: "evil-one", title: "A | B", rule: "不要破坏 | 表格，也不要吞掉反斜杠 \\。", prompt: "Keep A | B tables safe; escape \\ pipes." }),
    standard({ id: "second", title: "Second", priority: "optional", effectiveActivation: "manual" })
  ];
  for (const mode of ["loop", "linear"]) {
    const { flow } = buildBridgeFlow({
      standards: tricky,
      repository,
      request: { standardIds: ["evil-one", "second"], mode }
    });
    const row = flow.workflowContent.split("\n").find((line) => line.startsWith("|") && line.includes("evil-one"));
    assert.ok(row, `${mode}: standards table row should exist`);
    assert.match(row, /Keep A \\\| B tables safe; escape \\\\ pipes\./);
    const cells = row.split(/(?<!\\)\|/);
    assert.equal(cells.length, 6, `${mode}: four table cells stay four columns`);
    assert.equal(cells[3].trim(), "Keep A \\| B tables safe; escape \\\\ pipes.");
  }
});

test("same-priority click order never changes the flow name, id or prompt order", () => {
  const a = standard({ id: "zeta-rule", title: "Zeta 规则", priority: "recommended", effectiveActivation: "matching", enabled: true });
  const b = standard({ id: "alpha-rule", title: "Alpha 规则", priority: "recommended", effectiveActivation: "matching", enabled: true });
  const first = buildBridgeFlow({ standards: [a, b], repository, revision, request: { standardIds: ["zeta-rule", "alpha-rule"], mode: "loop" } });
  const second = buildBridgeFlow({ standards: [a, b], repository, revision, request: { standardIds: ["alpha-rule", "zeta-rule"], mode: "loop" } });
  assert.equal(first.flow.id, second.flow.id);
  assert.equal(first.flow.name, second.flow.name);
  assert.deepEqual(first.summary.standardIds, ["alpha-rule", "zeta-rule"]);
  assert.equal(
    first.flow.nodes.find((node) => node.id === "execute").data.prompt,
    second.flow.nodes.find((node) => node.id === "execute").data.prompt
  );
});
