import test from "node:test";
import assert from "node:assert/strict";
import {
  REVIEW_LIMITS,
  buildReviewDetail,
  diffStandardFields,
  isAllowedReviewPath,
  isManagedReviewBranch,
  isStandardReviewPath,
  lineDiff,
  normalizePullRequest,
  reviewPathKind,
  summarizeReview
} from "../src/host/review.js";

const repo = { owner: "acme", repo: "alpha", ref: "main" };
const repoFull = "acme/alpha";
const branch = "onboard/rule-a-20261221050000-abcd";

function standardMd({
  id = "rule-a",
  title = "Rule A",
  rule = "Always run the test suite before merging.",
  summary = "Short summary",
  body = "# Rule A\n\nDetails.",
  workspaces = []
} = {}) {
  const lines = [
    "---",
    `id: ${JSON.stringify(id)}`,
    `title: ${JSON.stringify(title)}`,
    `summary: ${JSON.stringify(summary)}`,
    'category: "ops"',
    'priority: "core"',
    'owner: "team"',
    'activation: "always"',
    'version: "1"',
    'updated: "2026-01-02"',
    workspaces.length ? `match:\n  workspaces:\n${workspaces.map((item) => `    - ${JSON.stringify(item)}`).join("\n")}` : "match:\n  workspaces: []",
    "checks:",
    '  - "run tests"',
    `rule: ${JSON.stringify(rule)}`,
    "---",
    "",
    body,
    ""
  ];
  return lines.join("\n");
}

function manifest(files, extra = {}) {
  return JSON.stringify({
    name: "Fixture",
    version: "1.0.0",
    ...extra,
    standards: files.map((file) => ({ file }))
  });
}

function makePr(overrides = {}) {
  const state = overrides.state ?? "open";
  const merged = overrides.merged ?? false;
  const base = {
    number: 7,
    title: "docs(onboard): add rule-a",
    body: "Adds a standard.",
    state,
    merged,
    merged_at: merged ? "2026-12-21T05:00:00Z" : null,
    html_url: "https://github.com/acme/alpha/pull/7",
    user: { login: "alice" },
    head: { ref: branch, sha: "abc1234def", repo: { full_name: repoFull } },
    base: { ref: "main", sha: "base1234", repo: { full_name: repoFull } },
    draft: false,
    mergeable: true,
    mergeable_state: "clean",
    created_at: "2026-12-21T04:00:00Z",
    updated_at: "2026-12-21T04:10:00Z",
    closed_at: state === "closed" || merged ? "2026-12-21T05:00:00Z" : null,
    merged_by: merged ? { login: "alice" } : null
  };
  const out = { ...base, ...overrides };
  if (overrides.head) out.head = { ...base.head, ...overrides.head };
  if (overrides.base) out.base = { ...base.base, ...overrides.base };
  return out;
}

function makeDetail(overrides = {}) {
  const baseManifest = overrides.baseManifest ?? manifest(["standards/old-a.md"]);
  const headManifest = overrides.headManifest ?? manifest(["standards/old-a.md", "standards/rule-a.md"]);
  const files = overrides.files ?? [
    { filename: "standards/rule-a.md", status: "added", additions: 24, deletions: 0, changes: 24 },
    { filename: ".onboard-sync.json", status: "modified", additions: 2, deletions: 1, changes: 3 }
  ];
  const contents = overrides.contents ?? {
    base: { [".onboard-sync.json"]: baseManifest },
    head: {
      "standards/rule-a.md": standardMd(),
      [".onboard-sync.json"]: headManifest
    }
  };
  const headTree = overrides.headTree ?? {
    files: ["standards/old-a.md", "standards/rule-a.md", ".onboard-sync.json"]
  };
  let resolvedTree;
  if (overrides.headTree === undefined) {
    resolvedTree = headTree.files.map((path) => ({ path, type: "blob" }));
  } else if (overrides.headTree === null) {
    resolvedTree = null;
  } else if (Array.isArray(overrides.headTree)) {
    resolvedTree = overrides.headTree;
  } else if (Array.isArray(overrides.headTree.files)) {
    resolvedTree = overrides.headTree.files.map((path) => ({ path, type: "blob" }));
  } else {
    resolvedTree = overrides.headTree;
  }
  return buildReviewDetail({
    repository: repo,
    pr: overrides.pr ?? makePr(),
    defaultBranch: overrides.defaultBranch === undefined ? "main" : overrides.defaultBranch,
    files,
    contents,
    headTree: resolvedTree,
    treeTruncated: overrides.treeTruncated ?? false,
    existingStandards: overrides.existingStandards ?? [{ id: "old-a", sourcePath: "standards/old-a.md" }],
    generatedAt: "2026-12-21T05:01:00Z"
  });
}

