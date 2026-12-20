import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles, repositoryKey } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const branch = "onboard/rule-b-20261221050000-abcd";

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

function standardMd({ id, title, rule }) {
  return [
    "---",
    `id: ${JSON.stringify(id)}`,
    `title: ${JSON.stringify(title)}`,
    'summary: "Rule summary"',
    'category: "ops"',
    'priority: "core"',
    'owner: "team"',
    'activation: "always"',
    'version: "1"',
    'updated: "2026-12-21"',
    "match:",
    "  workspaces: []",
    "checks:",
    '  - "check one"',
    `rule: ${JSON.stringify(rule)}`,
    "---",
    "",
    `# ${title}`,
    "",
    "Details.",
    ""
  ].join("\n");
}

const baseFiles = {
  ".onboard-sync.json": JSON.stringify({ name: "Fixture", version: "1.0.0", standards: [{ file: "standards/rule-a.md" }] }),
  "standards/rule-a.md": standardMd({ id: "rule-a", title: "Rule A", rule: "Always run tests." })
};
const headFiles = {
  ".onboard-sync.json": JSON.stringify({
    name: "Fixture",
    version: "1.0.0",
    standards: [{ file: "standards/rule-a.md" }, { file: "standards/rule-b.md" }]
  }),
  "standards/rule-a.md": baseFiles["standards/rule-a.md"],
  "standards/rule-b.md": standardMd({ id: "rule-b", title: "Rule B", rule: "Always write a rollback plan." })
};

function rawPr(overrides = {}) {
  return {
    number: 12,
    title: "docs(onboard): add rule-b",
    body: "Adds rule-b",
    state: "open",
    merged: false,
    merged_at: null,
    html_url: "https://github.com/acme/alpha/pull/12",
    user: { login: "alice" },
    head: { ref: branch, sha: "a1b2c3d4e5f6", repo: { full_name: "acme/alpha" } },
    base: { ref: "main", sha: "basesha123456", repo: { full_name: "acme/alpha" } },
    draft: false,
    mergeable: true,
    mergeable_state: "clean",
    created_at: "2026-12-21T04:00:00Z",
    updated_at: "2026-12-21T04:10:00Z",
    merged_by: null,
    closed_at: null,
    ...overrides
  };
}

function makeDetail(overrides = {}) {
  return {
    repository: { owner: "acme", repo: "alpha" },
    pr: rawPr(),
    defaultBranch: "main",
    files: [
      { filename: "standards/rule-b.md", status: "added", additions: 19, deletions: 0, changes: 19 },
      { filename: ".onboard-sync.json", status: "modified", additions: 1, deletions: 1, changes: 2 }
    ],
    contents: {
      base: {
        "standards/rule-b.md": null,
        ".onboard-sync.json": baseFiles[".onboard-sync.json"]
      },
      head: {
        "standards/rule-b.md": headFiles["standards/rule-b.md"],
        ".onboard-sync.json": headFiles[".onboard-sync.json"]
      }
    },
    headTree: [".onboard-sync.json", "standards/rule-a.md", "standards/rule-b.md"],
    treeTruncated: false,
    ...overrides
  };
}

function makeState() {
  return {
    snapshot: buildSnapshotFromFiles({ files: baseFiles, repository: repoA, treeSha: "a".repeat(8) }),
    headSnapshot: buildSnapshotFromFiles({ files: headFiles, repository: repoA, treeSha: "b".repeat(8) }),
    detail: makeDetail(),
    fetches: 0,
    failSnapshot: null,
    failDetail: null,
    failMerge: null,
    failClose: null,
    failDelete: null,
    mergeCalls: [],
    closeCalls: [],
    deleteCalls: [],
    detailCalls: [],
    rawItems: []
  };
}

