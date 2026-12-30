import test from "node:test";
import assert from "node:assert/strict";
import { GitHubClient, clearTokenCache, parseRetryAfter, resolveGitHubToken } from "../src/host/github.js";
import { ValidationError } from "../src/host/core.js";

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

function md(id, rule = "Always run tests.") {
  return `---\nid: ${id}\ntitle: ${id}\nrule: ${rule}\npriority: core\n---\n\n# ${id}\n\nDetails.\n`;
}

function makeClient(fetchImpl) {
  return new GitHubClient({
    fetchImpl,
    tokenProvider: async () => "test-token",
    apiBase: "https://api.github.com"
  });
}

test("auto ref resolves the repository default branch before reading the tree", async () => {
  const content = md("trunk-rule");
  const requests = [];
  const fetchImpl = async (url) => {
    requests.push(url);
    if (url === "https://api.github.com/repos/acme/gamma") {
      return response(200, { default_branch: "trunk" });
    }
    if (url.startsWith("https://api.github.com/repos/acme/gamma/git/trees/trunk?")) {
      return response(200, { sha: "treesha-trunk-1", truncated: false, tree: [{ path: "standards/a.md", type: "blob", sha: "blob-a", size: content.length }] }, { etag: '"tree-etag"' });
    }
    if (url === "https://api.github.com/repos/acme/gamma/git/blobs/blob-a") {
      return response(200, { encoding: "base64", content: Buffer.from(content).toString("base64") });
    }
    return response(404, { message: "Not Found" });
  };
  const client = makeClient(fetchImpl);
  const snapshot = await client.fetchSnapshot({ repository: { owner: "acme", repo: "gamma", ref: "auto" } });
  assert.deepEqual(requests, [
    "https://api.github.com/repos/acme/gamma",
    "https://api.github.com/repos/acme/gamma/git/trees/trunk?recursive=1",
    "https://api.github.com/repos/acme/gamma/git/blobs/blob-a"
  ]);
  assert.equal(snapshot.repository.ref, "trunk");
  assert.equal(snapshot.repository.ref === "auto", false);
  assert.equal(snapshot.standards.length, 1);
  assert.equal(snapshot.standards[0].id, "trunk-rule");
  assert.equal(snapshot.sourceUrl, "https://github.com/acme/gamma/tree/trunk");
  assert.equal(snapshot.etag, '"tree-etag"');
});

test("legacy main ref falls back to the default branch when main does not exist", async () => {
  const content = md("master-rule");
  const requests = [];
  const fetchImpl = async (url) => {
    requests.push(url);
    if (url.includes("/git/trees/main?")) return response(404, { message: "Not Found" });
    if (url === "https://api.github.com/repos/acme/legacy") {
      return response(200, { default_branch: "master" });
    }
    if (url.includes("/git/trees/master?")) {
      return response(200, { sha: "treesha-master-1", truncated: false, tree: [{ path: "standards/a.md", type: "blob", sha: "blob-m", size: content.length }] });
    }
    if (url.endsWith("/git/blobs/blob-m")) {
      return response(200, { encoding: "base64", content: Buffer.from(content).toString("base64") });
    }
    return response(404, { message: "Not Found" });
  };
  const client = makeClient(fetchImpl);
  const snapshot = await client.fetchSnapshot({ repository: { owner: "acme", repo: "legacy", ref: "main" } });
  assert.equal(requests.length, 4);
  assert.ok(requests[0].includes("/git/trees/main?"));
  assert.equal(requests[1], "https://api.github.com/repos/acme/legacy");
  assert.ok(requests[2].includes("/git/trees/master?"));
  assert.equal(snapshot.repository.ref, "master");
  assert.equal(snapshot.standards[0].id, "master-rule");
  assert.equal(snapshot.sourceUrl, "https://github.com/acme/legacy/tree/master");
});

test("parseRetryAfter handles numeric, HTTP-date and invalid values", () => {
  assert.equal(parseRetryAfter("120"), 120);
  assert.equal(parseRetryAfter("0"), 0);
  assert.equal(parseRetryAfter(undefined), 0);
  assert.equal(parseRetryAfter("not-a-date"), 0);
  const now = 1_700_000_000_000;
  assert.equal(parseRetryAfter(new Date(now + 90_000).toUTCString(), now), 90);
  assert.equal(parseRetryAfter(new Date(now - 10_000).toUTCString(), now), 0);
});

test("secondary rate limits prefer Retry-After over a longer x-ratelimit-reset", async () => {
  const reset = Math.floor(Date.now() / 1000) + 3600;
  const fetchImpl = async () => response(
    403,
    { message: "You have exceeded a secondary rate limit. Please wait a few minutes before you try again." },
    { "retry-after": "30", "x-ratelimit-reset": String(reset), "x-ratelimit-remaining": "0" }
  );
  const client = makeClient(fetchImpl);
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "limited", ref: "main" } }),
    (error) => {
      assert.equal(error.name, "GitHubSourceError");
      assert.equal(error.code, "rate_limit");
      assert.equal(error.retryAfterSeconds, 30);
      return true;
    }
  );
});

