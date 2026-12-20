import test from "node:test";
import assert from "node:assert/strict";
import { GitHubClient, clearTokenCache } from "../src/host/github.js";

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

function makeClient(fetchImpl, token = "write-token") {
  return new GitHubClient({
    fetchImpl,
    tokenProvider: async () => token,
    apiBase: "https://api.github.com"
  });
}

const manifestInput = JSON.stringify({ name: "Fixture", version: "1.0.0", standards: [{ file: "standards/a.md", priority: "core" }] }, null, 2);

function writeBackend({ failPr = false, failCleanup = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = init.method || "GET";
    const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body ?? null;
    calls.push({ url, method, body, headers: init.headers });
    if (method === "GET" && url === "https://api.github.com/repos/acme/alpha") {
      return response(200, { default_branch: "trunk" });
    }
    if (method === "GET" && url.endsWith("/git/refs/heads/trunk")) return response(200, { object: { sha: "base-sha" } });
    if (method === "POST" && url.endsWith("/git/refs")) return response(201, { ref: body.ref, object: { sha: "branch-sha" } });
    if (method === "GET" && url.includes("/contents/standards/new-rule.md?ref=trunk")) return response(404, { message: "Not Found" });
    if (method === "PUT" && url.includes("/contents/standards/new-rule.md")) return response(201, { content: { path: "standards/new-rule.md" } });
    if (method === "GET" && url.includes("/contents/.onboard-sync.json?ref=trunk")) {
      return response(200, { sha: "manifest-sha", content: Buffer.from(manifestInput).toString("base64") });
    }
    if (method === "PUT" && url.includes("/contents/.onboard-sync.json")) return response(200, { content: { path: ".onboard-sync.json" } });
    if (method === "POST" && url.endsWith("/pulls")) {
      if (failPr) return response(422, { message: "Validation Failed: No commits between trunk and branch" });
      return response(201, { number: 9, html_url: "https://github.com/acme/alpha/pull/9", title: body.title, state: "open" });
    }
    if (method === "DELETE" && url.includes("/git/refs/heads/")) {
      if (failCleanup) return response(500, { message: "cleanup exploded" });
      return response(204);
    }
    return response(404, { message: `Unhandled ${method} ${url}` });
  };
  return { calls, fetchImpl };
}

test("proposeChange creates a branch, commits a file and manifest entry, then opens a PR", async () => {
  const backend = writeBackend();
  const client = makeClient(backend.fetchImpl);
  const result = await client.proposeChange({
    repository: { owner: "acme", repo: "alpha", ref: "auto" },
    baseRef: null,
    branch: "onboard/new-rule-20261221000000-abcd",
    title: "docs(onboard): add new-rule",
    body: "新增规范",
    files: [{ path: "standards/new-rule.md", content: "---\nid: new-rule\n---\n\n# Rule\n", message: "docs(onboard): add new-rule" }],
    manifest: {
      path: ".onboard-sync.json",
      transform: (raw) => {
        const data = JSON.parse(raw);
        data.standards.push({ file: "standards/new-rule.md" });
        return { changed: true, content: JSON.stringify(data, null, 2) };
      }
    }
  });

  assert.equal(result.number, 9);
  assert.equal(result.url, "https://github.com/acme/alpha/pull/9");
  assert.equal(result.state, "open");
  assert.equal(result.branch, "onboard/new-rule-20261221000000-abcd");
  assert.equal(result.base, "trunk");

  assert.deepEqual(
    backend.calls.map((call) => `${call.method} ${call.url.replace("https://api.github.com/repos/acme/alpha", "")}`),
    [
      "GET ",
      "GET /git/refs/heads/trunk",
      "POST /git/refs",
      "GET /contents/standards/new-rule.md?ref=trunk",
      "PUT /contents/standards/new-rule.md",
      "GET /contents/.onboard-sync.json?ref=trunk",
      "PUT /contents/.onboard-sync.json",
      "POST /pulls"
    ]
  );
  for (const call of backend.calls) {
    assert.equal(call.headers.Authorization, "Bearer write-token");
    assert.equal(call.headers["X-GitHub-Api-Version"], "2022-11-28");
  }

  const createRef = backend.calls.find((call) => call.method === "POST" && call.url.endsWith("/git/refs"));
  assert.deepEqual(createRef.body, { ref: "refs/heads/onboard/new-rule-20261221000000-abcd", sha: "base-sha" });

  const putFile = backend.calls.find((call) => call.method === "PUT" && call.url.includes("/contents/standards/new-rule.md"));
  assert.equal(putFile.body.branch, "onboard/new-rule-20261221000000-abcd");
  assert.equal(putFile.body.sha, undefined, "a brand-new file must not send a sha");
  assert.equal(Buffer.from(putFile.body.content, "base64").toString("utf8"), "---\nid: new-rule\n---\n\n# Rule\n");

  const putManifest = backend.calls.find((call) => call.method === "PUT" && call.url.includes("/contents/.onboard-sync.json"));
  assert.equal(putManifest.body.sha, "manifest-sha");
  assert.equal(putManifest.body.branch, "onboard/new-rule-20261221000000-abcd");
  const updatedManifest = JSON.parse(Buffer.from(putManifest.body.content, "base64").toString("utf8"));
  assert.deepEqual(updatedManifest.standards, [
    { file: "standards/a.md", priority: "core" },
    { file: "standards/new-rule.md" }
  ]);
  assert.equal(putManifest.body.message, "chore(onboard): register standards/new-rule.md");

  const createPr = backend.calls.find((call) => call.method === "POST" && call.url.endsWith("/pulls"));
  assert.deepEqual(createPr.body, {
    title: "docs(onboard): add new-rule",
    head: "onboard/new-rule-20261221000000-abcd",
    base: "trunk",
    body: "新增规范",
    maintainer_can_modify: true
  });
});

