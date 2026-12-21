import test from "node:test";
import assert from "node:assert/strict";
import {
  RECIPE_LIMITS,
  RECIPES_VERSION,
  applyRecipeOverlay,
  buildRecipePresets,
  createEmptyRecipes,
  findRecipeNameConflict,
  makeRecipeId,
  normalizeRecipe,
  normalizeRecipesState,
  previewRecipeDraft,
  promptSettingsForActive,
  resolveActiveRecipe,
  summarizeRecipes
} from "../src/host/recipes.js";
import { normalizeSettings } from "../src/host/core.js";

const NOW = "2026-12-21T09:00:00.000Z";

function makeStandards() {
  return [
    {
      id: "verify-before-delivery",
      title: "交付前验证",
      rule: "每次交付前运行真实测试并保留可回查的证据。",
      prompt: "Run change-relevant checks before claiming done; cite commands and results.",
      priority: "core",
      activation: "always",
      tags: ["验证", "交付"],
      match: { workspaces: [] },
      order: 0
    },
    {
      id: "review-before-merge",
      title: "合入前评审",
      rule: "合入前由独立 reviewer 检查变更与证据，不通过不合并。",
      prompt: "Complete an independent review before merge; report every finding and fix.",
      priority: "recommended",
      activation: "always",
      tags: ["评审", "协作", "质量"],
      match: { workspaces: [] },
      order: 1
    },
    {
      id: "dsh-plugin-boundaries",
      title: "插件边界",
      rule: "插件修改必须遵守 Host 边界与安全策略，不绕过权限校验。",
      prompt: "Install via standard bundles; route UI through RPC; never bypass Host permissions.",
      priority: "recommended",
      activation: "matching",
      tags: ["DSH", "插件", "安全"],
      match: { workspaces: ["dsh-*"] },
      order: 2
    },
    {
      id: "ui-craft-bar",
      title: "界面工艺",
      rule: "界面必须通过双主题与移动端验收，拒绝粗糙的默认样式。",
      prompt: "Prioritize hierarchy and readability; test light, dark, and narrow views with real data.",
      priority: "recommended",
      activation: "manual",
      tags: ["UI", "设计", "动效"],
      match: { workspaces: [] },
      order: 3
    },
    {
      id: "versioned-iterations",
      title: "版本化迭代",
      rule: "每个大版本都要有独立复审与可回查证据，再打 tag 发布。",
      prompt: "Each major version sets acceptance, ships with independent review and evidence, then tags.",
      priority: "recommended",
      activation: "manual",
      tags: ["版本", "发布", "评审"],
      match: { workspaces: [] },
      order: 4
    },
    {
      id: "rollback-before-rollout",
      title: "发布前回滚",
      rule: "上线前先准备可验证的回滚方案，并写明触发条件。",
      prompt: "Define rollback trigger, target version, owner, and restore check before release.",
      priority: "recommended",
      activation: "matching",
      tags: ["发布", "回滚", "变更"],
      match: { workspaces: ["dsh-*"] },
      order: 5
    },
    {
      id: "dependency-upgrade-read-changelog",
      title: "升级先读变更日志",
      rule: "升级依赖前先读 changelog，确认破坏性变更与迁移步骤。",
      prompt: "Read upstream changelogs and migration guides before upgrading; verify small, then merge.",
      priority: "recommended",
      activation: "matching",
      tags: ["依赖", "升级", "变更日志"],
      match: { workspaces: ["**"] },
      order: 6
    }
  ];
}

function makeSnapshot() {
  return {
    schemaVersion: 1,
    seed: false,
    manifest: { name: "Acme 团队规范", version: "1.2.0" },
    manifestSource: "auto",
    standards: makeStandards(),
    treeSha: "abc123",
    revision: "rev123",
    contentRevision: "rev123",
    repository: { owner: "acme", repo: "standards", ref: "main" }
  };
}

function makeSettings(overrides = {}) {
  return normalizeSettings({
    repository: { owner: "acme", repo: "standards", ref: "main" },
    refreshIntervalSeconds: 300,
    paused: false,
    injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 },
    ...overrides
  });
}

function draft(extra = {}) {
  return {
    name: "发版检查",
    description: "发版前的标准集合",
    tone: "amber",
    standardIds: ["verify-before-delivery", "rollback-before-rollout"],
    layers: { "verify-before-delivery": "always", "rollback-before-rollout": "always" },
    maxChars: 2400,
    contextualMaxChars: 300,
    ...extra
  };
}