function fakeClient(state) {
  return {
    async fetchSnapshot() {
      state.fetches += 1;
      if (state.failSnapshot) throw state.failSnapshot;
      return JSON.parse(JSON.stringify(state.snapshot));
    },
    async listPullRequests() {
      return JSON.parse(JSON.stringify(state.rawItems));
    },
    async fetchReviewDetail({ number }) {
      state.detailCalls.push(Number(number));
      if (state.failDetail) throw state.failDetail;
      if (Number(number) !== state.detail.pr.number) {
        const error = new Error(`PR #${number} not found`);
        error.code = "not_found";
        throw error;
      }
      return JSON.parse(JSON.stringify(state.detail));
    },
    async mergePullRequest(args) {
      state.mergeCalls.push(JSON.parse(JSON.stringify(args)));
      if (state.failMerge) throw state.failMerge;
      state.snapshot = JSON.parse(JSON.stringify(state.headSnapshot));
      state.detail.pr = rawPr({ state: "closed", merged: true, merged_at: "2026-12-21T06:00:00Z", merged_by: { login: "reviewer" } });
      return {
        number: args.number,
        merged: true,
        sha: "mergecommitsha",
        message: "Pull Request successfully merged",
        url: `https://github.com/acme/alpha/pull/${args.number}`
      };
    },
    async closePullRequest(args) {
      state.closeCalls.push(JSON.parse(JSON.stringify(args)));
      if (state.failClose) throw state.failClose;
      state.detail.pr = rawPr({ state: "closed", closed_at: "2026-12-21T06:10:00Z" });
      return {
        number: args.number,
        state: "closed",
        url: `https://github.com/acme/alpha/pull/${args.number}`,
        title: state.detail.pr.title,
        branch,
        base: "main",
        closedAt: "2026-12-21T06:10:00Z"
      };
    },
    async deleteBranch(args) {
      state.deleteCalls.push(JSON.parse(JSON.stringify(args)));
      if (state.failDelete) throw state.failDelete;
      return true;
    }
  };
}

async function setup() {
  const state = makeState();
  const store = new MemoryStore();
  const logger = { warn() {}, error() {}, info() {} };
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository: repoA, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client: fakeClient(state),
    logger,
    autoRefresh: false
  });
  await host.init();
  const initial = await host.refresh("manual");
  assert.equal(initial.ok, true);
  return { host, store, state };
}

async function attachDraft(host) {
  await host.saveDraft({
    draft: {
      id: "rule-b",
      title: "Rule B",
      summary: "Rule summary",
      category: "ops",
      priority: "core",
      activation: "always",
      owner: "team",
      tags: ["alpha"],
      workspaces: [],
      checks: ["check one"],
      rule: "Always write a rollback plan.",
      version: "1",
      body: "# Rule B\n\nDetails."
    }
  });
  host.drafts[0].proposal = {
    number: 12,
    state: "open",
    url: "https://github.com/acme/alpha/pull/12",
    title: "docs(onboard): add rule-b",
    branch,
    base: "main"
  };
}

