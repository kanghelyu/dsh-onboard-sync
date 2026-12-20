// 同频 Onboard Sync — Flow Bridge (v6).
//
// Compiles selected team standards into a real DeepSeek Flow workflow:
//   loop   input → execute → verify → gate(ifElse) → true → output
//                                             └ false → fix → feedback → verify
//   linear input → execute → output
//
// The output is data only. It never touches the network, the filesystem or the
// user's DeepSeek Flow store; importing is an explicit action in the client
// through DeepSeek Flow's own `dflow/put` + `dflow/activate` RPCs.
//
// Design constraints:
//  - prompts stay compact: the short rule + up to four checks per standard are
//    included, never the full Markdown body; agents call onboard_get by id for
//    the full text. No hand-written mega-prompt templates are generated.
//  - the flow is deterministic for a given repository + standards + mode +
//    iterations, so re-importing after a standards sync updates the same flow
//    instead of creating duplicates.
import { createHash } from "node:crypto";
import { BRIDGE_LIMITS, BRIDGE_MODES } from "../shared/bridge-contract.js";

export { BRIDGE_LIMITS, BRIDGE_MODES };

const PRIORITY_RANK = { core: 0, recommended: 1, optional: 2 };
const PRIORITY_LABEL = { core: "核心", recommended: "推荐", optional: "可选" };
const FLOW_ID_PATTERN = /^onboard-[a-z0-9][a-z0-9-]{0,40}$/;

export class BridgeError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = "BridgeError";
    this.code = code;
    this.details = details;
  }
}

function clip(value, max) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function tableCell(value, max) {
  return clip(value, max).replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
}

function cleanList(value, maxItems = 32) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of value) {
    const item = String(raw ?? "").replace(/\s+/g, " ").trim();
    if (!item || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
    if (out.length >= maxItems) break;
  }
  return out;
}

function byPriorityThenOrder(standards) {
  return standards
    .map((standard, index) => ({ standard, index }))
    .sort((a, b) => {
      const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
      return priority !== 0 ? priority : a.index - b.index;
    })
    .map((entry) => entry.standard);
}

function byPriorityThenId(standards) {
  return standards
    .map((standard, index) => ({ standard, index }))
    .sort((a, b) => {
      const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
      if (priority !== 0) return priority;
      // Same-priority rules are ordered by id, not by click sequence: changing
      // the selection order must not rename the flow or reshuffle its prompts.
      const aId = String(a.standard.id ?? "").toLowerCase();
      const bId = String(b.standard.id ?? "").toLowerCase();
      return aId < bId ? -1 : aId > bId ? 1 : a.index - b.index;
    })
    .map((entry) => entry.standard);
}

/**
 * Canonical, order-insensitive identity for a bridge flow. Re-importing the
 * same repository / selection / mode / loop depth overwrites the same DSF flow.
 */
export function bridgeFlowId({ repository, standardIds, mode, maxIterations } = {}) {
  const owner = String(repository?.owner ?? "").trim().toLowerCase();
  const repo = String(repository?.repo ?? "").trim().toLowerCase();
  const ids = [...new Set((Array.isArray(standardIds) ? standardIds : []).map((id) => String(id).trim().toLowerCase()).filter(Boolean))].sort();
  const normalizedMode = mode === "linear" ? "linear" : "loop";
  const rounds = normalizedMode === "loop" ? String(maxIterations ?? BRIDGE_LIMITS.defaultIterations) : "0";
  const digest = createHash("sha1").update([owner, repo, normalizedMode, rounds, ...ids].join("|")).digest("hex");
  return `onboard-${digest.slice(0, 8)}`;
}

export function isBridgeFlowId(value) {
  return typeof value === "string" && FLOW_ID_PATTERN.test(value);
}

/** Stable note for people reading the exported JSON or a DSF step document. */
export function bridgeSourceLine({ repository, revision } = {}) {
  const source = repository?.owner && repository?.repo ? `${repository.owner}/${repository.repo}` : "team standards";
  const ref = clip(revision || repository?.ref || "local", 24);
  return `${source}@${ref}`;
}