test("review path and branch helpers only accept managed standards targets", () => {
  assert.equal(isManagedReviewBranch(branch), true);
  assert.equal(isManagedReviewBranch("onboard/rollback-before-rollout-20261220171007-5e19"), true);
  assert.equal(isManagedReviewBranch("main"), false);
  assert.equal(isManagedReviewBranch("onboard/../../etc-20261221050000-abcd"), false);
  assert.equal(isManagedReviewBranch("onboard/Rule-20261221050000-abcd"), false);
  assert.equal(isAllowedReviewPath("standards/rule-a.md"), true);
  assert.equal(isAllowedReviewPath(".onboard-sync.json"), true);
  assert.equal(isAllowedReviewPath("standards/rule-a.md.bak"), false);
  assert.equal(isAllowedReviewPath("src/host/core.js"), false);
  assert.equal(isAllowedReviewPath("standards/README.md"), false);
  assert.equal(isAllowedReviewPath("standards/readme.md"), false);
  assert.equal(isStandardReviewPath("standards/ab.md"), true);
  assert.equal(isStandardReviewPath("standards/a.md"), false);
  assert.equal(reviewPathKind(".onboard-sync.json"), "manifest");
  assert.equal(reviewPathKind("standards/rule-a.md"), "standard");
  assert.equal(reviewPathKind("README.md"), "other");
});

test("normalizePullRequest handles merged, closed, fork and baseline fields", () => {
  const merged = normalizePullRequest(makePr({ state: "closed", merged: true, merged_at: "2026-12-21T05:00:00Z" }), repo);
  assert.equal(merged.state, "merged");
  assert.equal(merged.sameRepo, true);
  assert.equal(merged.managedBranch, true);
  assert.equal(merged.mergedBy, "alice");

  const closed = normalizePullRequest(makePr({ state: "closed" }), repo);
  assert.equal(closed.state, "closed");
  assert.equal(closed.mergedAt, null);

  const fork = normalizePullRequest(makePr({ head: { repo: { full_name: "someone/alpha" } } }), repo);
  assert.equal(fork.sameRepo, false);
  assert.equal(fork.managedBranch, true);

  const missingRepo = normalizePullRequest(makePr({ head: { repo: null } }), repo);
  assert.equal(missingRepo.sameRepo, false);

  const missingMergeable = normalizePullRequest(makePr({ mergeable: undefined }), repo);
  assert.equal(missingMergeable.mergeable, null);
});

test("diffStandardFields lists added, changed and removed fields without empty noise", () => {
  const before = {
    id: "rule-a",
    title: "Rule A",
    rule: "Old rule.",
    tags: ["a"],
    match: { workspaces: [] },
    checks: ["c1"]
  };
  const after = {
    id: "rule-a",
    title: "Rule A",
    rule: "New rule.",
    tags: ["a", "b"],
    match: { workspaces: ["packages/*"] },
    checks: ["c1", "c2"]
  };
  const changed = diffStandardFields(before, after);
  assert.deepEqual(changed.map((field) => field.key), ["rule", "tags", "workspaces", "checks"]);
  assert.equal(changed[0].important, true);
  assert.equal(changed[0].status, "changed");
  assert.equal(changed[0].before, "Old rule.");

  const added = diffStandardFields(null, { id: "new-one", title: "New", rule: "R", tags: [], checks: [] });
  assert.deepEqual(added.map((field) => field.key), ["id", "title", "rule"]);
  assert.equal(added[0].status, "added");

  const removed = diffStandardFields({ id: "x-y", title: "X", checks: ["a"] }, null);
  assert.deepEqual(removed.map((field) => field.key), ["id", "title", "checks"]);
  assert.equal(removed[0].status, "removed");
});

