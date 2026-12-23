import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";
import { RECIPE_LIMITS } from "../src/host/recipes.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const CWD = "D:\\work\\alpha\\service";

class MemoryStore {
  constructor() {
    this.state = null;
    this.history = null;
    this.insights = null;
    this.recipes = null;
    this.stateWrites = 0;
    this.insightsWrites = 0;
    this.recipesWrites = 0;
    this.corruptRecipes = false;
    this.recipeWriteHook = null;
    this.statePath = "memory://state.json";
    this.insightsPath = "memory://insights.json";
    this.recipesPath = "memory://recipes.json";
  }
  async ensure() {}
  async readState() {
    return this.state ? JSON.parse(JSON.stringify(this.state)) : null;
  }
  async writeState(state) {
    this.state = JSON.parse(JSON.stringify(state));
    this.stateWrites += 1;
  }
  async loadSeed() {
    return null;
  }
  async readHistory() {
    return this.history ? JSON.parse(JSON.stringify(this.history)) : null;
  }
  async writeHistory(entries) {
    this.history = JSON.parse(JSON.stringify(entries));
  }
  async readInsights() {
    return this.insights ? JSON.parse(JSON.stringify(this.insights)) : null;
  }
  async writeInsights(insights) {
    this.insights = JSON.parse(JSON.stringify({ version: 1, savedAt: "2026-12-21T09:00:00.000Z", insights }));
    this.insightsWrites += 1;
  }
  async readRecipes() {
    if (this.corruptRecipes) return { __corrupt: "bad json", __backup: "memory://recipes.corrupt-1.json" };
    return this.recipes ? JSON.parse(JSON.stringify(this.recipes)) : null;
  }
  async writeRecipes(state) {
    const copy = JSON.parse(JSON.stringify(state));
    if (this.recipeWriteHook) await this.recipeWriteHook(copy);
    this.recipes = copy;
    this.recipesWrites += 1;
  }
}

function standardMd({ id, title, rule, activation = "always", tags = [], workspaces = [] }) {
  return [
    "---",
    `id: ${JSON.stringify(id)}`,
    `title: ${JSON.stringify(title)}`,
    'summary: "Rule summary"',
    'category: "ops"',
    'priority: "core"',
    'owner: "platform"',
    `activation: ${JSON.stringify(activation)}`,
    `tags: ${JSON.stringify(tags)}`,
    'version: "1"',
    'updated: "2026-12-21"',
    "match:",
    "  workspaces:",
    ...(workspaces.length ? workspaces.map((workspace) => `    - ${JSON.stringify(workspace)}`) : ["    []"]),
    "checks:",
    '  - "check one"',
    `rule: ${JSON.stringify(rule)}`,
    `prompt: ${JSON.stringify(`Follow ${id}: ${rule}`)}`,
    "---",
    "",
    `# ${title}`,
    "",
    "Details.",
    ""
  ].join("\n");
}

const files = {
  ".onboard-sync.json": JSON.stringify({
    name: "Recipe Fixture",
    version: "1.0.0",
    standards: [{ file: "standards/rule-a.md" }, { file: "standards/rule-b.md" }, { file: "standards/rule-c.md" }]
  }),
  "standards/rule-a.md": standardMd({ id: "rule-a", title: "Rule A", rule: "Always run tests.", tags: ["release"] }),
  "standards/rule-b.md": standardMd({
    id: "rule-b",
    title: "Rule B",
    rule: "Always write a rollback plan.",
    activation: "manual",
    tags: ["review"]
  }),
  "standards/rule-c.md": standardMd({
    id: "rule-c",
    title: "Rule C",
    rule: "Check this service's release notes.",
    activation: "matching",
    tags: ["release"],
    workspaces: ["service"]
  })
};
const snapshot = buildSnapshotFromFiles({ files, repository: repoA, treeSha: "b".repeat(8) });
const silentLogger = { warn() {}, error() {}, info() {} };

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

async function setup({ store = new MemoryStore(), corrupt = false } = {}) {
  store.corruptRecipes = corrupt;
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await host.init();
  host.cache = {
    ...clone(snapshot),
    repositoryKey: "acme/alpha@main",
    seed: false,
    sourceUrl: "https://github.com/acme/alpha"
  };
  return { host, store };
}