function normalizeRequest(request = {}) {
  const modeRaw = String(request.mode ?? "loop").trim();
  if (!BRIDGE_MODES[modeRaw]) throw new BridgeError("bridge-invalid-mode", "未知的流程模式，请选择门禁闭环或直通执行。");
  const mode = modeRaw;
  const rawIterations = request.maxIterations === undefined || request.maxIterations === null || request.maxIterations === ""
    ? BRIDGE_LIMITS.defaultIterations
    : Number(request.maxIterations);
  if (!Number.isInteger(rawIterations) || rawIterations < BRIDGE_LIMITS.minIterations || rawIterations > BRIDGE_LIMITS.maxIterations) {
    throw new BridgeError("bridge-invalid-iterations", `反馈轮次必须是 ${BRIDGE_LIMITS.minIterations}–${BRIDGE_LIMITS.maxIterations} 的整数。`);
  }
  const maxIterations = mode === "loop" ? rawIterations : 0;
  if (!Array.isArray(request.standardIds)) throw new BridgeError("bridge-no-standards", "请至少选择一条团队标准。");
  const requestedIds = Array.isArray(request.standardIds)
    ? request.standardIds.map((id) => String(id ?? "").toLowerCase())
    : [];
  const requested = cleanList(requestedIds, 64);
  if (!requested.length) throw new BridgeError("bridge-no-standards", "请至少选择一条团队标准。");
  if (requested.length > BRIDGE_LIMITS.maxStandards) {
    throw new BridgeError("bridge-too-many", `一次最多把 ${BRIDGE_LIMITS.maxStandards} 条标准编译成流程；请减少选择，保持每一步的上下文精简。`);
  }
  return { mode, maxIterations, standardIds: requested };
}

function selectStandards(all, requested) {
  const byId = new Map((Array.isArray(all) ? all : []).map((standard) => [String(standard?.id ?? "").toLowerCase(), standard]));
  const missing = requested.filter((id) => !byId.has(id));
  if (missing.length) {
    throw new BridgeError("bridge-unknown-standard", `找不到所选规范：${missing.join("、")}。规范库可能已刷新，请重新选择。`, { missing });
  }
  // Identity sorts ids separately; prompt order is priority-first then id so
  // core rules lead and same-priority rules never depend on click order.
  const selected = requested.map((id) => byId.get(id)).filter(Boolean);
  const ordered = byPriorityThenId(selected);
  return { canonicalIds: selected.map((standard) => standard.id), ordered };
}

/** Rule + compact check summary for prompts. Bodies and long checklists stay out. */
export function bridgeRuleLines(standards) {
  return (Array.isArray(standards) ? standards : []).map((standard) => {
    const checks = cleanList(standard.checks, 64);
    const shown = checks.slice(0, BRIDGE_LIMITS.checksPerStandard).map((check) => clip(check, BRIDGE_LIMITS.checkChars));
    const more = checks.length > shown.length ? `；另有 ${checks.length - shown.length} 项检查点，见 onboard_get` : "";
    const checkText = shown.length ? `；检查点：${shown.join("；")}${more}` : "";
    const priority = PRIORITY_LABEL[standard.priority] ?? "标准";
    return `- [${priority} · ${standard.id}] ${clip(standard.title, 80)}：${clip(standard.rule, 240)}${checkText}`;
  });
}

function executionPrompt({ standards, ruleBlock, mode }) {
  const count = standards.length;
  const tail = mode === "loop"
    ? "5. 完成后把产物、改动摘要与自查证据交给复核节点；不要自行宣布门禁通过。"
    : "5. 完成后交付结果，并给出每条标准对应的自查证据。";
  return [
    "# 执行任务",
    "",
    "按用户输入完成任务，并遵守下列团队标准（共 " + count + " 条，由同频 Onboard Sync 从团队规范仓库编译）。",
    "",
    "## 必须遵守的标准",
    ruleBlock,
    "",
    "## 执行要求",
    "1. 先确认目标、范围与验收条件；信息不足时先澄清，不要臆造约束。",
    "2. 按上述标准执行；需要某条规范的完整正文、示例或更多检查点时，调用 onboard_get（传入方括号中的 id）。",
    "3. 交付前逐条自查；在结果中列出每条标准对应的证据（文件、命令或核验结果）。",
    "4. 未执行的检查不要声称完成；无法验证的风险要明确写出。",
    tail
  ].join("\n");
}

