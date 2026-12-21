import test from "node:test";
import assert from "node:assert/strict";
import { normalizeStandard, renderResidentPrompt } from "../src/host/core.js";
import {
  appendManifestPath,
  buildStandardMarkdown,
  draftFingerprint,
  mergeDraftContent,
  nextRevisionTime,
  normalizeDrafts,
  publicDraft,
  resolveDraftTarget,
  sanitizeDraftFields,
  validateDraft
} from "../src/host/authoring.js";

function existingFrom(overrides = {}) {
  const raw = buildStandardMarkdown(
    {
      id: "verify-before-delivery",
      title: "交付前先验证",
      summary: "先跑通再交付。",
      category: "quality",
      priority: "core",
      activation: "always",
      owner: "platform",
      tags: ["verify", "release"],
      checks: ["测试通过", "证据已附上"],
      rule: "交付前运行相关测试并附上证据。",
      prompt: "Run relevant checks and attach evidence before delivery.",
      version: "2",
      body: "# 交付前先验证\n\n先跑通，再交付。",
      ...overrides
    },
    { date: "2026-01-02" }
  );
  return normalizeStandard({ file: "standards/verify-before-delivery.md", raw }).standard;
}

const validDraft = {
  id: "new-rule",
  title: "新规范",
  summary: "一句话摘要",
  category: "workflow",
  priority: "recommended",
  activation: "matching",
  owner: "team-a",
  tags: ["alpha", "beta"],
  workspaces: ["**/*.sql"],
  checks: ["检查 1", "检查 2"],
  rule: "修改 SQL 前先读取 schema。",
  prompt: "Read the schema before changing SQL.",
  version: "1",
  body: "# 新规范\n\n详细说明。"
};

test("buildStandardMarkdown round-trips tricky scalars, lists and body through normalizeStandard", () => {
  const markdown = buildStandardMarkdown(
    {
      ...validDraft,
      title: '带 "引号": 和冒号 # 的标题',
      rule: "规则: 用 \"引用\" 与反斜杠 \\ 也要活下来。",
      tags: ["a:b", "带,逗号", 'quote"inside'],
      body: "# 标题\n\n- 第一项\n- 第二项\n\n```js\nconst x = 1;\n```"
    },
    { date: "2026-03-04" }
  );
  const { standard, warnings } = normalizeStandard({ file: "standards/new-rule.md", raw: markdown });
  assert.equal(standard.id, "new-rule");
  assert.equal(standard.title, '带 "引号": 和冒号 # 的标题');
  assert.equal(standard.rule, '规则: 用 "引用" 与反斜杠 \\ 也要活下来。');
  assert.deepEqual(standard.tags, ["a:b", "带,逗号", 'quote"inside']);
  assert.deepEqual(standard.match.workspaces, ["**/*.sql"]);
  assert.deepEqual(standard.checks, ["检查 1", "检查 2"]);
  assert.equal(standard.updated, "2026-03-04");
  assert.equal(standard.body, "# 标题\n\n- 第一项\n- 第二项\n\n```js\nconst x = 1;\n```");
  assert.deepEqual(warnings, []);
});

test("an untouched copy of an existing standard is flagged as a no-op, an edit is allowed", () => {
  const existing = existingFrom();
  const draft = {
    id: existing.id,
    title: existing.title,
    summary: existing.summary,
    category: existing.category,
    priority: existing.priority,
    activation: existing.activation,
    owner: existing.owner,
    tags: existing.tags,
    workspaces: existing.match.workspaces,
    checks: existing.checks,
    rule: existing.rule,
    prompt: existing.prompt,
    version: existing.version,
    body: existing.body,
    sourcePath: existing.sourcePath
  };
  const same = validateDraft(draft, { existingStandards: [existing], now: new Date("2026-12-20T00:00:00Z") });
  assert.equal(same.ok, false);
  assert.equal(same.action, "update");
  assert.match(same.errors[0].message, /完全一致/);

  const edited = validateDraft({ ...draft, rule: `${draft.rule} 不要跳过。` }, { existingStandards: [existing], now: new Date("2026-12-20T00:00:00Z") });
  assert.equal(edited.ok, true);
  assert.equal(edited.action, "update");
  assert.equal(edited.targetPath, "standards/verify-before-delivery.md");
  assert.equal(edited.standard.fingerprint === existing.fingerprint, false);
  assert.match(edited.markdown, /^updated: "2026-12-20"$/m);
  assert.match(edited.markdown, /不要跳过/);
});

