import test from "node:test";
import assert from "node:assert/strict";
import { GitHubClient } from "../src/host/github.js";

function response(status, body, headers = {}) {
  const map = new Map(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), String(value)]));
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => map.get(String(name).toLowerCase()) ?? null },
    async json() {
      if (body === undefined) throw new Error("no body");
      return body;
    }
  };
}

function makeClient(fetchImpl, token = "review-token") {
  return new GitHubClient({
    fetchImpl,
    tokenProvider: async () => token,
    apiBase: "https://api.github.com"
  });
}

const repo = { owner: "acme", repo: "alpha", ref: "auto" };
const branch = "onboard/rule-a-20261221050000-abcd";

function prPayload(overrides = {}) {
  return {
    number: 7,
    title: "docs(onboard): add rule-a",
    body: "body",
    state: "open",
    merged: false,
    merged_at: null,
    html_url: "https://github.com/acme/alpha/pull/7",
    user: { login: "alice" },
    head: { ref: branch, sha: "abc1234def", repo: { full_name: "acme/alpha" } },
    base: { ref: "main", sha: "base1234", repo: { full_name: "acme/alpha" } },
    draft: false,
    mergeable: true,
    mergeable_state: "clean",
    created_at: "2026-12-21T04:00:00Z",
    updated_at: "2026-12-21T04:10:00Z",
    closed_at: null,
    merged_by: null,
    ...overrides
  };
}

const standardText = "---\nid: rule-a\ntitle: Rule A\nrule: Run tests.\n---\n\n# Rule A\n";
const headManifest = JSON.stringify({ name: "Fixture", standards: [{ file: "standards/rule-a.md" }] });
const baseManifest = JSON.stringify({ name: "Fixture", standards: [] });

test("listPullRequests reads PRs with the requested state and page size", async () => {
  const calls = [];
  const client = makeClient(async (url, init) => {
    calls.push({ url, method: init.method });
    return response(200, [prPayload(), prPayload({ number: 6, state: "closed" })]);
  });
  const result = await client.listPullRequests({ repository: repo, state: "all", limit: 25 });
  assert.equal(result.length, 2);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/repos\/acme\/alpha\/pulls\?state=all&sort=updated&direction=desc&per_page=25$/);
  await client.listPullRequests({ repository: repo, state: "bogus", limit: 5000 });
  assert.match(calls[1].url, /state=all&.*per_page=100$/);
});

test("fetchReviewDetail reads allowed files and manifest at base and head", async () => {
  const calls = [];
  const client = makeClient(async (url, init) => {
    calls.push({ url, method: init.method });
    if (url === "https://api.github.com/repos/acme/alpha") return response(200, { default_branch: "main" });
    if (url === "https://api.github.com/repos/acme/alpha/pulls/7") return response(200, prPayload());
    if (url.includes("/pulls/7/files")) {
      return response(200, [
        { filename: "standards/rule-a.md", status: "added", additions: 7, deletions: 0, changes: 7 },
        { filename: ".onboard-sync.json", status: "modified", additions: 1, deletions: 0, changes: 1 },
        { filename: "src/hack.js", status: "added", additions: 1, deletions: 0, changes: 1 }
      ]);
    }
    if (url.includes("/git/trees/abc1234def?recursive=1")) {
      return response(200, { tree: [{ path: "standards/rule-a.md", type: "blob" }, { path: ".onboard-sync.json", type: "blob" }], truncated: false });
    }
    if (url.endsWith("/contents/standards/rule-a.md?ref=abc1234def")) return response(200, { content: Buffer.from(standardText).toString("base64") });
    if (url.endsWith("/contents/standards/rule-a.md?ref=base1234")) return response(404, { message: "Not Found" });
    if (url.endsWith("/contents/.onboard-sync.json?ref=abc1234def")) return response(200, { content: Buffer.from(headManifest).toString("base64") });
    if (url.endsWith("/contents/.onboard-sync.json?ref=base1234")) return response(200, { content: Buffer.from(baseManifest).toString("base64") });
    return response(404, { message: `Unhandled ${url}` });
  });
  const detail = await client.fetchReviewDetail({ repository: { ...repo, ref: "main" }, number: 7 });
  assert.equal(detail.repository.owner, "acme");
  assert.equal(detail.defaultBranch, "main");
  assert.equal(detail.pr.number, 7);
  assert.equal(detail.files.length, 3);
  assert.equal(detail.contents.head["standards/rule-a.md"], standardText);
  assert.equal(detail.contents.base["standards/rule-a.md"], null);
  assert.equal(detail.contents.head[".onboard-sync.json"], headManifest);
  assert.equal(detail.contents.base[".onboard-sync.json"], baseManifest);
  assert.equal(detail.headTree.length, 2);
  assert.equal(detail.treeTruncated, false);
  assert.equal(calls.some((call) => call.url.includes("src/hack.js")), false, "out-of-scope files must not be fetched");
  for (const call of calls) assert.equal(call.method, "GET");
});

