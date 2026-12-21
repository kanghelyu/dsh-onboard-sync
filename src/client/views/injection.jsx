import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import {
  CopyButton,
  EmptyState,
  PRIORITIES,
  PromptMeter,
  Toggle,
  cx,
  formatChars,
  formatClockTime,
  formatRelative,
  pct,
  shortSha
} from "../ui.jsx";

const BUDGET_LIMITS = {
  maxChars: { min: 160, max: 8000, step: 20, fallback: 1600 },
  contextualMaxChars: { min: 80, max: 6000, step: 20, fallback: 800 }
};

const RESIDENT_PRESETS = [
  { label: "极简", value: 800 },
  { label: "推荐", value: 1600 },
  { label: "宽裕", value: 3000 }
];
const CONTEXTUAL_PRESETS = [
  { label: "精简", value: 400 },
  { label: "推荐", value: 800 },
  { label: "宽裕", value: 1600 }
];

function clampValue(value, limits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return limits.fallback;
  return Math.max(limits.min, Math.min(limits.max, Math.round(n / limits.step) * limits.step));
}

function basename(path) {
  const parts = String(path || "").split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || String(path || "");
}

export function PromptText({ text, emptyTitle, emptyHint, tone = "mint", disabled = false }) {
  if (!text) {
    return (
      <div className={cx("ob-prompt__empty", disabled && "is-disabled")}>
        <span className="ob-prompt__empty-icon"><Icon name={disabled ? "pause" : "layers"} size={20} /></span>
        <strong>{emptyTitle || "这一层暂时没有内容"}</strong>
        {emptyHint && <p>{emptyHint}</p>}
      </div>
    );
  }
  const lines = String(text).split("\n");
  return (
    <pre className={cx("ob-prompt__code", `is-${tone}`)} tabIndex={0} aria-label="提示词预览">
      {lines.map((line, index) => {
        if (line.startsWith("## ")) {
          return <span key={index} className="ob-prompt__line ob-prompt__line--h">{line}</span>;
        }
        if (line.startsWith("### ")) {
          return <span key={index} className="ob-prompt__line ob-prompt__line--h3">{line}</span>;
        }
        const rule = line.match(/^- \[(core|recommended|optional)\]\s*(.*)$/);
        if (rule) {
          const priority = PRIORITIES[rule[1]] || PRIORITIES.optional;
          return (
            <span key={index} className="ob-prompt__line ob-prompt__line--rule">
              <span className="ob-prompt__bullet">▸</span>
              <span className={cx("ob-prompt__prio", `is-${priority.tone}`)}>[{rule[1]}]</span>{" "}
              <span className="ob-prompt__ruletext">{rule[2]}</span>
            </span>
          );
        }
        if (/^\s+-\s/.test(line)) {
          return <span key={index} className="ob-prompt__line ob-prompt__line--sub">{line}</span>;
        }
        if (line.startsWith("Details:") || line.startsWith("Team standards:")) {
          return <span key={index} className="ob-prompt__line ob-prompt__line--meta">{line}</span>;
        }
        return <span key={index} className="ob-prompt__line">{line || "\u00a0"}</span>;
      })}
    </pre>
  );
}

