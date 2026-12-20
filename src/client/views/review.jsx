import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { useModalFocus } from "../modal.js";
import {
  EmptyState,
  Skeleton,
  cx,
  formatRelative,
  shortSha
} from "../ui.jsx";

const AUTOREFRESH_MS = 30000;

const STATE_META = {
  open: { label: "开放", tone: "open" },
  merged: { label: "已合并", tone: "merged" },
  closed: { label: "已关闭", tone: "closed" }
};

const FILTERS = [
  { key: "all", label: "全部" },
  { key: "open", label: "开放" },
  { key: "merged", label: "已合并" },
  { key: "closed", label: "已关闭" }
];

const KIND_META = {
  added: { label: "新增", icon: "plus", tone: "mint" },
  updated: { label: "更新", icon: "pen", tone: "cyan" },
  removed: { label: "删除", icon: "trash", tone: "rose" },
  unchanged: { label: "未变", icon: "minus", tone: "muted" }
};

const MANIFEST_MODE = {
  explicit: "显式清单",
  auto: "自动发现",
  unknown: "无法确认",
  none: "无清单"
};

const FIELD_STATUS_LABEL = { added: "新增", removed: "移除", changed: "修改" };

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

function stateOf(item) {
  if (item?.state === "merged") return STATE_META.merged;
  if (item?.state === "closed") return STATE_META.closed;
  return STATE_META.open;
}

function signalOf(item) {
  if (item.state === "merged") return { tone: "muted", icon: "check", label: "已归档 · 合并" };
  if (item.state === "closed") return { tone: "muted", icon: "minus", label: "已归档 · 关闭" };
  if (item.summarySkipped) return { tone: "checking", icon: "clock", label: "摘要未评估" };
  if (item.summaryError) return { tone: "blocked", icon: "alert", label: "摘要评估失败" };
  if (!item.sameRepo) return { tone: "muted", icon: "info", label: "非本仓库 PR" };
  if (!item.managedBranch) return { tone: "blocked", icon: "alert", label: "非受管分支" };
  if (!item.summary) return { tone: "checking", icon: "clock", label: "正在评估" };
  if (item.summary.mergeReady) {
    return item.summary.warningsCount
      ? { tone: "warn", icon: "alert", label: `可合并 · ${item.summary.warningsCount} 条提醒` }
      : { tone: "ok", icon: "shield", label: "门禁通过 · 可合并" };
  }
  return { tone: "blocked", icon: "alert", label: `${item.summary.blockersCount} 项阻塞` };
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

function formatMetaValue(value) {
  if (value === undefined || value === null || value === "") return "（空）";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function reviewTone(detail) {
  if (detail.state === "merged") return "merged";
  if (detail.state === "closed") return "closed";
  return detail.verdict?.mergeReady ? "ready" : "blocked";
}

function reviewCopy(detail, now, status) {
  const verdict = detail.verdict || {};
  const warnings = Array.isArray(verdict.warnings) ? verdict.warnings : [];
  const blockers = Array.isArray(verdict.blockers) ? verdict.blockers : [];
  const checks = Array.isArray(detail.checks) ? detail.checks : [];
  const gateText = checks.length ? `${checks.length} 项门禁` : "门禁";
  const outcome = detail.reviewOutcome || null;
  const cleanupFailed = Boolean(outcome?.branchCleanup && outcome.branchCleanup.ok === false);
  const cleanupNote = cleanupFailed ? " 受管分支未能自动清理，可在 GitHub 手动删除。" : "";
  if (detail.state === "merged") {
    const when = detail.mergedAt ? `${formatRelative(detail.mergedAt, now)}完成合并` : "已合并";
    const syncedAt = status?.lastSuccessAt ? Date.parse(status.lastSuccessAt) : NaN;
    const outcomeAt = outcome?.at ? Date.parse(outcome.at) : NaN;
    const syncedLater = Number.isFinite(syncedAt) && Number.isFinite(outcomeAt) && syncedAt > outcomeAt;
    const refreshed = outcome?.refreshOk === true || syncedLater;
    const failed = outcome?.refreshOk === false && !syncedLater;
    if (failed) {
      return {
        kicker: "MERGED / 规范待刷新",
        title: "已合并，但规范尚未刷新到本地",
        desc: `${when}，合并本身已成功并归档；随后的同步刷新失败，客户端会按同步间隔自动重试，也可以到概览手动同步。${cleanupNote}`
      };
    }
    if (refreshed) {
      return {
        kicker: "MERGED / 已归档",
        title: "已合并，规范回到同步链路",
        desc: `${when}，当前审阅快照仅作留存；规范内容已随合并后的刷新进入团队上下文。${cleanupNote}`
      };
    }
    return {
      kicker: "MERGED / 已归档",
      title: "已合并，规范已归档",
      desc: `${when}，当前审阅快照仅作留存；合并后的同步结果请以同步状态与活动记录为准。${cleanupNote}`
    };
  }
  if (detail.state === "closed") {
    return {
      kicker: "CLOSED / 已归档",
      title: "已关闭，未合入任何变更",
      desc: `这个 PR 已关闭，没有修改 ${detail.base || "默认分支"}。${cleanupNote || "需要调整时可以重新从创作工坊发起提案。"}`
    };
  }
  if (verdict.mergeReady) {
    return {
      kicker: "READY TO MERGE / 门禁通过",
      title: "门禁通过，可以合并",
      desc: warnings.length
        ? `${gateText}全部通过，另有 ${warnings.length} 条提醒供你判断。合并时会再次校验 headSha，并以 squash 方式合入、刷新规范。`
        : `${gateText}全部通过。合并时会再次校验 headSha，并以 squash 方式合入默认分支、刷新团队规范。`
    };
  }
  return {
    kicker: "BLOCKED / 暂不能合并",
    title: "门禁未通过，暂不能合并",
    desc: blockers.length
      ? `还有 ${blockers.length} 项阻塞需要先处理。修复后把新提交推到同一分支，再点「刷新快照」核验。`
      : "当前状态不满足合并条件，请查看下方门禁与阻断原因。"
  };
}

function VerdictGlyph({ tone }) {
  const icon = tone === "ready" ? "shield" : tone === "merged" ? "check" : tone === "closed" ? "minus" : "alert";
  return (
    <span className={cx("ob-review-verdict__glyph", `is-${tone}`)} aria-hidden="true">
      <Icon name={icon} size={22} />
      <span className="ob-review-verdict__ring" />
    </span>
  );
}

function DiffHunks({ change }) {
  const body = change.body || {};
  const hunks = Array.isArray(body.hunks) ? body.hunks : [];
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
            <span className="ob-review-hunk__path">{change.path}</span>
            <code>{hunk.header}</code>
          </div>
          <div className="ob-review-hunk__body" role="group" aria-label={`${change.path} 第 ${hunkIndex + 1} 个差异片段`}>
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
        <p className="ob-review-truncate"><Icon name="info" size={12} />差异较长，只展示了前面的部分；完整正文请在 GitHub 查看文件。</p>
      )}
      {body.fallback && (
        <p className="ob-review-truncate"><Icon name="info" size={12} />正文行数或矩阵过大，已切换为保守的整块差异并限制展示行数。</p>
      )}
    </div>
  );
}