test("rate limits with an HTTP-date Retry-After are converted to seconds", async () => {
  const fetchImpl = async () => response(
    429,
    { message: "You have exceeded a secondary rate limit." },
    { "retry-after": new Date(Date.now() + 75_000).toUTCString() }
  );
  const client = makeClient(fetchImpl);
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "limited", ref: "main" } }),
    (error) => {
      assert.equal(error.code, "rate_limit");
      assert.ok(error.retryAfterSeconds >= 70 && error.retryAfterSeconds <= 78, String(error.retryAfterSeconds));
      return true;
    }
  );
});

test("an external AbortSignal cancels an in-flight GitHub request", async () => {
  const fetchImpl = (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })), { once: true });
  });
  const client = makeClient(fetchImpl);
  const controller = new AbortController();
  const pending = client.fetchSnapshot({ repository: { owner: "acme", repo: "slow", ref: "main" }, signal: controller.signal });
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();
  await assert.rejects(pending, (error) => {
    assert.equal(error.code, "aborted");
    assert.match(error.message, /取消/);
    return true;
  });
});

test("post-decode aggregate byte cap rejects undeclared oversized content", async () => {
  const count = 18;
  const body = "a".repeat(250_000); // 250 KB per file, under the 256 KiB per-file cap
  const blobs = new Map();
  const tree = [];
  for (let index = 0; index < count; index += 1) {
    const path = `standards/big-${String(index).padStart(2, "0")}.md`;
    const sha = `blob-${index}`;
    const content = `---\nid: big-${index}\ntitle: Big ${index}\nrule: Run tests.\npriority: core\n---\n\n# Big ${index}\n\n${body}\n`;
    blobs.set(sha, content);
    // Declared size is intentionally tiny to bypass the pre-download check.
    tree.push({ path, type: "blob", sha, size: 10 });
  }
  const fetchImpl = async (url) => {
    if (url.includes("/git/trees/main?")) return response(200, { sha: "treesha-big-1", truncated: false, tree });
    const match = /\/git\/blobs\/(blob-\d+)$/.exec(url);
    if (match) {
      return response(200, { encoding: "base64", content: Buffer.from(blobs.get(match[1])).toString("base64") });
    }
    return response(404, { message: "Not Found" });
  };
  const client = makeClient(fetchImpl);
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "huge", ref: "main" } }),
    (error) => {
      assert.ok(error instanceof ValidationError);
      assert.match(error.message, /总大小/);
      return true;
    }
  );
});

test("tree ETag sends If-None-Match and 304 returns notModified", async () => {
  let seenHeaders;
  const fetchImpl = async (url, { headers }) => {
    seenHeaders = headers;
    return response(304, undefined, { etag: '"same-etag"' });
  };
  const client = makeClient(fetchImpl);
  const result = await client.fetchSnapshot({ repository: { owner: "acme", repo: "cached", ref: "main" }, etag: '"old-etag"' });
  assert.equal(seenHeaders["If-None-Match"], '"old-etag"');
  assert.deepEqual(result, { notModified: true, etag: '"same-etag"', checkedAt: result.checkedAt });
});

test("secondary abuse-limit 403 without x-ratelimit-remaining still honours Retry-After", async () => {
  const fetchImpl = async () => response(
    403,
    { message: "You have triggered an abuse detection mechanism. Please wait a few minutes before you try again." },
    { "retry-after": "42" }
  );
  const client = makeClient(fetchImpl);
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "abuse", ref: "main" } }),
    (error) => {
      assert.equal(error.code, "rate_limit");
      assert.equal(error.retryAfterSeconds, 42);
      return true;
    }
  );
});

test("a stalled response body is bounded by the request timeout", async () => {
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    headers: { get: () => null },
    json: () => new Promise(() => {})
  });
  const client = new GitHubClient({
    fetchImpl,
    tokenProvider: async () => "test-token",
    timeoutMs: 30
  });
  const started = Date.now();
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "stalled-body", ref: "main" } }),
    (error) => {
      assert.equal(error.code, "network");
      assert.match(error.message, /超时/);
      return true;
    }
  );
  assert.ok(Date.now() - started < 1_000, "request must not hang after the timeout fires");
});

test("an external abort during a stalled body read rejects promptly as aborted", async () => {
  const fetchImpl = async (url, { signal }) => ({
    ok: true,
    status: 200,
    headers: { get: () => null },
    json: () =>
      new Promise((resolve, reject) => {
        const fail = () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        if (signal.aborted) fail();
        else signal.addEventListener("abort", fail, { once: true });
      })
  });
  const client = new GitHubClient({ fetchImpl, tokenProvider: async () => "test-token", timeoutMs: 10_000 });
  const controller = new AbortController();
  const pending = client.fetchSnapshot({ repository: { owner: "acme", repo: "stalled-body", ref: "main" }, signal: controller.signal });
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();
  await assert.rejects(pending, (error) => {
    assert.equal(error.code, "aborted");
    return true;
  });
});

