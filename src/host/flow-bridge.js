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
//  - prompts stay compact and English: only each standard's one-line English
//    prompt enters the flow, never the Chinese rule, checks or full body;
//    agents call onboard_get by id for the human-readable full text. No
//    hand-written mega-prompt templates are generated.
//  - the flow is deterministic for a given repository + standards + mode +
//    iterations, so re-importing after a standards sync updates the same flow
//    instead of creating duplicates.
import { createHash } from "node:crypto";
import { BRIDGE_LIMITS, BRIDGE_MODES } from "../shared/bridge-contract.js";
import { agentPromptText } from "./core.js";

export { BRIDGE_LIMITS, BRIDGE_MODES };

const PRIORITY_RANK = { core: 0, recommended: 1, optional: 2 };
const PRIORITY_LABEL = { core: "core", recommended: "rec", optional: "opt" };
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
  // Agent-facing flow prompts carry only the concise English prompt. The
  // human-readable rule, checks and body stay in the standard and are loaded
  // on demand with onboard_get(id), keeping every generated prompt English.
  return (Array.isArray(standards) ? standards : []).map((standard) => {
    const priority = PRIORITY_LABEL[standard.priority] ?? "std";
    return `- [${priority} · ${standard.id}] ${agentPromptText(standard)}`;
  });
}

function executionPrompt({ standards, ruleBlock, mode }) {
  const tail = mode === "loop" ? "Pass the result and evidence to review; never declare the gate passed." : "Deliver the result with evidence for every standard.";
  return [
    "# Execute",
    "",
    "Complete the user's task under these team standards:",
    "",
    "## Standards",
    ruleBlock,
    "",
    "## Rules",
    "1. Confirm goal, scope, and acceptance criteria; ask if unclear.",
    "2. Apply the standards above; call onboard_get(id) only for full details.",
    "3. Verify each standard; cite concrete evidence (files, commands, results).",
    "4. Never claim an unchecked item passed; state unverified risks.",
    "5. " + tail
  ].join("\n");
}

function verificationPrompt({ ruleBlock }) {
  return [
    "# Independent review",
    "",
    "You are the independent reviewer. Check the upstream deliverable against these standards only; do not redo the task.",
    "",
    "## Standards",
    ruleBlock,
    "",
    "## Rules",
    "1. Check every rule and check; call onboard_get(id) for full details.",
    "2. Fail if any rule is unmet, evidence is missing, or a claim cannot be verified.",
    "3. Write per-rule verdicts, failures, and required fixes to verify-report.md.",
    "4. Final reply: only the boolean true or false, no code block or explanation.",
    "5. flow_evaluate reads values={\"verify\": <true|false>}; do not declare the gate passed."
  ].join("\n");
}

function fixPrompt({ standards, ruleBlock }) {
  return [
    "# Fix failed checks",
    "",
    "Review failed. Read verify-report.md and the upstream deliverable; fix only the listed failures and missing evidence.",
    "",
    "## Standards",
    ruleBlock,
    "",
    "## Rules",
    "1. Address every failed item; do not change unrelated passing work.",
    "2. Call onboard_get(id) for full text; never guess requirements.",
    "3. Update the deliverable and evidence, then return the result to review.",
    "4. Do not edit verify-report.md to hide failures; the reviewer rewrites it.",
    "5. At the round limit, stop and report remaining failures truthfully."
  ].join("\n");
}

function modeName(mode, standards) {
  const count = standards.length;
  const primary = clip(standards[0]?.id || "team", BRIDGE_LIMITS.titleChars);
  const stem = mode === "loop" ? "Onboard Gate" : "Onboard Run";
  const full = `${stem} · ${primary}${count > 1 ? ` +${count - 1}` : ""}`;
  return clip(full, BRIDGE_LIMITS.flowNameChars);
}

