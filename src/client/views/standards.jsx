import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import {
  ActivationBadge,
  EmptyState,
  PRIORITIES,
  PriorityBadge,
  Toggle,
  cx,
  formatRelative,
  laneOf
} from "../ui.jsx";

const LANE_FILTERS = [
  { key: "all", label: "全部" },
  { key: "always", label: "常驻", tone: "mint" },
  { key: "matching", label: "场景", tone: "cyan" },
  { key: "manual", label: "按需", tone: "amber" },
  { key: "disabled", label: "已停用", tone: "neutral" },
  { key: "overridden", label: "本地覆盖", tone: "violet" }
];

const SORTS = [
  { key: "order", label: "声明顺序" },
  { key: "priority", label: "优先级优先" },
  { key: "updated", label: "最近更新" },
  { key: "title", label: "标题 A–Z" }
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const parts = String(text).split(new RegExp(`(${escapeRegExp(q)})`, "ig"));
  return parts.map((part, index) =>
    index % 2 === 1 ? <mark key={index} className="ob-mark">{part}</mark> : <React.Fragment key={index}>{part}</React.Fragment>
  );
}

function matches(standard, query) {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  const haystack = [standard.title, standard.summary, standard.rule, standard.category, standard.owner, standard.id, ...(standard.tags || [])].join(" ").toLowerCase();
  return q.split(/\s+/).every((token) => haystack.includes(token));
}