function draft(overrides = {}) {
  return {
    name: "发版检查",
    description: "发布前只带必要规则。",
    tone: "amber",
    standardIds: ["rule-a", "rule-b"],
    layers: { "rule-b": "always" },
    maxChars: 2000,
    contextualMaxChars: 300,
    ...overrides
  };
}

test("active recipe overlays only automatic injection; global settings and tools stay intact", async () => {
  const { host, store } = await setup();
  assert.deepEqual(host.recipes, { version: 1, savedAt: host.recipes.savedAt, activeRecipeId: null, recipes: [] });
  const empty = host.getStatus();
  assert.equal(empty.recipe.applied, false);
  assert.equal(empty.recipe.total, 0);
  assert.equal(empty.recipe.effectiveCounts, null);
  assert.equal(empty.injection.enabled, true);
  assert.equal(empty.counts.enabled, 3);
  const baseline = host.preview(CWD);
  assert.equal(baseline.recipe.applied, false);
  assert.match(baseline.combined, /Always run tests/);
  assert.match(baseline.combined, /release notes/);
  assert.equal(baseline.combined.includes("Always write a rollback plan"), false);

  const saved = await host.recipeSave({ recipe: draft() });
  assert.equal(saved.recipe.total, 1);
  assert.equal(saved.recipe.applied, false);
  const [recipe] = host.recipes.recipes;
  assert.equal(recipe.name, "发版检查");
  assert.equal(recipe.standardIds.length, 2);
  assert.equal(recipe.layers["rule-b"], "always");
  assert.equal(store.recipesWrites, 1);
  assert.ok(host.activity.some((item) => item.kind === "recipe" && /已创建/.test(item.message)));
  assert.equal(saved.settings.injection.maxChars, 1600, "saving a recipe never mutates global settings");
  assert.equal(saved.recipe.applied, false);
  const stillBaseline = host.preview(CWD);
  assert.equal(stillBaseline.combined, baseline.combined, "inactive recipe must not change prompt");

  const active = await host.recipeActivate({ id: recipe.id });
  assert.equal(active.recipe.applied, true);
  assert.equal(active.recipe.activeName, "发版检查");
  assert.equal(active.recipe.selectedCount, 2);
  assert.equal(active.recipe.validCount, 2);
  assert.equal(active.recipe.alwaysCount, 1, "only explicit layer overrides are counted; inherit is reported separately");
  assert.equal(active.recipe.maxChars, 2000);
  assert.equal(active.recipe.contextualMaxChars, 300);
  assert.equal(active.recipe.effectiveCounts.total, 3);
  assert.equal(active.recipe.effectiveCounts.enabled, 2);
  assert.equal(active.recipe.effectiveCounts.always, 2);
  assert.equal(active.recipe.effectiveCounts.manual, 0);
  assert.equal(active.recipe.effectiveCounts.disabled, 1);
  assert.equal(active.counts.enabled, 3, "global counts still describe the full working copy");
  assert.equal(active.settings.injection.maxChars, 1600);
  assert.equal(active.injection.enabled, true);
  assert.equal(active.injection.resident.maxChars, 2000);
  assert.equal(active.injection.activeSessions.length, 0);
  assert.equal(active.injection.contextualRules.length, 0, "recipe narrows contextual rules to its selection");
  assert.match(active.injection.all, /Always write a rollback plan/, "global standard text remains available for tools");
  assert.equal(host.settings.overrides["rule-c"], undefined);
  assert.equal(host.toolList({}).count, 3, "on-demand tools keep the full catalog");
  assert.equal(host.toolGet({ id: "rule-b" }).id, "rule-b");
  assert.equal(host.toolGet({ id: "rule-c" }).id, "rule-c");

  const preview = host.preview(CWD);
  assert.equal(preview.recipe.applied, true);
  assert.equal(preview.recipe.activeName, "发版检查");
  assert.match(preview.combined, /Always run tests/);
  assert.match(preview.combined, /Always write a rollback plan/);
  assert.equal(preview.combined.includes("release notes"), false, "standard disabled by recipe is not injected");
  assert.equal(preview.resident.maxChars, 2000);
  assert.equal(preview.contextual.maxChars, 300);
  assert.equal(host.insights.totals.promptRenders, 0, "preview is not a real injection");

  const injected = host.renderPromptForContext({ session: { header: { cwd: CWD } } });
  assert.equal(injected, preview.combined);
  assert.equal(host.insights.totals.promptRenders, 1);
  assert.equal(host.insights.standards["rule-a"].injections, 1);
  assert.equal(host.insights.standards["rule-b"].injections, 1);
  assert.equal(host.insights.standards["rule-c"]?.injections ?? 0, 0);
  assert.deepEqual(host.insights.recent[0].ids.sort(), ["rule-a", "rule-b"]);
  assert.equal(host.insights.totals.promptChars, preview.chars);

  const info = host.getInjectionInfo();
  assert.equal(info.resident.maxChars, 2000);
  assert.equal(info.contextualRules.length, 0);
  assert.match(info.all, /Always write a rollback plan/);

  const delivery = host.deliveryReport();
  assert.equal(delivery.report.version, "11.0.0");
  assert.equal(delivery.report.recipes.activeName, "发版检查");
  assert.deepEqual(delivery.report.standards, { total: 3, enabled: 2, always: 2, matching: 0, manual: 0 });
  assert.deepEqual(delivery.report.injection.budget, { maxChars: 2000, contextualMaxChars: 300 });
  assert.ok(delivery.report.insights, "delivery report carries the local insight summary");
  assert.match(delivery.markdown, /发版检查/);
  assert.equal(host.insights.totals.promptRenders, 1, "building a report never counts as an injection");
  const underRecipe = host.insightsAnalysis();
  assert.equal(underRecipe.coverage.total, 3, "insight coverage follows the standards in effect under the active recipe");
  assert.equal(underRecipe.coverage.active, 2, "only standards injected by the recipe count as covered");
  assert.equal(underRecipe.coverage.disabled, 1, "standards outside the recipe are reported as disabled, not as silent");
  assert.equal(underRecipe.coverage.silent, 0);

  // A restart must restore both the recipe book and the active overlay.
  await host.persist();
  await host.stop();
  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await restarted.init();
  assert.equal(restarted.recipes.activeRecipeId, recipe.id);
  assert.equal(restarted.recipes.recipes.length, 1);
  assert.equal(restarted.getStatus().recipe.applied, true);
  assert.equal(restarted.getStatus().injection.resident.maxChars, 2000);
  assert.equal(restarted.preview(CWD).combined, preview.combined);

  const off = await restarted.recipeActivate({ id: null });
  assert.equal(off.recipe.applied, false);
  assert.equal(off.recipe.activeRecipeId, null);
  assert.equal(off.recipe.effectiveCounts, null);
  assert.equal(off.injection.resident.maxChars, 1600);
  assert.ok(off.injection.contextualRules.some((rule) => rule.id === "rule-c"));
  assert.match(restarted.preview(CWD).combined, /release notes/);
  assert.equal(off.counts.enabled, 3);
});