test("reviewList evaluates open PRs and merges compact summaries into the list", async () => {
  const { host, state } = await setup();
  state.rawItems = [
    rawPr(),
    rawPr({
      number: 9,
      state: "closed",
      merged: true,
      merged_at: "2026-12-20T06:00:00Z",
      head: { ref: "onboard/old-20261220000000-ffff", sha: "deadbeef0000", repo: { full_name: "acme/alpha" } }
    }),
    rawPr({
      number: 10,
      title: "fork attempt",
      state: "closed",
      head: { ref: branch, sha: "forkhead", repo: { full_name: "stranger/alpha" } }
    }),
    rawPr({
      number: 11,
      title: "unmanaged branch PR",
      head: { ref: "feature/random", sha: "randomsha", repo: { full_name: "acme/alpha" } }
    })
  ];
  const baseDetail = state.detail;
  host.client.fetchReviewDetail = async ({ number }) => {
    state.detailCalls.push(Number(number));
    const raw = state.rawItems.find((pr) => pr.number === Number(number));
    return JSON.parse(JSON.stringify({ ...baseDetail, pr: raw }));
  };
  const list = await host.reviewList({});
  assert.equal(list.ok, true);
  assert.equal(list.total, 4);
  assert.equal(list.openCount, 2);
  assert.equal(list.evaluated, 2, "both open same-repo PRs are evaluated in full (unmanaged branch included)");
  assert.equal(state.detailCalls.length, 2);
  const open = list.items.find((item) => item.number === 12);
  assert.equal(open.summary.mergeReady, true);
  assert.equal(open.summary.blockersCount, 0);
  assert.equal(open.summary.stats.added, 1);
  const merged = list.items.find((item) => item.number === 9);
  assert.equal(merged.state, "merged");
  assert.equal(merged.summary, null);
  const fork = list.items.find((item) => item.number === 10);
  assert.equal(fork.sameRepo, false);
  assert.equal(fork.summary, null);
  assert.equal(state.detailCalls.includes(10), false);
  const unmanaged = list.items.find((item) => item.number === 11);
  assert.equal(unmanaged.managedBranch, false);
  assert.equal(unmanaged.summary.mergeReady, false);
  assert.match(unmanaged.summary.blocker, /不是受管/);
});

test("reviewList caps costly details and reports per-item detail failures", async () => {
  const { host, state } = await setup();
  state.rawItems = Array.from({ length: 11 }, (_, index) => rawPr({ number: 100 + index }));
  let calls = 0;
  const client = host.client;
  const original = client.fetchReviewDetail;
  client.fetchReviewDetail = async (args) => {
    calls += 1;
    if (args.number === 101) throw new Error("boom detail");
    return original(args);
  };
  // The fake only knows PR #12; point it at that fixture for every allowed number.
  state.detail.pr = rawPr({ number: 100 });
  client.fetchReviewDetail = async (args) => {
    calls += 1;
    if (args.number === 101) throw new Error("boom detail");
    return JSON.parse(JSON.stringify({ ...state.detail, pr: rawPr({ number: args.number }) }));
  };
  const list = await host.reviewList({});
  assert.equal(list.items.length, 11);
  assert.equal(list.evaluated, 7, "8 attempts, one failed");
  assert.equal(list.skipped, 3);
  assert.equal(calls, 8);
  const failed = list.items.find((item) => item.number === 101);
  assert.equal(failed.summary, null);
  assert.equal(failed.summaryError, "boom detail");
  const skipped = list.items.find((item) => item.number === 108);
  assert.equal(skipped.summarySkipped, true);
  const evaluated = list.items.find((item) => item.number === 100);
  assert.equal(evaluated.summary.mergeReady, true);
});

test("reviewDetail returns the full checkable payload and validates the PR number", async () => {
  const { host } = await setup();
  const detail = await host.fetchReviewDetail({ number: 12 });
  assert.equal(detail.ok, true);
  assert.equal(detail.verdict.mergeReady, true);
  assert.equal(detail.verdict.blockers.length, 0);
  assert.equal(detail.changes.length, 1);
  assert.equal(detail.changes[0].kind, "added");
  assert.equal(detail.changes[0].id, "rule-b");
  assert.equal(detail.manifest.mode, "explicit");
  assert.equal(detail.stats.manifestChanged, true);
  assert.ok(detail.checks.some((check) => check.key === "gate" && check.ok));
  for (const bad of [0, -3, "12abc", null, { x: 1 }]) {
    await assert.rejects(host.fetchReviewDetail({ number: bad }), /PR 编号不合法/);
  }
});