function verificationPrompt({ ruleBlock }) {
  return [
    "# 独立复核",
    "",
    "你是独立复核者。只依据下列团队标准，检查上游交付物（execute）与证据；不重写整个任务，不替执行者补做未完成的工作。",
    "",
    "## 复核标准",
    ruleBlock,
    "",
    "## 复核规则",
    "1. 逐条对照规则与检查点；需要完整正文时调用 onboard_get（传入方括号中的 id）。",
    "2. 任一条不满足、缺少证据或无法验证，判为不通过；整体看起来不错不能替代逐条证据。",
    "3. 把逐条结论、失败项与需要的修正写入工作区的 verify-report.md（通过也写明已核验的证据）。",
    "4. 最终答复只输出一行 JSON 布尔值：true（全部通过）或 false（存在不通过项）。不要代码块、不要解释。",
    "5. 复核结果由 flow_evaluate 以 values={\"verify\": <true|false>} 传入条件门；不要自行宣布通过。"
  ].join("\n");
}

function fixPrompt({ standards, ruleBlock }) {
  return [
    "# 修正未通过项",
    "",
    "上游复核未通过。读取工作区的 verify-report.md 与 execute 的交付物，只修正其中列出的不通过项与缺失证据。",
    "",
    "## 仍须遵守的标准",
    ruleBlock,
    "",
    "## 修正要求",
    "1. 逐条处理 verify-report.md 中的失败项；不要改动已通过且与失败项无关的内容。",
    "2. 需要原文时调用 onboard_get；不要猜测标准要求。",
    "3. 修复后更新产物与验证证据，把结果交回复核节点（沿反馈边）。",
    "4. 不修改 verify-report.md 来掩盖失败；复核者会重新生成它。",
    "5. 若轮次已达上限，停止并如实报告仍未通过的项目。"
  ].join("\n");
}

function modeName(mode, standards) {
  const count = standards.length;
  const primary = clip(standards[0]?.title || "团队标准", BRIDGE_LIMITS.titleChars);
  const stem = mode === "loop" ? "同频门禁" : "同频执行";
  const full = `${stem} · ${primary}${count > 1 ? ` 等 ${count} 条` : ""}`;
  return clip(full, BRIDGE_LIMITS.flowNameChars);
}