test("recipe validation: name conflicts, unknown standards, limits, update timestamps and deletion", async () => {
  const { host } = await setup();
  await assert.rejects(() => host.recipeSave({ recipe: draft({ name: "" }) }), /起个名字/);
  await assert.rejects(() => host.recipeSave({ recipe: draft({ standardIds: [] }) }), /至少选择一条/);
  await assert.rejects(() => host.recipeSave({ recipe: draft({ standardIds: ["ghost-standard"] }) }), /不在当前清单/);
  await assert.rejects(() => host.recipeSave({ recipe: draft({ standardIds: Array.from({ length: 40 }, (_, i) => `rule-${i}`) }) }), /最多选择 32/);
  await assert.rejects(() => host.recipeActivate({ id: "recipe-missing" }), /找不到该场景配方/);
  await assert.rejects(() => host.recipeActivate({}), /缺少场景配方 id/);
  await assert.rejects(() => host.recipeDelete({ id: "recipe-missing" }), /找不到该场景配方/);
  assert.equal(host.recipes.recipes.length, 0, "failed mutations never persist partial recipes");

  const first = await host.recipeSave({ recipe: draft() });
  const created = first.recipe;
  assert.equal(created.total, 1);
  await assert.rejects(() => host.recipeSave({ recipe: draft({ name: "  发版检查  " }) }), /同名场景配方/);
  const second = await host.recipeSave({ recipe: draft({ name: "代码审查", standardIds: ["rule-b"], layers: {} }) });
  assert.equal(second.recipe.total, 2);
  const firstRecipe = host.recipes.recipes[0];
  const createdAt = firstRecipe.createdAt;
  await new Promise((resolve) => setTimeout(resolve, 8));
  const updatedSnapshot = await host.recipeSave({
    recipe: { ...firstRecipe, name: "发版检查 v2", description: "updated" }
  });
  assert.equal(updatedSnapshot.recipe.total, 2, "editing does not create a duplicate");
  const updated = host.recipes.recipes.find((recipe) => recipe.id === firstRecipe.id);
  assert.equal(updated.name, "发版检查 v2");
  assert.equal(updated.createdAt, createdAt, "createdAt survives edits");
  assert.ok(Date.parse(updated.updatedAt) >= Date.parse(firstRecipe.updatedAt));
  assert.equal(updated.standardIds.length, 2);

  // Deleting the active recipe falls back to global settings and clears the pointer.
  await host.recipeActivate({ id: updated.id });
  assert.equal(host.getStatus().recipe.applied, true);
  const afterDelete = await host.recipeDelete({ id: updated.id });
  assert.equal(afterDelete.recipe.total, 1);
  assert.equal(afterDelete.recipe.applied, false);
  assert.equal(afterDelete.recipe.activeRecipeId, null);
  assert.equal(host.recipes.activeRecipeId, null);
  assert.equal(afterDelete.injection.resident.maxChars, 1600);
  assert.ok(host.activity.some((item) => item.kind === "recipe" && /已删除/.test(item.message)));

  // The 12-recipe cap rejects the 13th without corrupting existing entries.
  for (let index = 0; host.recipes.recipes.length < RECIPE_LIMITS.maxRecipes; index += 1) {
    await host.recipeSave({ recipe: draft({ name: `配方 ${index + 1}`, standardIds: ["rule-a"], layers: {} }) });
  }
  assert.equal(host.recipes.recipes.length, 12);
  await assert.rejects(() => host.recipeSave({ recipe: draft({ name: "超限配方" }) }), /最多保存 12 个场景配方/);
  assert.equal(host.recipes.recipes.length, 12);
});

