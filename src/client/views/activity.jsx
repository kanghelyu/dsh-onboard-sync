import React, { useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { ACTIVITY_KINDS, cx, dayKey, dayLabel, formatClockTime, formatRelative, formatSeconds, syncInfo, shortSha } from "../ui.jsx";
import { countUnit, getLanguage, t } from "../i18n.js";
import { activityDetailHint, activityMessage } from "../activity-i18n.js";
const FILTERS = () => [{
  key: "all",
  label: t("全部")
}, {
  key: "sync",
  label: t("同步")
}, {
  key: "local",
  label: t("本地变更")
}, {
  key: "error",
  label: t("异常")
}];
function filterActivity(items, filter) {
  if (filter === "all") return items;
  return items.filter(item => {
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
  if (Array.isArray(detail.added) && detail.added.length) chips.push({
    tone: "mint",
    label: t("新增 {{v0}}", {
      v0: detail.added.length
    })
  });
  if (Array.isArray(detail.updated) && detail.updated.length) chips.push({
    tone: "cyan",
    label: t("更新 {{v0}}", {
      v0: detail.updated.length
    })
  });
  if (Array.isArray(detail.removed) && detail.removed.length) chips.push({
    tone: "red",
    label: t("移除 {{v0}}", {
      v0: detail.removed.length
    })
  });
  if (detail.keptCache) chips.push({
    tone: "amber",
    label: t("已保留旧缓存")
  });
  if (detail.code) chips.push({
    tone: "amber",
    label: detail.code
  });
  if (detail.refreshOk === false) chips.push({
    tone: "amber",
    label: t("同步刷新失败 · 待重试")
  });
  if (detail.branchCleanup && typeof detail.branchCleanup === "object" && detail.branchCleanup.ok === false) {
    chips.push({
      tone: "amber",
      label: t("受管分支未清理")
    });
  }
  return chips.length ? chips : null;
}
function detailList(item) {
  const detail = item.detail;
  if (!detail || typeof detail !== "object") return null;
  const rows = [];
  if (Array.isArray(detail.added)) rows.push([t("新增"), detail.added]);
  if (Array.isArray(detail.updated)) rows.push([t("更新"), detail.updated]);
  if (Array.isArray(detail.removed)) rows.push([t("移除"), detail.removed]);
  return rows.some(row => row[1].length) ? rows : null;
}
export function ActivityView({
  data,
  now,
  refresh,
  refreshing,
  pushToast
}) {
  const {
    activity,
    status,
    repository,
    settings
  } = data;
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
      success: all.filter(item => item.kind === "success" || item.kind === "seed").length,
      errors: all.filter(item => item.kind === "error" || item.kind === "warning").length,
      local: all.filter(item => item.kind === "override" || item.kind === "setting").length
    };
  }, [activity]);
  const toggle = id => setExpanded(previous => ({
    ...previous,
    [id]: !previous[id]
  }));
  function onTabKeyDown(event, index) {
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % FILTERS().length;else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + FILTERS().length) % FILTERS().length;else if (event.key === "Home") next = 0;else if (event.key === "End") next = FILTERS().length - 1;
    if (next === null) return;
    event.preventDefault();
    setFilter(FILTERS()[next].key);
    tabRefs.current[next]?.focus();
  }
  return <div className="ob-page ob-activity">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />ACTIVITY LOG <span className="ob-eyebrow__slash">/</span>{t(" 动态")}</div>
        <h1 className="ob-pagehead__title">{t("同步动态")}</h1>
          <p className="ob-pagehead__desc">{t("同步成功、远端变更、失败退避与本地覆盖都会写入这里，最近保留 ")}{activity?.length ?? 0}{t(" 条。排查问题或回顾团队规范演进时，不必再猜发生了什么。")}</p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-pagehead__count"><strong>{stats.total}</strong><span>{countUnit(stats.total, "条记录", " record", " records").trimStart()}</span></div>
          <div className="ob-pagehead__count-sub">{t("最近一次：")}{formatRelative(status.lastAttemptAt, now)}</div>
        </div>
      </header>

      <div className="ob-activity-stats">
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-mint"><Icon name="check" size={16} /></span>
          <div><strong>{stats.success}</strong><span>{t("同步成功")}</span></div>
        </div>
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-red"><Icon name="alert" size={16} /></span>
          <div><strong>{stats.errors}</strong><span>{t("异常记录")}</span></div>
        </div>
        <div className="ob-activity-stat">
          <span className="ob-activity-stat__icon is-cyan"><Icon name="sliders" size={16} /></span>
          <div><strong>{stats.local}</strong><span>{t("本地变更")}</span></div>
        </div>
        <div className="ob-activity-stat ob-activity-stat--grow">
          <span className={cx("ob-activity-stat__icon", `is-${info.tone}`)}><Icon name="repo" size={16} /></span>
          <div className="ob-activity-stat__repo">
            <strong>{repository.owner}/{repository.repo}</strong>
            <span>{settings.paused ? t("自动轮询已暂停") : t("每 ") + formatSeconds(settings.refreshIntervalSeconds) + " · " + t("自动校验")} · rev {shortSha(status.revision, 8) || "seed"}</span>
          </div>
          <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={refresh} disabled={refreshing || status.syncing}>
            <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
            {refreshing || status.syncing ? t("同步中…") : t("立即同步")}
          </button>
        </div>
      </div>

      <section className="ob-activity-card">
        <div className="ob-activity-card__bar">
          <div className="ob-activity-filters" role="tablist" aria-label={t("筛选活动")}>
            {FILTERS().map((entry, index) => <button key={entry.key} ref={node => {
            tabRefs.current[index] = node;
          }} id={`ob-activity-tab-${entry.key}`} type="button" role="tab" aria-selected={filter === entry.key} aria-controls="ob-activity-panel" tabIndex={filter === entry.key ? 0 : -1} className={cx("ob-activity-filter", filter === entry.key && "is-active")} onClick={() => setFilter(entry.key)} onKeyDown={event => onTabKeyDown(event, index)}>
                {entry.label}
              </button>)}
          </div>
          <span className="ob-activity-card__hint">{t("时间为本地时区 · 按天分组")}</span>
        </div>

        <div id="ob-activity-panel" role="tabpanel" aria-labelledby={`ob-activity-tab-${filter}`} tabIndex={0}>
        {groups.length === 0 ? <div className="ob-activity-empty">
            <span className="ob-activity-empty__icon"><Icon name="activity" size={26} /></span>
            <strong>{filter === "all" ? t("还没有活动记录") : t("这个筛选条件下没有记录")}</strong>
            <p>{filter === "all" ? t("首次同步或调整任意设置后，这里会开始记录。") : t("换一个筛选条件，或点击「立即同步」生成一条新记录。")}</p>
            {filter !== "all" && <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => setFilter("all")}>{t("查看全部")}</button>}
          </div> : <div className="ob-timeline">
            {groups.map(group => <div key={group.key} className="ob-timeline-day">
                <div className="ob-timeline-day__head">
                  <span className="ob-timeline-day__label">{group.label}</span>
                  <span className="ob-timeline-day__line" />
                  <span className="ob-timeline-day__count">{group.items.length}{countUnit(group.items.length, " 条", " update", " updates")}</span>
                </div>
                <div className="ob-timeline-day__items">
                  {group.items.map(item => {
                const kind = ACTIVITY_KINDS[item.kind] || ACTIVITY_KINDS.info;
                const chips = detailChips(item);
                const rows = detailList(item);
                const hasMore = Boolean(rows) || item.detail && (item.detail.hint || item.detail.message);
                const isOpen = Boolean(expanded[item.id]);
                return <article key={item.id} className={cx("ob-timeline-row", `is-${kind.tone}`, isOpen && "is-open")}>
                        <div className={cx("ob-timeline-row__marker", `is-${kind.tone}`)}>
                          <Icon name={kind.icon} size={15} />
                        </div>
                        <div className="ob-timeline-row__body">
                          <div className="ob-timeline-row__top">
                            <span className={cx("ob-timeline-row__kind", `is-${kind.tone}`)}>{kind.label}</span>
                            <time dateTime={item.at} title={new Date(item.at).toLocaleString(getLanguage() === "en" ? "en-US" : "zh-CN")}>{formatClockTime(item.at)}</time>
                            <span className="ob-timeline-row__rel">{formatRelative(item.at, now)}</span>
                          </div>
                          <p className="ob-timeline-row__message">{activityMessage(item)}</p>
                          {(chips || hasMore) && <div className="ob-timeline-row__meta">
                              {chips?.map(chip => <span key={chip.label} className={cx("ob-mini-chip", `is-${chip.tone}`)}>{chip.label}</span>)}
                              {hasMore && <button type="button" className="ob-timeline-row__more" onClick={() => toggle(item.id)} aria-expanded={isOpen}>
                                  {isOpen ? t("收起") : t("详情")} <Icon name="chevronDown" size={13} className={cx("ob-chevron", isOpen && "is-open")} />
                                </button>}
                            </div>}
                          {isOpen && <div className="ob-timeline-row__detail">
                              {item.detail?.hint && <div className="ob-timeline-row__hint"><Icon name="info" size={14} /> {activityDetailHint(item)}</div>}
                              {rows?.map(([label, ids]) => ids.length > 0 && <div key={label} className="ob-timeline-row__ids">
                                  <span>{label}</span>
                                  <div>{ids.map(id => <code key={id}>{id}</code>)}</div>
                                </div>)}
                              {item.detail?.message && !item.message.includes(item.detail.message) && <div className="ob-timeline-row__hint">{activityMessage({ message: item.detail.message })}</div>}
                            </div>}
                        </div>
                      </article>;
              })}
                </div>
              </div>)}
          </div>}
        </div>
      </section>

      <div className="ob-activity-foot">
        <Icon name="shield" size={14} />
        <span>{t("日志仅保存在本机数据目录，不会上传到任何服务器。最多保留最近 60 条，可在设置中查看数据位置或查看接入说明。")}</span>
      </div>
    </div>;
}
