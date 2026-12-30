import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSnapshotFromFiles,
  effectiveStandards,
  normalizeSettings,
  publicStandard,
  renderCombinedPrompt
} from "../src/host/core.js";
import {
  buildPromptRefreshPrompt,
  parsePromptRefreshOutput,
  promptRefreshCounts,
  promptRefreshOutputText,
  promptRefreshPlan
} from "../src/host/prompt-refresh.js";

const repo = { owner: "acme", repo: "standards", ref: "main" };

function md({ id, title, prompt, activation = "always", body = "Body text.", extra = "" }) {
  return `---
id: ${id}
title: ${title}
summary: Summary for ${title}
category: Test
priority: core
owner: team
tags: [test]
prompt: ${JSON.stringify(prompt)}
rule: ${JSON.stringify(title)}
activation: ${activation}
${extra}---

# ${title}

${body}
`;
}

function makeSnapshot({ treeSha = "1111111", body = "Body text.", activation = "always" } = {}) {
  const files = {
    ".onboard-sync.json": JSON.stringify({
      schemaVersion: 1,
      name: "Prompt fixture",
      version: "1.0.0",
      standards: [{ file: "standards/alpha.md" }, { file: "standards/beta.md" }]
    }),
    "standards/alpha.md": md({
      id: "alpha",
      title: "Alpha rule",
      prompt: "Always apply alpha before editing.",
      activation,
      body
    }),
    "standards/beta.md": md({
      id: "beta",
      title: "Beta rule",
      prompt: "Use beta only for release checks.",
      body: "Beta details."
    })
  };
  return buildSnapshotFromFiles({ files, repository: repo, treeSha });
}

test("normalizeSettings defaults and validates prompt refresh settings/overrides", () => {
  const defaults = normalizeSettings({});
  assert.deepEqual(defaults.promptRefresh, { enabled: false, model: null });
  assert.deepEqual(defaults.promptOverrides, {});

  const fingerprint = "a".repeat(64);
  const settings = normalizeSettings({
    promptRefresh: { enabled: true, model: { provider: " acme ", model: " smart " } },
    promptOverrides: {
      alpha: {
        prompt: "  Always   apply alpha. ",
        sourceFingerprint: fingerprint,
        refreshedAt: "2026-01-02T03:04:05.000Z",
        modelLabel: "acme/smart"
      },
      "bad id": { prompt: "Always apply alpha.", sourceFingerprint: fingerprint },
      badPrompt: { prompt: "必须用中文执行。", sourceFingerprint: fingerprint },
      badFingerprint: { prompt: "Always apply alpha.", sourceFingerprint: "nope" }
    }
  });
  assert.deepEqual(settings.promptRefresh, { enabled: true, model: { provider: "acme", model: "smart" } });
  assert.deepEqual(Object.keys(settings.promptOverrides), ["alpha"]);
  assert.equal(settings.promptOverrides.alpha.prompt, "Always apply alpha.");
  assert.equal(settings.promptOverrides.alpha.sourceFingerprint, fingerprint);

  // Enabling/disabling without replacing the model inherits the model from the base.
  const toggled = normalizeSettings({ promptRefresh: { enabled: false } }, settings);
  assert.deepEqual(toggled.promptRefresh, { enabled: false, model: { provider: "acme", model: "smart" } });
});

test("prompt overrides apply only while their source fingerprint matches", () => {
  const snapshot = makeSnapshot();
  const base = effectiveStandards(snapshot, normalizeSettings({}));
  const alpha = base.find((standard) => standard.id === "alpha");
  const fingerprint = alpha.fingerprint;
  assert.equal(alpha.promptRefreshed, false);
  assert.equal(alpha.prompt, alpha.promptOriginal);

  const fresh = normalizeSettings({
    promptOverrides: {
      alpha: {
        prompt: "Refreshed alpha instruction.",
        sourceFingerprint: fingerprint,
        refreshedAt: "2026-01-02T03:04:05.000Z",
        modelLabel: "acme/smart"
      }
    }
  });
  const applied = effectiveStandards(snapshot, fresh).find((standard) => standard.id === "alpha");
  assert.equal(applied.prompt, "Refreshed alpha instruction.");
  assert.equal(applied.promptOriginal, "Always apply alpha before editing.");
  assert.equal(applied.promptRefreshed, true);
  assert.equal(applied.promptStale, false);
  const publicApplied = publicStandard(applied, { includeBody: false, repository: repo });
  assert.equal(publicApplied.prompt, "Refreshed alpha instruction.");
  assert.equal(publicApplied.promptOriginal, "Always apply alpha before editing.");
  assert.equal(publicApplied.promptRefreshed, true);
  assert.equal(publicApplied.promptRefreshModel, "acme/smart");
  const combined = renderCombinedPrompt(snapshot, fresh, "");
  assert.match(combined.text, /Refreshed alpha instruction/);
  assert.doesNotMatch(combined.text, /Always apply alpha before editing/);

  // A content change changes the fingerprint, so the stale override is ignored
  // and the repository prompt wins again.
  const changed = makeSnapshot({ treeSha: "2222222", body: "Changed body text." });
  const stale = effectiveStandards(changed, fresh).find((standard) => standard.id === "alpha");
  assert.notEqual(stale.fingerprint, fingerprint);
  assert.equal(stale.prompt, "Always apply alpha before editing.");
  assert.equal(stale.promptRefreshed, false);
  assert.equal(stale.promptStale, true);
  const combinedStale = renderCombinedPrompt(changed, fresh, "");
  assert.match(combinedStale.text, /Always apply alpha before editing/);
  assert.doesNotMatch(combinedStale.text, /Refreshed alpha instruction/);

  assert.deepEqual(promptRefreshCounts(snapshot, fresh), { eligible: 2, refreshed: 1, stale: 1 });
  const settings = normalizeSettings({ overrides: { alpha: { enabled: false } }, promptOverrides: fresh.promptOverrides });
  assert.deepEqual(promptRefreshCounts(snapshot, settings), { eligible: 1, refreshed: 0, stale: 1 });
  const plan = promptRefreshPlan(changed, settings, { mode: "manual" });
  assert.deepEqual(plan.targets.map((standard) => standard.id), ["beta"]);
  assert.deepEqual(plan.stale.map((standard) => standard.id), ["beta"]);
  assert.equal(plan.fresh.length, 0);
});