function ReviewSkeletonCard() {
  return (
    <div className="ob-review-skelcard" aria-hidden="true">
      <Skeleton className="ob-review-skel ob-review-skel--line1" />
      <Skeleton className="ob-review-skel ob-review-skel--line2" />
      <div className="ob-review-skelrow">
        <Skeleton className="ob-review-skel ob-review-skel--pill" />
        <Skeleton className="ob-review-skel ob-review-skel--pill" />
      </div>
    </div>
  );
}

function ReviewDetailSkeleton() {
  return (
    <div className="ob-card ob-review-detail-skel" role="status" aria-label="正在读取审阅详情">
      <div className="ob-review-detail-skel__head">
        <Skeleton className="ob-review-skel ob-review-skel--kicker" />
        <Skeleton className="ob-review-skel ob-review-skel--title" />
        <Skeleton className="ob-review-skel ob-review-skel--meta" />
      </div>
      <Skeleton className="ob-review-skel ob-review-skel--hero" />
      <div className="ob-review-detail-skel__metrics">
        {[0, 1, 2, 3].map((item) => <Skeleton className="ob-review-skel ob-review-skel--metric" key={item} />)}
      </div>
      <Skeleton className="ob-review-skel ob-review-skel--block" />
      <Skeleton className="ob-review-skel ob-review-skel--block ob-review-skel--tall" />
    </div>
  );
}

function PendingLabel({ hasItems, filter, hasRepository, onShowAll, onAuthor, onSettings }) {
  if (!hasRepository) {
    return (
      <div className="ob-card ob-review-void">
        <span className="ob-review-void__glyph"><Icon name="repo" size={24} /></span>
        <div className="ob-card__kicker">CONNECT A REPOSITORY</div>
        <h2>还没有绑定规范仓库</h2>
        <p>审阅室从团队 GitHub 仓库读取 Pull Request。先到设置里连接 owner/repo 并完成首次同步，再回来审阅变更。</p>
        <button type="button" className="ob-btn ob-btn--mint" onClick={onSettings}><Icon name="settings" size={15} />去设置里连接仓库</button>
      </div>
    );
  }
  if (!hasItems) {
    return (
      <div className="ob-card ob-review-void">
        <span className="ob-review-void__glyph"><Icon name="gitPull" size={24} /></span>
        <div className="ob-card__kicker">NOTHING TO REVIEW YET</div>
        <h2>还没有可审阅的 Pull Request</h2>
        <p>在创作工坊写一条规范并发起 PR，它就会出现在这里。你也可以直接在团队仓库里手工开 PR——来自受管分支的改动会被识别为审阅对象。</p>
        <button type="button" className="ob-btn ob-btn--mint" onClick={onAuthor}><Icon name="pen" size={15} />去创作工坊写标准</button>
        <div className="ob-review-void__points">
          <span><Icon name="shield" size={13} />四道门禁自动检查</span>
          <span><Icon name="code" size={13} />逐字段、逐行对照</span>
          <span><Icon name="check" size={13} />合并后同步回写</span>
        </div>
      </div>
    );
  }
  return (
    <div className="ob-card ob-review-void">
      <span className="ob-review-void__glyph"><Icon name="search" size={24} /></span>
      <div className="ob-card__kicker">EMPTY QUEUE</div>
      <h2>{filter === "open" ? "当前没有开放的 PR" : "这个筛选下没有 PR"}</h2>
      <p>换一个状态筛选，或查看全部审阅记录；已合并与已关闭的 PR 也会保留在这里，方便回溯。</p>
      <button type="button" className="ob-btn ob-btn--mint" onClick={onShowAll}><Icon name="list" size={15} />查看全部 PR</button>
    </div>
  );
}