test("validateDraft reports field-level errors and non-blocking warnings", () => {
  const empty = validateDraft({}, { existingStandards: [] });
  assert.equal(empty.ok, false);
  const fields = new Set(empty.errors.map((error) => error.field));
  assert.deepEqual(fields, new Set(["id", "title", "rule", "prompt"]));

  const badId = validateDraft({ ...validDraft, id: "Has Space" }, { existingStandards: [] });
  assert.equal(badId.ok, false);
  assert.equal(badId.errors[0].field, "id");

  const noWorkspace = validateDraft({ ...validDraft, activation: "matching", workspaces: [] }, { existingStandards: [] });
  assert.equal(noWorkspace.ok, false);
  assert.equal(noWorkspace.errors.some((error) => error.field === "workspaces"), true);

  const warnings = validateDraft(
    {
      id: "sparse-rule",
      title: "只有标题",
      summary: "稀疏草稿。",
      rule: "这是一个非常非常长的常驻规则，".repeat(12),
      prompt: "Keep each reply short and cite evidence.",
      activation: "matching",
      workspaces: ["src"],
      body: ""
    },
    { existingStandards: [] }
  );
  assert.equal(warnings.ok, true);
  assert.equal(warnings.action, "create");
  assert.deepEqual(
    new Set(warnings.warnings.map((warning) => warning.field)),
    new Set(["rule", "checks", "owner", "category", "body", "workspaces"])
  );
  assert.equal(warnings.warnings.find((warning) => warning.field === "workspaces").message.includes("通配符"), true);
});

test("draft target resolution protects against id collisions and stale source paths", () => {
  const existing = existingFrom();
  const collision = validateDraft({ ...validDraft, id: existing.id, sourcePath: "standards/other.md" }, { existingStandards: [existing] });
  assert.equal(collision.ok, false);
  assert.equal(collision.errors[0].field, "id");

  assert.throws(
    () => resolveDraftTarget({ ...validDraft, sourcePath: "standards/gone.md" }, [existing]),
    (error) => error.field === "sourcePath"
  );

  const renamed = validateDraft(
    { ...validDraft, id: "renamed-rule", sourcePath: existing.sourcePath, activation: "always", workspaces: [] },
    { existingStandards: [existing] }
  );
  assert.equal(renamed.ok, true);
  assert.equal(renamed.action, "rename");
  assert.equal(renamed.targetPath, existing.sourcePath);
  assert.equal(renamed.warnings.some((warning) => warning.field === "id" && /重命名/.test(warning.message)), true);
  assert.match(renamed.markdown, /id: "renamed-rule"/);
});

test("sourcePath is only accepted for safe standards paths and is normalized", () => {
  assert.equal(sanitizeDraftFields({ sourcePath: "standards/sub/a-b.md" }).sourcePath, "standards/sub/a-b.md");
  assert.equal(sanitizeDraftFields({ sourcePath: "standards/../.env.md" }).sourcePath, "");
  assert.equal(sanitizeDraftFields({ sourcePath: ".github/workflows/x.md" }).sourcePath, "");
  assert.equal(sanitizeDraftFields({ sourcePath: "standards\\a.md" }).sourcePath, "standards/a.md");
});

test("appendManifestPath registers only newly created paths and respects auto-discovery", () => {
  const explicit = appendManifestPath('{"name":"team","standards":["standards/a.md"]}', "standards/b.md");
  assert.equal(explicit.changed, true);
  assert.deepEqual(JSON.parse(explicit.content).standards, ["standards/a.md", "standards/b.md"]);
  assert.equal(explicit.content.endsWith("\n"), true);

  const duplicate = appendManifestPath(explicit.content, "standards/b.md");
  assert.equal(duplicate.changed, false);

  const objects = appendManifestPath('{"standards":[{"file":"standards/a.md","priority":"core"}]}', "standards/a.md");
  assert.equal(objects.changed, false);

  assert.equal(appendManifestPath('{"standards":[]}', "standards/new.md").changed, false);
  assert.equal(appendManifestPath('{"name":"auto"}', "standards/new.md").changed, false);
  assert.throws(() => appendManifestPath("{not json", "standards/new.md"), /不是合法 JSON/);
  assert.throws(() => appendManifestPath("[]", "standards/new.md"), /顶层必须是对象/);
});