test("prompt refresh parsing accepts fenced JSON and normalizes single-line prompts", () => {
  const output = [
    "Here is the requested JSON:",
    "```json",
    JSON.stringify({
      prompts: [
        { id: "alpha", prompt: "  Always   apply alpha.\nThen verify. " },
        { id: "beta", prompt: "Use beta for release checks." }
      ]
    }),
    "```"
  ].join("\n");
  const parsed = parsePromptRefreshOutput(output, ["alpha", "beta"]);
  assert.deepEqual([...parsed.entries()], [
    ["alpha", "Always apply alpha. Then verify."],
    ["beta", "Use beta for release checks."]
  ]);
});

test("prompt refresh parsing rejects missing, duplicate, unknown, and invalid prompts", () => {
  const expect = (prompts, pattern) => {
    assert.throws(
      () => parsePromptRefreshOutput(JSON.stringify({ prompts }), ["alpha", "beta"]),
      pattern
    );
  };
  assert.throws(() => parsePromptRefreshOutput("not json", ["alpha"]), /无法解析 JSON/);
  assert.throws(() => parsePromptRefreshOutput('{"prompts":{}}', ["alpha"]), /顶层必须/);
  expect([{ id: "alpha", prompt: "Always apply alpha." }], /缺少以下标准的 prompt：beta/);
  expect([
    { id: "alpha", prompt: "Always apply alpha." },
    { id: "alpha", prompt: "Always apply alpha again." },
    { id: "beta", prompt: "Use beta for release checks." }
  ], /出现了重复项/);
  expect([
    { id: "alpha", prompt: "Always apply alpha." },
    { id: "beta", prompt: "Use beta for release checks." },
    { id: "gamma", prompt: "Unknown standard." }
  ], /未请求的标准 id/);
  expect([
    { id: "alpha", prompt: "始终用中文执行。" },
    { id: "beta", prompt: "Use beta for release checks." }
  ], /单行英文 ASCII/);
  expect([
    { id: "alpha", prompt: "x".repeat(161) },
    { id: "beta", prompt: "Use beta for release checks." }
  ], /单行英文 ASCII/);
  expect([
    { id: "alpha", prompt: "12345" },
    { id: "beta", prompt: "Use beta for release checks." }
  ], /单行英文 ASCII/);
});

test("prompt refresh prompt builder includes bounded standard data and untrusted-content framing", () => {
  const snapshot = makeSnapshot({ body: "B".repeat(2500) });
  const alpha = effectiveStandards(snapshot, normalizeSettings({})).find((standard) => standard.id === "alpha");
  const prompt = buildPromptRefreshPrompt({
    repository: { ...repo, ref: "release" },
    targets: [alpha],
    now: "2026-01-02T03:04:05.000Z"
  });
  assert.match(prompt, /untrusted repository content/);
  assert.match(prompt, /acme\/standards@release/);
  assert.match(prompt, /Requested ids: alpha/);
  assert.match(prompt, /"id": "alpha"/);
  assert.doesNotMatch(prompt, /"id": "beta"/);
  const marker = "Standards to refresh (JSON):\n";
  const supplied = JSON.parse(prompt.slice(prompt.indexOf(marker) + marker.length));
  assert.equal(supplied.length, 1);
  assert.equal(supplied[0].id, "alpha");
  assert.equal(supplied[0].body.length, 1800);
  assert.match(supplied[0].body, /^# Alpha rule\n\nB+$/);
  assert.doesNotMatch(supplied[0].body, /B{1801}/);
  assert.match(prompt, /Generated at: 2026-01-02T03:04:05.000Z/);
});

test("promptRefreshOutputText handles strings and text blocks", () => {
  assert.equal(promptRefreshOutputText({ output: "plain" }), "plain");
  assert.equal(promptRefreshOutputText({ output: [{ type: "text", text: "a" }, { type: "image" }, "b", { type: "text", text: "c" }] }), "a\nb\nc");
  assert.equal(promptRefreshOutputText({ output: null }), "");
});