function workflowDocument({ flowId, flowName, standards, ruleBlock, mode, maxIterations, source, revision }) {
  const modeLabel = mode === "loop" ? "gate loop" : "linear run";
  const table = standards.map((standard, index) => `| ${index + 1} | ${tableCell(standard.id, 60)} | ${tableCell(agentPromptText(standard), 160)} | ${PRIORITY_LABEL[standard.priority] ?? standard.priority ?? "-"} |`).join("\n");
  const ruleList = bridgeRuleLines(standards).join("\n");
  const header = [
    `# ${flowName}`,
    "",
    `> Compiled by Onboard Sync from \`${source}\` · mode: ${modeLabel} · base rev \`${clip(revision || source, 12)}\``,
    ""
  ];
  if (mode === "linear") {
    return [
      ...header,
      "## When to use",
      "Use when the task needs selected team standards without an independent review gate.",
      "",
      "## Nodes",
      "| # | Node | Purpose | Key check |",
      "|---|------|---------|-----------|",
      "| 1 | input | Receive task, scope, acceptance criteria | no invented constraints |",
      "| 2 | execute | Implement and self-check against each standard | evidence per standard |",
      "| 3 | output | Deliver result, evidence, and residual risks | honest report |",
      "",
      "## Standards",
      "| # | id | Agent prompt | Priority |",
      "|---|----|--------------|----------|",
      table,
      "",
      "## Prompt rules (full text via onboard_get)",
      ruleList,
      "",
      "## Run",
      "1. Activate with `flow_use` and read WORKFLOW.md plus each node's STEP.md.",
      "2. Confirm the task at input; ask before assuming.",
      "3. At execute, follow each standard; call `onboard_get(id)` only for full details.",
      "4. At output, report the result, evidence per standard, and unresolved risks.",
      "5. This mode has no gate or feedback loop; use gate loop for higher-risk work.",
      "",
      "## Source",
      `- Repository: \`${source}\``,
      `- Standards: ${standards.length} · flow: \`${flowId}\``,
      "- After standards change, re-import from Onboard Sync to update this flow."
    ].join("\n");
  }
  return [
    ...header,
    "## When to use",
    "Use when the task must follow team standards, pass independent review, and fix failures before delivery.",
    "",
    "## Nodes",
    "| # | Node | Purpose | Key check |",
    "|---|------|---------|-----------|",
    "| 1 | input | Receive task, scope, acceptance criteria | no invented constraints |",
    "| 2 | execute | Implement and self-check against each standard | evidence per standard |",
    "| 3 | verify | Independent review; write verify-report.md; output boolean | failures and evidence are explicit |",
    "| 4 | gate | ifElse on the verify boolean | only pass reaches output |",
    "| 5 | fix | Fix only failed review items, then return to verify | no hidden failures |",
    "| 6 | output | Deliver result, review verdict, evidence, and residual risks | honest report |",
    "",
    "## Standards",
    "| # | id | Agent prompt | Priority |",
    "|---|----|--------------|----------|",
    table,
    "",
    "## Prompt rules (full text via onboard_get)",
    ruleList,
    "",
    "## Gate and feedback",
    "- The reviewer replies with only the boolean `true` or `false`; details go in `verify-report.md`.",
    "- `gate` is an `ifElse` on `values.verify`: call `flow_evaluate` with the flow `id` and `values={\"verify\": <boolean>}`. Follow `activeTargets`: `true` goes to output, `false` goes to fix.",
    "- `flow_evaluate` evaluates the gate only; run the active fix or verify node per its STEP.md.",
    `- Edge \`fix → verify\` allows at most ${maxIterations} rounds; exit when verify returns true. At the limit, stop and report remaining failures with evidence.`,
    "",
    "## Run",
    "1. Activate with `flow_use` and read WORKFLOW.md plus each node's STEP.md.",
    "2. input → execute: confirm the task, implement, and self-check; call `onboard_get(id)` for full details.",
    "3. verify: review independently, write verify-report.md, then reply with only `true` or `false`.",
    "4. Call `flow_evaluate` with the verify result; deliver on output or enter fix on false.",
    "5. fix repairs the report's failures and returns to verify; repeat until pass or the round limit.",
    "",
    "## Source",
    `- Repository: \`${source}\``,
    `- Standards: ${standards.length} · flow: \`${flowId}\``,
    "- After standards change, re-import from Onboard Sync to update this flow."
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
  const missingPrompts = ordered.filter((standard) => !agentPromptText(standard));
  if (missingPrompts.length) {
    throw new BridgeError(
      "bridge-prompt-missing",
      `这些标准缺少 ≤160 字符的英文 prompt，不能编译为流程：${missingPrompts.map((standard) => standard.id).join("、")}。请在创作工坊或标准 frontmatter 补一句 prompt。`,
      { ids: missingPrompts.map((standard) => standard.id) }
    );
  }
  const ruleLines = bridgeRuleLines(ordered);
  const ruleBlock = ruleLines.join("\n");
  if (ruleBlock.length > BRIDGE_LIMITS.ruleBlockChars) {
    throw new BridgeError(
      "bridge-budget",
      `所选规范的英文提示词合计 ${ruleBlock.length} 字符，超过 ${BRIDGE_LIMITS.ruleBlockChars} 字符的预算。请减少规范，或先在创作工坊精简 prompt。`,
      { chars: ruleBlock.length, budget: BRIDGE_LIMITS.ruleBlockChars }
    );
  }
  const warnings = [];
  const disabled = ordered.filter((standard) => standard.enabled === false);
  if (disabled.length) warnings.push(`含 ${disabled.length} 条本机已停用的标准（${disabled.map((s) => s.id).join("、")}）：仍会写入流程，但不会自动注入当前会话。`);
  if (ordered.some((standard) => standard.effectiveActivation === "manual")) {
    warnings.push("所选标准中有按需加载项：流程提示只带每条的英文 prompt，完整规则与检查点需 Agent 调用 onboard_get。");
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
          label: "Receive task",
          instructions: [
            "Receive the user's task, context, and acceptance criteria.",
            "Ask the user if the goal, scope, or criteria are unclear; never present assumptions as facts.",
            `Selected standards: ${ruleRef}.`
          ].join("\n")
        }
      },
      {
        id: "execute", kind: "agent", position: { x: 240, y: 96 },
        data: { label: "Execute & self-check", prompt: execPrompt }
      },
      {
        id: "output", kind: "output", position: { x: 480, y: 96 },
        data: {
          label: "Deliver result",
          instructions: "Deliver: result summary, artifacts, evidence for every standard, and unresolved risks. Never claim unchecked items passed."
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
          label: "Receive task",
          instructions: [
            "Receive the user's task, context, and acceptance criteria.",
            "Ask the user if the goal, scope, or criteria are unclear; never present assumptions as facts.",
            `Selected standards: ${ruleRef}.`
          ].join("\n")
        }
      },
      {
        id: "execute", kind: "agent", position: { x: 240, y: 0 },
        data: { label: "Execute & self-check", prompt: execPrompt }
      },
      {
        id: "verify", kind: "agent", position: { x: 480, y: 0 },
        data: { label: "Independent review", prompt: verifyPrompt }
      },
      {
        id: "gate", kind: "condition", position: { x: 720, y: 0 },
        data: {
          label: "Review passed?",
          gateType: "ifElse",
          predicate: "truthy",
          instructions: "Route on the verify boolean: true → output; false → fix. Evaluate with flow_evaluate and values={\"verify\": <true|false>}; do not put prose in predicate."
        }
      },
      {
        id: "fix", kind: "agent", position: { x: 480, y: 180 },
        data: { label: "Fix failures", prompt: fixText }
      },
      {
        id: "output", kind: "output", position: { x: 960, y: 0 },
        data: {
          label: "Deliver result",
          instructions: "Deliver: result summary, artifacts, review verdict and rounds, evidence per standard, and unresolved risks. On failure, list failed items plainly."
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
        feedback: { maxIterations, exitCondition: "Review passes: verify returns true and the gate routes to output" }
      }
    ];
  }

  const workflowContent = workflowDocument({ flowId, flowName, standards: ordered, ruleBlock, mode, maxIterations, source, revision });
  const flow = {
    id: flowId,
    version: 1,
    name: flowName,
      description: `Compiled by Onboard Sync from ${source} · ${mode === "loop" ? "gate loop" : "linear"} · ${ordered.length} standards${mode === "loop" ? ` · max ${maxIterations} rounds` : ""}`,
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