test("mergeDraftContent preserves identity, proposal state and source ownership", () => {
  const created = mergeDraftContent(
    null,
    {
      ...validDraft,
      sourcePath: "standards/verify-before-delivery.md",
      localId: "spoofed",
      createdAt: "1999-01-01T00:00:00.000Z",
      proposal: { number: 99, state: "merged" }
    },
    { now: "2026-02-01T10:00:00.000Z", localId: "draft-fixed" }
  );
  assert.equal(created.localId, "draft-fixed");
  assert.equal(created.createdAt, "2026-02-01T10:00:00.000Z");
  assert.equal(created.proposal, null);
  assert.equal(created.repositoryKey, "");

  const attached = {
    ...created,
    repositoryKey: "acme/alpha@main",
    proposal: { number: 7, state: "open", branch: "onboard/x", fingerprint: draftFingerprint(created) }
  };
  assert.equal(publicDraft(attached).dirty, false);

  const same = mergeDraftContent(attached, { ...validDraft, title: validDraft.title }, { now: "2026-02-02T00:00:00.000Z" });
  assert.equal(same.createdAt, "2026-02-01T10:00:00.000Z");
  assert.equal(same.updatedAt, "2026-02-01T10:00:00.000Z");
  assert.equal(publicDraft(same).dirty, false);

  const edited = mergeDraftContent(
    attached,
    { ...validDraft, title: "改过的标题", sourcePath: "standards/evil.md", proposal: { number: 1, state: "merged" } },
    { now: "2026-02-03T00:00:00.000Z" }
  );
  assert.equal(edited.title, "改过的标题");
  assert.equal(edited.sourcePath, "standards/verify-before-delivery.md");
  assert.equal(edited.proposal.number, 7);
  assert.equal(edited.repositoryKey, "acme/alpha@main");
  assert.equal(edited.updatedAt, "2026-02-03T00:00:00.000Z");
  assert.equal(publicDraft(edited).dirty, true);
});

test("draft revision timestamps advance even when two saves share a millisecond", () => {
  const created = mergeDraftContent(null, validDraft, { now: "2026-02-01T10:00:00.000Z", localId: "draft-fixed" });
  const first = mergeDraftContent(created, { ...validDraft, title: "窗口 A" }, { now: "2026-02-01T10:00:00.000Z" });
  const second = mergeDraftContent(first, { ...validDraft, title: "窗口 B" }, { now: "2026-02-01T10:00:00.000Z" });
  assert.equal(first.updatedAt, "2026-02-01T10:00:00.001Z");
  assert.equal(second.updatedAt, "2026-02-01T10:00:00.002Z");
  assert.ok(first.updatedAt > created.updatedAt);
  assert.ok(second.updatedAt > first.updatedAt);

  // A same-millisecond, unchanged payload must not move the revision.
  const unchanged = mergeDraftContent(second, { ...validDraft, title: "窗口 B" }, { now: "2026-02-01T10:00:00.000Z" });
  assert.equal(unchanged.updatedAt, second.updatedAt);

  assert.equal(nextRevisionTime("not-a-date", "2026-02-01T10:00:00.000Z"), "2026-02-01T10:00:00.000Z");
  assert.equal(nextRevisionTime("", "2026-02-01T10:00:00.000Z"), "2026-02-01T10:00:00.000Z");
});

test("normalizeDrafts drops malformed rows, repairs duplicates and caps the archive", () => {
  const many = Array.from({ length: 30 }, (_, index) => ({ localId: `draft-${index}`, title: `T${index}`, rule: "R" }));
  many.push(null, "junk", { localId: "draft-0", title: "duplicate" });
  const drafts = normalizeDrafts(many, { fallbackNow: "2026-01-01T00:00:00.000Z" });
  assert.equal(drafts.length, 20);
  assert.equal(drafts[0].localId, "draft-0");
  assert.equal(drafts[0].createdAt, "2026-01-01T00:00:00.000Z");
  assert.equal(new Set(drafts.map((draft) => draft.localId)).size, drafts.length);

  const restored = normalizeDrafts([
    {
      localId: "draft-a",
      ...validDraft,
      repositoryKey: "acme/alpha@main",
      updatedAt: "2026-04-01T00:00:00.000Z",
      createdAt: "2026-03-01T00:00:00.000Z",
      proposal: { number: 12, state: "merged", branch: "onboard/x", url: "https://github.com/acme/alpha/pull/12", fingerprint: "abc" }
    }
  ]);
  assert.equal(restored[0].proposal.state, "merged");
  assert.equal(restored[0].proposal.number, 12);
  assert.equal(restored[0].repositoryKey, "acme/alpha@main");
  assert.equal(restored[0].sourcePath, "");
});

