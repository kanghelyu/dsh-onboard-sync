import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { useModalFocus } from "../modal.js";
import {
  CopyButton,
  EmptyState,
  Skeleton,
  Toggle,
  cx,
  formatFullDate,
  formatRelative,
  shortSha
} from "../ui.jsx";

const STATUS_META = {
  pass: { label: "通过", icon: "check", tone: "mint" },
  warn: { label: "需关注", icon: "alert", tone: "amber" },
  fail: { label: "未通过", icon: "close", tone: "rose" },
  skip: { label: "跳过", icon: "minus", tone: "muted" }
};

const SECTION_ICONS = {
  connection: "globe",
  sync: "refresh",
  injection: "injection",
  authoring: "pen",
  history: "history",
  tools: "terminal",
  security: "shield"
};

const KIND_META = {
  baseline: { label: "基线快照", icon: "target", tone: "mint" },
  auto: { label: "自动同步", icon: "refresh", tone: "cyan" },
  manual: { label: "手动快照", icon: "save", tone: "cyan" },
  import: { label: "导入快照", icon: "download", tone: "amber" },
  "before-restore": { label: "恢复前存档", icon: "shield", tone: "amber" },
  current: { label: "当前状态", icon: "activity", tone: "mint" }
};

const FIELD_STATUS_LABEL = { added: "新增", removed: "移除", changed: "修改" };
const PRIORITY_LABEL = { core: "核心", recommended: "推荐", optional: "可选" };
const ACTIVATION_LABEL = { always: "常驻", matching: "场景命中", manual: "按需检索" };

function describeError(error, fallback = "操作未完成，请稍后重试。") {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}

function repoLabel(repository) {
  const owner = repository?.owner || repository?.fullName?.split("/")?.[0] || "";
  const name = repository?.repo || repository?.fullName?.split("/")?.[1] || "";
  return owner && name ? `${owner}/${name}` : "尚未绑定仓库";
}