export function InjectionView({ data, now, saveSettings, preview, pushToast, navigate }) {
  const { settings, injection, status, counts, standards, repository } = data;
  const injectionSettings = settings.injection;
  const defaults = { maxChars: 1600, contextualMaxChars: 800 };
  const recipeTakeover = data.recipe?.applied ? data.recipe : null;
  const viewCounts = recipeTakeover?.effectiveCounts || counts;
  const slidersLocked = Boolean(recipeTakeover);

  const [draft, setDraft] = useState({
    maxChars: injectionSettings.maxChars,
    contextualMaxChars: injectionSettings.contextualMaxChars
  });
  const [dirty, setDirty] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [enabledBusy, setEnabledBusy] = useState(false);
  const [budgetError, setBudgetError] = useState(null);
  const [cwdInput, setCwdInput] = useState(() => injection.activeSessions?.[0]?.cwd || "");
  const [previewNonce, setPreviewNonce] = useState(0);
  const [previewState, setPreviewState] = useState({ loading: true, data: null, error: null });
  const draftRef = useRef(draft);
  const dirtyRef = useRef(dirty);
  const savingRef = useRef(false);
  const saveTimerRef = useRef(null);
  const previewSeq = useRef(0);
  const previewTimerRef = useRef(null);
  const mountedRef = useRef(true);

  draftRef.current = draft;
  dirtyRef.current = dirty;

  const activeSessions = injection.activeSessions || [];
  const effectiveBudget = {
    maxChars: dirty ? draft.maxChars : injectionSettings.maxChars,
    contextualMaxChars: dirty ? draft.contextualMaxChars : injectionSettings.contextualMaxChars
  };
  // The automatic prompt is rendered through the active recipe overlay. Its
  // budgets are what actually govern this preview; editing the global sliders
  // while a recipe is active would otherwise appear to do nothing.
  const residentMax = recipeTakeover ? recipeTakeover.maxChars : effectiveBudget.maxChars;
  const contextualMax = recipeTakeover ? recipeTakeover.contextualMaxChars : effectiveBudget.contextualMaxChars;
  const sliderResident = recipeTakeover ? recipeTakeover.maxChars : draft.maxChars;
  const sliderContextual = recipeTakeover ? recipeTakeover.contextualMaxChars : draft.contextualMaxChars;

  // Keep the draft in sync with snapshots when the user is not editing.
  useEffect(() => {
    if (!dirtyRef.current) {
      setDraft({ maxChars: injectionSettings.maxChars, contextualMaxChars: injectionSettings.contextualMaxChars });
    }
  }, [injectionSettings.maxChars, injectionSettings.contextualMaxChars]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(saveTimerRef.current);
      clearTimeout(previewTimerRef.current);
    };
  }, []);

  const applyBudget = useCallback(async (next) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSavingBudget(true);
    setBudgetError(null);
    try {
      const snapshot = await saveSettings(
        { injection: { maxChars: next.maxChars, contextualMaxChars: next.contextualMaxChars } },
        { silent: true }
      );
      if (!mountedRef.current) return;
      const latest = draftRef.current;
      if (latest.maxChars === next.maxChars && latest.contextualMaxChars === next.contextualMaxChars) {
        setDirty(false);
        dirtyRef.current = false;
      }
      if (snapshot) {
        // The next data snapshot comes from the parent; keep local state sane
        // even if the parent batches updates.
      }
    } catch (error) {
      if (mountedRef.current) {
        setBudgetError(error?.message || "预算保存失败，请重试。");
        pushToast({ kind: "error", title: "预算未保存", message: error?.message || "请稍后重试" });
      }
    } finally {
      savingRef.current = false;
      if (mountedRef.current) {
        setSavingBudget(false);
        // If the draft moved while saving, schedule another pass.
        if (dirtyRef.current) {
          const latest = draftRef.current;
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = setTimeout(() => { void applyBudgetRef.current?.(latest); }, 500);
        }
      }
    }
  }, [saveSettings, pushToast]);
  const applyBudgetRef = useRef(applyBudget);
  applyBudgetRef.current = applyBudget;

  function updateBudget(patch) {
    const next = {
      maxChars: patch.maxChars !== undefined ? clampValue(patch.maxChars, BUDGET_LIMITS.maxChars) : draftRef.current.maxChars,
      contextualMaxChars: patch.contextualMaxChars !== undefined ? clampValue(patch.contextualMaxChars, BUDGET_LIMITS.contextualMaxChars) : draftRef.current.contextualMaxChars
    };
    setBudgetError(null);
    setDraft(next);
    draftRef.current = next;
    const changed = next.maxChars !== injectionSettings.maxChars || next.contextualMaxChars !== injectionSettings.contextualMaxChars;
    setDirty(changed);
    dirtyRef.current = changed;
    clearTimeout(saveTimerRef.current);
    if (changed) {
      saveTimerRef.current = setTimeout(() => { void applyBudget(next); }, 550);
    }
  }

  async function toggleEnabled(next) {
    setEnabledBusy(true);
    try {
      await saveSettings({ injection: { enabled: next } });
    } catch (error) {
      pushToast({ kind: "error", title: "注入开关未保存", message: error?.message || "请稍后重试" });
    } finally {
      setEnabledBusy(false);
    }
  }

  // Debounced authoritative preview from the host.
  useEffect(() => {
    let cancelled = false;
    previewSeq.current += 1;
    const seq = previewSeq.current;
    setPreviewState((previous) => ({ ...previous, loading: true, error: null }));
    clearTimeout(previewTimerRef.current);
    previewTimerRef.current = setTimeout(async () => {
      try {
        const result = await preview(cwdInput.trim());
        if (cancelled || seq !== previewSeq.current || !mountedRef.current) return;
        setPreviewState({ loading: false, data: result, error: null });
      } catch (error) {
        if (cancelled || seq !== previewSeq.current || !mountedRef.current) return;
        setPreviewState((previous) => ({ ...previous, loading: false, error: error?.message || "预览生成失败" }));
      }
    }, 220);
    return () => { cancelled = true; clearTimeout(previewTimerRef.current); };
  }, [cwdInput, data.generatedAt, preview, previewNonce]);

  const pv = previewState.data;
  const previewResident = pv?.resident || { text: "", chars: 0, included: [], omitted: [], total: 0, truncated: false };
  const previewContextual = pv?.contextual || { text: "", chars: 0, included: [], omitted: [], total: 0, truncated: false };
  const contextualRules = injection.contextualRules || [];
  const onDemand = useMemo(() => {
    const embedded = new Set([...(previewResident.included || []), ...(previewContextual.included || [])]);
    return standards.filter((s) => s.enabled && !embedded.has(s.id));
  }, [standards, previewResident.included, previewContextual.included]);
  const titleById = useMemo(() => new Map(standards.map((s) => [s.id, s.title])), [standards]);
  const enabledCount = viewCounts.enabled;
  const hasData = Boolean(pv);
  const budgetDirty = dirty;
  const statusText = recipeTakeover ? "预算由当前配方接管" : savingBudget ? "正在应用预算…" : budgetDirty ? "即将自动应用…" : "预算已应用 · 下次组装生效";

  return (
    <div className="ob-page ob-injection">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />INJECTION LAB <span className="ob-eyebrow__slash">/</span> 注入实验室</div>
          <h1 className="ob-pagehead__title">刚刚好，才进入上下文。</h1>
          <p className="ob-pagehead__desc">
            不是把整座仓库塞进提示词，而是让每条标准走它该走的路：关键护栏常驻、场景规则命中才来、其余留在工具层。下面的预览由 Host 按真实规则实时渲染，与 DSH 组装使用同一份实现。
          </p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-pagehead__count"><strong>{formatChars((pv?.chars ?? previewResident.chars + previewContextual.chars))}</strong><span>字本次注入</span></div>
          <div className="ob-pagehead__count-sub">常驻 + 场景 · 不含工具层</div>
        </div>
      </header>

      <div className="ob-inj-grid">
        <aside className="ob-inj-controls">
          <section className="ob-card ob-inj-control">
            <div className="ob-card__head">
              <div>
                <div className="ob-card__kicker">CONTEXT INJECTION</div>
                <h2 className="ob-card__title">注入开关与预算</h2>
              </div>
              <Toggle
                checked={injectionSettings.enabled}
                busy={enabledBusy}
                onChange={toggleEnabled}
                label="启用上下文注入"
                tone="mint"
              />
            </div>
            <div className={cx("ob-inj-switchrow", injectionSettings.enabled ? "is-on" : "is-off")}>
              <span className={cx("ob-status-dot", injectionSettings.enabled ? "is-mint" : "is-amber")} />
              <div>
                <strong>{injectionSettings.enabled ? "上下文注入已开启" : "上下文注入已关闭"}</strong>
                <p>{injectionSettings.enabled ? (injection.bound ? "已绑定 DSH 动态 system prompt section" : "等待 system prompt 就绪，绑定后自动生效") : "规范库与工具仍可用，但不会向会话注入任何提示词"}</p>
              </div>
              {injection.enabled && injection.bound && <span className="ob-minitag ob-minitag--mint">LIVE</span>}
            </div>

            {recipeTakeover && (
              <div className="ob-inline-note ob-inline-note--mint ob-inj-recipe" data-ob-injection-recipe>
                <Icon name="layers" size={13} />
                <span>当前由场景配方「{recipeTakeover.activeName}」接管自动注入：预算与分层按配方执行，下方全局预算暂不生效；未选中的标准仍可被工具检索。</span>
                <button type="button" className="ob-textbtn" onClick={() => navigate?.("recipes")}>去场景配方</button>
              </div>
            )}

            <div className="ob-sliders">
              <div className="ob-slider">
                <div className="ob-slider__head">
                  <label htmlFor="ob-budget-resident">常驻注入预算 <em>ALWAYS</em></label>
                  <output htmlFor="ob-budget-resident">{formatChars(sliderResident)} <small>字</small></output>
                </div>
                <input
                  id="ob-budget-resident"
                  className="ob-range ob-range--mint"
                  type="range"
                  min={BUDGET_LIMITS.maxChars.min}
                  max={BUDGET_LIMITS.maxChars.max}
                  step={BUDGET_LIMITS.maxChars.step}
                  value={sliderResident}
                  disabled={slidersLocked}
                  style={{ "--fill": `${pct(sliderResident - BUDGET_LIMITS.maxChars.min, BUDGET_LIMITS.maxChars.max - BUDGET_LIMITS.maxChars.min)}%` }}
                  onChange={(event) => updateBudget({ maxChars: Number(event.target.value) })}
                  aria-label="常驻注入预算"
                />
                <div className="ob-slider__foot">
                  <span>{BUDGET_LIMITS.maxChars.min}</span>
                  <div className="ob-slider__presets">
                    {RESIDENT_PRESETS.map((preset) => (
                      <button key={preset.value} type="button" disabled={slidersLocked} className={cx("ob-preset", sliderResident === preset.value && "is-active")} onClick={() => updateBudget({ maxChars: preset.value })}>
                        {preset.label} <span>{formatChars(preset.value)}</span>
                      </button>
                    ))}
                  </div>
                  <span>{formatChars(BUDGET_LIMITS.maxChars.max)}</span>
                </div>
              </div>

              <div className="ob-slider">
                <div className="ob-slider__head">
                  <label htmlFor="ob-budget-contextual">场景追加预算 <em>MATCHING</em></label>
                  <output htmlFor="ob-budget-contextual">{formatChars(sliderContextual)} <small>字</small></output>
                </div>
                <input
                  id="ob-budget-contextual"
                  className="ob-range ob-range--cyan"
                  type="range"
                  min={BUDGET_LIMITS.contextualMaxChars.min}
                  max={BUDGET_LIMITS.contextualMaxChars.max}
                  step={BUDGET_LIMITS.contextualMaxChars.step}
                  value={sliderContextual}
                  disabled={slidersLocked}
                  style={{ "--fill": `${pct(sliderContextual - BUDGET_LIMITS.contextualMaxChars.min, BUDGET_LIMITS.contextualMaxChars.max - BUDGET_LIMITS.contextualMaxChars.min)}%` }}
                  onChange={(event) => updateBudget({ contextualMaxChars: Number(event.target.value) })}
                  aria-label="场景追加预算"
                />
                <div className="ob-slider__foot">
                  <span>{BUDGET_LIMITS.contextualMaxChars.min}</span>
                  <div className="ob-slider__presets">
                    {CONTEXTUAL_PRESETS.map((preset) => (
                      <button key={preset.value} type="button" disabled={slidersLocked} className={cx("ob-preset", sliderContextual === preset.value && "is-active")} onClick={() => updateBudget({ contextualMaxChars: preset.value })}>
                        {preset.label} <span>{formatChars(preset.value)}</span>
                      </button>
                    ))}
                  </div>
                  <span>{formatChars(BUDGET_LIMITS.contextualMaxChars.max)}</span>
                </div>
              </div>
            </div>

            {budgetError && (
              <div className="ob-inline-note ob-inline-note--rose" role="alert"><Icon name="alert" size={13} /> {budgetError}</div>
            )}
            <div className="ob-inj-budgetfoot">
              <span className={cx("ob-savestate", savingBudget && "is-saving", budgetDirty && !savingBudget && "is-dirty")}>
                <Icon name={savingBudget ? "refresh" : budgetDirty ? "clock" : "check"} size={13} className={savingBudget ? "ob-spin" : ""} />
                {statusText}
              </span>
              {!slidersLocked && (draft.maxChars !== defaults.maxChars || draft.contextualMaxChars !== defaults.contextualMaxChars) && (
                <button type="button" className="ob-textbtn" onClick={() => updateBudget(defaults)}>
                  <Icon name="reset" size={12} /> 恢复推荐值
                </button>
              )}
            </div>
            <div className="ob-inj-lanes">
              <div className="ob-inj-lanes__row"><span><i className="ob-dot ob-dot--mint" /> 常驻</span><b>{viewCounts.always}</b><small>条 · 自动注入</small></div>
              <div className="ob-inj-lanes__row"><span><i className="ob-dot ob-dot--cyan" /> 场景</span><b>{viewCounts.matching}</b><small>条 · 命中追加</small></div>
              <div className="ob-inj-lanes__row"><span><i className="ob-dot ob-dot--amber" /> 按需</span><b>{viewCounts.manual}</b><small>条 · 工具展开</small></div>
            </div>
          </section>

          <section className="ob-card ob-inj-workspace">
            <div className="ob-card__head">
              <div>
                <div className="ob-card__kicker">WORKSPACE CONTEXT</div>
                <h2 className="ob-card__title">预览工作区</h2>
              </div>
              <span className="ob-card__mini">{contextualRules.length} 条场景规则</span>
            </div>
            <p className="ob-inj-workspace__desc">匹配规则使用 glob 表达式；换一个工作区路径，就能看到场景层如何增减。</p>
            {activeSessions.length > 0 && (
              <div className="ob-ws-active">
                <span className="ob-ws-active__label">活跃会话</span>
                <div className="ob-ws-active__chips">
                  {activeSessions.slice(0, 4).map((session) => (
                    <button
                      key={session.cwd}
                      type="button"
                      className={cx("ob-ws-chip", cwdInput === session.cwd && "is-active")}
                      onClick={() => setCwdInput(session.cwd)}
                      title={session.cwd}
                    >
                      <Icon name="terminal" size={12} />
                      {basename(session.cwd)}
                      <span>{session.matched?.length ?? 0} 命中</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="ob-ws-input">
              <span className="ob-ws-input__icon"><Icon name="terminal" size={15} /></span>
              <input
                type="text"
                value={cwdInput}
                onChange={(event) => setCwdInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    clearTimeout(previewTimerRef.current);
                    setPreviewState((previous) => ({ ...previous, loading: true, error: null }));
                    previewSeq.current += 1;
                    const seq = previewSeq.current;
                    preview(cwdInput.trim())
                      .then((result) => { if (seq === previewSeq.current) setPreviewState({ loading: false, data: result, error: null }); })
                      .catch((error) => { if (seq === previewSeq.current) setPreviewState((previous) => ({ ...previous, loading: false, error: error?.message || "预览生成失败" })); });
                  }
                }}
                placeholder="留空使用 Host 默认工作区；或粘贴绝对路径"
                aria-label="预览工作区路径"
                spellCheck="false"
                autoComplete="off"
              />
              {cwdInput && (
                <button type="button" className="ob-ws-input__clear" onClick={() => setCwdInput("")} aria-label="清空工作区路径">
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
            <div className="ob-inj-workspace__hint">
              <Icon name="info" size={13} />
              <span>输入绝对路径并回车，可立即验证 <code>match.workspaces</code> 的命中情况。留空时 Host 会解析默认工作区。</span>
            </div>
            <div className="ob-ws-result">
              <div className="ob-ws-result__row">
                <span>实际工作区</span>
                <code title={pv?.workspace || ""}>{pv?.workspace || previewState.loading ? (pv?.workspace || "解析中…") : "未提供"}</code>
              </div>
              <div className="ob-ws-result__row">
                <span>命中的场景规则</span>
                <span className={cx("ob-ws-result__hits", (pv?.contextual?.included?.length || 0) > 0 && "is-hit")}>
                  {(pv?.contextual?.included || []).length > 0 ? pv.contextual.included.map((id) => titleById.get(id) || id).join("、") : "无 · 仅注入常驻层"}
                </span>
              </div>
            </div>
          </section>

          <div className="ob-inj-tip">
            <span className="ob-inj-tip__icon"><Icon name="sparkle" size={16} /></span>
            <div>
              <strong>为什么不是一大段提示词？</strong>
              <p>常驻层只放每条规范最精炼的一句规则；完整正文留在仓库与 <code>onboard_get</code> 中。规范更新时，动态 section 替换当前渲染，而不是追加历史段落。</p>
            </div>
          </div>
        </aside>

        <div className="ob-inj-preview">
          <section className="ob-card ob-previewbar">
            <div className="ob-previewbar__left">
              <span className="ob-previewbar__live"><span className={cx("ob-live-dot", previewState.loading && "is-pulsing")} />{previewState.loading ? "渲染中…" : "实时预览"}</span>
              <span className="ob-previewbar__meta">
                {pv ? <>修订 <code>{shortSha(pv.revision, 8)}</code> · {previewState.loading ? "正在更新…" : `生成于 ${formatClockTime(pv.generatedAt, true)}`}</> : "等待首次渲染"}
              </span>
            </div>
            <div className="ob-previewbar__right">
              <CopyButton
                text={pv?.combined || ""}
                label="复制完整提示词"
                onToast={pushToast}
                className="ob-btn ob-btn--outline ob-btn--sm"
              />
            </div>
          </section>

          {previewState.error && (
            <div className="ob-alert ob-alert--rose" role="alert">
              <span className="ob-alert__icon"><Icon name="alert" size={18} /></span>
              <div className="ob-alert__body">
                <strong>预览生成失败</strong>
                <p>{previewState.error}</p>
              </div>
              <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => setPreviewNonce((value) => value + 1)}>重试</button>
            </div>
          )}
          {!injectionSettings.enabled && (
            <div className="ob-alert ob-alert--amber" role="status">
              <span className="ob-alert__icon"><Icon name="pause" size={18} /></span>
              <div className="ob-alert__body">
                <strong>注入已关闭，以下为关闭状态下的真实预览</strong>
                <p>规范仍保存在本地，工具也可用；重新开启开关即可恢复注入。</p>
              </div>
            </div>
          )}

          <section className={cx("ob-card ob-layer ob-layer--mint", !injectionSettings.enabled && "is-off")}>
            <header className="ob-layer__head">
              <div className="ob-layer__titlewrap">
                <span className="ob-layer__no">01</span>
                <div>
                  <div className="ob-layer__kicker"><span className="ob-dot ob-dot--mint" /> RESIDENT LAYER</div>
                  <h2 className="ob-layer__title">常驻注入层</h2>
                  <p className="ob-layer__sub">每次会话组装时自动进入动态 system prompt section，无需任何触发条件。</p>
                </div>
              </div>
              <div className="ob-layer__counter">
                <strong>{formatChars(previewResident.chars)}</strong>
                <span>/ {formatChars(residentMax)} 字</span>
              </div>
            </header>
            <PromptMeter
              label="预算使用"
              tone="mint"
              value={previewResident.chars}
              max={residentMax}
              badge={<span className="ob-meter__badge">{previewResident.included?.length ?? 0} / {previewResident.total ?? viewCounts.always} 条纳入</span>}
              caption={
                previewResident.truncated
                  ? `预算已用满，${previewResident.omitted?.length || 0} 条未能进入常驻层；仍可通过工具检索。`
                  : "全部常驻规则均已纳入，未发生截断。"
              }
            />
            {budgetDirty && (
              <div className="ob-layer__draftnote"><Icon name="clock" size={13} /> 预算草稿为 {formatChars(draft.maxChars)} 字，应用后将重新渲染本预览。</div>
            )}
            <PromptText
              text={previewResident.text}
              disabled={!injectionSettings.enabled}
              tone="mint"
              emptyTitle={!injectionSettings.enabled ? "上下文注入已关闭" : "暂无启用的常驻规范"}
              emptyHint={!injectionSettings.enabled ? "开启注入开关后，此处会显示真实渲染结果。" : "可在规范库中把某条规范设为「常驻」并启用，或在注入面板恢复推荐配置。"}
            />
            {previewResident.omitted?.length > 0 && (
              <div className="ob-layer__omitted">
                <span><Icon name="alert" size={13} /> 因预算省略：</span>
                {previewResident.omitted.map((id) => <span key={id} className="ob-minitag ob-minitag--amber">{titleById.get(id) || id}</span>)}
              </div>
            )}
            <div className="ob-layer__foot">
              <span><Icon name="info" size={13} /> 只包含规则一句话与检索提示；标题、摘要、正文与检查项不会进入常驻层。</span>
              <span className="ob-layer__foot-ids">{(previewResident.included || []).map((id) => <code key={id}>{id}</code>)}</span>
            </div>
          </section>

          <section className={cx("ob-card ob-layer ob-layer--cyan", !injectionSettings.enabled && "is-off")}>
            <header className="ob-layer__head">
              <div className="ob-layer__titlewrap">
                <span className="ob-layer__no">02</span>
                <div>
                  <div className="ob-layer__kicker"><span className="ob-dot ob-dot--cyan" /> CONTEXTUAL LAYER</div>
                  <h2 className="ob-layer__title">场景追加层</h2>
                  <p className="ob-layer__sub">仅当会话工作区命中规范的 <code>match.workspaces</code> glob 时，随本次会话追加。</p>
                </div>
              </div>
              <div className="ob-layer__counter">
                <strong>{formatChars(previewContextual.chars)}</strong>
                <span>/ {formatChars(contextualMax)} 字</span>
              </div>
            </header>
            <PromptMeter
              label="预算使用"
              tone="cyan"
              value={previewContextual.chars}
              max={contextualMax}
              badge={<span className="ob-meter__badge">{previewContextual.included?.length ?? 0} / {previewContextual.total ?? viewCounts.matching} 条命中</span>}
              caption={
              (previewContextual.total ?? viewCounts.matching) === 0
                  ? "没有处于「场景」层的启用规范。"
                  : previewContextual.truncated
                    ? `预算已用满，${previewContextual.omitted?.length || 0} 条未追加。`
                    : "命中规则全部纳入；未命中时本层不产生任何字符。"
              }
            />
            {budgetDirty && (
              <div className="ob-layer__draftnote"><Icon name="clock" size={13} /> 预算草稿为 {formatChars(draft.contextualMaxChars)} 字，应用后将重新计算命中。</div>
            )}
            {contextualRules.length > 0 && (
              <div className="ob-layer__matchlist">
                {contextualRules.map((rule) => (
                  <div key={rule.id} className={cx("ob-matchrow", (previewContextual.included || []).includes(rule.id) && "is-hit")}>
                    <span className="ob-matchrow__state"><Icon name={(previewContextual.included || []).includes(rule.id) ? "check" : "minus"} size={12} /></span>
                    <div>
                      <strong>{rule.title}</strong>
                      <span className="ob-matchrow__glob">{(rule.workspaces || []).map((pattern) => <code key={pattern}>{pattern}</code>)}</span>
                    </div>
                    <span className="ob-matchrow__result">{(previewContextual.included || []).includes(rule.id) ? "已命中" : "未命中"}</span>
                  </div>
                ))}
              </div>
            )}
            <PromptText
              text={previewContextual.text}
              disabled={!injectionSettings.enabled}
              tone="cyan"
              emptyTitle={
                !injectionSettings.enabled
                  ? "上下文注入已关闭"
                  : contextualRules.length === 0
                    ? "没有场景层的启用规范"
                    : hasData
                      ? "当前工作区未命中任何场景规则"
                      : "正在解析工作区…"
              }
              emptyHint={
                contextualRules.length === 0
                  ? "在规范库把规范的生效方式设为「场景」后，这里会显示 glob 命中逻辑。"
                  : "未命中的场景规范不会占用上下文；可修改上方工作区路径验证 glob，或在规范库把规则设为「常驻」。"
              }
            />
            {previewContextual.omitted?.length > 0 && (
              <div className="ob-layer__omitted">
                <span><Icon name="alert" size={13} /> 因预算省略：</span>
                {previewContextual.omitted.map((id) => <span key={id} className="ob-minitag ob-minitag--amber">{titleById.get(id) || id}</span>)}
              </div>
            )}
            <div className="ob-layer__foot">
              <span><Icon name="info" size={13} /> 场景层只在该工作区的会话中出现；同一个仓库交给不同项目时互不干扰。</span>
            </div>
          </section>

          <section className={cx("ob-card ob-layer ob-layer--amber")}>
            <header className="ob-layer__head">
              <div className="ob-layer__titlewrap">
                <span className="ob-layer__no">03</span>
                <div>
                  <div className="ob-layer__kicker"><span className="ob-dot ob-dot--amber" /> ON-DEMAND LAYER</div>
                  <h2 className="ob-layer__title">工具按需层</h2>
                  <p className="ob-layer__sub">完整正文永远不挤占系统提示词。任何启用的规范都能通过 DSH 原生工具检索与展开。</p>
                </div>
              </div>
              <div className="ob-layer__counter">
                <strong>{onDemand.length}</strong>
                <span>条未进入上下文</span>
              </div>
            </header>
            <div className="ob-toolbelt">
              <div className="ob-toolbelt__tool">
                <span className="ob-toolbelt__icon"><Icon name="list" size={15} /></span>
                <div><code>onboard_list</code><span>列出规范 / 过滤生效方式</span></div>
              </div>
              <div className="ob-toolbelt__tool">
                <span className="ob-toolbelt__icon"><Icon name="search" size={15} /></span>
                <div><code>onboard_search</code><span>全文搜索规范与正文</span></div>
              </div>
              <div className="ob-toolbelt__tool">
                <span className="ob-toolbelt__icon"><Icon name="file" size={15} /></span>
                <div><code>onboard_get</code><span>按 id 读取完整 Markdown 正文</span></div>
              </div>
              <div className="ob-toolbelt__tool">
                <span className="ob-toolbelt__icon"><Icon name="refresh" size={15} /></span>
                <div><code>onboard_sync</code><span>立即拉取最新仓库修订</span></div>
              </div>
            </div>
            {onDemand.length === 0 ? (
              <EmptyState icon="check" title={enabledCount === 0 ? "没有启用的规范" : "所有启用的规范都已进入上下文"} description="未进入上下文的按需规范会列在这里，供 Agent 通过工具展开完整正文。" />
            ) : (
              <div className="ob-demandlist">
                {onDemand.map((standard) => {
                  const priority = PRIORITIES[standard.priority] || PRIORITIES.optional;
                  return (
                    <div key={standard.id} className="ob-demandrow">
                      <span className={cx("ob-demandrow__dot", `is-${priority.tone}`)} />
                      <div className="ob-demandrow__main">
                        <strong>{standard.title}</strong>
                        <span>{standard.summary}</span>
                      </div>
                      <div className="ob-demandrow__meta">
                        <span className="ob-minitag">{standard.effectiveActivation === "manual" ? "按需" : "由工具兜底"}</span>
                        <code>onboard_get({standard.id})</code>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="ob-layer__foot">
              <span><Icon name="info" size={13} /> 工具返回的内容只进入当前工具结果，不等同于常驻系统提示词；Agent 会在需要时主动取回完整正文。</span>
              <span className="ob-layer__foot-ids"><code>enabled: {enabledCount}</code><code>embedded: {(previewResident.included?.length || 0) + (previewContextual.included?.length || 0)}</code></span>
            </div>
          </section>

          <div className="ob-inj-footnote">
            <Icon name="shield" size={14} />
            <span>预览与注入共用 Host 的同一套渲染函数；本页不会额外写入或缓存提示词，每次渲染都是实时的。上次同步校验 {formatRelative(status.lastCheckedAt, now)}。</span>
          </div>
        </div>
      </div>
    </div>
  );
}
