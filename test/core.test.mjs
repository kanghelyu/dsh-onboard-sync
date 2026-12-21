import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS,
  ValidationError,
  buildSnapshotFromFiles,
  deriveSummary,
  diffSnapshots,
  effectiveStandards,
  matchWorkspaces,
  normalizeRepository,
  normalizeSettings,
  parseFrontmatter,
  parseManifest,
  renderContextualPrompt,
  renderResidentPrompt,
  searchStandards,
  workspaceMatches
} from "../src/host/core.js";

const repo = { owner: "kanghelyu", repo: "dsh-onboard-sync-standards", ref: "main" };

function md({ id, title, rule, prompt = `Apply ${id} as written.`, activation = "manual", priority = "recommended", extra = "", body = "Body text." }) {
  return `---
id: ${id}
title: ${title}
summary: Summary for ${title}
category: Test
priority: ${priority}
activation: ${activation}
owner: team
tags: [alpha]
prompt: ${JSON.stringify(prompt)}
rule: ${JSON.stringify(rule)}
${extra}---

# ${title}

${body}`;
}

function fixture() {
  const files = {
    ".onboard-sync.json": JSON.stringify({
      schemaVersion: 1,
      name: "Fixture Team",
      version: "1.2.0",
      defaults: { priority: "recommended" },
      standards: [
        { file: "standards/alpha.md" },
        { file: "standards/beta.md" },
        { file: "standards/gamma.md" },
        { file: "standards/manual.md" }
      ]
    }),
    "standards/alpha.md": md({ id: "alpha", title: "Alpha 核心", prompt: "Always do alpha first; then verify.", rule: "Always do alpha first.", activation: "always", priority: "core" }),
    "standards/beta.md": md({ id: "beta", title: "Beta 可选", prompt: "Consider beta when stuck; cite evidence.", rule: "Consider beta when stuck.", activation: "always", priority: "optional" }),
    "standards/gamma.md": md({
      id: "gamma-project",
      title: "Gamma 项目规范",
      rule: "Use the gamma conventions in matching workspaces.",
      activation: "matching",
      extra: 'match:\n  workspaces: ["dsh-*", "**/agent working/**"]\n'
    }),
    "standards/manual.md": md({ id: "manual-guide", title: "长指南", rule: "Read the long guide when needed.", body: "Secrets rotate every 90 days.\n\n- step one\n- step two" })
  };
  return files;
}

test("parseFrontmatter parses YAML and body", () => {
  const { data, body } = parseFrontmatter("---\nid: x-y\ntitle: Hello\ntags: [a, b]\n---\n\n# Title\n\nText\n");
  assert.equal(data.id, "x-y");
  assert.deepEqual(data.tags, ["a", "b"]);
  assert.equal(body, "# Title\n\nText");
});

test("parseFrontmatter rejects missing or malformed frontmatter", () => {
  assert.throws(() => parseFrontmatter("# just markdown"), ValidationError);
  assert.throws(() => parseFrontmatter("---\nid: [unclosed\n---\nbody"), ValidationError);
  assert.throws(() => parseFrontmatter("---\n- array\n---\nbody"), ValidationError);
});

test("workspace globs match Windows and Unix cwds", () => {
  assert.equal(workspaceMatches("dsh-*", "D:\\agent working\\dsh-onboard-sync"), true);
  assert.equal(workspaceMatches("dsh-*", "/home/dev/dsh-onboard-sync"), true);
  assert.equal(workspaceMatches("**/agent working/**", "D:\\agent working\\dsh-onboard-sync"), true);
  assert.equal(workspaceMatches("**/agent working/**", "D:/agent working"), true);
  assert.equal(workspaceMatches("**/agent working/**", "D:\\agent working backups\\dsh-onboard-sync"), false);
  assert.equal(workspaceMatches("**/agent working/**", "/home/dev/agent working/proj"), true);
  assert.equal(workspaceMatches("*agent working*", "D:\\agent working\\dsh-onboard-sync"), false);
  assert.equal(workspaceMatches("dsh-*", "D:\\agent working\\other"), false);
  assert.equal(workspaceMatches("packages/*", "/repo/packages/web"), true);
  assert.equal(workspaceMatches("packages/**", "/repo/packages/web/nested"), true);
  assert.equal(workspaceMatches("C:/Work/*", "c:\\work\\proj"), true);
  assert.equal(workspaceMatches("*", "D:\\agent working"), true);
  assert.equal(workspaceMatches("dsh-*", ""), false);
});