test("recipe preview is side-effect free; partial or total missing standards fall back honestly", async () => {
  const { host, store } = await setup();
  const preview = host.recipePreview({ draft: draft({ name: "草稿配方" }), cwd: CWD });
  assert.equal(preview.ok, true);
  assert.match(preview.text, /Always run tests/);
  assert.match(preview.text, /Always write a rollback plan/);
  assert.equal(preview.text.includes("release notes"), false);
  assert.equal(preview.maxChars, 2300, "preview reports the combined resident + contextual budget");
  assert.equal(preview.recipe.name, "草稿配方");
  assert.equal(preview.resident.maxChars, 2000);
  assert.equal(host.recipes.recipes.length, 0, "preview never stores the draft");
  assert.equal(store.recipesWrites, 0);
  assert.equal(host.insights.totals.promptRenders, 0);

  const invalid = host.recipePreview({ draft: draft({ name: "", standardIds: [] }) });
  assert.equal(invalid.ok, false);
  assert.match(invalid.error, /起个名字|至少选择一条/);
  assert.equal(invalid.text, "");
  const ghost = host.recipePreview({ draft: draft({ standardIds: ["missing", "rule-a"] }) });
  assert.equal(ghost.ok, false, "preview validates against the live catalog just like save does");
  assert.match(ghost.error, /不在当前清单/);
  assert.equal(ghost.text, "");
  assert.equal(host.recipes.recipes.length, 0);

  await host.recipeSave({ recipe: draft() });
  const saved = await host.recipeActivate({ id: host.recipes.recipes[0].id });
  assert.equal(saved.recipe.applied, true);
  const full = host.cache.standards;
  // Removing one selected standard keeps the overlay active and surfaces a warning.
  host.cache = { ...host.cache, standards: full.filter((standard) => standard.id !== "rule-b") };
  const partial = host.getStatus();
  assert.equal(partial.recipe.applied, true);
  assert.equal(partial.recipe.missingCount, 1);
  assert.equal(partial.recipe.validCount, 1);
  assert.match(partial.recipe.warning, /有 1 条标准不在当前清单中/);
  assert.equal(partial.recipe.effectiveCounts.enabled, 1);
  assert.match(host.preview(CWD).combined, /Always run tests/);
  assert.equal(host.preview(CWD).combined.includes("Always write a rollback plan"), false);
  // Removing every selected standard falls back to the global prompt, not an empty one.
  host.cache = { ...host.cache, standards: full.filter((standard) => standard.id === "rule-c") };
  const missing = host.getStatus();
  assert.equal(missing.recipe.applied, false);
  assert.equal(missing.recipe.missingCount, 2);
  assert.match(missing.recipe.warning, /都不在当前清单中/);
  assert.equal(missing.recipe.effectiveCounts, null);
  assert.match(host.preview(CWD).combined, /release notes/, "fallback uses global settings and keeps matching rules");
  assert.equal(host.getInjectionInfo().resident.maxChars, missing.settings.injection.maxChars);
  assert.equal(host.deliveryReport().report.standards.enabled, 1, "report follows effective fallback state");

  store.corruptRecipes = true;
  const corrupt = new OnboardHost({
    root: "memory://root2",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await corrupt.init();
  assert.equal(corrupt.recipes.recipes.length, 0);
  assert.ok(corrupt.activity.some((item) => item.kind === "error" && /场景配方文件损坏/.test(item.message)));
  await corrupt.stop();
});

test("recipe write failures roll back memory, activity and disk together", async () => {
  const { host, store } = await setup();
  await host.recipeSave({ recipe: draft({ name: "已存在", standardIds: ["rule-a"], layers: {} }) });
  await host.recipeSave({ recipe: draft({ name: "另一份", standardIds: ["rule-b"], layers: {} }) });
  const firstId = host.recipes.recipes[0].id;
  const secondId = host.recipes.recipes[1].id;
  await host.recipeActivate({ id: firstId });

  const memoryBefore = clone(host.recipes);
  const diskBefore = clone(store.recipes);
  const activityBefore = host.activity.length;
  const successBefore = host.activity.filter((item) => item.kind === "recipe").length;
  const writesBefore = store.recipesWrites;
  store.recipeWriteHook = async () => {
    throw new Error("EACCES: simulated recipes.json write failure");
  };

  // Save failure: the book stays on the old snapshot and the activity log
  // records an explicit error (never a success).
  await assert.rejects(
    () => host.recipeSave({ recipe: draft({ name: "写入失败的新配方", standardIds: ["rule-a"], layers: {} }) }),
    /simulated recipes\.json write failure/
  );
  assert.deepEqual(host.recipes, memoryBefore, "failed save leaves live recipes untouched");
  assert.deepEqual(store.recipes, diskBefore);
  assert.equal(host.activity.length, activityBefore + 1, "failed save logs exactly one error activity");
  assert.equal(host.activity[0].kind, "error");
  assert.match(host.activity[0].message, /保存场景配方「写入失败的新配方」失败：EACCES: simulated recipes\.json write failure/);
  assert.equal(host.activity.filter((item) => item.kind === "recipe").length, successBefore, "failed save logs no recipe success activity");
  assert.equal(host.getStatus().recipe.total, 2);
  assert.equal(host.getStatus().recipe.activeName, "已存在");
  assert.equal(store.recipesWrites, writesBefore);

  // Activate failure: the previous active recipe stays in charge.
  await assert.rejects(() => host.recipeActivate({ id: secondId }), /simulated recipes\.json write failure/);
  assert.deepEqual(host.recipes, memoryBefore);
  assert.deepEqual(store.recipes, diskBefore);
  assert.equal(host.recipes.activeRecipeId, firstId);
  assert.equal(host.getStatus().recipe.activeName, "已存在");
  assert.equal(host.activity.length, activityBefore + 2);
  assert.equal(host.activity[0].kind, "error");
  assert.match(host.activity[0].message, /激活场景配方「另一份」失败/);
  assert.equal(host.activity.filter((item) => item.kind === "recipe").length, successBefore);
  assert.equal(store.recipesWrites, writesBefore);

  // Delete failure: the recipe is not reported deleted while it is still on disk.
  await assert.rejects(() => host.recipeDelete({ id: secondId }), /simulated recipes\.json write failure/);
  assert.deepEqual(host.recipes, memoryBefore);
  assert.deepEqual(store.recipes, diskBefore);
  assert.equal(host.recipes.recipes.some((recipe) => recipe.id === secondId), true);
  assert.equal(host.recipes.activeRecipeId, firstId);
  assert.equal(host.activity.length, activityBefore + 3);
  assert.equal(host.activity[0].kind, "error");
  assert.match(host.activity[0].message, /删除场景配方「另一份」失败/);
  assert.equal(host.activity.filter((item) => item.kind === "recipe").length, successBefore);
  assert.equal(store.recipesWrites, writesBefore);

  // The next unrelated successful write must not smuggle a failed mutation in.
  store.recipeWriteHook = null;
  await host.recipeSave({ recipe: draft({ name: "后续正常写入", standardIds: ["rule-a"], layers: {} }) });
  assert.equal(store.recipesWrites, writesBefore + 1);
  assert.deepEqual(store.recipes.recipes.map((recipe) => recipe.name), ["已存在", "另一份", "后续正常写入"]);
  assert.equal(store.recipes.activeRecipeId, firstId);
  assert.equal(host.recipes.recipes.some((recipe) => recipe.name === "写入失败的新配方"), false);

  // A restart reads only the committed state: nothing resurrects or switches.
  await host.persist();
  const restarted = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: {},
    logger: silentLogger,
    autoRefresh: false
  });
  await restarted.init();
  assert.deepEqual(restarted.recipes.recipes.map((recipe) => recipe.name), ["已存在", "另一份", "后续正常写入"]);
  assert.equal(restarted.recipes.activeRecipeId, firstId);
  assert.equal(restarted.getStatus().recipe.activeName, "已存在");
  assert.equal(restarted.getStatus().recipe.applied, true);
  await restarted.stop();
  await host.stop();
});

