import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSnapshotFromFiles,
  normalizeSettings,
  renderCombinedPrompt,
  renderContextualPrompt,
  renderResidentPrompt,
  searchStandards,
  standardMatchesQuery
} from "../src/host/core.js";

const repo = { owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "main" };

function md({ id, title, rule, prompt = `Apply ${id} as written.`, activation = "manual", priority = "recommended", extra = "", body = "Body text.", tags = "[alpha]" }) {
  return `---
id: ${id}
title: ${title}
summary: Summary for ${title}
category: Test
priority: ${priority}
activation: ${activation}
owner: team
tags: ${tags}
prompt: ${JSON.stringify(prompt)}
rule: ${JSON.stringify(rule)}
${extra}---
# ${title}

${body}`;
}

function fixture() {
  return {
    ".onboard-sync.json": JSON.stringify({
      schemaVersion: 1,
      name: "Fixture Team",
      version: "1.2.0",
      standards: [
        { file: "standards/alpha.md" },
        { file: "standards/beta.md" },
        { file: "standards/gamma.md" },
        { file: "standards/retry.md" }
      ]
    }),
    "standards/alpha.md": md({ id: "alpha", title: "Alpha 核心", prompt: "Always do alpha first.", rule: "Always do alpha first.", activation: "always", priority: "core" }),
    "standards/beta.md": md({ id: "beta", title: "Beta 可选", prompt: "Consider beta when stuck.", rule: "Consider beta when stuck.", activation: "always", priority: "optional" }),
    "standards/retry.md": md({ id: "retry", title: "Delivery 交付验证", prompt: "Run checks before delivery; never skip them.", rule: "交付前必须运行测试并记录结果。", activation: "always", priority: "recommended", body: "When a network call fails, retry with exponential backoff. Run checks before delivery. 交付前先验证，不要跳过检查。" }),
    "standards/gamma.md": md({
      id: "gamma-project",
      title: "Gamma 项目规范",
      prompt: "Use gamma conventions in matching workspaces.",
      rule: "Use the gamma conventions in matching workspaces.",
      activation: "matching",
      extra: 'match:\n  workspaces: ["dsh-*", "**/agent working/**"]\n'
    })
  };
}

function build(extraFiles = {}, treeSha = "abcdef1234567890") {
  return buildSnapshotFromFiles({ files: { ...fixture(), ...extraFiles }, repository: repo, treeSha });
}

test("combined prompt has one header, one footer, resident rules before contextual rules", () => {
  const snapshot = build();
  const settings = normalizeSettings({ injection: { maxChars: 900, contextualMaxChars: 500 } });
  const result = renderCombinedPrompt(snapshot, settings, "D:\\agent working\\dsh-onboard-sync");
  assert.equal(result.text.split("## Team Standards").length - 1, 1);
  assert.equal(result.text.split("Details: onboard_get(id). Index: onboard_list.").length - 1, 1);
  assert.deepEqual(result.resident.included, ["alpha", "retry", "beta"]);
  assert.deepEqual(result.contextual.included, ["gamma-project"]);
  assert.deepEqual(result.included, ["alpha", "retry", "beta", "gamma-project"]);
  assert.ok(result.text.indexOf("[core] alpha") < result.text.indexOf("[rec] retry"));
  assert.ok(result.text.indexOf("[rec] retry") < result.text.indexOf("[opt] beta"));
  assert.ok(result.text.indexOf("[opt] beta") < result.text.indexOf("[rec] gamma-project"));
  assert.equal(result.chars, result.text.length);
  assert.ok(result.text.length <= 1400);
  assert.ok(result.resident.text.includes("Details: onboard_get(id). Index: onboard_list."));
  assert.ok(!result.contextual.text.includes("## Team Standards · rules"));
  assert.ok(!result.contextual.text.includes("Details: onboard_get(id). Index: onboard_list."));
  assert.ok(result.contextual.text.includes("Matched workspace"));
});

test("combined prompt obeys both layer budgets and the R + C cap", () => {
  const snapshot = build();
  const settings = normalizeSettings({ injection: { maxChars: 300, contextualMaxChars: 200 } });
  const result = renderCombinedPrompt(snapshot, settings, "D:/agent working/proj");
  assert.ok(result.resident.chars <= 300);
  assert.ok(result.contextual.chars <= 200);
  assert.ok(result.text.length <= 500);
  assert.ok(result.text.includes("alpha") && result.text.includes("gamma-project"));
  assert.ok(!result.text.includes("[opt] beta"), "lower-priority rules should be omitted when resident budget is tight");
  assert.ok(result.omitted.includes("beta"));
  assert.equal(result.truncated, true);
});

test("combined prompt never lets a matching rule starve resident rules", () => {
  const snapshot = build();
  const settings = normalizeSettings({ injection: { maxChars: 300, contextualMaxChars: 900 } });
  const result = renderCombinedPrompt(snapshot, settings, "D:/agent working/proj");
  assert.ok(result.resident.chars <= 300);
  assert.ok(result.text.length <= 1200);
  assert.ok(result.resident.included.includes("alpha"));
  assert.ok(result.contextual.chars <= 900);
});