function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatValue(value, empty = "（未设置）") {
  if (value === undefined || value === null || value === "") return empty;
  if (Array.isArray(value)) {
    if (value.length === 0) return empty;
    return value.map((item) => formatValue(item, "（空）")).join("、");
  }
  if (typeof value === "boolean") return value ? "是" : "否";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function downloadFile(filename, text, mime = "application/json") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "onboard-sync-export.json";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function kindMeta(entry) {
  const meta = KIND_META[entry?.kind] || { label: entry?.kindLabel || "快照", icon: "history", tone: "muted" };
  return { ...meta, label: entry?.kindLabel || meta.label };
}

function worstStatus(checks) {
  const list = Array.isArray(checks) ? checks : [];
  if (list.some((check) => check.status === "fail")) return "fail";
  if (list.some((check) => check.status === "warn")) return "warn";
  if (list.some((check) => check.status === "pass")) return "pass";
  return "skip";
}

function snapshotCount(entry) {
  return entry?.counts?.total ?? entry?.totalStandards ?? 0;
}

function DocDiffHunks({ path, body }) {
  const hunks = Array.isArray(body?.hunks) ? body.hunks : [];
  if (!hunks.length) {
    return <p className="ob-review-nodiff"><Icon name="info" size={13} />没有可展示的逐行正文差异。</p>;
  }
  return (
    <div className="ob-review-diff">
      <div className="ob-review-diff__bar">
        <span className="ob-review-diff__name"><Icon name="code" size={12} />BODY DIFF</span>
        <span className="ob-review-diff__meta">
          {body.fallback ? "保守整块差异" : `${hunks.length} 个片段`}
          {body.truncated ? " · 已截断" : ""}
        </span>
      </div>
      {hunks.map((hunk, hunkIndex) => (
        <div className="ob-review-hunk" key={hunkIndex}>
          <div className="ob-review-hunk__head">
            <span className="ob-review-hunk__path">{path}</span>
            <code>{hunk.header}</code>
          </div>
          <div className="ob-review-hunk__body" role="group" aria-label={`${path} 第 ${hunkIndex + 1} 个差异片段`}>
            {(hunk.lines || []).map((line, lineIndex) => {
              const kind = line.t === "+" ? "add" : line.t === "-" ? "del" : "ctx";
              return (
                <div className={cx("ob-review-line", `is-${kind}`)} key={lineIndex}>
                  <span className="ob-review-line__no" aria-hidden="true">{line.oldLine ?? ""}</span>
                  <span className="ob-review-line__no" aria-hidden="true">{line.newLine ?? ""}</span>
                  <span className="ob-review-line__sign" aria-hidden="true">{line.t === " " ? "" : line.t}</span>
                  <code className="ob-review-line__code">
                    {kind === "add" && <span className="ob-review-sr">新增：</span>}
                    {kind === "del" && <span className="ob-review-sr">删除：</span>}
                    {line.s === "" ? " " : line.s}
                  </code>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {body.truncated && (
        <p className="ob-review-truncate"><Icon name="info" size={12} />差异较长，只展示了前面的部分；完整正文请回到「规范库」查看对应快照。</p>
      )}
      {body.fallback && (
        <p className="ob-review-truncate"><Icon name="info" size={12} />正文行数或矩阵过大，已切换为保守的整块差异并限制展示行数。</p>
      )}
    </div>
  );
}

function DocRing({ report, health, checking }) {
  const overall = report?.overall || "idle";
  const tone = overall === "pass" ? "mint" : overall === "warn" ? "amber" : overall === "fail" ? "rose" : "cyan";
  const label = report
    ? report.overallLabel || { pass: "整体健康", warn: "需要关注", fail: "存在未通过项" }[overall] || "已体检"
    : checking ? "正在体检" : "尚未体检";
  const pctValue = health.total > 0 ? health.pct : null;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dash = pctValue == null ? 0 : (pctValue / 100) * circumference;
  return (
    <div
      className={cx("ob-doc-ring", `is-${tone}`, checking && "is-checking")}
      role="img"
      aria-label={report ? `健康度 ${pctValue == null ? "未知" : `${pctValue}%`}，${label}` : label}
      data-doctor-ring={overall}
    >
      <svg viewBox="0 0 120 120" className="ob-doc-ring__svg" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} className="ob-doc-ring__track" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="ob-doc-ring__progress"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
        <circle cx="60" cy="60" r="43" className="ob-doc-ring__inner" />
      </svg>
      <div className="ob-doc-ring__center">
        <strong>{pctValue == null ? "--" : `${pctValue}%`}</strong>
        <span>{label}</span>
        <small>{report ? `${health.pass}/${health.total} 项通过` : checking ? "探测 GitHub 中" : "等待第一次体检"}</small>
      </div>
    </div>
  );
}

function DocHero({
  data,
  report,
  health,
  checking,
  canCreate,
  historyCount,
  restoredLabel,
  onRun,
  onCreate,
  onOpenTime
}) {
  const repository = data?.repository || {};
  const repoText = repoLabel(repository);
  const overall = report?.overall || "idle";
  const tone = overall === "pass" ? "mint" : overall === "warn" ? "amber" : overall === "fail" ? "rose" : "cyan";
  const summary = report?.summary || { pass: 0, warn: 0, fail: 0, skip: 0 };
  const recency = report?.checkedAt ? `最近体检 ${formatRelative(report.checkedAt, Date.now())}` : "尚未体检";
  const createTitle = canCreate ? "把当前规范与设置保存为本机快照" : "先完成一次 GitHub 同步，才能创建本机快照";
  return (
    <section className={cx("ob-doc-hero", `is-${tone}`)} aria-labelledby="ob-doc-hero-title">
      <div className="ob-doc-hero__bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="ob-doc-hero__main">
        <span className="ob-eyebrow ob-eyebrow--light">
          <span className="ob-eyebrow__dot" />V8 · DOCTOR &amp; TIME MACHINE<span className="ob-eyebrow__slash">/</span>先诊断，再出发
        </span>
        <h2 id="ob-doc-hero-title">给同步做一次全身体检，<em>也留住每一次标准的样子。</em></h2>
        <p className="ob-doc-hero__desc">
          只读检查 GitHub 仓库、同步链路、上下文注入、创作与审阅能力；再把本机每一次标准快照变成可对比、可回退的时间线。远端仓库，始终由你手动把关。
        </p>
        <div className="ob-doc-hero__meta">
          <span><Icon name="repo" size={13} />{repoText}{repository.ref ? ` @ ${repository.ref}` : ""}</span>
          <span><Icon name="clock" size={13} />{recency}</span>
          <span><Icon name="history" size={13} />{historyCount} 个本机快照</span>
          {restoredLabel && <span className="is-restored"><Icon name="reset" size={13} />当前副本来自快照「{restoredLabel}」</span>}
        </div>
        <div className="ob-doc-hero__actions">
          <button
            type="button"
            className="ob-btn ob-btn--mint ob-doc-hero__cta"
            onClick={() => onRun(true)}
            disabled={checking}
            aria-busy={checking || undefined}
          >
            <Icon name={checking ? "refresh" : "shield"} size={15} className={checking ? "ob-spin" : ""} />
            {checking ? "体检中…" : report ? "重新体检" : "运行体检"}
          </button>
          <button
            type="button"
            className="ob-btn ob-btn--ghostlight"
            onClick={onCreate}
            disabled={!canCreate}
            title={createTitle}
          >
            <Icon name="save" size={15} />创建快照
          </button>
          <button type="button" className="ob-btn ob-btn--ghostlight" onClick={onOpenTime}>
            <Icon name="history" size={15} />打开时光机
          </button>
        </div>
      </div>
      <div className="ob-doc-hero__side">
        <DocRing report={report} health={health} checking={checking} />
        <div className="ob-doc-stats" aria-label="体检结果统计">
          <div className="ob-doc-stat is-pass"><span><i aria-hidden="true" />通过</span><strong>{report ? summary.pass ?? 0 : "—"}</strong></div>
          <div className="ob-doc-stat is-warn"><span><i aria-hidden="true" />需关注</span><strong>{report ? summary.warn ?? 0 : "—"}</strong></div>
          <div className="ob-doc-stat is-fail"><span><i aria-hidden="true" />未通过</span><strong>{report ? summary.fail ?? 0 : "—"}</strong></div>
          <div className="ob-doc-stat is-skip"><span><i aria-hidden="true" />未检查</span><strong>{report ? summary.skip ?? 0 : "—"}</strong></div>
        </div>
      </div>
    </section>
  );
}

function DoctorPanel({
  id,
  hidden,
  report,
  diff,
  previousAt,
  checking,
  checkError,
  onRun,
  pushToast,
  now
}) {
  function handleExport() {
    if (!report) return;
    try {
      const stamp = String(report.checkedAt || new Date().toISOString()).replace(/[:.]/g, "-");
      downloadFile(`onboard-doctor-${stamp}.json`, JSON.stringify({ report, diff, previousAt }, null, 2));
      pushToast({ kind: "success", title: "体检报告已导出", message: "JSON 已保存；报告只包含状态与检查结果，不包含任何访问令牌。" });
    } catch (error) {
      pushToast({ kind: "error", title: "导出失败", message: describeError(error, "无法导出体检报告。") });
    }
  }

  const summary = report?.summary || { pass: 0, warn: 0, fail: 0, skip: 0 };
  const sections = Array.isArray(report?.sections) ? report.sections : [];
  const overallTone = report?.overall === "pass" ? "mint" : report?.overall === "warn" ? "amber" : report?.overall === "fail" ? "rose" : "muted";
  const fixedCount = diff?.fixed?.length ?? 0;
  const regressedCount = diff?.regressed?.length ?? 0;

  return (
    <section
      id={id}
      role="tabpanel"
      aria-labelledby="ob-doc-tab-doctor"
      hidden={hidden}
      className="ob-card ob-doc-report"
      aria-busy={checking ? "true" : "false"}
      data-doctor-report={report ? report.overall : undefined}
    >
      <header className="ob-doc-report__head">
        <div className="ob-doc-report__lead">
          <span className="ob-eyebrow ob-eyebrow--muted">REPORT / 只读体检报告</span>
          <h3 id="ob-doc-report-title">同步链路体检</h3>
          <p>
            {report
              ? `报告生成于 ${formatFullDate(report.checkedAt)} · ${sections.length} 个检查组 · 只读、不会写入仓库或本机快照。`
              : "检查 GitHub 仓库、同步链路、上下文注入、创作与审阅能力，以及本机快照。"}
          </p>
        </div>
        <div className="ob-doc-report__tools">
          {report && (
            <CopyButton text={report.reportMarkdown || ""} label="复制 Markdown" onToast={pushToast} />
          )}
          {report && (
            <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleExport}>
              <Icon name="download" size={13} />导出 JSON
            </button>
          )}
          <button
            type="button"
            className="ob-btn ob-btn--outline ob-btn--sm"
            onClick={() => onRun(true)}
            disabled={checking}
            aria-busy={checking || undefined}
          >
            <Icon name={checking ? "refresh" : "shield"} size={13} className={checking ? "ob-spin" : ""} />
            {checking ? "体检中…" : report ? "重新体检" : "运行体检"}
          </button>
        </div>
      </header>

      {checkError && (
        <div className="ob-doc-error" role="alert">
          <Icon name="alert" size={15} />
          <div><strong>体检未完成</strong><p>{checkError}</p></div>
          <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => onRun(false)} disabled={checking}>
            重试
          </button>
        </div>
      )}

      {diff && !checkError && (
        <div className={cx("ob-doc-diffbar", diff.hasChanges && "is-changed")} role="status">
          <span className="ob-doc-diffbar__glyph"><Icon name={diff.hasChanges ? "activity" : "check"} size={14} /></span>
          <div className="ob-doc-diffbar__text">
            <strong>{diff.hasChanges ? "与上次体检相比有变化" : "与上次体检一致"}</strong>
            <span>
              {diff.hasChanges
                ? `上次体检于 ${formatRelative(previousAt, now)}：改善 ${fixedCount} 项${regressedCount ? `，回退 ${regressedCount} 项` : "，没有回退"}${diff.removed?.length ? `，移除 ${diff.removed.length} 项` : ""}。`
                : "所有检查项的状态与上次保持一致；可以放心继续，或展开下方逐项结果。"
              }
            </span>
          </div>
          {diff.hasChanges && (
            <div className="ob-doc-diffbar__chips">
              {fixedCount > 0 && <span className="is-fixed"><Icon name="check" size={11} />改善 {fixedCount}</span>}
              {regressedCount > 0 && <span className="is-regressed"><Icon name="alert" size={11} />回退 {regressedCount}</span>}
            </div>
          )}
        </div>
      )}

      {!report && checking && (
        <div className="ob-doc-loading" role="status" aria-live="polite">
          <span className="ob-doc-loading__ring"><Icon name="shield" size={22} className="ob-spin" /></span>
          <strong>正在体检同步链路…</strong>
          <span>读取 GitHub 仓库元数据并核对本机配置，只读、不写入任何内容。</span>
          <div className="ob-doc-loading__skels" aria-hidden="true">
            <Skeleton className="ob-doc-skel" />
            <Skeleton className="ob-doc-skel" />
            <Skeleton className="ob-doc-skel" />
            <Skeleton className="ob-doc-skel" />
          </div>
        </div>
      )}

      {!report && !checking && !checkError && (
        <EmptyState
          icon="shield"
          title="还没有体检报告"
          description="运行一次只读体检：检查仓库可见性、令牌权限、同步状态、注入预算、创作与审阅能力，以及历史快照；不会修改任何设置。"
          action={
            <button type="button" className="ob-btn ob-btn--mint ob-btn--sm" onClick={() => onRun(true)}>
              <Icon name="shield" size={14} />运行体检
            </button>
          }
        />
      )}

      {report && (
        <div className="ob-doc-report__body">
          {checking && (
            <div className="ob-doc-refreshing" role="status">
              <Icon name="refresh" size={13} className="ob-spin" />正在重新体检，下方暂时保留上一次报告…
            </div>
          )}

          <div className="ob-doc-overallrow">
            <span className={cx("ob-doc-overallpill", `is-${overallTone}`)}>
              <Icon name={STATUS_META[report.overall]?.icon || "shield"} size={13} />
              {report.overallLabel || STATUS_META[report.overall]?.label || "已体检"}
            </span>
            <span className="ob-doc-overallrow__hint">
              {report.overall === "pass"
                ? "所有关键链路表现正常；继续留意需关注项即可。"
                : report.overall === "warn"
                  ? "核心链路可以工作，但仍有需要关注的项目；建议逐项查看提示。"
                  : "有检查项未通过；请先处理标红的项目，再重新体检。"}
            </span>
          </div>

          <div className="ob-doc-metrics" aria-label="检查结果概览">
            <div className="ob-doc-metric is-pass"><span className="ob-doc-metric__icon"><Icon name="check" size={14} /></span><div><strong>{summary.pass ?? 0}</strong><span>通过</span></div></div>
            <div className="ob-doc-metric is-warn"><span className="ob-doc-metric__icon"><Icon name="alert" size={14} /></span><div><strong>{summary.warn ?? 0}</strong><span>需关注</span></div></div>
            <div className="ob-doc-metric is-fail"><span className="ob-doc-metric__icon"><Icon name="close" size={14} /></span><div><strong>{summary.fail ?? 0}</strong><span>未通过</span></div></div>
            <div className="ob-doc-metric is-skip"><span className="ob-doc-metric__icon"><Icon name="minus" size={14} /></span><div><strong>{summary.skip ?? 0}</strong><span>未检查</span></div></div>
          </div>

          {sections.length === 0 ? (
            <EmptyState icon="list" title="报告里没有检查项" description="这次体检没有返回任何分组；可以重新体检，或检查插件日志。" />
          ) : (
            <div className="ob-doc-sections">
              {sections.map((section, sectionIndex) => {
                const checks = Array.isArray(section.checks) ? section.checks : [];
                const worst = worstStatus(checks);
                const passed = checks.filter((check) => check.status === "pass").length;
                const sectionId = `ob-doc-sec-${section.id || sectionIndex}`;
                return (
                  <section key={section.id || sectionIndex} className={cx("ob-doc-section", `is-${worst}`)} aria-labelledby={sectionId}>
                    <header className="ob-doc-section__head">
                      <span className="ob-doc-section__glyph" aria-hidden="true"><Icon name={SECTION_ICONS[section.id] || "shield"} size={17} /></span>
                      <div className="ob-doc-section__title">
                        <h4 id={sectionId}>{section.title || section.id}</h4>
                        {section.hint && <p>{section.hint}</p>}
                      </div>
                      <span className={cx("ob-doc-section__count", `is-${worst}`)}>
                        {passed}/{checks.length} 通过
                      </span>
                    </header>
                    <ul className="ob-doc-checks">
                      {checks.map((check, checkIndex) => {
                        const meta = STATUS_META[check.status] || STATUS_META.skip;
                        return (
                          <li key={check.id || checkIndex} className={cx("ob-doc-check", `is-${check.status}`)}>
                            <span className="ob-doc-check__icon" aria-hidden="true"><Icon name={meta.icon} size={12} /></span>
                            <div className="ob-doc-check__main">
                              <div className="ob-doc-check__row">
                                <strong>{check.label || check.id}</strong>
                                <span className={cx("ob-doc-check__tag", `is-${meta.tone}`)}>{check.statusLabel || meta.label}</span>
                              </div>
                              {check.detail && <p className="ob-doc-check__detail">{check.detail}</p>}
                              {check.hint && <p className="ob-doc-check__hint"><Icon name="info" size={11} />{check.hint}</p>}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}

          <footer className="ob-doc-report__foot">
            <Icon name="shield" size={12} />
            <span>体检只读：不会修改仓库、标准、令牌或本机快照。GitHub 探测仅覆盖仓库可见性、默认分支可读性、清单可达性与当前令牌权限。</span>
          </footer>
        </div>
      )}
    </section>
  );
}

function TimePanel({
  id,
  hidden,
  data,
  now,
  call,
  mutate,
  pushToast,
  portalRootRef,
  refresh,
  refreshing,
  createSignal
}) {
  const status = data?.status || {};
  const history = Array.isArray(data?.history) ? data.history : [];
  const historyLimit = Number(data?.historyLimit) || 24;
  const isSeed = Boolean(data?.storage?.seed || status.source === "seed");
  const standardsCount = Array.isArray(data?.standards) ? data.standards.length : 0;
  const canCreate = !isSeed && standardsCount > 0;

  const [beforeId, setBeforeId] = useState(() => (history.length ? history[history.length - 1].id : ""));
  const [afterId, setAfterId] = useState("current");
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [compareError, setCompareError] = useState("");
  const [compareRetry, setCompareRetry] = useState(0);
  const [openKeys, setOpenKeys] = useState(() => new Set());
  const [modal, setModal] = useState(null);
  const [modalError, setModalError] = useState("");
  const [modalLabel, setModalLabel] = useState("");
  const [restoreSettings, setRestoreSettings] = useState(false);
  const [busy, setBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [exportingId, setExportingId] = useState("");

  const mountedRef = useRef(true);
  const busyRef = useRef(false);
  const compareSeqRef = useRef(0);
  const lastCreateSignalRef = useRef(0);
  const modalRef = useRef(null);
  const cancelRef = useRef(null);
  const labelInputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const closeModal = useCallback(() => {
    if (busyRef.current) return;
    setModal(null);
    setModalError("");
  }, []);

  useModalFocus({
    containerRef: modalRef,
    initialFocusRef: modal?.type === "create" ? labelInputRef : cancelRef,
    onClose: closeModal,
    active: Boolean(modal),
    id: "ob-doc-modal"
  });

  const historySig = history.map((entry) => `${entry.id}:${entry.contentRevision ?? ""}:${entry.current ? "1" : "0"}`).join("|");

  useEffect(() => {
    if (createSignal > lastCreateSignalRef.current) {
      lastCreateSignalRef.current = createSignal;
      if (!busyRef.current) {
        setModalError("");
        setModalLabel("");
        setRestoreSettings(false);
        setModal({ type: "create" });
      }
    }
  }, [createSignal]);

  useEffect(() => {
    if (!history.length) {
      if (beforeId) setBeforeId("");
      if (afterId !== "current") setAfterId("current");
      return;
    }
    const ids = new Set(history.map((entry) => entry.id));
    let nextBefore = beforeId;
    if (!nextBefore || !ids.has(nextBefore)) nextBefore = history[history.length - 1].id;
    if (nextBefore !== beforeId) setBeforeId(nextBefore);
    if (afterId !== "current" && (!ids.has(afterId) || afterId === nextBefore)) setAfterId("current");
  }, [history, historySig, beforeId, afterId]);

  useEffect(() => {
    if (!beforeId || !history.length) {
      compareSeqRef.current += 1;
      setComparison(null);
      setCompareError("");
      setComparing(false);
      return;
    }
    const seq = ++compareSeqRef.current;
    setComparing(true);
    setCompareError("");
    call("historyCompare", { request: { beforeId, afterId: afterId || "current" } })
      .then((answer) => {
        if (seq !== compareSeqRef.current || !mountedRef.current) return;
        const updated = Array.isArray(answer?.comparison?.updated) ? answer.comparison.updated : [];
        setComparison(answer);
        setOpenKeys(new Set(updated.map((item) => item.id)));
        setComparing(false);
      })
      .catch((error) => {
        if (seq !== compareSeqRef.current || !mountedRef.current) return;
        setComparison(null);
        setCompareError(describeError(error, "对比失败，请稍后重试。"));
        setComparing(false);
      });
  }, [beforeId, afterId, historySig, compareRetry, call]);

  function chooseBefore(nextId) {
    if (!nextId) return;
    setBeforeId(nextId);
    if (afterId === nextId) setAfterId("current");
  }

  function chooseAfter(nextId) {
    const value = nextId || "current";
    if (value !== "current" && value === beforeId) {
      setAfterId("current");
      return;
    }
    setAfterId(value);
  }

  function openCreate() {
    if (busyRef.current) return;
    setModalError("");
    setModalLabel("");
    setRestoreSettings(false);
    setModal({ type: "create" });
  }

  function openRestore(entry) {
    if (busyRef.current) return;
    setModalError("");
    setRestoreSettings(false);
    setModal({ type: "restore", entry });
  }

  function openDelete(entry) {
    if (busyRef.current) return;
    setModalError("");
    setModal({ type: "delete", entry });
  }

  async function runCreate() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setModalError("");
    try {
      let answer = null;
      const label = modalLabel.trim();
      await mutate(async () => {
        answer = await call("historyCreate", { request: { label } });
        return answer?.status ?? null;
      });
      if (!mountedRef.current) return;
      const created = answer?.entry;
      const evicted = Array.isArray(answer?.evicted) ? answer.evicted.length : answer?.evicted ? 1 : 0;
      setModal(null);
      setModalError("");
      setModalLabel("");
      if (created?.id) {
        setBeforeId(created.id);
        setAfterId("current");
      }
      pushToast({
        kind: "success",
        title: "快照已创建",
        message: `${created?.label ? `「${created.label}」` : "当前状态"}已保存在本机${evicted ? `（已按上限清理 ${evicted} 个最旧快照）` : ""}；不会改变 GitHub 远端。`
      });
    } catch (error) {
      if (!mountedRef.current) return;
      setModalError(describeError(error, "创建快照失败，请稍后重试。"));
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }

  async function runRestore() {
    if (busyRef.current || !modal?.entry) return;
    const entry = modal.entry;
    const alsoSettings = restoreSettings;
    busyRef.current = true;
    setBusy(true);
    setModalError("");
    try {
      let answer = null;
      await mutate(async () => {
        answer = await call("historyRestore", { request: { id: entry.id, restoreSettings: alsoSettings } });
        return answer?.status ?? null;
      });
      if (!mountedRef.current) return;
      setModal(null);
      setModalError("");
      if (answer?.beforeRestoreId) setBeforeId(answer.beforeRestoreId);
      else setBeforeId(entry.id);
      setAfterId("current");
      pushToast({
        kind: "success",
        title: "已恢复本机快照",
        message: `${alsoSettings ? "规范以及当时的覆盖、注入与刷新设置" : "本机规范内容"}已回到「${entry.label}」；下一次同步会重新校验 GitHub 远端。`
      });
    } catch (error) {
      if (!mountedRef.current) return;
      setModalError(describeError(error, "恢复失败，请稍后重试。"));
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }

  async function runDelete() {
    if (busyRef.current || !modal?.entry) return;
    const entry = modal.entry;
    busyRef.current = true;
    setBusy(true);
    setModalError("");
    try {
      await mutate(async () => {
        const answer = await call("historyDelete", { request: { id: entry.id } });
        return answer?.status ?? null;
      });
      if (!mountedRef.current) return;
      setModal(null);
      setModalError("");
      if (beforeId === entry.id) setBeforeId("");
      if (afterId === entry.id) setAfterId("current");
      pushToast({
        kind: "success",
        title: "快照已删除",
        message: `本机快照「${entry.label}」已移除；当前规范与 GitHub 仓库不受影响。`
      });
    } catch (error) {
      if (!mountedRef.current) return;
      setModalError(describeError(error, "删除失败，请稍后重试。"));
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }

  function handleModalSubmit(event) {
    event.preventDefault();
    if (!modal || busyRef.current) return;
    if (modal.type === "create") runCreate();
    else if (modal.type === "restore") runRestore();
    else if (modal.type === "delete") runDelete();
  }

  async function handleImportFile(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;
    if (importBusy) return;
    setImportBusy(true);
    try {
      const text = await file.text();
      let answer = null;
      await mutate(async () => {
        answer = await call("historyImport", { request: { text } });
        return answer?.status ?? null;
      });
      if (!mountedRef.current) return;
      if (answer?.importedId) {
        setBeforeId(answer.importedId);
        setAfterId("current");
      }
      const evicted = Array.isArray(answer?.evicted) ? answer.evicted.length : answer?.evicted ? 1 : 0;
      pushToast({
        kind: "success",
        title: "快照已导入",
        message: `「${answer?.entry?.label || "导入快照"}」已加入本机时间线${evicted ? `（已按上限清理 ${evicted} 个最旧快照）` : ""}；可立即对比或恢复，不会影响 GitHub 仓库。`
      });
    } catch (error) {
      if (!mountedRef.current) return;
      pushToast({ kind: "error", title: "导入失败", message: describeError(error, "无法导入这个快照文件。") });
    } finally {
      if (mountedRef.current) setImportBusy(false);
    }
  }

  async function handleExport(entry) {
    if (exportingId) return;
    setExportingId(entry.id);
    try {
      const answer = await call("historyExport", { request: { id: entry.id } });
      if (!mountedRef.current) return;
      const text = answer?.json ?? JSON.stringify(answer?.bundle ?? answer, null, 2);
      const filename = answer?.filename || `onboard-snapshot-${entry.id}.json`;
      downloadFile(filename, text);
      pushToast({
        kind: "success",
        title: "快照已导出",
        message: `已下载 ${filename}；文件只包含该快照数据，不包含任何访问令牌。`
      });
    } catch (error) {
      if (!mountedRef.current) return;
      pushToast({ kind: "error", title: "导出失败", message: describeError(error, "无法导出这个快照。") });
    } finally {
      if (mountedRef.current) setExportingId("");
    }
  }

  function handleSyncNow() {
    if (typeof refresh === "function") refresh();
  }

  const comp = comparison?.comparison || null;
  const beforeView = comparison?.before || null;
  const afterView = comparison?.after || null;
  const added = Array.isArray(comp?.added) ? comp.added : [];
  const updated = Array.isArray(comp?.updated) ? comp.updated : [];
  const removed = Array.isArray(comp?.removed) ? comp.removed : [];
  const config = comp?.config && typeof comp.config === "object" ? comp.config : { changes: [], overrides: [] };
  const configRows = [
    ...(Array.isArray(config.changes) ? config.changes : []).map((item) => ({
      key: item.key,
      label: item.label || item.key,
      before: item.before,
      after: item.after
    })),
    ...(Array.isArray(config.overrides) ? config.overrides : []).map((item) => ({
      key: `override.${item.id}`,
      label: `标准覆盖 · ${item.id}`,
      before: item.beforeLabel ?? "无覆盖",
      after: item.afterLabel ?? "无覆盖"
    }))
  ];
  const summary = comp?.summary || { added: 0, updated: 0, removed: 0, unchanged: 0, config: 0 };
  const hasComp = Boolean(comp);
  const changedCount = summary.added + summary.updated + summary.removed + configRows.length;

  function toggleUpdate(id) {
    setOpenKeys((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const portalTarget = portalRootRef?.current || null;
  const modalTitle = modal?.type === "create"
    ? "创建当前状态的快照"
    : modal?.type === "restore"
      ? `恢复本机快照「${modal.entry?.label || ""}」？`
      : modal?.type === "delete"
        ? `删除本机快照「${modal.entry?.label || ""}」？`
        : "";

  let modalNode = null;
  if (modal) {
    const danger = modal.type === "delete";
    const entry = modal.entry;
    modalNode = (
      <div className="ob-amodal ob-doc-modal" data-ob-layer={`doc-${modal.type}`}>
        <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeModal} />
        <form
          ref={modalRef}
          className={cx("ob-amodal__dialog ob-doc-dialog", danger && "is-danger", modal.type === "create" && "is-create")}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="ob-doc-modal-title"
          aria-describedby="ob-doc-modal-desc"
          tabIndex={-1}
          onSubmit={handleModalSubmit}
        >
          <header className="ob-amodal__head">
            <span className={cx("ob-amodal__glyph", danger && "is-danger")}>
              <Icon name={modal.type === "create" ? "save" : modal.type === "restore" ? "reset" : "trash"} size={20} />
            </span>
            <div className="ob-amodal__title">
              <div className="ob-card__kicker">
                {modal.type === "create" ? "SNAPSHOT / 本机快照" : modal.type === "restore" ? "RESTORE / 恢复本机副本" : "DELETE / 删除本机快照"}
              </div>
              <h3 id="ob-doc-modal-title">{modalTitle}</h3>
            </div>
            <button type="button" className="ob-iconbtn" aria-label="关闭对话框" onClick={closeModal} disabled={busy}>
              <Icon name="close" size={16} />
            </button>
          </header>

          {modal.type === "create" && (
            <>
              <p id="ob-doc-modal-desc" className="ob-amodal__desc">
                把当前工作副本中的规范、覆盖设置与注入配置保存为本机快照。快照只留在这台设备，不会推送到 GitHub；最多保留 {historyLimit} 条，超过时会优先清理最旧的自动快照。
              </p>
              <label className="ob-doc-dialog__field" htmlFor="ob-doc-snapshot-label">
                <span>快照名称 <small>可选，最多 60 个字符</small></span>
                <input
                  ref={labelInputRef}
                  id="ob-doc-snapshot-label"
                  type="text"
                  value={modalLabel}
                  maxLength={60}
                  placeholder="例如：升级依赖前、发布 v1.4 基线"
                  disabled={busy}
                  onChange={(event) => setModalLabel(event.target.value)}
                  autoComplete="off"
                />
              </label>
              <div className="ob-doc-dialog__info">
                <span><Icon name="layers" size={13} />{standardsCount} 条当前规范</span>
                <span><Icon name="hash" size={13} />rev <code>{shortSha(status.revision, 9) || "—"}</code></span>
                <span><Icon name="history" size={13} />已有 {history.length}/{historyLimit} 条快照</span>
              </div>
            </>
          )}

          {modal.type === "restore" && entry && (
            <>
              <p id="ob-doc-modal-desc" className="ob-amodal__desc">
                这会用这个快照替换本机的当前规范副本，但<strong>不会修改 GitHub 仓库，也不会删除任何历史快照</strong>。恢复前的当前副本会自动存成一条「恢复前存档」，下一次同步会重新校验远端。
              </p>
              <div className="ob-doc-dialog__summary">
                <div className="ob-doc-dialog__row"><span>快照</span><strong>{entry.label}</strong></div>
                <div className="ob-doc-dialog__row"><span>类型</span><span className={cx("ob-doc-kind", `is-${kindMeta(entry).tone}`)}><Icon name={kindMeta(entry).icon} size={11} />{kindMeta(entry).label}</span></div>
                <div className="ob-doc-dialog__row"><span>创建时间</span><span>{formatFullDate(entry.createdAt)}</span></div>
                <div className="ob-doc-dialog__row"><span>快照版本</span><span><code>{shortSha(entry.revision, 9) || "—"}</code> · {snapshotCount(entry)} 条规范</span></div>
              </div>
              <div className="ob-doc-dialog__toggle">
                <div className="ob-doc-dialog__toggletext">
                  <strong>同时恢复当时的覆盖、注入与刷新设置</strong>
                  <span>关闭时只恢复规范与清单，当前的覆盖、注入、刷新间隔与暂停状态均保持不变；开启后同时恢复快照当时的覆盖与注入、刷新、暂停设置。</span>
                </div>
                <Toggle checked={restoreSettings} onChange={setRestoreSettings} disabled={busy} label="同时恢复当时的覆盖、注入与刷新设置" />
              </div>
            </>
          )}

          {modal.type === "delete" && entry && (
            <>
              <p id="ob-doc-modal-desc" className="ob-amodal__desc">
                只删除这条保存在本机的快照，无法撤销；<strong>不会影响当前规范、其他快照或 GitHub 仓库</strong>。如果只是想回到这个版本，请改用「恢复」。
              </p>
              <div className="ob-doc-dialog__summary">
                <div className="ob-doc-dialog__row"><span>快照</span><strong>{entry.label}</strong></div>
                <div className="ob-doc-dialog__row"><span>类型</span><span className={cx("ob-doc-kind", `is-${kindMeta(entry).tone}`)}><Icon name={kindMeta(entry).icon} size={11} />{kindMeta(entry).label}</span></div>
                <div className="ob-doc-dialog__row"><span>创建时间</span><span>{formatFullDate(entry.createdAt)}</span></div>
                <div className="ob-doc-dialog__row"><span>标准数量</span><span>{snapshotCount(entry)} 条 · {formatBytes(entry.sizeBytes)}</span></div>
              </div>
            </>
          )}

          {modalError && (
            <div className="ob-doc-modalerror" role="alert">
              <Icon name="alert" size={15} />
              <div><strong>操作未完成</strong><p>{modalError}</p></div>
            </div>
          )}

          <div className="ob-amodal__actions">
            <button ref={cancelRef} type="button" className="ob-btn ob-btn--outline" onClick={closeModal} disabled={busy}>
              {modal.type === "create" ? "取消" : modal.type === "restore" ? "先不恢复" : "保留快照"}
            </button>
            <button type="submit" className={cx("ob-btn", danger ? "ob-btn--danger" : "ob-btn--mint")} disabled={busy || (modal.type === "create" && !canCreate)}>
              <Icon name={modal.type === "create" ? "save" : modal.type === "restore" ? "reset" : "trash"} size={14} className={busy ? "ob-spin" : ""} />
              {busy
                ? modal.type === "create" ? "保存中…" : modal.type === "restore" ? "恢复中…" : "删除中…"
                : modal.type === "create" ? "创建快照" : modal.type === "restore" ? "确认恢复" : "删除快照"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <>
      <section
        id={id}
        role="tabpanel"
        aria-labelledby="ob-doc-tab-time"
        hidden={hidden}
        className="ob-doc-time"
      >
        <div className="ob-doc-time__grid">
          <section className="ob-card ob-doc-timeline" aria-labelledby="ob-doc-timeline-title">
            <header className="ob-doc-timeline__head">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">TIMELINE / 本机快照</span>
                <h3 id="ob-doc-timeline-title">时间线</h3>
              </div>
              <span className="ob-doc-timeline__count" aria-label={`已有 ${history.length} 个快照，上限 ${historyLimit} 个`}>
                <strong>{history.length}</strong> / {historyLimit}
              </span>
            </header>

            <div className="ob-doc-timeline__actions">
              <button
                type="button"
                className="ob-btn ob-btn--mint ob-btn--sm"
                onClick={openCreate}
                disabled={!canCreate || busy || importBusy}
                title={canCreate ? "把当前状态保存为本机快照" : "先完成一次 GitHub 同步，才能创建本机快照"}
              >
                <Icon name="save" size={13} />创建快照
              </button>
              <button
                type="button"
                className="ob-btn ob-btn--outline ob-btn--sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={importBusy || busy}
                aria-busy={importBusy || undefined}
              >
                <Icon name={importBusy ? "refresh" : "download"} size={13} className={importBusy ? "ob-spin" : ""} />
                {importBusy ? "导入中…" : "导入 JSON"}
              </button>
              <input
                ref={fileInputRef}
                className="ob-doc-sr"
                type="file"
                accept="application/json,.json"
                tabIndex={-1}
                aria-label="选择要导入的快照 JSON 文件"
                onChange={handleImportFile}
              />
            </div>

            {!canCreate && (
              <div className="ob-doc-hint">
                <Icon name="info" size={13} />
                <div>
                  <span>{isSeed ? "当前是内置示例副本；完成一次 GitHub 同步后即可创建本机快照。" : "还没有可保存的 GitHub 规范；请先完成一次同步。"}</span>
                  <button type="button" className="ob-doc-link" onClick={handleSyncNow} disabled={refreshing}>
                    <Icon name="refresh" size={12} className={refreshing ? "ob-spin" : ""} />{refreshing ? "同步中…" : "立即同步"}
                  </button>
                </div>
              </div>
            )}

            {history.length === 0 ? (
              <EmptyState
                icon="history"
                title="还没有本机快照"
                description="首次从 GitHub 同步成功后会自动记下一条基线；也可以随时手动创建快照，或导入别人分享的同仓库 JSON 快照。"
                action={
                  !canCreate ? (
                    <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleSyncNow} disabled={refreshing}>
                      <Icon name="refresh" size={13} className={refreshing ? "ob-spin" : ""} />{refreshing ? "同步中…" : "立即同步"}
                    </button>
                  ) : null
                }
              />
            ) : (
              <ol className="ob-doc-snaps" aria-label="本机快照时间线，最新在前">
                {history.map((entry) => {
                  const meta = kindMeta(entry);
                  const selected = beforeId === entry.id;
                  return (
                    <li key={entry.id} className={cx("ob-doc-snap", selected && "is-before", entry.current && "is-current")} data-snapshot-id={entry.id} data-kind={entry.kind}>
                      <button
                        type="button"
                        className="ob-doc-snap__pick"
                        onClick={() => chooseBefore(entry.id)}
                        aria-pressed={selected}
                        aria-label={`以「${entry.label}」为对比基准`}
                      >
                        <span className="ob-doc-snap__top">
                          <span className={cx("ob-doc-kind", `is-${meta.tone}`)}><Icon name={meta.icon} size={11} />{meta.label}</span>
                          <strong title={entry.label}>{entry.label}</strong>
                        </span>
                        {selected && <span className="ob-doc-snap__flag"><Icon name="target" size={11} />对比基准</span>}
                        {entry.current && <span className="ob-doc-now"><i aria-hidden="true" />当前内容</span>}
                        <span className="ob-doc-snap__meta">
                          <span><Icon name="clock" size={11} />{formatRelative(entry.createdAt, now)}</span>
                          <span><Icon name="hash" size={11} /><code>{shortSha(entry.revision, 9) || "—"}</code></span>
                          <span><Icon name="layers" size={11} />{snapshotCount(entry)} 条</span>
                          <span><Icon name="file" size={11} />{formatBytes(entry.sizeBytes)}</span>
                        </span>
                      </button>
                      <div className="ob-doc-snap__actions">
                        <button type="button" className="ob-iconbtn" title="恢复这个快照到本机" aria-label={`恢复快照「${entry.label}」`} onClick={() => openRestore(entry)} disabled={busy}>
                          <Icon name="reset" size={14} />
                        </button>
                        <button type="button" className="ob-iconbtn" title="导出为 JSON" aria-label={`导出快照「${entry.label}」`} onClick={() => handleExport(entry)} disabled={Boolean(exportingId) || busy}>
                          <Icon name={exportingId === entry.id ? "refresh" : "download"} size={14} className={exportingId === entry.id ? "ob-spin" : ""} />
                        </button>
                        <button type="button" className="ob-iconbtn ob-doc-snap__trash" title="删除这个本机快照" aria-label={`删除快照「${entry.label}」`} onClick={() => openDelete(entry)} disabled={busy}>
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <footer className="ob-doc-timeline__foot">
              <Icon name="lock" size={12} />
              <span>快照保存在本机数据目录，不包含访问令牌；恢复、导入和删除都不会改动 GitHub 仓库。点击快照标题可设为对比基准。</span>
            </footer>
          </section>

          <section className="ob-card ob-doc-compare" aria-labelledby="ob-doc-compare-title" aria-busy={comparing ? "true" : "false"}>
            <header className="ob-doc-compare__head">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">DIFF / 本机时间线对比</span>
                <h3 id="ob-doc-compare-title">变化对比</h3>
              </div>
              {comparison && hasComp && (
                <span className={cx("ob-doc-compare__badge", comp.changed ? "is-changed" : "is-same")}>
                  <Icon name={comp.changed ? "activity" : "check"} size={12} />
                  {comp.changed ? `${changedCount} 项变化` : "完全一致"}
                </span>
              )}
            </header>

            {history.length === 0 ? (
              <EmptyState
                icon="history"
                title="有了快照，就能看见变化"
                description="同步一次或手动建一个快照后，这里会把任意两个时间点的规范新增、更新、删除、正文差异与注入设置变化逐项展开。"
              />
            ) : (
              <>
                <div className="ob-doc-pickers">
                  <label className="ob-doc-field">
                    <span>基准快照</span>
                    <select value={beforeId} onChange={(event) => chooseBefore(event.target.value)} aria-label="基准快照" disabled={busy}>
                      {!beforeId && <option value="">选择基准…</option>}
                      {history.map((entry) => (
                        <option key={entry.id} value={entry.id}>{entry.label} · {shortSha(entry.revision, 7) || "—"}</option>
                      ))}
                    </select>
                  </label>
                  <span className="ob-doc-pickers__arrow" aria-hidden="true"><Icon name="arrowRight" size={15} /></span>
                  <label className="ob-doc-field">
                    <span>对比至</span>
                    <select value={afterId === "current" ? "current" : afterId} onChange={(event) => chooseAfter(event.target.value)} aria-label="对比至" disabled={busy}>
                      <option value="current">当前状态</option>
                      {history.filter((entry) => entry.id !== beforeId).map((entry) => (
                        <option key={entry.id} value={entry.id}>{entry.label} · {shortSha(entry.revision, 7) || "—"}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="ob-iconbtn ob-doc-pickers__retry"
                    title="重新对比"
                    aria-label="重新对比"
                    onClick={() => setCompareRetry((value) => value + 1)}
                    disabled={comparing}
                  >
                    <Icon name="refresh" size={14} className={comparing ? "ob-spin" : ""} />
                  </button>
                </div>

                {beforeView && afterView && (
                  <div className="ob-doc-pair" aria-label="对比双方">
                    <div className="ob-doc-pair__side">
                      <span>基准</span>
                      <strong title={beforeView.label}>{beforeView.label}</strong>
                      <code>{shortSha(beforeView.revision, 8) || "—"} · {formatRelative(beforeView.createdAt, now)}</code>
                    </div>
                    <span className="ob-doc-pair__arrow" aria-hidden="true"><Icon name="arrowRight" size={16} /></span>
                    <div className="ob-doc-pair__side is-after">
                      <span>对比至</span>
                      <strong title={afterView.label}>{afterView.label}</strong>
                      <code>{afterView.id === "current" ? "当前工作副本" : `${shortSha(afterView.revision, 8) || "—"} · ${formatRelative(afterView.createdAt, now)}`}</code>
                    </div>
                  </div>
                )}

                {compareError && (
                  <div className="ob-doc-error" role="alert">
                    <Icon name="alert" size={15} />
                    <div><strong>对比未完成</strong><p>{compareError}</p></div>
                    <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => setCompareRetry((value) => value + 1)} disabled={comparing}>重试</button>
                  </div>
                )}

                {!compareError && comparing && !comparison && (
                  <div className="ob-doc-compare__loading" role="status">
                    <Icon name="refresh" size={15} className="ob-spin" />
                    <span>正在对比两个时间点…</span>
                    <Skeleton className="ob-doc-skel" />
                    <Skeleton className="ob-doc-skel" />
                  </div>
                )}

                {!compareError && comparing && comparison && (
                  <div className="ob-doc-refreshing" role="status">
                    <Icon name="refresh" size={13} className="ob-spin" />正在刷新对比结果…
                  </div>
                )}

                {!compareError && comparison && comp && (
                  <div className="ob-doc-compare__body">
                    <div className="ob-doc-summary" aria-label="变化概览">
                      <div className="ob-doc-sum is-added"><span>新增</span><strong>{summary.added}</strong></div>
                      <div className="ob-doc-sum is-updated"><span>更新</span><strong>{summary.updated}</strong></div>
                      <div className="ob-doc-sum is-removed"><span>删除</span><strong>{summary.removed}</strong></div>
                      <div className="ob-doc-sum is-same"><span>未变</span><strong>{summary.unchanged}</strong></div>
                      {summary.config > 0 && <div className="ob-doc-sum is-config"><span>设置</span><strong>{summary.config}</strong></div>}
                    </div>

                    {!comp.changed ? (
                      <div className="ob-doc-identical" role="status">
                        <span className="ob-doc-identical__glyph"><Icon name="check" size={18} /></span>
                        <div>
                          <strong>两个时间点完全一致</strong>
                          <p>规范条目、字段、正文与注入设置都没有变化。可以换一个基准快照，或先在「创作工坊」合并新标准后再回来对比。</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        {configRows.length > 0 && (
                          <section className="ob-doc-diffgroup" aria-labelledby="ob-doc-group-config">
                            <h4 id="ob-doc-group-config"><span className="ob-doc-diffgroup__dot is-config" />设置变化 <em>{configRows.length}</em></h4>
                            <div className="ob-doc-configlist">
                              {configRows.map((row) => (
                                <div className="ob-doc-configrow" key={row.key}>
                                  <span className="ob-doc-configrow__label">{row.label}</span>
                                  <span className="ob-doc-configrow__before">{row.before ?? "—"}</span>
                                  <Icon name="arrowRight" size={12} />
                                  <span className="ob-doc-configrow__after">{row.after ?? "—"}</span>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

                        {added.length > 0 && (
                          <section className="ob-doc-diffgroup" aria-labelledby="ob-doc-group-added">
                            <h4 id="ob-doc-group-added"><span className="ob-doc-diffgroup__dot is-added" />新增规范 <em>{added.length}</em></h4>
                            <div className="ob-doc-addedlist">
                              {added.map((item) => (
                                <article className="ob-doc-added" key={item.id}>
                                  <span className="ob-doc-added__glyph" aria-hidden="true"><Icon name="plus" size={13} /></span>
                                  <div className="ob-doc-added__main">
                                    <div className="ob-doc-added__title"><strong>{item.title || item.id}</strong><code>{item.id}</code></div>
                                    {(item.summary || item.rule) && <p>{item.summary || item.rule}</p>}
                                    <div className="ob-doc-added__meta">
                                      {item.activation && <span><Icon name="injection" size={11} />{ACTIVATION_LABEL[item.activation] || item.activation}</span>}
                                      {item.priority && <span><Icon name="layers" size={11} />{PRIORITY_LABEL[item.priority] || item.priority}</span>}
                                      {item.version && <span><Icon name="tag" size={11} />v{item.version}</span>}
                                      {item.sourcePath && <code>{item.sourcePath}</code>}
                                    </div>
                                  </div>
                                </article>
                              ))}
                            </div>
                          </section>
                        )}

                        {removed.length > 0 && (
                          <section className="ob-doc-diffgroup" aria-labelledby="ob-doc-group-removed">
                            <h4 id="ob-doc-group-removed"><span className="ob-doc-diffgroup__dot is-removed" />删除规范 <em>{removed.length}</em></h4>
                            <div className="ob-doc-addedlist">
                              {removed.map((item) => (
                                <article className="ob-doc-added is-removed" key={item.id}>
                                  <span className="ob-doc-added__glyph" aria-hidden="true"><Icon name="minus" size={13} /></span>
                                  <div className="ob-doc-added__main">
                                    <div className="ob-doc-added__title"><strong>{item.title || item.id}</strong><code>{item.id}</code></div>
                                    {(item.summary || item.rule) && <p>{item.summary || item.rule}</p>}
                                    <div className="ob-doc-added__meta">
                                      {item.sourcePath && <code>{item.sourcePath}</code>}
                                      <span>这条规范只存在于基准快照中</span>
                                    </div>
                                  </div>
                                </article>
                              ))}
                            </div>
                          </section>
                        )}

                        {updated.length > 0 && (
                          <section className="ob-doc-diffgroup" aria-labelledby="ob-doc-group-updated">
                            <h4 id="ob-doc-group-updated"><span className="ob-doc-diffgroup__dot is-updated" />更新规范 <em>{updated.length}</em></h4>
                            <div className="ob-review ob-doc-updates">
                              {updated.map((item, index) => {
                                const isOpen = openKeys.has(item.id);
                                const fields = Array.isArray(item.fields) ? item.fields : [];
                                const body = item.body || {};
                                const hunks = Array.isArray(body.hunks) ? body.hunks : [];
                                const regionId = `ob-doc-update-${index}`;
                                return (
                                  <article key={item.id} className={cx("ob-review-change ob-doc-update", isOpen && "is-open")}>
                                    <button
                                      type="button"
                                      className="ob-review-change__head"
                                      aria-expanded={isOpen}
                                      aria-controls={regionId}
                                      onClick={() => toggleUpdate(item.id)}
                                    >
                                      <span className="ob-review-change__chev" aria-hidden="true"><Icon name="chevronRight" size={14} /></span>
                                      <span className="ob-review-change__kind is-cyan"><Icon name="pen" size={11} />更新</span>
                                      <span className="ob-review-change__id">
                                        <strong>{item.title || item.id}</strong>
                                        <code>{item.sourcePath || item.id}</code>
                                      </span>
                                      <span className="ob-doc-update__stat">
                                        {fields.length > 0 && <span>{fields.length} 项字段</span>}
                                        {body.changed && <span className="is-diff">+{body.added ?? 0} −{body.removed ?? 0}</span>}
                                      </span>
                                    </button>
                                    {isOpen && (
                                      <div className="ob-review-change__body" id={regionId}>
                                        {fields.length > 0 && (
                                          <div className="ob-review-fields" aria-label="字段差异">
                                            {fields.map((field) => (
                                              <div key={field.key} className={cx("ob-review-field", `is-${field.status}`, field.important && "is-important")}>
                                                <div className="ob-review-field__label">
                                                  <span>{field.label || field.key}</span>
                                                  {field.important && <span className="ob-review-field__imp">关键</span>}
                                                  <span className="ob-review-field__status">{FIELD_STATUS_LABEL[field.status] || field.status}</span>
                                                </div>
                                                <div className="ob-review-field__values">
                                                  {field.status !== "added" && (
                                                    <div className="ob-review-field__col is-before">
                                                      <span className="ob-review-field__tag">基准快照</span>
                                                      <div className="ob-review-field__val">{formatValue(field.before)}</div>
                                                    </div>
                                                  )}
                                                  {field.status === "changed" && (
                                                    <span className="ob-review-field__arrow" aria-hidden="true"><Icon name="arrowRight" size={13} /></span>
                                                  )}
                                                  {field.status !== "removed" && (
                                                    <div className="ob-review-field__col is-after">
                                                      <span className="ob-review-field__tag">对比至</span>
                                                      <div className="ob-review-field__val">{formatValue(field.after)}</div>
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                        {hunks.length > 0 ? (
                                          <DocDiffHunks path={item.sourcePath || item.id} body={body} />
                                        ) : (
                                          <p className="ob-review-nodiff"><Icon name="info" size={13} />正文没有变化，或没有可展示的逐行差异。</p>
                                        )}
                                      </div>
                                    )}
                                  </article>
                                );
                              })}
                            </div>
                          </section>
                        )}
                      </>
                    )}

                    <p className="ob-doc-compare__note">
                      <Icon name="info" size={12} />
                      对比只在本机进行，不会改变任何快照或 GitHub 仓库；正文差异最多展示前面的片段。
                    </p>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </section>
      {modalNode ? (portalTarget ? createPortal(modalNode, portalTarget) : modalNode) : null}
    </>
  );
}

export function DoctorView({ data, now, call, mutate, refresh, refreshing, pushToast, portalRootRef }) {
  const repository = data?.repository || {};
  const repoText = repoLabel(repository);
  const history = Array.isArray(data?.history) ? data.history : [];
  const historyLimit = Number(data?.historyLimit) || 24;
  const isSeed = Boolean(data?.storage?.seed || data?.status?.source === "seed");
  const standardsCount = Array.isArray(data?.standards) ? data.standards.length : 0;
  const canCreate = !isSeed && standardsCount > 0;

  const [tab, setTab] = useState("doctor");
  const [report, setReport] = useState(null);
  const [diff, setDiff] = useState(null);
  const [previousAt, setPreviousAt] = useState(null);
  const [checkedAt, setCheckedAt] = useState(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [createSignal, setCreateSignal] = useState(0);
  // Which local-restore generation the displayed report was produced for.
  // Any later successful restore invalidates it, even while the user stays in
  // this view, so a stale "all clear" report can never describe a restored copy.
  const [reportRestoreKey, setReportRestoreKey] = useState("");

  const autoRanRef = useRef(false);
  const checkingRef = useRef(false);
  const mountedRef = useRef(true);
  const tabRefs = useRef({});
  const restoreKeyRef = useRef("");
  const autoRetryRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const runDoctor = useCallback(async (announce = false) => {
    if (checkingRef.current) return;
    const startedRestoreKey = restoreKeyRef.current;
    checkingRef.current = true;
    setChecking(true);
    setCheckError("");
    try {
      const answer = await call("doctorRun", { request: { probe: true } });
      if (!mountedRef.current) return;
      if (!answer?.report) throw new Error("体检没有返回报告。");
      const nextReport = answer.report;
      setReport(nextReport);
      setReportRestoreKey(startedRestoreKey);
      setDiff(answer.diff || null);
      setPreviousAt(answer.previousAt || null);
      setCheckedAt(nextReport.checkedAt || new Date().toISOString());
      if (announce) {
        const counts = nextReport.summary || {};
        pushToast({
          kind: nextReport.overall === "fail" ? "error" : nextReport.overall === "warn" ? "info" : "success",
          title: "体检完成",
          message: `${nextReport.overallLabel || "已生成报告"} · 通过 ${counts.pass ?? 0}、需关注 ${counts.warn ?? 0}、未通过 ${counts.fail ?? 0}。`
        });
      }
    } catch (error) {
      if (!mountedRef.current) return;
      const message = describeError(error, "体检失败，请稍后重试。");
      setCheckError(message);
      pushToast({ kind: "error", title: "体检未完成", message });
    } finally {
      checkingRef.current = false;
      if (mountedRef.current) setChecking(false);
    }
  }, [call, pushToast]);

  useEffect(() => {
    if (autoRanRef.current) return;
    autoRanRef.current = true;
    runDoctor(false);
  }, [runDoctor]);

  const restoredFrom = data?.cache?.restoredFrom || null;
  const restoredAt = data?.cache?.restoredAt || "";
  const restoredLabel = restoredFrom
    ? (history.find((entry) => entry.id === restoredFrom)?.label || "早期快照")
    : "";
  const restoreKey = restoredAt ? `${restoredFrom || "snapshot"}@${restoredAt}` : "";
  restoreKeyRef.current = restoreKey;
  const reportStale = Boolean(report) && reportRestoreKey !== restoreKey;
  const activeReport = reportStale ? null : report;
  // After a restore the old report is stale, so the doctor tab shows a checking
  // state until the automatic re-run lands. If that re-run fails, surface the
  // error and its enabled retry button instead of an endless "体检中…" state.
  const displayChecking = checking || (reportStale && tab === "doctor" && !checkError);

  // A restore happened while this view was open (the Time Machine lives on the
  // sibling tab): re-run the read-only check as soon as the doctor tab is shown
  // again. Guard by restore generation so a failing probe cannot loop.
  useEffect(() => {
    if (tab !== "doctor" || !reportStale || checking) return;
    if (autoRetryRef.current === restoreKey) return;
    autoRetryRef.current = restoreKey;
    runDoctor(false);
  }, [tab, reportStale, checking, restoreKey, runDoctor]);

  const health = useMemo(() => {
    const summary = activeReport?.summary || { pass: 0, warn: 0, fail: 0, skip: 0 };
    const total = (summary.pass ?? 0) + (summary.warn ?? 0) + (summary.fail ?? 0);
    return {
      pass: summary.pass ?? 0,
      warn: summary.warn ?? 0,
      fail: summary.fail ?? 0,
      skip: summary.skip ?? 0,
      total,
      pct: total > 0 ? Math.round(((summary.pass ?? 0) / total) * 100) : null
    };
  }, [activeReport]);

  const overallTone = activeReport?.overall === "pass" ? "mint" : activeReport?.overall === "warn" ? "amber" : activeReport?.overall === "fail" ? "rose" : "muted";

  function openCreateFromHero() {
    if (!canCreate) return;
    setTab("time");
    setCreateSignal((value) => value + 1);
  }

  function handleTabKeyDown(event) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = tab === "doctor" ? "time" : "doctor";
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const doctorBadge = activeReport?.overallLabel || (displayChecking ? "体检中" : "待体检");
  const doctorBadgeTone = activeReport?.overall === "pass" ? "mint" : activeReport?.overall === "warn" ? "amber" : activeReport?.overall === "fail" ? "rose" : "muted";

  return (
    <div className="ob-page ob-doc" data-doc-tab={tab}>
      <header className="ob-pagehead">
        <div>
          <span className="ob-eyebrow">
            <span className="ob-eyebrow__dot" />DOCTOR &amp; TIME MACHINE<span className="ob-eyebrow__slash">/</span>先诊断，再出发
          </span>
          <h1 className="ob-pagehead__title">体检与时光机</h1>
          <p className="ob-pagehead__desc">
            给同步做一次只读全身体检，也留住每一次标准的样子。发现问题、对比变化，必要时回到某个本机快照——远端仓库，始终由你手动把关。
          </p>
        </div>
        <div className="ob-pagehead__side ob-doc__headside">
          <span className="ob-bridge-source"><Icon name="repo" size={13} />{repoText}{repository.ref ? ` @ ${repository.ref}` : ""}</span>
          <span className="ob-bridge-source"><Icon name="shield" size={13} />只读体检 · 本机快照</span>
        </div>
      </header>

      <DocHero
        data={data}
        report={activeReport}
        health={health}
        checking={displayChecking}
        canCreate={canCreate}
        historyCount={history.length}
        restoredLabel={restoredLabel}
        onRun={runDoctor}
        onCreate={openCreateFromHero}
        onOpenTime={() => setTab("time")}
      />

      <div className="ob-doc-tabs" role="tablist" aria-label="体检与时光机">
        <button
          ref={(node) => { tabRefs.current.doctor = node; }}
          id="ob-doc-tab-doctor"
          type="button"
          role="tab"
          aria-selected={tab === "doctor"}
          aria-controls="ob-doc-panel-doctor"
          tabIndex={tab === "doctor" ? 0 : -1}
          className={cx("ob-doc-tab", tab === "doctor" && "is-active")}
          onClick={() => setTab("doctor")}
          onKeyDown={handleTabKeyDown}
        >
          <span className="ob-doc-tab__icon"><Icon name="shield" size={15} /></span>
          <span className="ob-doc-tab__text"><strong>体检报告</strong><small>仓库、同步、注入与工具健康</small></span>
          <span className={cx("ob-doc-tab__badge", `is-${doctorBadgeTone}`)}>{doctorBadge}</span>
        </button>
        <button
          ref={(node) => { tabRefs.current.time = node; }}
          id="ob-doc-tab-time"
          type="button"
          role="tab"
          aria-selected={tab === "time"}
          aria-controls="ob-doc-panel-time"
          tabIndex={tab === "time" ? 0 : -1}
          className={cx("ob-doc-tab", tab === "time" && "is-active")}
          onClick={() => setTab("time")}
          onKeyDown={handleTabKeyDown}
        >
          <span className="ob-doc-tab__icon"><Icon name="history" size={15} /></span>
          <span className="ob-doc-tab__text"><strong>时光机</strong><small>本机快照、对比、导入与恢复</small></span>
          <span className="ob-doc-tab__badge is-muted">{history.length} / {historyLimit}</span>
        </button>
      </div>

      <DoctorPanel
        id="ob-doc-panel-doctor"
        hidden={tab !== "doctor"}
        report={activeReport}
        diff={activeReport ? diff : null}
        previousAt={activeReport ? previousAt : null}
        checking={displayChecking}
        checkError={checkError}
        onRun={runDoctor}
        pushToast={pushToast}
        now={now}
      />

      <TimePanel
        id="ob-doc-panel-time"
        hidden={tab !== "time"}
        data={data}
        now={now}
        call={call}
        mutate={mutate}
        pushToast={pushToast}
        portalRootRef={portalRootRef}
        refresh={refresh}
        refreshing={refreshing}
        createSignal={createSignal}
      />
    </div>
  );
}
