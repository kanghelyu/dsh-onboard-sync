import test from "node:test";
import assert from "node:assert/strict";
import { GitHubClient } from "../src/host/github.js";
import { probeRepository } from "../src/host/github-probe.js";

const OWNER = "kanghelyu";
const REPO = "dsh-onboard-sync-standards";
const MANIFEST = JSON.stringify({
  schemaVersion: 1,
  name: "团队标准",
  version: "1.3.0",
  standards: ["standards/release.md", "standards/review.md"]
});

function response(status, payload, headers = {}) {
  const map = new Map(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), String(value)]));
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => map.get(String(name).toLowerCase()) ?? null },
    async json() {
      return payload;
    }
  };
}

function clientWith(router) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, method: init.method });
    return router(url, init);
  };
  const client = new GitHubClient({ fetchImpl, tokenProvider: async () => "test-token", apiBase: "https://api.test", timeoutMs: 2000 });
  return { client, calls };
}

function baseRouter({ branch = "main", tree, manifestRaw = MANIFEST, treeStatus = 200, metaOverrides = {}, rateHeaders = { "x-ratelimit-limit": "5000", "x-ratelimit-remaining": "4990", "x-ratelimit-used": "10", "x-ratelimit-reset": "1790000000", "x-ratelimit-resource": "core" } } = {}) {
  return (url) => {
    if (url === `https://api.test/repos/${OWNER}/${REPO}`) {
      return response(200, { default_branch: branch, private: true, archived: false, disabled: false, permissions: { admin: true, maintain: true, push: true, triage: true, pull: true }, ...metaOverrides });
    }
    if (url.includes("/git/trees/")) {
      const ref = decodeURIComponent(url.split("/git/trees/")[1].split("?")[0]);
      if (treeStatus === 404) return response(404, { message: "Not Found" });
      if (tree && typeof tree === "object" && !Array.isArray(tree) && Object.hasOwn(tree, ref)) return response(200, tree[ref], rateHeaders);
      if (Array.isArray(tree)) return response(200, { sha: "t".repeat(40), tree, truncated: false }, rateHeaders);
      return response(200, { sha: "t".repeat(40), tree: [{ path: "standards/a.md", type: "blob", sha: "a".repeat(40), size: 10 }], truncated: false }, rateHeaders);
    }
    if (url.includes("/git/blobs/")) {
      if (manifestRaw instanceof Error) throw manifestRaw;
      return response(200, { encoding: "base64", content: Buffer.from(manifestRaw).toString("base64") });
    }
    return response(500, { message: "unexpected " + url });
  };
}

test("probeRepository resolves auto ref, parses the manifest and reads only metadata + manifest blob", async () => {
  const tree = [
    { path: "standards/release.md", type: "blob", sha: "1".repeat(40), size: 100 },
    { path: "standards/review.md", type: "blob", sha: "2".repeat(40), size: 100 },
    { path: "standards/extra.md", type: "blob", sha: "3".repeat(40), size: 100 },
    { path: ".onboard-sync.json", type: "blob", sha: "m".repeat(40), size: 100 },
    { path: "README.md", type: "blob", sha: "r".repeat(40), size: 100 }
  ];
  const { client, calls } = clientWith(baseRouter({ tree }));
  const result = await probeRepository(client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } });
  assert.equal(result.ok, true);
  assert.equal(result.resolvedRef, "main");
  assert.equal(result.defaultBranch, "main");
  assert.equal(result.private, true);
  assert.equal(result.archived, false);
  assert.equal(result.permissions.push, true);
  assert.equal(result.manifestPresent, true);
  assert.equal(result.manifestValid, true);
  assert.equal(result.manifestEntries, 2);
  assert.equal(result.manifestVersion, "1.3.0");
  assert.deepEqual(result.standardFiles, ["standards/release.md", "standards/review.md"]);
  assert.equal(result.standardFileCount, 2);
  assert.equal(result.rateLimit.limit, 5000);
  assert.equal(result.rateLimit.remaining, 4990);
  assert.equal(result.rateLimit.used, 10);
  assert.ok(result.rateLimit.resetAt);
  // repo meta + tree + manifest blob: standards bodies are never requested.
  assert.equal(calls.length, 3);
  assert.equal(calls.filter((call) => call.url.includes("/git/blobs/")).length, 1);
  assert.equal(calls.some((call) => call.url.includes("standards/release.md")), false);
});