test("normalizeRecipe validates, cleans and defaults a recipe draft", () => {
  const standards = makeStandards();
  const recipe = normalizeRecipe(
    {
      name: "  发版\u0000检查  ",
      description: "  发版前\n先看这一组  ",
      tone: "amber",
      standardIds: ["verify-before-delivery", "verify-before-delivery", "rollback-before-rollout"],
      layers: { "verify-before-delivery": "always", "rollback-before-rollout": "inherit", "ui-craft-bar": "always", "bad": "always" },
      maxChars: 2400,
      contextualMaxChars: 300,
      createdAt: "2026-12-20T00:00:00.000Z"
    },
    { id: "recipe-release", standards, now: NOW }
  );
  assert.equal(recipe.id, "recipe-release");
  assert.equal(recipe.name, "发版检查");
  assert.equal(recipe.description, "发版前 先看这一组");
  assert.deepEqual(recipe.standardIds, ["verify-before-delivery", "rollback-before-rollout"]);
  assert.deepEqual(recipe.layers, { "verify-before-delivery": "always" });
  assert.equal(recipe.maxChars, 2400);
  assert.equal(recipe.createdAt, "2026-12-20T00:00:00.000Z");
  assert.equal(recipe.updatedAt, NOW);
});

test("normalizeRecipe rejects missing fields and unknown standards on save", () => {
  const standards = makeStandards();
  assert.throws(() => normalizeRecipe({ name: " ", standardIds: ["verify-before-delivery"] }, { standards, now: NOW }), /名字/);
  assert.throws(() => normalizeRecipe({ name: "空配方", standardIds: [] }, { standards, now: NOW }), /至少选择一条标准/);
  assert.throws(
    () => normalizeRecipe({ name: "幽灵", standardIds: ["verify-before-delivery", "ghost-rule"] }, { standards, now: NOW }),
    /不在当前清单/
  );
  const many = Array.from({ length: RECIPE_LIMITS.maxStandards + 1 }, (_, index) => `rule-${index}`);
  assert.throws(() => normalizeRecipe({ name: "太多", standardIds: many }, { now: NOW }), /最多选择/);
});

test("normalizeRecipe clamps budgets, falls back on tone and generates unique ids", () => {
  const tiny = normalizeRecipe({ name: "极简", tone: "neon", standardIds: ["verify-before-delivery"], maxChars: 1, contextualMaxChars: 999999 }, { now: NOW });
  assert.equal(tiny.tone, "violet");
  assert.equal(tiny.maxChars, RECIPE_LIMITS.maxChars.min);
  assert.equal(tiny.contextualMaxChars, RECIPE_LIMITS.contextualMaxChars.max);
  assert.match(tiny.id, /^recipe-[a-f0-9]{8}$/);
  const first = makeRecipeId("同名", [], NOW);
  const second = makeRecipeId("同名", [first], NOW);
  assert.notEqual(first, second);
  assert.ok(second.startsWith("recipe-"));
  assert.ok(second.length <= 63);
});

test("normalizeRecipesState skips malformed recipes, preserves unknown standards and repairs the active pointer", () => {
  const state = normalizeRecipesState(
    {
      version: 1,
      activeRecipeId: "recipe-good",
      recipes: [
        { ...draft(), id: "recipe-good", createdAt: NOW },
        { ...draft(), id: "recipe-good", name: "重复 id" },
        { id: "recipe-bad", name: "", standardIds: [] },
        { ...draft(), id: "recipe-ghost", standardIds: ["deleted-standard"], name: "旧配方" }
      ]
    },
    { now: NOW }
  );
  assert.equal(state.version, RECIPES_VERSION);
  assert.equal(state.recipes.length, 2);
  assert.equal(state.recipes[0].id, "recipe-good");
  assert.equal(state.recipes[1].id, "recipe-ghost");
  assert.deepEqual(state.recipes[1].standardIds, ["deleted-standard"]);
  assert.equal(state.activeRecipeId, "recipe-good");
  const missingActive = normalizeRecipesState({ version: 1, activeRecipeId: "nope", recipes: [state.recipes[0]] }, { now: NOW });
  assert.equal(missingActive.activeRecipeId, null);
  assert.deepEqual(normalizeRecipesState({ version: 99, recipes: [draft()] }, { now: NOW }).recipes, []);
  assert.deepEqual(normalizeRecipe({ name: "x", standardIds: ["verify-before-delivery"], layers: ["bad"] }, { now: NOW }).layers, {});
});

test("findRecipeNameConflict compares trimmed names case-insensitively and can ignore the edited recipe", () => {
  const recipes = [
    { id: "recipe-a", name: "Release Check" },
    { id: "recipe-b", name: "新人上手" }
  ];
  assert.equal(findRecipeNameConflict(recipes, "  release check  ").id, "recipe-a");
  assert.equal(findRecipeNameConflict(recipes, "新人上手", "recipe-b"), null);
  assert.equal(findRecipeNameConflict(recipes, "发版检查"), null);
});