function workflowDocument({ flowId, flowName, standards, ruleBlock, mode, maxIterations, source, revision }) {
  const labels = {
    loop: "门禁闭环",
    linear: "直通执行"
  };
  const table = standards.map((standard, index) => `| ${index + 1} | ${tableCell(standard.id, 60)} | ${tableCell(standard.title, 60)} | ${PRIORITY_LABEL[standard.priority] ?? standard.priority ?? "—"} |`).join("\n");
  const ruleList = bridgeRuleLines(standards).join("\n");
  if (mode === "linear") {
    return [
      `# ${flowName}`,
      "",
      `> 由同频 Onboard Sync 从 \`${source}\` 编译 · 模式：${labels[mode]} · 生成 base rev \`${clip(revision || source, 12)}\``,
      "",
      "## 何时使用",
      "当任务需要按所选团队标准执行、但不需要独立复核门禁时使用。本流程只提供步骤与约束；每一步由当前 Agent 按对应 STEP.md 执行。",
      "",
      "## 节点",
      "| # | 节点 | 作用 | 关键 KPI |",
      "|---|------|------|----------|",
      "| 1 | input | 接收用户任务、目标、范围与验收条件 | 输入完整、无臆造约束 |",
      "| 2 | execute | 按标准完成实现并逐条自查 | 每条标准有对应证据 |",
      "| 3 | output | 汇总交付物、验证证据与残余风险 | 如实报告、可复核 |",
      "",
      "## 选入的团队标准",
      "| # | id | 标题 | 优先级 |",
      "|---|----|------|--------|",
      table,
      "",
      "## 规则摘要（完整正文用 onboard_get 读取）",
      ruleList,
      "",
      "## 执行方式",
      "1. 用 `flow_use` 激活本工作流（或调用对应的 DSF Skill），阅读 WORKFLOW.md 与各节点 STEP.md。",
      "2. 在 input 节点确认用户任务；信息不足时先澄清。",
      "3. 在 execute 节点执行，逐条对照标准；需要原文或更多检查点时调用 `onboard_get`。",
      "4. 在 output 节点交付：结果摘要、产物位置、每条标准的证据、未解决的风险。",
      "5. 本模式没有条件门与反馈环；如任务风险较高，请改用「门禁闭环」。",
      "",
      "## 来源",
      `- 仓库：\`${source}\``,
      `- 标准数：${standards.length} · 流程 id：\`${flowId}\``,
      "- 修改团队标准后，在「流程桥」重新生成并导入即可更新同一流程。"
    ].join("\n");
  }
  return [
    `# ${flowName}`,
    "",
    `> 由同频 Onboard Sync 从 \`${source}\` 编译 · 模式：${labels[mode]} · 反馈上限：${maxIterations} 轮 · 生成 base rev \`${clip(revision || source, 12)}\``,
    "",
    "## 何时使用",
    "当任务需要按团队标准执行，并且要由独立复核者逐条核验、未通过时必须修正后重新复核时使用。DeepSeek Flow 负责编排、步骤文档与条件门求值；每一步由当前 Agent 按对应 STEP.md 执行。",
    "",
    "## 节点",
    "| # | 节点 | 作用 | 关键 KPI |",
    "|---|------|------|----------|",
    "| 1 | input | 接收用户任务、目标、范围与验收条件 | 输入完整、无臆造约束 |",
    "| 2 | execute | 按标准完成实现并自检，交回复核 | 每条标准有对应证据 |",
    "| 3 | verify | 独立逐条复核，写 verify-report.md 并输出 JSON 布尔值 | 失败项明确、证据可核查 |",
    "| 4 | gate | ifElse 条件门，按 verify 的布尔值分流 | 通过才进入 output |",
    "| 5 | fix | 只修正 verify-report.md 中的失败项，沿反馈边回到 verify | 不掩盖失败、不扩散改动 |",
    "| 6 | output | 汇总交付物、验证证据与残余风险 | 如实报告、可复核 |",
    "",
    "## 选入的团队标准",
    "| # | id | 标题 | 优先级 |",
    "|---|----|------|--------|",
    table,
    "",
    "## 规则摘要（完整正文用 onboard_get 读取）",
    ruleList,
    "",
    "## 条件门与反馈环",
    "- 复核者最终只输出 JSON 布尔值 `true` / `false`；详细结论写入 `verify-report.md`。",
    "- 条件门 `gate` 是 `ifElse`：`true` 走 output，`false` 走 fix。复核者本身不直接写布尔值到门，必须由编排 Agent 调用 `flow_evaluate`：`id` 传本流程 id，`values` 传 `{\"verify\": true}` 或 `{\"verify\": false}`，沿返回的 `activeTargets` 继续（`output` 或 `fix`）。",
    "- `flow_evaluate` 只计算门禁，不执行 Agent 步骤；被激活的 fix / verify 需要按 STEP.md 继续执行。",
    `- 反馈边 \`fix → verify\` 最多 ${maxIterations} 轮，退出条件：复核通过（verify 输出 true）。达到上限仍未通过时停止，并在 output / 给用户的说明中如实列出未通过项与已有证据。`,
    "",
    "## 执行方式",
    "1. 用 `flow_use` 激活本工作流（或调用对应的 DSF Skill），阅读 WORKFLOW.md 与各节点 STEP.md。",
    "2. input → execute：确认任务，按标准实现并自检；需要完整规范时调用 `onboard_get`。",
    "3. verify：独立复核，写 verify-report.md，最终只输出 `true` 或 `false`。",
    "4. 调 `flow_evaluate`（`values: {\"verify\": <复核结果>}`）：得到 `output` 则交付；得到 `fix` 则进入修正节点。",
    "5. fix 按 verify-report.md 修复并交回 verify；重新复核 → 再次求值，直到通过或达到轮次上限。",
    "",
    "## 来源",
    `- 仓库：\`${source}\``,
    `- 标准数：${standards.length} · 流程 id：\`${flowId}\``,
    "- 修改团队标准后，在「流程桥」重新生成并导入即可更新同一流程。"
  ].join("\n");
}

/**
 * Build a DSF-valid flow object from selected standards.
 * @returns {{flow: object, summary: object, warnings: string[]}}
 */
