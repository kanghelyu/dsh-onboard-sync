import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles, renderResidentPrompt, repositoryKey } from "../src/host/core.js";
import { GitHubSourceError } from "../src/host/github.js";
import { OnboardHost, PLUGIN_VERSION } from "../src/host/onboard.js";
import { DRAFT_CONFLICT_REMOTE_CODE } from "../src/shared/remote-errors.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const repoB = { owner: "acme", repo: "beta", ref: "main" };
const keyA = repositoryKey(repoA);

class MemoryStore {
  constructor() {
    this.state = null;
    this.writes = [];
    this.statePath = "memory://state.json";
  }
  async ensure() {}
  async readState() {
    return this.state ? JSON.parse(JSON.stringify(this.state)) : null;
  }
  async writeState(state) {
    this.state = JSON.parse(JSON.stringify(state));
    this.writes.push(this.state);
  }
  async loadSeed() {
    return null;
  }
}

function standardFile(standard) {
  const id = standard.id;
  const title = standard.title ?? id;
  const rule = standard.rule ?? `Always follow ${id}.`;
  const prompt = standard.prompt ?? `Follow ${id} and cite evidence.`;
  const activation = standard.activation ?? "always";
  const workspaces = standard.workspaces ?? [];
  const match = workspaces.length
    ? `match:\n  workspaces:\n${workspaces.map((pattern) => `    - ${JSON.stringify(pattern)}`).join("\n")}`
    : "match:\n  workspaces: []";
  return [
    "---",
    `id: ${JSON.stringify(id)}`,
    `title: ${JSON.stringify(title)}`,
    'summary: "Summary"',
    'category: "ops"',
    'priority: "core"',
    'owner: "team"',
    `activation: ${JSON.stringify(activation)}`,
    'version: "1"',
    'updated: "2026-01-02"',
    match,
    "checks:",
    '  - "检查"',
    `prompt: ${JSON.stringify(prompt)}`,
    `rule: ${JSON.stringify(rule)}`,
    "---",
    "",
    `# ${title}`,
    "",
    "Details.",
    ""
  ].join("\n");
}

function snapshotFor(repository, standards = [{ id: "rule-a", title: "Rule A", rule: "Always run tests." }], { explicit = true } = {}) {
  const files = {};
  for (const standard of standards) files[`standards/${standard.id}.md`] = standardFile(standard);
  files[".onboard-sync.json"] = JSON.stringify(
    explicit
      ? { name: "Fixture", version: "1.0.0", standards: standards.map((standard) => ({ file: `standards/${standard.id}.md` })) }
      : { name: "Fixture Auto", version: "1.0.0" }
  );
  return buildSnapshotFromFiles({ files, repository, treeSha: "a".repeat(8) });
}

function sideClient(state) {
  return {
    async fetchSnapshot({ repository, etag }) {
      state.fetches += 1;
      state.etagsSeen.push(etag ?? null);
      if (state.failFetch) throw state.failFetch;
      if (state.notModifiedEtag && etag === state.notModifiedEtag) {
        return { notModified: true, etag, checkedAt: "2026-12-20T12:00:00.000Z" };
      }
      const key = repositoryKey(repository);
      return JSON.parse(JSON.stringify(state.snapshots.get(key) ?? snapshotFor(repository)));
    },
    async fetchPullRequest({ number }) {
      if (state.failPullRequest) throw state.failPullRequest;
      const pr = state.prs.get(Number(number));
      if (!pr) throw new GitHubSourceError("not_found", `PR #${number} not found`);
      return { ...pr };
    },
    async proposeChange(args) {
      state.proposals.push(args);
      if (state.failPropose) throw new Error(state.failPropose);
      const number = state.nextPr;
      state.nextPr += 1;
      const pr = {
        number,
        state: "open",
        url: `https://github.com/${args.repository.owner}/${args.repository.repo}/pull/${number}`,
        title: args.title,
        branch: args.branch,
        base: args.baseRef || "main"
      };
      state.prs.set(number, pr);
      return { ...pr, submittedAt: "2026-12-20T12:00:00.000Z" };
    }
  };
}

