import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark, Icon } from "./icons.jsx";
import {
  ActivationBadge,
  CopyButton,
  CountdownRing,
  EmptyState,
  Kbd,
  Markdown,
  PriorityBadge,
  Toggle,
  cx,
  errorHint,
  formatCountdown,
  formatFullDate,
  formatRelative,
  formatSeconds,
  laneOf,
  pct,
  refLabel,
  shortSha,
  syncInfo
} from "./ui.jsx";
import { OverviewView } from "./views/overview.jsx";
import { StandardsView } from "./views/standards.jsx";
import { AuthoringView } from "./views/authoring.jsx";
import { ReviewView } from "./views/review.jsx";
import { DoctorView } from "./views/doctor.jsx";
import { InsightsView } from "./views/insights.jsx";
import { RecipesView } from "./views/recipes.jsx";
import { DeliveryView } from "./views/delivery.jsx";
import { BridgeView } from "./views/bridge.jsx";
import { clientErrorCodeFor } from "../shared/remote-errors.js";
import { InjectionView } from "./views/injection.jsx";
import { FlowView } from "./views/flow.jsx";
import { ActivityView } from "./views/activity.jsx";
import { SettingsView } from "./views/settings.jsx";
import { useModalFocus, useModalStackActive } from "./modal.js";

const VIEW_STORAGE_KEY = "onboard-sync:view";
const EMPTY_FILTER = { query: "", lane: "all", category: "all" };

const NAV_ITEMS = [
  { id: "overview", label: "总览", icon: "overview", hint: "Overview · 共识如何抵达" },
  { id: "standards", label: "规范库", icon: "library", hint: "Standards · 每一条团队共识" },
  { id: "authoring", label: "创作工坊", icon: "pen", hint: "Authoring Studio · 把经验写成团队的下一次默认" },
  { id: "review", label: "审阅室", icon: "gitPull", hint: "Review Room · 在合并之前把变更看清楚" },
  { id: "bridge", label: "流程桥", icon: "bridge", hint: "DeepSeek Flow Bridge · 把规范编译成可执行门禁" },
  { id: "injection", label: "注入实验室", icon: "injection", hint: "Injection Lab · 预览上下文注入" },
  { id: "recipes", label: "场景配方", icon: "layers", hint: "Context Recipes · 切换此刻最需要的共识" },
  { id: "flow", label: "标准流", icon: "flow", hint: "Standard Flow · 从仓库到上下文" },
  { id: "activity", label: "同步动态", icon: "activity", hint: "Activity · 每一次同步与覆盖" },
  { id: "insights", label: "团队洞察", icon: "target", hint: "Team Insights · 看见哪些标准真正抵达 Agent" },
  { id: "delivery", label: "交付健康", icon: "send", hint: "Delivery Health · 把当前状态收束成可交付报告" },
  { id: "doctor", label: "体检与时光机", icon: "shield", hint: "Doctor & Time Machine · 先诊断，再回到任何一刻" },
  { id: "settings", label: "设置", icon: "settings", hint: "Settings · 节奏与数据源" }
];

const NAV_GROUP_DEFS = [
  { id: "daily", label: "日常", latin: "DAILY", items: ["overview", "standards", "recipes", "injection", "delivery"] },
  { id: "maintain", label: "共建", latin: "MAINTAIN", items: ["authoring", "review", "bridge", "flow"] },
  { id: "observe", label: "观察", latin: "OBSERVE", items: ["activity", "insights", "doctor"] },
  { id: "tuning", label: "调校", latin: "TUNING", items: ["settings"] }
];
const NAV_GROUPS = NAV_GROUP_DEFS.map((group) => ({
  ...group,
  items: group.items.map((id) => NAV_ITEMS.find((item) => item.id === id)).filter(Boolean)
}));

const TOOLBELT = [
  { name: "onboard_list", hint: "列出已同步的团队规范" },
  { name: "onboard_search", hint: "按关键词检索规范" },
  { name: "onboard_get", hint: "读取单条规范全文" },
  { name: "onboard_sync", hint: "立即拉取远端最新修订" }
];

const LANE_OPTIONS = [
  { key: "always", label: "常驻" },
  { key: "matching", label: "场景" },
  { key: "manual", label: "按需" }
];

const LANE_DESC = {
  always: "每次会话开始时自动注入，计入常驻预算。",
  matching: "工作区命中匹配规则时追加，计入场景预算。",
  manual: "不自动注入，由 Agent 通过 onboard_search / onboard_get 按需展开。"
};

const TOAST_ICON = { success: "check", error: "alert", info: "info" };

function normalizeView(value) {
  return NAV_ITEMS.some((item) => item.id === value) ? value : "overview";
}

function readStoredView() {
  try {
    return normalizeView(window.localStorage.getItem(VIEW_STORAGE_KEY));
  } catch {
    return "overview";
  }
}

function diffSummary(change) {
  if (!change) return "";
  const added = change.added?.length || 0;
  const updated = change.updated?.length || 0;
  const removed = change.removed?.length || 0;
  const parts = [];
  if (added) parts.push(`新增 ${added}`);
  if (updated) parts.push(`更新 ${updated}`);
  if (removed) parts.push(`移除 ${removed}`);
  if (!parts.length) return "";
  return `${parts.join(" · ")} 条规范`;
}