test("buildSnapshotFromFiles builds, sorts by manifest order and normalizes fields", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234567890" });
  assert.equal(snapshot.revision, "abcdef1");
  assert.equal(snapshot.manifest.name, "Fixture Team");
  assert.equal(snapshot.manifest.version, "1.2.0");
  assert.equal(snapshot.standards.length, 4);
  assert.deepEqual(snapshot.standards.map((s) => s.id), ["alpha", "beta", "gamma-project", "manual-guide"]);
  assert.equal(snapshot.standards[0].category, "Test");
  assert.equal(snapshot.standards[0].summary, "Summary for Alpha 核心");
  assert.equal(snapshot.standards[0].body, "# Alpha 核心\n\nBody text.");
  assert.equal(snapshot.standards[2].match.workspaces.length, 2);
  assert.equal(snapshot.standards[3].checks.length, 0);
  assert.equal(snapshot.warnings.length, 0);
  assert.equal(snapshot.standards[0].contentHash.length, 64);
  assert.match(snapshot.contentRevision, /^[0-9a-f]{7}$/);
});

test("manifest may be omitted; auto scan picks standards/*.md except README", () => {
  const files = {
    "standards/b.md": md({ id: "bbb", title: "B", rule: "Do B." }),
    "standards/a.md": md({ id: "aaa", title: "A", rule: "Do A." }),
    "standards/README.md": "# readme should be ignored",
    "docs/other.md": md({ id: "other", title: "Other", rule: "Ignored." })
  };
  const snapshot = buildSnapshotFromFiles({ files, repository: repo, treeSha: "1234567" });
  assert.deepEqual(snapshot.standards.map((s) => s.id), ["aaa", "bbb"]);
  assert.equal(snapshot.manifestSource, "auto");
  assert.equal(snapshot.manifest.name, "dsh-onboard-sync-standards 团队规范");
});

test("invalid standards are skipped with warnings while valid ones survive", () => {
  const files = {
    ".onboard-sync.json": JSON.stringify({
      standards: ["standards/ok.md", "standards/bad-id.md", "standards/no-rule.md", "standards/no-match.md", "standards/dup.md", "standards/ok.md"]
    }),
    "standards/ok.md": md({ id: "good-one", title: "Good", rule: "Do good." }),
    "standards/bad-id.md": md({ id: "Bad_ID", title: "Bad", rule: "Nope." }),
    "standards/no-rule.md": md({ id: "no-rule", title: "No Rule", rule: "" }),
    "standards/no-match.md": md({ id: "no-match", title: "No Match", rule: "Match nothing.", activation: "matching" }),
    "standards/dup.md": md({ id: "good-one", title: "Duplicate", rule: "Dup." })
  };
  const snapshot = buildSnapshotFromFiles({ files, repository: repo, treeSha: "abcdefg" });
  assert.deepEqual(snapshot.standards.map((s) => s.id), ["good-one"]);
  assert.ok(snapshot.warnings.some((w) => w.includes("Bad_ID")));
  assert.ok(snapshot.warnings.some((w) => w.includes("缺少 rule")));
  assert.ok(snapshot.warnings.some((w) => w.includes("match.workspaces")));
  assert.ok(snapshot.warnings.some((w) => w.includes("重复 id")));
});