test("combined prompt falls back to a trimmed top rule under a tiny budget", () => {
  const snapshot = build();
  const settings = normalizeSettings({ injection: { maxChars: 160, contextualMaxChars: 80 } });
  const result = renderCombinedPrompt(snapshot, settings, "D:/agent working/proj");
  assert.ok(result.text.length <= 240);
  assert.ok(result.resident.included.length >= 1);
  assert.ok(result.resident.text.includes("alpha"));
  assert.ok(result.resident.truncated || result.contextual.truncated);
});

test("combined prompt omits a contextual rule when the workspace line alone exceeds its budget", () => {
  const snapshot = build();
  const longCwd = "D:/agent working/a-very-long-workspace-folder-name-that-does-not-fit-in-an-eighty-character-contextual-budget/project";
  const settings = normalizeSettings({ injection: { maxChars: 900, contextualMaxChars: 80 } });
  const result = renderCombinedPrompt(snapshot, settings, longCwd);
  assert.equal(result.contextual.included.length, 0);
  assert.equal(result.contextual.text, "");
  assert.ok(result.contextual.omitted.includes("gamma-project"));
  assert.ok(result.text.includes("alpha"));
  assert.ok(result.text.length <= 980);
});

test("renderResidentPrompt and renderContextualPrompt stay standalone previews", () => {
  const snapshot = build();
  const settings = normalizeSettings({ injection: { maxChars: 900, contextualMaxChars: 500 } });
  const resident = renderResidentPrompt(snapshot, settings);
  const contextual = renderContextualPrompt(snapshot, settings, "D:/agent working/proj");
  assert.ok(resident.text.startsWith("## Team Standards · rules "));
  assert.ok(resident.text.includes("Details: onboard_get(id). Index: onboard_list."));
  assert.ok(contextual.text.startsWith("## Team Standards · workspace · rules "));
  assert.ok(contextual.text.includes("gamma-project"));
  const combined = renderCombinedPrompt(snapshot, settings, "D:/agent working/proj");
  assert.ok(combined.text.startsWith(resident.text.split("\nDetails: onboard_get(id). Index: onboard_list.")[0]));
});

test("contentRevision tracks rule content, not tree sha or manifest version bumps", () => {
  const a = build({}, "1111111111111111");
  const b = build({}, "2222222222222222");
  assert.equal(a.revision, "1111111");
  assert.equal(b.revision, "2222222");
  assert.equal(a.contentRevision, b.contentRevision);
  const edited = build({ "standards/alpha.md": md({ id: "alpha", title: "Alpha 核心", rule: "Always do alpha first, then verify.", activation: "always", priority: "core" }) }, "2222222222222222");
  assert.notEqual(a.contentRevision, edited.contentRevision);
  const manifest = JSON.parse(fixture()[".onboard-sync.json"]);
  manifest.version = "9.9.9";
  const versionOnly = build({ ".onboard-sync.json": JSON.stringify(manifest) }, "3333333333333333");
  assert.equal(a.contentRevision, versionOnly.contentRevision);
});

test("search handles Chinese natural-language phrases and mixed-language queries", () => {
  const snapshot = build();
  const settings = normalizeSettings({});
  const zh = searchStandards(snapshot, settings, "交付 验证");
  assert.equal(zh[0].id, "retry");
  const joined = searchStandards(snapshot, settings, "交付验证");
  assert.equal(joined[0].id, "retry");
  const mixed = searchStandards(snapshot, settings, "交付 backoff");
  assert.equal(mixed[0].id, "retry");
  assert.equal(searchStandards(snapshot, settings, "完全不存在").length, 0);
  assert.equal(standardMatchesQuery(snapshot.standards.find((s) => s.id === "retry"), "重试"), false);
});

test("search tolerates English plurals and verb inflections", () => {
  const snapshot = build();
  const settings = normalizeSettings({});
  assert.equal(searchStandards(snapshot, settings, "checks").some((s) => s.id === "retry"), true);
  assert.equal(searchStandards(snapshot, settings, "policies").length, 0);
  assert.equal(searchStandards(snapshot, settings, "retry").some((s) => s.id === "retry"), true);
});

test("a standard without an English prompt warns, stays searchable, and never injects its rule as a fallback", () => {
  const legacy = md({
    id: "alpha",
    title: "Alpha 核心",
    rule: "只有中文规则正文，不能当作 prompt 注入。",
    activation: "always",
    priority: "core"
  }).replace(/^prompt:.*\n/m, "");
  const snapshot = build({ "standards/alpha.md": legacy });
  assert.equal(snapshot.standards.find((s) => s.id === "alpha").prompt, "");
  assert.ok(snapshot.warnings.some((w) => w.includes("缺少英文 prompt")));
  const settings = normalizeSettings({});
  const combined = renderCombinedPrompt(snapshot, settings);
  assert.equal(combined.text.includes("只有中文规则正文"), false);
  assert.equal(combined.included.includes("alpha"), false);
  assert.equal(searchStandards(snapshot, settings, "Alpha").some((s) => s.id === "alpha"), true);
});