test("recipe writes are serialized and stop() waits for an in-flight write", async () => {
  const { host, store } = await setup();
  let releaseFirst;
  let firstStartedResolve;
  const firstStarted = new Promise((resolve) => { firstStartedResolve = resolve; });
  const gate = new Promise((resolve) => { releaseFirst = resolve; });
  const events = [];
  let hookCalls = 0;
  store.recipeWriteHook = async (snapshot) => {
    hookCalls += 1;
    const call = hookCalls;
    events.push(`start${call}:${snapshot.recipes.map((recipe) => recipe.name).join(",")}`);
    if (call === 1) {
      firstStartedResolve();
      await gate;
      events.push("release1");
    }
    events.push(`end${call}`);
  };

  const firstSave = host.recipeSave({ recipe: draft({ name: "串行一", standardIds: ["rule-a"], layers: {} }) });
  await firstStarted;
  const secondSave = host.recipeSave({ recipe: draft({ name: "串行二", standardIds: ["rule-b"], layers: {} }) });
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal(hookCalls, 1, "the second write must not start before the first finishes");
  assert.deepEqual(events, ["start1:串行一"], "first write is still in flight");
  assert.equal(host.recipes.recipes.length, 0, "memory is only committed after its own disk write");
  releaseFirst();
  await Promise.all([firstSave, secondSave]);
  assert.equal(hookCalls, 2);
  assert.deepEqual(events, ["start1:串行一", "release1", "end1", "start2:串行一,串行二", "end2"]);
  assert.deepEqual(store.recipes.recipes.map((recipe) => recipe.name), ["串行一", "串行二"]);
  assert.deepEqual(host.recipes.recipes.map((recipe) => recipe.name), ["串行一", "串行二"]);
  await host.stop();

  const second = await setup();
  let releaseSlow;
  let slowStartedResolve;
  const slowStarted = new Promise((resolve) => { slowStartedResolve = resolve; });
  const slowGate = new Promise((resolve) => { releaseSlow = resolve; });
  second.store.recipeWriteHook = async () => {
    slowStartedResolve();
    await slowGate;
  };
  const pendingSave = second.host.recipeSave({ recipe: draft({ name: "慢写配方", standardIds: ["rule-a"], layers: {} }) });
  await slowStarted;
  let stopSettled = false;
  const pendingStop = second.host.stop().then(() => { stopSettled = true; });
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal(stopSettled, false, "stop() must wait for the in-flight recipe write");
  releaseSlow();
  await pendingSave;
  await pendingStop;
  assert.equal(stopSettled, true);
  assert.deepEqual(second.store.recipes.recipes.map((recipe) => recipe.name), ["慢写配方"]);
  assert.deepEqual(second.host.recipes.recipes.map((recipe) => recipe.name), ["慢写配方"]);
});

