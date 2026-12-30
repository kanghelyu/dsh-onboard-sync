import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark, Icon } from "./icons.jsx";
import { ActivationBadge, CopyButton, CountdownRing, Kbd, Markdown, PriorityBadge, Toggle, cx, formatCountdown, formatRelative, formatSeconds, laneOf, refLabel, shortSha } from "./ui.jsx";
import { OverviewView } from "./views/overview.jsx";
import { StandardsView } from "./views/standards.jsx";
import { DocumentsView, documentProblem, isDocumentErrorCode } from "./views/documents.jsx";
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
import { DocumentSettingsView } from "./views/document-settings.jsx";
import { RepoSwitcher } from "./views/repo-switcher.jsx";
import { RepoBrowser } from "./views/repo-browser.jsx";
import { useModalFocus, useModalStackActive } from "./modal.js";
import { getLanguage, t } from "./i18n.js";
import { localizeHistoryEntries } from "./host-delivery-i18n.js";
const VIEW_STORAGE_KEY = "onboard-sync:view";
const EMPTY_FILTER = {
  query: "",
  lane: "all",
  category: "all"
};
const NAV_ITEMS = () => [{
  id: "overview",
  label: t("总览"),
  icon: "overview",
  hint: t("Overview · 共识如何抵达")
}, {
  id: "standards",
  label: t("规范库"),
  icon: "library",
  hint: t("Standards · 每一条团队共识")
}, {
  id: "documents",
  label: t("文档库"),
  icon: "file",
  hint: t("文档库 · 管理和浏览私有 GitHub 仓库")
}, {
  id: "authoring",
  label: t("创作工坊"),
  icon: "pen",
  hint: t("Authoring Studio · 把经验写成团队的下一次默认")
}, {
  id: "review",
  label: t("审阅室"),
  icon: "gitPull",
  hint: t("Review Room · 在合并之前把变更看清楚")
}, {
  id: "bridge",
  label: t("流程桥"),
  icon: "bridge",
  hint: t("DeepSeek Flow Bridge · 把规范编译成可执行门禁")
}, {
  id: "injection",
  label: t("注入实验室"),
  icon: "injection",
  hint: t("Injection Lab · 预览上下文注入")
}, {
  id: "recipes",
  label: t("场景配方"),
  icon: "layers",
  hint: t("Context Recipes · 切换此刻最需要的共识")
}, {
  id: "flow",
  label: t("标准流"),
  icon: "flow",
  hint: t("Standard Flow · 从仓库到上下文")
}, {
  id: "activity",
  label: t("同步动态"),
  icon: "activity",
  hint: t("Activity · 每一次同步与覆盖")
}, {
  id: "insights",
  label: t("团队洞察"),
  icon: "target",
  hint: t("Team Insights · 看见哪些标准真正抵达 Agent")
}, {
  id: "delivery",
  label: t("交付健康"),
  icon: "send",
  hint: t("Delivery Health · 把当前状态收束成可交付报告")
}, {
  id: "doctor",
  label: t("体检与时光机"),
  icon: "shield",
  hint: t("Doctor & Time Machine · 先诊断，再回到任何一刻")
}, {
  id: "settings",
  label: t("设置"),
  icon: "settings",
  hint: t("Settings · 节奏与数据源")
}];
const ADVANCED_VIEWS = ["authoring", "review", "bridge", "injection", "flow", "insights", "delivery", "doctor"];
const NAV_GROUP_DEFS = () => [{
  id: "daily",
  label: t("常用"),
  latin: "DAILY",
  items: ["overview", "standards", "documents", "recipes", "activity"]
}, {
  id: "advanced",
  label: t("进阶工具"),
  latin: "ADVANCED",
  items: ADVANCED_VIEWS
}];
const NAV_GROUPS = () => NAV_GROUP_DEFS().map(group => ({
  ...group,
  items: group.items.map(id => NAV_ITEMS().find(item => item.id === id)).filter(Boolean)
}));
const LANE_OPTIONS = () => [{
  key: "always",
  label: t("常驻")
}, {
  key: "matching",
  label: t("场景")
}, {
  key: "manual",
  label: t("按需")
}];
const LANE_DESC = () => ({
  always: t("每次会话开始时自动注入，计入常驻预算。"),
  matching: t("工作区命中匹配规则时追加，计入场景预算。"),
  manual: t("不自动注入，由 Agent 通过 onboard_search / onboard_get 按需展开。")
});
const TOAST_ICON = {
  success: "check",
  error: "alert",
  info: "info"
};
function normalizeView(value) {
  return NAV_ITEMS().some(item => item.id === value) ? value : "overview";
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
  if (added) parts.push(t("新增 {{v0}}", {
    v0: added
  }));
  if (updated) parts.push(t("更新 {{v0}}", {
    v0: updated
  }));
  if (removed) parts.push(t("移除 {{v0}}", {
    v0: removed
  }));
  if (!parts.length) return "";
  return t("{{v0}} 条规范", {
    v0: parts.join(" · ")
  });
}
function detectTheme() {
  try {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);";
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
function ToastViewport({
  toasts,
  onDismiss,
  hidden = false
}) {
  return <div className="ob-toasts" aria-live="polite" aria-atomic="false" hidden={hidden || undefined}>
      {toasts.map(toast => <div key={toast.id} className={cx("ob-toast", `ob-toast--${toast.kind}`)} role={toast.kind === "error" ? "alert" : "status"}>
          <span className="ob-toast__icon"><Icon name={TOAST_ICON[toast.kind] || "info"} size={16} /></span>
          <div className="ob-toast__body">
            <strong>{toast.title}</strong>
            {toast.message && <p>{toast.message}</p>}
          </div>
          <button type="button" className="ob-toast__close" aria-label={t("关闭提示")} onClick={() => onDismiss(toast.id)}>
            <Icon name="close" size={13} />
          </button>
        </div>)}
    </div>;
}

// ---------------------------------------------------------------------------
// Detail drawer
// ---------------------------------------------------------------------------
function DetailDrawer({
  standard,
  now,
  onClose,
  setStandard,
  pushToast,
  hidden = false
}) {
  const [busy, setBusy] = useState(false);
  const closeRef = useRef(null);
  const drawerRef = useRef(null);
  const lane = laneOf(standard);
  const workspaces = standard.match?.workspaces || [];
  const titleId = `ob-drawer-title-${standard.id}`;
  useModalFocus({
    containerRef: drawerRef,
    initialFocusRef: closeRef,
    onClose,
    active: true,
    id: "detail"
  });
  async function update(patch) {
    if (busy) return;
    setBusy(true);
    try {
      await setStandard(standard.id, patch);
    } finally {
      setBusy(false);
    }
  }
  return <div className="ob-drawer-layer" onMouseDown={event => {
    if (event.target === event.currentTarget) onClose();
  }} inert={hidden || undefined} aria-hidden={hidden ? "true" : undefined}>
      <aside ref={drawerRef} className="ob-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="ob-drawer__hero">
          <div className="ob-drawer__topline">
            <div className="ob-drawer__badges">
              <ActivationBadge activation={standard.activation} effective={standard.effectiveActivation} />
              <PriorityBadge priority={standard.priority} />
              {standard.overridden && <span className="ob-badge ob-badge--violet"><Icon name="reset" size={12} />{t("本地覆盖")}</span>}
              {!standard.enabled && <span className="ob-badge ob-badge--neutral"><Icon name="pause" size={12} />{t("已停用")}</span>}
            </div>
            <button ref={closeRef} type="button" className="ob-iconbtn ob-drawer__close" onClick={onClose} aria-label={t("关闭规范详情")}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <h2 className="ob-drawer__title" id={titleId}>{standard.title}</h2>
          <p className="ob-drawer__summary">{standard.summary}</p>
          <div className="ob-drawer__rule">
            <span className="ob-drawer__rulelabel"><Icon name="shield" size={13} />{t("核心规则")}</span>
            <p>{standard.rule}</p>
          </div>
          <dl className="ob-drawer__meta">
            <div><dt>{t("分类")}</dt><dd>{standard.category}</dd></div>
            <div><dt>{t("维护者")}</dt><dd>{standard.owner}</dd></div>
            <div><dt>{t("版本")}</dt><dd>v{standard.version}</dd></div>
            <div><dt>{t("仓库更新")}</dt><dd>{standard.updated || "—"}</dd></div>
            <div><dt>{t("生效方式")}</dt><dd>{standard.effectiveActivationLabel}{standard.overridden ? t("（本地覆盖）") : ""}</dd></div>
            <div><dt>{t("最近同步")}</dt><dd>{formatRelative(standard.updatedAt || now, now)}</dd></div>
          </dl>
        </header>

        <div className="ob-drawer__body">
          <section className="ob-drawer__controls" aria-label={t("本地生效设置")}>
            <div className="ob-drawer__ctrlrow">
              <div className="ob-drawer__ctrlcopy">
                <strong>{t("在本机启用这条规范")}</strong>
                <span>{t("停用后不会注入上下文，也不会出现在 Agent 的默认工具列表中；仓库原文不受影响。")}</span>
              </div>
              <Toggle checked={standard.enabled} disabled={busy} label={t("启用或停用该规范")} onChange={next => update({
              enabled: next ? null : false
            })} />
            </div>
            <div className="ob-drawer__ctrlrow">
              <div className="ob-drawer__ctrlcopy">
                <strong>{t("生效方式")}</strong>
                <span>{LANE_DESC()[standard.effectiveActivation] || LANE_DESC().always}{t(" 仓库默认：")}{lane.hint}{t("。")}</span>
              </div>
              <div className="ob-seg ob-seg--sm" role="group" aria-label={t("生效方式")}>
                {LANE_OPTIONS().map(option => <button key={option.key} type="button" className={cx("ob-seg__btn", standard.effectiveActivation === option.key && "is-active")} aria-pressed={standard.effectiveActivation === option.key} disabled={busy} onClick={() => update({
                activation: option.key === standard.activation ? null : option.key
              })}>
                    {option.label}
                  </button>)}
              </div>
            </div>
            <div className="ob-drawer__ctrlfoot">
              <span className="ob-drawer__ctrlnote">
                <Icon name="info" size={13} />
                {standard.overridden ? t("当前包含本地覆盖，仅本机生效，不会写回仓库。") : t("当前完全遵循仓库默认设置。")}
              </span>
              {standard.overridden && <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" disabled={busy} onClick={() => update({
              enabled: null,
              activation: null
            })}>
                  <Icon name="reset" size={13} />{t("重置本条覆盖")}</button>}
            </div>
          </section>

          {workspaces.length > 0 && <section className="ob-drawer__section">
              <h4><Icon name="target" size={14} />{t("匹配工作区")}</h4>
              <div className="ob-drawer__tags">
                {workspaces.map(pattern => <code key={pattern} className="ob-wscode">{pattern}</code>)}
              </div>
            </section>}

          {standard.checks?.length > 0 && <section className="ob-drawer__section">
              <h4><Icon name="check" size={14} />{t("验收清单")}</h4>
              <ul className="ob-drawer__checks">
                {standard.checks.map((item, index) => <li key={index}><span>{index + 1}</span><p>{item}</p></li>)}
              </ul>
            </section>}

          {standard.tags?.length > 0 && <div className="ob-drawer__tags ob-drawer__tags--row">
              {standard.tags.map(tag => <span key={tag} className="ob-tag"><Icon name="tag" size={11} />{tag}</span>)}
            </div>}

          <section className="ob-drawer__section">
            <h4><Icon name="file" size={14} />{t("完整规范")}</h4>
            <div className="ob-drawer__md">
              {standard.body ? <Markdown source={standard.body} /> : <p className="ob-drawer__empty">{t("这条规范暂时没有正文，仅包含上方核心规则。")}</p>}
            </div>
          </section>

          <div className="ob-drawer__source">
            <div className="ob-drawer__sourceinfo">
              <span className="ob-drawer__sourcelabel"><Icon name="file" size={13} />{t("来源文件")}</span>
              <code>{standard.sourcePath}</code>
              <span className="ob-drawer__fingerprint" title={standard.fingerprint || standard.contentHash || ""}>fp {shortSha(standard.fingerprint || standard.contentHash, 10)}</span>
            </div>
            <div className="ob-drawer__sourceactions">
              <CopyButton text={`# ${standard.title}\n\n${standard.rule}\n\n${standard.body || ""}`} label={t("复制规范")} onToast={pushToast} />
              {standard.url && <a className="ob-btn ob-btn--sm ob-btn--outline" href={standard.url} target="_blank" rel="noreferrer noopener">
                  <Icon name="github" size={14} />{t("在 GitHub 查看")}<Icon name="external" size={12} />
                </a>}
            </div>
          </div>
        </div>
      </aside>
    </div>;
}