test("missing manifest-listed file throws instead of silently dropping a standard", () => {
  const files = {
    ".onboard-sync.json": JSON.stringify({ standards: ["standards/missing.md"] }),
    "standards/a.md": md({ id: "aaa", title: "A", rule: "Do A." })
  };
  assert.throws(() => buildSnapshotFromFiles({ files, repository: repo, treeSha: "abc" }), /不存在/);
});

test("manifest overrides are lower priority than frontmatter and higher than defaults", () => {
  const files = {
    ".onboard-sync.json": JSON.stringify({
      defaults: { priority: "optional", owner: "default-owner" },
      standards: [{ file: "standards/a.md", priority: "core", owner: "manifest-owner" }]
    }),
    "standards/a.md": md({ id: "aaa", title: "A", rule: "Do A.", priority: "recommended" })
  };
  const snapshot = buildSnapshotFromFiles({ files, repository: repo, treeSha: "abcdefg" });
  assert.equal(snapshot.standards[0].priority, "recommended");
  // Frontmatter wins over manifest overrides; manifest values only fill omitted fields.
  assert.equal(snapshot.standards[0].owner, "team");
});

test("rule longer than 240 chars is rejected with a skipped-standard warning", () => {
  const files = { ".onboard-sync.json": JSON.stringify({}), "standards/long.md": md({ id: "long-rule", title: "Long", rule: "x".repeat(260) }) };
  const snapshot = buildSnapshotFromFiles({ files, repository: repo, treeSha: "abcdefg" });
  assert.equal(snapshot.standards.length, 0);
  assert.ok(snapshot.warnings.some((w) => /long-rule/.test(w) && /硬上限/.test(w)));
});

test("control characters are stripped and oversized title/summary metadata is rejected", () => {
  const ctrl = "---\nid: ctrl\ntitle: Hello\u202Eworld\nsummary: Clean\u200Bsummary\nrule: Do\u200B work.\npriority: core\n---\n\nBody.";
  const clean = buildSnapshotFromFiles({ files: { "standards/ctrl.md": ctrl }, repository: repo, treeSha: "abcdefg" });
  assert.equal(clean.standards.length, 1);
  assert.equal(clean.standards[0].title, "Helloworld");
  assert.equal(clean.standards[0].summary, "Cleansummary");
  assert.equal(clean.standards[0].rule, "Do work.");

  const badTitle = "---\nid: long-title\ntitle: " + "T".repeat(121) + "\nrule: Run.\n---\n\nBody.";
  const titleSnap = buildSnapshotFromFiles({ files: { "standards/title.md": badTitle }, repository: repo, treeSha: "abcdefg" });
  assert.equal(titleSnap.standards.length, 0);
  assert.ok(titleSnap.warnings.some((w) => /long-title/.test(w) && /硬上限/.test(w)));

  const badSummary = "---\nid: long-summary\ntitle: Long summary\nsummary: " + "s".repeat(401) + "\nrule: Run.\n---\n\nBody.";
  const summarySnap = buildSnapshotFromFiles({ files: { "standards/summary.md": badSummary }, repository: repo, treeSha: "abcdefg" });
  assert.equal(summarySnap.standards.length, 0);
  assert.ok(summarySnap.warnings.some((w) => /long-summary/.test(w) && /硬上限/.test(w)));
});

test("deriveSummary strips markdown and truncates", () => {
  assert.equal(deriveSummary("# Title\n\nA **bold** intro. More text."), "A bold intro. More text.");
  assert.equal(deriveSummary("# T\n\n" + "a".repeat(200), 20).length, 20);
});

test("renderResidentPrompt keeps always rules in priority order within budget", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({ injection: { maxChars: 800 } });
  const result = renderResidentPrompt(snapshot, settings);
  assert.ok(result.chars <= 800);
  assert.equal(result.chars, result.text.length);
  assert.deepEqual(result.included, ["alpha", "beta"]);
  assert.equal(result.omitted.length, 0);
  assert.match(result.text, /## Team Standards · rules [0-9a-f]{7}/);
  assert.match(result.text, /Apply relevant team standards; higher-priority instructions win\./);
  assert.ok(result.text.includes("- [core] alpha: Always do alpha first; then verify."));
  assert.ok(result.text.includes("- [opt] beta: Consider beta when stuck; cite evidence."));
  assert.ok(result.text.includes("Details: onboard_get(id). Index: onboard_list."));
  assert.match(result.text, /onboard_get\(id\)/);
  assert.ok(!result.text.includes("Gamma"));
  assert.ok(!result.text.includes("Body text."));
  assert.ok(!result.text.includes("Alpha 核心"));
});