function draft(overrides = {}) {
  return {
    id: "new-rule",
    title: "新规范",
    summary: "一句话摘要",
    category: "workflow",
    priority: "recommended",
    activation: "matching",
    owner: "team-a",
    tags: ["alpha"],
    workspaces: ["**/*.sql"],
    checks: ["检查 1"],
    rule: "修改 SQL 前先读取 schema。",
    prompt: "Read the schema before changing SQL.",
    version: "1",
    body: "# 新规范\n\n详细说明。",
    ...overrides
  };
}

async function setupState({ snapshot, explicit = true } = {}) {
  const state = {
    snapshots: new Map([[keyA, snapshot ?? snapshotFor(repoA, undefined, { explicit })]]),
    fetches: 0,
    etagsSeen: [],
    notModifiedEtag: null,
    proposals: [],
    prs: new Map(),
    nextPr: 41,
    failFetch: null,
    failPropose: null,
    failPullRequest: null
  };
  const client = sideClient(state);
  const store = new MemoryStore();
  const logger = { warn() {}, error() {}, info() {} };
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client,
    logger,
    autoRefresh: false
  });
  await host.init();
  const initial = await host.refresh("manual");
  assert.equal(initial.ok, true);
  return { host, store, state };
}

test("drafts are created, updated, validated, isolated per repository and deleted", async () => {
  const { host, store, state } = await setupState();
  const before = host.getStatus();
  assert.equal(before.version, PLUGIN_VERSION);
  assert.equal(before.drafts.length, 0);

  const created = await host.saveDraft({ draft: draft() });
  assert.equal(created.drafts.length, 1);
  const saved = created.drafts[0];
  assert.match(saved.localId, /^draft-[0-9a-f]{10}$/);
  assert.equal(saved.id, "new-rule");
  assert.equal(saved.sourcePath, "");
  assert.equal(saved.dirty, true);
  assert.equal(store.state.drafts.length, 1);
  assert.equal(store.state.drafts[0].repositoryKey, keyA);

  const validation = host.validateDraft({ localId: saved.localId, draft: saved });
  assert.equal(validation.ok, true);
  assert.equal(validation.action, "create");
  assert.equal(validation.targetPath, "standards/new-rule.md");
  assert.equal("markdown" in validation, false);
  assert.equal(host.validateDraft({ draft: { ...saved, rule: "" } }).errors.some((error) => error.field === "rule"), true);

  const updated = await host.saveDraft({
    localId: saved.localId,
    baseUpdatedAt: saved.updatedAt,
    draft: { title: "改过的标题" }
  });
  assert.equal(updated.drafts[0].title, "改过的标题");
  assert.equal(updated.drafts[0].id, "new-rule");
  assert.equal(updated.drafts[0].createdAt, saved.createdAt);
  assert.equal(updated.drafts[0].localId, saved.localId);
  await assert.rejects(host.saveDraft({ draft: {} }), /草稿还是空的/);
  assert.equal((await host.getStatus()).drafts.length, 1, "an entirely empty new draft is rejected");
  assert.equal(store.state.drafts[0].title, "改过的标题");

  // A draft belongs to the repository it was written for.
  const switchedResult = await host.saveSettings({ repository: repoB });
  assert.equal(switchedResult.ok, true);
  const switched = host.getStatus();
  assert.equal(switched.repository.repo, "beta");
  assert.equal(switched.drafts.length, 0);
  assert.equal(switched.draftsArchived, 1);
  await assert.rejects(host.submitDraft({ localId: saved.localId }), /另一个仓库/);
  assert.equal(state.proposals.length, 0);

  const backResult = await host.saveSettings({ repository: repoA });
  assert.equal(backResult.ok, true);
  const back = host.getStatus();
  assert.equal(back.drafts.length, 1);
  assert.equal(back.drafts[0].title, "改过的标题");

  const deleted = await host.deleteDraft({ localId: saved.localId, baseUpdatedAt: back.drafts[0].updatedAt });
  assert.equal(deleted.drafts.length, 0);
  assert.equal(store.state.drafts.length, 0);
  assert.ok(deleted.activity.some((entry) => entry.kind === "info" && /已删除本地草稿/.test(entry.message)));
  await assert.rejects(host.deleteDraft({ localId: saved.localId }), /找不到要删除的草稿/);
});