test("lineDiff produces numbered hunks for edits, additions and deletions", () => {
  const changed = lineDiff("a\nb\nc", "a\nB\nc");
  assert.equal(changed.added, 1);
  assert.equal(changed.removed, 1);
  assert.equal(changed.fallback, false);
  assert.equal(changed.hunks.length, 1);
  assert.equal(changed.hunks[0].header, "@@ -1,3 +1,3 @@");
  assert.deepEqual(changed.hunks[0].lines.map((line) => `${line.t}${line.s}`), [" a", "-b", "+B", " c"]);
  assert.equal(changed.hunks[0].lines.find((line) => line.t === "-").oldLine, 2);
  assert.equal(changed.hunks[0].lines.find((line) => line.t === "+").newLine, 2);

  const inserted = lineDiff("", "x");
  assert.equal(inserted.added, 1);
  assert.equal(inserted.hunks[0].header, "@@ -0,0 +1,1 @@");

  const identical = lineDiff("a\nb\n", "a\nb\n");
  assert.deepEqual(identical, { hunks: [], added: 0, removed: 0, truncated: false, fallback: false });
});

test("lineDiff caps rendered lines and falls back for oversized bodies", () => {
  const before = Array.from({ length: 20 }, (_, index) => `old-${index}`).join("\n");
  const after = Array.from({ length: 20 }, (_, index) => `new-${index}`).join("\n");
  const capped = lineDiff(before, after, { maxLines: 3 });
  assert.equal(capped.truncated, true);
  assert.equal(capped.hunks.length, 1);
  assert.equal(capped.hunks[0].lines.length, 3);
  assert.equal(capped.added, 20);
  assert.equal(capped.removed, 20);

  const bigBefore = Array.from({ length: 401 }, (_, index) => `old-${index}`).join("\n");
  const bigAfter = Array.from({ length: 401 }, (_, index) => `new-${index}`).join("\n");
  const fallback = lineDiff(bigBefore, bigAfter);
  assert.equal(fallback.fallback, true);
  assert.equal(fallback.truncated, true);
  assert.equal(fallback.added, 401);
  assert.equal(fallback.removed, 401);
  assert.ok(fallback.hunks[0].lines.length <= REVIEW_LIMITS.maxPatchLines);
});

test("valid explicit-manifest add passes every check and is merge-ready", () => {
  const detail = makeDetail();
  assert.equal(detail.verdict.ok, true);
  assert.equal(detail.verdict.mergeReady, true);
  assert.deepEqual(detail.verdict.blockers, []);
  assert.equal(detail.allowedActions.merge, true);
  assert.equal(detail.allowedActions.close, true);
  assert.equal(detail.checks.every((check) => check.ok), true);
  assert.equal(detail.changes.length, 1);
  assert.equal(detail.changes[0].kind, "added");
  assert.equal(detail.changes[0].id, "rule-a");
  assert.equal(detail.changes[0].fields.some((field) => field.key === "rule" && field.status === "added"), true);
  assert.equal(detail.manifest.mode, "explicit");
  assert.equal(detail.manifest.beforeMode, "explicit");
  assert.deepEqual(detail.manifest.added, ["standards/rule-a.md"]);
  assert.deepEqual(detail.manifest.removed, []);
  assert.equal(detail.stats.files, 2);
  assert.equal(detail.stats.added, 1);
  assert.equal(detail.verdict.closeReady, true);
});