test("renderResidentPrompt enforces tight budgets and drops optional first", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({ injection: { maxChars: 250 } });
  const result = renderResidentPrompt(snapshot, settings);
  assert.ok(result.text.length <= 300);
  assert.deepEqual(result.included, ["alpha"]);
  assert.deepEqual(result.omitted, ["beta"]);
  assert.equal(result.truncated, true);
});

test("renderResidentPrompt respects disabled enabled false and manual/contextual activation", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({ overrides: { alpha: { enabled: false }, beta: { activation: "manual" } } });
  const result = renderResidentPrompt(snapshot, settings);
  assert.equal(result.included.length, 0);
  assert.equal(result.text, "");
  const disabled = effectiveStandards(snapshot, settings);
  assert.equal(disabled.find((s) => s.id === "alpha").enabled, false);
  assert.equal(disabled.find((s) => s.id === "beta").effectiveActivation, "manual");
});

test("renderContextualPrompt only includes matching workspace rules", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({});
  const matched = renderContextualPrompt(snapshot, settings, "D:\\agent working\\dsh-onboard-sync");
  assert.deepEqual(matched.included, ["gamma-project"]);
  assert.ok(matched.text.includes("Matched workspace"));
  assert.match(matched.text, /## Team Standards · workspace · rules [0-9a-f]{7}/);
  assert.ok(matched.text.includes("- [rec] gamma-project: Apply gamma-project as written."));
  assert.ok(matched.text.includes("Matched workspace"));
  assert.ok(!matched.text.includes("Gamma 项目规范"));
  assert.ok(matched.text.length <= 800);
  const unmatched = renderContextualPrompt(snapshot, settings, "/tmp/elsewhere");
  assert.equal(unmatched.text, "");
  assert.equal(renderContextualPrompt(snapshot, settings, "").text, "");
});

test("injection.enabled=false silences both prompt renderers", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({ injection: { enabled: false } });
  assert.equal(renderResidentPrompt(snapshot, settings).text, "");
  assert.equal(renderContextualPrompt(snapshot, settings, "D:\\agent working\\dsh-onboard-sync").text, "");
});

test("renderContextualPrompt obeys its own budget", () => {
  const files = {
    ".onboard-sync.json": JSON.stringify({ standards: ["standards/a.md", "standards/b.md"] }),
    "standards/a.md": md({ id: "match-a", title: "A", rule: "Rule A: read the full design note before changing shared package interfaces.", activation: "matching", priority: "core", extra: 'match:\n  workspaces: ["*"]\n' }),
    "standards/b.md": md({ id: "match-b", title: "B", rule: "Rule B: every schema migration must ship with a rollback rehearsal.", activation: "matching", extra: 'match:\n  workspaces: ["*"]\n' })
  };
  const snapshot = buildSnapshotFromFiles({ files, repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({ injection: { contextualMaxChars: 200 } });
  const result = renderContextualPrompt(snapshot, settings, "D:\\proj");
  assert.ok(result.text.length <= 200);
  assert.deepEqual(result.included, ["match-a"]);
  assert.deepEqual(result.omitted, ["match-b"]);
  assert.equal(result.truncated, true);
});

test("diffSnapshots reports added, updated and removed by id", () => {
  const base = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const files = fixture();
  files["standards/alpha.md"] = md({ id: "alpha", title: "Alpha 核心", prompt: "Always do alpha first; then verify.", rule: "Always do alpha first, then verify.", activation: "always", priority: "core" });
  delete files["standards/beta.md"];
  files["standards/new.md"] = md({ id: "new-one", title: "New", rule: "New rule." });
  files[".onboard-sync.json"] = JSON.stringify({
    schemaVersion: 1,
    name: "Fixture Team",
    version: "1.3.0",
    standards: [{ file: "standards/alpha.md" }, { file: "standards/gamma.md" }, { file: "standards/manual.md" }, { file: "standards/new.md" }]
  });
  const next = buildSnapshotFromFiles({ files, repository: repo, treeSha: "fedcba9876" });
  const diff = diffSnapshots(base, next);
  assert.deepEqual(diff.added.map((x) => x.id), ["new-one"]);
  assert.deepEqual(diff.removed.map((x) => x.id), ["beta"]);
  assert.deepEqual(diff.updated.map((x) => x.id), ["alpha"]);
  assert.deepEqual(diff.updated[0].fields, ["rule"]);
  assert.equal(diff.changed, true);
});

test("diffSnapshots reports no changes for identical content even with new tree sha", () => {
  const base = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const next = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "fedcba9876" });
  const diff = diffSnapshots(base, next);
  assert.equal(diff.changed, false);
  assert.equal(diff.updated.length, 0);
});