test("fetchReviewDetail tolerates missing trees, truncated trees and unreadable files", async () => {
  const client = makeClient(async (url) => {
    if (url.endsWith("/repos/acme/alpha")) return response(200, { default_branch: "main" });
    if (url.endsWith("/pulls/7")) return response(200, prPayload());
    if (url.includes("/pulls/7/files")) return response(200, [{ filename: "standards/rule-a.md", status: "modified" }]);
    if (url.includes("/git/trees/")) return response(500, { message: "git trees exploded" });
    if (url.endsWith("/contents/standards/rule-a.md?ref=abc1234def")) return response(500, { message: "content exploded" });
    if (url.endsWith("/contents/standards/rule-a.md?ref=base1234")) return response(200, { content: Buffer.from(standardText).toString("base64") });
    if (url.endsWith("/contents/.onboard-sync.json?ref=abc1234def")) return response(200, { content: Buffer.from(headManifest).toString("base64") });
    if (url.endsWith("/contents/.onboard-sync.json?ref=base1234")) return response(200, { content: Buffer.from(baseManifest).toString("base64") });
    return response(404, { message: `Unhandled ${url}` });
  });
  const detail = await client.fetchReviewDetail({ repository: { ...repo, ref: "main" }, number: 7 });
  assert.equal(detail.headTree, null);
  assert.equal(detail.contents.head["standards/rule-a.md"], undefined);
  assert.equal(detail.contents.base["standards/rule-a.md"], standardText);
});

test("fetchReviewDetail validates the PR number before any request", async () => {
  let fetched = 0;
  const client = makeClient(async () => {
    fetched += 1;
    return response(200, {});
  });
  for (const number of [0, -1, "x", 1.5, null]) {
    await assert.rejects(client.fetchReviewDetail({ repository: repo, number }), /编号不合法/);
  }
  await assert.rejects(client.fetchReviewDetail({ repository: { owner: "bad owner", repo: "x" }, number: 1 }), /用户名/);
  assert.equal(fetched, 0);
});