test("scope blocks paths outside standards, renames and excessive files", () => {
  const outside = makeDetail({
    files: [
      { filename: "standards/rule-a.md", status: "added" },
      { filename: "src/evil.js", status: "added" }
    ]
  });
  assert.equal(outside.verdict.ok, false);
  assert.equal(outside.verdict.mergeReady, false);
  assert.match(outside.verdict.blockers.join("\n"), /超出受管范围：src\/evil\.js/);
  assert.equal(outside.checks.find((check) => check.key === "scope").ok, false);

  const renamed = makeDetail({
    files: [{ filename: "standards/rule-b.md", status: "renamed", previous_filename: "standards/rule-a.md" }],
    headManifest: manifest(["standards/old-a.md", "standards/rule-b.md"]),
    contents: { base: { [".onboard-sync.json"]: manifest(["standards/old-a.md", "standards/rule-a.md"]) }, head: { [".onboard-sync.json"]: manifest(["standards/old-a.md", "standards/rule-b.md"]) } }
  });
  assert.match(renamed.verdict.blockers.join("\n"), /重命名/);

  const many = makeDetail({
    files: Array.from({ length: REVIEW_LIMITS.maxFiles + 1 }, (_, index) => ({ filename: `standards/rule-${index}.md`, status: "added" })),
    headManifest: manifest(Array.from({ length: REVIEW_LIMITS.maxFiles + 1 }, (_, index) => `standards/rule-${index}.md`))
  });
  assert.match(many.verdict.blockers.join("\n"), /超过审阅室 40 个文件/);
});

test("explicit manifest must register changed, unchanged and tree-visible standards", () => {
  const missingNew = makeDetail({
    headManifest: manifest(["standards/old-a.md"])
  });
  assert.equal(missingNew.verdict.mergeReady, false);
  assert.match(missingNew.verdict.blockers.join("\n"), /显式清单未登记 standards\/rule-a\.md/);

  const missingExisting = makeDetail({
    headTree: { files: ["standards/old-a.md", "standards/old-b.md", "standards/rule-a.md", ".onboard-sync.json"] }
  });
  assert.match(missingExisting.verdict.blockers.join("\n"), /显式清单漏列 standards\/old-b\.md/);

  const missingTreeFile = makeDetail({
    headTree: { files: ["standards/rule-a.md", ".onboard-sync.json"] }
  });
  assert.match(missingTreeFile.verdict.blockers.join("\n"), /显式清单列出的文件在 PR head 中不存在：standards\/old-a\.md/);

  const noTree = makeDetail({ headTree: null, existingStandards: [{ id: "old-a", sourcePath: "standards/old-a.md" }, { id: "old-b", sourcePath: "standards/old-b.md" }] });
  assert.match(noTree.verdict.blockers.join("\n"), /显式清单漏列 standards\/old-b\.md/);
  assert.equal(noTree.verdict.warnings.some((warning) => /文件树/.test(warning)), true);
});

test("auto-discovery repos accept added standards without manifest registration", () => {
  const auto = makeDetail({
    files: [{ filename: "standards/rule-a.md", status: "added" }],
    contents: { base: { [".onboard-sync.json"]: JSON.stringify({ name: "Auto", version: "1" }) }, head: { "standards/rule-a.md": standardMd(), [".onboard-sync.json"]: JSON.stringify({ name: "Auto", version: "1" }) } },
    headTree: { files: ["standards/old-a.md", "standards/rule-a.md", ".onboard-sync.json"] }
  });
  assert.equal(auto.manifest.mode, "auto");
  assert.equal(auto.verdict.mergeReady, true);
  assert.equal(auto.manifest.afterCount, 0);

  const noManifest = makeDetail({
    files: [{ filename: "standards/rule-a.md", status: "added" }],
    contents: { base: { [".onboard-sync.json"]: null }, head: { "standards/rule-a.md": standardMd(), [".onboard-sync.json"]: null } },
    headTree: { files: ["standards/rule-a.md"] }
  });
  assert.equal(noManifest.verdict.mergeReady, true);
  assert.match(noManifest.checks.find((check) => check.key === "manifest").detail, /没有清单/);
});