export function StandardsView({ data, now, filter, setFilter, openStandard, setStandard, pushToast }) {
  const { standards, counts, repository } = data;
  const [sort, setSort] = useState("order");
  const [pendingId, setPendingId] = useState(null);
  const searchRef = useRef(null);

  const categories = useMemo(() => {
    const seen = new Map();
    for (const standard of standards) seen.set(standard.category, (seen.get(standard.category) || 0) + 1);
    return [...seen.entries()];
  }, [standards]);

  const laneCounts = useMemo(() => ({
    all: standards.length,
    always: counts.always,
    matching: counts.matching,
    manual: counts.manual,
    disabled: counts.disabled,
    overridden: counts.overridden
  }), [standards, counts]);

  const visible = useMemo(() => {
    const rank = { core: 0, recommended: 1, optional: 2 };
    let list = standards.filter((standard) => {
      if (filter.lane === "disabled" && standard.enabled) return false;
      if (["always", "matching", "manual"].includes(filter.lane) && (!standard.enabled || standard.effectiveActivation !== filter.lane)) return false;
      if (filter.lane === "overridden" && !standard.overridden) return false;
      if (filter.category !== "all" && standard.category !== filter.category) return false;
      return matches(standard, filter.query);
    });
    if (sort === "priority") list = [...list].sort((a, b) => rank[a.priority] - rank[b.priority] || a.order - b.order);
    else if (sort === "updated") list = [...list].sort((a, b) => String(b.updated).localeCompare(String(a.updated)) || a.order - b.order);
    else if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
    else list = [...list].sort((a, b) => a.order - b.order);
    return list;
  }, [standards, filter, sort]);

  const isFiltered = Boolean(filter.query.trim()) || filter.lane !== "all" || filter.category !== "all";

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;
      event.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function clearFilters() {
    setFilter({ query: "", lane: "all", category: "all" });
  }

  async function toggleStandard(standard, next) {
    setPendingId(standard.id);
    try {
      await setStandard(standard.id, { enabled: next ? null : false });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="ob-page ob-standards">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />LIBRARY <span className="ob-eyebrow__slash">/</span> 规范库</div>
          <h1 className="ob-pagehead__title">团队共识，一目了然。</h1>
          <p className="ob-pagehead__desc">
            每一条规范都是同一 GitHub 仓库里的一个 Markdown 文件。按优先级与生效方式筛选，点击卡片阅读完整正文；你的启停与分层调整只保存在本机。
          </p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-pagehead__count"><strong>{counts.enabled}</strong><span>条正在生效</span></div>
          <div className="ob-pagehead__count-sub">{counts.total} 条总规范 · 来自 {repository.owner}/{repository.repo}</div>
        </div>
      </header>

      <section className="ob-toolbar" aria-label="规范筛选">
        <div className="ob-search">
          <span className="ob-search__icon"><Icon name="search" size={17} /></span>
          <input
            ref={searchRef}
            id="ob-std-search"
            type="search"
            value={filter.query}
            onChange={(event) => setFilter({ ...filter, query: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                if (filter.query) setFilter({ ...filter, query: "" });
                else event.currentTarget.blur();
              }
            }}
            placeholder="搜索标题、规则、标签或负责人…"
            aria-label="搜索规范"
            autoComplete="off"
            spellCheck="false"
          />
          {filter.query ? (
            <button type="button" className="ob-search__clear" onClick={() => setFilter({ ...filter, query: "" })} aria-label="清空搜索">
              <Icon name="close" size={14} />
            </button>
          ) : (
            <kbd className="ob-kbd ob-search__kbd">/</kbd>
          )}
        </div>
        <div className="ob-selectwrap">
          <Icon name="layers" size={15} />
          <select value={filter.category} onChange={(event) => setFilter({ ...filter, category: event.target.value })} aria-label="按分类筛选">
            <option value="all">全部分类</option>
            {categories.map(([name, count]) => <option key={name} value={name}>{name}（{count}）</option>)}
          </select>
          <Icon name="chevronDown" size={14} className="ob-selectwrap__chevron" />
        </div>
        <div className="ob-selectwrap">
          <Icon name="activity" size={15} />
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="排序方式">
            {SORTS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
          <Icon name="chevronDown" size={14} className="ob-selectwrap__chevron" />
        </div>
      </section>

      <div className="ob-filterbar" role="group" aria-label="按生效方式筛选">
        <div className="ob-filterbar__chips">
          {LANE_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={cx("ob-chip", filter.lane === item.key && "is-active", item.tone && `is-${item.tone}`)}
              onClick={() => setFilter({ ...filter, lane: item.key })}
              aria-pressed={filter.lane === item.key}
            >
              {item.tone && item.key !== "all" && <span className={cx("ob-dot", `ob-dot--${item.tone}`)} />}
              {item.label}
              <span className="ob-chip__count">{laneCounts[item.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="ob-filterbar__meta">
          <span>显示 <b>{visible.length}</b> / {standards.length} 条</span>
          {isFiltered && (
            <button type="button" className="ob-textbtn" onClick={clearFilters}>
              <Icon name="close" size={12} /> 清除筛选
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        standards.length === 0 ? (
          <EmptyState
            icon="library"
            title="仓库里还没有规范"
            description="在 GitHub 仓库的 standards/ 目录添加 Markdown 规范，或先手动同步一次。"
            action={<button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={clearFilters}>刷新筛选</button>}
          />
        ) : (
          <EmptyState
            icon="search"
            title="没有找到匹配的规范"
            description="换一个关键词，或放宽生效方式与分类筛选。"
            action={<button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={clearFilters}>清除全部筛选</button>}
          />
        )
      ) : (
        <div className="ob-stdgrid">
          {visible.map((standard, index) => {
            const lane = laneOf(standard);
            const priority = PRIORITIES[standard.priority] || PRIORITIES.optional;
            return (
              <article
                key={standard.id}
                className={cx("ob-stdcard", `is-${lane.tone}`, !standard.enabled && "is-disabled")}
                role="button"
                tabIndex={0}
                style={{ "--i": Math.min(index, 8) }}
                onClick={() => openStandard(standard.id)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openStandard(standard.id); }
                }}
                aria-label={`阅读规范：${standard.title}`}
              >
                <div className="ob-stdcard__top">
                  <div className="ob-stdcard__meta">
                    <span className="ob-stdcard__no">STD · {String(standard.order + 1).padStart(2, "0")}</span>
                    <PriorityBadge priority={standard.priority} compact />
                    <span className="ob-stdcard__cat">{standard.category}</span>
                  </div>
                  <div className="ob-stdcard__controls">
                    <ActivationBadge activation={standard.activation} effective={standard.effectiveActivation} compact />
                    <Toggle
                      checked={standard.enabled}
                      busy={pendingId === standard.id}
                      onChange={(next) => toggleStandard(standard, next)}
                      label={`${standard.enabled ? "停用" : "启用"} ${standard.title}`}
                      size="sm"
                      tone={lane.tone}
                    />
                  </div>
                </div>
                <h3 className="ob-stdcard__title"><Highlight text={standard.title} query={filter.query} /></h3>
                <p className="ob-stdcard__summary"><Highlight text={standard.summary} query={filter.query} /></p>
                <div className="ob-stdcard__rule">
                  <span className="ob-stdcard__rule-tag">RULE</span>
                  <p><Highlight text={standard.rule} query={filter.query} /></p>
                </div>
                <div className="ob-stdcard__bottom">
                  <div className="ob-stdcard__tags">
                    {(standard.tags || []).slice(0, 3).map((tag) => <span key={tag} className="ob-tag">#{tag}</span>)}
                    {standard.overridden && <span className="ob-minitag ob-minitag--violet">本地覆盖</span>}
                    {!standard.enabled && <span className="ob-minitag">已停用</span>}
                  </div>
                </div>
                <footer className="ob-stdcard__foot">
                  <span className="ob-owner"><span className="ob-avatar">{(standard.owner || "?").slice(0, 1).toUpperCase()}</span>{standard.owner}</span>
                  <span className="ob-stdcard__dot">·</span>
                  <span>v{standard.version}</span>
                  <span className="ob-stdcard__dot">·</span>
                  <span>{formatRelative(standard.updated, now)}更新</span>
                  <span className="ob-stdcard__open">阅读正文 <Icon name="arrowRight" size={13} /></span>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      <div className="ob-listfoot">
        <Icon name="lock" size={13} />
        仓库为团队共享的单一事实源；本页的开关与分层只作为本地覆盖保存在 DSH 数据目录，不影响其他开发者。重置入口在「仓库与同步」。
      </div>
    </div>
  );
}