test("R16: selected standards without an English prompt are reported but never counted as injectable", async () => {
  const { host } = await setup();
  host.cache.standards = host.cache.standards.map((standard) =>
    standard.id === "rule-b" ? { ...standard, prompt: "" } : standard
  );
  const saved = await host.recipeSave({
    recipe: draft({ name: "含缺 prompt 标准", standardIds: ["rule-a", "rule-b"], layers: {} })
  });
  assert.equal(saved.recipe.total, 1);
  const active = await host.recipeActivate({ id: host.recipes.recipes[0].id });
  const recipe = active.recipe;
  assert.equal(recipe.selectedCount, 2);
  assert.equal(recipe.validCount, 1, "only the prompt-capable selected standard is valid for auto injection");
  assert.equal(recipe.injectableCount, 1);
  assert.equal(recipe.uninjectableCount, 1);
  assert.equal(recipe.alwaysCount, 0, "explicit override count stays raw; effective overlay lanes are below");
  assert.equal(recipe.matchingCount, 0);
  assert.match(recipe.warning, /1 条所选标准缺少有效英文 prompt/);
  assert.equal(recipe.effectiveCounts.enabled, 2, "raw enabled stays visible");
  assert.equal(recipe.effectiveCounts.injectable, 1);
  assert.equal(recipe.effectiveCounts.missingPrompt, 1);
  assert.equal(recipe.effectiveCounts.always, 1);
  assert.equal(recipe.effectiveCounts.matching, 0);
  assert.equal(recipe.effectiveCounts.manual, 0);
  const preview = host.preview(CWD);
  assert.match(preview.combined, /Follow rule-a/);
  assert.equal(preview.combined.includes("Follow rule-b"), false);
  const delivery = host.deliveryReport();
  assert.notEqual(delivery.report.verdict.level, "ready", "a promptless selection can never produce a ready report");
  assert.equal(delivery.report.verdict.level, "blocked", "the bare test host is unmounted, so an unrelated blocker stays honest");
  assert.equal(delivery.report.guide.complete, false);
  assert.equal(delivery.report.checklist.find((item) => item.key === "recipe").tone, "warn");
  assert.equal(delivery.report.recipes.injectableCount, 1);
  assert.equal(delivery.report.recipes.alwaysCount, 1, "effective inherited lane still shows in the report");
  assert.match(delivery.report.checklist.find((item) => item.key === "recipe").detail, /有效英文 prompt/);
  assert.doesNotMatch(delivery.markdown, /四步接入已全部完成/);
  assert.equal(host.toolGet({ id: "rule-b" }).id, "rule-b", "promptless rules remain readable through tools");
});

