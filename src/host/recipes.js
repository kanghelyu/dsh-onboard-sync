import {
  LIMITS,
  ValidationError,
  agentPromptText,
  clampInt,
  hash,
  isValidId,
  normalizeCwd,
  renderCombinedPrompt,
  sortStandards,
  stripControlChars
} from "./core.js";

export const RECIPES_VERSION = 1;
export const RECIPE_TONES = ["violet", "teal", "amber", "rose", "sky"];
export const RECIPE_LAYERS = ["inherit", "always", "matching"];
export const RECIPE_LAYER_LABELS = {
  inherit: "继承标准",
  always: "常驻层",
  matching: "匹配层"
};
export const RECIPE_LIMITS = {
  maxRecipes: 12,
  maxNameChars: 40,
  maxDescriptionChars: 160,
  maxStandards: 32,
  maxChars: LIMITS.maxChars,
  contextualMaxChars: LIMITS.contextualMaxChars
};

export const RECIPE_PRESETS = [
  {
    key: "newbie",
    name: "新人上手",
    description: "全量标准 + 默认分层：先看到全貌，需要细节时再用工具读取。",
    tone: "teal",
    tags: [],
    all: true,
    layers: "inherit",
    maxChars: 1600,
    contextualMaxChars: 800
  },
  {
    key: "release",
    name: "发版检查",
    description: "验证、回滚、版本、依赖与交付说明进入常驻层，发版前先看这一组。",
    tone: "amber",
    tags: ["发布", "回滚", "版本", "依赖", "交付", "验证"],
    layers: "always",
    maxChars: 2400,
    contextualMaxChars: 300
  },
  {
    key: "review",
    name: "代码审查",
    description: "评审、验证、安全与交付标准进入常驻层，审阅变更时聚焦质量。",
    tone: "violet",
    tags: ["评审", "质量", "协作", "验证", "安全", "交付"],
    layers: "always",
    maxChars: 2000,
    contextualMaxChars: 300
  }
];

function nowIso(now = Date.now()) {
  const date = now instanceof Date ? now : new Date(now);
  return Number.isFinite(date.getTime()) ? date.toISOString() : new Date().toISOString();
}

function cleanText(value, max) {
  return stripControlChars(String(value ?? ""))
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function validIso(value, fallback) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : fallback;
}

export function createEmptyRecipes(now = Date.now()) {
  return { version: RECIPES_VERSION, savedAt: nowIso(now), activeRecipeId: null, recipes: [] };
}

export function makeRecipeId(name, existingIds = [], now = Date.now()) {
  const seed = hash(`${String(name ?? "").trim()}|${nowIso(now)}`);
  const taken = new Set(existingIds);
  let id = `recipe-${seed.slice(0, 8)}`;
  let counter = 1;
  while (taken.has(id)) {
    id = `recipe-${seed.slice(0, 6)}-${counter}`;
    counter += 1;
  }
  return id;
}

/**
 * Normalize a recipe editor payload. When `standards` is supplied every chosen
 * id must exist in the current snapshot; stored state passes null so a recipe
 * survives a temporary sync outage and reports missing ids once snapshots load.
 */
export function normalizeRecipe(input, { id = null, standards = null, existingIds = [], now = Date.now() } = {}) {
  const src = input && typeof input === "object" ? input : {};
  const name = cleanText(src.name, RECIPE_LIMITS.maxNameChars);
  if (!name) throw new ValidationError(`给配方起个名字（1–${RECIPE_LIMITS.maxNameChars} 个字符）。`);
  const description = cleanText(src.description, RECIPE_LIMITS.maxDescriptionChars);
  const tone = RECIPE_TONES.includes(src.tone) ? src.tone : "violet";
  const rawIds = Array.isArray(src.standardIds) ? src.standardIds : [];
  const ids = [...new Set(rawIds.map((value) => String(value ?? "").trim()).filter((value) => isValidId(value)))];
  if (!ids.length) throw new ValidationError("至少选择一条标准。");
  if (ids.length > RECIPE_LIMITS.maxStandards) {
    throw new ValidationError(`一个配方最多选择 ${RECIPE_LIMITS.maxStandards} 条标准。`);
  }
  if (Array.isArray(standards)) {
    const known = new Set(standards.map((standard) => standard.id));
    const unknown = ids.filter((standardId) => !known.has(standardId));
    if (unknown.length) {
      throw new ValidationError(`这些标准不在当前清单中：${unknown.join("、")}。请先同步或重新选择。`);
    }
  }
  const rawLayers = src.layers && typeof src.layers === "object" && !Array.isArray(src.layers) ? src.layers : {};
  const layers = {};
  for (const standardId of ids) {
    if (rawLayers[standardId] === "always" || rawLayers[standardId] === "matching") {
      layers[standardId] = rawLayers[standardId];
    }
  }
  const stamp = nowIso(now);
  const existingId = isValidId(src.id) ? src.id : null;
  const recipeId = isValidId(id) ? id : existingId || makeRecipeId(name, existingIds, stamp);
  return {
    id: recipeId,
    name,
    description,
    tone,
    standardIds: ids,
    layers,
    maxChars: clampInt(src.maxChars ?? 1600, { min: RECIPE_LIMITS.maxChars.min, max: RECIPE_LIMITS.maxChars.max, fallback: 1600 }),
    contextualMaxChars: clampInt(src.contextualMaxChars ?? 800, {
      min: RECIPE_LIMITS.contextualMaxChars.min,
      max: RECIPE_LIMITS.contextualMaxChars.max,
      fallback: 800
    }),
    createdAt: validIso(src.createdAt, stamp),
    updatedAt: stamp
  };
}