test("a failed PR creation deletes the throw-away branch and keeps the original error", async () => {
  const backend = writeBackend({ failPr: true, failCleanup: true });
  const client = makeClient(backend.fetchImpl);
  await assert.rejects(
    client.proposeChange({
      repository: { owner: "acme", repo: "alpha", ref: "trunk" },
      branch: "onboard/new-rule-20261221000000-abcd",
      title: "docs(onboard): add new-rule",
      files: [{ path: "standards/new-rule.md", content: "---\nid: new-rule\n---\n" }]
    }),
    (error) => {
      assert.equal(error.code, "invalid");
      assert.match(error.message, /GitHub 拒绝了提交（422）：Validation Failed/);
      return true;
    }
  );
  const last = backend.calls[backend.calls.length - 1];
  assert.equal(last.method, "DELETE");
  assert.match(last.url, /\/git\/refs\/heads\/onboard\/new-rule-20261221000000-abcd$/);
  assert.equal(backend.calls.filter((call) => call.method === "DELETE").length, 1);
});

test("write validation rejects missing credentials, unsafe branches and unsafe files before writing", async () => {
  let fetched = 0;
  const countingFetch = async () => {
    fetched += 1;
    return response(500, { message: "should not be called" });
  };
  const anonymous = makeClient(countingFetch, null);
  await assert.rejects(
    anonymous.proposeChange({
      repository: { owner: "acme", repo: "alpha", ref: "trunk" },
      branch: "onboard/test",
      title: "test",
      files: [{ path: "standards/a.md", content: "hello" }]
    }),
    (error) => {
      assert.equal(error.code, "auth");
      assert.match(error.message, /提交变更需要已登录/);
      return true;
    }
  );
  assert.equal(fetched, 0);

  const client = makeClient(countingFetch);
  const repo = { owner: "acme", repo: "alpha", ref: "trunk" };
  const validFile = [{ path: "standards/a.md", content: "hello world" }];
  await assert.rejects(client.proposeChange({ repository: repo, branch: "../evil", title: "x", files: validFile }), /提交分支名称不合法/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "x", files: [{ path: "../evil.md", content: "x" }] }), /提交路径不合法/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "x", files: [{ path: ".onboard-sync.json", content: "x" }] }), /提交路径不合法/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "x", files: [{ path: "standards/a.md", content: "   \n" }] }), /内容为空/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "   ", files: validFile }), /请填写 Pull Request 标题/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "x", files: [] }), /没有可提交的文件变更/);
  await assert.rejects(client.proposeChange({ repository: repo, branch: "onboard/good", title: "x", files: validFile, manifest: { path: "other.json", transform: () => ({}) } }), /清单更新参数不合法/);
  assert.equal(fetched, 0);
});

test("fetchPullRequest maps open, merged and closed pull requests", async () => {
  const payloads = {
    1: { number: 1, state: "open", merged: false, merged_at: null, closed_at: null, html_url: "https://github.com/acme/alpha/pull/1", title: "Open", head: { ref: "onboard/a" }, base: { ref: "trunk" } },
    2: { number: 2, state: "closed", merged: true, merged_at: "2026-12-20T10:00:00Z", closed_at: "2026-12-20T10:00:00Z", html_url: "https://github.com/acme/alpha/pull/2", title: "Merged", head: { ref: "onboard/b" }, base: { ref: "trunk" } },
    3: { number: 3, state: "closed", merged: false, merged_at: null, closed_at: "2026-12-20T11:00:00Z", html_url: "https://github.com/acme/alpha/pull/3", title: "Declined", head: { ref: "onboard/c" }, base: { ref: "trunk" } }
  };
  const client = makeClient(async (url) => {
    const number = url.split("/").pop();
    return response(200, payloads[number]);
  });
  clearTokenCache();
  const repository = { owner: "acme", repo: "alpha", ref: "trunk" };
  const open = await client.fetchPullRequest({ repository, number: 1 });
  assert.equal(open.state, "open");
  assert.equal(open.branch, "onboard/a");
  const merged = await client.fetchPullRequest({ repository, number: 2 });
  assert.equal(merged.state, "merged");
  assert.equal(merged.mergedAt, "2026-12-20T10:00:00Z");
  const closed = await client.fetchPullRequest({ repository, number: 3 });
  assert.equal(closed.state, "closed");
  assert.equal(closed.mergedAt, null);
  await assert.rejects(client.fetchPullRequest({ repository, number: 0 }), /编号不合法/);
});