test("reviewMerge refuses a stale headSha and gate blockers without touching GitHub write APIs", async () => {
  const { host, state } = await setup();
  await assert.rejects(
    host.reviewMerge({ number: 12, headSha: "deadbeef0000" }),
    /PR 在审阅后有了新提交/
  );
  assert.equal(state.mergeCalls.length, 0);

  state.detail.pr = rawPr({ draft: true });
  await assert.rejects(host.reviewMerge({ number: 12, headSha: "a1b2c3d4e5f6" }), /审阅门禁未通过：.*草稿/);
  assert.equal(state.mergeCalls.length, 0);

  state.detail.pr = rawPr({ head: { ref: "feature/hijack", sha: "a1b2c3d4e5f6", repo: { full_name: "acme/alpha" } } });
  await assert.rejects(host.reviewMerge({ number: 12, headSha: "a1b2c3d4e5f6" }), /审阅门禁未通过：.*不是受管/);
  assert.equal(state.mergeCalls.length, 0);

  state.detail.pr = rawPr({ head: { ref: branch, sha: "a1b2c3d4e5f6", repo: { full_name: "stranger/alpha" } } });
  await assert.rejects(host.reviewMerge({ number: 12, headSha: "a1b2c3d4e5f6" }), /审阅门禁未通过：.*[Ff]ork|同仓库/);
  assert.equal(state.mergeCalls.length, 0);
});

