import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import {
  ActivationBadge,
  PriorityBadge,
  copyText,
  cx,
  formatRelative,
  shortSha
} from "../ui.jsx";
import { BRIDGE_LIMITS, BRIDGE_MODES } from "../../shared/bridge-contract.js";

const PRIORITY_RANK = { core: 0, recommended: 1, optional: 2 };
const MODE_ORDER = ["loop", "linear"];
const NODE_W = 88;
const NODE_H = 58;
const NODE_TONE = {
  input: "cyan",
  execute: "mint",
  verify: "amber",
  gate: "violet",
  fix: "rose",
  output: "mint"
};

function defaultSelection(standards) {
  const list = (Array.isArray(standards) ? standards : []).filter((standard) => standard && standard.id);
  const ordered = list
    .map((standard, index) => ({ standard, index }))
    .sort((a, b) => {
      const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
      return priority !== 0 ? priority : a.index - b.index;
    })
    .map((entry) => entry.standard);
  const resident = ordered.filter((standard) => standard.enabled !== false && (standard.effectiveActivation ?? standard.activation) === "always");
  return (resident.length ? resident : ordered).slice(0, Math.min(3, BRIDGE_LIMITS.maxStandards)).map((standard) => standard.id);
}

function describeError(error, fallback = "无法完成此操作") {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}

function stepDescription(id, mode, maxIterations) {
  if (id === "input") return "接收任务、范围与验收条件；信息不足时先澄清。";
  if (id === "execute") return mode === "loop" ? "按选入标准执行并逐条自查，把产物与证据交给复核。" : "按选入标准执行并自查，然后直接交付。";
  if (id === "verify") return "独立逐条复核，写入 verify-report.md，最终只输出 true / false。";
  if (id === "gate") return `true → 交付；false → 修正，最多 ${maxIterations} 轮反馈。`;
  if (id === "fix") return "只修正未通过项与缺失证据，沿反馈边回到复核。";
  return "汇总交付物、逐条证据与未解决的风险，如实报告。";
}

function BridgeGraph({ mode, flow, maxIterations }) {
  const labels = {};
  for (const node of Array.isArray(flow?.nodes) ? flow.nodes : []) labels[node.id] = node.data?.label || node.id;
  const isLoop = mode === "loop";
  const layout = isLoop
    ? {
        width: 532,
        height: 222,
        nodes: [
          { id: "input", x: 28, y: 18, index: "01", kind: "INPUT", title: "输入任务" },
          { id: "execute", x: 156, y: 18, index: "02", kind: "AGENT", title: "执行并自查" },
          { id: "verify", x: 284, y: 18, index: "03", kind: "AGENT", title: "独立复核" },
          { id: "gate", x: 412, y: 18, index: "04", kind: "IF/ELSE", title: "复核通过？" },
          { id: "output", x: 412, y: 144, index: "05", kind: "OUTPUT", title: "交付结果" },
          { id: "fix", x: 284, y: 144, index: "06", kind: "AGENT", title: "修正未通过项" }
        ]
      }
    : {
        width: 532,
        height: 132,
        nodes: [
          { id: "input", x: 28, y: 36, index: "01", kind: "INPUT", title: "输入任务" },
          { id: "execute", x: 222, y: 36, index: "02", kind: "AGENT", title: "执行并自检" },
          { id: "output", x: 416, y: 36, index: "03", kind: "OUTPUT", title: "交付结果" }
        ]
      };
  const byId = Object.fromEntries(layout.nodes.map((node) => [node.id, node]));
  const cy = (node) => node.y + NODE_H / 2;
  const down = (node) => node.y + NODE_H;
  const straight = (from, to) => `M ${from.x + NODE_W + 1} ${cy(from)} L ${to.x - 5} ${cy(to)}`;
  const arrow = (key, d, extra = "") => (
    <path key={key} d={d} className={cx("ob-bridge-edge", extra)} markerEnd="url(#ob-bridge-arrow)" />
  );
  const node = (entry) => {
    const tone = NODE_TONE[entry.id] || "cyan";
    return (
      <g key={entry.id} className={cx("ob-bridge-node", `is-${tone}`)}>
        <rect x={entry.x} y={entry.y} width={NODE_W} height={NODE_H} rx="13" className="ob-bridge-node__box" />
        <circle cx={entry.x + 14} cy={entry.y + 17} r="2.6" className="ob-bridge-node__dot" />
        <text x={entry.x + 22} y={entry.y + 20.5} className="ob-bridge-node__code">{entry.index} · {entry.kind}</text>
        <text x={entry.x + 12} y={entry.y + 42} className="ob-bridge-node__title">{labels[entry.id] || entry.title}</text>
      </g>
    );
  };

  return (
    <div className="ob-bridge-graph">
      <div className="ob-bridge-graph__head">
        <span><span className="ob-bridge-graph__pulse" aria-hidden="true" />FLOW TOPOLOGY</span>
        <span>{isLoop ? "IF / ELSE + FEEDBACK LOOP" : "LINEAR · NO GATE"}</span>
      </div>
      <svg
        className="ob-bridge-graph__svg"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label={isLoop
          ? `门禁闭环流程图：输入、执行、独立复核、条件门；通过后交付，未通过进入修正并沿反馈边回到复核，最多 ${maxIterations} 轮。`
          : "直通执行流程图：输入、执行并自查、交付结果。"}
      >
        <defs>
          <marker id="ob-bridge-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" className="ob-bridge-arrowhead" />
          </marker>
        </defs>
        {isLoop ? (
          <>
            {arrow("in-exec", straight(byId.input, byId.execute))}
            {arrow("exec-verify", straight(byId.execute, byId.verify))}
            {arrow("verify-gate", straight(byId.verify, byId.gate))}
            {arrow("gate-out", `M 456 ${down(byId.gate) + 4} L 456 ${byId.output.y - 6}`, "is-true")}
            {arrow("gate-fix", `M 428 ${down(byId.gate) + 4} L 428 ${cy(byId.fix)} L ${byId.fix.x + NODE_W + 6} ${cy(byId.fix)}`, "is-false")}
            {arrow("fix-verify", `M 328 ${byId.fix.y - 4} L 328 ${down(byId.verify) + 6}`, "is-feedback")}
            <text x="466" y="114" textAnchor="start" className="ob-bridge-edge-label is-true">通过</text>
            <text x="400" y="166" textAnchor="middle" className="ob-bridge-edge-label is-false">未通过</text>
            <text x="318" y="114" textAnchor="end" className="ob-bridge-edge-label is-feedback">反馈边 · 最多 {flow?.edges?.find((edge) => edge.feedback)?.feedback?.maxIterations ?? maxIterations} 轮</text>
          </>
        ) : (
          <>
            {arrow("in-exec", straight(byId.input, byId.execute))}
            {arrow("exec-out", straight(byId.execute, byId.output))}
            <text x="266" y="124" textAnchor="middle" className="ob-bridge-edge-label">直通交付 · 不含独立复核与反馈环</text>
          </>
        )}
        {layout.nodes.map(node)}
      </svg>
    </div>
  );
}