test("mergePullRequest requires sha and a confirmed merged response", async () => {
  const calls = [];
  let payload = { sha: "merge-sha", merged: true, message: "Pull Request successfully merged" };
  const client = makeClient(async (url, init) => {
    calls.push({ url, method: init.method, body: JSON.parse(init.body), headers: init.headers });
    return response(200, payload);
  });

  await assert.rejects(client.mergePullRequest({ repository: repo, number: 7, sha: "" }), /headSha/);
  await assert.rejects(client.mergePullRequest({ repository: repo, number: 0, sha: "abc1234" }), /编号不合法/);
  assert.equal(calls.length, 0);

  const result = await client.mergePullRequest({
    repository: repo,
    number: 7,
    sha: "abc1234def",
    title: "docs(onboard): add rule-a",
    message: "Reviewed via Review Room"
  });
  assert.deepEqual(result, {
    number: 7,
    merged: true,
    sha: "merge-sha",
    message: "Pull Request successfully merged",
    url: "https://github.com/acme/alpha/pull/7"
  });
  assert.equal(calls[0].method, "PUT");
  assert.equal(calls[0].url, "https://api.github.com/repos/acme/alpha/pulls/7/merge");
  assert.deepEqual(calls[0].body, {
    sha: "abc1234def",
    merge_method: "squash",
    commit_title: "docs(onboard): add rule-a (#7)",
    commit_message: "Reviewed via Review Room"
  });
  assert.equal(calls[0].headers.Authorization, "Bearer review-token");

  payload = { sha: "x", merged: false, message: "Not merged" };
  await assert.rejects(
    client.mergePullRequest({ repository: repo, number: 7, sha: "abc1234def" }),
    (error) => {
      assert.equal(error.code, "invalid_response");
      assert.match(error.message, /没有确认合并成功/);
      return true;
    }
  );
});

test("mergePullRequest reports missing write credentials before calling GitHub", async () => {
  let fetched = 0;
  const client = makeClient(async () => {
    fetched += 1;
    return response(200, {});
  }, null);
  await assert.rejects(client.mergePullRequest({ repository: repo, number: 7, sha: "abc1234def" }), (error) => {
    assert.equal(error.code, "auth");
    assert.match(error.message, /合并 PR 需要已登录/);
    return true;
  });
  assert.equal(fetched, 0);
});

test("closePullRequest sends a PATCH and normalizes the response", async () => {
  const calls = [];
  const client = makeClient(async (url, init) => {
    calls.push({ url, method: init.method, body: JSON.parse(init.body) });
    return response(200, {
      number: 7,
      state: "closed",
      html_url: "https://github.com/acme/alpha/pull/7",
      title: "docs(onboard): add rule-a",
      head: { ref: branch },
      base: { ref: "main" },
      closed_at: "2026-12-21T06:00:00Z"
    });
  });
  const result = await client.closePullRequest({ repository: repo, number: 7 });
  assert.deepEqual(result, {
    number: 7,
    state: "closed",
    url: "https://github.com/acme/alpha/pull/7",
    title: "docs(onboard): add rule-a",
    branch,
    base: "main",
    closedAt: "2026-12-21T06:00:00Z"
  });
  assert.equal(calls[0].method, "PATCH");
  assert.equal(calls[0].url, "https://api.github.com/repos/acme/alpha/pulls/7");
  assert.deepEqual(calls[0].body, { state: "closed" });
  const anonymous = makeClient(async () => response(200, {}), null);
  await assert.rejects(anonymous.closePullRequest({ repository: repo, number: 7 }), /已登录/);
});

test("deleteBranch only deletes managed onboard branches and treats 404 as already gone", async () => {
  const calls = [];
  let status = 204;
  const client = makeClient(async (url, init) => {
    calls.push({ url, method: init.method });
    return response(status, status === 204 ? undefined : { message: "Not Found" });
  });
  await assert.rejects(client.deleteBranch({ repository: repo, branch: "main" }), /只允许清理审阅室受管/);
  await assert.rejects(client.deleteBranch({ repository: repo, branch: "onboard/../../evil-20261221050000-abcd" }), /只允许清理/);
  assert.equal(calls.length, 0);

  assert.equal(await client.deleteBranch({ repository: repo, branch }), true);
  assert.equal(calls[0].method, "DELETE");
  assert.equal(calls[0].url, "https://api.github.com/repos/acme/alpha/git/refs/heads/onboard/rule-a-20261221050000-abcd");

  status = 404;
  assert.equal(await client.deleteBranch({ repository: repo, branch }), false);
  status = 500;
  await assert.rejects(client.deleteBranch({ repository: repo, branch }), (error) => {
    assert.equal(error.status, 500);
    return true;
  });
});