function detectTheme() {
  try {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);";
    document.body.appendChild(probe);
    const raw = getComputedStyle(probe).backgroundColor || "";
    probe.remove();
    const match = raw.match(/-?\d+(\.\d+)?/g);
    if (match && match.length >= 3) {
      const [r, g, b] = match.slice(0, 3).map(Number);
      const alpha = match.length >= 4 ? Number(match[3]) : 1;
      if (alpha > 0.05) {
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance > 0.52 ? "light" : "dark";
      }
    }
  } catch {
    // Fall through to the system preference.
  }
  return window.matchMedia?.("(prefers-color-scheme: light)")?.matches ? "light" : "dark";
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------
function ToastViewport({ toasts, onDismiss, hidden = false }) {
  return (
    <div className="ob-toasts" aria-live="polite" aria-atomic="false" hidden={hidden || undefined}>
      {toasts.map((toast) => (
        <div key={toast.id} className={cx("ob-toast", `ob-toast--${toast.kind}`)} role={toast.kind === "error" ? "alert" : "status"}>
          <span className="ob-toast__icon"><Icon name={TOAST_ICON[toast.kind] || "info"} size={16} /></span>
          <div className="ob-toast__body">
            <strong>{toast.title}</strong>
            {toast.message && <p>{toast.message}</p>}
          </div>
          <button type="button" className="ob-toast__close" aria-label="关闭提示" onClick={() => onDismiss(toast.id)}>
            <Icon name="close" size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detail drawer
// ---------------------------------------------------------------------------
function DetailDrawer({ standard, now, onClose, setStandard, pushToast, hidden = false }) {
  const [busy, setBusy] = useState(false);
  const closeRef = useRef(null);
  const drawerRef = useRef(null);
  const lane = laneOf(standard);
  const workspaces = standard.match?.workspaces || [];
  const titleId = `ob-drawer-title-${standard.id}`;

  useModalFocus({ containerRef: drawerRef, initialFocusRef: closeRef, onClose, active: true, id: "detail" });

  async function update(patch) {
    if (busy) return;
    setBusy(true);
    try {
      await setStandard(standard.id, patch);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ob-drawer-layer" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} inert={hidden || undefined} aria-hidden={hidden ? "true" : undefined}>
      <aside ref={drawerRef} className="ob-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="ob-drawer__hero">
          <div className="ob-drawer__topline">
            <div className="ob-drawer__badges">
              <ActivationBadge activation={standard.activation} effective={standard.effectiveActivation} />
              <PriorityBadge priority={standard.priority} />
              {standard.overridden && <span className="ob-badge ob-badge--violet"><Icon name="reset" size={12} />本地覆盖</span>}
              {!standard.enabled && <span className="ob-badge ob-badge--neutral"><Icon name="pause" size={12} />已停用</span>}
            </div>
            <button ref={closeRef} type="button" className="ob-iconbtn ob-drawer__close" onClick={onClose} aria-label="关闭规范详情">
              <Icon name="close" size={18} />
            </button>
          </div>
          <h2 className="ob-drawer__title" id={titleId}>{standard.title}</h2>
          <p className="ob-drawer__summary">{standard.summary}</p>
          <div className="ob-drawer__rule">
            <span className="ob-drawer__rulelabel"><Icon name="shield" size={13} />核心规则</span>
            <p>{standard.rule}</p>
          </div>
          <dl className="ob-drawer__meta">
            <div><dt>分类</dt><dd>{standard.category}</dd></div>
            <div><dt>维护者</dt><dd>{standard.owner}</dd></div>
            <div><dt>版本</dt><dd>v{standard.version}</dd></div>
            <div><dt>仓库更新</dt><dd>{standard.updated || "—"}</dd></div>
            <div><dt>生效方式</dt><dd>{standard.effectiveActivationLabel}{standard.overridden ? "（本地覆盖）" : ""}</dd></div>
            <div><dt>最近同步</dt><dd>{formatRelative(standard.updatedAt || now, now)}</dd></div>
          </dl>
        </header>

        <div className="ob-drawer__body">
          <section className="ob-drawer__controls" aria-label="本地生效设置">
            <div className="ob-drawer__ctrlrow">
              <div className="ob-drawer__ctrlcopy">
                <strong>在本机启用这条规范</strong>
                <span>停用后不会注入上下文，也不会出现在 Agent 的默认工具列表中；仓库原文不受影响。</span>
              </div>
              <Toggle checked={standard.enabled} disabled={busy} label="启用或停用该规范" onChange={(next) => update({ enabled: next ? null : false })} />
            </div>
            <div className="ob-drawer__ctrlrow">
              <div className="ob-drawer__ctrlcopy">
                <strong>生效方式</strong>
                <span>{LANE_DESC[standard.effectiveActivation] || LANE_DESC.always} 仓库默认：{lane.hint}。</span>
              </div>
              <div className="ob-seg ob-seg--sm" role="group" aria-label="生效方式">
                {LANE_OPTIONS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    className={cx("ob-seg__btn", standard.effectiveActivation === option.key && "is-active")}
                    aria-pressed={standard.effectiveActivation === option.key}
                    disabled={busy}
                    onClick={() => update({ activation: option.key === standard.activation ? null : option.key })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="ob-drawer__ctrlfoot">
              <span className="ob-drawer__ctrlnote">
                <Icon name="info" size={13} />
                {standard.overridden ? "当前包含本地覆盖，仅本机生效，不会写回仓库。" : "当前完全遵循仓库默认设置。"}
              </span>
              {standard.overridden && (
                <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" disabled={busy} onClick={() => update({ enabled: null, activation: null })}>
                  <Icon name="reset" size={13} />重置本条覆盖
                </button>
              )}
            </div>
          </section>

          {workspaces.length > 0 && (
            <section className="ob-drawer__section">
              <h4><Icon name="target" size={14} />匹配工作区</h4>
              <div className="ob-drawer__tags">
                {workspaces.map((pattern) => <code key={pattern} className="ob-wscode">{pattern}</code>)}
              </div>
            </section>
          )}

          {standard.checks?.length > 0 && (
            <section className="ob-drawer__section">
              <h4><Icon name="check" size={14} />验收清单</h4>
              <ul className="ob-drawer__checks">
                {standard.checks.map((item, index) => (
                  <li key={index}><span>{index + 1}</span><p>{item}</p></li>
                ))}
              </ul>
            </section>
          )}

          {standard.tags?.length > 0 && (
            <div className="ob-drawer__tags ob-drawer__tags--row">
              {standard.tags.map((tag) => <span key={tag} className="ob-tag"><Icon name="tag" size={11} />{tag}</span>)}
            </div>
          )}

          <section className="ob-drawer__section">
            <h4><Icon name="file" size={14} />完整规范</h4>
            <div className="ob-drawer__md">
              {standard.body ? <Markdown source={standard.body} /> : <p className="ob-drawer__empty">这条规范暂时没有正文，仅包含上方核心规则。</p>}
            </div>
          </section>

          <div className="ob-drawer__source">
            <div className="ob-drawer__sourceinfo">
              <span className="ob-drawer__sourcelabel"><Icon name="file" size={13} />来源文件</span>
              <code>{standard.sourcePath}</code>
              <span className="ob-drawer__fingerprint" title={standard.fingerprint || standard.contentHash || ""}>fp {shortSha(standard.fingerprint || standard.contentHash, 10)}</span>
            </div>
            <div className="ob-drawer__sourceactions">
              <CopyButton text={`# ${standard.title}\n\n${standard.rule}\n\n${standard.body || ""}`} label="复制规范" onToast={pushToast} />
              {standard.url && (
                <a className="ob-btn ob-btn--sm ob-btn--outline" href={standard.url} target="_blank" rel="noreferrer noopener">
                  <Icon name="github" size={14} />在 GitHub 查看<Icon name="external" size={12} />
                </a>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Command palette
// ---------------------------------------------------------------------------
function CommandPalette({ data, onClose, onNavigate, onOpenStandard, onRefresh, onTogglePaused }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const containerRef = useRef(null);
  const standards = data.standards || [];
  const settings = data.settings || {};

  const flat = useMemo(() => {
    const raw = query.trim().toLowerCase();
    const tokens = raw.split(/\s+/).filter(Boolean);
    const has = (haystack) => tokens.every((token) => String(haystack || "").toLowerCase().includes(token));
    const result = [];

    const pageMatches = NAV_ITEMS.filter((item) => has(`${item.label} ${item.hint} ${item.id}`));
    pageMatches.forEach((item) => result.push({
      key: `page:${item.id}`,
      group: "页面",
      icon: item.icon,
      title: item.label,
      desc: item.hint,
      run: () => { onNavigate(item.id); onClose(); }
    }));

    const actions = [
      { key: "act:refresh", group: "操作", icon: "refresh", title: "立即同步", desc: "从 GitHub 拉取最新团队规范并刷新上下文", keywords: "sync refresh github 拉取 刷新 同步", run: () => { onRefresh(); onClose(); } },
      {
        key: "act:pause",
        group: "操作",
        icon: settings.paused ? "play" : "pause",
        title: settings.paused ? "恢复自动刷新" : "暂停自动刷新",
        desc: settings.paused ? "按当前设置的间隔继续自动校验" : "已有规范继续生效，可随时手动同步或恢复",
        keywords: "pause resume 暂停 恢复 自动 刷新 轮询",
        run: () => { onTogglePaused(); onClose(); }
      },
      { key: "act:inject", group: "操作", icon: "injection", title: "打开注入实验室", desc: "预览常驻与场景提示词，调整上下文预算", keywords: "injection prompt 注入 预览 上下文 预算", run: () => { onNavigate("injection"); onClose(); } },
      { key: "act:flow", group: "操作", icon: "flow", title: "查看标准流", desc: "从 GitHub 到上下文的完整链路", keywords: "flow 流程 链路 标准流", run: () => { onNavigate("flow"); onClose(); } },
      { key: "act:authoring", group: "操作", icon: "pen", title: "打开创作工坊", desc: "起草与修订团队规范，提交可评审的 Pull Request", keywords: "authoring studio draft pr 创作 工坊 草稿 提交 修订 规范", run: () => { onNavigate("authoring"); onClose(); } },
      { key: "act:review", group: "操作", icon: "gitPull", title: "打开审阅室", desc: "逐字段、逐行审阅规范 PR，核验门禁后合并或关闭", keywords: "review room pr 审阅 评审 合并 merge close 关闭 门禁 diff", run: () => { onNavigate("review"); onClose(); } },
      { key: "act:doctor", group: "操作", icon: "shield", title: "打开体检与时光机", desc: "一键诊断同步链路，保存、对比并恢复本机规范快照", keywords: "doctor history time machine 体检 诊断 时光机 快照 恢复 历史 snapshot restore", run: () => { onNavigate("doctor"); onClose(); } },
      { key: "act:insights", group: "操作", icon: "target", title: "打开团队洞察", desc: "查看标准触达覆盖、注入趋势、检索缺口与质量建议", keywords: "insights analytics coverage usage 洞察 覆盖 统计 趋势 缺口 质量 触达", run: () => { onNavigate("insights"); onClose(); } },
      { key: "act:recipes", group: "操作", icon: "layers", title: "打开场景配方", desc: "为新人上手、发版检查、代码审查切换自动注入的标准、分层与预算", keywords: "recipes context recipes 配方 场景 预设 切换 预算 发版 审查 新人", run: () => { onNavigate("recipes"); onClose(); } },
      { key: "act:delivery", group: "操作", icon: "send", title: "打开交付健康", desc: "把连接、注入、体检、配方、快照与团队洞察收束成一份交付报告", keywords: "delivery health report 交付 健康 报告 检查清单 引导 接入 交接 markdown", run: () => { onNavigate("delivery"); onClose(); } },
      { key: "act:bridge", group: "操作", icon: "bridge", title: "打开流程桥", desc: "把选中的团队规范编译成 DeepSeek Flow 工作流并导入当前会话", keywords: "bridge flow deepseek flow 流程 桥 门禁 工作流 编译 导入 激活", run: () => { onNavigate("bridge"); onClose(); } },
      { key: "act:settings", group: "操作", icon: "settings", title: "调整同步节奏与数据源", desc: "刷新间隔、暂停、仓库与本地覆盖", keywords: "settings 设置 间隔 仓库 覆盖", run: () => { onNavigate("settings"); onClose(); } }
    ].filter((item) => has(`${item.title} ${item.desc} ${item.keywords}`));
    actions.forEach((item) => result.push(item));

    if (tokens.length > 0) {
      const scored = [];
      for (const standard of standards) {
        const haystack = [standard.id, standard.title, standard.summary, standard.rule, standard.category, standard.owner, ...(standard.tags || [])].join(" ");
        if (!has(haystack)) continue;
        let score = 0;
        if (standard.title.toLowerCase().startsWith(raw)) score += 20;
        if (standard.id.toLowerCase().includes(raw)) score += 8;
        if (standard.enabled) score += 2;
        scored.push({ standard, score });
      }
      scored.sort((a, b) => b.score - a.score || (a.standard.order ?? 0) - (b.standard.order ?? 0));
      scored.slice(0, 8).forEach(({ standard }) => {
        const lane = laneOf(standard);
        result.push({
          key: `std:${standard.id}`,
          group: "团队规范",
          icon: lane.icon,
          tone: lane.tone,
          title: standard.title,
          desc: standard.rule,
          meta: `${lane.label} · ${standard.category}${standard.enabled ? "" : " · 已停用"}`,
          run: () => { onOpenStandard(standard.id); onClose(); }
        });
      });
    }
    return result;
  }, [query, standards, settings.paused, onClose, onNavigate, onOpenStandard, onRefresh, onTogglePaused]);

  const safeActive = flat.length ? Math.min(active, flat.length - 1) : -1;

  useModalFocus({ containerRef, initialFocusRef: inputRef, onClose, active: true, id: "palette" });

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const node = listRef.current?.querySelector('[data-active="true"]');
    node?.scrollIntoView?.({ block: "nearest" });
  }, [safeActive]);

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flat.length) setActive((value) => (Math.min(value, flat.length - 1) + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flat.length) setActive((value) => (Math.min(value, flat.length - 1) - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      flat[safeActive]?.run?.();
    }
  }

  return (
    <div className="ob-cmd-layer" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={containerRef} className="ob-cmd" role="dialog" aria-modal="true" aria-label="命令面板" tabIndex={-1}>
        <div className="ob-cmd__search">
          <span className="ob-cmd__searchicon"><Icon name="search" size={18} /></span>
          <input
            ref={inputRef}
            className="ob-cmd__input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索规范、页面或操作… 例如「交付」「注入」「间隔」"
            aria-label="搜索规范、页面或操作"
            role="combobox"
            aria-expanded="true"
            aria-haspopup="listbox"
            aria-autocomplete="list"
            aria-controls="ob-cmd-listbox"
            aria-activedescendant={safeActive >= 0 ? `ob-cmd-option-${safeActive}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <Kbd>ESC</Kbd>
        </div>
        <div className="ob-cmd__list" id="ob-cmd-listbox" role="listbox" aria-label="命令与规范" ref={listRef} tabIndex={-1}>
          {flat.length === 0 ? (
            <div className="ob-cmd__empty">
              <span><Icon name="search" size={22} /></span>
              <strong>没有找到匹配项</strong>
              <p>换个关键词试试，例如「验证」「GitHub」「发布」；或直接浏览规范库。</p>
            </div>
          ) : (
            flat.map((item, index) => (
              <React.Fragment key={item.key}>
                {(index === 0 || flat[index - 1].group !== item.group) && (
                  <div className="ob-cmd__group" role="presentation"><span>{item.group}</span><i /></div>
                )}
                <button
                  id={`ob-cmd-option-${index}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={index === safeActive}
                  data-active={index === safeActive ? "true" : "false"}
                  className={cx("ob-cmd__item", index === safeActive && "is-active", item.tone && `is-${item.tone}`)}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => item.run?.()}
                >
                  <span className={cx("ob-cmd__itemicon", item.tone && `ob-cmd__itemicon--${item.tone}`)}><Icon name={item.icon} size={16} /></span>
                  <span className="ob-cmd__itemcopy">
                    <strong>{item.title}</strong>
                    {item.desc && <span>{item.desc}</span>}
                  </span>
                  {item.meta && <span className="ob-cmd__itemmeta">{item.meta}</span>}
                  <span className="ob-cmd__enter"><Icon name="chevronRight" size={14} /></span>
                </button>
              </React.Fragment>
            ))
          )}
        </div>
        <footer className="ob-cmd__foot">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> 选择</span>
          <span><Kbd>↵</Kbd> 打开</span>
          <span><Kbd>Esc</Kbd> 关闭</span>
          <span className="ob-cmd__footbrand"><Icon name="orbit" size={13} />同频 · {standards.length} 条规范已索引</span>
        </footer>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export function App({ connection, sessionId }) {
  const [theme, setTheme] = useState(detectTheme);
  const [now, setNow] = useState(() => Date.now());
  const [view, setView] = useState(readStoredView);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [selectedId, setSelectedId] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [compactNav, setCompactNav] = useState(false);
  const anyModalOpen = useModalStackActive();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [staleError, setStaleError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const mountedRef = useRef(true);
  const epochRef = useRef(0);
  const refreshingRef = useRef(false);
  const toastTimers = useRef(new Map());
  const callRef = useRef(null);
  const rootRef = useRef(null);
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);
  const sidebarCloseRef = useRef(null);
  const mainScrollRef = useRef(null);
  const authoringLeaveGuardRef = useRef(null);
  const hasData = Boolean(data);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const timer of toastTimers.current.values()) clearTimeout(timer);
      toastTimers.current.clear();
    };
  }, []);

  // Track the plugin's own container width (not the window) so the JS-managed
  // inert / dialog semantics stay in lockstep with the CSS container queries.
  // DSH can host this panel beside its own sidebar, so viewport width alone is
  // not a reliable proxy for the space available to the plugin.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;
    function measure() {
      if (!node.isConnected) return;
      const compact = node.getBoundingClientRect().width <= 900;
      setCompactNav(compact);
      if (!compact) setSidebarOpen(false);
    }
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [hasData]);

  // Clock (drives the countdown ring and relative times).
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Theme: follow DSH's live theme tokens, including instant theme switches.
  useEffect(() => {
    function check() {
      const next = detectTheme();
      setTheme((previous) => (previous === next ? previous : next));
    }
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    if (document.body) observer.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", check);
    const timer = setInterval(check, 1800);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.("change", check);
      clearInterval(timer);
    };
  }, []);

  // Keyboard shortcut: Ctrl/Cmd+K opens search from anywhere.
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && String(event.key).toLowerCase() === "k") {
        event.preventDefault();
        setSidebarOpen(false);
        setPaletteOpen((value) => !value);
      } else if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pushToast = useCallback((toast) => {
    if (!toast) return;
    const kind = toast.kind === "success" || toast.kind === "error" ? toast.kind : "info";
    const id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const item = {
      id,
      kind,
      title: toast.title || "",
      message: toast.message || "",
      duration: toast.duration ?? (kind === "error" ? 5200 : 3200)
    };
    setToasts((previous) => [...previous.slice(-2), item]);
    const timer = setTimeout(() => {
      toastTimers.current.delete(id);
      setToasts((previous) => previous.filter((entry) => entry.id !== id));
    }, item.duration);
    toastTimers.current.set(id, timer);
  }, []);

  const dismissToast = useCallback((id) => {
    const timer = toastTimers.current.get(id);
    if (timer) clearTimeout(timer);
    toastTimers.current.delete(id);
    setToasts((previous) => previous.filter((entry) => entry.id !== id));
  }, []);

  const call = useCallback(async (method, args = {}) => {
    if (!connection?.rpc?.call) throw new Error("DSH 连接尚未就绪，请稍后重试。");
    const result = await connection.rpc.call("/api", `onsync/${method}`, { args });
    if (!result?.ok) {
      const remote = result?.error;
      // The DSH RPC gateway reports plain thrown errors as `gateway/internal`.
      // Draft conflicts arrive as an explicit RemoteError code so the UI can
      // show a dedicated "load latest" recovery instead of a generic failure.
      const rawMessage = typeof remote === "string" ? remote : remote?.message || "宿主调用失败";
      const error = new Error(rawMessage);
      error.code = clientErrorCodeFor(remote?.code);
      throw error;
    }
    return result.value;
  }, [connection]);
  callRef.current = call;

  const applySnapshot = useCallback((snapshot) => {
    if (mountedRef.current && snapshot && typeof snapshot === "object") setData(snapshot);
  }, []);

  const loadStatus = useCallback(async (mode = "poll") => {
    const epoch = epochRef.current;
    try {
      const snapshot = await call("status");
      if (!mountedRef.current || epoch !== epochRef.current) return;
      applySnapshot(snapshot);
      setLoadError("");
      setStaleError("");
    } catch (error) {
      if (!mountedRef.current) return;
      if (mode === "initial") setLoadError(error?.message || "无法加载团队标准");
      else setStaleError(error?.message || "与宿主的连接中断");
    } finally {
      if (mode === "initial" && mountedRef.current) setLoading(false);
    }
  }, [call, applySnapshot]);

  // Initial load + gentle polling; the host scheduler owns actual GitHub fetches.
  useEffect(() => {
    loadStatus("initial");
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadStatus("poll");
    }, 3000);
    function onFocus() {
      if (document.visibilityState === "visible") loadStatus("poll");
    }
    function onVisibility() {
      if (document.visibilityState === "visible") loadStatus("poll");
    }
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadStatus]);

  const mutate = useCallback(async (operation) => {
    epochRef.current += 1;
    try {
      const snapshot = await operation();
      epochRef.current += 1;
      if (mountedRef.current && snapshot && typeof snapshot === "object") {
        setData(snapshot);
        setLoadError("");
        setStaleError("");
      }
      return snapshot;
    } catch (error) {
      epochRef.current += 1;
      throw error;
    }
  }, []);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return null;
    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const snapshot = await mutate(() => callRef.current("refresh", {}));
      if (snapshot && mountedRef.current) {
        const status = snapshot.status || {};
        if (status.state === "error" && status.error) {
          pushToast({
            kind: "error",
            title: "同步未完成",
            message: `${status.error.message || "无法连接远端"}${status.error.hint ? ` · ${status.error.hint}` : ""}`
          });
        } else if (status.changed) {
          const summary = diffSummary(status.lastChange);
          pushToast({
            kind: "success",
            title: "规范已更新",
            message: summary ? `${summary} · 已生效到下一次会话` : `已同步到 rev ${shortSha(status.revision, 9)}`
          });
        } else {
          pushToast({
            kind: "info",
            title: "已是最新",
            message: `rev ${shortSha(status.revision, 9)} · ${formatRelative(status.lastSuccessAt, Date.now())}校验`
          });
        }
      }
      return snapshot;
    } catch (error) {
      if (mountedRef.current) pushToast({ kind: "error", title: "同步请求失败", message: error?.message || "请稍后重试" });
      return null;
    } finally {
      refreshingRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    }
  }, [mutate, pushToast]);

  const saveSettings = useCallback(async (patch, options = {}) => {
    void options;
    return mutate(() => callRef.current("saveSettings", { request: patch }));
  }, [mutate]);

  const setStandard = useCallback(async (id, patch) => {
    try {
      return await mutate(() => callRef.current("setStandard", { request: { id, ...patch } }));
    } catch (error) {
      if (mountedRef.current) pushToast({ kind: "error", title: "规范设置未保存", message: error?.message || "请稍后重试" });
      return null;
    }
  }, [mutate, pushToast]);

  const resetOverrides = useCallback(async () => mutate(() => callRef.current("resetOverrides", {})), [mutate]);

  const preview = useCallback(async (cwd = "") => callRef.current("preview", { request: { cwd: cwd || "" } }), []);

  const togglePaused = useCallback(async () => {
    if (!data) return;
    const paused = Boolean(data.settings?.paused);
    const next = !paused;
    try {
      await saveSettings({ paused: next });
      pushToast({
        kind: next ? "info" : "success",
        title: next ? "已暂停自动刷新" : "已恢复自动刷新",
        message: next ? "已有规范继续生效；可随时手动同步或恢复。" : `将每 ${formatSeconds(data.settings?.refreshIntervalSeconds)} 自动校验一次。`
      });
    } catch (error) {
      pushToast({ kind: "error", title: "操作失败", message: error?.message || "请稍后重试" });
    }
  }, [data, saveSettings, pushToast]);

  const registerAuthoringLeaveGuard = useCallback((guard) => {
    authoringLeaveGuardRef.current = guard;
  }, []);

  const navigate = useCallback((next) => {
    const target = normalizeView(next);
    if (target !== view && typeof authoringLeaveGuardRef.current === "function" && authoringLeaveGuardRef.current(target) === false) {
      pushToast({ kind: "info", title: "创作台有未保存的修改", message: "先保存或撤销修改，再离开创作工坊；当前草稿仍在创作台等你。" });
      return;
    }
    setView(target);
    setSidebarOpen(false);
    try { window.localStorage.setItem(VIEW_STORAGE_KEY, target); } catch { /* noop */ }
  }, [view, pushToast]);

  const openStandard = useCallback((id) => {
    setSelectedId(id);
    setSidebarOpen(false);
  }, []);

  const closeDrawer = useCallback(() => setSelectedId(null), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const standards = Array.isArray(data?.standards) ? data.standards : [];
  const selectedStandard = selectedId ? standards.find((standard) => standard.id === selectedId) : null;

  useEffect(() => {
    if (selectedId && data && !standards.some((standard) => standard.id === selectedId)) setSelectedId(null);
  }, [data, selectedId, standards]);

  // One source of truth for modal / inert layering. `dialogOpen` covers the
  // detail drawer and command palette (which can be stacked); `mobileNavOpen`
  // covers the off-canvas navigation at the compact breakpoint.
  const dialogOpen = Boolean(selectedStandard || paletteOpen);
  const mobileNavOpen = compactNav && sidebarOpen && !dialogOpen;
  // View-owned dialogs (authoring delete / PR confirmation) register in the
  // same shared focus stack; while any of them is open the whole shell must be
  // inert, not just when App's own drawer or palette is open.
  const backgroundInert = dialogOpen || mobileNavOpen || anyModalOpen;

  useModalFocus({
    containerRef: sidebarRef,
    initialFocusRef: sidebarCloseRef,
    returnFocusRef: menuButtonRef,
    onClose: () => setSidebarOpen(false),
    active: mobileNavOpen,
    id: "mobile-nav"
  });

  useEffect(() => {
    const node = mainScrollRef.current;
    if (!node) return;
    if (typeof node.scrollTo === "function") node.scrollTo({ top: 0, left: 0, behavior: "auto" });
    else node.scrollTop = 0;
  }, [view]);

  const retryInitial = useCallback(() => {
    setLoading(true);
    setLoadError("");
    loadStatus("initial");
  }, [loadStatus]);

  // ----- Boot / fatal states -------------------------------------------------
  if (!data) {
    if (loading) {
      return (
        <div className={`ob-root ob-boot ob-theme-${theme}`} data-theme={theme}>
          <div className="ob-boot__grid" aria-hidden="true" />
          <div className="ob-boot__card">
            <div className="ob-boot__mark"><BrandMark size={54} /></div>
            <div className="ob-boot__title">同频 <span>Onboard Sync</span></div>
            <div className="ob-boot__sub">正在连接团队标准中枢…</div>
            <div className="ob-boot__bar"><span /></div>
            <div className="ob-boot__ticks"><i /><i /><i /><i /><i /></div>
          </div>
        </div>
      );
    }
    return (
      <div className={`ob-root ob-boot ob-theme-${theme}`} data-theme={theme}>
        <div className="ob-boot__grid" aria-hidden="true" />
        <div className="ob-fatal" role="alert">
          <span className="ob-fatal__icon"><Icon name="alert" size={24} /></span>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />CONNECTION LOST</div>
          <h1>还没连上团队标准中枢</h1>
          <p>同频的可视化界面依赖 DSH 宿主插件。请确认 <code>dsh-onboard-sync</code> 已在当前 Profile 启用，然后重试。</p>
          {loadError && <div className="ob-fatal__detail"><Icon name="terminal" size={14} /><span>{loadError}</span></div>}
          <div className="ob-fatal__actions">
            <button type="button" className="ob-btn ob-btn--mint ob-btn--lg" onClick={retryInitial}><Icon name="refresh" size={16} />重新连接</button>
            <span>若持续失败，请在「设置 → 插件」中检查插件状态与宿主日志。</span>
          </div>
        </div>
      </div>
    );
  }

  // ----- Derived shell data --------------------------------------------------
  const settings = data.settings || {};
  const status = data.status || {};
  const repository = data.repository || {};
  const injection = data.injection || {};
  const counts = data.counts || {};
  const recipeSummary = data.recipe || {};
  // The shell pill must describe what this turn will actually inject. While a
  // recipe is applied, global counts still describe the full library (and the
  // on-demand tool catalog), not the smaller recipe overlay.
  const recipeCounts = recipeSummary.applied && recipeSummary.effectiveCounts ? recipeSummary.effectiveCounts : null;
  // "配方生效" counts rules that can really enter the context. Legacy rules
  // without a valid English prompt are readable via tools but not injectable.
  const displayCounts = recipeCounts ? { ...recipeCounts, enabled: recipeCounts.injectable ?? recipeCounts.enabled } : counts;
  const info = syncInfo(data);
  const paused = Boolean(settings.paused);
  const intervalMs = (Number(settings.refreshIntervalSeconds) || 300) * 1000;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt != null ? Math.max(0, nextAt - now) : null;
  const hasSchedule = nextAt != null && !paused && !status.syncing;
  const syncing = Boolean(status.syncing) || refreshing;
  const ringProps = { remainingMs: remaining ?? 0, totalMs: intervalMs, paused, syncing, hasSchedule };
  const initial = (repository.owner || "?").slice(0, 1).toUpperCase();
  const currentNav = NAV_ITEMS.find((item) => item.id === view) || NAV_ITEMS[0];

  let viewNode = null;
  if (view === "standards") {
    viewNode = <StandardsView data={data} now={now} filter={filter} setFilter={setFilter} openStandard={openStandard} setStandard={setStandard} pushToast={pushToast} />;
  } else if (view === "injection") {
    viewNode = <InjectionView data={data} now={now} saveSettings={saveSettings} preview={preview} pushToast={pushToast} navigate={navigate} />;
  } else if (view === "authoring") {
    viewNode = <AuthoringView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} openStandard={openStandard} registerLeaveGuard={registerAuthoringLeaveGuard} portalRootRef={rootRef} />;
  } else if (view === "bridge") {
    viewNode = <BridgeView data={data} now={now} connection={connection} sessionId={sessionId} navigate={navigate} pushToast={pushToast} />;
  } else if (view === "review") {
    viewNode = <ReviewView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} navigate={navigate} portalRootRef={rootRef} />;
  } else if (view === "doctor") {
    viewNode = <DoctorView data={data} now={now} call={call} mutate={mutate} refresh={refresh} refreshing={refreshing} pushToast={pushToast} portalRootRef={rootRef} />;
  } else if (view === "insights") {
    viewNode = <InsightsView data={data} now={now} call={call} pushToast={pushToast} navigate={navigate} openStandard={openStandard} portalRootRef={rootRef} />;
  } else if (view === "recipes") {
    viewNode = <RecipesView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} navigate={navigate} portalRootRef={rootRef} />;
  } else if (view === "delivery") {
    viewNode = <DeliveryView data={data} now={now} call={call} pushToast={pushToast} navigate={navigate} onSync={refresh} />;
  } else if (view === "flow") {
    viewNode = <FlowView data={data} now={now} navigate={navigate} openStandard={openStandard} setFilter={setFilter} refresh={refresh} refreshing={refreshing} />;
  } else if (view === "activity") {
    viewNode = <ActivityView data={data} now={now} refresh={refresh} refreshing={refreshing} pushToast={pushToast} />;
  } else if (view === "settings") {
    viewNode = <SettingsView data={data} now={now} saveSettings={saveSettings} resetOverrides={resetOverrides} pushToast={pushToast} navigate={navigate} refresh={refresh} refreshing={refreshing} />;
  } else {
    viewNode = <OverviewView data={data} now={now} navigate={navigate} openStandard={openStandard} refresh={refresh} refreshing={refreshing} setStandard={setStandard} pushToast={pushToast} />;
  }

  return (
    <div ref={rootRef} className={`ob-root ob-theme-${theme}`} data-theme={theme}>
      <div className="ob-aurora" aria-hidden="true"><i /><i /><i /></div>

      <header className="ob-topbar" inert={backgroundInert || undefined}>
        <div className="ob-topbar__brand">
          <BrandMark size={36} />
          <div className="ob-topbar__brandtext">
            <div className="ob-topbar__name">同频 <span>Onboard Sync</span></div>
            <div className="ob-topbar__tagline">TEAM STANDARD FLOW</div>
          </div>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="ob-iconbtn ob-topbar__menu"
          onClick={() => setSidebarOpen(true)}
          aria-label="打开导航"
          aria-expanded={mobileNavOpen}
          aria-controls="ob-sidebar"
          data-ob-focus-fallback="menu"
        >
          <Icon name="menu" size={19} />
        </button>

        <div className="ob-topbar__context">
          <button type="button" className="ob-repochip" onClick={() => setPaletteOpen(true)} title="搜索规范与操作（Ctrl+K）">
            <span className="ob-repochip__avatar">{initial}</span>
            <span className="ob-repochip__copy">
              <strong>{repository.owner || "—"}<i>/</i>{repository.repo || "—"}</strong>
              <small><Icon name="lock" size={10} />私有仓库 · {refLabel(repository)}</small>
            </span>
            <span className={cx("ob-statuspill", `is-${info.tone}`)}>
              <i className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
              {info.label}
            </span>
          </button>
        </div>

        <div className="ob-topbar__right">
          <div className="ob-topbar__countdown" title={paused ? "自动刷新已暂停" : hasSchedule ? `${formatCountdown(remaining)} 后自动校验远端` : "等待调度"}>
            <CountdownRing {...ringProps} size={40} stroke={4}>
              <span className={cx("ob-topbar__ringicon", syncing && "ob-spin")}>
                <Icon name={paused ? "pause" : syncing ? "refresh" : "clock"} size={14} />
              </span>
            </CountdownRing>
            <div className="ob-topbar__countcopy">
              <span>{paused ? "自动刷新已暂停" : syncing ? "正在同步" : "下次自动同步"}</span>
              <strong>{paused ? "手动同步可用" : syncing ? "校验远端修订中" : hasSchedule ? formatCountdown(remaining) : "等待调度"}</strong>
            </div>
          </div>

          <button type="button" className={cx("ob-btn ob-btn--sm ob-btn--mint", "ob-topbar__syncbtn")} onClick={refresh} disabled={refreshing || Boolean(status.syncing)} title="立即从 GitHub 同步（旧缓存始终可用）" aria-label={syncing ? "正在同步" : "立即同步"}>
            <Icon name="refresh" size={15} className={syncing ? "ob-spin" : ""} />
            <span>{syncing ? "同步中" : "立即同步"}</span>
          </button>

          <button type="button" className="ob-topbar__search" onClick={() => setPaletteOpen(true)} aria-label="搜索规范与操作" data-ob-focus-fallback="search">
            <Icon name="search" size={15} />
            <span>搜索规范</span>
            <Kbd>Ctrl K</Kbd>
          </button>
        </div>
      </header>

      {staleError && (
        <div className="ob-offlinebar" role="status" inert={backgroundInert || undefined}>
          <Icon name="alert" size={13} />
          与宿主的连接暂时中断，正在重试并保留当前视图…{staleError}
        </div>
      )}

      <div className="ob-shell" inert={(dialogOpen || (anyModalOpen && !mobileNavOpen)) || undefined}>
        {sidebarOpen && <div className="ob-scrim" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

        <aside
          ref={sidebarRef}
          id="ob-sidebar"
          className={cx("ob-sidebar", sidebarOpen && "is-open")}
          aria-label="同频导航"
          role={compactNav ? "dialog" : undefined}
          aria-modal={mobileNavOpen ? "true" : undefined}
          aria-hidden={compactNav && !sidebarOpen ? "true" : undefined}
          inert={(compactNav && !sidebarOpen) || undefined}
          tabIndex={-1}
        >
          <div className="ob-sidebar__scroll">
            <div className="ob-sidebar__mobilehead">
              <div className="ob-topbar__name">同频 <span>Onboard Sync</span></div>
              <button ref={sidebarCloseRef} type="button" className="ob-iconbtn" onClick={() => setSidebarOpen(false)} aria-label="关闭导航"><Icon name="close" size={17} /></button>
            </div>

            <nav className="ob-nav" aria-label="工作台">
              {NAV_GROUPS.map((group) => (
                <div key={group.id} className="ob-nav__group" role="group" aria-labelledby={`ob-nav-group-${group.id}`}>
                  <div className="ob-nav__label" id={`ob-nav-group-${group.id}`}><span>{group.label}</span><i>{group.latin}</i></div>
                  {group.items.map((item) => {
                    const active = view === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={cx("ob-nav__item", active && "is-active")}
                        aria-current={active ? "page" : undefined}
                        title={item.hint}
                        onClick={() => {
                          if (item.id === "standards") setFilter(EMPTY_FILTER);
                          navigate(item.id);
                        }}
                      >
                        <span className="ob-nav__icon"><Icon name={item.icon} size={17} /></span>
                        <span className="ob-nav__copy"><strong>{item.label}</strong><small>{item.hint.split(" · ")[1] || item.hint}</small></span>
                        {item.id === "standards" && <span className="ob-nav__badge">{counts.total ?? standards.length}</span>}
                        {item.id === "injection" && <span className={cx("ob-nav__live", !injection.enabled && "is-off")}>{injection.enabled ? "LIVE" : "OFF"}</span>}
                        {item.id === "recipes" && recipeSummary.applied && <span className="ob-nav__live" title={`当前接管：${recipeSummary.activeName || "场景配方"}`}>ON</span>}
                        {item.id === "activity" && (status.state === "error" ? <span className="ob-nav__warn" title="最近一次同步异常" /> : null)}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="ob-pulse">
              <div className="ob-pulse__head">
                <span className="ob-pulse__label"><i className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />SYNC PULSE</span>
                <span className="ob-pulse__rev">rev {shortSha(status.revision, 7)}</span>
              </div>
              <div className="ob-pulse__body">
                <CountdownRing {...ringProps} size={64} stroke={5}>
                  <span className={cx("ob-pulse__ringicon", syncing && "ob-spin")}>
                    <Icon name={paused ? "pause" : syncing ? "refresh" : hasSchedule ? "clock" : "orbit"} size={18} />
                  </span>
                </CountdownRing>
                <div className="ob-pulse__copy">
                  <strong>{paused ? "自动同步已暂停" : syncing ? "正在校验远端…" : hasSchedule ? `${formatCountdown(remaining)} 后刷新` : "等待调度"}</strong>
                  <span>每 {formatSeconds(settings.refreshIntervalSeconds)} 校验一次</span>
                  <span>上次成功 {formatRelative(status.lastSuccessAt, now)}</span>
                </div>
              </div>
              <div className="ob-pulse__track" aria-hidden="true">
                <span style={{ width: `${paused ? 0 : hasSchedule && intervalMs > 0 ? Math.min(100, Math.max(2, 100 - pct(remaining ?? 0, intervalMs))) : syncing ? 100 : 0}%` }} />
              </div>
              <div className="ob-pulse__foot">
                <span><Icon name="shield" size={12} />旧缓存始终可用</span>
                <button type="button" className="ob-pulse__link" onClick={refresh} disabled={refreshing || Boolean(status.syncing)}>
                  <Icon name="refresh" size={12} className={syncing ? "ob-spin" : ""} />立即同步
                </button>
              </div>
            </div>

            <div className="ob-sideblock">
              <div className="ob-sideblock__title"><span>AGENT TOOLBELT</span><i>DSH NATIVE</i></div>
              <div className="ob-toolbelt">
                {TOOLBELT.map((tool) => (
                  <span key={tool.name} className="ob-toolbelt__item" title={tool.hint}>
                    <Icon name="terminal" size={12} />
                    <code>{tool.name}</code>
                  </span>
                ))}
              </div>
              <p className="ob-sideblock__note">已注入 DSH 工具面，Agent 可按需检索 {counts.enabled ?? counts.total ?? 0} 条可用规范。</p>
            </div>
          </div>

          <div className="ob-sidefoot">
            <a className="ob-sidefoot__repo" href={repository.url || "#"} target="_blank" rel="noreferrer noopener" title="打开 GitHub 仓库">
              <span className="ob-sidefoot__repoicon"><Icon name="github" size={14} /></span>
              <span className="ob-sidefoot__repocopy">
                <strong>{repository.owner || "—"}/{repository.repo || "—"}</strong>
                <small><Icon name="lock" size={10} />私有 · {refLabel(repository)}</small>
              </span>
              <Icon name="external" size={12} />
            </a>
            <div className="ob-sidefoot__meta">
              <span>v{data.version || "1.0.0"} · Onboard Sync</span>
              <span>{formatDateTimeSafe(status.lastSuccessAt, now)}</span>
            </div>
          </div>
        </aside>

        <main className="ob-main" id="ob-main" inert={backgroundInert || undefined}>
          <div className="ob-main__bar">
            <div className="ob-main__crumb">
              <span className="ob-main__crumbroot"><Icon name="orbit" size={13} />同频</span>
              <Icon name="chevronRight" size={12} />
              <strong>{currentNav.label}</strong>
              <span className="ob-main__crumbhint">{currentNav.hint.split(" · ")[1] || ""}</span>
            </div>
            <div className="ob-main__barmeta">
              {staleError && <span className="ob-main__stale"><Icon name="alert" size={12} />连接重试中</span>}
              {recipeSummary.applied && (
                <button type="button" className="ob-main__recipepill" onClick={() => navigate("recipes")} title={`场景配方「${recipeSummary.activeName || "场景配方"}」正在接管自动注入；点击查看`} data-ob-recipe-pill>
                  <Icon name="layers" size={12} /><span>配方</span><strong>{recipeSummary.activeName || "场景配方"}</strong>
                </button>
              )}
              <span className="ob-main__datapill"><i className="ob-status-dot is-mint" />上下文注入 {injection.enabled ? "已开启" : "已关闭"}</span>
            <span
              className="ob-main__datapill ob-main__datapill--muted"
              title={recipeCounts
                ? "场景配方接管自动注入：只计入已启用且有有效英文 prompt 的标准；缺少 prompt 的旧规则仍可通过 onboard 工具按需检索。"
                : "当前在全局设置中启用的标准；未启用的标准仍可通过 onboard 工具按需检索。"}
            >
              {recipeCounts ? "配方生效" : "已启用"} {displayCounts.enabled ?? "—"} / {displayCounts.total ?? "—"}
            </span>
            </div>
          </div>
          <div className="ob-main__scroll" ref={mainScrollRef}>
            <div className="ob-main__inner">{viewNode}</div>
          </div>
        </main>
      </div>

      {selectedStandard && (
        <DetailDrawer standard={selectedStandard} now={now} onClose={closeDrawer} setStandard={setStandard} pushToast={pushToast} hidden={paletteOpen} />
      )}
      {paletteOpen && (
        <CommandPalette
          data={data}
          onClose={closePalette}
          onNavigate={navigate}
          onOpenStandard={openStandard}
          onRefresh={refresh}
          onTogglePaused={togglePaused}
        />
      )}
      {/* A modal owns the whole foreground: never let a toast sit on top of its
          actions (especially the bottom-sheet PR dialog at 390px). Toasts stay
          queued in state and reappear if they are still alive once it closes. */}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} hidden={anyModalOpen} />
    </div>
  );
}

function formatDateTimeSafe(iso, now) {
  if (!iso) return "尚未同步";
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return "尚未同步";
  return formatRelative(iso, now);
}