test("probeRepository falls back to standards/*.md when the manifest is absent or empty", async () => {
  const tree = [
    { path: "standards/a.md", type: "blob", sha: "1".repeat(40), size: 10 },
    { path: "standards/sub/b.md", type: "blob", sha: "2".repeat(40), size: 10 },
    { path: "standards/README.md", type: "blob", sha: "3".repeat(40), size: 10 },
    { path: "docs/guide.md", type: "blob", sha: "4".repeat(40), size: 10 },
    { path: "standards/tree", type: "tree", sha: "5".repeat(40) }
  ];
  const { client, calls } = clientWith(baseRouter({ tree }));
  const result = await probeRepository(client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } });
  assert.equal(result.manifestPresent, false);
  assert.equal(result.manifestValid, null);
  assert.deepEqual(result.standardFiles, ["standards/a.md", "standards/sub/b.md"]);
  assert.equal(calls.length, 2);
});

test("probeRepository reports an invalid manifest without throwing and keeps auto-discovery", async () => {
  const tree = [
    { path: "standards/a.md", type: "blob", sha: "1".repeat(40), size: 10 },
    { path: ".onboard-sync.json", type: "blob", sha: "m".repeat(40), size: 20 }
  ];
  const { client } = clientWith(baseRouter({ tree, manifestRaw: "{ not json" }));
  const result = await probeRepository(client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } });
  assert.equal(result.manifestPresent, true);
  assert.equal(result.manifestValid, false);
  assert.match(result.manifestError, /不是合法 JSON/);
  assert.equal(result.manifestEntries, 0);
  assert.deepEqual(result.standardFiles, ["standards/a.md"]);
});

test("probeRepository keeps a pinned ref frozen and falls back legacy main to the default branch", async () => {
  const devTree = { sha: "d".repeat(40), tree: [{ path: "standards/dev.md", type: "blob", sha: "1".repeat(40), size: 10 }], truncated: false };
  const masterTree = { sha: "m".repeat(40), tree: [{ path: "standards/master.md", type: "blob", sha: "2".repeat(40), size: 10 }], truncated: false };
  const pinned = clientWith(baseRouter({ branch: "master", tree: { dev: devTree, master: masterTree } }));
  const pinnedResult = await probeRepository(pinned.client, { repository: { owner: OWNER, repo: REPO, ref: "dev" } });
  assert.equal(pinnedResult.resolvedRef, "dev");
  assert.equal(pinnedResult.defaultBranch, "master");
  assert.deepEqual(pinnedResult.standardFiles, ["standards/dev.md"]);
  assert.ok(pinned.calls.some((call) => call.url.includes("/git/trees/dev?")));

  const legacy = clientWith(baseRouter({
    branch: "master",
    tree: (() => {
      return { master: masterTree };
    })(),
    treeStatus: 200
  }));
  // First tree request for "main" should 404, then retry on default branch.
  const legacyRouter = (url) => {
    if (url.includes("/git/trees/main?")) return response(404, { message: "Not Found" });
    return baseRouter({ branch: "master", tree: { master: masterTree } })(url);
  };
  const legacyClient = clientWith(legacyRouter);
  const legacyResult = await probeRepository(legacyClient.client, { repository: { owner: OWNER, repo: REPO, ref: "main" } });
  assert.equal(legacyResult.resolvedRef, "master");
  assert.deepEqual(legacyResult.standardFiles, ["standards/master.md"]);
  assert.equal(legacyClient.calls.filter((call) => call.url.includes("/git/trees/")).length, 2);
  assert.equal(legacy.calls.length, 0);
});

test("probeRepository propagates GitHub errors and rejects malformed trees", async () => {
  const notFound = clientWith(() => response(404, { message: "Not Found" }));
  await assert.rejects(() => probeRepository(notFound.client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } }), (error) => error.code === "not_found");

  const auth = clientWith(() => response(401, { message: "Bad credentials" }));
  await assert.rejects(() => probeRepository(auth.client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } }), (error) => error.code === "auth");

  const malformed = clientWith(() => response(200, { nope: true }));
  await assert.rejects(() => probeRepository(malformed.client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } }), (error) => error.code === "invalid_response");
});

test("probeRepository tolerates missing permissions or rate headers", async () => {
  const { client } = clientWith((url) => {
    if (url.endsWith(`/repos/${OWNER}/${REPO}`)) return response(200, { default_branch: "main", private: false });
    if (url.includes("/git/trees/")) return response(200, { sha: "t".repeat(40), tree: [], truncated: true });
    return response(500, {});
  });
  const result = await probeRepository(client, { repository: { owner: OWNER, repo: REPO, ref: "auto" } });
  assert.equal(result.private, false);
  assert.equal(result.permissions.push, null);
  assert.equal(result.rateLimit, null);
  assert.equal(result.truncated, true);
  assert.equal(result.standardFileCount, 0);
});