export function buildBridgeFlow({ standards, repository, revision, request } = {}) {
  const normalized = normalizeRequest(request ?? {});
  const { canonicalIds, ordered } = selectStandards(standards, normalized.standardIds);
  const mode = normalized.mode;
  const maxIterations = normalized.maxIterations;
  const ruleLines = bridgeRuleLines(ordered);
  const ruleBlock = ruleLines.join("\n");
  if (ruleBlock.length > BRIDGE_LIMITS.ruleBlockChars) {
    throw new BridgeError(
      "bridge-budget",
      `所选规范的规则与检查点合计 ${ruleBlock.length} 字符，超过 ${BRIDGE_LIMITS.ruleBlockChars} 字符的提示词预算。请减少规范，或先在创作工坊精简检查点。`,
      { chars: ruleBlock.length, budget: BRIDGE_LIMITS.ruleBlockChars }
    );
  }
  const warnings = [];
  const disabled = ordered.filter((standard) => standard.enabled === false);
  if (disabled.length) warnings.push(`含 ${disabled.length} 条本机已停用的标准（${disabled.map((s) => s.id).join("、")}）：仍会写入流程，但不会自动注入当前会话。`);
  if (ordered.some((standard) => standard.effectiveActivation === "manual")) {
    warnings.push("所选标准中有按需加载项：流程提示只带短规则，完整正文需要 Agent 调用 onboard_get。");
  }

  const flowId = bridgeFlowId({ repository, standardIds: canonicalIds, mode, maxIterations });
  const flowName = modeName(mode, ordered);
  const source = bridgeSourceLine({ repository, revision });
  const execPrompt = executionPrompt({ standards: ordered, ruleBlock, mode });
  const verifyPrompt = mode === "loop" ? verificationPrompt({ ruleBlock }) : "";
  const fixText = mode === "loop" ? fixPrompt({ standards: ordered, ruleBlock }) : "";
  const ruleRef = ordered.map((standard) => standard.id).join("、");

  // DeepSeek Flow studio renders each node at 208 × 116 and fits every node and
  // edge (including its curve bounds) into the canvas. Keep 240px column steps so
  // adjacent cards never collide, and park the fix step right below verify so the
  // feedback curve stays compact instead of stretching the whole graph.
  let nodes;
  let edges;
  if (mode === "linear") {
    nodes = [
      {
        id: "input", kind: "input", position: { x: 0, y: 96 },
        data: {
          label: "输入任务",
          instructions: [
            "接收用户任务、背景与验收条件，作为本流程的输入。",
            "若目标、范围或验收标准缺失，先向用户澄清；不要把未确认的假设写成事实。",
            `本次选入的团队标准：${ruleRef}。`
          ].join("\n")
        }
      },
      {
        id: "execute", kind: "agent", position: { x: 240, y: 96 },
        data: { label: "执行并自查", prompt: execPrompt }
      },
      {
        id: "output", kind: "output", position: { x: 480, y: 96 },
        data: {
          label: "交付结果",
          instructions: "汇总交付：结果摘要、改动或产物位置、每条团队标准对应的验证证据、仍未解决的风险与未验证项。不要把未执行的检查写成已完成。"
        }
      }
    ];
    edges = [
      { id: "e-input-execute", source: "input", target: "execute" },
      { id: "e-execute-output", source: "execute", target: "output" }
    ];
  } else {
    nodes = [
      {
        id: "input", kind: "input", position: { x: 0, y: 0 },
        data: {
          label: "输入任务",
          instructions: [
            "接收用户任务、背景与验收条件，作为本流程的输入。",
            "若目标、范围或验收标准缺失，先向用户澄清；不要把未确认的假设写成事实。",
            `本次选入的团队标准：${ruleRef}。`
          ].join("\n")
        }
      },
      {
        id: "execute", kind: "agent", position: { x: 240, y: 0 },
        data: { label: "执行并自检", prompt: execPrompt }
      },
      {
        id: "verify", kind: "agent", position: { x: 480, y: 0 },
        data: { label: "独立复核", prompt: verifyPrompt }
      },
      {
        id: "gate", kind: "condition", position: { x: 720, y: 0 },
        data: {
          label: "复核通过？",
          gateType: "ifElse",
          predicate: "truthy",
          instructions: "读取 verify 的复核结果，按 ifElse 分流：true → output；false → fix。用 flow_evaluate 传入 values={\"verify\": <true|false>} 求值，不要用自然语言填充 predicate。"
        }
      },
      {
        id: "fix", kind: "agent", position: { x: 480, y: 180 },
        data: { label: "修正未通过项", prompt: fixText }
      },
      {
        id: "output", kind: "output", position: { x: 960, y: 0 },
        data: {
          label: "交付结果",
          instructions: "汇总交付：结果摘要、改动或产物位置、复核结论（通过 / 未通过及轮次）、每条团队标准对应的验证证据、仍未解决的风险与未验证项。未通过时如实列出失败项，不要包装为成功。"
        }
      }
    ];
    edges = [
      { id: "e-input-execute", source: "input", target: "execute" },
      { id: "e-execute-verify", source: "execute", target: "verify" },
      { id: "e-verify-gate", source: "verify", target: "gate" },
      { id: "e-gate-output-true", source: "gate", target: "output", sourceHandle: "true" },
      { id: "e-gate-fix-false", source: "gate", target: "fix", sourceHandle: "false" },
      {
        id: "e-fix-verify-feedback", source: "fix", target: "verify",
        feedback: { maxIterations, exitCondition: "复核通过：verify 输出 true 且门禁分流到 output" }
      }
    ];
  }

  const workflowContent = workflowDocument({ flowId, flowName, standards: ordered, ruleBlock, mode, maxIterations, source, revision });
  const flow = {
    id: flowId,
    version: 1,
    name: flowName,
    description: `由同频 Onboard Sync 从 ${source} 编译 · ${BRIDGE_MODES[mode].label} · ${ordered.length} 条标准${mode === "loop" ? ` · 最多 ${maxIterations} 轮反馈` : ""}`,
    language: "zh-CN",
    workflowDoc: "WORKFLOW.md",
    workflowContent,
    nodes,
    edges,
    inputs: ["input"],
    outputs: ["output"]
  };

  const promptChars = nodes.reduce((sum, node) => sum + (typeof node.data?.prompt === "string" ? node.data.prompt.length : 0), 0);
  if (promptChars > BRIDGE_LIMITS.promptChars) {
    throw new BridgeError("bridge-budget", `生成的步骤提示词合计 ${promptChars} 字符，超过 ${BRIDGE_LIMITS.promptChars} 字符上限；请减少标准。`, {
      chars: promptChars,
      budget: BRIDGE_LIMITS.promptChars
    });
  }

  const summary = {
    flowId,
    flowName,
    mode,
    modeLabel: BRIDGE_MODES[mode].label,
    standardIds: ordered.map((standard) => standard.id),
    standardCount: ordered.length,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    feedbackCount: edges.filter((edge) => edge.feedback).length,
    maxIterations,
    ruleChars: ruleBlock.length,
    promptChars,
    workflowChars: workflowContent.length,
    budgets: { ruleBlockChars: BRIDGE_LIMITS.ruleBlockChars, promptChars: BRIDGE_LIMITS.promptChars },
    source
  };

  return { flow, summary, warnings };
}

/** UI-friendly wrapper: never throws for user-correctable selection errors. */
export function previewBridgeFlow({ standards, repository, revision, request } = {}) {
  try {
    const built = buildBridgeFlow({ standards, repository, revision, request });
    return {
      ok: true,
      flow: built.flow,
      flowJson: JSON.stringify(built.flow, null, 2),
      summary: built.summary,
      warnings: built.warnings
    };
  } catch (error) {
    if (error instanceof BridgeError) {
      return { ok: false, error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) }, warnings: [] };
    }
    throw error;
  }
}

/**
 * Default selection: resident (always) standards first, capped at three; if the
 * repository has none, the first three standards in priority order.
 */
export function defaultBridgeSelection(standards) {
  const list = Array.isArray(standards) ? standards.filter((standard) => standard && standard.id) : [];
  const ordered = byPriorityThenOrder(list);
  const resident = ordered.filter((standard) => standard.enabled !== false && (standard.effectiveActivation ?? standard.activation) === "always");
  if (resident.length) return resident.slice(0, 3).map((standard) => standard.id);
  return ordered.slice(0, 3).map((standard) => standard.id);
}
