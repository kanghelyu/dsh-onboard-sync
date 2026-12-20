import React, { useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import {
  ACTIVITY_KINDS,
  cx,
  dayKey,
  dayLabel,
  formatClockTime,
  formatRelative,
  formatSeconds,
  syncInfo,
  shortSha
} from "../ui.jsx";

const FILTERS = [
  { key: "all", label: "全部" },
  { key: "sync", label: "同步" },
  { key: "local", label: "本地变更" },
  { key: "error", label: "异常" }
];

function filterActivity(items, filter) {
  if (filter === "all") return items;
  return items.filter((item) => {
    if (filter === "sync") return ["success", "info", "seed"].includes(item.kind);
    if (filter === "local") return ["override", "setting"].includes(item.kind);
    if (filter === "error") return item.kind === "error" || item.kind === "warning";
    return true;
  });
}

function detailChips(item) {
  const detail = item.detail;
  if (!detail || typeof detail !== "object") return null;
  const chips = [];
  if (Array.isArray(detail.added) && detail.added.length) chips.push({ tone: "mint", label: `新增 ${detail.added.length}` });
  if (Array.isArray(detail.updated) && detail.updated.length) chips.push({ tone: "cyan", label: `更新 ${detail.updated.length}` });
  if (Array.isArray(detail.removed) && detail.removed.length) chips.push({ tone: "red", label: `移除 ${detail.removed.length}` });
  if (detail.keptCache) chips.push({ tone: "amber", label: "已保留旧缓存" });
  if (detail.code) chips.push({ tone: "amber", label: detail.code });
  if (detail.refreshOk === false) chips.push({ tone: "amber", label: "同步刷新失败 · 待重试" });
  if (detail.branchCleanup && typeof detail.branchCleanup === "object" && detail.branchCleanup.ok === false) {
    chips.push({ tone: "amber", label: "受管分支未清理" });
  }
  return chips.length ? chips : null;
}

function detailList(item) {
  const detail = item.detail;
  if (!detail || typeof detail !== "object") return null;
  const rows = [];
  if (Array.isArray(detail.added)) rows.push(["新增", detail.added]);
  if (Array.isArray(detail.updated)) rows.push(["更新", detail.updated]);
  if (Array.isArray(detail.removed)) rows.push(["移除", detail.removed]);
  return rows.some((row) => row[1].length) ? rows : null;
}

export function ActivityView({ data, now, refresh, refreshing, pushToast }) {
  const { activity, status, repository, settings } = data;
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState({});
  const tabRefs = useRef([]);
  const info = syncInfo(data);

  const filtered = useMemo(() => filterActivity(activity || [], filter), [activity, filter]);
  const groups = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const key = dayKey(item.at);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return [...map.entries()].map(([key, items]) => ({
      key,
      label: dayLabel(items[0].at, now),
      items
    }));
  }, [filtered, now]);

  const stats = useMemo(() => {
    const all = activity || [];
    return {
      total: all.length,
      success: all.filter((item) => item.kind === "success" || item.kind === "seed").length,
      errors: all.filter((item) => item.kind === "error" || item.kind === "warning").length,
      local: all.filter((item) => item.kind === "override" || item.kind === "setting").length
    };
  }, [activity]);

  const toggle = (id) => setExpanded((previous) => ({ ...previous, [id]: !previous[id] }));

  function onTabKeyDown(event, index) {
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % FILTERS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + FILTERS.length) % FILTERS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = FILTERS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setFilter(FILTERS[next].key);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="ob-page ob-activity">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />ACTIVITY LOG <span className="ob-eyebrow__slash">/</span> 动态</div>
          <h1 className="ob-pagehead__title">每一次同步与覆盖，都有迹可循。</h1>
          <p className="ob-pagehead__desc">同步成功、远端变更、失败退避与本地覆盖都会写入这里，最近保留 {activity?.length ?? 0} 条。排查问题或回顾团队规范演进时，不必再猜发生了什么。</p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-pagehead__count"><strong>{stats.total}</strong><span>条记录</span></div>
          <div className="ob-pagehead__count-sub">最近一次：{formatRelative(status.lastAttemptAt, now)}</div>
        </div>
      </header>

      <div className="ob-activity-stats">
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-mint"><Icon name="check" size={16} /></span>
          <div><strong>{stats.success}</strong><span>同步成功</span></div>
        </div>
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-red"><Icon name="alert" size={16} /></span>
          <div><strong>{stats.errors}</strong><span>异常记录</span></div>
        </div>
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-cyan"><Icon name="sliders" size={16} /></span>
          <div><strong>{stats.local}</strong><span>本地变更</span></div>
        </div>
        <div className="ob-activity-stat ob-activity-stat--grow">
          <span className={cx("ob-activity-stat__icon", `is-${info.tone}`)}><Icon name="repo" size={16} /></span>
          <div className="ob-activity-stat__repo">
            <strong>{repository.owner}/{repository.repo}</strong>
            <span>{settings.paused ? "自动轮询已暂停" : "每 " + formatSeconds(settings.refreshIntervalSeconds) + "自动校验"} · rev {shortSha(status.revision, 8) || "seed"}</span>
          </div>
          <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={refresh} disabled={refreshing || status.syncing}>
            <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
            {refreshing || status.syncing ? "同步中…" : "立即同步"}
          </button>
        </div>
      </div>

      <section className="ob-activity-card">
        <div className="ob-activity-card__bar">
          <div className="ob-activity-filters" role="tablist" aria-label="筛选活动">
            {FILTERS.map((entry, index) => (
              <button
                key={entry.key}
                ref={(node) => { tabRefs.current[index] = node; }}
                id={`ob-activity-tab-${entry.key}`}
                type="button"
                role="tab"
                aria-selected={filter === entry.key}
                aria-controls="ob-activity-panel"
                tabIndex={filter === entry.key ? 0 : -1}
                className={cx("ob-activity-filter", filter === entry.key && "is-active")}
                onClick={() => setFilter(entry.key)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <span className="ob-activity-card__hint">时间为本地时区 · 按天分组</span>
        </div>

        <div id="ob-activity-panel" role="tabpanel" aria-labelledby={`ob-activity-tab-${filter}`} tabIndex={0}>
        {groups.length === 0 ? (
          <div className="ob-activity-empty">
            <span className="ob-activity-empty__icon"><Icon name="activity" size={26} /></span>
            <strong>{filter === "all" ? "还没有活动记录" : "这个筛选条件下没有记录"}</strong>
            <p>{filter === "all" ? "首次同步或调整任意设置后，这里会开始记录。" : "换一个筛选条件，或点击「立即同步」生成一条新记录。"}</p>
            {filter !== "all" && <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => setFilter("all")}>查看全部</button>}
          </div>
        ) : (
          <div className="ob-timeline">
            {groups.map((group) => (
              <div key={group.key} className="ob-timeline-day">
                <div className="ob-timeline-day__head">
                  <span className="ob-timeline-day__label">{group.label}</span>
                  <span className="ob-timeline-day__line" />
                  <span className="ob-timeline-day__count">{group.items.length} 条</span>
                </div>
                <div className="ob-timeline-day__items">
                  {group.items.map((item) => {
                    const kind = ACTIVITY_KINDS[item.kind] || ACTIVITY_KINDS.info;
                    const chips = detailChips(item);
                    const rows = detailList(item);
                    const hasMore = Boolean(rows) || (item.detail && (item.detail.hint || item.detail.message));
                    const isOpen = Boolean(expanded[item.id]);
                    return (
                      <article key={item.id} className={cx("ob-timeline-row", `is-${kind.tone}`, isOpen && "is-open")}>
                        <div className={cx("ob-timeline-row__marker", `is-${kind.tone}`)}>
                          <Icon name={kind.icon} size={15} />
                        </div>
                        <div className="ob-timeline-row__body">
                          <div className="ob-timeline-row__top">
                            <span className={cx("ob-timeline-row__kind", `is-${kind.tone}`)}>{kind.label}</span>
                            <time dateTime={item.at} title={new Date(item.at).toLocaleString("zh-CN")}>{formatClockTime(item.at)}</time>
                            <span className="ob-timeline-row__rel">{formatRelative(item.at, now)}</span>
                          </div>
                          <p className="ob-timeline-row__message">{item.message}</p>
                          {(chips || hasMore) && (
                            <div className="ob-timeline-row__meta">
                              {chips?.map((chip) => (
                                <span key={chip.label} className={cx("ob-mini-chip", `is-${chip.tone}`)}>{chip.label}</span>
                              ))}
                              {hasMore && (
                                <button type="button" className="ob-timeline-row__more" onClick={() => toggle(item.id)} aria-expanded={isOpen}>
                                  {isOpen ? "收起" : "详情"} <Icon name="chevronDown" size={13} className={cx("ob-chevron", isOpen && "is-open")} />
                                </button>
                              )}
                            </div>
                          )}
                          {isOpen && (
                            <div className="ob-timeline-row__detail">
                              {item.detail?.hint && (
                                <div className="ob-timeline-row__hint"><Icon name="info" size={14} /> {item.detail.hint}</div>
                              )}
                              {rows?.map(([label, ids]) => ids.length > 0 && (
                                <div key={label} className="ob-timeline-row__ids">
                                  <span>{label}</span>
                                  <div>{ids.map((id) => <code key={id}>{id}</code>)}</div>
                                </div>
                              ))}
                              {item.detail?.message && !item.message.includes(item.detail.message) && (
                                <div className="ob-timeline-row__hint">{item.detail.message}</div>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      </section>

      <div className="ob-activity-foot">
        <Icon name="shield" size={14} />
        <span>日志仅保存在本机数据目录，不会上传到任何服务器。最多保留最近 60 条，可在设置中查看数据位置或查看接入说明。</span>
      </div>
    </div>
  );
}