test("reviewMerge merges with the freshly validated headSha, cleans the branch, refreshes standards and updates the draft", async () => {
  const { host, store, state } = await setup();
  await attachDraft(host);
  const before = host.getStatus();
  assert.equal(before.standards.length, 1);
  assert.equal(before.drafts[0].proposal.state, "open");

  const result = await host.reviewMerge({ number: 12, headSha: "a1b2c3d4e5f6" });
  assert.equal(result.ok, true);
  assert.equal(result.merged, true);
  assert.equal(result.sha, "mergecommitsha");
  assert.equal(result.refresh.ok, true);
  assert.equal(result.draftUpdated, 1);
  assert.deepEqual(state.mergeCalls[0], {
    repository: repoA,
    number: 12,
    sha: "a1b2c3d4e5f6",
    title: "docs(onboard): add rule-b",
    message: "Reviewed via DSH Onboard Sync Review Room; gate checks passed before merge."
  });
  assert.deepEqual(state.deleteCalls[0], { repository: repoA, branch });

  const after = host.getStatus();
  assert.equal(after.standards.length, 2);
  const draft = after.drafts[0];
  assert.equal(draft.proposal.state, "merged");
  assert.equal(draft.sourcePath, "standards/rule-b.md");
  assert.equal(store.state.drafts[0].proposal.state, "merged");
  const reviewActivity = after.activity.find((entry) => entry.kind === "review");
  assert.match(reviewActivity.message, /审阅室已合并 PR #12/);
  assert.equal(reviewActivity.detail.action, "merged");
  assert.equal(reviewActivity.detail.refreshOk, true);
  assert.equal(reviewActivity.detail.branchCleanup.ok, true);

  const archived = await host.fetchReviewDetail({ number: 12 });
  assert.equal(archived.state, "merged");
  assert.equal(archived.reviewOutcome.action, "merged");
  assert.equal(archived.reviewOutcome.refreshOk, true);
  assert.equal(archived.reviewOutcome.branchCleanup.ok, true);
});

test("reviewMerge stays successful when branch cleanup or the follow-up refresh fails", async () => {
  const { host, state } = await setup();
  state.failDelete = new Error("branch delete denied");
  state.failSnapshot = new Error("network down after merge");
  const result = await host.reviewMerge({ number: 12, headSha: "a1b2c3d4e5f6" });
  assert.equal(result.merged, true);
  assert.equal(result.branchCleanup.ok, false);
  assert.match(result.branchCleanup.message, /branch delete denied/);
  assert.equal(result.refresh.ok, false);
  assert.match(result.refresh.error, /network down/);
  assert.equal(result.status.status.state, "error", "the failed refresh is reflected honestly in status");

  const archived = await host.fetchReviewDetail({ number: 12 });
  assert.equal(archived.state, "merged");
  assert.equal(archived.reviewOutcome.action, "merged");
  assert.equal(archived.reviewOutcome.refreshOk, false, "the archived PR records the failed follow-up refresh");
  assert.equal(archived.reviewOutcome.branchCleanup.ok, false);
  assert.equal(archived.reviewOutcome.at, result.status.activity.find((entry) => entry.kind === "review").at);
});

test("reviewClose closes a clean open PR, cleans its branch and marks the matching draft closed", async () => {
  const { host, store, state } = await setup();
  await attachDraft(host);
  // Closing is allowed even when content would block a merge (e.g. draft PR).
  state.detail.pr = rawPr({ draft: true });
  const fetchesBefore = state.fetches;
  const result = await host.reviewClose({ number: 12, headSha: "a1b2c3d4e5f6" });
  assert.equal(result.ok, true);
  assert.equal(result.closed, true);
  assert.equal(result.draftUpdated, 1);
  assert.deepEqual(state.closeCalls[0], { repository: repoA, number: 12 });
  assert.deepEqual(state.deleteCalls[0], { repository: repoA, branch });
  assert.equal(state.fetches, fetchesBefore, "closing does not refresh the standards cache");
  const after = host.getStatus();
  assert.equal(after.standards.length, 1);
  assert.equal(after.drafts[0].proposal.state, "closed");
  assert.equal(store.state.drafts[0].proposal.state, "closed");
  const activity = after.activity.find((entry) => entry.kind === "review");
  assert.match(activity.message, /审阅室已关闭 PR #12/);
  assert.equal(activity.detail.action, "closed");

  const archived = await host.fetchReviewDetail({ number: 12 });
  assert.equal(archived.state, "closed");
  assert.equal(archived.reviewOutcome.action, "closed");
  assert.equal(archived.reviewOutcome.branchCleanup.ok, true);
});

test("reviewClose refuses stale headSha and terminal or foreign PRs", async () => {
  const { host, state } = await setup();
  await assert.rejects(host.reviewClose({ number: 12, headSha: "badf00d12345" }), /PR 在审阅后有了新提交/);
  assert.equal(state.closeCalls.length, 0);

  state.detail.pr = rawPr({ state: "closed", merged: true, merged_at: "2026-12-21T06:00:00Z" });
  await assert.rejects(host.reviewClose({ number: 12, headSha: "a1b2c3d4e5f6" }), /不能从审阅室关闭/);
  assert.equal(state.closeCalls.length, 0);

  state.detail.pr = rawPr({ head: { ref: branch, sha: "a1b2c3d4e5f6", repo: { full_name: "stranger/alpha" } } });
  await assert.rejects(host.reviewClose({ number: 12, headSha: "a1b2c3d4e5f6" }), /不能从审阅室关闭/);
  assert.equal(state.closeCalls.length, 0);
});

test("review operations require a valid reviewed headSha before touching GitHub", async () => {
  const { host, state } = await setup();
  const before = state.detailCalls.length;
  for (const bad of [undefined, null, "", "   ", "not-a-sha", "abc", "12345678zz", 12345]) {
    await assert.rejects(host.reviewMerge({ number: 12, headSha: bad }), /缺少审阅快照 headSha/);
    await assert.rejects(host.reviewClose({ number: 12, headSha: bad }), /缺少审阅快照 headSha/);
  }
  assert.equal(state.detailCalls.length, before, "invalid headSha is rejected before reading the PR");
  assert.equal(state.mergeCalls.length, 0);
  assert.equal(state.closeCalls.length, 0);
});

test("review operations validate input before any GitHub call", async () => {
  const { host, state } = await setup();
  const before = state.detailCalls.length;
  await assert.rejects(host.reviewMerge({ number: "nope" }), /PR 编号不合法/);
  await assert.rejects(host.reviewClose({ number: 0 }), /PR 编号不合法/);
  assert.equal(state.detailCalls.length, before);
});