test("applyRecipeOverlay only enables selected standards, applies layer overrides and budgets, and keeps settings immutable", () => {
  const standards = makeStandards().map((standard) => ({ ...standard, enabled: true, effectiveActivation: standard.activation }));
  const settings = makeSettings();
  const recipe = normalizeRecipe(draft({ standardIds: ["verify-before-delivery", "rollback-before-rollout"], layers: { "verify-before-delivery": "always", "rollback-before-rollout": "always" } }), { standards, now: NOW });
  const overlay = applyRecipeOverlay(settings, standards, recipe);
  assert.equal(overlay.applied, true);
  assert.deepEqual(overlay.missing, []);
  assert.equal(overlay.settings.overrides["verify-before-delivery"].enabled, true);
  assert.equal(overlay.settings.overrides["verify-before-delivery"].activation, "always");
  assert.equal(overlay.settings.overrides["rollback-before-rollout"].activation, "always");
  assert.equal(overlay.settings.overrides["ui-craft-bar"].enabled, false);
  assert.equal(overlay.settings.overrides["review-before-merge"].enabled, false);
  assert.equal(overlay.settings.injection.maxChars, 2400);
  assert.equal(overlay.settings.injection.contextualMaxChars, 300);
  assert.equal(settings.injection.maxChars, 1600);
  assert.equal(settings.overrides["ui-craft-bar"], undefined);
});

test("applyRecipeOverlay preserves inherit layers and reports missing standards", () => {
  const standards = makeStandards();
  const settings = makeSettings({ injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 } });
  const recipe = normalizeRecipe(
    { name: "继承层", standardIds: ["verify-before-delivery", "dsh-plugin-boundaries", "ui-craft-bar"], layers: { "dsh-plugin-boundaries": "always" }, maxChars: 1800, contextualMaxChars: 500 },
    { standards, now: NOW }
  );
  const overlay = applyRecipeOverlay(settings, standards, recipe);
  assert.equal(overlay.settings.overrides["verify-before-delivery"].activation, undefined);
  assert.equal(overlay.settings.overrides["dsh-plugin-boundaries"].activation, "always");
  assert.equal(overlay.settings.overrides["ui-craft-bar"].activation, undefined);
  assert.equal(overlay.settings.overrides["review-before-merge"].enabled, false);
  const ghost = applyRecipeOverlay(settings, standards, { ...recipe, standardIds: ["deleted-a", "ui-craft-bar"] });
  assert.deepEqual(ghost.missing, ["deleted-a"]);
  assert.equal(ghost.applied, true);
  const allMissing = applyRecipeOverlay(settings, standards, { ...recipe, standardIds: ["deleted-a"] });
  assert.equal(allMissing.applied, false);
  assert.equal(allMissing.settings, settings);
});

test("resolveActiveRecipe / promptSettingsForActive report applied state, counts and honest fallbacks", () => {
  const standards = makeStandards();
  const recipe = normalizeRecipe(draft(), { id: "recipe-release", standards, now: NOW });
  const state = { version: 1, activeRecipeId: "recipe-release", recipes: [recipe] };
  const resolved = resolveActiveRecipe(state, standards);
  assert.equal(resolved.applied, true);
  assert.equal(resolved.recipe.id, "recipe-release");
  assert.equal(resolved.summary.activeName, "发版检查");
  assert.equal(resolved.summary.selectedCount, 2);
  assert.equal(resolved.summary.validCount, 2);
  assert.equal(resolved.summary.alwaysCount, 2);
  assert.equal(resolved.summary.matchingCount, 0);
  assert.equal(resolved.summary.maxChars, 2400);

  const settings = makeSettings();
  const prompt = promptSettingsForActive(settings, state, standards);
  assert.equal(prompt.applied, true);
  assert.equal(prompt.settings.overrides["ui-craft-bar"].enabled, false);
  const base = promptSettingsForActive(settings, { activeRecipeId: null, recipes: [recipe] }, standards);
  assert.equal(base.applied, false);
  assert.equal(base.settings, settings);
  const ghost = promptSettingsForActive(settings, { activeRecipeId: "recipe-release", recipes: [recipe] }, standards.filter((standard) => standard.id !== "rollback-before-rollout" && standard.id !== "verify-before-delivery"));
  assert.equal(ghost.applied, false);
  assert.equal(ghost.settings, settings);
  assert.match(ghost.warning, /都不在当前清单/);
  assert.equal(summarizeRecipes(state, standards).activeRecipeId, "recipe-release");
  assert.equal(createEmptyRecipes(NOW).activeRecipeId, null);
});