test("a stalled error body does not turn definitive access denials into network errors", async () => {
  for (const [status, code] of [[401, "auth"], [403, "auth"], [404, "not_found"]]) {
    const client = new GitHubClient({
      fetchImpl: async () => ({
        ok: false,
        status,
        headers: { get: () => null },
        json: () => new Promise(() => {})
      }),
      tokenProvider: async () => "test-token",
      timeoutMs: 30
    });
    const started = Date.now();
    await assert.rejects(
      () => client.fetchSnapshot({ repository: { owner: "acme", repo: "private", ref: "main" } }),
      (error) => {
        assert.equal(error.code, code, `HTTP ${status}`);
        assert.equal(error.status, status);
        return true;
      }
    );
    assert.ok(Date.now() - started < 1_000, "the stalled body must be bounded");
  }
});

test("rate-limit headers survive a stalled error body", async () => {
  const client = new GitHubClient({
    fetchImpl: async () => ({
      ok: false,
      status: 403,
      headers: { get: (name) => (name.toLowerCase() === "retry-after" ? "30" : null) },
      json: () => new Promise(() => {})
    }),
    tokenProvider: async () => "test-token",
    timeoutMs: 30
  });
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "limited", ref: "main" } }),
    (error) => {
      assert.equal(error.code, "rate_limit");
      assert.equal(error.status, 403);
      assert.equal(error.retryAfterSeconds, 30);
      return true;
    }
  );
});

test("a 401 evicts the cached gh CLI token so the next sync re-resolves credentials", async () => {
  clearTokenCache();
  let tokenLookups = 0;
  const authHeaders = [];
  const tokenProvider = () =>
    resolveGitHubToken({
      env: {},
      execFileImpl: async () => {
        tokenLookups += 1;
        if (tokenLookups === 1) return { stdout: "gho_cached_token\n" };
        throw new Error("gh auth token unavailable");
      }
    });
  const fetchImpl = async (url, { headers }) => {
    authHeaders.push(headers.Authorization);
    if (authHeaders.length === 1) return response(401, { message: "Bad credentials" });
    return response(404, { message: "Not Found" });
  };
  const client = new GitHubClient({ fetchImpl, tokenProvider, timeoutMs: 500 });
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "private", ref: "main" } }),
    (error) => error.code === "auth"
  );
  await assert.rejects(
    () => client.fetchSnapshot({ repository: { owner: "acme", repo: "private", ref: "main" } }),
    (error) => error.code === "not_found"
  );
  assert.equal(tokenLookups, 2, "401 must clear the cached token and force a re-resolve");
  assert.equal(authHeaders[0], "Bearer gho_cached_token");
  assert.equal(authHeaders[1], undefined, "the failed cached token must not be reused");
  clearTokenCache();
});

test("repository briefs omit agent-instruction files while keeping contributor docs", async () => {
  const paths = [
    "README.md",
    "AGENTS.md",
    "CLAUDE.md",
    ".github/copilot-instructions.md",
    "docs/AGENTS.md",
    "docs/CLAUDE.md",
    ".github/instructions/review.instructions.md",
    "CONTRIBUTING.md",
    "docs/guide.md",
    "src/app.js"
  ];
  const requested = [];
  const fetchImpl = async (url) => {
    if (url === "https://api.github.com/repos/acme/instructions") {
      return response(200, {
        name: "instructions",
        full_name: "acme/instructions",
        owner: { login: "acme" },
        default_branch: "main",
        private: false
      });
    }
    if (url === "https://api.github.com/repos/acme/instructions/git/trees/main?recursive=1") {
      return response(200, {
        truncated: false,
        tree: paths.map((path) => ({ path, type: "blob", size: 20 }))
      });
    }
    if (url.startsWith("https://api.github.com/repos/acme/instructions/contents/")) {
      const path = decodeURIComponent(url.split("/contents/")[1].split("?")[0]);
      requested.push(path);
      return response(200, {
        encoding: "base64",
        content: Buffer.from(`# ${path}\n`).toString("base64")
      });
    }
    return response(404, { message: "Not Found" });
  };
  const brief = await makeClient(fetchImpl).fetchRepositoryBrief({
    repository: { owner: "acme", repo: "instructions", ref: "main" }
  });
  assert.deepEqual(Object.keys(brief.files), ["README.md", "CONTRIBUTING.md", "docs/guide.md"]);
  assert.deepEqual(requested, ["README.md", "CONTRIBUTING.md", "docs/guide.md"]);
});