test("removing a standard requires a valid base and a matching manifest update", () => {
  const valid = makeDetail({
    files: [
      { filename: "standards/old-a.md", status: "removed" },
      { filename: ".onboard-sync.json", status: "modified" }
    ],
    contents: {
      base: { "standards/old-a.md": standardMd({ id: "old-a", title: "Old A" }), [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/old-a.md": null, [".onboard-sync.json"]: manifest([]) }
    },
    headTree: { files: [".onboard-sync.json"] },
    existingStandards: [{ id: "old-a", sourcePath: "standards/old-a.md" }]
  });
  assert.equal(valid.verdict.mergeReady, true);
  assert.equal(valid.changes[0].kind, "removed");
  assert.equal(valid.manifest.mode, "auto", "an explicit manifest that becomes empty is treated as auto discovery");
  assert.equal(valid.manifest.beforeMode, "explicit");
  assert.deepEqual(valid.manifest.removed, ["standards/old-a.md"]);

  const badBase = makeDetail({
    files: [
      { filename: "standards/old-a.md", status: "removed" },
      { filename: ".onboard-sync.json", status: "modified" }
    ],
    contents: {
      base: { "standards/old-a.md": "---\nid: old-a\n---\nno title\n", [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/old-a.md": null, [".onboard-sync.json"]: manifest([]) }
    },
    headTree: { files: [".onboard-sync.json"] }
  });
  assert.equal(badBase.verdict.mergeReady, false);
  assert.equal(badBase.changes[0].beforeValid, false);
  assert.match(badBase.verdict.blockers.join("\n"), /无法校验待删除标准/);
});

test("an invalid base may be repaired by a PR, but invalid head always blocks", () => {
  const repaired = makeDetail({
    files: [{ filename: "standards/old-a.md", status: "modified" }],
    headTree: { files: ["standards/old-a.md", ".onboard-sync.json"] },
    headManifest: manifest(["standards/old-a.md"]),
    baseManifest: manifest(["standards/old-a.md"]),
    contents: {
      base: { "standards/old-a.md": "---\nid: old-a\n---\nmissing title\n", [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/old-a.md": standardMd({ id: "old-a", title: "Old A" }), [".onboard-sync.json"]: manifest(["standards/old-a.md"]) }
    }
  });
  assert.equal(repaired.verdict.mergeReady, true);
  assert.equal(repaired.changes[0].beforeValid, false);
  assert.equal(repaired.changes[0].afterValid, true);
  assert.equal(repaired.changes[0].kind, "updated");
  assert.equal(repaired.verdict.warnings.some((warning) => /修复一个旧问题/.test(warning)), true);

  const badHead = makeDetail({
    headManifest: manifest(["standards/old-a.md", "standards/rule-a.md"]),
    contents: {
      base: { [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/rule-a.md": standardMd({ rule: "x".repeat(260) }), [".onboard-sync.json"]: manifest(["standards/old-a.md", "standards/rule-a.md"]) }
    }
  });
  assert.equal(badHead.verdict.mergeReady, false);
  assert.equal(badHead.changes[0].afterValid, false);
  assert.match(badHead.verdict.blockers.join("\n"), /240/);

  const wrongId = makeDetail({
    contents: {
      base: { [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/rule-a.md": standardMd({ id: "other-id" }), [".onboard-sync.json"]: manifest(["standards/old-a.md", "standards/rule-a.md"]) }
    }
  });
  assert.equal(wrongId.verdict.mergeReady, false);
  assert.match(wrongId.verdict.blockers.join("\n"), /必须与文件名一致/);
});

test("malformed or missing head manifest blocks; malformed base manifest is only a warning", () => {
  const brokenHead = makeDetail({
    contents: {
      base: { [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/rule-a.md": standardMd(), [".onboard-sync.json"]: "{ not json" }
    }
  });
  assert.equal(brokenHead.verdict.mergeReady, false);
  assert.equal(brokenHead.manifest.mode, "unknown");
  assert.match(brokenHead.verdict.blockers.join("\n"), /head 清单校验失败/);

  const missingHead = makeDetail({
    contents: {
      base: { [".onboard-sync.json"]: manifest(["standards/old-a.md"]) },
      head: { "standards/rule-a.md": standardMd() }
    }
  });
  assert.equal(missingHead.verdict.mergeReady, false);
  assert.match(missingHead.verdict.blockers.join("\n"), /未能读取 \.onboard-sync\.json 的 head 版本/);

  const badBase = makeDetail({
    headTree: { files: ["standards/old-a.md", ".onboard-sync.json"] },
    contents: {
      base: { "standards/old-a.md": standardMd({ id: "old-a" }), [".onboard-sync.json"]: "not json" },
      head: { "standards/old-a.md": standardMd({ id: "old-a", rule: "Changed." }), [".onboard-sync.json"]: manifest(["standards/old-a.md"]) }
    },
    files: [
      { filename: "standards/old-a.md", status: "modified" },
      { filename: ".onboard-sync.json", status: "modified" }
    ]
  });
  assert.equal(badBase.verdict.mergeReady, true);
  assert.equal(badBase.verdict.warnings.some((warning) => /base 清单无法解析/.test(warning)), true);
});

test("open-PR gate blocks draft, conflict, fork, unmanaged branch, wrong base and missing SHA", () => {
  const cases = [
    [{ pr: makePr({ draft: true }) }, /草稿/],
    [{ pr: makePr({ mergeable: false, mergeable_state: "dirty" }) }, /合并冲突/],
    [{ pr: makePr({ head: { repo: { full_name: "someone/alpha" } } }) }, /fork/],
    [{ pr: makePr({ head: { ref: "feature/my-change" } }) }, /不是受管/],
    [{ pr: makePr({ base: { ref: "release" } }) }, /不是默认分支 main/],
    [{ pr: makePr({ head: { sha: "" } }) }, /缺少 head 提交 SHA/],
    [{ defaultBranch: null }, /无法确认仓库默认分支/]
  ];
  for (const [overrides, pattern] of cases) {
    const detail = makeDetail(overrides);
    assert.equal(detail.verdict.mergeReady, false, `expected block for ${pattern}`);
    assert.match(detail.verdict.blockers.join("\n"), pattern);
    assert.equal(detail.allowedActions.merge, false);
  }

  for (const value of [null, undefined]) {
    const unknownMergeable = makeDetail({ pr: makePr({ mergeable: value }) });
    assert.equal(unknownMergeable.verdict.mergeReady, true, "unknown mergeable is rechecked at merge time, not a blocker");
    assert.equal(unknownMergeable.verdict.warnings.some((warning) => /尚未返回可合并性/.test(warning)), true);
    const gate = unknownMergeable.checks.find((check) => check.key === "gate");
    assert.match(gate.detail, /尚未返回可合并性结果/);
    assert.doesNotMatch(gate.detail, /可合并（squash）/);
  }
});

test("terminal PRs keep records but never allow merge, close or branch cleanup", () => {
  const merged = makeDetail({ pr: makePr({ state: "closed", merged: true, merged_at: "2026-12-21T05:00:00Z" }) });
  assert.equal(merged.state, "merged");
  assert.equal(merged.verdict.mergeReady, false);
  assert.equal(merged.allowedActions.merge, false);
  assert.equal(merged.allowedActions.close, false);
  assert.equal(merged.verdict.closeReady, false);
  assert.equal(merged.checks.find((check) => check.key === "gate").ok, true);

  const closed = makeDetail({ pr: makePr({ state: "closed" }) });
  assert.equal(closed.state, "closed");
  assert.equal(closed.verdict.mergeReady, false);
  assert.equal(closed.allowedActions.close, false);
});

test("summarizeReview keeps only decision-relevant card fields", () => {
  const summary = summarizeReview(makeDetail());
  assert.equal(summary.mergeReady, true);
  assert.equal(summary.contentOk, true);
  assert.equal(summary.blockersCount, 0);
  assert.equal(summary.warningsCount, 0);
  assert.equal(summary.blocker, null);
  assert.equal(summary.checks.length, 4);
  assert.equal(summary.stats.standards, 1);
  assert.equal("changes" in summary, false);
  assert.equal("body" in summary, false);

  const blocked = summarizeReview(makeDetail({ pr: makePr({ draft: true }) }));
  assert.equal(blocked.mergeReady, false);
  assert.equal(blocked.blockersCount, 1);
  assert.match(blocked.blocker, /草稿/);
});
