import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { CopyButton, EmptyState, Skeleton, cx, formatRelative } from "../ui.jsx";
import { countUnit, t } from "../i18n.js";
import { localizeDeliveryResponse } from "../host-delivery-i18n.js";
const VERDICT_ICON = {
  ok: "shield",
  warn: "alert",
  error: "alert"
};
const VERDICT_HEADLINE = () => ({
  ok: t("可以放心交给下一个人"),
  warn: t("能用，但有几处值得先看一眼"),
  error: t("还有拦路项，先别急着交付")
});
const STEP_STATE_LABEL = () => ({
  done: t("已完成"),
  todo: t("待完成"),
  attention: t("需关注")
});
const TONE_ICON = {
  ok: "check",
  warn: "alert",
  error: "close",
  muted: "minus"
};
const TONE_LABEL = () => ({
  ok: t("通过"),
  warn: t("提醒"),
  error: t("未通过"),
  muted: t("尚未启用")
});
const DOCTOR_TONE = {
  pass: "ok",
  warn: "warn",
  fail: "error"
};
// Used only until the Host's `onboard-release-…md` filename arrives.
const FALLBACK_REPORT_FILENAME = "onboard-release-report.md";
function errorText(error, fallback = t("操作未完成，请稍后重试。")) {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}
function fmt(value) {
  return (Number(value) || 0).toLocaleString("en-US");
}
function repoLabel(report) {
  const repo = report?.repository || {};
  if (!repo.owner || !repo.repo) return t("未配置仓库");
  return `${repo.owner}/${repo.repo}${repo.ref && repo.ref !== "auto" ? `@${repo.ref}` : ""}`;
}
function shortRev(value) {
  return value ? String(value).slice(0, 10) : "—";
}
function downloadText(filename, content) {
  try {
    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename || FALLBACK_REPORT_FILENAME;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch {
    return false;
  }
}
function VerdictSeal({
  verdict,
  guide
}) {
  const tone = ["ok", "warn", "error"].includes(verdict?.tone) ? verdict.tone : "error";
  const label = verdict?.label || t("正在生成");
  const total = guide?.total || 4;
  const done = guide?.done || 0;
  return <div className={cx("ob-del-seal", `is-${tone}`)} role="img" aria-label={t("交付判定：{{v0}}；接入进度 {{v1}}/{{v2}} 步", {
    v0: label,
    v1: done,
    v2: total
  })}>
      <div className="ob-del-seal__halo" aria-hidden="true" />
      <div className="ob-del-seal__ring" aria-hidden="true" />
      <div className="ob-del-seal__core">
        <span className="ob-del-seal__kicker">{t("本机交付报告")}</span>
        <span className="ob-del-seal__icon"><Icon name={VERDICT_ICON[tone] || "shield"} size={28} /></span>
        <strong data-del-verdict-label>{label}</strong>
        <span className="ob-del-seal__sub">{t("交付判定")}</span>
        <em>{done} / {total}{t(" 步接入完成")}</em>
      </div>
      <i className="ob-del-seal__spark ob-del-seal__spark--a" aria-hidden="true" />
      <i className="ob-del-seal__spark ob-del-seal__spark--b" aria-hidden="true" />
      <i className="ob-del-seal__spark ob-del-seal__spark--c" aria-hidden="true" />
    </div>;
}
function GuideStep({
  step,
  isNext,
  busy,
  onRun
}) {
  const state = ["done", "attention", "todo"].includes(step.state) ? step.state : "todo";
  const IconName = state === "done" ? "check" : state === "attention" ? "alert" : String(step.index || 1);
  return <li className={cx("ob-del-step", `is-${state}`, isNext && "is-next")} data-del-step={step.key} data-del-step-state={state}>
      <div className="ob-del-step__rail">
        <span className="ob-del-step__num" aria-hidden="true">{state === "done" || state === "attention" ? <Icon name={IconName} size={15} /> : IconName}</span>
        <i aria-hidden="true" />
      </div>
      <div className="ob-del-step__body">
        <div className="ob-del-step__top">
          <span className="ob-del-step__kicker">{t("步骤 {{v0}}", { v0: String(step.index || "").padStart(2, "0") })}</span>
          <span className={cx("ob-del-step__state", `is-${state}`)}>{isNext ? t("下一步") : STEP_STATE_LABEL()[state]}</span>
        </div>
        <h4>{step.title}</h4>
        <p>{step.detail}</p>
        {step.action && <button type="button" className={cx("ob-btn ob-btn--sm", state === "done" ? "ob-btn--outline" : "ob-btn--mint")} disabled={busy} onClick={() => onRun(step)} data-del-action={`step-${step.key}`}>
            {busy ? <Icon name="refresh" size={13} className="ob-spin" /> : <Icon name={step.action.type === "sync" ? "refresh" : "arrowRight"} size={13} />}
            {step.action.label || (state === "done" ? t("查看") : t("去完成"))}
          </button>}
      </div>
    </li>;
}
function ChecklistItem({
  item
}) {
  const tone = ["ok", "warn", "error", "muted"].includes(item.tone) ? item.tone : "muted";
  return <li className={cx("ob-del-check", `is-${tone}`)} data-del-check={item.key} data-del-check-tone={tone}>
      <span className="ob-del-check__icon" aria-hidden="true"><Icon name={TONE_ICON[tone] || "minus"} size={14} /></span>
      <div className="ob-del-check__copy">
        <strong>{item.label}</strong>
        <p>{item.detail}</p>
      </div>
      <span className="ob-del-check__pill">{TONE_LABEL()[tone] || t("未完成")}</span>
    </li>;
}
export function DeliveryView({
  data,
  now,
  call,
  pushToast,
  navigate,
  onSync
}) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [busyStep, setBusyStep] = useState("");
  const [copiedHint, setCopiedHint] = useState("");
  const aliveRef = useRef(true);
  const mountedRef = useRef(true);
  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);else setLoading(true);
    try {
      const response = await call("deliveryReport");
      if (response?.ok === false) throw new Error(response.error || t("无法生成交付健康报告。"));
      if (!mountedRef.current) return;
      setResult(localizeDeliveryResponse(response));
      setError("");
    } catch (loadError) {
      if (!mountedRef.current) return;
      setError(errorText(loadError, t("无法生成交付健康报告，请稍后重试。")));
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [call]);
  useEffect(() => {
    mountedRef.current = true;
    aliveRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
      aliveRef.current = false;
    };
  }, [load]);
  const report = result?.report || null;
  const markdown = result?.markdown || "";
  const verdict = report?.verdict || {
    level: "blocked",
    label: t("需要处理"),
    tone: "error",
    summary: t("报告尚未生成。"),
    reasons: []
  };
  const guide = report?.guide || {
    steps: [],
    done: 0,
    total: 0,
    percent: 0,
    complete: false,
    next: null
  };
  const checklist = report?.checklist || [];
  const boundaries = report?.boundaries || [];
  const doctor = report?.doctor || {};
  const injection = report?.injection || {};
  const insights = report?.insights || {};
  const recipes = report?.recipes || {};
  const history = report?.history || {};
  const standards = report?.standards || {};
  const verdictReasons = Array.isArray(verdict.reasons) ? verdict.reasons : [];
  const nextStep = guide.steps.find(step => step.key === guide.next) || null;
  const doctorSummary = doctor.summary || null;
  const doctorTone = DOCTOR_TONE[doctor.overall] || "muted";
  const doctorLabel = doctor.overallLabel || (doctor.overall === "pass" ? t("全部通过") : doctor.overall === "warn" ? t("有需关注项") : doctor.overall === "fail" ? t("有未通过项") : t("尚未体检"));
  const coverage = insights.coverage || {};
  const insightTotals = insights.totals || {};
  const coveragePercent = coverage.total ? Math.round(((coverage.active || 0) + (coverage.read || 0) + (coverage.searched || 0)) / coverage.total * 100) : 0;
  const nextTitle = nextStep ? nextStep.title : t("全部步骤已完成");
  const suggestedActions = useMemo(() => {
    const actions = [];
    for (const step of guide.steps || []) {
      if (step.done || !step.action) continue;
      actions.push({
        key: `step-${step.key}`,
        label: step.action.label || step.title,
        detail: step.detail,
        view: step.action.view,
        type: step.action.type
      });
    }
    return actions.slice(0, 4);
  }, [guide.steps]);
  async function runStep(step) {
    if (!step || busyStep) return;
    const action = step.action || {};
    if (action.type === "sync") {
      if (!onSync) {
        pushToast({
          kind: "info",
          title: t("请在设置中同步"),
          message: t("打开设置并点击“立即同步”，完成后回到这里重新生成报告。")
        });
        return;
      }
      setBusyStep(step.key);
      try {
        await onSync();
        await load(true);
      } catch (syncError) {
        pushToast({
          kind: "error",
          title: t("同步未完成"),
          message: errorText(syncError)
        });
      } finally {
        setBusyStep("");
      }
      return;
    }
    if (action.view && navigate) navigate(action.view);
  }
  async function handleRefresh() {
    if (refreshing) return;
    await load(true);
  }
  async function handleDownload() {
    if (!markdown) {
      pushToast({
        kind: "error",
        title: t("报告尚未就绪"),
        message: t("请稍等片刻，或点“重新生成”后再下载。")
      });
      return;
    }
    const ok = downloadText(result?.filename || FALLBACK_REPORT_FILENAME, markdown);
    if (ok) pushToast({
      kind: "success",
      title: t("报告已开始下载"),
      message: t("Markdown 文件只写入本机下载目录，不会上传到任何服务。")
    });else pushToast({
      kind: "error",
      title: t("下载未开始"),
      message: t("当前环境没有允许创建下载；可以改用“复制报告 Markdown”。")
    });
  }
  async function handleCopyFallbackDone() {
    setCopiedHint(t("已复制"));
    setTimeout(() => setCopiedHint(""), 1800);
  }
  return <div className="ob-page ob-del" data-del-ready={report && !loading ? "true" : "false"} data-del-verdict={report ? verdict.level : ""} data-del-guide-done={guide.done ?? 0}>
      <div className="ob-pagehead">
        <div>
          <span className="ob-eyebrow"><span className="ob-eyebrow__dot" />RELEASE DELIVERY <span className="ob-eyebrow__slash">/</span>{t(" 交付健康")}</span>
          <h1>{t("交付健康")}</h1>
          <p>{t("把连接、注入、体检、配方、快照与团队洞察，收束成一份可以交给下一个人、也可以交给未来自己的报告。")}</p>
        </div>
        <div className="ob-del-headchips">
          <span className="ob-del-headchip"><Icon name="lock" size={13} />{t("本机即时生成")}</span>
          <span className="ob-del-headchip"><Icon name="shield" size={13} />{t("含边界与未自动化")}</span>
          <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleRefresh} disabled={loading || refreshing} data-del-action="refresh">
            <Icon name="refresh" size={14} className={refreshing ? "ob-spin" : ""} />{refreshing ? t("生成中…") : t("重新生成")}
          </button>
        </div>
      </div>

      {error && <div className="ob-del-alert" role="alert">
          <Icon name="alert" size={15} /><span>{error}</span>
          <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => load()}>{t("重试")}</button>
        </div>}

      {loading && !result ? <div className="ob-del-loading" aria-label={t("正在生成交付健康报告")}>
          <Skeleton className="ob-del-sk ob-del-sk--hero" />
          <Skeleton className="ob-del-sk ob-del-sk--steps" />
          <div className="ob-del-sk-grid"><Skeleton className="ob-del-sk ob-del-sk--panel" /><Skeleton className="ob-del-sk ob-del-sk--panel" /></div>
        </div> : !report ? <div className="ob-card ob-del-empty">
          <EmptyState icon="target" title={t("交付报告尚未生成")} description={t("报告完全在本机由当前状态生成，不会上传任何内容。请重试；如果仍然失败，先确认 Onboard Sync 已启用。")} action={<button type="button" className="ob-btn ob-btn--mint" onClick={() => load()}><Icon name="refresh" size={14} />{t("重新生成报告")}</button>} />
        </div> : <>
          <section className={cx("ob-del-hero", `is-${verdict.tone}`)} aria-labelledby="del-verdict-heading ob-del-hero-title">
            <div className="ob-del-hero__bg" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="ob-del-hero__copy">
              <span className="ob-del-kicker"><i />{t("带着把握交付 · 本机报告")}</span>
              <span id="del-verdict-heading" className="ob-sr-only">{t("交付判定：{{v0}}", { v0: verdict.label })}</span>
              <h2 id="ob-del-hero-title">{t("把“我感觉没问题”，")}<br />{t("变成一份")}<em>{t("可核对的交付健康。")}</em></h2>
              <p>{verdict.summary || t("报告由当前状态生成，信息不足以判定交付条件。")}</p>
              <div className="ob-del-hero__meta">
                <span><Icon name="clock" size={13} />{t("生成于 ")}{formatRelative(report.generatedAt, now)}</span>
                <span><Icon name="repo" size={13} />{repoLabel(report)}{report.repository?.revision ? ` · rev ${shortRev(report.repository.revision)}` : ""}</span>
                <span><Icon name="lock" size={13} />{t("仅在本机内存生成")}</span>
              </div>
              <div className="ob-del-hero__actions">
                <CopyButton text={markdown} label={t("复制报告 Markdown")} onToast={toast => {
              pushToast(toast);
              if (toast.kind === "success") handleCopyFallbackDone();
            }} className="ob-del-btn ob-del-btn--primary" />
                <button type="button" className="ob-del-btn ob-del-btn--ghost" onClick={handleDownload} data-del-action="download">
                  <Icon name="download" size={15} />{t("下载 .md")}</button>
                {nextStep ? <button type="button" className="ob-del-btn ob-del-btn--ghost" onClick={() => runStep(nextStep)} disabled={Boolean(busyStep)} data-del-action="next-step">
                    <Icon name={busyStep ? "refresh" : "arrowRight"} size={15} className={busyStep ? "ob-spin" : ""} />{t("下一步：")}{nextTitle}
                  </button> : <button type="button" className="ob-del-btn ob-del-btn--ghost" onClick={() => navigate && navigate("recipes")} data-del-action="next-step">
                    <Icon name="sparkle" size={15} />{t("查看我的配方")}</button>}
              </div>
            </div>
            <div className="ob-del-hero__seal">
              <VerdictSeal verdict={verdict} guide={guide} />
              <div className="ob-del-hero__sealcap">
                <span><i className={cx("is-dot", `is-${verdict.tone}`)} />{VERDICT_HEADLINE()[verdict.tone] || t("按清单逐项确认")}</span>
                <button type="button" className="ob-textbtn ob-textbtn--light" onClick={() => navigate && navigate("doctor")}>{t("查看体检详情 ")}<Icon name="arrowUpRight" size={12} /></button>
              </div>
            </div>
          </section>

          {verdictReasons.length > 0 && <section className={cx("ob-del-reasons", verdict.tone === "error" ? "is-error" : "is-warn")} aria-label={t("交付判定依据")}>
              <div className="ob-del-reasons__head">
                <span className="ob-del-reasons__icon"><Icon name={verdict.tone === "error" ? "alert" : "info"} size={17} /></span>
                <div>
                  <h3>{verdict.tone === "error" ? t("交付前，先处理这些拦路项") : t("交付前，先看这几条提醒")}</h3>
                  <p>{t("这些判断全部来自当前本机状态；处理之后点“重新生成”，判定会自动更新。")}</p>
                </div>
              </div>
              <ul>
                {verdictReasons.map((reason, index) => <li key={index}><span>{index + 1}</span>{reason}</li>)}
              </ul>
              {suggestedActions.length > 0 && <div className="ob-del-reasons__actions">
                  {suggestedActions.map(action => <button key={action.key} type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => {
            if (action.type === "sync") {
              const step = guide.steps.find(item => item.key === action.key.replace("step-", ""));
              runStep(step);
            } else navigate && navigate(action.view);
          }} disabled={Boolean(busyStep)}>
                      <Icon name="arrowRight" size={13} />{action.label}
                    </button>)}
                </div>}
            </section>}

          <div className="ob-del-stats">
            <div className={cx("ob-del-stat", `is-${verdict.tone}`)}>
              <span className="ob-del-stat__label"><Icon name="shield" size={13} />{t("交付判定")}</span>
              <strong>{verdict.label}</strong>
              <small>{verdictReasons.length ? t("{{v0}} 条{{v1}}待处理", {
              v0: verdictReasons.length,
              v1: verdict.tone === "error" ? t("拦路项") : t("提醒")
            }) : t("当前没有拦路项或提醒")}</small>
            </div>
            <div className="ob-del-stat">
              <span className="ob-del-stat__label"><Icon name="target" size={13} />{t("接入引导")}</span>
              <strong>{guide.done}<small> / {guide.total}{countUnit(guide.total, " 步", "step", "steps")}</small></strong>
              <small>{guide.complete ? t("四步接入已全部完成") : t("下一步：{{v0}}", {
              v0: nextTitle
            })}</small>
            </div>
            <div className="ob-del-stat">
              <span className="ob-del-stat__label"><Icon name="shield" size={13} />{t("健康体检")}</span>
              <strong>{doctorLabel}</strong>
              <small>{doctor.checkedAt ? t("更新于 {{v0}}", {
              v0: formatRelative(doctor.checkedAt, now)
            }) : t("尚未运行；交付前建议跑一次")}</small>
            </div>
            <div className="ob-del-stat">
              <span className="ob-del-stat__label"><Icon name="activity" size={13} />{t("团队洞察")}</span>
              <strong>{insights.hasActivity ? `${coveragePercent}%` : t("尚无记录")}<small>{insights.hasActivity ? t(" 覆盖") : ""}</small></strong>
              <small>{insights.hasActivity ? t("注入 {{v0}} 次 · 工具 {{v1}} 次", {
              v0: fmt(insightTotals.promptRenders),
              v1: fmt(insightTotals.toolCalls)
            }) : t("下一次真实组装与工具调用后开始累积")}</small>
            </div>
          </div>

          <section className="ob-card ob-del-guide" aria-labelledby="ob-del-guide-title">
            <header className="ob-del-sectionhead">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">{t("GUIDED SETUP / 四步接入")}</span>
                <h3 id="ob-del-guide-title">{t("从“装好了”到“可以交付”，只差这几步")}</h3>
                <p>{t("每一步都由当前状态实时推导，不写死勾选；注入报错、配方缺标准或体检需关注都会留在提醒态且不计完成，阻塞项直接拉低结论。")}</p>
              </div>
              <div className="ob-del-progress" aria-label={t("接入进度 {{v0}}/{{v1}}", {
            v0: guide.done,
            v1: guide.total
          })}>
                <div className="ob-del-progress__num"><strong>{guide.percent ?? 0}<small>%</small></strong><span>{guide.done} / {guide.total}{countUnit(guide.total, " 步", "step", "steps")}</span></div>
                <div className="ob-del-progress__bar"><i style={{
                width: `${Math.max(0, Math.min(100, guide.percent || 0))}%`
              }} /></div>
              </div>
            </header>
            {guide.steps.length ? <ol className="ob-del-steps">
                {guide.steps.map(step => <GuideStep key={step.key} step={step} isNext={step.key === guide.next} busy={busyStep === step.key} onRun={runStep} />)}
              </ol> : <EmptyState icon="list" title={t("暂时没有接入步骤")} description={t("报告里缺少引导数据；请刷新报告或检查 Onboard Sync 状态。")} />}
            {guide.steps.some(step => step.key === "recipe" && step.done) && <p className="ob-del-guide__hint"><Icon name="info" size={12} />{t("场景配方只影响自动注入；即使不启用配方，onboard_list / onboard_get / onboard_search 仍可检索全部启用规范。")}</p>}
          </section>

          <div className="ob-del-columns">
            <section className="ob-card ob-del-checks" aria-labelledby="ob-del-checks-title">
              <header className="ob-del-sectionhead ob-del-sectionhead--tight">
                <div>
                  <span className="ob-eyebrow ob-eyebrow--muted">{t("DELIVERY CHECKLIST / 交付清单")}</span>
                  <h3 id="ob-del-checks-title">{t("六件事，一项一项核对")}</h3>
                </div>
                <span className="ob-del-countchip">{checklist.filter(item => item.tone === "ok").length} / {checklist.length}{countUnit(checklist.length, " 项通过", "check passed", "checks passed")}</span>
              </header>
              {checklist.length ? <ul className="ob-del-checklist">
                  {checklist.map(item => <ChecklistItem key={item.key} item={item} />)}
                </ul> : <p className="ob-del-muted">{t("当前报告没有清单数据。")}</p>}
              <p className="ob-del-footnote"><Icon name="info" size={12} />{t("场景配方是可选增强：未激活不会单独阻断「可以交付」，但会保留为未完成步骤；已激活却缺标准或有提醒时同样不计完成。")}</p>
            </section>

            <div className="ob-del-side">
              <section className="ob-card ob-del-panel" aria-labelledby="ob-del-facts-title">
                <header className="ob-del-sectionhead ob-del-sectionhead--tight">
                  <div>
                    <span className="ob-eyebrow ob-eyebrow--muted">{t("LIVE FACTS / 当前事实")}</span>
                    <h3 id="ob-del-facts-title">{t("报告引用了什么")}</h3>
                  </div>
                </header>
                <dl className="ob-del-facts">
                  <div>
                    <dt><Icon name="repo" size={13} />{t("团队仓库")}</dt>
                    <dd><strong>{report.repository?.slug || t("未配置")}</strong><span>{report.repository?.revision ? `rev ${shortRev(report.repository.revision)}` : t("尚无快照")}</span></dd>
                  </div>
                  <div>
                    <dt><Icon name="library" size={13} />{t("标准与注入")}</dt>
                    <dd><strong>{standards.enabled ?? 0} / {standards.total ?? 0}{countUnit(standards.total ?? 0, " 条启用", "standard enabled", "standards enabled")}</strong><span>{injection.enabled ? injection.bound ? t("systemPrompt 已挂载") : t("尚未挂载 systemPrompt") : t("注入开关已关闭")}{t(" · 预算 ")}{fmt(injection.budget?.maxChars)} + {fmt(injection.budget?.contextualMaxChars)}{t(" 字")}</span></dd>
                  </div>
                  <div>
                    <dt><Icon name="layers" size={13} />{t("场景配方")}</dt>
                    <dd><strong>{recipes.applied ? t("「{{v0}}」生效中", {
                      v0: recipes.activeName || t("未命名")
                    }) : recipes.total ? t("已有 {{v0}} 个，尚未启用", {
                      v0: recipes.total
                    }) : t("还没有配方")}</strong><span>{injection.activeSessions ?? 0}{countUnit(injection.activeSessions ?? 0, " 个活动会话正在接收注入", " active session receiving injection", " active sessions receiving injection")}</span></dd>
                  </div>
                  <div>
                    <dt><Icon name="shield" size={13} />{t("健康体检")}</dt>
                    <dd><strong>{doctorLabel}</strong><span>{doctorSummary ? t("通过 {{v0}} · 提醒 {{v1}} · 未通过 {{v2}} · 跳过 {{v3}}", {
                      v0: doctorSummary.pass,
                      v1: doctorSummary.warn,
                      v2: doctorSummary.fail,
                      v3: doctorSummary.skip
                    }) : t("还没有体检记录，或上次结果只保留了结论")}</span></dd>
                  </div>
                  <div>
                    <dt><Icon name="history" size={13} />{t("快照与洞察")}</dt>
                    <dd><strong>{history.count ?? 0} / {history.limit ?? 24}{countUnit(history.limit ?? 24, " 份快照", "snapshot", "snapshots")}</strong><span>{insights.hasActivity ? t("洞察记录自 {{v0}}；覆盖 {{v1}}%", {
                      v0: insights.since ? formatRelative(insights.since, now) : "—",
                      v1: coveragePercent
                    }) : t("洞察尚无记录；仍可随时开始累积")}</span></dd>
                  </div>
                </dl>
              </section>

              <section className="ob-card ob-del-panel ob-del-boundaries" aria-labelledby="ob-del-boundaries-title">
                <header className="ob-del-sectionhead ob-del-sectionhead--tight">
                  <div>
                    <span className="ob-eyebrow ob-eyebrow--muted">{t("BOUNDARIES / 报告没有做什么")}</span>
                    <h3 id="ob-del-boundaries-title">{t("也把边界一起交付")}</h3>
                  </div>
                </header>
                <ul>
                  {boundaries.map((boundary, index) => <li key={index}><span><Icon name="check" size={11} /></span><p>{boundary}</p></li>)}
                </ul>
              </section>
            </div>
          </div>

          <section className="ob-card ob-del-raw" aria-labelledby="ob-del-raw-title">
            <header className="ob-del-sectionhead ob-del-sectionhead--tight">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">{t("MARKDOWN / 带走原文")}</span>
                <h3 id="ob-del-raw-title">{t("报告原文")}</h3>
                <p>{t("同一份 Markdown 就是复制与下载的内容；可以贴进发布说明、Issue 或交接文档。")}</p>
              </div>
              <div className="ob-del-raw__actions">
                <CopyButton text={markdown} label={t("复制 Markdown")} onToast={toast => {
              pushToast(toast);
              if (toast.kind === "success") handleCopyFallbackDone();
            }} className="ob-del-btn ob-del-btn--small" />
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleDownload}><Icon name="download" size={13} />{t("下载 .md")}</button>
              </div>
            </header>
            <details className="ob-del-raw__details">
                <summary><Icon name="file" size={14} />{t("展开报告 Markdown 原文 ")}<span>{result?.filename || FALLBACK_REPORT_FILENAME}</span></summary>
              <pre data-del-markdown>{markdown}</pre>
            </details>
          </section>

          <p className="ob-del-privacy"><Icon name="lock" size={13} />{t("报告只存在于本机内存；只有你主动复制或下载时，内容才会离开这个页面。不会上传到 Onboard Sync 的任何服务器。")}</p>
        </>}
    </div>;
}