export function ReviewView({ data, now, call, mutate, pushToast, navigate, portalRootRef }) {
  const repository = data?.repository || {};
  const hasRepository = Boolean(repository.owner && repository.repo);
  const repoText = repoLabel(repository);
  const storeKey = `${repository.fullName || `${repository.owner || ""}/${repository.repo || ""}`}|${repository.ref || ""}`;

  const [list, setList] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [listRefreshing, setListRefreshing] = useState(false);
  const [listError, setListError] = useState("");
  const [filter, setFilter] = useState("open");
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());
  const [manualRefreshing, setManualRefreshing] = useState(false);
  const [confirmKind, setConfirmKind] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const mountedRef = useRef(true);
  const listReqRef = useRef(0);
  const detailReqRef = useRef(0);
  const filterRef = useRef("open");
  const expandedForRef = useRef(null);
  const confirmRef = useRef(null);
  const confirmCancelRef = useRef(null);
  const confirmTriggerRef = useRef(null);

  const portalTarget = portalRootRef?.current || null;

  const loadList = useCallback(async ({ silent = false } = {}) => {
    if (!hasRepository) {
      setList({ items: [], total: 0, generatedAt: "" });
      setListError("");
      setListLoading(false);
      setListRefreshing(false);
      return null;
    }
    const req = ++listReqRef.current;
    if (silent) setListRefreshing(true);
    else setListLoading(true);
    try {
      const result = await call("reviewList", { request: { state: "all" } });
      if (req !== listReqRef.current || !mountedRef.current) return null;
      const items = Array.isArray(result?.items) ? result.items : [];
      const active = filterRef.current;
      const visible = active === "all" ? items : items.filter((item) => item.state === active);
      setList({ ...(result || {}), items });
      setListError("");
      setSelectedNumber((previous) => {
        if (previous != null && visible.some((item) => item.number === previous)) return previous;
        return visible[0]?.number ?? null;
      });
      return result;
    } catch (error) {
      if (req !== listReqRef.current || !mountedRef.current) return null;
      setListError(describeError(error, "无法读取审阅队列，请检查仓库权限与网络后重试。"));
      return null;
    } finally {
      if (req === listReqRef.current && mountedRef.current) {
        setListLoading(false);
        setListRefreshing(false);
      }
    }
  }, [call, hasRepository]);

  const loadDetail = useCallback(async (number, { silent = false } = {}) => {
    if (number == null || !hasRepository) return null;
    const req = ++detailReqRef.current;
    if (!silent) {
      setDetail((previous) => (previous?.number === number ? previous : null));
      setDetailLoading(true);
    }
    setDetailError("");
    try {
      const result = await call("reviewDetail", { request: { number } });
      if (req !== detailReqRef.current || !mountedRef.current) return null;
      if (result?.number !== number) throw new Error("审阅详情与所选 PR 不一致，请刷新后重试。");
      const changes = Array.isArray(result.changes) ? result.changes : [];
      setDetail(result);
      if (expandedForRef.current !== number) {
        expandedForRef.current = number;
        const first = changes.find((change) => change.kind !== "unchanged") || changes[0];
        setExpanded(new Set(first ? [first.path] : []));
      } else {
        setExpanded((previous) => {
          const valid = new Set(changes.map((change) => change.path));
          const next = new Set([...previous].filter((path) => valid.has(path)));
          return next.size === previous.size && [...next].every((path) => previous.has(path)) ? previous : next;
        });
      }
      return result;
    } catch (error) {
      if (req !== detailReqRef.current || !mountedRef.current) return null;
      setDetailError(describeError(error, "无法读取审阅详情，请稍后重试。"));
      if (!silent) setDetail(null);
      return null;
    } finally {
      if (req === detailReqRef.current && mountedRef.current) setDetailLoading(false);
    }
  }, [call, hasRepository]);

  useEffect(() => {
    mountedRef.current = true;
    loadList();
    return () => {
      mountedRef.current = false;
      listReqRef.current += 1;
      detailReqRef.current += 1;
    };
  }, [loadList, storeKey]);

  useEffect(() => {
    setConfirmKind(null);
    setActionError("");
    setList(null);
    setListError("");
    setActionBusy(false);
    setManualRefreshing(false);
    setDetail(null);
    setDetailError("");
    setDetailLoading(false);
    setSelectedNumber(null);
    setExpanded(new Set());
    expandedForRef.current = null;
    filterRef.current = "open";
    setFilter("open");
  }, [storeKey]);

  useEffect(() => {
    if (selectedNumber == null) {
      detailReqRef.current += 1;
      setDetail(null);
      setDetailLoading(false);
      setDetailError("");
      setExpanded(new Set());
      expandedForRef.current = null;
      return undefined;
    }
    loadDetail(selectedNumber);
    return undefined;
  }, [selectedNumber, loadDetail]);

  useEffect(() => {
    const tick = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      if (actionBusy || confirmKind) return;
      loadList({ silent: true });
    };
    const timer = window.setInterval(tick, AUTOREFRESH_MS);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [loadList, actionBusy, confirmKind]);

  const items = list?.items || [];
  const counts = useMemo(() => {
    const total = items.length;
    const open = items.filter((item) => item.state === "open").length;
    const merged = items.filter((item) => item.state === "merged").length;
    const closed = items.filter((item) => item.state === "closed").length;
    return { all: total, open, merged, closed };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.state === filter);
  }, [items, filter]);

  const selectedItem = selectedNumber == null ? null : items.find((item) => item.number === selectedNumber) || null;

  const changeFilter = (next) => {
    if (next === filter) return;
    filterRef.current = next;
    setFilter(next);
    setActionError("");
    const nextVisible = next === "all" ? items : items.filter((item) => item.state === next);
    setSelectedNumber((previous) => (nextVisible.some((item) => item.number === previous) ? previous : nextVisible[0]?.number ?? null));
  };

  const selectNumber = (number) => {
    if (number === selectedNumber) return;
    setActionError("");
    setDetailError("");
    setSelectedNumber(number);
  };

  const refreshSnapshot = async () => {
    if (manualRefreshing || actionBusy || !hasRepository) return;
    setManualRefreshing(true);
    try {
      await Promise.all([
        loadList({ silent: Boolean(list) }),
        detail ? loadDetail(detail.number, { silent: true }) : Promise.resolve()
      ]);
    } finally {
      if (mountedRef.current) setManualRefreshing(false);
    }
  };

  const toggleChange = (path) => {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const openConfirm = (kind, event) => {
    if (actionBusy) return;
    confirmTriggerRef.current = event?.currentTarget || null;
    setActionError("");
    setConfirmKind(kind);
  };

  const closeConfirm = useCallback(() => {
    if (actionBusy) return;
    setConfirmKind(null);
    setActionError("");
  }, [actionBusy]);

  const confirmationOpen = Boolean(confirmKind && detail);

  useModalFocus({
    containerRef: confirmRef,
    initialFocusRef: confirmCancelRef,
    returnFocusRef: confirmTriggerRef,
    onClose: closeConfirm,
    active: confirmationOpen,
    id: "review-confirm"
  });

  const confirmAction = async () => {
    if (!detail || actionBusy) return;
    const kind = confirmKind;
    const number = detail.number;
    const headSha = detail.headSha;
    const base = detail.base || "默认分支";
    setActionBusy(true);
    setActionError("");
    let result = null;
    try {
      await mutate(async () => {
        const answer = await call(kind === "merge" ? "reviewMerge" : "reviewClose", { request: { number, headSha } });
        result = answer;
        return answer?.status;
      });
      if (!mountedRef.current) return;
      // The server has archived the PR. Reflect that immediately so the old
      // "open" detail and its disabled action buttons never stay on screen
      // while the (slower) list + detail reload runs. The reload below remains
      // authoritative and replaces these provisional values.
      const archivedState = kind === "merge" ? "merged" : "closed";
      const archivedAt = new Date().toISOString();
      setDetail((previous) => {
        if (!previous || previous.number !== number) return previous;
        const verdict = previous.verdict || {};
        const refresh = result?.refresh || {};
        const branchCleanup = result?.branchCleanup ?? null;
        return {
          ...previous,
          state: archivedState,
          ...(kind === "merge"
            ? {
                mergedAt: previous.mergedAt || archivedAt,
                reviewOutcome: { action: "merged", refreshOk: refresh.ok !== false, branchCleanup, at: archivedAt }
              }
            : {
                closedAt: previous.closedAt || archivedAt,
                reviewOutcome: { action: "closed", branchCleanup, at: archivedAt }
              }),
          verdict: { ...verdict, mergeReady: false, closeReady: false, tone: archivedState, blockers: [] },
          allowedActions: { ...(previous.allowedActions || {}), merge: false, close: false }
        };
      });
      setList((previous) => previous
        ? { ...previous, items: (previous.items || []).map((item) => (item.number === number ? { ...item, state: archivedState } : item)) }
        : previous);
      setConfirmKind(null);
      filterRef.current = archivedState;
      setFilter(archivedState);
      const branchCleanup = result?.branchCleanup ?? null;
      if (kind === "merge") {
        const refresh = result?.refresh || {};
        const cleanupFailure = branchCleanup && branchCleanup.ok === false
          ? " 受管分支未能自动清理，可在 GitHub 手动删除。"
          : "";
        if (refresh.ok === false) {
          pushToast({
            kind: "error",
            title: "已合并，但同步刷新失败",
            message: `#${number} 已以 squash 方式合并到 ${base}；合并后的同步刷新失败（${refresh.error || "原因未知"}），客户端会按间隔自动重试，也可到概览手动同步。${cleanupFailure}`
          });
        } else {
          const cleaned = branchCleanup?.ok ? "，受管分支已清理" : "";
          pushToast({
            kind: "success",
            title: "已合并并同步",
            message: `#${number} 已以 squash 方式合并到 ${base}，规范已刷新到团队上下文${cleaned}。${cleanupFailure}`
          });
        }
      } else if (branchCleanup && branchCleanup.ok === false) {
        pushToast({
          kind: "error",
          title: "PR 已关闭，但受管分支未清理",
          message: `#${number} 已关闭，没有修改 ${base}；受管分支自动清理失败${branchCleanup.message ? `（${branchCleanup.message}）` : ""}，可在 GitHub 手动删除。`
        });
      } else {
        pushToast({
          kind: "success",
          title: "PR 已关闭，未合并",
          message: `#${number} 已关闭，没有修改 ${base}${branchCleanup?.ok ? "；受管分支已清理。" : "。"}`
        });
      }
      await Promise.all([loadList({ silent: false }), loadDetail(number, { silent: false })]);
    } catch (error) {
      if (!mountedRef.current) return;
      const message = describeError(error, "操作未完成，请稍后重试。");
      setActionError(message);
      if (/新提交|head|刷新/i.test(message)) {
        loadList({ silent: true });
        loadDetail(number, { silent: true });
      }
    } finally {
      if (mountedRef.current) setActionBusy(false);
    }
  };

  const checks = Array.isArray(detail?.checks) ? detail.checks : [];
  const checksOk = checks.filter((check) => check.ok).length;
  const verdict = detail?.verdict || {};
  const blockers = Array.isArray(verdict.blockers) ? verdict.blockers : [];
  const warnings = Array.isArray(verdict.warnings) ? verdict.warnings : [];
  const stats = detail?.stats || {};
  const changes = Array.isArray(detail?.changes) ? detail.changes : [];
  const manifest = detail?.manifest || null;
  const allowedMerge = Boolean(detail && (detail.allowedActions?.merge ?? verdict.mergeReady));
  const allowedClose = Boolean(detail && (detail.allowedActions?.close ?? verdict.closeReady));
  const tone = detail ? reviewTone(detail) : "blocked";
  const copy = detail ? reviewCopy(detail, now, data?.status) : null;
  const stateMeta = detail ? stateOf(detail) : null;
  const allExpanded = changes.length > 0 && changes.every((change) => expanded.has(change.path));
  const detailStale = Boolean(detail && detailError);
  const showManifest = Boolean(manifest && (manifest.changed || manifest.error || manifest.metadata?.length || manifest.beforeCount > 0 || manifest.afterCount > 0 || manifest.mode === "explicit" || manifest.mode === "unknown"));

  const modeText = (mode) => MANIFEST_MODE[mode] || mode || "未知";

  return (
    <div className="ob-page ob-review">
      <header className="ob-pagehead">
        <div>
          <span className="ob-eyebrow"><span className="ob-eyebrow__dot" />REVIEW ROOM<span className="ob-eyebrow__slash">/</span>在合并之前，把变更看清楚</span>
          <h1 className="ob-pagehead__title">审阅室</h1>
          <p className="ob-pagehead__desc">
            把创作工坊提交的规范 PR 拉到同一张审阅台：逐字段对照、逐行看 diff、逐项核门禁；确认无误后合并，让新标准自动回到同步链路。合并与关闭都只会操作受管分支上的 PR。
          </p>
        </div>
        <div className="ob-pagehead__side ob-review__headside">
          <span className="ob-bridge-source"><Icon name="repo" size={13} />{repoText}</span>
          <span className="ob-bridge-source ob-bridge-source--rev"><Icon name="gitPull" size={12} />{list ? `${list.total ?? items.length} 个 PR · ${counts.open} 开放` : "读取队列中"}</span>
        </div>
      </header>

      <div className="ob-review-grid">
        <section className="ob-card ob-review-queue" aria-labelledby="ob-review-queue-title">
          <div className="ob-review-queue__head">
            <div>
              <span className="ob-eyebrow ob-eyebrow--muted">QUEUE / 待审变更</span>
              <h2 id="ob-review-queue-title">审阅队列</h2>
            </div>
            <button
              type="button"
              className="ob-iconbtn"
              aria-label="刷新审阅队列"
              title="刷新审阅队列"
              onClick={() => loadList({ silent: Boolean(list) })}
              disabled={listLoading || listRefreshing || !hasRepository}
            >
              <Icon name="refresh" size={15} className={listRefreshing ? "ob-spin" : ""} />
            </button>
          </div>

          <div className="ob-review-filters" role="group" aria-label="按 PR 状态筛选">
            {FILTERS.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className={cx("ob-review-filter", filter === entry.key && "is-active")}
                aria-pressed={filter === entry.key}
                onClick={() => changeFilter(entry.key)}
              >
                <span>{entry.label}</span>
                <i>{counts[entry.key] ?? 0}</i>
              </button>
            ))}
          </div>

          {listError && list && (
            <div className="ob-review-stale" role="status">
              <Icon name="alert" size={13} />
              <span>刷新失败，显示上次结果：{listError}</span>
              <button type="button" className="ob-review-link" onClick={() => loadList({ silent: true })}>重试</button>
            </div>
          )}

          {listLoading && !list ? (
            <div className="ob-review-skelwrap" role="status" aria-label="正在读取审阅队列">
              <ReviewSkeletonCard />
              <ReviewSkeletonCard />
              <ReviewSkeletonCard />
            </div>
          ) : listError && !list ? (
            <EmptyState
              icon="alert"
              title="无法读取审阅队列"
              description={listError}
              action={<button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => loadList()}><Icon name="refresh" size={13} />重试</button>}
            />
          ) : visibleItems.length === 0 ? (
            <div className="ob-review-queue__empty">
              <EmptyState
                icon={!hasRepository ? "repo" : filter === "open" ? "check" : "search"}
                title={!hasRepository ? "尚未绑定仓库" : filter === "open" ? "没有开放的 PR" : "这个筛选下没有 PR"}
                description={!hasRepository ? "先在设置里连接团队 GitHub 仓库。" : filter === "open" ? "新提案会出现在这里；也可以切换到「全部」回看历史。" : "换一个筛选，或查看全部审阅记录。"}
                action={filter !== "all" && hasRepository ? <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => changeFilter("all")}>查看全部</button> : null}
              />
            </div>
          ) : (
            <div className="ob-review-list" aria-label="Pull Request 列表">
              {visibleItems.map((item) => {
                const state = stateOf(item);
                const signal = signalOf(item);
                const isSelected = selectedNumber === item.number;
                const itemStats = item.summary?.stats;
                const itemChecks = Array.isArray(item.summary?.checks) ? item.summary.checks : [];
                return (
                  <button
                    key={item.number}
                    type="button"
                    className={cx("ob-review-card", isSelected && "is-selected")}
                    aria-current={isSelected ? "true" : undefined}
                    aria-label={`PR #${item.number} ${item.title || "无标题"}，${item.draft && item.state === "open" ? "草稿 PR" : state.label}`}
                    onClick={() => selectNumber(item.number)}
                  >
                    <span className="ob-review-card__top">
                      <span className="ob-review-card__num">#{item.number}</span>
                      <span className={cx("ob-review-state", `is-${state.tone}`)}>{item.state === "open" && item.draft ? "草稿 PR" : state.label}</span>
                      {item.state === "open" && item.sameRepo === false && <span className="ob-review-flag">fork</span>}
                      {item.state === "open" && item.sameRepo !== false && item.managedBranch === false && <span className="ob-review-flag is-warn">非受管分支</span>}
                    </span>
                    <strong className="ob-review-card__title">{item.title || "（无标题 PR）"}</strong>
                    <span className="ob-review-card__meta">
                      <span><Icon name="user" size={11} />{item.author || "unknown"}</span>
                      <span className="ob-review-dotsep" aria-hidden="true">·</span>
                      <span>{formatRelative(item.updatedAt || item.createdAt, now)}更新</span>
                    </span>
                    <span className="ob-review-card__bottom">
                      <span className={cx("ob-review-signal", `is-${signal.tone}`)}>
                        <Icon name={signal.icon} size={12} />
                        {signal.label}
                      </span>
                      <span className="ob-review-card__stats">
                        {itemChecks.length > 0 && (
                          <span className="ob-review-checkdots" aria-hidden="true">
                            {itemChecks.map((check) => <i key={check.key} className={check.ok ? "is-ok" : "is-bad"} />)}
                          </span>
                        )}
                        {itemStats && itemStats.standards > 0 && <span>{itemStats.standards} 条规范</span>}
                        {itemStats && (itemStats.additions > 0 || itemStats.deletions > 0) && (
                          <span className="ob-review-card__changes">
                            <span className="is-add">+{itemStats.additions}</span>
                            <span className="is-del">−{itemStats.deletions}</span>
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="ob-review-queue__foot">
            <span><Icon name="refresh" size={11} />每 30 秒静默刷新队列</span>
            <span>{list?.generatedAt ? `${formatRelative(list.generatedAt, now)}更新` : "等待首次读取"}</span>
          </div>
        </section>

        <div className="ob-review-detailcol">
          {!detail && detailLoading && <ReviewDetailSkeleton />}

          {!detail && !detailLoading && !detailError && (
            <PendingLabel
              hasItems={items.length > 0}
              filter={filter}
              hasRepository={hasRepository}
              onShowAll={() => changeFilter("all")}
              onAuthor={() => navigate?.("authoring")}
              onSettings={() => navigate?.("settings")}
            />
          )}

          {!detail && !detailLoading && detailError && (
            <div className="ob-card ob-review-void ob-review-void--error">
              <span className="ob-review-void__glyph is-danger"><Icon name="alert" size={24} /></span>
              <div className="ob-card__kicker">REVIEW UNAVAILABLE</div>
              <h2>审阅详情没有加载出来</h2>
              <p>{detailError}</p>
              <div className="ob-review-void__actions">
                <button type="button" className="ob-btn ob-btn--mint" onClick={() => selectedNumber != null && loadDetail(selectedNumber)}><Icon name="refresh" size={14} />重试</button>
                {selectedItem?.url && <a className="ob-btn ob-btn--outline" href={selectedItem.url} target="_blank" rel="noreferrer noopener"><Icon name="github" size={14} />在 GitHub 打开 PR<Icon name="external" size={11} /></a>}
              </div>
            </div>
          )}

          {detail && (
            <div className="ob-review-detail" aria-busy={detailLoading || undefined}>
              <header className={cx("ob-review-hero", `is-${tone}`)}>
                <span className="ob-review-hero__glow" aria-hidden="true" />
                <div className="ob-review-hero__top">
                  <div className="ob-review-hero__ident">
                    <div className="ob-review-hero__kicker">
                      <Icon name="gitPull" size={13} />REVIEW SNAPSHOT<span>·</span>PR #{detail.number}
                    </div>
                    <h2 className="ob-review-hero__title">{detail.title || "（无标题 PR）"}</h2>
                    <div className="ob-review-hero__meta">
                      <span><Icon name="user" size={12} />{detail.author || "unknown"}</span>
                      <span className="ob-review-hero__branch">
                        <code>{detail.branch || "—"}</code>
                        <Icon name="arrowRight" size={11} />
                        <code>{detail.base || "—"}</code>
                      </span>
                      <span><Icon name="hash" size={11} />{detail.headSha ? shortSha(detail.headSha, 10) : "无 headSha"}</span>
                      <span><Icon name="clock" size={12} />{formatRelative(detail.updatedAt, now)}更新</span>
                    </div>
                  </div>
                  <div className="ob-review-hero__tools">
                    <span className={cx("ob-review-state", `is-${stateMeta.tone}`)}>{detail.state === "open" && detail.draft ? "草稿 PR" : stateMeta.label}</span>
                    {detail.url && (
                      <a className="ob-btn ob-btn--sm ob-btn--outline" href={detail.url} target="_blank" rel="noreferrer noopener">
                        <Icon name="github" size={14} />GitHub<Icon name="external" size={11} />
                      </a>
                    )}
                  </div>
                </div>

                <div className={cx("ob-review-verdict", `is-${tone}`)} role="status">
                  <VerdictGlyph tone={tone} />
                  <div className="ob-review-verdict__copy">
                    <span className="ob-review-verdict__kicker">{copy.kicker}</span>
                    <strong>{copy.title}</strong>
                    <p>{copy.desc}</p>
                  </div>
                </div>

                {blockers.length > 0 && (
                  <div className="ob-review-issues is-blockers" role="note" aria-label="阻塞项">
                    <div className="ob-review-issues__head"><Icon name="alert" size={14} /><strong>阻塞项</strong><span>{blockers.length}</span></div>
                    <ul>{blockers.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
                  </div>
                )}
                {warnings.length > 0 && (
                  <div className={cx("ob-review-issues", blockers.length > 0 ? "is-warnings" : "is-ready-notes")} role="note" aria-label="提醒">
                    <div className="ob-review-issues__head"><Icon name="info" size={14} /><strong>提醒</strong><span>{warnings.length}</span></div>
                    <ul>{warnings.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
                  </div>
                )}

                <div className="ob-review-hero__actions">
                  <button
                    type="button"
                    className="ob-btn ob-btn--sm ob-btn--ghost"
                    onClick={refreshSnapshot}
                    disabled={manualRefreshing || actionBusy || detailLoading}
                  >
                    <Icon name="refresh" size={14} className={manualRefreshing ? "ob-spin" : ""} />
                    {manualRefreshing ? "刷新中…" : "刷新快照"}
                  </button>
                  <span className="ob-review-hero__spacer" />
                  {detail.state === "open" ? (
                    <>
                      <button
                        type="button"
                        className="ob-btn ob-btn--sm ob-btn--outline ob-review-closebtn"
                        onClick={(event) => openConfirm("close", event)}
                        disabled={!allowedClose || actionBusy || detailLoading}
                        title={!allowedClose ? "当前 PR 状态不允许从这里关闭" : undefined}
                      >
                        <Icon name="close" size={14} />关闭 PR
                      </button>
                      <button
                        type="button"
                        className="ob-btn ob-btn--sm ob-btn--mint"
                        onClick={(event) => openConfirm("merge", event)}
                        disabled={!allowedMerge || actionBusy || detailLoading}
                        title={!allowedMerge ? "先处理阻塞项再合并" : undefined}
                      >
                        <Icon name="shield" size={14} />合并 PR
                      </button>
                    </>
                  ) : (
                    <span className="ob-review-hero__archived">
                      <Icon name={detail.state === "merged" ? "check" : "minus"} size={13} />
                      {detail.state === "merged" ? "已合并，仅保留记录" : "已关闭，仅保留记录"}
                    </span>
                  )}
                </div>
              </header>

              {detailStale && (
                <div className="ob-review-stale is-detail" role="status">
                  <Icon name="alert" size={13} />
                  <span>快照刷新失败，显示的是上一次结果：{detailError}</span>
                  <button type="button" className="ob-review-link" onClick={() => loadDetail(detail.number, { silent: true })}>重试</button>
                </div>
              )}

              <div className="ob-review-metrics" aria-label="变更统计">
                <div className="ob-review-metric">
                  <span className="ob-review-metric__label"><Icon name="library" size={13} />规范变更</span>
                  <strong className="ob-review-metric__num">{stats.standards ?? changes.length}<small>条</small></strong>
                  <span className="ob-review-metric__sub">新增 {stats.added ?? 0} · 更新 {stats.updated ?? 0} · 删除 {stats.removed ?? 0}</span>
                </div>
                <div className="ob-review-metric">
                  <span className="ob-review-metric__label"><Icon name="file" size={13} />文件范围</span>
                  <strong className="ob-review-metric__num">{stats.allowed ?? 0}<small>/ {stats.files ?? 0} 个受管</small></strong>
                  <span className="ob-review-metric__sub">{stats.allowed === stats.files ? "改动全部位于受管范围" : "有改动落在受管范围之外"}</span>
                </div>
                <div className="ob-review-metric">
                  <span className="ob-review-metric__label"><Icon name="code" size={13} />行变更</span>
                  <strong className="ob-review-metric__num ob-review-metric__num--lines"><span className="is-add">+{stats.additions ?? 0}</span><span className="is-del">−{stats.deletions ?? 0}</span></strong>
                  <span className="ob-review-metric__sub">按 GitHub PR 文件统计</span>
                </div>
                <div className="ob-review-metric">
                  <span className="ob-review-metric__label"><Icon name="list" size={13} />清单状态</span>
                  <strong className="ob-review-metric__num ob-review-metric__num--mode">{showManifest ? (manifest?.changed ? "有变更" : modeText(manifest?.mode)) : "未涉及"}</strong>
                  <span className="ob-review-metric__sub">{manifest && manifest.changed ? `登记条目 ${manifest.beforeCount ?? 0} → ${manifest.afterCount ?? 0}` : manifest ? `${manifest.afterCount ?? 0} 条登记 · ${modeText(manifest.mode)}` : "未改动受管清单"}</span>
                </div>
              </div>

              {checks.length > 0 && (
                <section className="ob-card ob-review-section" aria-labelledby="ob-review-gates-title">
                  <div className="ob-review-sechead">
                    <div>
                      <span className="ob-eyebrow ob-eyebrow--muted">GATES / 四则门禁</span>
                      <h3 id="ob-review-gates-title">合并前检查</h3>
                    </div>
                    <span className={cx("ob-review-gatecount", checksOk === checks.length ? "is-ok" : "is-bad")}>
                      <Icon name={checksOk === checks.length ? "shield" : "alert"} size={13} />
                      {checksOk}/{checks.length} 通过
                    </span>
                  </div>
                  <ol className="ob-review-gates">
                    {checks.map((check, index) => (
                      <li key={check.key || index} className={cx("ob-review-gate", check.ok ? "is-ok" : "is-bad")}>
                        <span className="ob-review-gate__num">{String(index + 1).padStart(2, "0")}</span>
                        <span className="ob-review-gate__icon" aria-hidden="true"><Icon name={check.ok ? "check" : "close"} size={14} /></span>
                        <div className="ob-review-gate__copy">
                          <strong>{check.label}{!check.ok && <span className="ob-review-gate__badge">未通过</span>}</strong>
                          <p>{check.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {showManifest && (
                <section className="ob-card ob-review-section ob-review-manifest" aria-labelledby="ob-review-manifest-title">
                  <div className="ob-review-sechead">
                    <div>
                      <span className="ob-eyebrow ob-eyebrow--muted">MANIFEST / 同步清单</span>
                      <h3 id="ob-review-manifest-title">清单与登记</h3>
                    </div>
                    <span className={cx("ob-review-mtag", `is-${manifest?.mode || "unknown"}`)}>
                      <Icon name="list" size={12} />{modeText(manifest?.mode)}
                    </span>
                  </div>
                  <div className="ob-review-manifest__row">
                    <span className="ob-review-manifest__note">
                      {manifest?.changed
                        ? `清单发生变更：${modeText(manifest.beforeMode)} → ${modeText(manifest.mode)}，登记 ${manifest.beforeCount ?? 0} → ${manifest.afterCount ?? 0} 条。`
                        : `清单未改动，当前为${modeText(manifest?.mode)}，共登记 ${manifest?.afterCount ?? 0} 条。`}
                    </span>
                    {(manifest?.added?.length > 0 || manifest?.removed?.length > 0) && (
                      <div className="ob-review-manifest__chips">
                        {(manifest.added || []).map((path) => <span key={`a-${path}`} className="ob-review-mchip is-added">+ {path}</span>)}
                        {(manifest.removed || []).map((path) => <span key={`r-${path}`} className="ob-review-mchip is-removed">− {path}</span>)}
                      </div>
                    )}
                  </div>
                  {manifest?.metadata?.length > 0 && (
                    <div className="ob-review-metarows">
                      {manifest.metadata.map((entry) => (
                        <div className="ob-review-metarow" key={entry.key}>
                          <span className="ob-review-metarow__label">{entry.label || entry.key}</span>
                          <div className="ob-review-metarow__values">
                            <span className="ob-review-metarow__before">{formatMetaValue(entry.before)}</span>
                            <Icon name="arrowRight" size={11} />
                            <span className="ob-review-metarow__after">{formatMetaValue(entry.after)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {manifest?.error && (
                    <div className="ob-review-manifest__error"><Icon name="alert" size={13} /><span>{manifest.error}</span></div>
                  )}
                </section>
              )}

              <section className="ob-card ob-review-section ob-review-changes" aria-labelledby="ob-review-changes-title">
                <div className="ob-review-sechead">
                  <div>
                    <span className="ob-eyebrow ob-eyebrow--muted">DIFF / 变更内容</span>
                    <h3 id="ob-review-changes-title">规范与正文对照</h3>
                  </div>
                  <div className="ob-review-changes__tools">
                    <span className="ob-review-changes__count">{changes.length} 个受管文件</span>
                    {changes.length > 1 && (
                      <button
                        type="button"
                        className="ob-review-link"
                        onClick={() => setExpanded(allExpanded ? new Set() : new Set(changes.map((change) => change.path)))}
                      >
                        {allExpanded ? "全部收起" : "全部展开"}
                      </button>
                    )}
                  </div>
                </div>

                {changes.length === 0 ? (
                  <EmptyState
                    icon="file"
                    title="这个 PR 没有改动受管规范文件"
                    description="受管范围是 standards/*.md、.onboard-sync.json 与规范 meta 目录；其它文件只计入范围检查。"
                  />
                ) : (
                  <div className="ob-review-changes__list">
                    {changes.map((change, index) => {
                      const kind = KIND_META[change.kind] || KIND_META.updated;
                      const isOpen = expanded.has(change.path);
                      const fields = Array.isArray(change.fields) ? change.fields : [];
                      const body = change.body || {};
                      const bodyAdded = body.added ?? 0;
                      const bodyRemoved = body.removed ?? 0;
                      const hasBodyDiff = Array.isArray(body.hunks) && body.hunks.length > 0;
                      const regionId = `ob-review-change-${index}`;
                      return (
                        <article key={`${change.path}-${index}`} className={cx("ob-review-change", isOpen && "is-open", `is-${change.kind}`)}>
                          <button
                            type="button"
                            className="ob-review-change__head"
                            aria-expanded={isOpen}
                            aria-controls={regionId}
                            onClick={() => toggleChange(change.path)}
                          >
                            <span className="ob-review-change__chev" aria-hidden="true"><Icon name="chevronRight" size={14} /></span>
                            <span className={cx("ob-review-change__kind", `is-${kind.tone}`)}><Icon name={kind.icon} size={11} />{kind.label}</span>
                            <span className="ob-review-change__id">
                              <strong>{change.title || change.id || change.path}</strong>
                              <code>{change.path}</code>
                            </span>
                            <span className="ob-review-change__stat" aria-label={`正文新增 ${bodyAdded} 行，删除 ${bodyRemoved} 行`}>
                              <span className="is-add">+{bodyAdded}</span>
                              <span className="is-del">−{bodyRemoved}</span>
                            </span>
                          </button>
                          {isOpen && (
                            <div className="ob-review-change__body" id={regionId}>
                              {change.afterError && (
                                <div className="ob-review-issue is-bad"><Icon name="alert" size={14} /><div><strong>合并后版本校验失败</strong><p>{change.afterError}</p></div></div>
                              )}
                              {change.beforeError && (
                                <div className="ob-review-issue is-warn"><Icon name="info" size={14} /><div><strong>合并前版本提示</strong><p>{change.beforeError}</p></div></div>
                              )}
                              {!change.afterError && !change.beforeError && change.kind === "added" && (
                                <p className="ob-review-change__hint"><Icon name="sparkle" size={13} />全新规范，合并后将被同步载入。</p>
                              )}
                              {!change.afterError && change.kind === "removed" && (
                                <p className="ob-review-change__hint is-warn"><Icon name="alert" size={13} />合并后这条规范将从同步中移除；请确认没有团队仍在依赖它。</p>
                              )}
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
                                            <span className="ob-review-field__tag">合并前</span>
                                            <div className="ob-review-field__val">{formatValue(field.before)}</div>
                                          </div>
                                        )}
                                        {field.status === "changed" && (
                                          <span className="ob-review-field__arrow" aria-hidden="true"><Icon name="arrowRight" size={13} /></span>
                                        )}
                                        {field.status !== "removed" && (
                                          <div className="ob-review-field__col is-after">
                                            <span className="ob-review-field__tag">合并后</span>
                                            <div className="ob-review-field__val">{formatValue(field.after)}</div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {hasBodyDiff ? (
                                <DiffHunks change={change} />
                              ) : (
                                <p className="ob-review-nodiff"><Icon name="info" size={13} />{change.contentChanged === false && fields.length === 0 ? "规范化字段与正文均未变化（可能只有格式或注释调整）。" : "正文没有变化，或没有可展示的逐行差异。"}</p>
                              )}
                              <footer className="ob-review-change__foot">
                                <span className="ob-review-change__filemeta">
                                  <Icon name="file" size={12} />{change.path}
                                  {change.id && <span>· id <code>{change.id}</code></span>}
                                </span>
                                {detail.url && (
                                  <a className="ob-review-link" href={`${detail.url}/files`} target="_blank" rel="noreferrer noopener">
                                    在 GitHub 查看完整 diff<Icon name="external" size={11} />
                                  </a>
                                )}
                              </footer>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <footer className="ob-review-footnote">
                <Icon name="lock" size={13} />
                <span>
                  以上结论基于读取时的 headSha 与仓库状态。合并或关闭时主机会重新读取 PR、再次校验门禁与 headSha；若期间有新提交或分支保护拦截，操作会被拒绝，不会改写默认分支。
                </span>
              </footer>
            </div>
          )}
        </div>
      </div>

      {confirmationOpen && (() => {
        const modal = (
          <div className="ob-amodal ob-review-modal" data-ob-layer={`review-${confirmKind}`}>
            <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeConfirm} />
            <div
              ref={confirmRef}
              className={cx("ob-amodal__dialog ob-review-confirm", confirmKind === "close" && "is-close")}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="ob-review-confirm-title"
              aria-describedby="ob-review-confirm-desc"
              tabIndex={-1}
            >
              <header className="ob-amodal__head">
                <span className={cx("ob-amodal__glyph", confirmKind === "close" && "is-danger")}>
                  <Icon name={confirmKind === "merge" ? "shield" : "close"} size={20} />
                </span>
                <div className="ob-amodal__title">
                  <div className="ob-card__kicker">{confirmKind === "merge" ? "MERGE & SYNC / 合并并回写" : "CLOSE PULL REQUEST / 关闭未合并 PR"}</div>
                  <h3 id="ob-review-confirm-title">
                    {confirmKind === "merge" ? `合并 PR #${detail.number} 到 ${detail.base || "默认分支"}？` : `关闭 PR #${detail.number}，不合并？`}
                  </h3>
                </div>
                <button type="button" className="ob-iconbtn" aria-label="关闭确认对话框" onClick={closeConfirm} disabled={actionBusy}>
                  <Icon name="close" size={16} />
                </button>
              </header>
              <p id="ob-review-confirm-desc" className="ob-amodal__desc">
                {confirmKind === "merge"
                  ? "这会以 squash 方式把当前 head 合入默认分支，合并成功后自动刷新同步，让新规范回到团队的上下文里。提交后 GitHub 仍可能拒绝（例如分支保护或新提交）；失败时不会改写默认分支。"
                  : "PR 会被关闭且不合入，已写入的规范文件不会删除，受管分支会尝试清理。之后仍可从创作工坊重新发起提案。"}
              </p>

              <div className="ob-review-confirm__summary">
                <div className="ob-review-confirm__pr">
                  <strong>{detail.title || "（无标题 PR）"}</strong>
                  <span>
                    <code>{detail.branch || "—"}</code>
                    <Icon name="arrowRight" size={11} />
                    <code>{detail.base || "—"}</code>
                  </span>
                </div>
                <dl className="ob-review-confirm__grid">
                  <div><dt>Head SHA</dt><dd><code>{detail.headSha ? shortSha(detail.headSha, 10) : "—"}</code></dd></div>
                  <div>
                    <dt>{confirmKind === "merge" ? "门禁" : "PR 状态"}</dt>
                    <dd>{confirmKind === "merge" ? `${checksOk}/${checks.length} 项通过` : detail.draft ? "草稿 PR" : "开放"}</dd>
                  </div>
                  <div><dt>规范</dt><dd>{stats.standards ?? changes.length} 条 · +{stats.additions ?? 0} −{stats.deletions ?? 0}</dd></div>
                  <div><dt>提醒</dt><dd>{warnings.length} 条</dd></div>
                </dl>
              </div>

              {confirmKind === "merge" && warnings.length > 0 && (
                <ul className="ob-review-confirm__warns">
                  {warnings.map((entry, index) => <li key={index}><Icon name="info" size={12} />{entry}</li>)}
                </ul>
              )}

              {actionError && (
                <div className="ob-review-modalerror" role="alert">
                  <Icon name="alert" size={15} />
                  <div><strong>操作未完成</strong><p>{actionError}</p></div>
                </div>
              )}

              <div className="ob-amodal__actions">
                <button ref={confirmCancelRef} type="button" className="ob-btn ob-btn--outline" onClick={closeConfirm} disabled={actionBusy}>
                  {confirmKind === "merge" ? "再检查一下" : "保留 PR"}
                </button>
                <button
                  type="button"
                  className={cx("ob-btn", confirmKind === "merge" ? "ob-btn--mint" : "ob-btn--danger")}
                  onClick={confirmAction}
                  disabled={actionBusy || !detail.headSha}
                >
                  <Icon name={confirmKind === "merge" ? "shield" : "close"} size={15} />
                  {actionBusy
                    ? confirmKind === "merge" ? "合并中…" : "关闭中…"
                    : confirmKind === "merge" ? "确认合并并同步" : "确认关闭 PR"}
                </button>
              </div>
            </div>
          </div>
        );
        return portalTarget ? createPortal(modal, portalTarget) : modal;
      })()}
    </div>
  );
}
