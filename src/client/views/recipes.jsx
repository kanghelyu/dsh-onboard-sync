import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { useModalFocus } from "../modal.js";
import { CopyButton, EmptyState, Skeleton, cx, formatChars, formatRelative } from "../ui.jsx";
import { rangeFillStyle } from "../range-fill.js";
import { countUnit, getLanguage, t } from "../i18n.js";
const TONE_FALLBACK = ["violet", "teal", "amber", "rose", "sky"];
const TONE_LABEL = () => ({
  violet: t("星云紫"),
  teal: t("薄荷青"),
  amber: t("琥珀"),
  rose: t("玫瑰"),
  sky: t("天际蓝")
});
const LAYER_FALLBACK = () => ({
  inherit: t("继承标准"),
  always: t("常驻层"),
  matching: t("匹配层")
});
const LANE_LABEL = () => ({
  always: t("常驻"),
  matching: t("匹配"),
  manual: t("按需")
});
const TONE_ICON = {
  violet: "sparkle",
  teal: "layers",
  amber: "bolt",
  rose: "target",
  sky: "globe"
};
const PRESET_EN = {
  newbie: {
    name: "New hire onboarding",
    description: "All standards + default layers: see the full picture first, then fetch details with tools when needed."
  },
  release: {
    name: "Release check",
    description: "Validation, rollback, versioning, dependencies, and delivery notes become always-on; check this set before shipping."
  },
  review: {
    name: "Code review",
    description: "Review, validation, security, and delivery standards become always-on so you can focus on quality when reviewing changes."
  }
};
function localizePreset(preset) {
  if (!preset || getLanguage() !== "en") return preset;
  const english = PRESET_EN[preset.key];
  return english ? {
    ...preset,
    name: english.name,
    description: english.description
  } : preset;
}
function errorText(error, fallback = t("操作未完成，请稍后重试。")) {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  return error.message || fallback;
}
function fmt(value) {
  return (Number(value) || 0).toLocaleString("en-US");
}
function clampNumber(value, limit) {
  const n = Number(value);
  if (!Number.isFinite(n)) return limit.fallback ?? limit.min;
  return Math.min(limit.max, Math.max(limit.min, Math.round(n / (limit.step || 1)) * (limit.step || 1)));
}
function draftFromRecipe(recipe, standards, limits) {
  const fallback = limits?.maxChars || {
    fallback: 1600
  };
  const contextual = limits?.contextualMaxChars || {
    fallback: 800
  };
  if (!recipe) {
    const enabled = (standards || []).filter(s => s.enabled !== false).slice(0, 6).map(s => s.id);
    return {
      name: "",
      description: "",
      tone: "violet",
      standardIds: enabled,
      layers: {},
      maxChars: clampNumber(fallback.fallback ?? 1600, fallback),
      contextualMaxChars: clampNumber(contextual.fallback ?? 800, contextual)
    };
  }
  return {
    id: recipe.id,
    name: recipe.name || "",
    description: recipe.description || "",
    tone: TONE_FALLBACK.includes(recipe.tone) ? recipe.tone : "violet",
    standardIds: Array.isArray(recipe.standardIds) ? [...recipe.standardIds] : [],
    layers: {
      ...(recipe.layers || {})
    },
    maxChars: recipe.maxChars ?? fallback.fallback ?? 1600,
    contextualMaxChars: recipe.contextualMaxChars ?? contextual.fallback ?? 800
  };
}
function layerCounts(recipe, standards) {
  const byId = new Map((standards || []).map(standard => [standard.id, standard]));
  const counts = {
    always: 0,
    matching: 0,
    manual: 0,
    total: 0
  };
  for (const id of recipe?.standardIds || []) {
    const standard = byId.get(id);
    // A rule without a valid English prompt never enters the automatic
    // prompt, so it must not be drawn as an active lane or counted as 生效.
    if (!standard || !String(standard.prompt || "").trim()) continue;
    const explicit = recipe?.layers?.[id];
    const lane = explicit === "always" || explicit === "matching" ? explicit : standard.effectiveActivation || "always";
    if (lane === "matching") counts.matching += 1;else if (lane === "manual") counts.manual += 1;else counts.always += 1;
    counts.total += 1;
  }
  return counts;
}
function uniqueName(base, recipes, maxChars) {
  const clean = String(base || t("未命名配方")).slice(0, maxChars || 40);
  const names = new Set((recipes || []).map(recipe => recipe.name));
  let name = clean;
  let index = 2;
  while (names.has(name)) {
    const suffix = ` · ${index}`;
    name = `${clean.slice(0, Math.max(1, (maxChars || 40) - suffix.length))}${suffix}`;
    index += 1;
  }
  return name;
}
function RecipeDial({
  counts,
  center,
  label,
  sub
}) {
  const total = counts.total || 0;
  const size = 222;
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const segments = [{
    key: "always",
    value: counts.always || 0,
    color: "var(--ob-mint)"
  }, {
    key: "matching",
    value: counts.matching || 0,
    color: "var(--ob-cyan)"
  }, {
    key: "manual",
    value: counts.manual || 0,
    color: "var(--ob-violet)"
  }];
  let offset = 0;
  return <div className="ob-rec-dial" role="img" aria-label={t("{{v0}} 条标准生效：常驻 {{v1}}，匹配 {{v2}}，按需 {{v3}}", {
    v0: center,
    v1: counts.always || 0,
    v2: counts.matching || 0,
    v3: counts.manual || 0
  })}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={stroke} />
        {segments.map(segment => {
        if (!segment.value || !total) return null;
        const length = segment.value / total * circumference;
        const node = <circle key={segment.key} cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={segment.color} strokeWidth={stroke} strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference - Math.max(0, length - 1.5)}`} strokeDashoffset={-offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />;
        offset += length;
        return node;
      })}
      </svg>
      <div className="ob-rec-dial__center" aria-hidden="true">
        <strong>{center}<small>{countUnit(center, " 条", " standard", " standards")}</small></strong>
        <span>{label}</span>
        <em>{sub}</em>
      </div>
    </div>;
}
function RecipeEditor({
  mode,
  initial,
  standards,
  limits,
  tones,
  layerLabels,
  cwdDefault,
  isActive,
  call,
  mutate,
  portalRootRef,
  onClose,
  onSaved
}) {
  const [draft, setDraft] = useState(() => draftFromRecipe(initial, standards, limits));
  const [query, setQuery] = useState("");
  const [cwd, setCwd] = useState(cwdDefault || "");
  const [previewState, setPreviewState] = useState({
    loading: true,
    data: null,
    error: null
  });
  const [editorError, setEditorError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(null);
  const modalRef = useRef(null);
  const nameRef = useRef(null);
  const previewSeq = useRef(0);
  const refs = useRef({
    onClose
  });
  refs.current.onClose = onClose;
  const residentLimit = limits?.maxChars || {
    min: 160,
    max: 8000,
    step: 20,
    fallback: 1600
  };
  const contextualLimit = limits?.contextualMaxChars || {
    min: 80,
    max: 6000,
    step: 20,
    fallback: 800
  };
  const maxName = limits?.maxNameChars || 40;
  const maxDescription = limits?.maxDescriptionChars || 160;
  const maxStandards = limits?.maxStandards || 32;
  const palette = Array.isArray(tones) && tones.length ? tones : TONE_FALLBACK;
  const labels = layerLabels || LAYER_FALLBACK();
  const residentValue = clampNumber(draft.maxChars, residentLimit);
  const contextualValue = clampNumber(draft.contextualMaxChars, contextualLimit);
  const close = useCallback(() => {
    if (saving) return;
    refs.current.onClose?.();
  }, [saving]);
  useModalFocus({
    containerRef: modalRef,
    initialFocusRef: nameRef,
    onClose: close,
    active: true,
    id: "ob-rec-editor"
  });
  useEffect(() => {
    const sequence = ++previewSeq.current;
    setPreviewState(previous => ({
      ...previous,
      loading: true,
      error: null
    }));
    const timer = setTimeout(async () => {
      try {
        const result = await call("recipePreview", {
          request: {
            draft,
            cwd
          }
        });
        if (sequence === previewSeq.current) setPreviewState({
          loading: false,
          data: result,
          error: null
        });
      } catch (error) {
        if (sequence === previewSeq.current) {
          setPreviewState({
            loading: false,
            data: null,
            error: errorText(error, t("预览生成失败，请稍后重试。"))
          });
        }
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [draft, cwd, call]);

  // Inline save errors describe the draft that failed validation. Once the
  // developer edits any field (name, standards, layers, budgets, tone), the
  // stale error must disappear instead of contradicting a healthy preview.
  useEffect(() => {
    setSaveError("");
  }, [draft]);
  const selectedSet = useMemo(() => new Set(draft.standardIds), [draft.standardIds]);
  const visibleStandards = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return standards;
    return standards.filter(standard => [standard.id, standard.title, standard.rule, standard.category, ...(standard.tags || [])].map(part => String(part || "").toLowerCase()).some(part => part.includes(needle)));
  }, [standards, query]);
  const visibleSelected = visibleStandards.filter(standard => selectedSet.has(standard.id)).length;
  function patch(patchValue) {
    setEditorError("");
    setDraft(previous => ({
      ...previous,
      ...patchValue
    }));
  }
  function toggleStandard(id) {
    setEditorError("");
    setDraft(previous => {
      const exists = previous.standardIds.includes(id);
      if (exists) {
        const nextLayers = {
          ...previous.layers
        };
        delete nextLayers[id];
        return {
          ...previous,
          standardIds: previous.standardIds.filter(value => value !== id),
          layers: nextLayers
        };
      }
      if (previous.standardIds.length >= maxStandards) {
        setEditorError(t("一个配方最多选择 {{v0}} 条标准。", {
          v0: maxStandards
        }));
        return previous;
      }
      return {
        ...previous,
        standardIds: [...previous.standardIds, id]
      };
    });
  }
  function toggleVisible() {
    setEditorError("");
    if (visibleSelected === visibleStandards.length) {
      const remove = new Set(visibleStandards.map(standard => standard.id));
      const nextLayers = Object.fromEntries(Object.entries(draft.layers).filter(([id]) => !remove.has(id)));
      patch({
        standardIds: draft.standardIds.filter(id => !remove.has(id)),
        layers: nextLayers
      });
      return;
    }
    const additions = visibleStandards.filter(standard => !selectedSet.has(standard.id)).map(standard => standard.id);
    if (draft.standardIds.length + additions.length > maxStandards) {
      setEditorError(t("一个配方最多选择 {{v0}} 条标准；请先移除一些，再全选当前筛选。", {
        v0: maxStandards
      }));
      return;
    }
    patch({
      standardIds: [...draft.standardIds, ...additions]
    });
  }
  function setLayer(id, layer) {
    setDraft(previous => {
      const nextLayers = {
        ...previous.layers
      };
      if (layer === "inherit") delete nextLayers[id];else nextLayers[id] = layer;
      return {
        ...previous,
        layers: nextLayers
      };
    });
  }
  async function save(activateAfter) {
    if (saving) return;
    setSaveError("");
    const name = draft.name.trim();
    if (!name) {
      setSaveError(t("请先给配方起一个名字。"));
      nameRef.current?.focus();
      return;
    }
    if (!draft.standardIds.length) {
      setSaveError(t("至少选择一条标准，才能组成有效的上下文配方。"));
      return;
    }
    const payload = {
      ...draft,
      name,
      description: draft.description.trim(),
      standardIds: [...draft.standardIds],
      layers: {
        ...draft.layers
      }
    };
    if (mode === "new") delete payload.id;
    setSaving(activateAfter ? "activate" : "save");
    try {
      await mutate(() => call("recipeSave", {
        request: {
          recipe: payload
        }
      }));
      if (activateAfter) {
        const fresh = await call("recipes");
        const saved = fresh?.state?.recipes?.find(recipe => recipe.name === name);
        if (!saved) throw new Error(t("配方已保存，但没有找到它；请关闭后刷新再手动启用。"));
        await mutate(() => call("recipeActivate", {
          request: {
            id: saved.id
          }
        }));
      }
      onSaved({
        activated: Boolean(activateAfter),
        name
      });
    } catch (error) {
      setSaveError(errorText(error, t("配方保存失败，请稍后重试。")));
      setSaving(null);
    }
  }
  const pv = previewState.data;
  const pvError = previewState.error || (pv && pv.ok === false ? pv.error : "");
  const activeOverrides = Object.values(draft.layers || {}).filter(value => value === "always" || value === "matching").length;
  const portalTarget = portalRootRef?.current || null;
  const draftLayers = layerCounts(draft, standards);
  const modal = <div className="ob-amodal ob-rec-modal" data-ob-layer="recipe-editor">
      <div className="ob-amodal__scrim" aria-hidden="true" onClick={close} />
      <form ref={modalRef} className="ob-amodal__dialog ob-rec-dialog" role="dialog" aria-modal="true" aria-labelledby="ob-rec-editor-title" aria-describedby="ob-rec-editor-desc" tabIndex={-1} data-rec-editor={mode} onSubmit={event => {
      event.preventDefault();
      save(false);
    }}>
        <header className="ob-rec-editor__head">
          <div className="ob-rec-editor__heading">
            <span className="ob-rec-editor__glyph"><Icon name="layers" size={19} /></span>
            <div>
              <div className="ob-card__kicker">{mode === "new" ? t("NEW RECIPE / 新建场景配方") : t("EDIT RECIPE / 编辑场景配方")}</div>
              <h3 id="ob-rec-editor-title">{mode === "new" ? t("为此刻，挑一组标准") : t("编辑「{{v0}}」", {
                v0: initial?.name || t("场景配方")
              })}</h3>
              <p id="ob-rec-editor-desc">{t("配方只存在本机，只接管自动注入；不会修改团队仓库、全局设置或工具可检索的规范范围。")}</p>
            </div>
          </div>
          <button type="button" className="ob-iconbtn" aria-label={t("关闭配方编辑器")} onClick={close} disabled={Boolean(saving)}>
            <Icon name="close" size={16} />
          </button>
        </header>

        {isActive && <div className="ob-rec-editor__live">
            <Icon name="bolt" size={13} />{t(" 这是当前生效的配方：保存后会在下一次真实组装时立即生效。")}</div>}

        <div className="ob-rec-editor__body">
          <div className="ob-rec-editor__form">
            <section className="ob-rec-editor__section">
              <div className="ob-rec-editor__labelrow">
                <label htmlFor="ob-rec-name">{t("配方名称")}</label>
                <span>{draft.name.length}/{maxName}</span>
              </div>
              <input ref={nameRef} id="ob-rec-name" className="ob-rec-input" type="text" value={draft.name} maxLength={maxName} placeholder={t("例如：周五发版检查")} autoComplete="off" onChange={event => patch({
              name: event.target.value
            })} />
              <div className="ob-rec-editor__labelrow">
                <label htmlFor="ob-rec-desc">{t("一句话说明")}</label>
                <span>{draft.description.length}/{maxDescription}</span>
              </div>
              <textarea id="ob-rec-desc" className="ob-rec-input ob-rec-textarea" rows={2} value={draft.description} maxLength={maxDescription} placeholder={t("告诉未来的自己：什么时候该用它？")} onChange={event => patch({
              description: event.target.value
            })} />

              <div className="ob-rec-editor__labelrow">
                <span id="ob-rec-tone-label">{t("强调色")}</span>
                <span>{TONE_LABEL()[draft.tone] || draft.tone}</span>
              </div>
              <div className="ob-rec-tones" role="radiogroup" aria-labelledby="ob-rec-tone-label">
                {palette.map(tone => <button key={tone} type="button" role="radio" aria-checked={draft.tone === tone} aria-label={TONE_LABEL()[tone] || tone} title={TONE_LABEL()[tone] || tone} className={cx("ob-rec-tonebtn", `is-${tone}`, draft.tone === tone && "is-active")} onClick={() => patch({
                tone
              })} data-rec-tone={tone}>
                    <i aria-hidden="true" /><span>{TONE_LABEL()[tone] || tone}</span>
                  </button>)}
              </div>
            </section>

            <section className="ob-rec-editor__section">
              <div className="ob-rec-editor__sectionhead">
                <div>
                  <h4>{t("注入预算")}</h4>
                  <p>{t("常驻预算给每次会话，场景预算留给命中工作区的规范；两者合计是真实注入上限。")}</p>
                </div>
              </div>
              <div className="ob-rec-budgetrow">
                <div className="ob-rec-budgetrow__label">
                  <label htmlFor="ob-rec-budget-resident">{t("常驻预算")}</label>
                  <span>{t("每次会话都生效")}</span>
                </div>
                <input id="ob-rec-budget-resident" className="ob-range ob-range--mint" type="range" min={residentLimit.min} max={residentLimit.max} step={residentLimit.step || 20} value={residentValue} style={rangeFillStyle(residentValue, residentLimit.min, residentLimit.max)} onChange={event => patch({
                maxChars: clampNumber(event.target.value, residentLimit)
              })} aria-label={t("常驻注入预算")} />
                <input className="ob-rec-num" type="number" min={residentLimit.min} max={residentLimit.max} step={residentLimit.step || 20} value={draft.maxChars} aria-label={t("常驻预算字数")} onChange={event => patch({
                maxChars: clampNumber(event.target.value, residentLimit)
              })} />
                <em>{t("字")}</em>
              </div>
              <div className="ob-rec-budgetrow">
                <div className="ob-rec-budgetrow__label">
                  <label htmlFor="ob-rec-budget-context">{t("场景预算")}</label>
                  <span>{t("命中工作区时追加")}</span>
                </div>
                <input id="ob-rec-budget-context" className="ob-range ob-range--cyan" type="range" min={contextualLimit.min} max={contextualLimit.max} step={contextualLimit.step || 20} value={contextualValue} style={rangeFillStyle(contextualValue, contextualLimit.min, contextualLimit.max)} onChange={event => patch({
                contextualMaxChars: clampNumber(event.target.value, contextualLimit)
              })} aria-label={t("场景注入预算")} />
                <input className="ob-rec-num" type="number" min={contextualLimit.min} max={contextualLimit.max} step={contextualLimit.step || 20} value={draft.contextualMaxChars} aria-label={t("场景预算字数")} onChange={event => patch({
                contextualMaxChars: clampNumber(event.target.value, contextualLimit)
              })} />
                <em>{t("字")}</em>
              </div>
              <div className="ob-rec-layerpreview">
                <span><i className="is-mint" />{t("常驻 ")}{draftLayers.always}</span>
                <span><i className="is-cyan" />{t("匹配 ")}{draftLayers.matching}</span>
                <span><i className="is-violet" />{t("按需 ")}{draftLayers.manual}</span>
                {activeOverrides > 0 && <em>{t("已改写 ")}{activeOverrides}{t(" 条标准的默认分层")}</em>}
              </div>
            </section>

            <section className="ob-rec-editor__section">
              <div className="ob-rec-editor__sectionhead">
                <div>
                  <h4>{t("选择标准 ")}<small>{draft.standardIds.length} / {maxStandards}</small></h4>
                  <p>{t("未选中的标准会暂时退出自动注入，但仍可被 Agent 用 onboard_list / get / search 检索到。")}</p>
                </div>
                <div className="ob-rec-editor__pickall">
                  <button type="button" className="ob-textbtn" onClick={toggleVisible}>
                    {visibleStandards.length > 0 && visibleSelected === visibleStandards.length ? t("取消当前") : t("全选当前")}
                  </button>
                  <button type="button" className="ob-textbtn" onClick={() => {
                  setEditorError("");
                  patch({
                    standardIds: [],
                    layers: {}
                  });
                }} disabled={!draft.standardIds.length}>{t("清空")}</button>
                </div>
              </div>
              <div className="ob-rec-pickbar">
                <span className="ob-rec-search"><Icon name="search" size={13} /><input type="search" value={query} placeholder={t("按名称、ID 或标签筛选标准…")} aria-label={t("筛选标准")} onChange={event => setQuery(event.target.value)} /></span>
                <span className="ob-rec-pickallcount">{visibleStandards.length}{t(" 条可见 · 已选 ")}{draft.standardIds.length}</span>
              </div>
              {visibleStandards.length ? <ul className="ob-rec-standards">
                  {visibleStandards.map(standard => {
                const checked = selectedSet.has(standard.id);
                const layer = draft.layers[standard.id] || "inherit";
                return <li key={standard.id} className={cx("ob-rec-std", checked && "is-picked", !standard.enabled && "is-disabled")} data-rec-standard={standard.id}>
                        <label className="ob-rec-std__check">
                          <input type="checkbox" checked={checked} onChange={() => toggleStandard(standard.id)} aria-label={t("选择 {{v0}}", {
                      v0: standard.title
                    })} />
                          <span className="ob-rec-std__box" aria-hidden="true"><Icon name="check" size={11} /></span>
                          <span className="ob-rec-std__copy">
                            <strong>{standard.title}</strong>
                            <code>{standard.id}</code>
                          </span>
                        </label>
                        <span className="ob-rec-std__default" title={t("未改写时继承的默认层")}>{t("默认 ")}{LANE_LABEL()[standard.effectiveActivation] || t("常驻")}{!standard.enabled ? t(" · 已停用") : ""}</span>
                        <select className="ob-rec-select" value={layer} disabled={!checked} aria-label={t("{{v0}} 的注入层", {
                    v0: standard.title
                  })} onChange={event => setLayer(standard.id, event.target.value)}>
                          <option value="inherit">{labels.inherit || t("继承标准")}</option>
                          <option value="always">{labels.always || t("常驻层")}</option>
                          <option value="matching">{labels.matching || t("匹配层")}</option>
                        </select>
                      </li>;
              })}
                </ul> : <p className="ob-rec-editor__empty">{t("没有匹配“")}{query}{t("”的标准，换个关键词试试。")}</p>}
              {editorError && <p className="ob-rec-editor__error" role="alert"><Icon name="alert" size={13} />{editorError}</p>}
            </section>
          </div>

          <aside className="ob-rec-editor__preview" aria-label={t("真实注入预览")}>
            <div className="ob-rec-editor__previewhead">
              <div>
                <span className="ob-eyebrow ob-eyebrow--light"><i className="ob-live-dot is-mint" />{t("实时预览")}</span>
                <h4>{t("真实注入预览")}</h4>
                <p>{t("调用与真实组装相同的渲染器，只展示不写入、不计入团队洞察。")}</p>
              </div>
              {pv && pv.ok !== false && <span className={cx("ob-rec-pvpill", pv.truncated && "is-warn")}>{pv.truncated ? t("被预算截断") : t("完整装入")}</span>}
            </div>
            <div className="ob-rec-preview__cwd">
              <label htmlFor="ob-rec-preview-cwd">{t("预览工作区")}</label>
              <input id="ob-rec-preview-cwd" type="text" value={cwd} placeholder={t("留空 = 不匹配任何工作区")} onChange={event => setCwd(event.target.value)} />
            </div>
            {pv && pv.ok !== false ? <>
                <div className="ob-rec-preview__metrics">
                  <span><b>{fmt(pv.chars)}</b> / {fmt(pv.maxChars)}{t(" 字")}</span>
                  <span>{t("装入 ")}<b>{pv.included?.length ?? 0}</b>{countUnit(pv.included?.length ?? 0, " 条", " standard", " standards")}</span>
                  <span className={cx((pv.omitted?.length ?? 0) > 0 && "is-warn")}>{t("挤出 ")}<b>{pv.omitted?.length ?? 0}</b>{countUnit(pv.omitted?.length ?? 0, " 条", " standard", " standards")}</span>
                  <span>{t("总候选 ")}{pv.total ?? 0}</span>
                </div>
                {pv.missing?.length > 0 && <p className="ob-rec-editor__warn"><Icon name="alert" size={12} />{pv.missing.length}{t(" 条所选标准不在当前清单：")}{pv.missing.join("、")}</p>}
                <pre className="ob-rec-preview__text" data-rec-preview-text>{pv.text || t("（当前条件下没有可注入的文本）")}</pre>
                <p className="ob-rec-preview__foot"><Icon name="info" size={12} />{t("注入上限为常驻 ")}{fmt(pv.recipe?.maxChars ?? draft.maxChars)}{t(" + 场景 ")}{fmt(pv.recipe?.contextualMaxChars ?? draft.contextualMaxChars)}{t(" 字；实际长度随工作区命中变化。")}</p>
              </> : <div className={cx("ob-rec-preview__empty", pvError && "is-error")} role={pvError ? "alert" : "status"}>
                {previewState.loading ? <><Icon name="refresh" size={17} className="ob-spin" /><strong>{t("正在渲染真实提示词…")}</strong><span>{t("同一渲染器、同一预算，与下一次会话完全一致。")}</span></> : <><Icon name={pvError ? "alert" : "info"} size={17} /><strong>{pvError || t("先选几条标准，预览就会出现。")}</strong><span>{t("至少选择一条当前清单中的标准后，这里会显示真实的常驻与命中内容。")}</span></>}
              </div>}
          </aside>
        </div>

        <footer className="ob-rec-editor__foot">
          <div className="ob-rec-editor__footnote">
            <Icon name="lock" size={13} />{t("仅本机保存 · 不改团队仓库 · 工具仍可检索全库")}</div>
          {saveError && <p className="ob-rec-editor__saveerror" role="alert"><Icon name="alert" size={13} />{saveError}</p>}
          <div className="ob-rec-editor__actions">
            <button type="button" className="ob-btn ob-btn--outline" onClick={close} disabled={Boolean(saving)} data-rec-action="cancel">{t("取消")}</button>
            <button type="submit" className="ob-btn ob-btn--outline" disabled={Boolean(saving)} data-rec-action="save">
              {saving === "save" ? <Icon name="refresh" size={14} className="ob-spin" /> : <Icon name="save" size={14} />}
              {saving === "save" ? t("保存中…") : t("仅保存")}
            </button>
            <button type="button" className="ob-btn ob-btn--mint" disabled={Boolean(saving)} onClick={() => save(true)} data-rec-action="save-activate">
              {saving === "activate" ? <Icon name="refresh" size={14} className="ob-spin" /> : <Icon name="bolt" size={14} />}
              {saving === "activate" ? t("正在启用…") : t("保存并启用")}
            </button>
          </div>
        </footer>
      </form>
    </div>;
  return portalTarget ? createPortal(modal, portalTarget) : modal;
}
export function RecipesView({
  data,
  now,
  call,
  mutate,
  pushToast,
  navigate,
  portalRootRef
}) {
  const standards = data.standards || [];
  const settings = data.settings || {};
  const globalCounts = data.counts || {};
  const defaultCwd = data.injection?.activeSessions?.[0]?.cwd || "";
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [editor, setEditor] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const deleteModalRef = useRef(null);
  const deleteCancelRef = useRef(null);
  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const result = await call("recipes");
      if (result?.ok === false) throw new Error(result.error || t("无法读取场景配方。"));
      setSheet(result);
      setError("");
    } catch (loadError) {
      setError(errorText(loadError, t("无法读取场景配方，请稍后重试。")));
    } finally {
      setLoading(false);
    }
  }, [call]);
  useEffect(() => {
    let alive = true;
    load();
    const timer = setInterval(() => {
      if (alive) load(true);
    }, 20000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [load]);
  const closeDelete = useCallback(() => {
    if (busy === "delete") return;
    setConfirmDelete(null);
    setDeleteError("");
  }, [busy]);
  useModalFocus({
    containerRef: deleteModalRef,
    initialFocusRef: deleteCancelRef,
    onClose: closeDelete,
    active: Boolean(confirmDelete),
    id: "ob-rec-delete"
  });
  const state = sheet?.state || {
    activeRecipeId: null,
    recipes: []
  };
  const recipes = state.recipes || [];
  const summary = sheet?.summary || data.recipe || {};
  const limits = sheet?.limits || {
    maxRecipes: 12,
    maxNameChars: 40,
    maxDescriptionChars: 160,
    maxStandards: 32
  };
  const layerLabels = sheet?.layerLabels || LAYER_FALLBACK();
  const presets = sheet?.presets || [];
  const activeRecipe = recipes.find(recipe => recipe.id === state.activeRecipeId) || null;
  const activeApplied = Boolean(summary.applied);
  const missingCount = Number(summary.missingCount) || 0;
  const warning = summary.warning || data.recipe?.warning || "";
  const effectiveLayers = activeApplied && activeRecipe ? layerCounts(activeRecipe, standards) : {
    always: globalCounts.always || 0,
    matching: globalCounts.matching || 0,
    manual: globalCounts.manual || 0,
    total: (globalCounts.always || 0) + (globalCounts.matching || 0) + (globalCounts.manual || 0)
  };
  const effectiveTotal = activeApplied ? layerCounts(activeRecipe, standards).total : globalCounts.enabled ?? effectiveLayers.total;
  const totalStandards = globalCounts.total ?? standards.length;
  const budget = activeApplied ? {
    maxChars: summary.maxChars ?? settings.injection?.maxChars ?? 1600,
    contextualMaxChars: summary.contextualMaxChars ?? settings.injection?.contextualMaxChars ?? 800
  } : {
    maxChars: settings.injection?.maxChars ?? 1600,
    contextualMaxChars: settings.injection?.contextualMaxChars ?? 800
  };
  const activeStandards = activeRecipe ? activeRecipe.standardIds.map(id => ({
    id,
    standard: standards.find(standard => standard.id === id),
    layer: activeRecipe.layers?.[id] || "inherit"
  })) : [];
  async function runAction(key, task, successTitle, successMessage) {
    if (busy) return false;
    setBusy(key);
    try {
      await task();
      if (successTitle) pushToast({
        kind: "success",
        title: successTitle,
        message: successMessage || ""
      });
      await load(true);
      return true;
    } catch (actionError) {
      pushToast({
        kind: "error",
        title: t("操作未完成"),
        message: errorText(actionError)
      });
      await load(true);
      return false;
    } finally {
      setBusy("");
    }
  }
  async function activate(recipe) {
    await runAction(`activate:${recipe.id}`, () => mutate(() => call("recipeActivate", {
      request: {
        id: recipe.id
      }
    })), t("场景配方已生效"), t("「{{v0}}」正在接管自动注入；工具仍可检索全库标准。", {
      v0: recipe.name
    }));
  }
  async function deactivate() {
    await runAction("deactivate", () => mutate(() => call("recipeActivate", {
      request: {
        id: null
      }
    })), t("已回到全局注入"), t("自动注入重新使用「设置 → 上下文注入」中的预算与分层。"));
  }
  async function duplicate(recipe) {
    const name = uniqueName(t("{{v0}} · 副本", {
      v0: recipe.name
    }), recipes, limits.maxNameChars);
    const payload = {
      name,
      description: recipe.description,
      tone: recipe.tone,
      standardIds: [...recipe.standardIds],
      layers: {
        ...(recipe.layers || {})
      },
      maxChars: recipe.maxChars,
      contextualMaxChars: recipe.contextualMaxChars
    };
    await runAction(`duplicate:${recipe.id}`, () => mutate(() => call("recipeSave", {
      request: {
        recipe: payload
      }
    })), t("配方已复制"), t("已创建「{{v0}}」；启用前不会影响当前注入。", {
      v0: name
    }));
  }
  async function confirmDeleteRecipe() {
    if (!confirmDelete || busy) return;
    setDeleteError("");
    setBusy("delete");
    try {
      await mutate(() => call("recipeDelete", {
        request: {
          id: confirmDelete.id
        }
      }));
      setConfirmDelete(null);
      await load(true);
      pushToast({
        kind: "success",
        title: t("配方已删除"),
        message: t("「{{v0}}」已从本机配方库移除{{v1}}", {
          v0: confirmDelete.name,
          v1: state.activeRecipeId === confirmDelete.id ? t("，自动注入已回到全局设置。") : "。"
        })
      });
    } catch (deleteFailure) {
      setDeleteError(errorText(deleteFailure, t("删除失败，请稍后重试。")));
    } finally {
      setBusy("");
    }
  }
  async function applyPreset(preset, activateAfter) {
    if (busy) return;
    preset = localizePreset(preset);
    const key = `preset:${preset.key}:${activateAfter ? "on" : "off"}`;
    const name = uniqueName(preset.name, recipes, limits.maxNameChars);
    const payload = {
      name,
      description: preset.description,
      tone: preset.tone,
      standardIds: [...preset.standardIds],
      layers: {
        ...(preset.layers || {})
      },
      maxChars: preset.maxChars,
      contextualMaxChars: preset.contextualMaxChars
    };
    setBusy(key);
    try {
      await mutate(() => call("recipeSave", {
        request: {
          recipe: payload
        }
      }));
      if (activateAfter) {
        const fresh = await call("recipes");
        const saved = fresh?.state?.recipes?.find(recipe => recipe.name === name);
        if (!saved) throw new Error(t("预设已保存，但没有找到它；请刷新后手动启用。"));
        await mutate(() => call("recipeActivate", {
          request: {
            id: saved.id
          }
        }));
      }
      await load(true);
      pushToast({
        kind: "success",
        title: activateAfter ? t("预设已保存并启用") : t("预设已保存为你的配方"),
        message: activateAfter ? t("「{{v0}}」正在接管自动注入。", {
          v0: name
        }) : t("「{{v0}}」已加入配方库；启用前不影响当前注入。", {
          v0: name
        })
      });
    } catch (presetError) {
      pushToast({
        kind: "error",
        title: t("预设未应用"),
        message: errorText(presetError)
      });
      await load(true);
    } finally {
      setBusy("");
    }
  }
  function openNew() {
    setEditor({
      mode: "new",
      draft: null,
      recipeId: null
    });
  }
  function openEdit(recipe) {
    setEditor({
      mode: "edit",
      draft: recipe,
      recipeId: recipe.id
    });
  }
  async function handleSaved({
    activated,
    name
  }) {
    setEditor(null);
    await load(true);
    pushToast({
      kind: "success",
      title: activated ? t("配方已保存并启用") : t("场景配方已保存"),
      message: activated ? t("「{{v0}}」已接管自动注入；下一次真实组装就会使用它。", {
        v0: name
      }) : t("「{{v0}}」已加入配方库；启用前不影响当前注入。", {
        v0: name
      })
    });
  }
  const portalTarget = portalRootRef?.current || null;
  const modalNode = confirmDelete ? <div className="ob-amodal ob-rec-modal" data-ob-layer="recipe-delete">
      <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeDelete} />
      <form ref={deleteModalRef} className="ob-amodal__dialog ob-rec-dialog ob-rec-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ob-rec-delete-title" aria-describedby="ob-rec-delete-desc" tabIndex={-1} onSubmit={event => {
      event.preventDefault();
      confirmDeleteRecipe();
    }}>
        <header className="ob-amodal__head">
          <span className="ob-amodal__glyph is-danger"><Icon name="trash" size={20} /></span>
          <div className="ob-amodal__title">
            <div className="ob-card__kicker">{t("DELETE / 删除本机配方")}</div>
            <h3 id="ob-rec-delete-title">{t("删除场景配方「")}{confirmDelete.name}{t("」？")}</h3>
          </div>
          <button type="button" className="ob-iconbtn" aria-label={t("关闭删除确认")} onClick={closeDelete} disabled={busy === "delete"}><Icon name="close" size={16} /></button>
        </header>
        <p id="ob-rec-delete-desc" className="ob-amodal__desc">
          {state.activeRecipeId === confirmDelete.id ? t("它当前正在接管自动注入；删除后会自动回到「设置」里的全局注入预算与分层。") : t("删除后无法恢复；不影响团队仓库里的规范、已有同步缓存或本机洞察记录。")}
        </p>
        {deleteError && <p className="ob-rec-editor__saveerror" role="alert"><Icon name="alert" size={13} />{deleteError}</p>}
        <div className="ob-amodal__actions">
          <button ref={deleteCancelRef} type="button" className="ob-btn ob-btn--outline" onClick={closeDelete} disabled={busy === "delete"} data-rec-action="cancel-delete">{t("先不删除")}</button>
          <button type="submit" className="ob-btn ob-btn--danger" disabled={busy === "delete"} data-rec-action="confirm-delete">
            <Icon name={busy === "delete" ? "refresh" : "trash"} size={14} className={busy === "delete" ? "ob-spin" : ""} />
            {busy === "delete" ? t("删除中…") : t("删除配方")}
          </button>
        </div>
      </form>
    </div> : null;
  return <div className="ob-page ob-rec" data-rec-ready={sheet && !loading ? "true" : "false"} data-rec-active={state.activeRecipeId || ""}>
      <div className="ob-pagehead">
        <div>
            <span className="ob-eyebrow"><span className="ob-eyebrow__dot" />CONTEXT RECIPES <span className="ob-eyebrow__zh"><span className="ob-eyebrow__slash">/</span>{t(" 场景配方")}</span></span>
          <h1>{t("场景配方")}</h1>
          <p>{t("把“此刻最需要的共识”编译成一组标准、分层与预算。一键切换，下一次真实组装就生效。")}</p>
        </div>
        <div className="ob-rec-headchips">
          <span className="ob-rec-chip"><Icon name="lock" size={13} />{t("仅本机生效")}</span>
          <span className="ob-rec-chip"><Icon name="layers" size={13} />{t("不改团队仓库")}</span>
          <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => load()} disabled={loading}>
            <Icon name={`refresh${loading ? "" : ""}`} size={14} className={loading ? "ob-spin" : ""} />{t("刷新")}</button>
        </div>
      </div>

      {error && <div className="ob-rec-alert" role="alert">
          <Icon name="alert" size={15} /><span>{error}</span>
          <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => load()}>{t("重试")}</button>
        </div>}

      {loading && !sheet ? <div className="ob-rec-loading" aria-label={t("正在载入场景配方")}>
          <Skeleton className="ob-rec-sk ob-rec-sk--hero" />
          <Skeleton className="ob-rec-sk ob-rec-sk--panel" />
          <div className="ob-rec-sk-grid"><Skeleton className="ob-rec-sk ob-rec-sk--card" /><Skeleton className="ob-rec-sk ob-rec-sk--card" /><Skeleton className="ob-rec-sk ob-rec-sk--card" /></div>
        </div> : <>
          <section className="ob-rec-hero" aria-labelledby="ob-rec-hero-title">
            <div className="ob-rec-hero__bg" aria-hidden="true"><i /><i /><i /></div>
            <div className="ob-rec-hero__copy">
              <span className="ob-rec-kicker"><i />{t("切换场景，不改标准")}</span>
              <h2 id="ob-rec-hero-title">{t("把此刻最需要的共识，")}<em>{t("交给此刻的 Agent。")}</em></h2>
              <p>{t("新人上手、发版检查、代码审查——每个时刻需要的标准并不相同。场景配方让你在不改动团队仓库、不覆盖全局设置的前提下，为当前任务挑选标准、改写注入层并分配预算；所有 Agent 工具仍可检索全库规范。")}</p>
              <div className="ob-rec-hero__meta">
                <span><Icon name={activeApplied ? "bolt" : "orbit"} size={13} />{activeApplied ? t("当前接管：{{v0}}", {
                v0: summary.activeName || activeRecipe?.name || t("场景配方")
              }) : t("当前接管：全局注入设置")}</span>
                <span><Icon name="layers" size={13} />{recipes.length}{t(" 个本机配方 · 上限 ")}{limits.maxRecipes ?? 12}</span>
                <span><Icon name="lock" size={13} />{t("只影响自动注入")}</span>
              </div>
              <div className="ob-rec-hero__actions">
                <button type="button" className="ob-rec-act ob-rec-act--primary" onClick={openNew} data-rec-action="new"><Icon name="plus" size={15} />{t("新建场景配方")}</button>
                <button type="button" className="ob-rec-act ob-rec-act--ghost" onClick={() => navigate && navigate("injection")}><Icon name="injection" size={15} />{t("去注入实验室")}</button>
                {activeApplied && <button type="button" className="ob-rec-act ob-rec-act--ghost" onClick={deactivate} disabled={Boolean(busy)}>
                    <Icon name={busy === "deactivate" ? "refresh" : "reset"} size={15} className={busy === "deactivate" ? "ob-spin" : ""} />{busy === "deactivate" ? t("停用中…") : t("停用并回到全局")}
                  </button>}
              </div>
            </div>
            <div className="ob-rec-hero__viz">
              <RecipeDial counts={effectiveLayers} center={effectiveTotal} label={activeApplied ? t("标准正在生效") : t("标准在全局生效")} sub={activeApplied ? t("配方：{{v0}}", {
            v0: summary.activeName || activeRecipe?.name || "—"
          }) : t("全局注入设置")} />
              <ul className="ob-rec-legend">
                <li><i className="is-mint" /><span>{t("常驻")}</span><b>{effectiveLayers.always || 0}</b></li>
                <li><i className="is-cyan" /><span>{t("场景匹配")}</span><b>{effectiveLayers.matching || 0}</b></li>
                <li><i className="is-violet" /><span>{t("按需检索")}</span><b>{effectiveLayers.manual || 0}</b></li>
                <li><i className="is-amber" /><span>{t("预算上限")}</span><b>{fmt(budget.maxChars + budget.contextualMaxChars)}{t(" 字")}</b></li>
              </ul>
            </div>
          </section>

          {(warning || missingCount > 0) && <div className="ob-rec-warn" role="status">
              <Icon name="alert" size={15} />
              <span>{warning || t("当前配方有 {{v0}} 条标准不在当前清单中，自动注入已跳过它们。", {
            v0: missingCount
          })}</span>
              {activeRecipe && <button type="button" className="ob-textbtn" onClick={() => openEdit(activeRecipe)}>{t("去检查配方")}</button>}
            </div>}

          <section className="ob-card ob-rec-now" data-rec-now={activeApplied ? "recipe" : "global"} aria-labelledby="ob-rec-now-title">
            <div className="ob-rec-now__head">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">{t("NOW INJECTING / 此刻注入")}</span>
                <h3 id="ob-rec-now-title">{activeApplied ? t("「{{v0}}」正在接管", {
                v0: summary.activeName || activeRecipe?.name
              }) : t("全局注入设置正在接管")}</h3>
                <p>
                  {activeApplied ? activeRecipe?.description || t("没有填写说明；这条配方只影响自动注入的标准选择、分层与预算。") : t("还没有启用场景配方。注入实验室里的常驻/场景预算与每条规范的分层会直接生效；选择一条配方即可临时切换。")}
                </p>
              </div>
              <div className="ob-rec-now__actions">
                {activeRecipe && <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={() => openEdit(activeRecipe)} data-rec-action="edit-active"><Icon name="pen" size={13} />{t("编辑当前配方")}</button>}
                {activeApplied && <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={deactivate} disabled={Boolean(busy)} data-rec-action="deactivate">
                    <Icon name={busy === "deactivate" ? "refresh" : "reset"} size={13} className={busy === "deactivate" ? "ob-spin" : ""} />{t("停用配方")}</button>}
                {!activeRecipe && <button type="button" className="ob-btn ob-btn--sm ob-btn--mint" onClick={openNew}><Icon name="plus" size={13} />{t("新建配方")}</button>}
              </div>
            </div>
            {activeApplied && activeRecipe && <>
                <div className="ob-rec-now__facts">
                  <span><Icon name="layers" size={13} />{t("生效 ")}<b>{summary.validCount ?? activeStandards.length}</b>{countUnit(summary.validCount ?? activeStandards.length, " 条", " standard", " standards")}{missingCount ? t(" · 缺失 {{v0}} 条", {
                v0: missingCount
              }) : ""}</span>
                  <span><Icon name="bolt" size={13} />{t("常驻 ")}<b>{fmt(budget.maxChars)}</b>{t(" 字")}</span>
                  <span><Icon name="target" size={13} />{t("场景 ")}<b>{fmt(budget.contextualMaxChars)}</b>{t(" 字")}</span>
                  <span><Icon name="clock" size={13} />{t("更新于 ")}{activeRecipe.updatedAt ? formatRelative(activeRecipe.updatedAt, now) : "—"}</span>
                </div>
                <div className="ob-rec-now__standards">
                  {activeStandards.slice(0, 10).map(({
              id,
              standard,
              layer
            }) => {
              const explicit = layer === "always" || layer === "matching";
              const effective = explicit ? layer : standard?.effectiveActivation || "always";
              return <span key={id} className={cx("ob-rec-pick", `is-${effective}`, !standard && "is-missing")} title={standard ? standard.title : t("不在当前清单中")}>
                        <i />{standard ? standard.title : t("{{v0}}（缺失）", {
                  v0: id
                })}
                        {explicit && <em>{layer === "always" ? t("改常驻") : t("改匹配")}</em>}
                      </span>;
            })}
                  {activeStandards.length > 10 && <span className="ob-rec-more">{t("另有 {{v0}} 条", { v0: activeStandards.length - 10 })}</span>}
                </div>
                <p className="ob-rec-now__note"><Icon name="info" size={12} />{t("未选中的标准会从自动注入中隐藏；Agent 仍可通过 onboard_list / onboard_get / onboard_search 读取全部启用规范。全局注入设置暂时不生效，停用配方即恢复。")}</p>
              </>}
            {!activeApplied && <div className="ob-rec-now__standards">
                {(standards || []).filter(standard => standard.enabled !== false).slice(0, 10).map(standard => <span key={standard.id} className={cx("ob-rec-pick", `is-${standard.effectiveActivation || "always"}`)} title={standard.title}><i />{standard.title}</span>)}
                {(standards || []).filter(standard => standard.enabled !== false).length > 10 && <span className="ob-rec-more">{t("另有 {{v0}} 条", { v0: standards.filter(standard => standard.enabled !== false).length - 10 })}</span>}
              </div>}
          </section>

          {/* 先回答“此刻谁会接管、哪些标准在生效”，再用四张统计卡补充明细。
              桌面首屏 900px 内应直接看到 NOW 面板，而不是标题/装饰。 */}
          <div className="ob-rec-stats">
            <div className="ob-rec-stat ob-rec-stat--now">
              <span className="ob-rec-stat__label"><Icon name="bolt" size={13} />{t("此刻接管")}</span>
              <strong>{activeApplied ? summary.activeName || activeRecipe?.name || t("场景配方") : t("全局注入设置")}</strong>
              <small>{activeApplied ? t("生效 {{v0}} 条 · 配方接管中", {
              v0: summary.validCount ?? activeStandards.length
            }) : t("已启用 {{v0}} / {{v1}} 条 · 未启用配方", {
              v0: globalCounts.enabled ?? "—",
              v1: totalStandards
            })}</small>
            </div>
            <div className="ob-rec-stat">
              <span className="ob-rec-stat__label"><Icon name="library" size={13} />{t("生效标准")}</span>
              <strong>{effectiveTotal}<small> / {totalStandards}{countUnit(totalStandards, " 条", " standard", " standards")}</small></strong>
              <small>{activeApplied ? t("所选 {{v0}} 条{{v1}}", {
              v0: summary.selectedCount ?? activeRecipe?.standardIds?.length ?? 0,
              v1: missingCount ? t(" · {{v0}} 条缺失", {
                v0: missingCount
              }) : ""
            }) : t("{{v0}} 条全局停用", {
              v0: globalCounts.disabled ?? 0
            })}</small>
            </div>
            <div className="ob-rec-stat">
              <span className="ob-rec-stat__label"><Icon name="target" size={13} />{t("注入预算")}</span>
              <strong>{fmt(budget.maxChars)}<small>{t(" 常驻")}</small> · {fmt(budget.contextualMaxChars)}<small>{t(" 场景")}</small></strong>
              <small>{activeApplied ? t("来自当前配方，不改写全局设置") : t("来自全局注入设置")}</small>
            </div>
            <div className="ob-rec-stat">
              <span className="ob-rec-stat__label"><Icon name="layers" size={13} />{t("我的配方")}</span>
              <strong>{recipes.length}<small> / {limits.maxRecipes ?? 12}{countUnit(limits.maxRecipes ?? 12, " 个", " recipe", " recipes")}</small></strong>
              <small>{activeRecipe ? t("正在使用「{{v0}}」", {
              v0: activeRecipe.name
            }) : t("仅保存在本机 recipes.json")}</small>
            </div>
          </div>

          <section className="ob-rec-section" aria-labelledby="ob-rec-presets-title">
            <header className="ob-rec-sectionhead">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">{t("STARTING POINTS / 从预设出发")}</span>
                <h3 id="ob-rec-presets-title">{t("先套用一个起点，再改成你的样子")}</h3>
                <p>{t("预设由当前规范实时推导；“套用并启用”会先存成一个可编辑的本机配方，再立即接管自动注入。")}</p>
              </div>
              <span className="ob-rec-countchip">{presets.length}{t(" 个预设 · 实时生成")}</span>
            </header>
            {presets.length ? <div className="ob-rec-presets">
                {presets.map(presetSource => {
            const preset = localizePreset(presetSource);
            const tone = TONE_FALLBACK.includes(preset.tone) ? preset.tone : "violet";
            return <article key={preset.key} className={cx("ob-rec-preset", `is-${tone}`)} data-rec-preset={preset.key}>
                      <div className="ob-rec-preset__top">
                        <span className="ob-rec-preset__glyph"><Icon name={TONE_ICON[tone] || "sparkle"} size={18} /></span>
                        <div>
                          <h4>{preset.name}</h4>
                          <span>{TONE_LABEL()[tone] || tone} · {preset.standardIds.length}{countUnit(preset.standardIds.length, " 条标准", " standard", " standards")}</span>
                        </div>
                        <Icon name="layers" size={22} className="ob-rec-preset__watermark" />
                      </div>
                      <p>{preset.description}</p>
                      <div className="ob-rec-preset__meta">
                        <span><Icon name="bolt" size={12} />{t("常驻 ")}{fmt(preset.maxChars)}{t(" 字")}</span>
                        <span><Icon name="target" size={12} />{t("场景 ")}{fmt(preset.contextualMaxChars)}{t(" 字")}</span>
                        <span><Icon name="layers" size={12} />{preset.layers && Object.keys(preset.layers).length > 0 ? t("{{v0}} 条显式分层", {
                    v0: Object.keys(preset.layers).length
                  }) : t("继承默认分层")}</span>
                      </div>
                      <div className="ob-rec-preset__actions">
                        <button type="button" className="ob-btn ob-btn--mint ob-btn--sm" disabled={Boolean(busy)} onClick={() => applyPreset(preset, true)} data-rec-action={`preset-apply-${preset.key}`}>
                          <Icon name={busy === `preset:${preset.key}:on` ? "refresh" : "bolt"} size={13} className={busy === `preset:${preset.key}:on` ? "ob-spin" : ""} />{busy === `preset:${preset.key}:on` ? t("启用中…") : t("套用并启用")}
                        </button>
                        <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" disabled={Boolean(busy)} onClick={() => applyPreset(preset, false)} data-rec-action={`preset-save-${preset.key}`}>
                          <Icon name="save" size={13} />{t("仅保存")}</button>
                      </div>
                    </article>;
          })}
              </div> : <div className="ob-card"><EmptyState icon="layers" title={t("暂时没有可用的预设")} description={t("当前没有启用中的标准，或规范库尚未同步。同步后再回来，预设会根据最新规范重新生成。")} action={<button type="button" className="ob-btn ob-btn--outline" onClick={() => navigate && navigate("standards")}>{t("打开规范库")}</button>} /></div>}
          </section>

          <section className="ob-rec-section" aria-labelledby="ob-rec-mine-title">
            <header className="ob-rec-sectionhead">
              <div>
                <span className="ob-eyebrow ob-eyebrow--muted">{t("MY RECIPES / 我的配方")}</span>
                <h3 id="ob-rec-mine-title">{t("保存下来的每一套节奏")}</h3>
                <p>{t("可编辑、复制、启用或删除。同一时刻只有一条配方接管自动注入；所有配方都只存在这台机器上。")}</p>
              </div>
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={openNew} data-rec-action="new-secondary"><Icon name="plus" size={14} />{t("新建配方")}</button>
            </header>
            {recipes.length ? <div className="ob-rec-grid">
                {recipes.map(recipe => {
            const tone = TONE_FALLBACK.includes(recipe.tone) ? recipe.tone : "violet";
            const isActive = state.activeRecipeId === recipe.id;
            const layers = layerCounts(recipe, standards);
            const missing = recipe.standardIds.filter(id => !standards.some(standard => standard.id === id)).length;
            const titles = recipe.standardIds.map(id => standards.find(standard => standard.id === id)?.title || id);
            return <article key={recipe.id} className={cx("ob-rec-card", `is-${tone}`, isActive && "is-active")} data-rec-card={recipe.id} data-rec-active={isActive ? "true" : "false"}>
                      <div className="ob-rec-card__top">
                        <span className="ob-rec-card__glyph"><Icon name={TONE_ICON[tone] || "layers"} size={17} /></span>
                        <div className="ob-rec-card__title">
                          <h4>{recipe.name}</h4>
                          <span>{TONE_LABEL()[tone] || tone}{t(" · 更新 ")}{recipe.updatedAt ? formatRelative(recipe.updatedAt, now) : "—"}</span>
                        </div>
                        {isActive ? <span className="ob-rec-activepill"><i />{t("正在接管")}</span> : <span className="ob-rec-idlepill">{t("待命")}</span>}
                      </div>
                      <p className="ob-rec-card__desc">{recipe.description || t("没有填写说明；这组标准与预算只在本机保存。")}</p>
                      <div className="ob-rec-card__meta">
                        <span><Icon name="library" size={12} />{recipe.standardIds.length}{countUnit(recipe.standardIds.length, " 条标准", " standard", " standards")}{missing ? t(" · {{v0}} 条缺失", {
                    v0: missing
                  }) : ""}</span>
                        <span><Icon name="bolt" size={12} />{fmt(recipe.maxChars)} / {fmt(recipe.contextualMaxChars)}{t(" 字")}</span>
                        <span><Icon name="layers" size={12} />{t("常驻 ")}{layers.always}{t(" · 匹配 ")}{layers.matching}{t(" · 按需 ")}{layers.manual}</span>
                      </div>
                      {titles.length > 0 && <div className="ob-rec-card__picks">
                          {titles.slice(0, 5).map((title, index) => <span key={`${recipe.id}-${index}`}>{title}</span>)}
                          {titles.length > 5 && <em>+{titles.length - 5}</em>}
                        </div>}
                      {missing > 0 && <p className="ob-rec-card__warn"><Icon name="alert" size={12} />{missing}{t(" 条所选标准不在当前清单中，启用后会跳过它们。")}</p>}
                      <div className="ob-rec-card__actions">
                        {isActive ? <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={deactivate} disabled={Boolean(busy)} data-rec-action="card-deactivate">
                            <Icon name={busy === "deactivate" ? "refresh" : "reset"} size={13} className={busy === "deactivate" ? "ob-spin" : ""} />{t("停用")}</button> : <button type="button" className="ob-btn ob-btn--mint ob-btn--sm" onClick={() => activate(recipe)} disabled={Boolean(busy)} data-rec-action="card-activate">
                            <Icon name={busy === `activate:${recipe.id}` ? "refresh" : "bolt"} size={13} className={busy === `activate:${recipe.id}` ? "ob-spin" : ""} />{t("启用")}</button>}
                        <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => openEdit(recipe)} disabled={Boolean(busy)} data-rec-action="card-edit"><Icon name="pen" size={13} />{t("编辑")}</button>
                        <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => duplicate(recipe)} disabled={Boolean(busy)} data-rec-action="card-duplicate"><Icon name="copy" size={13} />{t("复制")}</button>
                        <button type="button" className="ob-iconbtn ob-rec-del" aria-label={t("删除配方 {{v0}}", {
                  v0: recipe.name
                })} title={t("删除配方")} onClick={() => {
                  setDeleteError("");
                  setConfirmDelete(recipe);
                }} disabled={Boolean(busy)} data-rec-action="card-delete"><Icon name="trash" size={14} /></button>
                      </div>
                    </article>;
          })}
              </div> : <div className="ob-card ob-rec-empty">
                <EmptyState icon="layers" title={t("还没有保存自己的配方")} description={t("从上面的预设出发，或点“新建场景配方”亲手挑一组标准、分层和预算。保存后只会写入本机 recipes.json。")} action={<button type="button" className="ob-btn ob-btn--mint" onClick={openNew}><Icon name="plus" size={14} />{t("新建第一条配方")}</button>} />
              </div>}
          </section>

          <section className="ob-rec-explain" aria-label={t("场景配方如何工作")}>
            <div className="ob-rec-explain__item"><span><Icon name="orbit" size={16} /></span><div><strong>{t("只接管自动注入")}</strong><p>{t("常驻与场景匹配使用配方选中的标准和预算；未选中的标准不进入提示词。")}</p></div></div>
            <div className="ob-rec-explain__item"><span><Icon name="terminal" size={16} /></span><div><strong>{t("工具范围不变")}</strong><p>{t("onboard_list / onboard_get / onboard_search 仍可检索全部启用规范，按需展开不受配方裁剪。")}</p></div></div>
            <div className="ob-rec-explain__item"><span><Icon name="lock" size={16} /></span><div><strong>{t("不改仓库与全局设置")}</strong><p>{t("配方只存本机；切换或删除配方会回到全局预算与分层，不会改动团队标准或你的全局设置。")}</p></div></div>
          </section>
        </>}

      {editor && <RecipeEditor mode={editor.mode} initial={editor.draft} standards={standards} limits={limits} tones={sheet?.tones} layerLabels={layerLabels} cwdDefault={defaultCwd} isActive={Boolean(editor.recipeId && state.activeRecipeId === editor.recipeId)} call={call} mutate={mutate} portalRootRef={portalRootRef} onClose={() => setEditor(null)} onSaved={handleSaved} />}
      {modalNode ? portalTarget ? createPortal(modalNode, portalTarget) : modalNode : null}
    </div>;
}