test("submitting opens a PR, tracks its lifecycle and allows a merged draft to be revised", async () => {
  const { host, store, state } = await setupState();
  const created = await host.saveDraft({ draft: draft() });
  const localId = created.drafts[0].localId;

  const first = await host.submitDraft({
    localId,
    baseUpdatedAt: created.drafts[0].updatedAt,
    title: "docs(onboard): add new-rule",
    description: "新增 SQL 规范"
  });
  assert.equal(state.proposals.length, 1);
  const call = state.proposals[0];
  assert.equal(call.repository.owner, "acme");
  assert.equal(call.baseRef, "main");
  assert.match(call.branch, /^onboard\/new-rule-\d{14}-[0-9a-f]{4}$/);
  assert.equal(call.files.length, 1);
  assert.equal(call.files[0].path, "standards/new-rule.md");
  assert.match(call.files[0].content, /id: "new-rule"/);
  assert.match(call.files[0].content, /rule: "修改 SQL 前先读取 schema。"/);
  assert.match(call.body, /新增 SQL 规范/);
  assert.match(call.body, /standards\/new-rule\.md/);
  assert.equal(call.manifest.path, ".onboard-sync.json");
  const edited = call.manifest.transform(JSON.stringify({ name: "Fixture", version: "1.0.0", standards: ["standards/rule-a.md"] }));
  assert.equal(edited.changed, true);
  assert.deepEqual(JSON.parse(edited.content).standards, ["standards/rule-a.md", "standards/new-rule.md"]);

  assert.equal(first.drafts[0].proposal.number, 41);
  assert.equal(first.drafts[0].proposal.state, "open");
  assert.equal(first.drafts[0].proposal.branch, call.branch);
  assert.equal(first.drafts[0].dirty, false);
  assert.ok(first.activity.some((entry) => entry.kind === "author" && /已提交 PR #41/.test(entry.message)));
  assert.equal(store.state.drafts[0].proposal.number, 41);

  // While the PR is open, another submit rechecks and refuses without refreshing.
  const fetchesBefore = state.fetches;
  await assert.rejects(host.submitDraft({ localId, baseUpdatedAt: first.drafts[0].updatedAt }), /已有待审核的 PR #41/);
  assert.equal(state.proposals.length, 1);
  assert.equal(state.fetches, fetchesBefore);

  // The PR gets merged upstream; the draft is edited and re-submitted. The
  // stale snapshot plus the PR check must converge on a revision of the new file.
  state.prs.set(41, { ...state.prs.get(41), state: "merged" });
  state.snapshots.set(
    keyA,
    snapshotFor(repoA, [
      { id: "rule-a", title: "Rule A", rule: "Always run tests." },
      { id: "new-rule", title: "新规范", rule: "修改 SQL 前先读取 schema。", activation: "matching", workspaces: ["**/*.sql"] }
    ])
  );
  const saved = await host.saveDraft({
    localId,
    baseUpdatedAt: first.drafts[0].updatedAt,
    draft: { title: "新规范 v2" }
  });
  assert.equal(saved.drafts[0].dirty, true);
  assert.equal(saved.drafts[0].sourcePath, "");

  const second = await host.submitDraft({ localId, baseUpdatedAt: saved.drafts[0].updatedAt, description: "修订标题" });
  assert.equal(state.proposals.length, 2);
  const call2 = state.proposals[1];
  assert.equal(call2.files[0].path, "standards/new-rule.md");
  assert.equal(call2.baseRef, "main");
  assert.match(call2.branch, /^onboard\/new-rule-/);
  assert.notEqual(call2.branch, call.branch);
  assert.match(call2.body, /修订/);
  assert.match(call2.body, /standards\/new-rule\.md/);
  assert.notEqual(call2.files[0].content, call.files[0].content);

  assert.equal(second.drafts[0].proposal.number, 42);
  assert.equal(second.drafts[0].proposal.state, "open");
  assert.equal(second.drafts[0].sourcePath, "standards/new-rule.md");
  assert.equal(second.drafts[0].dirty, false);
  const mergedNotices = second.activity.filter((entry) => entry.kind === "author" && /PR #41 已合并/.test(entry.message));
  assert.equal(mergedNotices.length, 1);
  assert.equal(store.state.drafts[0].proposal.number, 42);
  assert.equal(store.state.drafts[0].sourcePath, "standards/new-rule.md");
  assert.equal(host.validateDraft({ localId, draft: second.drafts[0] }).action, "update");

  // Closing is terminal and idempotent: repeated refreshes do not spam activity.
  state.prs.set(42, { ...state.prs.get(42), state: "closed" });
  const closed = await host.refreshProposal({ localId });
  assert.equal(closed.drafts[0].proposal.state, "closed");
  assert.equal(closed.drafts[0].dirty, false);
  const closedAgain = await host.refreshProposal({ localId });
  assert.equal(closedAgain.drafts[0].proposal.state, "closed");
  assert.equal(closedAgain.activity.filter((entry) => /PR #42 已关闭/.test(entry.message)).length, 1);
});

test("a draft re-checked as merged is never blocked by an already-merged PR", async () => {
  const { host, state } = await setupState();
  const created = await host.saveDraft({ draft: draft({ id: "quick-rule", title: "Quick rule" }) });
  const localId = created.drafts[0].localId;
  await host.submitDraft({ localId, baseUpdatedAt: created.drafts[0].updatedAt });
  assert.equal(state.proposals.length, 1);

  // No manual "refresh PR" action, and the local snapshot is still stale.
  state.prs.set(41, { ...state.prs.get(41), state: "merged" });
  state.snapshots.set(
    keyA,
    snapshotFor(repoA, [
      { id: "rule-a", title: "Rule A", rule: "Always run tests." },
      { id: "quick-rule", title: "Quick rule", rule: "修改 SQL 前先读取 schema。", activation: "matching", workspaces: ["**/*.sql"] }
    ])
  );
  const saved = await host.saveDraft({
    localId,
    baseUpdatedAt: created.drafts[0].updatedAt,
    draft: { rule: "提交前先检查冲突。" }
  });
  const result = await host.submitDraft({ localId, baseUpdatedAt: saved.drafts[0].updatedAt });
  assert.equal(state.proposals.length, 2);
  assert.equal(state.proposals[1].files[0].path, "standards/quick-rule.md");
  assert.equal(result.drafts[0].proposal.state, "open");
  assert.equal(result.drafts[0].proposal.number, 42);
  assert.equal(result.drafts[0].sourcePath, "standards/quick-rule.md");
});

test("an id claimed between preflight and submit is rejected before any write", async () => {
  const { host, state } = await setupState();
  const created = await host.saveDraft({ draft: draft({ id: "race-rule", title: "Race rule" }) });
  const localId = created.drafts[0].localId;
  state.snapshots.set(
    keyA,
    snapshotFor(repoA, [
      { id: "rule-a", title: "Rule A", rule: "Always run tests." },
      { id: "race-rule", title: "Someone else's rule", rule: "Never overwrite me." }
    ])
  );
  await assert.rejects(host.submitDraft({ localId, baseUpdatedAt: created.drafts[0].updatedAt }), (error) => {
    assert.match(error.message, /已被仓库中的 standards\/race-rule\.md 占用/);
    assert.equal(error.code, "invalid");
    assert.equal(error.details[0].field, "id");
    return true;
  });
  assert.equal(state.proposals.length, 0);
  const after = host.getStatus().drafts[0];
  assert.equal(after.proposal, null);
  assert.equal(after.title, "Race rule");
});

test("refresh and GitHub write failures surface cleanly without losing or faking a proposal", async () => {
  const { host, state } = await setupState();
  const created = await host.saveDraft({ draft: draft({ id: "retry-rule", title: "Retry rule" }) });
  const localId = created.drafts[0].localId;

  state.failFetch = new GitHubSourceError("network", "offline");
  await assert.rejects(host.submitDraft({ localId, baseUpdatedAt: created.drafts[0].updatedAt }), /提交前无法确认仓库最新状态/);
  assert.equal(state.proposals.length, 0);
  state.failFetch = null;

  state.failPropose = "server exploded";
  await assert.rejects(host.submitDraft({ localId, baseUpdatedAt: created.drafts[0].updatedAt }), /提交 PR 失败：server exploded/);
  assert.equal(state.proposals.length, 1);
  let after = host.getStatus().drafts[0];
  assert.equal(after.proposal, null);
  assert.equal(after.dirty, true);
  state.failPropose = null;

  state.failPullRequest = new GitHubSourceError("network", "PR lookup down");
  const result = await host.submitDraft({ localId, baseUpdatedAt: created.drafts[0].updatedAt });
  assert.equal(result.drafts[0].proposal.number, 41);
  assert.equal(result.drafts[0].proposal.state, "open");
  state.failPullRequest = null;
});

test("auto-discovery repositories get no manifest update, while explicit manifests are registered", async () => {
  const autoSnapshot = snapshotFor(repoA, undefined, { explicit: false });
  assert.equal(autoSnapshot.manifestSource, "manifest");
  assert.deepEqual(autoSnapshot.manifestFiles, []);
  const auto = await setupState({ snapshot: autoSnapshot });
  const autoCreated = await auto.host.saveDraft({ draft: draft({ id: "auto-rule", title: "Auto rule" }) });
  await auto.host.submitDraft({
    localId: autoCreated.drafts[0].localId,
    baseUpdatedAt: autoCreated.drafts[0].updatedAt
  });
  assert.equal(auto.state.proposals[0].manifest, null);
  assert.equal(auto.state.proposals[0].files[0].path, "standards/auto-rule.md");

  const explicit = await setupState();
  const explicitCreated = await explicit.host.saveDraft({ draft: draft({ id: "listed-rule", title: "Listed rule" }) });
  await explicit.host.submitDraft({
    localId: explicitCreated.drafts[0].localId,
    baseUpdatedAt: explicitCreated.drafts[0].updatedAt
  });
  assert.ok(explicit.state.proposals[0].manifest);
  const transformed = explicit.state.proposals[0].manifest.transform('{"standards":[{"file":"standards/rule-a.md","priority":"core"}]}');
  assert.equal(transformed.changed, true);
  assert.deepEqual(JSON.parse(transformed.content).standards, [{ file: "standards/rule-a.md", priority: "core" }, "standards/listed-rule.md"]);
});

test("a legacy cache without manifest metadata is fully refetched before authoring relies on it", async () => {
  const { host, state } = await setupState();
  // Simulate a state.json written before manifestSource / manifestFiles existed.
  delete host.cache.manifestSource;
  delete host.cache.manifestFiles;
  host.cache.etag = '"legacy-etag"';
  state.notModifiedEtag = '"legacy-etag"';

  const created = await host.saveDraft({ draft: draft({ id: "legacy-rule", title: "Legacy rule" }) });
  const result = await host.submitDraft({
    localId: created.drafts[0].localId,
    baseUpdatedAt: created.drafts[0].updatedAt
  });

  // The 304-capable legacy ETag must be ignored for one full fetch; otherwise
  // the stale cache survives and the new file is never registered in the manifest.
  assert.equal(state.etagsSeen[0], null);
  assert.equal(state.etagsSeen[1], null);
  assert.equal(host.cache.manifestSource, "manifest");
  assert.deepEqual(host.cache.manifestFiles, ["standards/rule-a.md"]);
  assert.equal(result.manifestSource, "manifest");
  assert.ok(state.proposals[0].manifest, "explicit manifest should be updated on the first submit after upgrade");
  const edited = state.proposals[0].manifest.transform('{"standards":["standards/rule-a.md"]}');
  assert.deepEqual(JSON.parse(edited.content).standards, ["standards/rule-a.md", "standards/legacy-rule.md"]);
});

test("draft revision locks reject stale saves, deletes and submits without changing state", async () => {
  const { host, state } = await setupState();
  const created = await host.saveDraft({ draft: draft() });
  const localId = created.drafts[0].localId;
  const current = created.drafts[0].updatedAt;
  const stale = "2020-01-01T00:00:00.000Z";
  assert.notEqual(current, stale);

  await assert.rejects(host.saveDraft({ localId, baseUpdatedAt: stale, draft: { title: "覆盖别人的修改" } }), (error) => {
    assert.equal(error.code, DRAFT_CONFLICT_REMOTE_CODE, "conflict code must be a RemoteError code the DSH gateway preserves");
    assert.equal(error.isDSHRemoteError, true, "DSH RPC gateways recognize RemoteError structurally");
    assert.match(error.message, /另一个窗口或标签页/);
    return true;
  });
  await assert.rejects(host.saveDraft({ localId, draft: { title: "缺少版本" } }), /缺少草稿版本信息/);
  assert.equal(host.getStatus().drafts[0].title, "新规范");
  assert.equal(host.getStatus().drafts[0].updatedAt, current);

  await assert.rejects(host.deleteDraft({ localId, baseUpdatedAt: stale }), /另一个窗口或标签页/);
  await assert.rejects(host.submitDraft({ localId, baseUpdatedAt: stale }), /另一个窗口或标签页/);
  assert.equal(host.getStatus().drafts.length, 1);
  assert.equal(state.proposals.length, 0);

  // A concurrent second save advances updatedAt; the first editor's base is now stale.
  const saved = await host.saveDraft({ localId, baseUpdatedAt: current, draft: { title: "窗口 A 的标题" } });
  assert.equal(saved.drafts[0].title, "窗口 A 的标题");
  await assert.rejects(host.saveDraft({ localId, baseUpdatedAt: current, draft: { title: "窗口 B 的标题" } }), /另一个窗口或标签页/);
  assert.equal(host.getStatus().drafts[0].title, "窗口 A 的标题");

  // The fresh revision can be deleted.
  const deleted = await host.deleteDraft({ localId, baseUpdatedAt: saved.drafts[0].updatedAt });
  assert.equal(deleted.drafts.length, 0);
});

test("validateDraft RPC reports the live resident budget and submit refuses an evicting always rule", async () => {
  const longRule = "发布前先检查构建产物与回滚步骤，并确保回滚脚本已经过演练，避免在紧急情况下才发现回滚不可用。";
  const snapshot = snapshotFor(repoA, [
    { id: "zulu-core", title: "Zulu Core", rule: longRule, priority: "core", activation: "always" }
  ], { explicit: false });
  const { host, state } = await setupState({ snapshot });
  const baseline = renderResidentPrompt(host.cache, host.settings);
  assert.deepEqual(baseline.included, ["zulu-core"]);
  await host.saveSettings({ injection: { maxChars: baseline.chars + 50 } });

  const created = await host.saveDraft({
    draft: draft({
      id: "alpha-now",
      title: "Alpha",
      priority: "core",
      activation: "always",
      workspaces: [],
      rule: "短规则。",
      body: "# Alpha\n\n细节"
    })
  });
  const localId = created.drafts[0].localId;
  const saved = created.drafts[0];

  const checked = host.validateDraft({ localId, draft: saved });
  assert.equal(checked.ok, false);
  assert.equal(checked.errors[0].field, "budget");
  assert.match(checked.errors[0].message, /会挤出已有规则：.*zulu-core/);
  assert.match(checked.errors[0].message, /设置/);
  assert.equal(checked.budget.maxChars, baseline.chars + 50);
  assert.equal(checked.budget.selfIncluded, true);
  assert.deepEqual(checked.budget.evicted, ["zulu-core"]);

  await assert.rejects(
    host.submitDraft({ localId, baseUpdatedAt: saved.updatedAt }),
    (error) => {
      assert.match(error.message, /会挤出已有规则/);
      assert.equal(error.code, "invalid");
      assert.equal(error.details[0].field, "budget");
      return true;
    }
  );
  assert.equal(state.proposals.length, 0);
  assert.equal(host.getStatus().drafts[0].proposal, null);

  // Raising the budget makes the same draft pass validation and submission.
  await host.saveSettings({ injection: { maxChars: 1600 } });
  const roomy = host.validateDraft({ localId, draft: saved });
  assert.equal(roomy.ok, true, JSON.stringify(roomy.errors));
  assert.deepEqual(roomy.budget.evicted, []);
  const submitted = await host.submitDraft({ localId, baseUpdatedAt: saved.updatedAt });
  assert.equal(submitted.drafts[0].proposal.state, "open");
  assert.equal(state.proposals.length, 1);
});