test("R16: a recipe selecting only promptless rules produces no injectable lane and is never ready", async () => {
  const { host } = await setup();
  host.cache.standards = host.cache.standards.map((standard) =>
    standard.id === "rule-b" ? { ...standard, prompt: "" } : standard
  );
  const saved = await host.recipeSave({
    recipe: draft({ name: "全缺提示词", standardIds: ["rule-b"], layers: { "rule-b": "always" } })
  });
  assert.equal(saved.recipe.total, 1);
  const active = await host.recipeActivate({ id: host.recipes.recipes[0].id });
  const recipe = active.recipe;
  assert.equal(recipe.selectedCount, 1);
  assert.equal(recipe.validCount, 0);
  assert.equal(recipe.injectableCount, 0);
  assert.equal(recipe.uninjectableCount, 1);
  assert.equal(recipe.alwaysCount, 0);
  assert.match(recipe.warning, /1 条所选标准缺少有效英文 prompt/);
  assert.equal(recipe.effectiveCounts.enabled, 1);
  assert.equal(recipe.effectiveCounts.injectable, 0);
  assert.equal(recipe.effectiveCounts.always, 0);
  assert.equal(recipe.effectiveCounts.matching, 0);
  assert.equal(recipe.effectiveCounts.manual, 0);
  assert.equal(recipe.effectiveCounts.missingPrompt, 1);
  const preview = host.preview(CWD);
  assert.equal(preview.combined.includes("Follow rule-b"), false);
  assert.equal(host.toolList({}).count, 3, "the full catalog remains tool-listable");
  assert.equal(host.toolGet({ id: "rule-b" }).id, "rule-b", "promptless rules remain readable through tools");
  const delivery = host.deliveryReport();
  assert.notEqual(delivery.report.verdict.level, "ready");
  assert.equal(delivery.report.verdict.level, "blocked");
  assert.equal(delivery.report.guide.complete, false);
  assert.equal(delivery.report.checklist.find((item) => item.key === "recipe").tone, "warn");
  assert.match(delivery.report.checklist.find((item) => item.key === "recipe").detail, /有效英文 prompt/);
  assert.equal(delivery.report.recipes.injectableCount, 0);
  assert.doesNotMatch(delivery.markdown, /可以交付|四步接入已全部完成/);
});