test("reserved file names, Windows device names and plugin ids can never be claimed by a draft", () => {
  for (const id of ["onboard", "onboard-sync", "team-onboarding", "readme", "README", "con", "CON", "prn", "aux", "nul", "com1", "com9", "lpt1", "lpt9"]) {
    const result = validateDraft({ ...validDraft, id }, { existingStandards: [] });
    assert.equal(result.ok, false);
    assert.equal(result.errors[0].field, "id");
    assert.match(result.errors[0].message, /保留/);
  }
  for (const id of ["onboard-guide", "readme-guide", "console", "com10", "index"]) {
    const nearMiss = validateDraft({ ...validDraft, id }, { existingStandards: [] });
    assert.equal(nearMiss.ok, true, `${id} should remain available`);
  }
  const readme = validateDraft({ ...validDraft, id: "readme" }, { existingStandards: [] });
  assert.match(readme.errors[0].message, /自动扫描模式会跳过/);
  const device = validateDraft({ ...validDraft, id: "con" }, { existingStandards: [] });
  assert.match(device.errors[0].message, /Windows 保留设备名/);
});

test("resident-budget preflight blocks silent eviction and rules that never fit", () => {
  const longRule = "发布前先检查构建产物与回滚步骤，并确保回滚脚本已经过演练，避免在紧急情况下才发现回滚不可用。";
  const existing = existingFrom({ id: "zulu-core", title: "Zulu Core", rule: longRule, priority: "core", activation: "always" });
  existing.sourcePath = "standards/zulu-core.md";
  const snapshot = {
    standards: [existing],
    manifest: { name: "Budget Team", version: "1.0.0" },
    contentRevision: "abc1234"
  };
  const loose = { injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 }, overrides: {} };
  const baseline = renderResidentPrompt(snapshot, loose);
  assert.deepEqual(baseline.included, ["zulu-core"]);
  // Base + 50 fits the normal baseline prompt (the renderer reserves room for
  // an "omitted" marker) but cannot fit both rules at once.
  const settings = { injection: { enabled: true, maxChars: baseline.chars + 50, contextualMaxChars: 800 }, overrides: {} };
  const baseDraft = {
    ...validDraft,
    id: "alpha-now",
    title: "Alpha",
    priority: "core",
    activation: "always",
    workspaces: [],
    rule: "短规则。",
    body: "# Alpha\n\n细节"
  };

  // A high-priority short rule that sorts first would push zulu-core out.
  const evicting = validateDraft(baseDraft, { existingStandards: snapshot.standards, snapshot, settings });
  assert.equal(evicting.ok, false);
  assert.equal(evicting.errors[0].field, "budget");
  assert.match(evicting.errors[0].message, /会挤出已有规则：.*zulu-core/);
  assert.equal(evicting.budget.selfIncluded, true);
  assert.deepEqual(evicting.budget.evicted, ["zulu-core"]);
  assert.deepEqual(evicting.budget.included, ["alpha-now"]);

  // A low-priority rule that never enters the prompt is blocked too.
  const neverFits = validateDraft({ ...baseDraft, id: "zulu-extra", priority: "optional" }, { existingStandards: snapshot.standards, snapshot, settings });
  assert.equal(neverFits.ok, false);
  assert.equal(neverFits.errors[0].field, "budget");
  assert.match(neverFits.errors[0].message, /放不下这篇规则/);
  assert.equal(neverFits.budget.selfIncluded, false);

  // Renaming the only always rule must not be mistaken for evicting itself.
  const renamed = validateDraft(
    {
      ...baseDraft,
      id: "alpha-renamed",
      title: "Zulu Core",
      rule: longRule,
      body: existing.body,
      sourcePath: "standards/zulu-core.md"
    },
    { existingStandards: snapshot.standards, snapshot, settings }
  );
  assert.equal(renamed.ok, true, JSON.stringify(renamed.errors));
  assert.equal(renamed.action, "rename");
  assert.deepEqual(renamed.budget.evicted, []);
  assert.equal(renamed.budget.selfIncluded, true);

  // Non-resident activations never consume this budget.
  const matching = validateDraft(
    { ...baseDraft, id: "match-rule", activation: "matching", workspaces: ["**/*.sql"] },
    { existingStandards: snapshot.standards, snapshot, settings }
  );
  assert.equal(matching.ok, true);
  assert.equal(matching.budget, null);

  // Raising the budget on the same draft clears the block.
  const roomy = validateDraft(baseDraft, {
    existingStandards: snapshot.standards,
    snapshot,
    settings: { injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 }, overrides: {} }
  });
  assert.equal(roomy.ok, true);
  assert.deepEqual(roomy.budget.evicted, []);
});