export function normalizeRecipesState(raw, { now = Date.now() } = {}) {
  const empty = createEmptyRecipes(now);
  if (!raw || typeof raw !== "object" || raw.version !== RECIPES_VERSION || !Array.isArray(raw.recipes)) return empty;
  const recipes = [];
  const seen = new Set();
  for (const item of raw.recipes) {
    if (recipes.length >= RECIPE_LIMITS.maxRecipes) break;
    try {
      const normalized = normalizeRecipe(item, { standards: null, existingIds: [...seen], now });
      if (seen.has(normalized.id)) continue;
      seen.add(normalized.id);
      recipes.push(normalized);
    } catch {
      // A malformed stored recipe is skipped; valid siblings stay usable.
    }
  }
  const activeRecipeId = recipes.some((recipe) => recipe.id === raw.activeRecipeId) ? raw.activeRecipeId : null;
  return {
    version: RECIPES_VERSION,
    savedAt: validIso(raw.savedAt, nowIso(now)),
    activeRecipeId,
    recipes
  };
}

export function findRecipeNameConflict(recipes, name, exceptId = null) {
  const needle = cleanText(name, RECIPE_LIMITS.maxNameChars).toLowerCase();
  if (!needle) return null;
  return (
    (Array.isArray(recipes) ? recipes : []).find(
      (recipe) => recipe.id !== exceptId && cleanText(recipe.name, RECIPE_LIMITS.maxNameChars).toLowerCase() === needle
    ) ?? null
  );
}

/**
 * Build the settings overlay for a recipe. Only automatic prompt rendering uses
 * this overlay (preview/exposure/injection); on-demand tools keep the full
 * catalog so a focused recipe never hides knowledge from the agent.
 */
export function applyRecipeOverlay(settings, standards, recipe) {
  const list = Array.isArray(standards) ? standards : [];
  if (!recipe) return { applied: false, settings, selectedIds: [], missing: [] };
  const known = new Set(list.map((standard) => standard.id));
  const selectedIds = (recipe.standardIds ?? []).filter((standardId) => known.has(standardId));
  const missing = (recipe.standardIds ?? []).filter((standardId) => !known.has(standardId));
  if (!selectedIds.length) return { applied: false, settings, selectedIds: [], missing };
  const selected = new Set(selectedIds);
  const overrides = {};
  for (const standard of list) {
    if (!selected.has(standard.id)) {
      overrides[standard.id] = { enabled: false };
      continue;
    }
    const layer = recipe.layers?.[standard.id];
    overrides[standard.id] = {
      enabled: true,
      ...(layer === "always" || layer === "matching" ? { activation: layer } : {})
    };
  }
  return {
    applied: true,
    selectedIds,
    missing,
    settings: {
      ...settings,
      injection: {
        ...(settings?.injection ?? {}),
        maxChars: clampInt(recipe.maxChars, { min: RECIPE_LIMITS.maxChars.min, max: RECIPE_LIMITS.maxChars.max, fallback: 1600 }),
        contextualMaxChars: clampInt(recipe.contextualMaxChars, {
          min: RECIPE_LIMITS.contextualMaxChars.min,
          max: RECIPE_LIMITS.contextualMaxChars.max,
          fallback: 800
        })
      },
      overrides
    }
  };
}