function BridgeSteps({ mode, flow, maxIterations }) {
  const order = mode === "loop"
    ? ["input", "execute", "verify", "gate", "fix", "output"]
    : ["input", "execute", "output"];
  const nodes = new Map((Array.isArray(flow?.nodes) ? flow.nodes : []).map((node) => [node.id, node]));
  return (
    <ol className="ob-bridge-steps" aria-label="流程步骤">
      {order.map((id, index) => {
        const node = nodes.get(id);
        const label = node?.data?.label || id;
        return (
          <li key={id} className={cx("ob-bridge-step", `is-${NODE_TONE[id] || "cyan"}`)}>
            <span className="ob-bridge-step__num">{String(index + 1).padStart(2, "0")}</span>
            <span className="ob-bridge-step__body">
              <strong>{label}</strong>
              <span>{stepDescription(id, mode, maxIterations)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function BridgeView({ data, now, connection, sessionId, navigate, pushToast }) {
  const standards = useMemo(() => (Array.isArray(data?.standards) ? data.standards.filter((standard) => standard && standard.id) : []), [data]);
  const repository = data?.repository || {};
  const revision = data?.status?.revision || "";
  const repoText = repository.owner && repository.repo ? `${repository.owner}/${repository.repo}` : "本地种子 · 尚未绑定仓库";
  const standardsKey = standards.map((standard) => standard.id).join("|");
  const sortedStandards = useMemo(
    () => standards
      .map((standard, index) => ({ standard, index }))
      .sort((a, b) => {
        const priority = (PRIORITY_RANK[a.standard.priority] ?? 3) - (PRIORITY_RANK[b.standard.priority] ?? 3);
        return priority !== 0 ? priority : a.index - b.index;
      })
      .map((entry) => entry.standard),
    [standards]
  );

  const [selectedIds, setSelectedIds] = useState([]);
  const [mode, setMode] = useState("loop");
  const [iterations, setIterations] = useState(BRIDGE_LIMITS.defaultIterations);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewNonce, setPreviewNonce] = useState(0);
  const [promptNodeId, setPromptNodeId] = useState("execute");
  const [detailTab, setDetailTab] = useState("prompt");
  const [importing, setImporting] = useState(false);
  const [importStage, setImportStage] = useState("idle");
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState("");
  const [activating, setActivating] = useState(false);
  const [dsf, setDsf] = useState({ status: "checking", flows: [], error: "" });
  const requestRef = useRef(0);

  useEffect(() => {
    setSelectedIds((previous) => {
      const available = new Set(standards.map((standard) => standard.id));
      const kept = previous.filter((id) => available.has(id));
      return kept.length ? kept : defaultSelection(standards);
    });
  }, [standardsKey]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectionKey = selectedIds.join(",");
  const activeRequestKey = `${selectionKey}|${mode}|${mode === "loop" ? iterations : 0}`;
  const call = useCallback(async (method, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH 连接尚未就绪，请稍后重试。");
    const result = await connection.rpc.call("/api", `onsync/${method}`, { args });
    if (!result?.ok) {
      const remote = result?.error;
      throw new Error(typeof remote === "string" ? remote : remote?.message || "宿主调用失败");
    }
    return result.value;
  }, [connection]);

  const callDflow = useCallback(async (endpoint, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH 连接尚未就绪，请稍后重试。");
    const result = await connection.rpc.call("/api", endpoint, { args });
    if (!result?.ok) {
      const remote = result?.error;
      throw new Error(typeof remote === "string" ? remote : remote?.message || "DeepSeek Flow 调用失败");
    }
    return result.value;
  }, [connection]);

  const refreshDflow = useCallback(async () => {
    if (!sessionId) {
      setDsf({ status: "unavailable", flows: [], error: "未取得当前会话 ID" });
      return;
    }
    setDsf((previous) => ({ ...previous, status: previous.status === "ready" ? "refreshing" : "checking", error: "" }));
    try {
      const list = await callDflow("dflow/allFlows", { sessionId });
      setDsf({ status: "ready", flows: Array.isArray(list) ? list : [], error: "" });
    } catch (error) {
      setDsf({ status: "unavailable", flows: [], error: describeError(error, "无法连接 DeepSeek Flow") });
    }
  }, [callDflow, sessionId]);

  useEffect(() => {
    refreshDflow();
  }, [refreshDflow]);

  // Compile through the host's pure compiler, debounced so rapid selection
  // changes never race or flood the RPC channel.
  useEffect(() => {
    const requestId = ++requestRef.current;
    if (!selectedIds.length) {
      setPreview(null);
      setPreviewError("");
      setPreviewLoading(false);
      return undefined;
    }
    setPreviewLoading(true);
    setPreviewError("");
    setImportError("");
    const timer = setTimeout(async () => {
      try {
        const result = await call("bridgePreview", {
          request: {
            standardIds: selectedIds,
            mode,
            maxIterations: iterations
          }
        });
        if (requestId !== requestRef.current) return;
        setPreview(result);
      } catch (error) {
        if (requestId !== requestRef.current) return;
        setPreview(null);
        setPreviewError(describeError(error, "无法编译流程预览"));
      } finally {
        if (requestId === requestRef.current) setPreviewLoading(false);
      }
    }, 140);
    return () => {
      clearTimeout(timer);
      if (requestId === requestRef.current) requestRef.current += 1;
    };
  }, [activeRequestKey, previewNonce, call]);

  const bridgeError = preview && preview.ok === false ? preview.error : null;
  const previewReady = Boolean(preview?.ok && preview.flow);
  const existingFlow = previewReady ? dsf.flows.find((entry) => entry && entry.id === preview.summary.flowId && entry.current === true) : null;
  const existingActive = Boolean(existingFlow?.active);
  const dsfUnavailable = dsf.status === "unavailable";
  const dsfChecking = dsf.status === "checking" || dsf.status === "refreshing";
  const promptNodes = useMemo(
    () => (previewReady ? preview.flow.nodes.filter((node) => typeof node.data?.prompt === "string") : []),
    [previewReady, preview]
  );
  const activePromptNode = promptNodes.find((node) => node.id === promptNodeId) || promptNodes[0] || null;

  useEffect(() => {
    if (promptNodes.length && !promptNodes.some((node) => node.id === promptNodeId)) setPromptNodeId(promptNodes[0].id);
  }, [promptNodes, promptNodeId]);

  const toggleStandard = (id) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) return previous.filter((item) => item !== id);
      if (previous.length >= BRIDGE_LIMITS.maxStandards) return previous;
      return [...previous, id];
    });
  };

  const applyDefaultSelection = () => {
    setSelectedIds(defaultSelection(standards));
  };

  const copyValue = useCallback(async (text, title) => {
    const ok = await copyText(text);
    if (ok) pushToast({ kind: "success", title });
    else pushToast({ kind: "error", title: "复制失败", message: "当前环境不允许访问剪贴板，请手动选择文本复制。" });
  }, [pushToast]);

  const downloadJson = () => {
    if (!previewReady) return;
    const filename = `${preview.summary.flowId}.json`;
    try {
      const blob = new Blob([preview.flowJson], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      pushToast({ kind: "success", title: "已导出流程 JSON", message: `${filename} · 可随时通过 DeepSeek Flow 导入` });
    } catch (error) {
      pushToast({ kind: "error", title: "导出失败", message: describeError(error, "请稍后重试") });
    }
  };

  const activateFlow = async (flowId) => {
    setActivating(true);
    try {
      await callDflow("dflow/activate", { request: { sessionId, flowId } });
      setImportResult((previous) => (previous ? { ...previous, activated: true } : { flowId, name: "", activated: true, at: Date.now() }));
      setImportError("");
      pushToast({ kind: "success", title: "已激活 DeepSeek Flow", message: "点会话顶部的「DeepSeek Flow」标签查看画布并运行。" });
      await refreshDflow();
    } catch (error) {
      const message = describeError(error, "激活失败");
      setImportError(`流程已保存到当前会话，但激活失败：${message}。可点下方「重新激活」。`);
      pushToast({ kind: "error", title: "流程已保存，激活失败", message });
    } finally {
      setActivating(false);
    }
  };

  const importBridgeFlow = async () => {
    if (!previewReady || previewLoading || importing || !sessionId) return;
    const flow = preview.flow;
    const requestedId = preview.summary.flowId;
    const name = preview.summary.flowName;
    setImporting(true);
    setImportStage("putting");
    setImportError("");
    setImportResult(null);
    try {
      // Re-read the current-session copy right before writing. DSF uses the
      // incoming `revision` as an optimistic concurrency token for updates;
      // a brand-new flow is created with revision 1 when omitted.
      let latestFlows = null;
      try {
        latestFlows = await callDflow("dflow/allFlows", { sessionId });
      } catch {
        latestFlows = null;
      }
      const latest = Array.isArray(latestFlows)
        ? latestFlows.find((entry) => entry && entry.id === requestedId && entry.current === true)
        : null;
      const flowToWrite = latest && Number.isInteger(latest.revision)
        ? { ...flow, revision: latest.revision }
        : flow;
      const saved = await callDflow("dflow/put", { flow: flowToWrite, sessionId });
      const savedId = saved?.id || requestedId;
      setImportResult({ flowId: savedId, name, activated: false, at: Date.now() });
      setImportStage("activating");
      try {
        await callDflow("dflow/activate", { request: { sessionId, flowId: savedId } });
        setImportResult({ flowId: savedId, name, activated: true, at: Date.now() });
        pushToast({ kind: "success", title: "已导入并激活 DeepSeek Flow", message: "点会话顶部的「DeepSeek Flow」标签查看画布并运行。" });
      } catch (activationError) {
        const message = describeError(activationError, "激活失败");
        setImportError(`流程已保存到当前会话，但激活失败：${message}。可点下方「重新激活」。`);
        pushToast({ kind: "error", title: "流程已保存，但未激活", message });
      }
      await refreshDflow();
    } catch (error) {
      const message = describeError(error, "导入失败");
      setImportError(message);
      pushToast({ kind: "error", title: "导入 DeepSeek Flow 失败", message });
    } finally {
      setImporting(false);
      setImportStage("idle");
    }
  };

  const showImportResult = Boolean(importResult && previewReady && importResult.flowId === preview.summary.flowId);
  // Import writes through DeepSeek Flow's own RPCs, so keep the primary action
  // disabled until the current-session probe says DSF is actually reachable.
  // Preview / export / copy stay available when DSF is missing or unreachable.
  const dsfReady = dsf.status === "ready";
  const canImport = previewReady && !previewLoading && !importing && Boolean(sessionId) && dsfReady;
  const importLabel = importing
    ? (importStage === "activating" ? "正在激活流程…" : "正在写入 DeepSeek Flow…")
    : existingFlow
      ? (existingActive ? "更新并重新激活流程" : "更新并激活流程")
      : "导入并激活 DeepSeek Flow";

  const onModeKeyDown = (event, currentId) => {
    const key = event.key;
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(key)) return;
    event.preventDefault();
    let index = MODE_ORDER.indexOf(currentId);
    if (key === "ArrowRight" || key === "ArrowDown") index = (index + 1) % MODE_ORDER.length;
    else if (key === "ArrowLeft" || key === "ArrowUp") index = (index - 1 + MODE_ORDER.length) % MODE_ORDER.length;
    else if (key === "Home") index = 0;
    else index = MODE_ORDER.length - 1;
    const next = MODE_ORDER[index];
    setMode(next);
    const group = event.currentTarget.parentElement;
    const target = group?.querySelector?.(`[data-mode="${next}"]`);
    target?.focus?.();
  };

  const modeMeta = BRIDGE_MODES[mode] || BRIDGE_MODES.loop;
  const selectedCount = selectedIds.length;
  const atLimit = selectedCount >= BRIDGE_LIMITS.maxStandards;
  const hasStandards = standards.length > 0;

  return (
    <div className="ob-page ob-bridge">
      <header className="ob-pagehead">
        <div>
          <span className="ob-eyebrow"><span className="ob-eyebrow__dot" />DEEPSEEK FLOW BRIDGE<span className="ob-eyebrow__slash">/</span>从团队共识到可执行门禁</span>
          <h1 className="ob-pagehead__title">流程桥</h1>
          <p className="ob-pagehead__desc">
            把选中的团队规范编译成真正的 DeepSeek Flow 工作流。每条标准只把一句精炼英文 prompt 带进步骤提示词，完整规则与检查点留给按需工具；导入后在当前会话直接激活，同源更新不会产生重复流程。
          </p>
        </div>
        <div className="ob-pagehead__side ob-bridge__headside">
          <span className="ob-bridge-source"><Icon name="repo" size={13} />{repoText}</span>
          <span className="ob-bridge-source ob-bridge-source--rev"><Icon name="hash" size={12} />{revision ? shortSha(revision, 9) : "seed · local"}</span>
        </div>
      </header>

      <div className="ob-bridge-grid">
        <section className="ob-card ob-bridge-config" aria-labelledby="ob-bridge-config-title">
          <div className="ob-bridge-sechead">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">01 · COMPILE SETTINGS</span>
              <h2 id="ob-bridge-config-title">编译参数</h2>
            </div>
            <span className={cx("ob-bridge-count", atLimit && "is-full")} aria-live="polite">
              <strong>{selectedCount}</strong><i>/</i>{BRIDGE_LIMITS.maxStandards} 条
            </span>
          </div>

          <div className="ob-bridge-field">
            <div className="ob-bridge-field__head">
              <span className="ob-bridge-label"><Icon name="library" size={13} />选入规范</span>
              <span className="ob-bridge-field__tools">
                <button type="button" className="ob-bridge-link" onClick={applyDefaultSelection} disabled={!hasStandards}>常驻优先</button>
                <span aria-hidden="true">·</span>
                <button type="button" className="ob-bridge-link" onClick={() => setSelectedIds([])} disabled={!selectedCount}>清空</button>
              </span>
            </div>
            <p className="ob-bridge-help-text">
              一次最多 {BRIDGE_LIMITS.maxStandards} 条；优先选常驻或核心规范。流程提示词只带每条标准的一句英文 prompt（≤160 字符），长文由 Agent 用 onboard_get 按需读取。
            </p>
            {hasStandards ? (
              <div className="ob-bridge-picks" role="group" aria-label="选择要编译的团队标准">
                {sortedStandards.map((standard) => {
                  const checked = selectedSet.has(standard.id);
                  const disabled = !checked && atLimit;
                  const checks = Array.isArray(standard.checks) ? standard.checks : [];
                  return (
                    <label key={standard.id} className={cx("ob-bridge-pick", checked && "is-picked", disabled && "is-locked", standard.enabled === false && "is-disabled-standard")}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleStandard(standard.id)}
                        aria-label={`选择标准：${standard.title || standard.id}`}
                      />
                      <span className="ob-bridge-pick__box" aria-hidden="true"><Icon name="check" size={13} strokeWidth={2.4} /></span>
                      <span className="ob-bridge-pick__body">
                        <span className="ob-bridge-pick__top">
                          <span className="ob-bridge-pick__title">{standard.title || standard.id}</span>
                          <PriorityBadge priority={standard.priority} compact />
                        </span>
                        <span className="ob-bridge-pick__rule">{standard.prompt || standard.rule}</span>
                        <span className="ob-bridge-pick__meta">
                          <code>{standard.id}</code>
                          <ActivationBadge activation={standard.activation} effective={standard.effectiveActivation} compact />
                          {!standard.prompt && <span className="ob-bridge-pick__checks">缺少英文 prompt，无法编译</span>}
                          {standard.prompt && checks.length > 0 && <span className="ob-bridge-pick__checks">{checks.length} 项检查点按需读</span>}
                          {standard.enabled === false && <span className="ob-bridge-pick__off">本机已停用</span>}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="ob-bridge-empty">
                <Icon name="library" size={22} />
                <strong>规范库还没有可编译的标准</strong>
                <span>先同步团队仓库，或在创作工坊写下第一条团队共识。</span>
              </div>
            )}
            {atLimit && hasStandards && (
              <p className="ob-bridge-limitnote"><Icon name="info" size={12} />已达 {BRIDGE_LIMITS.maxStandards} 条上限；取消一条后可以继续添加。保持选择精简，门禁才清晰。</p>
            )}
          </div>

          <div className="ob-bridge-field">
            <div className="ob-bridge-field__head">
              <span className="ob-bridge-label"><Icon name="layers" size={13} />编排模式</span>
              <span className="ob-bridge-field__tools ob-bridge-field__tools--muted">IF/ELSE 条件门由 DeepSeek Flow 求值</span>
            </div>
            <div className="ob-bridge-modes" role="radiogroup" aria-label="流程编排模式">
              {MODE_ORDER.map((id) => {
                const meta = BRIDGE_MODES[id];
                const active = mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    data-mode={id}
                    className={cx("ob-bridge-mode", active && "is-active", `is-${id}`)}
                    onClick={() => setMode(id)}
                    onKeyDown={(event) => onModeKeyDown(event, id)}
                  >
                    <span className="ob-bridge-mode__icon"><Icon name={id === "loop" ? "orbit" : "bolt"} size={18} /></span>
                    <span className="ob-bridge-mode__body">
                      <span className="ob-bridge-mode__title">{meta.label}<span className="ob-bridge-mode__radio" aria-hidden="true" /></span>
                      <span className="ob-bridge-mode__short">{meta.short}</span>
                      <span className="ob-bridge-mode__desc">{meta.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {mode === "loop" ? (
              <div className="ob-bridge-iters">
                <div className="ob-bridge-iters__text">
                  <span className="ob-bridge-label"><Icon name="history" size={13} />反馈轮次上限</span>
                  <span className="ob-bridge-iters__hint">修正后回到复核；达到上限仍未通过时，如实报告未通过项与已有证据。</span>
                </div>
                <div className="ob-bridge-stepper">
                  <button
                    type="button"
                    className="ob-bridge-stepper__btn"
                    aria-label="减少反馈轮次"
                    disabled={iterations <= BRIDGE_LIMITS.minIterations}
                    onClick={() => setIterations((value) => Math.max(BRIDGE_LIMITS.minIterations, value - 1))}
                  ><Icon name="minus" size={14} /></button>
                  <span className="ob-bridge-stepper__value" aria-live="polite"><strong>{iterations}</strong><i>轮</i></span>
                  <button
                    type="button"
                    className="ob-bridge-stepper__btn"
                    aria-label="增加反馈轮次"
                    disabled={iterations >= BRIDGE_LIMITS.maxIterations}
                    onClick={() => setIterations((value) => Math.min(BRIDGE_LIMITS.maxIterations, value + 1))}
                  ><Icon name="plus" size={14} /></button>
                  <span className="ob-bridge-iterdots" aria-hidden="true">
                    {Array.from({ length: BRIDGE_LIMITS.maxIterations }, (_, index) => (
                      <i key={index} className={index < iterations ? "is-on" : ""} />
                    ))}
                  </span>
                </div>
              </div>
            ) : (
              <p className="ob-bridge-limitnote"><Icon name="info" size={12} />直通模式只有输入 → 执行 → 输出，没有独立复核与条件门；适合低风险、步骤明确的任务。</p>
            )}
          </div>

          <div className="ob-bridge-runbook">
            <div className="ob-bridge-runbook__title"><Icon name="sparkle" size={13} />四步运行</div>
            <ol>
              <li><span>01</span>选择规范与编排模式</li>
              <li><span>02</span>在右侧确认拓扑、预算与提示词</li>
              <li><span>03</span>导入并激活到当前会话的 DeepSeek Flow</li>
              <li><span>04</span>到顶部「DeepSeek Flow」标签查看画布并运行</li>
            </ol>
          </div>
        </section>

        <section className="ob-card ob-bridge-preview" aria-labelledby="ob-bridge-preview-title" aria-busy={previewLoading || undefined}>
          <div className="ob-bridge-previewhead">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">02 · COMPILE &amp; PREVIEW</span>
              <h2 id="ob-bridge-preview-title">编译预览</h2>
            </div>
            <div className="ob-bridge-previewhead__status">
              <span className="ob-bridge-dsfstate" aria-live="polite">
                {dsfChecking && <span className="ob-bridge-state is-checking"><i />检查 DeepSeek Flow…</span>}
                {dsfUnavailable && <span className="ob-bridge-state is-warn"><Icon name="alert" size={12} />DeepSeek Flow 不可用</span>}
                {dsf.status === "ready" && previewReady && existingFlow && existingActive && <span className="ob-bridge-state is-on"><i />已在当前会话激活</span>}
                {dsf.status === "ready" && previewReady && existingFlow && !existingActive && <span className="ob-bridge-state is-ready"><i />已在当前会话 · 未激活</span>}
                {dsf.status === "ready" && previewReady && !existingFlow && <span className="ob-bridge-state is-off"><i />尚未导入当前会话</span>}
              </span>
              <button
                type="button"
                className="ob-bridge-iconbtn"
                aria-label="刷新 DeepSeek Flow 状态"
                title="刷新 DeepSeek Flow 状态"
                onClick={refreshDflow}
                disabled={dsfChecking}
              ><Icon name="refresh" size={14} className={dsfChecking ? "ob-spin" : ""} /></button>
            </div>
          </div>

          {!hasStandards ? (
            <div className="ob-bridge-placeholder">
              <span className="ob-bridge-placeholder__icon"><Icon name="bridge" size={28} /></span>
              <strong>还没有可以编译的团队标准</strong>
              <p>先让同步拿到规范库内容，或去创作工坊写下第一条规范。流程桥只使用仓库里的真实标准，不内置模板答案。</p>
              <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => navigate("authoring")}><Icon name="pen" size={14} />去创作工坊</button>
            </div>
          ) : !selectedCount ? (
            <div className="ob-bridge-placeholder">
              <span className="ob-bridge-placeholder__icon"><Icon name="bridge" size={28} /></span>
              <strong>选择至少一条标准，开始编译</strong>
              <p>左侧勾选团队规范后，这里会出现真实的 DeepSeek Flow 拓扑、预算和步骤提示词。建议从常驻或核心标准开始。</p>
              <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={applyDefaultSelection}><Icon name="sparkle" size={14} />使用推荐选择</button>
            </div>
          ) : previewError ? (
            <div className="ob-bridge-callout is-error" role="alert">
              <span className="ob-bridge-callout__icon"><Icon name="alert" size={18} /></span>
              <div>
                <strong>无法编译预览</strong>
                <p>{previewError}</p>
                <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => setPreviewNonce((value) => value + 1)}><Icon name="refresh" size={13} />重试编译</button>
              </div>
            </div>
          ) : bridgeError ? (
            <div className="ob-bridge-callout is-error" role="alert">
              <span className="ob-bridge-callout__icon"><Icon name="alert" size={18} /></span>
              <div>
                <strong>这份选择暂时不能编译</strong>
                <p>{bridgeError.message}</p>
                <code className="ob-bridge-errcode">{bridgeError.code || "bridge-error"}</code>
                <div className="ob-bridge-callout__actions">
                  {(String(bridgeError.code || "").startsWith("bridge-budget") || String(bridgeError.code || "") === "bridge-prompt-missing") && (
                    <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => navigate("authoring")}><Icon name="pen" size={13} />去创作工坊补齐 prompt</button>
                  )}
                  {String(bridgeError.code || "") === "bridge-unknown-standard" && (
                    <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => setPreviewNonce((value) => value + 1)}><Icon name="refresh" size={13} />按最新规范重试</button>
                  )}
                  <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={() => setSelectedIds(defaultSelection(standards))}>恢复常驻优先</button>
                </div>
              </div>
            </div>
          ) : !previewReady ? (
            <div className="ob-bridge-skeleton" aria-label="正在编译流程预览">
              <div className="ob-bridge-skel ob-bridge-skel--title" />
              <div className="ob-bridge-skel ob-bridge-skel--graph" />
              <div className="ob-bridge-skel ob-bridge-skel--row" />
            </div>
          ) : (
            <div className={cx("ob-bridge-result", previewLoading && "is-refreshing")} aria-busy={previewLoading || undefined}>
              <div className="ob-bridge-flowhead">
                <div className="ob-bridge-flowhead__text">
                  <span className="ob-bridge-flowhead__kicker"><Icon name="bridge" size={14} />COMPILED WORKFLOW</span>
                  <h3>{preview.summary.flowName}</h3>
                  <p>{modeMeta.description}</p>
                </div>
                <div className="ob-bridge-flowid">
                  <span>流程 ID</span>
                  <button type="button" className="ob-bridge-id" onClick={() => copyValue(preview.summary.flowId, "流程 ID 已复制")} title="复制流程 ID" aria-label={`复制流程 ID ${preview.summary.flowId}`}>
                    <code>{preview.summary.flowId}</code><Icon name="copy" size={13} />
                  </button>
                </div>
              </div>

              <dl className="ob-bridge-facts">
                <div>
                  <dt>选入标准</dt>
                  <dd><strong>{preview.summary.standardCount}</strong><span>条</span></dd>
                </div>
                <div>
                  <dt>流程节点</dt>
                  <dd><strong>{preview.summary.nodeCount}</strong><span>个 · {preview.summary.edgeCount} 条边</span></dd>
                </div>
                <div>
                  <dt>反馈上限</dt>
                  <dd>{mode === "loop" ? <><strong>{preview.summary.maxIterations}</strong><span>轮</span></> : <><strong>—</strong><span>直通无环</span></>}</dd>
                </div>
                <div>
                  <dt>步骤提示词</dt>
                  <dd className="ob-bridge-facts__budget">
                    <strong>{preview.summary.promptChars}</strong><span>/ {preview.summary.budgets.promptChars} 字</span>
                    <i className="ob-bridge-minibar" aria-hidden="true"><b style={{ width: `${Math.min(100, Math.round((preview.summary.promptChars / preview.summary.budgets.promptChars) * 100))}%` }} /></i>
                  </dd>
                </div>
              </dl>

              <BridgeGraph mode={mode} flow={preview.flow} maxIterations={maxIterationsFromSummary(preview.summary, mode, iterations)} />
              <BridgeSteps mode={mode} flow={preview.flow} maxIterations={maxIterationsFromSummary(preview.summary, mode, iterations)} />

              {Array.isArray(preview.warnings) && preview.warnings.length > 0 && (
                <ul className="ob-bridge-warnings" aria-label="编译提示">
                  {preview.warnings.map((warning, index) => (
                    <li key={index}><Icon name="alert" size={13} /><span>{warning}</span></li>
                  ))}
                </ul>
              )}

              <details className="ob-bridge-inspect">
                <summary>
                  <span><Icon name="eye" size={14} />查看生成内容</span>
                  <span className="ob-bridge-inspect__meta">步骤提示词 + WORKFLOW.md · 纯数据，无密钥</span>
                  <Icon name="chevronDown" size={15} className="ob-bridge-inspect__chev" />
                </summary>
                <div className="ob-bridge-inspect__body">
                  <div className="ob-bridge-inspect__tabs" role="group" aria-label="查看生成内容类型">
                    <button type="button" className={cx("ob-bridge-tab", detailTab === "prompt" && "is-active")} aria-pressed={detailTab === "prompt"} onClick={() => setDetailTab("prompt")}><Icon name="terminal" size={13} />步骤提示词</button>
                    <button type="button" className={cx("ob-bridge-tab", detailTab === "workflow" && "is-active")} aria-pressed={detailTab === "workflow"} onClick={() => setDetailTab("workflow")}><Icon name="file" size={13} />WORKFLOW.md</button>
                    <span className="ob-bridge-inspect__spacer" />
                    <span className="ob-bridge-insight"><Icon name="shield" size={12} />长正文不进提示词，Agent 按需调 onboard_get</span>
                  </div>
                  {detailTab === "prompt" ? (
                    <>
                      <div className="ob-bridge-inspect__sub">
                        {promptNodes.map((node) => (
                          <button
                            key={node.id}
                            type="button"
                            className={cx("ob-bridge-nodechip", activePromptNode?.id === node.id && "is-active")}
                            aria-pressed={activePromptNode?.id === node.id}
                            onClick={() => setPromptNodeId(node.id)}
                          >{node.data?.label || node.id}<code>{node.id}</code></button>
                        ))}
                        <span className="ob-bridge-inspect__count">{activePromptNode ? `${activePromptNode.data.prompt.length} 字` : "—"}</span>
                      </div>
                      <pre className="ob-bridge-pre" tabIndex={0} aria-label={`${activePromptNode?.data?.label || "步骤"}步骤提示词`}>{activePromptNode?.data?.prompt || "当前模式没有步骤提示词。"}</pre>
                    </>
                  ) : (
                    <pre className="ob-bridge-pre ob-bridge-pre--doc" tabIndex={0} aria-label="生成的 WORKFLOW.md">{preview.flow.workflowContent || ""}</pre>
                  )}
                  <div className="ob-bridge-inspect__foot">
                    <span><Icon name="info" size={12} />规则块 {preview.summary.ruleChars} / {preview.summary.budgets.ruleBlockChars} 字 · WORKFLOW.md {preview.summary.workflowChars} 字</span>
                    <button type="button" className="ob-bridge-link" onClick={() => copyValue(preview.flowJson, "流程 JSON 已复制")}>复制 JSON</button>
                  </div>
                </div>
              </details>

              {dsfUnavailable && (
                <div className="ob-bridge-note is-warn" role="status">
                  <Icon name="alert" size={14} />
                  <span>当前会话没有可用的 DeepSeek Flow：{dsf.error || "请确认已启用 deepseek-flow 插件并重启 DSH"}。仍可复制或导出 JSON，在启用后手动导入。</span>
                </div>
              )}

              {showImportResult && importResult.activated && (
                <div className="ob-bridge-importnote is-success" role="status">
                  <span className="ob-bridge-importnote__icon"><Icon name="check" size={15} /></span>
                  <div>
                    <strong>已导入并激活到当前会话</strong>
                    <p>点会话顶部的「DeepSeek Flow」标签查看画布并运行；也可以回到对话调用 <code>flow_use</code> 激活这个流程。{existingFlow?.updatedAt ? ` 最近更新：${formatRelative(existingFlow.updatedAt, now)}。` : ""}</p>
                  </div>
                </div>
              )}
              {showImportResult && !importResult.activated && !importError && (
                <div className="ob-bridge-importnote is-info" role="status">
                  <span className="ob-bridge-importnote__icon"><Icon name="save" size={15} /></span>
                  <div>
                    <strong>流程已保存到当前会话</strong>
                    <p>尚未激活；可稍后重新激活，或到「DeepSeek Flow」标签手动选择。</p>
                  </div>
                </div>
              )}
              {importError && (
                <div className="ob-bridge-callout is-error ob-bridge-callout--compact" role="alert">
                  <span className="ob-bridge-callout__icon"><Icon name="alert" size={17} /></span>
                  <div>
                    <strong>导入 / 激活未完成</strong>
                    <p>{importError}</p>
                  </div>
                </div>
              )}

              <div className="ob-bridge-actions">
                <button type="button" className="ob-btn ob-btn--primary ob-btn--lg ob-bridge-actions__primary" onClick={importBridgeFlow} disabled={!canImport}>
                  {importing ? <span className="ob-btn__spinner" aria-hidden="true" /> : <Icon name="bridge" size={17} />}
                  {importLabel}
                </button>
                {(showImportResult && !importResult.activated) && (
                  <button type="button" className="ob-btn ob-btn--lg ob-btn--outline" onClick={() => activateFlow(importResult.flowId)} disabled={activating || !dsfReady}>
                    {activating ? <span className="ob-btn__spinner" aria-hidden="true" /> : <Icon name="bolt" size={15} />}重新激活
                  </button>
                )}
                <button type="button" className="ob-btn ob-btn--lg ob-btn--outline" onClick={downloadJson} disabled={!previewReady}>
                  <Icon name="download" size={16} />导出 JSON
                </button>
                <button type="button" className="ob-btn ob-btn--lg ob-btn--ghost" onClick={() => copyValue(preview.flowJson, "流程 JSON 已复制")} disabled={!previewReady}>
                  <Icon name="copy" size={15} />复制 JSON
                </button>
              </div>
              <p className="ob-bridge-actionhint">
                <Icon name="shield" size={12} />
                {!sessionId
                  ? "未取得当前会话 ID，无法直接导入；可以导出 JSON 后在 DeepSeek Flow 中导入。"
                  : dsfUnavailable
                    ? "当前会话检测不到 DeepSeek Flow，导入已禁用；可刷新状态重试，或先导出 JSON 后在 Flow Studio 中导入。"
                    : !dsfReady
                      ? "正在检查当前会话的 DeepSeek Flow；确认可用后才会启用导入。"
                      : existingFlow
                      ? existingActive
                        ? "当前流程已在会话中激活；重新导入会原地更新同一流程并保持激活，不会创建重复项。"
                        : "同 id 流程已在当前会话但未激活；导入会更新并激活它。"
                      : "导入只写入当前会话的 DeepSeek Flow，不改动团队仓库；同源同配置会复用同一流程 ID。"}
              </p>

              <details className="ob-bridge-how">
                <summary><Icon name="info" size={13} />导入后怎么运行？</summary>
                <div className="ob-bridge-how__body">
                  <p>DeepSeek Flow 负责编排、步骤文档与条件门求值；每个 Agent 步骤由当前会话的 Agent 按对应 STEP.md 执行。流程本身不会在后台自动跑任务。</p>
                  <ol>
                    <li>点会话顶部的「DeepSeek Flow」，确认流程与节点已出现（画布会保留生成的位置与条件分支）。</li>
                    <li>回到对话，调用 <code>flow_use</code> 激活本流程，或直接说“按这个流程执行…”。Agent 会读取 WORKFLOW.md 与 STEP.md；完整标准正文按需调用 <code>onboard_get</code>。</li>
                    {mode === "loop"
                      ? <li>复核节点最终只输出 <code>true</code> / <code>false</code>；编排时用 <code>flow_evaluate</code> 传入 <code>{'{"verify": <结果>}'}</code> 求值。false 进入修正并沿反馈边回到复核，最多 {preview.summary.maxIterations} 轮；到上限仍未通过时，如实报告未通过项。</li>
                      : <li>直通模式没有条件门；执行节点按 STEP.md 完成并自查后直接交付。若任务风险较高，切换到「门禁闭环」重新导入。</li>}
                  </ol>
                </div>
              </details>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function maxIterationsFromSummary(summary, mode, fallback) {
  if (mode !== "loop") return 0;
  return Number.isInteger(summary?.maxIterations) ? summary.maxIterations : fallback;
}