test("a local override that hides a rule does not block saving its own always draft", () => {
  const existing = existingFrom({ id: "zulu-core", title: "Zulu Core", priority: "core", activation: "always", rule: "旧规则。" });
  existing.sourcePath = "standards/zulu-core.md";
  const snapshot = { standards: [existing], manifest: { name: "Budget Team", version: "1.0.0" }, contentRevision: "abc1234" };
  const settings = {
    injection: { enabled: true, maxChars: 500, contextualMaxChars: 800 },
    overrides: { "zulu-core": { activation: "manual" } }
  };
  const result = validateDraft(
    {
      ...validDraft,
      id: "zulu-core",
      title: "Zulu Core",
      priority: "optional",
      activation: "always",
      workspaces: [],
      rule: "新的简短规则。",
      body: existing.body,
      sourcePath: "standards/zulu-core.md"
    },
    { existingStandards: snapshot.standards, snapshot, settings }
  );
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.equal(result.action, "update");
  assert.deepEqual(result.budget.included, ["zulu-core"]);
});

test("resident-budget preflight appends new rules to an explicit manifest like the real merge does", () => {
  const longRule = "发布前先检查构建产物与回滚步骤，并确保回滚脚本已经过演练，避免在紧急情况下才发现回滚不可用。";
  const existing = existingFrom({ id: "zulu-core", title: "Zulu Core", priority: "core", activation: "always", rule: longRule });
  existing.sourcePath = "standards/zulu-core.md";
  existing.order = 0;
  const snapshot = {
    standards: [existing],
    manifest: { name: "Budget Team", version: "1.0.0" },
    manifestSource: "manifest",
    manifestFiles: ["standards/zulu-core.md"],
    contentRevision: "abc1234"
  };
  const loose = { injection: { enabled: true, maxChars: 1600, contextualMaxChars: 800 }, overrides: {} };
  const baseline = renderResidentPrompt(snapshot, loose);
  assert.deepEqual(baseline.included, ["zulu-core"]);
  // At this tight budget the candidate would fit if it were ranked first and
  // would push zulu-core out; in a manifest merge it is appended after
  // zulu-core, so it must be reported as omitted instead of a false green.
  const settings = { injection: { enabled: true, maxChars: baseline.chars + 40, contextualMaxChars: 800 }, overrides: {} };
  const result = validateDraft(
    {
      ...validDraft,
      id: "v5r-hmsk",
      title: "Short",
      priority: "core",
      activation: "always",
      workspaces: [],
      rule: "短规则。",
      body: "# Short\n\ndetail"
    },
    { existingStandards: snapshot.standards, snapshot, settings }
  );
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].field, "budget");
  assert.match(result.errors[0].message, /放不下这篇规则/);
  assert.equal(result.budget.selfIncluded, false);
  assert.deepEqual(result.budget.included, ["zulu-core"]);
  assert.deepEqual(result.budget.omitted, ["v5r-hmsk"]);
  assert.deepEqual(result.budget.evicted, []);

  // An update keeps its original slot instead of jumping to the head of its
  // priority group and evicting an earlier rule.
  const zulu = existingFrom({ id: "zulu-core", title: "Zulu Core", priority: "core", activation: "always", rule: "第一规则。" });
  zulu.sourcePath = "standards/zulu-core.md";
  zulu.order = 0;
  const alpha = existingFrom({ id: "alpha-now", title: "Alpha", priority: "core", activation: "always", rule: "第二规则。" });
  alpha.sourcePath = "standards/alpha-now.md";
  alpha.order = 1;
  const explicitSnapshot = {
    standards: [zulu, alpha],
    manifest: { name: "Budget Team", version: "1.0.0" },
    manifestSource: "manifest",
    manifestFiles: ["standards/zulu-core.md", "standards/alpha-now.md"],
    contentRevision: "abc1234"
  };
  const twoRuleBaseline = renderResidentPrompt(explicitSnapshot, loose);
  assert.deepEqual(twoRuleBaseline.included, ["zulu-core", "alpha-now"]);
  const updated = validateDraft(
    {
      ...validDraft,
      id: "alpha-now",
      title: "Alpha",
      priority: "core",
      activation: "always",
      workspaces: [],
      rule: longRule,
      prompt: "Always verify build artifacts and rehearse rollback before release; cite evidence.",
      body: "# Alpha\n\ndetail",
      sourcePath: "standards/alpha-now.md"
    },
    {
      existingStandards: explicitSnapshot.standards,
      snapshot: explicitSnapshot,
      settings: { injection: { enabled: true, maxChars: twoRuleBaseline.chars + 10, contextualMaxChars: 800 }, overrides: {} }
    }
  );
  assert.equal(updated.action, "update");
  assert.equal(updated.ok, false);
  assert.match(updated.errors[0].message, /放不下这篇规则/);
  assert.equal(updated.budget.selfIncluded, false);
  assert.deepEqual(updated.budget.included, ["zulu-core"]);
  assert.deepEqual(updated.budget.evicted, []);
});