// ---------------------------------------------------------------------------
// Command palette
// ---------------------------------------------------------------------------
function CommandPalette({
  data,
  onClose,
  onNavigate,
  onOpenStandard,
  onRefresh,
  onTogglePaused
}) {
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
    const has = haystack => tokens.every(token => String(haystack || "").toLowerCase().includes(token));
    const result = [];
    // The command palette belongs to a standards workspace. Documents are a
    // separate repository workspace, reached only through the repository menu.
    const pageMatches = NAV_ITEMS().filter(item => item.id !== "documents" && has(`${item.label} ${item.hint} ${item.id}`));
    pageMatches.forEach(item => result.push({
      key: `page:${item.id}`,
      group: t("页面"),
      icon: item.icon,
      title: item.label,
      desc: item.hint,
      run: () => {
        onNavigate(item.id);
        onClose();
      }
    }));
    const actions = [{
      key: "act:refresh",
      group: t("操作"),
      icon: "refresh",
      title: t("立即同步"),
      desc: t("同步团队规范和已启用的文档仓库"),
      keywords: t("sync refresh github 拉取 刷新 同步"),
      run: () => {
        onRefresh();
        onClose();
      }
    }, {
      key: "act:pause",
      group: t("操作"),
      icon: settings.paused ? "play" : "pause",
      title: settings.paused ? t("恢复自动刷新") : t("暂停自动刷新"),
      desc: settings.paused ? t("按当前设置的间隔继续自动校验") : t("已有规范继续生效，可随时手动同步或恢复"),
      keywords: t("pause resume 暂停 恢复 自动 刷新 轮询"),
      run: () => {
        onTogglePaused();
        onClose();
      }
    }, {
      key: "act:inject",
      group: t("操作"),
      icon: "injection",
      title: t("打开注入实验室"),
      desc: t("预览常驻与场景提示词，调整上下文预算"),
      keywords: t("injection prompt 注入 预览 上下文 预算"),
      run: () => {
        onNavigate("injection");
        onClose();
      }
    }, {
      key: "act:flow",
      group: t("操作"),
      icon: "flow",
      title: t("查看标准流"),
      desc: t("从 GitHub 到上下文的完整链路"),
      keywords: t("flow 流程 链路 标准流"),
      run: () => {
        onNavigate("flow");
        onClose();
      }
    }, {
      key: "act:authoring",
      group: t("操作"),
      icon: "pen",
      title: t("打开创作工坊"),
      desc: t("起草与修订团队规范，提交可评审的 Pull Request"),
      keywords: t("authoring studio draft pr 创作 工坊 草稿 提交 修订 规范"),
      run: () => {
        onNavigate("authoring");
        onClose();
      }
    }, {
      key: "act:review",
      group: t("操作"),
      icon: "gitPull",
      title: t("打开审阅室"),
      desc: t("逐字段、逐行审阅规范 PR，核验门禁后合并或关闭"),
      keywords: t("review room pr 审阅 评审 合并 merge close 关闭 门禁 diff"),
      run: () => {
        onNavigate("review");
        onClose();
      }
    }, {
      key: "act:doctor",
      group: t("操作"),
      icon: "shield",
      title: t("打开体检与时光机"),
      desc: t("一键诊断同步链路，保存、对比并恢复本机规范快照"),
      keywords: t("doctor history time machine 体检 诊断 时光机 快照 恢复 历史 snapshot restore"),
      run: () => {
        onNavigate("doctor");
        onClose();
      }
    }, {
      key: "act:insights",
      group: t("操作"),
      icon: "target",
      title: t("打开团队洞察"),
      desc: t("查看标准触达覆盖、注入趋势、检索缺口与质量建议"),
      keywords: t("insights analytics coverage usage 洞察 覆盖 统计 趋势 缺口 质量 触达"),
      run: () => {
        onNavigate("insights");
        onClose();
      }
    }, {
      key: "act:recipes",
      group: t("操作"),
      icon: "layers",
      title: t("打开场景配方"),
      desc: t("为新人上手、发版检查、代码审查切换自动注入的标准、分层与预算"),
      keywords: t("recipes context recipes 配方 场景 预设 切换 预算 发版 审查 新人"),
      run: () => {
        onNavigate("recipes");
        onClose();
      }
    }, {
      key: "act:delivery",
      group: t("操作"),
      icon: "send",
      title: t("打开交付健康"),
      desc: t("把连接、注入、体检、配方、快照与团队洞察收束成一份交付报告"),
      keywords: t("delivery health report 交付 健康 报告 检查清单 引导 接入 交接 markdown"),
      run: () => {
        onNavigate("delivery");
        onClose();
      }
    }, {
      key: "act:bridge",
      group: t("操作"),
      icon: "bridge",
      title: t("打开流程桥"),
      desc: t("把选中的团队规范编译成 DeepSeek Flow 工作流并导入当前会话"),
      keywords: t("bridge flow deepseek flow 流程 桥 门禁 工作流 编译 导入 激活"),
      run: () => {
        onNavigate("bridge");
        onClose();
      }
    }, {
      key: "act:settings",
      group: t("操作"),
      icon: "settings",
      title: t("调整同步节奏与数据源"),
      desc: t("刷新间隔、暂停、仓库与本地覆盖"),
      keywords: t("settings 设置 间隔 仓库 覆盖"),
      run: () => {
        onNavigate("settings");
        onClose();
      }
    }].filter(item => has(`${item.title} ${item.desc} ${item.keywords}`));
    actions.forEach(item => result.push(item));
    if (tokens.length > 0) {
      const scored = [];
      for (const standard of standards) {
        const haystack = [standard.id, standard.title, standard.summary, standard.rule, standard.category, standard.owner, ...(standard.tags || [])].join(" ");
        if (!has(haystack)) continue;
        let score = 0;
        if (standard.title.toLowerCase().startsWith(raw)) score += 20;
        if (standard.id.toLowerCase().includes(raw)) score += 8;
        if (standard.enabled) score += 2;
        scored.push({
          standard,
          score
        });
      }
      scored.sort((a, b) => b.score - a.score || (a.standard.order ?? 0) - (b.standard.order ?? 0));
      scored.slice(0, 8).forEach(({
        standard
      }) => {
        const lane = laneOf(standard);
        result.push({
          key: `std:${standard.id}`,
          group: t("团队规范"),
          icon: lane.icon,
          tone: lane.tone,
          title: standard.title,
          desc: standard.rule,
          meta: `${lane.label} · ${standard.category}${standard.enabled ? "" : t(" · 已停用")}`,
          run: () => {
            onOpenStandard(standard.id);
            onClose();
          }
        });
      });
    }
    return result;
  }, [query, standards, settings.paused, onClose, onNavigate, onOpenStandard, onRefresh, onTogglePaused]);
  const safeActive = flat.length ? Math.min(active, flat.length - 1) : -1;
  useModalFocus({
    containerRef,
    initialFocusRef: inputRef,
    onClose,
    active: true,
    id: "palette"
  });
  useEffect(() => {
    setActive(0);
  }, [query]);
  useEffect(() => {
    const node = listRef.current?.querySelector('[data-active="true"]');
    node?.scrollIntoView?.({
      block: "nearest"
    });
  }, [safeActive]);
  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flat.length) setActive(value => (Math.min(value, flat.length - 1) + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flat.length) setActive(value => (Math.min(value, flat.length - 1) - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      flat[safeActive]?.run?.();
    }
  }
  return <div className="ob-cmd-layer" onMouseDown={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
      <div ref={containerRef} className="ob-cmd" role="dialog" aria-modal="true" aria-label={t("命令面板")} tabIndex={-1}>
        <div className="ob-cmd__search">
          <span className="ob-cmd__searchicon"><Icon name="search" size={18} /></span>
          <input ref={inputRef} className="ob-cmd__input" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={handleKeyDown} placeholder={t("搜索规范、页面或操作… 例如「交付」「注入」「间隔」")} aria-label={t("搜索规范、页面或操作")} role="combobox" aria-expanded="true" aria-haspopup="listbox" aria-autocomplete="list" aria-controls="ob-cmd-listbox" aria-activedescendant={safeActive >= 0 ? `ob-cmd-option-${safeActive}` : undefined} autoComplete="off" spellCheck={false} />
          <Kbd>ESC</Kbd>
        </div>
        <div className="ob-cmd__list" id="ob-cmd-listbox" role="listbox" aria-label={t("命令与规范")} ref={listRef} tabIndex={-1}>
          {flat.length === 0 ? <div className="ob-cmd__empty">
              <span><Icon name="search" size={22} /></span>
              <strong>{t("没有找到匹配项")}</strong>
              <p>{t("换个关键词试试，例如「验证」「GitHub」「发布」；或直接浏览规范库。")}</p>
            </div> : flat.map((item, index) => <React.Fragment key={item.key}>
                {(index === 0 || flat[index - 1].group !== item.group) && <div className="ob-cmd__group" role="presentation"><span>{item.group}</span><i /></div>}
                <button id={`ob-cmd-option-${index}`} type="button" role="option" tabIndex={-1} aria-selected={index === safeActive} data-active={index === safeActive ? "true" : "false"} className={cx("ob-cmd__item", index === safeActive && "is-active", item.tone && `is-${item.tone}`)} onMouseEnter={() => setActive(index)} onClick={() => item.run?.()}>
                  <span className={cx("ob-cmd__itemicon", item.tone && `ob-cmd__itemicon--${item.tone}`)}><Icon name={item.icon} size={16} /></span>
                  <span className="ob-cmd__itemcopy">
                    <strong>{item.title}</strong>
                    {item.desc && <span>{item.desc}</span>}
                  </span>
                  {item.meta && <span className="ob-cmd__itemmeta">{item.meta}</span>}
                  <span className="ob-cmd__enter"><Icon name="chevronRight" size={14} /></span>
                </button>
              </React.Fragment>)}
        </div>
        <footer className="ob-cmd__foot">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd>{t(" 选择")}</span>
          <span><Kbd>↵</Kbd>{t(" 打开")}</span>
          <span><Kbd>Esc</Kbd>{t(" 关闭")}</span>
          <span className="ob-cmd__footbrand"><Icon name="orbit" size={13} />{t("同频 · ")}{standards.length}{t(" 条规范已索引")}</span>
        </footer>
      </div>
    </div>;
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export function App({
  connection,
  sessionId
}) {
  const [theme, setTheme] = useState(detectTheme);
  const [now, setNow] = useState(() => Date.now());
  const [view, setView] = useState(readStoredView);
  const [advancedOpen, setAdvancedOpen] = useState(() => ADVANCED_VIEWS.includes(readStoredView()));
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
  const [repositoryBusy, setRepositoryBusy] = useState(false);
  const [repoBrowserOpen, setRepoBrowserOpen] = useState(false);
  const mountedRef = useRef(true);
  const epochRef = useRef(0);
  const refreshingRef = useRef(false);
  const repositoryBusyRef = useRef(false);
  const toastTimers = useRef(new Map());
  const callRef = useRef(null);
  const rootRef = useRef(null);
  const menuButtonRef = useRef(null);
  const repoSwitcherTriggerRef = useRef(null);
  const sidebarRef = useRef(null);
  const sidebarCloseRef = useRef(null);
  const mainScrollRef = useRef(null);
  const authoringLeaveGuardRef = useRef(null);
  const hasData = Boolean(data);
  const workspaceId = `${data?.repository?.owner || ""}/${data?.repository?.repo || ""}@${data?.repository?.ref || "auto"}:${data?.workspaceKind || ""}`;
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
      setTheme(previous => previous === next ? previous : next);
    }
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"]
    });
    if (document.body) observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"]
    });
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
        if (data?.workspaceKind === "documents") return;
        setSidebarOpen(false);
        setPaletteOpen(value => !value);
      } else if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [data?.workspaceKind]);
  const pushToast = useCallback(toast => {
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
    setToasts(previous => [...previous.slice(-2), item]);
    const timer = setTimeout(() => {
      toastTimers.current.delete(id);
      setToasts(previous => previous.filter(entry => entry.id !== id));
    }, item.duration);
    toastTimers.current.set(id, timer);
  }, []);
  const dismissToast = useCallback(id => {
    const timer = toastTimers.current.get(id);
    if (timer) clearTimeout(timer);
    toastTimers.current.delete(id);
    setToasts(previous => previous.filter(entry => entry.id !== id));
  }, []);
  const call = useCallback(async (method, args = {}) => {
    if (!connection?.rpc?.call) throw new Error(t("DSH 连接尚未就绪，请稍后重试。"));
    const result = await connection.rpc.call("/api", `onsync/${method}`, {
      args
    });
    if (!result?.ok) {
      const remote = result?.error;
      // The DSH RPC gateway reports plain thrown errors as `gateway/internal`.
      // Draft conflicts arrive as an explicit RemoteError code so the UI can
      // show a dedicated "load latest" recovery instead of a generic failure.
      const rawMessage = typeof remote === "string" ? remote : remote?.message || t("宿主调用失败");
      const error = new Error(rawMessage);
      error.code = clientErrorCodeFor(remote?.code);
      throw error;
    }
    return result.value;
  }, [connection]);
  callRef.current = call;
  const applySnapshot = useCallback(snapshot => {
    if (mountedRef.current && snapshot && typeof snapshot === "object") setData({ ...snapshot, history: localizeHistoryEntries(snapshot.history) });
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
      if (mode === "initial") setLoadError(error?.message || t("无法加载团队标准"));else setStaleError(error?.message || t("与宿主的连接中断"));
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
  const mutate = useCallback(async operation => {
    epochRef.current += 1;
    try {
      const snapshot = await operation();
      epochRef.current += 1;
      if (mountedRef.current && snapshot && typeof snapshot === "object") {
        setData({ ...snapshot, history: localizeHistoryEntries(snapshot.history) });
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
        const failedDocuments = snapshot.documentSources?.filter(source => source.enabled && source.error).length || 0;
        const documentWarning = snapshot.documentStorageError ? t("无法读取文档缓存，请查看文档库。") : failedDocuments ?
          t("文档仓库同步失败：{{v0}}。请到文档库查看详情。", { v0: failedDocuments }) : "";
        if (snapshot.workspaceKind === "documents") {
          const documentCount = (snapshot.documentSources || []).reduce((total, source) => total + (Array.isArray(source.files) ? source.files.length : 0), 0);
          const detail = status.error?.message || status.error?.hint || documentWarning || snapshot.documentStorageError || "";
          if (status.state === "error" || detail) {
            pushToast({
              kind: "error",
              title: t("文档仓库刷新未完成"),
              message: detail || t("请稍后重试")
            });
          } else {
            pushToast({
              kind: "info",
              title: t("文档仓库已刷新"),
              message: t("{{v0}} 份文档 · 只读缓存来自当前仓库", { v0: documentCount })
            });
          }
          return snapshot;
        }
        if (status.state === "error" && status.error) {
          pushToast({
            kind: "error",
            title: t("同步未完成"),
            message: [status.error.message || t("无法连接远端"), status.error.hint, documentWarning].filter(Boolean).join(" · ")
          });
        } else if (documentWarning) {
          pushToast({ kind: "error", title: t("规范已同步，文档同步未完成"), message: documentWarning });
        } else if (status.changed) {
          const summary = diffSummary(status.lastChange);
          pushToast({
            kind: "success",
            title: t("规范已更新"),
            message: summary ? t("{{v0}} · 已生效到下一次会话", {
              v0: summary
            }) : t("已同步到 rev {{v0}}", {
              v0: shortSha(status.revision, 9)
            })
          });
        } else {
          pushToast({
            kind: "info",
            title: t("已是最新"),
            message: t("rev {{v0}} · {{v1}}校验", {
              v0: shortSha(status.revision, 9),
              v1: formatRelative(status.lastSuccessAt, Date.now())
            })
          });
        }
      }
      return snapshot;
    } catch (error) {
      if (mountedRef.current) pushToast({
        kind: "error",
        title: t("同步请求失败"),
        message: error?.message || t("请稍后重试")
      });
      return null;
    } finally {
      refreshingRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    }
  }, [mutate, pushToast]);
  const saveSettings = useCallback(async (patch, options = {}) => {
    void options;
    return mutate(() => callRef.current("saveSettings", {
      request: patch
    }));
  }, [mutate]);
  const changeRepository = useCallback(async (method, request, added = false) => {
    if (repositoryBusyRef.current) return null;
    repositoryBusyRef.current = true;
    setRepositoryBusy(true);
    try {
      const snapshot = await mutate(() => callRef.current(method, { request }));
      if (snapshot && mountedRef.current) {
        const nextView = snapshot.workspaceKind === "documents" ? "documents" : "overview";
        setSelectedId(null);
        setPaletteOpen(false);
        setSidebarOpen(false);
        setFilter(EMPTY_FILTER);
        setView(nextView);
        setAdvancedOpen(false);
        authoringLeaveGuardRef.current = null;
        try {
          window.localStorage.setItem(VIEW_STORAGE_KEY, nextView);
        } catch {/* noop */}
        const nextName = `${snapshot.repository?.owner || "—"}/${snapshot.repository?.repo || "—"}`;
        pushToast({
          kind: "success",
          title: added ? t("已接入并切换仓库") : t("已切换仓库"),
          message: t("{{v0}} · 以下仅显示这个仓库的内容", { v0: nextName })
        });
      }
      return snapshot;
    } catch (error) {
      const code = clientErrorCodeFor(error?.message || error?.code || "");
      if (mountedRef.current) pushToast({
        kind: "error",
        title: t("仓库切换失败"),
        message: isDocumentErrorCode(code) ? documentProblem(code) : error?.message || t("请稍后重试")
      });
      return null;
    } finally {
      repositoryBusyRef.current = false;
      if (mountedRef.current) setRepositoryBusy(false);
    }
  }, [mutate, pushToast]);
  const closeRepoBrowser = useCallback(() => setRepoBrowserOpen(false), []);
  const handleRepoBrowserCompleted = useCallback(async payload => {
    let snapshot = null;
    try {
      // The host has already switched its active workspace before the job turns
      // completed. Read the same status snapshot the rest of the shell uses so
      // the new repository, branch and standard list replace the old lens as
      // one coherent update (never a filtered or stale view of the old repo).
      snapshot = await mutate(() => callRef.current("status", {}));
    } catch (error) {
      if (mountedRef.current) pushToast({
        kind: "error",
        title: t("规范工作区已打开，但界面刷新失败"),
        message: error?.message || t("请重新打开 Onboard Sync 以载入新仓库。")
      });
      loadStatus("poll");
      return;
    }
    if (!snapshot || !mountedRef.current) return;
    setSelectedId(null);
    setPaletteOpen(false);
    setSidebarOpen(false);
    setFilter(EMPTY_FILTER);
    setView("overview");
    setAdvancedOpen(false);
    authoringLeaveGuardRef.current = null;
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, "overview");
    } catch {/* noop */}
    const nextRepository = snapshot.repository || payload?.repository || {};
    const nextName = `${nextRepository.owner || "—"}/${nextRepository.repo || "—"}`;
    const pullRequest = payload?.pullRequest;
    if (pullRequest && (pullRequest.url || pullRequest.number)) {
      pushToast({
        kind: "success",
        title: t("规范已生成，工作区已打开"),
        message: t("Pull Request #{{v0}} 已创建 · {{v1}} 条规范 · 工作区固定在 {{v2}}", {
          v0: pullRequest.number ?? "—",
          v1: payload?.standardCount ?? snapshot.counts?.total ?? "—",
          v2: payload?.branch || nextRepository.ref || "生成分支"
        }),
        duration: 9000
      });
    } else {
      pushToast({
        kind: "success",
        title: t("已打开规范工作区"),
        message: t("{{v0}} · {{v1}} 条规范 · 可直接阅读和编辑", {
          v0: nextName,
          v1: payload?.standardCount ?? snapshot.counts?.total ?? "—"
        })
      });
    }
  }, [mutate, pushToast, loadStatus]);
  const setStandard = useCallback(async (id, patch) => {
    try {
      return await mutate(() => callRef.current("setStandard", {
        request: {
          id,
          ...patch
        }
      }));
    } catch (error) {
      if (mountedRef.current) pushToast({
        kind: "error",
        title: t("规范设置未保存"),
        message: error?.message || t("请稍后重试")
      });
      return null;
    }
  }, [mutate, pushToast]);
  const resetOverrides = useCallback(async () => mutate(() => callRef.current("resetOverrides", {})), [mutate]);
  const startPromptRefresh = useCallback(async () => mutate(() => callRef.current("promptRefreshStart", {})), [mutate]);
  const cancelPromptRefresh = useCallback(async () => mutate(() => callRef.current("promptRefreshCancel", {})), [mutate]);
  const resetPromptOverrides = useCallback(async () => mutate(() => callRef.current("resetPromptOverrides", {})), [mutate]);
  const preview = useCallback(async (cwd = "") => callRef.current("preview", {
    request: {
      cwd: cwd || ""
    }
  }), []);
  const togglePaused = useCallback(async () => {
    if (!data) return;
    const paused = Boolean(data.settings?.paused);
    const next = !paused;
    try {
      await saveSettings({
        paused: next
      });
      pushToast({
        kind: next ? "info" : "success",
        title: next ? t("已暂停自动刷新") : t("已恢复自动刷新"),
        message: next ? t("已有规范继续生效；可随时手动同步或恢复。") : t("将每 {{v0}} 自动校验一次。", {
          v0: formatSeconds(data.settings?.refreshIntervalSeconds)
        })
      });
    } catch (error) {
      pushToast({
        kind: "error",
        title: t("操作失败"),
        message: error?.message || t("请稍后重试")
      });
    }
  }, [data, saveSettings, pushToast]);
  const registerAuthoringLeaveGuard = useCallback(guard => {
    authoringLeaveGuardRef.current = guard;
  }, []);
  const navigate = useCallback(next => {
    let target = normalizeView(next);
    // A documents repository is a repository workspace, never a sub-page of a
    // standards workspace. Only the repository switcher can enter one.
    if (target === "documents" && data?.workspaceKind !== "documents") target = "overview";
    if (target !== view && typeof authoringLeaveGuardRef.current === "function" && authoringLeaveGuardRef.current(target) === false) {
      pushToast({
        kind: "info",
        title: t("创作台有未保存的修改"),
        message: t("先保存或撤销修改，再离开创作工坊；当前草稿仍在创作台等你。")
      });
      return;
    }
    setView(target);
    if (ADVANCED_VIEWS.includes(target)) setAdvancedOpen(true);
    setSidebarOpen(false);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, target);
    } catch {/* noop */}
  }, [view, pushToast, data?.workspaceKind]);
  const openStandard = useCallback(id => {
    setSelectedId(id);
    setSidebarOpen(false);
  }, []);
  const closeDrawer = useCallback(() => setSelectedId(null), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const standards = Array.isArray(data?.standards) ? data.standards : [];
  const selectedStandard = selectedId ? standards.find(standard => standard.id === selectedId) : null;
  useEffect(() => {
    if (selectedId && data && !standards.some(standard => standard.id === selectedId)) setSelectedId(null);
  }, [data, selectedId, standards]);

  // One source of truth for modal / inert layering. `dialogOpen` covers the
  // detail drawer and command palette (which can be stacked); `mobileNavOpen`
  // covers the off-canvas navigation at the compact breakpoint.
  const dialogOpen = Boolean(selectedStandard || paletteOpen || repoBrowserOpen);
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
    if (typeof node.scrollTo === "function") node.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto"
    });else node.scrollTop = 0;
  }, [view, workspaceId]);
  // A documents workspace is a read-only lens over that repository. Its shell
  // must never fall through to standards, sync-history or team pages (even via
  // a stale localStorage value or a previously opened palette/drawer).
  useEffect(() => {
    if (data?.workspaceKind !== "documents") return;
    setPaletteOpen(false);
    setSelectedId(null);
    if (view === "documents" || view === "settings") return;
    setView("documents");
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, "documents");
    } catch {/* noop */}
  }, [data?.workspaceKind, view]);
  // Leaving a documents workspace (via the switcher) must not strand the shell
  // on its documents view in the next standards workspace.
  useEffect(() => {
    if (!data || data.workspaceKind === "documents" || view !== "documents") return;
    setView("overview");
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, "overview");
    } catch {/* noop */}
  }, [data?.workspaceKind, view]);
  const retryInitial = useCallback(() => {
    setLoading(true);
    setLoadError("");
    loadStatus("initial");
  }, [loadStatus]);

  // ----- Boot / fatal states -------------------------------------------------
  if (!data) {
    if (loading) {
      return <div className={`ob-root ob-boot ob-theme-${theme}`} data-theme={theme}>
          <div className="ob-boot__grid" aria-hidden="true" />
          <div className="ob-boot__card">
            <div className="ob-boot__mark"><BrandMark size={54} /></div>
            <div className="ob-boot__title">{getLanguage() !== "en" ? t("同频 ") : ""}<span>Onboard Sync</span></div>
            <div className="ob-boot__sub">{t("正在连接团队标准中枢…")}</div>
            <div className="ob-boot__bar"><span /></div>
            <div className="ob-boot__ticks"><i /><i /><i /><i /><i /></div>
          </div>
        </div>;
    }
    return <div className={`ob-root ob-boot ob-theme-${theme}`} data-theme={theme}>
        <div className="ob-boot__grid" aria-hidden="true" />
        <div className="ob-fatal" role="alert">
          <span className="ob-fatal__icon"><Icon name="alert" size={24} /></span>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />CONNECTION LOST</div>
          <h1>{t("还没连上团队标准中枢")}</h1>
          <p>{t("同频的可视化界面依赖 DSH 宿主插件。请确认 ")}<code>dsh-onboard-sync</code>{t(" 已在当前 Profile 启用，然后重试。")}</p>
          {loadError && <div className="ob-fatal__detail"><Icon name="terminal" size={14} /><span>{loadError}</span></div>}
          <div className="ob-fatal__actions">
            <button type="button" className="ob-btn ob-btn--mint ob-btn--lg" onClick={retryInitial}><Icon name="refresh" size={16} />{t("重新连接")}</button>
            <span>{t("若持续失败，请在「设置 → 插件」中检查插件状态与宿主日志。")}</span>
          </div>
        </div>
      </div>;
  }

  // ----- Derived shell data --------------------------------------------------
  const settings = data.settings || {};
  const status = data.status || {};
  const repository = data.repository || {};
  const injection = data.injection || {};
  const counts = data.counts || {};
  const recipeSummary = data.recipe || {};
  const documentsOnly = data.workspaceKind === "documents";
  const shownView = documentsOnly
    ? (["documents", "settings"].includes(view) ? view : "documents")
    : (view === "documents" ? "overview" : view);
  const paused = Boolean(settings.paused);
  const intervalMs = (Number(settings.refreshIntervalSeconds) || 300) * 1000;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt != null ? Math.max(0, nextAt - now) : null;
  const hasSchedule = nextAt != null && !paused && !status.syncing;
  const syncing = Boolean(status.syncing) || refreshing;
  const ringProps = {
    remainingMs: remaining ?? 0,
    totalMs: intervalMs,
    paused,
    syncing,
    hasSchedule
  };
  const currentNav = NAV_ITEMS().find(item => item.id === shownView) || NAV_ITEMS()[0];
  const crumbHint = documentsOnly && shownView === "settings"
    ? t("文档仓库与缓存")
    : currentNav.hint.split(" · ")[1] || "";
  const documentsCheckedAt = (data.documentSources || []).map(source => source.checkedAt).filter(Boolean).sort().at(-1) || null;
  let viewNode = null;
  if (shownView === "standards") {
    viewNode = <StandardsView data={data} now={now} filter={filter} setFilter={setFilter} openStandard={openStandard} setStandard={setStandard} pushToast={pushToast} />;
  } else if (shownView === "documents") {
    viewNode = <DocumentsView sources={data.documentSources} storageError={data.documentStorageError} call={call} mutate={mutate} pushToast={pushToast} />;
  } else if (shownView === "injection") {
    viewNode = <InjectionView data={data} now={now} saveSettings={saveSettings} preview={preview} pushToast={pushToast} navigate={navigate} />;
  } else if (shownView === "authoring") {
    viewNode = <AuthoringView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} openStandard={openStandard} registerLeaveGuard={registerAuthoringLeaveGuard} portalRootRef={rootRef} />;
  } else if (shownView === "bridge") {
    viewNode = <BridgeView data={data} now={now} connection={connection} sessionId={sessionId} navigate={navigate} pushToast={pushToast} />;
  } else if (shownView === "review") {
    viewNode = <ReviewView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} navigate={navigate} portalRootRef={rootRef} />;
  } else if (shownView === "doctor") {
    viewNode = <DoctorView data={data} now={now} call={call} mutate={mutate} refresh={refresh} refreshing={refreshing} pushToast={pushToast} portalRootRef={rootRef} />;
  } else if (shownView === "insights") {
    viewNode = <InsightsView data={data} now={now} call={call} pushToast={pushToast} navigate={navigate} openStandard={openStandard} portalRootRef={rootRef} />;
  } else if (shownView === "recipes") {
    viewNode = <RecipesView data={data} now={now} call={call} mutate={mutate} pushToast={pushToast} navigate={navigate} portalRootRef={rootRef} />;
  } else if (shownView === "delivery") {
    viewNode = <DeliveryView data={data} now={now} call={call} pushToast={pushToast} navigate={navigate} onSync={refresh} />;
  } else if (shownView === "flow") {
    viewNode = <FlowView data={data} now={now} navigate={navigate} openStandard={openStandard} setFilter={setFilter} refresh={refresh} refreshing={refreshing} />;
  } else if (shownView === "activity") {
    viewNode = <ActivityView data={data} now={now} refresh={refresh} refreshing={refreshing} pushToast={pushToast} />;
  } else if (shownView === "settings") {
    viewNode = documentsOnly
      ? <DocumentSettingsView data={data} now={now} navigate={navigate} refresh={refresh} refreshing={refreshing} />
      : <SettingsView data={data} now={now} saveSettings={saveSettings} resetOverrides={resetOverrides} startPromptRefresh={startPromptRefresh} cancelPromptRefresh={cancelPromptRefresh} resetPromptOverrides={resetPromptOverrides} pushToast={pushToast} navigate={navigate} refresh={refresh} refreshing={refreshing} />;
  } else {
    viewNode = <OverviewView data={data} now={now} navigate={navigate} refresh={refresh} refreshing={refreshing} />;
  }
  const renderNavItem = item => {
    const active = shownView === item.id;
    return <button key={item.id} type="button" className={cx("ob-nav__item", active && "is-active", ADVANCED_VIEWS.includes(item.id) && "ob-nav__item--sub")} aria-current={active ? "page" : undefined} title={item.hint} onClick={() => {
      if (item.id === "standards") setFilter(EMPTY_FILTER);
      navigate(item.id);
    }}>
        <span className="ob-nav__icon"><Icon name={item.icon} size={17} /></span>
        <span className="ob-nav__copy"><strong>{item.label}</strong></span>
        {item.id === "standards" && <span className="ob-nav__badge">{counts.total ?? standards.length}</span>}
        {item.id === "injection" && <span className={cx("ob-nav__live", !injection.enabled && "is-off")}>{injection.enabled ? t("在线") : t("已关")}</span>}
        {item.id === "recipes" && recipeSummary.applied && <span className="ob-nav__live" title={t("当前接管：{{v0}}", {
          v0: recipeSummary.activeName || t("场景配方")
        })}>ON</span>}
        {item.id === "activity" && (status.state === "error" ? <span className="ob-nav__warn" title={t("最近一次同步异常")} /> : null)}
      </button>;
  };
  const settingsItem = NAV_ITEMS().find(item => item.id === "settings");
  const dailyGroupBase = NAV_GROUPS().find(group => group.id === "daily");
  const dailyGroup = dailyGroupBase ? {
    ...dailyGroupBase,
    items: dailyGroupBase.items.filter(item => documentsOnly ? item.id === "documents" : item.id !== "documents")
  } : null;
  const advancedGroup = documentsOnly ? null : NAV_GROUPS().find(group => group.id === "advanced");
  const language = getLanguage();
  return <div ref={rootRef} className={`ob-root ob-theme-${theme}`} data-theme={theme} data-lang={language} lang={language === "en" ? "en" : "zh-CN"}>
      <div className="ob-aurora" aria-hidden="true"><i /><i /><i /></div>

      <header className="ob-topbar" inert={backgroundInert || undefined}>
        <div className="ob-topbar__brand">
          <BrandMark size={36} />
          <div className="ob-topbar__brandtext">
            <div className="ob-topbar__name">{getLanguage() !== "en" ? t("同频 ") : ""}<span>Onboard Sync</span></div>
            <div className="ob-topbar__tagline">{documentsOnly ? "DOCUMENT REPOSITORY" : "TEAM STANDARD FLOW"}</div>
          </div>
        </div>

        <button ref={menuButtonRef} type="button" className="ob-iconbtn ob-topbar__menu" onClick={() => setSidebarOpen(true)} aria-label={t("打开导航")} aria-expanded={mobileNavOpen} aria-controls="ob-sidebar" data-ob-focus-fallback="menu">
          <Icon name="menu" size={19} />
        </button>

        <RepoSwitcher triggerRef={repoSwitcherTriggerRef} data={data} busy={repositoryBusy} onSwitch={key => changeRepository("repositorySwitch", {
        key
      })} onAdd={(repository, kind, branch) => kind === "documents"
        ? changeRepository("documentSource", {
            action: "add",
            repository,
            ...(branch ? { branch } : {})
          }, true)
        : changeRepository("repositoryAdd", {
            repository
          }, true)} onBrowse={() => setRepoBrowserOpen(true)} />

        <div className="ob-topbar__right">
          <div className="ob-topbar__countdown" title={documentsOnly ? t("只读文档仓库：手动刷新文档缓存，不运行团队规范注入") : paused ? t("自动刷新已暂停") : hasSchedule ? t("{{v0}} 后自动校验远端", {
            v0: formatCountdown(remaining)
          }) : t("等待调度")}>
            <CountdownRing {...ringProps} size={40} stroke={4}>
              <span className={cx("ob-topbar__ringicon", syncing && "ob-spin")}>
                <Icon name={documentsOnly ? "file" : paused ? "pause" : syncing ? "refresh" : "clock"} size={14} />
              </span>
            </CountdownRing>
            <div className="ob-topbar__countcopy">
              <span>{documentsOnly ? t("只读文档仓库") : paused ? t("自动刷新已暂停") : syncing ? t("正在同步") : t("下次自动同步")}</span>
              <strong>{documentsOnly ? (syncing ? t("正在刷新文档") : t("按需阅读文档")) : paused ? t("手动同步可用") : syncing ? t("校验远端修订中") : hasSchedule ? formatCountdown(remaining) : t("等待调度")}</strong>
            </div>
          </div>

          <button type="button" className={cx("ob-btn ob-btn--sm ob-btn--mint", "ob-topbar__syncbtn")} onClick={refresh} disabled={refreshing || Boolean(status.syncing)} title={documentsOnly ? t("刷新当前文档仓库的缓存") : t("同步团队规范和已启用的文档仓库")} aria-label={syncing ? t("正在同步") : t("立即同步")}>
            <Icon name="refresh" size={15} className={syncing ? "ob-spin" : ""} />
            <span>{syncing ? t("同步中") : t("立即同步")}</span>
          </button>

          {!documentsOnly && <button type="button" className="ob-topbar__search" onClick={() => setPaletteOpen(true)} aria-label={t("搜索规范与操作")} data-ob-focus-fallback="search">
            <Icon name="search" size={15} />
            <span>{t("搜索规范")}</span>
            <Kbd>Ctrl K</Kbd>
          </button>}
        </div>
      </header>

      {staleError && <div className="ob-offlinebar" role="status" inert={backgroundInert || undefined}>
          <Icon name="alert" size={13} />{t("与宿主的连接暂时中断，正在重试并保留当前视图…")}{staleError}
        </div>}

      <div className="ob-shell" inert={dialogOpen || anyModalOpen && !mobileNavOpen || undefined}>
        {sidebarOpen && <div className="ob-scrim" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

        <aside ref={sidebarRef} id="ob-sidebar" className={cx("ob-sidebar", sidebarOpen && "is-open")} aria-label={t("同频导航")} role={compactNav ? "dialog" : undefined} aria-modal={mobileNavOpen ? "true" : undefined} aria-hidden={compactNav && !sidebarOpen ? "true" : undefined} inert={compactNav && !sidebarOpen || undefined} tabIndex={-1}>
          <div className="ob-sidebar__scroll">
            <div className="ob-sidebar__mobilehead">
              <div className="ob-topbar__name">{getLanguage() !== "en" ? t("同频 ") : ""}<span>Onboard Sync</span></div>
              <button ref={sidebarCloseRef} type="button" className="ob-iconbtn" onClick={() => setSidebarOpen(false)} aria-label={t("关闭导航")}><Icon name="close" size={17} /></button>
            </div>

            <nav className="ob-nav" aria-label={t("工作台")}>
              {dailyGroup && <div className="ob-nav__group" role="group" aria-labelledby="ob-nav-group-daily">
                  <div className="ob-nav__label" id="ob-nav-group-daily"><span>{dailyGroup.label}</span><i>{dailyGroup.latin}</i></div>
                  {dailyGroup.items.map(renderNavItem)}
                </div>}
              {advancedGroup && <div className="ob-nav__group" role="group">
                  <button type="button" className="ob-nav__label ob-nav__toggle" aria-expanded={advancedOpen} aria-controls="ob-nav-advanced" onClick={() => setAdvancedOpen(open => !open)}>
                    <span>{advancedGroup.label}</span><i>{advancedOpen ? t("收起") : t("展开")}</i>
                    <Icon name="chevronDown" size={13} className="ob-nav__chevron" />
                  </button>
                  {advancedOpen && <div className="ob-nav__items" id="ob-nav-advanced">{advancedGroup.items.map(renderNavItem)}</div>}
                </div>}
            </nav>

            <div className="ob-nav ob-nav--foot">
              {settingsItem && renderNavItem(settingsItem)}
            </div>
          </div>

          <div className="ob-sidefoot">
            <a className="ob-sidefoot__repo" href={repository.url || "#"} target="_blank" rel="noreferrer noopener" title={t("打开 GitHub 仓库")}>
              <span className="ob-sidefoot__repoicon"><Icon name="github" size={14} /></span>
              <span className="ob-sidefoot__repocopy">
                <strong>{repository.owner || "—"}/{repository.repo || "—"}</strong>
                <small><Icon name={repository.kind === "documents" ? "file" : "lock"} size={10} />{repository.kind === "documents" ? t("文档仓库 · ") : t("私有 · ")}{refLabel(repository)}</small>
              </span>
              <Icon name="external" size={12} />
            </a>
            <div className="ob-sidefoot__meta">
              <span>v{data.version || "1.0.0"} · Onboard Sync</span>
              <span>{formatDateTimeSafe(documentsOnly ? documentsCheckedAt : status.lastSuccessAt, now)}</span>
            </div>
          </div>
        </aside>

        <main className="ob-main" id="ob-main" inert={backgroundInert || undefined}>
          <div className="ob-main__bar">
            <div className="ob-main__crumb">
              <span className="ob-main__crumbroot"><Icon name="orbit" size={13} />{t("同频")}</span>
              <Icon name="chevronRight" size={12} />
              <strong>{currentNav.label}</strong>
              <span className="ob-main__crumbhint">{crumbHint}</span>
            </div>
            <div className="ob-main__barmeta">
              {staleError && <span className="ob-main__stale"><Icon name="alert" size={12} />{t("连接重试中")}</span>}
              {!documentsOnly && recipeSummary.applied && <button type="button" className="ob-main__recipepill" onClick={() => navigate("recipes")} title={t("场景配方「{{v0}}」正在接管自动注入；点击查看", {
              v0: recipeSummary.activeName || t("场景配方")
            })} data-ob-recipe-pill>
                  <Icon name="layers" size={12} /><span>{t("配方")}</span><strong>{recipeSummary.activeName || t("场景配方")}</strong>
                </button>}
            </div>
          </div>
          <div className="ob-main__scroll" ref={mainScrollRef}>
            <div className="ob-main__inner" key={workspaceId}>{viewNode}</div>
          </div>
        </main>
      </div>

      {selectedStandard && <DetailDrawer standard={selectedStandard} now={now} onClose={closeDrawer} setStandard={setStandard} pushToast={pushToast} hidden={paletteOpen} />}
      {paletteOpen && !documentsOnly && <CommandPalette data={data} onClose={closePalette} onNavigate={navigate} onOpenStandard={openStandard} onRefresh={refresh} onTogglePaused={togglePaused} />}
      {repoBrowserOpen && <RepoBrowser sessionId={sessionId} call={call} onClose={closeRepoBrowser} onCompleted={handleRepoBrowserCompleted} returnFocusRef={repoSwitcherTriggerRef} theme={theme} language={language} />}
      {/* A modal owns the whole foreground: never let a toast sit on top of its
          actions (especially the bottom-sheet PR dialog at 390px). Toasts stay
          queued in state and reappear if they are still alive once it closes. */}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} hidden={anyModalOpen || repoBrowserOpen} />
    </div>;
}
function formatDateTimeSafe(iso, now) {
  if (!iso) return t("尚未同步");
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return t("尚未同步");
  return formatRelative(iso, now);
}
