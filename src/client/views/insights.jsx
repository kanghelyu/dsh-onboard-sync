import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { useModalFocus } from "../modal.js";
import { CopyButton, EmptyState, Skeleton, cx, formatRelative } from "../ui.jsx";
import { countUnit, getLanguage, t } from "../i18n.js";
import { localizeInsightsAnalysis, renderEnglishInsightsMarkdown } from "../host-insights-i18n.js";
const STATUS_ORDER = ["active", "read", "searched", "budget", "silent", "disabled"];
const STATUS_META = () => ({
  active: {
    label: t("已注入"),
    tone: "mint"
  },
  read: {
    label: t("仅读取"),
    tone: "cyan"
  },
  searched: {
    label: t("仅检索"),
    tone: "violet"
  },
  budget: {
    label: t("预算外"),
    tone: "amber"
  },
  silent: {
    label: t("尚未用到"),
    tone: "slate"
  },
  disabled: {
    label: t("已停用"),
    tone: "slate"
  }
});
const DONUT_COLORS = {
  active: "var(--ob-mint)",
  read: "var(--ob-cyan)",
  searched: "var(--ob-violet)",
  budget: "var(--ob-amber)",
  silent: "var(--ob-ink-3)",
  disabled: "var(--ob-ink-4)"
};
const KIND_ICON = {
  injection: "injection",
  tool_get: "file",
  tool_search: "search",
  tool_list: "list"
};
const GAP_ICON = {
  "no-standards": "library",
  "missing-owner": "user",
  "missing-checks": "check",
  "matching-without-workspace": "target",
  duplicate: "copy",
  conflict: "alert",
  "search-miss": "search",
  budget: "target",
  "manual-never-read": "eye"
};
const GAP_TONE_ICON = {
  info: "info",
  warn: "alert",
  error: "close",
  good: "check"
};
const ACTIVATION_LABEL = () => ({
  always: t("常驻"),
  matching: t("场景命中"),
  manual: t("按需检索")
});
function fmt(value) {
  const number = Number(value) || 0;
  return number.toLocaleString("en-US");
}
function errorText(error, fallback = t("操作未完成，请稍后重试。")) {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}
function relativeTime(value, now, fallback = "—") {
  if (!value) return fallback;
  return formatRelative(value, now);
}
function lastTouched(row) {
  const values = [row.lastInjectedAt, row.lastReadAt, row.lastSearchAt, row.lastOmittedAt].filter(Boolean);
  if (!values.length) return null;
  return values.sort((a, b) => String(b).localeCompare(String(a)))[0];
}
function downloadMarkdown(filename, text) {
  const blob = new Blob([text], {
    type: "text/markdown;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "onboard-insights.md";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function CoverageDonut({
  coverage
}) {
  const total = Number(coverage?.total) || 0;
  const reached = (Number(coverage?.active) || 0) + (Number(coverage?.read) || 0) + (Number(coverage?.searched) || 0);
  const percent = total ? Math.round(reached / total * 100) : 0;
  const size = 228;
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = STATUS_ORDER.map(key => {
    const value = Number(coverage?.[key]) || 0;
    if (!value || !total) return null;
    const length = value / total * circumference;
    const segment = <circle key={key} cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={DONUT_COLORS[key]} strokeWidth={stroke} strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference - Math.max(0, length - 1.5)}`} strokeDashoffset={-offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />;
    offset += length;
    return segment;
  });
  return <div className="ob-ins-donut" role="img" aria-label={t("规范触达覆盖 {{v0}}%：{{v1}} / {{v2}} 条规范已被注入、读取或检索命中", {
    v0: percent,
    v1: reached,
    v2: total
  })}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={stroke} />
        {segments}
      </svg>
      <div className="ob-ins-donut__center" aria-hidden="true">
        <strong>{percent}<small>%</small></strong>
        <span>{t("规范被触达")}</span>
        <em>{fmt(reached)} / {fmt(total)}{countUnit(total, " 条", "standard", "standards")}</em>
      </div>
    </div>;
}
function TrendChart({
  daily,
  hasActivity
}) {
  const days = Array.isArray(daily) && daily.length ? daily : [];
  const max = Math.max(1, ...days.map(day => Math.max(Number(day.promptRenders) || 0, Number(day.toolCalls) || 0)));
  const totalRenders = days.reduce((sum, day) => sum + (Number(day.promptRenders) || 0), 0);
  const totalTools = days.reduce((sum, day) => sum + (Number(day.toolCalls) || 0), 0);
  if (!days.length) {
    return <EmptyState icon="activity" title={t("暂无趋势数据")} description={t("发起真实会话后，这里会出现最近 14 天的节奏。")} />;
  }
  return <div className={cx("ob-ins-chart", !hasActivity && "is-idle")} role="group" aria-label={t("最近 14 天使用趋势：提示词渲染 {{v0}} 次，工具调用 {{v1}} 次", {
    v0: totalRenders,
    v1: totalTools
  })}>
      <div className="ob-ins-chart__y" aria-hidden="true">
        <span>{max}</span>
        <span>{Math.round(max / 2)}</span>
        <span>0</span>
      </div>
      <div className="ob-ins-chart__plot">
        <div className="ob-ins-chart__grid" aria-hidden="true"><i /><i /><i /></div>
        <div className="ob-ins-chart__bars">
          {days.map(day => {
          const renders = Number(day.promptRenders) || 0;
          const tools = Number(day.toolCalls) || 0;
          return <div key={day.date} className={cx("ob-ins-day", !renders && !tools && "is-empty")} role="img" title={t("{{v0}} · 注入 {{v1}} 次 · 工具 {{v2}} 次", {
            v0: day.date,
            v1: renders,
            v2: tools
          })} aria-label={t("{{v0}}：注入 {{v1}} 次，工具调用 {{v2}} 次", {
            v0: day.date,
            v1: renders,
            v2: tools
          })} data-ins-day={day.date}>
                <div className="ob-ins-day__bars" aria-hidden="true">
                  <i className={cx("ob-ins-bar", "ob-ins-bar--render", !renders && "is-zero")} style={{
                height: renders ? `${Math.max(9, Math.round(renders / max * 100))}%` : "3px"
              }} />
                  <i className={cx("ob-ins-bar", "ob-ins-bar--tool", !tools && "is-zero")} style={{
                height: tools ? `${Math.max(9, Math.round(tools / max * 100))}%` : "3px"
              }} />
                </div>
                <span>{day.label}</span>
              </div>;
        })}
        </div>
      </div>
    </div>;
}
function describeRecent(entry, titleById) {
  const ids = Array.isArray(entry.ids) ? entry.ids.filter(Boolean) : [];
  const titles = ids.slice(0, 2).map(id => titleById.get(id) || id);
  const more = ids.length > 2 ? t(" 等 {{v0}} 条", {
    v0: ids.length
  }) : "";
  if (entry.kind === "injection") {
    return t("注入 {{v0}} 条规范 · {{v1}} 字{{v2}}{{v3}}", {
      v0: ids.length,
      v1: fmt(entry.chars),
      v2: entry.truncated ? t(" · 被预算截断") : "",
      v3: entry.omitted ? t(" · 挤出 {{v0}} 条", {
        v0: entry.omitted
      }) : ""
    });
  }
  if (entry.kind === "tool_search") {
    if (entry.hits) return t("命中 {{v0}} 条{{v1}}", {
      v0: entry.hits,
      v1: titles.length ? `${getLanguage() === "en" ? ": " : "："}${titles.join(getLanguage() === "en" ? ", " : "、")}${more}` : ""
    });
    return t("未命中{{v0}}", {
      v0: entry.miss ? t(" · 出现 1 次检索缺口") : ""
    });
  }
  if (entry.kind === "tool_get") {
    return ids.length ? t("读取：{{v0}}{{v1}}", {
      v0: titles[0] || ids[0],
      v1: more
    }) : t("读取规范全文");
  }
  if (entry.kind === "tool_list") {
    return t("列出当前可见的 {{v0}} 条规范索引", {
      v0: fmt(entry.count)
    });
  }
  return entry.kindLabel || t("观测事件");
}
export function InsightsView({
  data,
  now,
  call,
  pushToast,
  navigate,
  openStandard,
  portalRootRef
}) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [busy, setBusy] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetError, setResetError] = useState("");
  const mountedRef = useRef(true);
  const seqRef = useRef(0);
  const busyRef = useRef("");
  const modalRef = useRef(null);
  const cancelRef = useRef(null);
  const nowValue = now || Date.now();
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);
  const loadInsights = useCallback(async ({
    quiet = false
  } = {}) => {
    const seq = ++seqRef.current;
    if (!quiet) setLoading(true);
    try {
      const result = await call("insights");
      if (!mountedRef.current || seq !== seqRef.current) return {
        stale: true
      };
      setAnalysis(result?.analysis || null);
      setError("");
      return {
        ok: true,
        analysis: result?.analysis || null
      };
    } catch (caught) {
      if (!mountedRef.current || seq !== seqRef.current) return {
        stale: true
      };
      setError(errorText(caught, t("无法读取团队洞察，请检查插件状态后重试。")));
      return {
        ok: false,
        error: caught
      };
    } finally {
      if (mountedRef.current && seq === seqRef.current) setLoading(false);
    }
  }, [call]);
  useEffect(() => {
    mountedRef.current = true;
    loadInsights();
    return () => {
      mountedRef.current = false;
    };
  }, [loadInsights]);
  const dataSig = `${data?.status?.revision || ""}|${data?.status?.lastSuccessAt || ""}|${data?.repository?.key || ""}|${data?.standards?.length ?? ""}`;
  const dataSigRef = useRef(null);
  useEffect(() => {
    if (dataSigRef.current === null) {
      dataSigRef.current = dataSig;
      return;
    }
    if (dataSigRef.current !== dataSig) {
      dataSigRef.current = dataSig;
      loadInsights({
        quiet: true
      });
    }
  }, [dataSig, loadInsights]);
  useEffect(() => {
    let cancelled = false;
    if (!analysis) {
      setMarkdown("");
      return undefined;
    }
    // The host export is always Chinese; in English mode the copy/download
    // text must be English too, so render it from the localized analysis.
    const english = renderEnglishInsightsMarkdown(analysis);
    if (english) {
      setMarkdown(english);
      return undefined;
    }
    call("insightsExport").then(result => {
      if (!cancelled) setMarkdown(result?.markdown || "");
    }).catch(() => {
      if (!cancelled) setMarkdown("");
    });
    return () => {
      cancelled = true;
    };
  }, [analysis, call]);
  const closeReset = useCallback(() => {
    if (busyRef.current === "reset") return;
    setConfirmReset(false);
    setResetError("");
  }, []);
  useModalFocus({
    containerRef: modalRef,
    initialFocusRef: cancelRef,
    onClose: closeReset,
    active: confirmReset,
    id: "ob-ins-modal"
  });
  async function handleRefresh() {
    if (busy) return;
    setBusy("refresh");
    try {
      // Always go through loadInsights(): it advances seqRef so a quiet reload
      // that was already in flight can never overwrite this newer response.
      const outcome = await loadInsights({
        quiet: true
      });
      if (outcome.stale) return;
      if (!outcome.ok) throw outcome.error || new Error(t("刷新失败，请稍后重试。"));
      pushToast({
        kind: "success",
        title: t("洞察数据已刷新"),
        message: t("已从本机观测台账重新聚合覆盖、趋势与缺口。")
      });
    } catch (caught) {
      setError(errorText(caught));
      pushToast({
        kind: "error",
        title: t("刷新洞察失败"),
        message: errorText(caught)
      });
    } finally {
      setBusy("");
    }
  }
  async function handleExport() {
    if (busy) return;
    setBusy("export");
    try {
      const result = await call("insightsExport");
      const text = renderEnglishInsightsMarkdown(analysis) ?? result?.markdown ?? "";
      if (!text) throw new Error(t("导出内容为空，请先刷新洞察。"));
      downloadMarkdown(result?.filename || "onboard-insights.md", text);
      pushToast({
        kind: "success",
        title: t("洞察报告已导出"),
        message: t("Markdown 已下载到本机，可直接贴进周报或评审。")
      });
    } catch (caught) {
      pushToast({
        kind: "error",
        title: t("导出失败"),
        message: errorText(caught)
      });
    } finally {
      setBusy("");
    }
  }
  async function handleResetSubmit(event) {
    event.preventDefault();
    if (busy === "reset") return;
    setBusy("reset");
    setResetError("");
    // Invalidate every read that started before the confirmation. A slow
    // pre-reset response must not land on the page after the reset succeeds.
    seqRef.current += 1;
    try {
      const result = await call("insightsReset");
      if (!mountedRef.current) return;
      // The mutation is authoritative even if a background read started while
      // it was pending; bump again so those older responses are ignored.
      seqRef.current += 1;
      setAnalysis(result?.analysis || null);
      setMarkdown("");
      setLoading(false);
      setConfirmReset(false);
      pushToast({
        kind: "success",
        title: t("洞察数据已重置"),
        message: t("本机观测计数已清空，起点重置为现在；规范与快照不受影响。")
      });
      // Cross-check with a fresh server read. loadInsights() takes yet another
      // sequence number; only its response (or a still newer user action) may
      // replace the reset analysis adopted above.
      void loadInsights({
        quiet: true
      });
      // A reset only clears the local observation ledger. Calling the shell's
      // sync `refresh` here would make an offline GitHub round-trip and touch
      // the cache timestamps, contradicting the promise that only this
      // ledger changed. The shell's 3s status poll refreshes surrounding
      // counters; this view already adopts the reset analysis from the RPC.
    } catch (caught) {
      setResetError(errorText(caught, t("重置失败，当前洞察数据已保留，请稍后重试。")));
    } finally {
      if (mountedRef.current) setBusy("");
    }
  }
  const titleById = useMemo(() => {
    const map = new Map();
    for (const row of analysis?.standards || []) map.set(row.id, row.title);
    return map;
  }, [analysis]);
  const repoLabel = (() => {
    const fullName = data?.repository?.fullName || data?.repositoryFullName || (data?.repository?.owner && data?.repository?.repo ? `${data.repository.owner}/${data.repository.repo}` : "");
    if (fullName) return fullName;
    if (data?.repository?.key) return String(data.repository.key).split("@")[0];
    return t("当前团队仓库");
  })();
  const repoRev = data?.status?.revision || data?.cache?.revision || "";
  const total = analysis?.coverage?.total ?? 0;
  const reached = (analysis?.coverage?.active ?? 0) + (analysis?.coverage?.read ?? 0) + (analysis?.coverage?.searched ?? 0);
  const totals = analysis?.totals || {};
  const coverage = analysis?.coverage || {};
  const ready = !loading && (analysis !== null || Boolean(error));
  const pageHead = <header className="ob-pagehead ob-ins-head">
      <div>
        <span className="ob-eyebrow">
          <span className="ob-eyebrow__dot" />
          TEAM INSIGHTS
          <span className="ob-eyebrow__slash">/</span>{t("让标准被看见")}</span>
        <h2 className="ob-pagehead__title">{t("团队洞察")}</h2>
        <p className="ob-pagehead__desc">{t("从真实的上下文注入与工具调用里，读懂哪些规范正在抵达 Agent、哪些还沉在仓库里。 所有统计只留在这台设备，只记录计数、规范 ID 与工作区标签。")}</p>
      </div>
      <div className="ob-pagehead__side ob-ins-head__side">
        <span className="ob-chip ob-ins-chip"><Icon name="repo" size={13} />{repoLabel}</span>
        <span className="ob-chip ob-ins-chip ob-ins-chip--privacy"><Icon name="shield" size={13} />{t("本机统计 · 不含提示词正文")}</span>
      </div>
    </header>;
  if (loading && !analysis) {
    return <div className="ob-page ob-ins" data-ins-ready="false" aria-busy="true">
        {pageHead}
        <div className="ob-ins-hero ob-ins-hero--loading" aria-hidden="true">
          <div className="ob-ins-hero__copy">
            <Skeleton className="ob-ins-sk ob-ins-sk--kicker" />
            <Skeleton className="ob-ins-sk ob-ins-sk--title" />
            <Skeleton className="ob-ins-sk ob-ins-sk--line" />
            <Skeleton className="ob-ins-sk ob-ins-sk--line ob-ins-sk--short" />
            <div className="ob-ins-hero__actions"><Skeleton className="ob-ins-sk ob-ins-sk--btn" /><Skeleton className="ob-ins-sk ob-ins-sk--btn" /><Skeleton className="ob-ins-sk ob-ins-sk--btn" /></div>
          </div>
          <div className="ob-ins-hero__viz"><Skeleton className="ob-ins-sk ob-ins-sk--donut" /></div>
        </div>
        <div className="ob-ins-stats" aria-hidden="true">
          {[0, 1, 2, 3].map(index => <Skeleton key={index} className="ob-ins-sk ob-ins-sk--stat" />)}
        </div>
        <Skeleton className="ob-ins-sk ob-ins-sk--panel" />
      </div>;
  }
  if (!analysis) {
    return <div className="ob-page ob-ins" data-ins-ready="true">
        {pageHead}
        <div className="ob-card ob-ins-error" role="alert">
          <EmptyState icon="alert" title={t("团队洞察暂时不可用")} description={error || t("无法读取本机洞察数据。")} action={<button type="button" className="ob-btn ob-btn--outline" onClick={() => loadInsights()} data-ins-action="retry"><Icon name="refresh" size={14} />{t("重试")}</button>} />
        </div>
      </div>;
  }
  // The host sends human-readable insights copy in Chinese; localize a view
  // copy at render time (English only, identity elsewhere). Team content such
  // as standard titles, ids, paths and timestamps is left untouched.
  const localized = localizeInsightsAnalysis(analysis);
  const gapList = localized.gaps || [];
  const suggestions = localized.suggestions || [];
  const recent = localized.recent || [];
  const workspaces = localized.workspaces || [];
  const injectedStandards = Number(coverage?.injectedStandards) || 0;
  const maxWorkspaceRenders = Math.max(1, ...workspaces.map(item => Number(item.renders) || 0));
  const portalTarget = portalRootRef?.current || null;
  let modalNode = null;
  if (confirmReset) {
    modalNode = <div className="ob-amodal ob-ins-modal" data-ob-layer="ins-reset">
        <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeReset} />
        <form ref={modalRef} className="ob-amodal__dialog ob-ins-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ob-ins-modal-title" aria-describedby="ob-ins-modal-desc" tabIndex={-1} onSubmit={handleResetSubmit}>
          <header className="ob-amodal__head">
            <span className="ob-amodal__glyph is-danger"><Icon name="reset" size={20} /></span>
            <div className="ob-amodal__title">
              <div className="ob-card__kicker">{t("RESET / 重置本机洞察")}</div>
              <h3 id="ob-ins-modal-title">{t("重置本机洞察数据？")}</h3>
            </div>
            <button type="button" className="ob-iconbtn" aria-label={t("关闭对话框")} onClick={closeReset} disabled={busy === "reset"}>
              <Icon name="close" size={16} />
            </button>
          </header>
          <p id="ob-ins-modal-desc" className="ob-amodal__desc">{t("将清空本机累计的注入次数、工具调用、覆盖状态与 14 天趋势，并把观测起点设为现在。 不会修改规范、同步缓存、快照或 GitHub 仓库；此操作不可撤销。若写入失败，当前洞察数据会保留，可稍后重试。")}</p>
          {resetError && <p className="ob-ins-dialog__error" role="alert"><Icon name="alert" size={14} />{resetError}</p>}
          <div className="ob-amodal__actions">
            <button ref={cancelRef} type="button" className="ob-btn ob-btn--outline" onClick={closeReset} disabled={busy === "reset"} data-ins-action="cancel-reset">{t("先不重置")}</button>
            <button type="submit" className="ob-btn ob-btn--danger" disabled={busy === "reset"} data-ins-action="confirm-reset">
              <Icon name={busy === "reset" ? "refresh" : "reset"} size={14} className={busy === "reset" ? "ob-spin" : ""} />
              {busy === "reset" ? t("重置中…") : t("重置洞察")}
            </button>
          </div>
        </form>
      </div>;
  }
  return <div className="ob-page ob-ins" data-ins-ready="true" data-ins-activity={localized.hasActivity ? "true" : "false"}>
      {pageHead}

      {error && <div className="ob-ins-alert" role="alert">
          <Icon name="alert" size={15} />
          <span>{error}</span>
          <button type="button" className="ob-ins-alert__retry" onClick={() => loadInsights()}>{t("重试")}</button>
        </div>}

      <section className="ob-ins-hero" aria-labelledby="ob-ins-hero-title">
        <div className="ob-ins-hero__bg" aria-hidden="true"><i /><i /><i /></div>
        <div className="ob-ins-hero__copy">
          <span className="ob-ins-kicker"><i />{t("观察 · 学习 · 改进")}</span>
          <h2 id="ob-ins-hero-title">{t("让每一条标准，")}<em>{t("都被看见。")}</em></h2>
          <p>{t("把“写下来”变成“真的用上”。洞察只从真实发生的上下文注入与工具调用里学习，帮你找到被低估的规范、被挤出的约束和值得补充的主题。")}</p>
          <div className="ob-ins-hero__meta">
            <span><Icon name="clock" size={13} />{t("观测起点 ")}{relativeTime(localized.since, nowValue, t("刚刚"))}</span>
            <span><Icon name="activity" size={13} />{t("最近更新 ")}{relativeTime(localized.updatedAt, nowValue, "—")}</span>
            {repoRev && <span><Icon name="hash" size={13} />{t("规范版本 ")}{String(repoRev).slice(0, 8)}</span>}
          </div>
          <div className="ob-ins-hero__actions">
            <button type="button" className="ob-ins-act ob-ins-act--primary" onClick={handleRefresh} disabled={busy === "refresh"} data-ins-action="refresh">
              <Icon name="refresh" size={14} className={busy === "refresh" ? "ob-spin" : ""} />{busy === "refresh" ? t("刷新中…") : t("刷新数据")}
            </button>
            <button type="button" className="ob-ins-act ob-ins-act--ghost" onClick={handleExport} disabled={busy === "export"} data-ins-action="export">
              <Icon name="download" size={14} className={busy === "export" ? "ob-spin" : ""} />{busy === "export" ? t("导出中…") : t("导出 Markdown")}
            </button>
            {markdown ? <CopyButton text={markdown} label={t("复制 Markdown")} onToast={pushToast} className="ob-ins-act ob-ins-act--ghost ob-ins-copy" /> : <button type="button" className="ob-ins-act ob-ins-act--ghost" disabled><Icon name="copy" size={14} />{t("复制 Markdown")}</button>}
            <button type="button" className="ob-ins-act ob-ins-act--ghost ob-ins-reset" onClick={() => {
            setResetError("");
            setConfirmReset(true);
          }} disabled={Boolean(busy)} data-ins-action="reset">
              <Icon name="reset" size={14} />{t("重置数据")}
            </button>
          </div>
        </div>
        <div className="ob-ins-hero__viz">
          <CoverageDonut coverage={{
          ...coverage,
          total
        }} />
          <ul className="ob-ins-legend" aria-label={t("规范覆盖主渠道分布（互斥归类）")}>
            {STATUS_ORDER.map(key => <li key={key} data-ins-legend={key}>
                <i style={{
              background: DONUT_COLORS[key]
            }} aria-hidden="true" />
                <span>{STATUS_META()[key].label}</span>
                <b>{fmt(coverage?.[key] || 0)}</b>
              </li>)}
          </ul>
        </div>
      </section>

      {!localized.hasActivity && <section className="ob-ins-first" aria-label={t("开始积累观测")}>
          <span className="ob-ins-first__glyph"><Icon name="sparkle" size={20} /></span>
          <div className="ob-ins-first__copy">
            <strong>{t("第一手数据，来自一次真实使用")}</strong>
            <p>{t("预览不会计入。发起一次带团队规范的真实会话，或让 Agent 调用 onboard_list / onboard_get / onboard_search，这里就会亮起来。")}</p>
          </div>
          <div className="ob-ins-first__actions">
            <button type="button" className="ob-btn ob-btn--mint" onClick={() => navigate && navigate("injection")}><Icon name="injection" size={14} />{t("去注入实验室")}</button>
            <button type="button" className="ob-btn ob-btn--ghost" onClick={handleRefresh} disabled={busy === "refresh"}><Icon name="refresh" size={14} />{t("重新读取")}</button>
          </div>
        </section>}

      <div className="ob-ins-stats">
        <article className="ob-ins-stat" data-ins-stat="renders">
          <div className="ob-ins-stat__top"><span className="ob-ins-stat__icon is-mint"><Icon name="injection" size={17} /></span><span className="ob-ins-stat__index">{t("01 / 渲染")}</span></div>
          <strong className="ob-ins-stat__value">{fmt(totals.promptRenders)}</strong>
          <span className="ob-ins-stat__label">{t("提示词渲染")}</span>
          <p className="ob-ins-stat__sub" data-ins-injected={injectedStandards}>{t("已注入 ")}{fmt(injectedStandards)}{t(" 条规范 · 占标准库 ")}{total ? Math.round(injectedStandards / total * 100) : 0}%</p>
        </article>
        <article className="ob-ins-stat" data-ins-stat="chars">
          <div className="ob-ins-stat__top"><span className="ob-ins-stat__icon is-cyan"><Icon name="target" size={17} /></span><span className="ob-ins-stat__index">{t("02 / 上下文")}</span></div>
          <strong className="ob-ins-stat__value">{fmt(totals.avgPromptChars)}<small>{t("字")}</small></strong>
          <span className="ob-ins-stat__label">{t("平均每次注入")}</span>
          <p className="ob-ins-stat__sub">{t("累计 ")}{fmt(totals.promptChars)}{t(" 字 · 预算截断 ")}{fmt(totals.truncatedRenders)}{t(" 次")}</p>
        </article>
        <article className="ob-ins-stat" data-ins-stat="tools">
          <div className="ob-ins-stat__top"><span className="ob-ins-stat__icon is-violet"><Icon name="terminal" size={17} /></span><span className="ob-ins-stat__index">{t("03 / 工具调用")}</span></div>
          <strong className="ob-ins-stat__value">{fmt(totals.toolCalls)}</strong>
          <span className="ob-ins-stat__label">{t("工具调用")}</span>
          <p className="ob-ins-stat__sub">{t("读取 ")}{fmt(totals.toolGets)}{t(" · 检索 ")}{fmt(totals.toolSearches)}{t(" · 浏览 ")}{fmt(totals.toolLists)}</p>
        </article>
        <article className={cx("ob-ins-stat", gapList.length > 0 && "has-signal")} data-ins-stat="gaps">
          <div className="ob-ins-stat__top"><span className="ob-ins-stat__icon is-amber"><Icon name="alert" size={17} /></span><span className="ob-ins-stat__index">{t("04 / 信号")}</span></div>
          <strong className="ob-ins-stat__value">{fmt(gapList.length)}</strong>
          <span className="ob-ins-stat__label">{t("待关注信号")}</span>
          <p className="ob-ins-stat__sub">{t("被预算挤出 ")}{fmt(totals.omitted)}{t(" 次 · 检索未命中 ")}{fmt(totals.searchMisses)}{t(" 次")}</p>
        </article>
      </div>

      <div className={cx("ob-ins-grid", workspaces.length > 6 && "ob-ins-grid--many")}>
        <section className="ob-card ob-ins-panel ob-ins-trend" aria-labelledby="ob-ins-trend-title">
          <header className="ob-ins-panel__head">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">{t("14-DAY PULSE / 使用节奏")}</span>
              <h3 id="ob-ins-trend-title">{t("14 天使用趋势")}</h3>
            </div>
            <div className="ob-ins-key" aria-hidden="true">
              <span><i className="is-mint" />{t("提示词渲染")}</span>
              <span><i className="is-cyan" />{t("工具调用")}</span>
            </div>
          </header>
          <TrendChart daily={localized.daily} hasActivity={localized.hasActivity} />
        </section>

        <section className="ob-card ob-ins-panel ob-ins-workspaces" aria-labelledby="ob-ins-workspaces-title">
          <header className="ob-ins-panel__head">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">{t("WORKSPACES / 工作区热度")}</span>
              <h3 id="ob-ins-workspaces-title">{t("工作区热度")}</h3>
            </div>
            <span className="ob-ins-panel__count">{workspaces.length}<small>{countUnit(workspaces.length, " 个", " workspace", " workspaces")}</small></span>
          </header>
          {workspaces.length ? <ul className="ob-ins-works">
              {workspaces.map(workspace => <li key={workspace.cwd || workspace.label} data-ins-workspace={workspace.label}>
                  <div className="ob-ins-works__top">
                    <span className="ob-ins-works__name"><Icon name="repo" size={13} />{workspace.label}</span>
                    <span className="ob-ins-works__nums"><b>{fmt(workspace.renders)}</b>{countUnit(workspace.renders, " 次 · ", " render · ", " renders · ")}{fmt(workspace.chars)}{t(" 字")}</span>
                  </div>
                  <div className="ob-ins-works__track" aria-hidden="true"><i style={{
                width: `${Math.max(6, Math.round((Number(workspace.renders) || 0) / maxWorkspaceRenders * 100))}%`
              }} /></div>
                  <span className="ob-ins-works__meta">{workspace.cwd ? workspace.cwd : t("标准化工作区")}{t(" · 最近 ")}{relativeTime(workspace.lastAt, nowValue, "—")}</span>
                </li>)}
            </ul> : <EmptyState icon="repo" title={t("还没有工作区记录")} description={t("当你在某个项目里真实触发规范注入后，这里会显示各工作区的使用热度。")} />}
        </section>
      </div>

      <section className="ob-card ob-ins-panel ob-ins-cover" aria-labelledby="ob-ins-cover-title">
        <header className="ob-ins-panel__head ob-ins-cover__head">
          <div>
            <span className="ob-eyebrow ob-eyebrow--muted">{t("COVERAGE MAP / 标准覆盖")}</span>
            <h3 id="ob-ins-cover-title">{t("规范覆盖地图")}</h3>
          </div>
          <div className="ob-ins-cover__summary">
            <span><i className="is-mint" />{t("已注入 ")}<b>{fmt(coverage.active || 0)}</b></span>
            <span><i className="is-cyan" />{t("仅读取 ")}<b>{fmt(coverage.read || 0)}</b></span>
            <span><i className="is-violet" />{t("仅检索 ")}<b>{fmt(coverage.searched || 0)}</b></span>
            <span className="ob-ins-cover__reached">{t("触达 ")}{reached} / {total}</span>
          </div>
        </header>
        {localized.standards?.length ? <div className="ob-ins-table" role="table" aria-label={t("规范覆盖地图")}>
            <div className="ob-ins-table__head" role="row">
              <span role="columnheader">{t("规范")}</span>
              <span role="columnheader" className="ob-ins-col--act">{t("激活层")}</span>
              <span role="columnheader">{t("状态")}</span>
              <span role="columnheader" className="ob-ins-col--num">{t("注入")}</span>
              <span role="columnheader" className="ob-ins-col--num">{t("读取")}</span>
              <span role="columnheader" className="ob-ins-col--num">{t("检索")}</span>
              <span role="columnheader" className="ob-ins-col--num">{t("挤出")}</span>
              <span role="columnheader" className="ob-ins-col--last">{t("最近触达")}</span>
            </div>
            {localized.standards.map(row => {
          const title = row.title || row.id;
          return <div className="ob-ins-table__row" role="row" key={row.id} data-ins-standard={row.id} data-ins-status={row.status}>
                  <span role="cell" className="ob-ins-std">
                    {typeof openStandard === "function" ? <button type="button" className="ob-ins-std__link" onClick={() => openStandard(row.id)} title={t("打开规范：{{v0}}", {
                v0: title
              })}>
                        <strong>{title}</strong><Icon name="arrowUpRight" size={12} />
                      </button> : <strong>{title}</strong>}
                    <code>{row.id}</code>
                  </span>
                  <span role="cell" className="ob-ins-col--act"><span className="ob-ins-activation">{ACTIVATION_LABEL()[row.activation] || row.activation || t("按需检索")}</span></span>
                  <span role="cell"><span className={cx("ob-ins-pill", `is-${row.statusTone || "slate"}`)} title={row.statusDescription || ""}><i />{row.statusLabel || STATUS_META()[row.status]?.label || row.status}</span></span>
                  <span role="cell" className="ob-ins-col--num">{fmt(row.injections)}</span>
                  <span role="cell" className="ob-ins-col--num">{fmt(row.reads)}</span>
                  <span role="cell" className="ob-ins-col--num">{fmt(row.searchHits)}</span>
                  <span role="cell" className={cx("ob-ins-col--num", row.omissions > 0 && "is-warn")}>{fmt(row.omissions)}</span>
                  <span role="cell" className="ob-ins-col--last">{relativeTime(lastTouched(row), nowValue, "—")}</span>
                </div>;
        })}
          </div> : <EmptyState icon="library" title={t("还没有可统计的标准")} description={t("先同步团队规范仓库，这里会显示每一条规范被注入、读取和检索的情况。")} action={<button type="button" className="ob-btn ob-btn--outline" onClick={() => navigate && navigate("standards")}>{t("查看规范库")}</button>} />}
        <footer className="ob-ins-cover__foot">
          <Icon name="info" size={13} />{t("覆盖按主渠道互斥归类，优先级：已停用 → 已注入 → 仅读取 → 预算外 → 仅检索 → 尚未用到；同一标准仍可同时累计注入、读取与检索次数。被预算挤出的规范会优先出现在缺口信号里。")}</footer>
      </section>

      <div className="ob-ins-grid ob-ins-grid--lower">
        <section className="ob-card ob-ins-panel ob-ins-quality" aria-labelledby="ob-ins-quality-title">
          <header className="ob-ins-panel__head">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">{t("QUALITY SIGNALS / 质量信号")}</span>
              <h3 id="ob-ins-quality-title">{t("值得关注的地方")}</h3>
            </div>
            <span className="ob-ins-panel__count">{gapList.length}<small>{countUnit(gapList.length, " 条", " signal", " signals")}</small></span>
          </header>
          {gapList.length ? <>
              <ul className="ob-ins-gaps">
                {gapList.slice(0, 6).map((gap, index) => <li key={`${gap.kind || "gap"}-${index}`} className={cx("ob-ins-gap", `is-${gap.tone || "info"}`)} data-ins-gap={gap.kind || "gap"}>
                    <span className="ob-ins-gap__icon"><Icon name={GAP_ICON[gap.kind] || GAP_TONE_ICON[gap.tone] || "alert"} size={15} /></span>
                    <div>
                      <strong>{gap.title}</strong>
                      <p>{gap.detail}</p>
                    </div>
                  </li>)}
              </ul>
              {gapList.length > 6 && <p className="ob-ins-more">{t("还有 ")}{gapList.length - 6}{t(" 条信号未展开，可导出完整报告查看。")}</p>}
            </> : <EmptyState icon="shield" title={t("暂未发现质量缺口")} description={t("重复、冲突、预算挤出与检索未命中都会出现在这里。")} />}
        </section>

        <section className="ob-card ob-ins-panel ob-ins-suggests" aria-labelledby="ob-ins-suggests-title">
          <header className="ob-ins-panel__head">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">{t("NEXT MOVES / 下一步")}</span>
              <h3 id="ob-ins-suggests-title">{t("把洞察变成动作")}</h3>
            </div>
            <span className="ob-ins-panel__count">{suggestions.length}<small>{countUnit(suggestions.length, " 条", " next move", " next moves")}</small></span>
          </header>
          {suggestions.length ? <ul className="ob-ins-suggest">
              {suggestions.map(item => <li key={item.id} className={cx("ob-ins-suggest__item", `is-${item.tone || "info"}`)} data-ins-suggestion={item.id}>
                  <span className="ob-ins-suggest__glyph"><Icon name={item.tone === "good" ? "check" : item.tone === "error" ? "alert" : "sparkle"} size={15} /></span>
                  <div className="ob-ins-suggest__body">
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                    {item.action && <button type="button" className="ob-ins-suggest__go" onClick={() => navigate && navigate(item.action.view)}>
                        {item.action.label}<Icon name="arrowRight" size={13} />
                      </button>}
                  </div>
                </li>)}
            </ul> : <p className="ob-ins-more">{t("目前没有额外建议，继续保持真实的观测节奏。")}</p>}
        </section>
      </div>

      <section className="ob-card ob-ins-panel ob-ins-recent" aria-labelledby="ob-ins-recent-title">
        <header className="ob-ins-panel__head">
          <div>
            <span className="ob-eyebrow ob-eyebrow--muted">{t("RECENT / 最近观测")}</span>
            <h3 id="ob-ins-recent-title">{t("最近观测")}</h3>
          </div>
          <span className="ob-ins-panel__count">{fmt(localized.recent?.length || 0)}<small>{countUnit(localized.recent?.length || 0, " 条记录", " record", " records")}</small></span>
        </header>
        {recent.length ? <ol className="ob-ins-timeline">
            {recent.map((entry, index) => <li key={`${entry.at || "event"}-${index}`} className={cx("ob-ins-event", `is-${entry.kind || "event"}`)} data-ins-event={entry.kind || "event"}>
                <span className="ob-ins-event__glyph"><Icon name={KIND_ICON[entry.kind] || "activity"} size={15} /></span>
                <div className="ob-ins-event__body">
                  <div className="ob-ins-event__top">
                    <strong>{entry.kindLabel || t("观测事件")}</strong>
                    <time dateTime={entry.at || undefined}>{relativeTime(entry.at, nowValue, "—")}</time>
                  </div>
                  <p>{describeRecent(entry, titleById)}</p>
                  <span className="ob-ins-event__where"><Icon name="repo" size={12} />{entry.workspace || t("未归属工作区")}</span>
                </div>
              </li>)}
          </ol> : <EmptyState icon="activity" title={t("暂无观测数据")} description={t("真实会话的注入与 Agent 工具调用会被记在这里，预览不会计入。")} />}
      </section>

      <footer className="ob-ins-privacy">
        <span className="ob-ins-privacy__glyph"><Icon name="lock" size={15} /></span>
        <div>
          <strong>{t("隐私优先，默认本地")}</strong>
          <p>{t("只保存计数、规范 ID、工作区标签与时间戳；不保存提示词正文、检索词、会话内容或凭据。数据写入本机 insights.json，重置只影响这份洞察台账。")}</p>
        </div>
        <span className="ob-ins-privacy__limit">{t("最多 ")}{localized.limits?.maxRecent ?? 40}{t(" 条最近观测 · ")}{localized.limits?.maxDaily ?? 14}{t(" 天趋势")}</span>
      </footer>

      {modalNode ? portalTarget ? createPortal(modalNode, portalTarget) : modalNode : null}
    </div>;
}