test("previewRecipeDraft renders the real combined prompt for selected standards only", () => {
  const snapshot = makeSnapshot();
  const settings = makeSettings();
  const preview = previewRecipeDraft(snapshot, settings, draft(), "", { now: NOW });
  assert.equal(preview.ok, true);
  assert.equal(preview.applied, true);
  assert.match(preview.text, /## Team Standards · rules rev123/);
  assert.match(preview.text, /Run change-relevant checks before claiming done; cite commands and results\./);
  assert.doesNotMatch(preview.text, /每次交付前运行真实测试/);
  assert.match(preview.text, /verify-before-delivery/);
  assert.match(preview.text, /rollback-before-rollout/);
  assert.doesNotMatch(preview.text, /review-before-merge/);
  assert.doesNotMatch(preview.text, /ui-craft-bar/);
  assert.equal(preview.chars, preview.text.length);
  assert.ok(preview.included.includes("verify-before-delivery"));
  assert.ok(preview.included.includes("rollback-before-rollout"));
  assert.equal(preview.truncated, false);
});

test("previewRecipeDraft respects matching layers and the workspace", () => {
  const snapshot = makeSnapshot();
  const settings = makeSettings();
  const recipe = draft({
    name: "插件开发",
    standardIds: ["verify-before-delivery", "dsh-plugin-boundaries", "ui-craft-bar"],
    layers: { "dsh-plugin-boundaries": "matching", "ui-craft-bar": "always" }
  });
  const outside = previewRecipeDraft(snapshot, settings, recipe, "C:/work/web-app", { now: NOW });
  assert.match(outside.text, /ui-craft-bar/);
  assert.doesNotMatch(outside.text, /dsh-plugin-boundaries/);
  const inside = previewRecipeDraft(snapshot, settings, recipe, "D:/work/dsh-tools", { now: NOW });
  assert.match(inside.text, /dsh-plugin-boundaries/);
  assert.match(inside.contextual.text, /dsh-plugin-boundaries/);
  assert.ok(inside.contextual.included.includes("dsh-plugin-boundaries"));
});

test("previewRecipeDraft reports validation errors and respects tiny budgets without mutating settings", () => {
  const snapshot = makeSnapshot();
  const settings = makeSettings();
  const bad = previewRecipeDraft(snapshot, settings, { name: "", standardIds: [] }, "", { now: NOW });
  assert.equal(bad.ok, false);
  assert.match(bad.error, /名字/);
  assert.equal(bad.text, "");
  const tiny = draft({ maxChars: 160, contextualMaxChars: 80, standardIds: ["verify-before-delivery", "review-before-merge", "ui-craft-bar", "versioned-iterations"], layers: { "ui-craft-bar": "always", "versioned-iterations": "always" } });
  const preview = previewRecipeDraft(snapshot, settings, tiny, "", { now: NOW });
  assert.equal(preview.ok, true);
  assert.equal(preview.truncated, true);
  assert.ok(preview.omitted.length >= 1);
  assert.ok(preview.chars <= 240);
  assert.equal(settings.injection.maxChars, 1600);
});

test("recipe presets derive focused starter recipes from live metadata", () => {
  const presets = buildRecipePresets(makeStandards(), { now: NOW });
  assert.equal(presets.length, 3);
  const byKey = Object.fromEntries(presets.map((preset) => [preset.key, preset]));
  assert.equal(byKey.newbie.name, "新人上手");
  assert.equal(byKey.newbie.standardIds.length, 7);
  assert.deepEqual(byKey.newbie.layers, {});
  assert.equal(byKey.release.name, "发版检查");
  for (const id of ["verify-before-delivery", "versioned-iterations", "rollback-before-rollout", "dependency-upgrade-read-changelog"]) {
    assert.ok(byKey.release.standardIds.includes(id), `release should include ${id}`);
  }
  assert.equal(byKey.release.standardIds.includes("ui-craft-bar"), false);
  assert.equal(byKey.release.layers["versioned-iterations"], "always");
  assert.equal(byKey.review.name, "代码审查");
  assert.ok(byKey.review.standardIds.includes("review-before-merge"));
  assert.ok(byKey.review.standardIds.includes("dsh-plugin-boundaries"));
  assert.equal(byKey.review.layers["review-before-merge"], "always");
  assert.deepEqual(buildRecipePresets([], { now: NOW }), []);
  const onlyCore = buildRecipePresets([{ id: "core-only", title: "核心", rule: "x", priority: "core", activation: "always", tags: [], order: 0 }], { now: NOW });
  assert.deepEqual(onlyCore[1].standardIds, ["core-only"]);
});