export function resolveActiveRecipe(recipesState, standards) {
  const state = recipesState && typeof recipesState === "object" ? recipesState : { activeRecipeId: null, recipes: [] };
  const list = Array.isArray(standards) ? standards : [];
  const activeRecipeId = state.activeRecipeId ?? null;
  const recipe = (state.recipes ?? []).find((item) => item.id === activeRecipeId) ?? null;
  const overlay = recipe
    ? applyRecipeOverlay({ injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 } }, list, recipe)
    : { applied: false, selectedIds: [], missing: [] };
  const missing = overlay.missing;
  const byId = new Map(list.map((standard) => [standard.id, standard]));
  const injectableIds = overlay.applied
    ? overlay.selectedIds.filter((standardId) => agentPromptText(byId.get(standardId)))
    : [];
  const uninjectableCount = overlay.applied ? overlay.selectedIds.length - injectableIds.length : 0;
  let warning = null;
  if (activeRecipeId && !recipe) warning = "当前激活的配方已不存在，已回退为全局注入设置。";
  else if (recipe && !overlay.applied) warning = `配方「${recipe.name}」所选标准都不在当前清单中，已回退为全局注入设置。`;
  else if (recipe && missing.length) warning = `配方「${recipe.name}」有 ${missing.length} 条标准不在当前清单中：${missing.join("、")}。`;
  else if (recipe && uninjectableCount > 0) {
    warning = `配方「${recipe.name}」有 ${uninjectableCount} 条所选标准缺少有效英文 prompt，不会进入自动注入；请补充 prompt 或改选标准。`;
  }
  return {
    recipe,
    applied: overlay.applied,
    selectedIds: overlay.selectedIds,
    missing,
    warning,
    summary: {
      total: (state.recipes ?? []).length,
      activeRecipeId: recipe ? recipe.id : null,
      activeName: recipe?.name ?? null,
      applied: overlay.applied,
      selectedCount: recipe?.standardIds?.length ?? 0,
      // "valid" means a selected rule that can really be injected. Raw
      // selection size stays in selectedCount; legacy prompt-less rules are
      // surfaced through missingPrompt/uninjectableCount and warning.
      validCount: injectableIds.length,
      injectableCount: injectableIds.length,
      uninjectableCount,
      missingCount: missing.length,
      alwaysCount: injectableIds.filter((standardId) => recipe?.layers?.[standardId] === "always").length,
      matchingCount: injectableIds.filter((standardId) => recipe?.layers?.[standardId] === "matching").length,
      maxChars: recipe?.maxChars ?? null,
      contextualMaxChars: recipe?.contextualMaxChars ?? null,
      warning
    }
  };
}

export function promptSettingsForActive(settings, recipesState, standards) {
  const resolved = resolveActiveRecipe(recipesState, standards);
  if (!resolved.applied || !resolved.recipe) {
    return { settings, recipe: null, applied: false, missing: resolved.missing, warning: resolved.warning };
  }
  const overlay = applyRecipeOverlay(settings, standards, resolved.recipe);
  return {
    settings: overlay.settings,
    recipe: resolved.recipe,
    applied: overlay.applied,
    missing: resolved.missing,
    warning: resolved.warning
  };
}

export function previewRecipeDraft(snapshot, settings, draft, cwd = "", { now = Date.now(), existingIds = [], id = null } = {}) {
  const standards = Array.isArray(snapshot?.standards) ? snapshot.standards : [];
  let recipe;
  try {
    recipe = normalizeRecipe(draft, { id, standards, existingIds, now });
  } catch (error) {
    return {
      ok: false,
      error: error?.message ?? String(error),
      text: "",
      chars: 0,
      included: [],
      omitted: [],
      total: 0,
      truncated: false
    };
  }
  const overlay = applyRecipeOverlay(settings, standards, recipe);
  const workspace = normalizeCwd(cwd);
  const combined = renderCombinedPrompt(snapshot, overlay.settings, workspace);
  return {
    ok: true,
    applied: overlay.applied,
    missing: overlay.missing,
    text: combined.text,
    chars: combined.chars,
    maxChars: combined.maxChars,
    included: combined.included,
    omitted: combined.omitted,
    total: combined.total,
    truncated: combined.truncated,
    resident: combined.resident,
    contextual: combined.contextual,
    workspace,
    layerOverrides: Object.entries(recipe.layers).filter(([, layer]) => layer !== "inherit").length,
    recipe: {
      name: recipe.name,
      tone: recipe.tone,
      maxChars: recipe.maxChars,
      contextualMaxChars: recipe.contextualMaxChars
    }
  };
}

export function summarizeRecipes(recipesState, standards) {
  return resolveActiveRecipe(recipesState, standards).summary;
}

export function buildRecipePresets(standards, { now = Date.now() } = {}) {
  const pool = sortStandards((Array.isArray(standards) ? standards : []).filter((standard) => standard.enabled !== false));
  if (!pool.length) return [];
  return RECIPE_PRESETS.map((preset) => {
    let picked;
    if (preset.all) picked = pool;
    else picked = pool.filter((standard) => (standard.tags ?? []).some((tag) => preset.tags.includes(tag)));
    if (!picked.length) picked = pool.filter((standard) => standard.priority === "core");
    if (!picked.length) picked = pool.slice(0, 1);
    const standardIds = picked.map((standard) => standard.id);
    const layers = {};
    for (const standardId of standardIds) {
      if (preset.layers === "always" || preset.layers === "matching") layers[standardId] = preset.layers;
    }
    return {
      key: preset.key,
      name: preset.name,
      description: preset.description,
      tone: preset.tone,
      standardIds,
      layers,
      maxChars: clampInt(preset.maxChars, { min: RECIPE_LIMITS.maxChars.min, max: RECIPE_LIMITS.maxChars.max, fallback: 1600 }),
      contextualMaxChars: clampInt(preset.contextualMaxChars, {
        min: RECIPE_LIMITS.contextualMaxChars.min,
        max: RECIPE_LIMITS.contextualMaxChars.max,
        fallback: 800
      }),
      generatedAt: nowIso(now)
    };
  });
}