test("searchStandards ranks id/title/tag/body matches and respects query tokens", () => {
  const snapshot = buildSnapshotFromFiles({ files: fixture(), repository: repo, treeSha: "abcdef1234" });
  const settings = normalizeSettings({});
  const byId = searchStandards(snapshot, settings, "gamma");
  assert.equal(byId[0].id, "gamma-project");
  const byBody = searchStandards(snapshot, settings, "rotate 90 days");
  assert.equal(byBody[0].id, "manual-guide");
  const none = searchStandards(snapshot, settings, "nonexistent-term");
  assert.equal(none.length, 0);
  const disabled = normalizeSettings({ overrides: { "manual-guide": { enabled: false } } });
  assert.equal(searchStandards(snapshot, disabled, "rotate").length, 0);
});

test("repository and settings normalization clamps and validates", () => {
  assert.deepEqual(normalizeRepository("foo/bar"), { owner: "foo", repo: "bar", ref: "auto" });
  assert.deepEqual(normalizeRepository({ owner: "foo", repo: "bar", ref: "HEAD" }), { owner: "foo", repo: "bar", ref: "auto" });
  assert.throws(() => normalizeRepository("owner-only"), ValidationError);
  assert.throws(() => normalizeRepository("a/b/c"), ValidationError);
  assert.throws(() => normalizeRepository("a/b c"), ValidationError);
  assert.throws(() => normalizeRepository({ owner: "bad owner", repo: "x", ref: "main" }), ValidationError);
  assert.throws(() => normalizeRepository({ owner: "ok", repo: "x", ref: "../evil" }), ValidationError);
  const s = normalizeSettings({ refreshIntervalSeconds: 1, injection: { maxChars: 999999 }, repository: { owner: "a", repo: "b", ref: "dev" } });
  assert.equal(s.refreshIntervalSeconds, 15);
  assert.equal(s.injection.maxChars, 8000);
  assert.equal(s.repository.ref, "dev");
  assert.equal(s.injection.enabled, true);
  assert.equal(normalizeSettings({ paused: true }).paused, true);
});

test("parseManifest validates shape and rejects unsupported schema versions", () => {
  assert.throws(() => parseManifest("{not json"), ValidationError);
  assert.throws(() => parseManifest(JSON.stringify({ schemaVersion: 2 })), /schemaVersion/);
  assert.throws(() => parseManifest(JSON.stringify({ standards: [{ nope: 1 }] })), /file/);
  const manifest = parseManifest(JSON.stringify({ name: "N", standards: ["standards/a.md", { file: "standards/b.md", priority: "core" }] }));
  assert.equal(manifest.entries.length, 2);
  assert.equal(manifest.entries[1].priority, "core");
});
