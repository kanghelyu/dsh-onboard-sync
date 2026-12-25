import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { GitHubClient } from "../src/host/github.js";
import { fetchDocuments, validDocumentSnapshot } from "../src/host/document-fetch.js";

const source = { repository: "org/docs", branch: "releases/v2" };
const revision = "a".repeat(40);
const treeSha = "b".repeat(40);
const repo = { id: 42, full_name: source.repository, private: true, visibility: "private" };
const pinned = { repositoryId: repo.id, revision: "", files: [] };

function fixture(entries = [["README.md", "# Guide"]]) {
  const calls = [];
  const tree = { sha: treeSha, truncated: false, tree: [] };
  const ref = { ref: `refs/heads/${source.branch}`, object: { type: "commit", sha: revision } };
  const commit = { sha: revision, tree: { sha: treeSha } };
  const routes = new Map([
    ["", { ...repo }], ["/git/ref/heads/releases/v2", ref],
    [`/git/commits/${revision}`, commit], [`/git/trees/${treeSha}?recursive=1`, tree]
  ]);
  for (const [path, content] of entries) {
    const bytes = Buffer.from(content);
    const size = bytes.length;
    const sha = createHash("sha1").update(`blob ${size}\0`).update(bytes).digest("hex");
    tree.tree.push({ path, type: "blob", mode: "100644", sha, size });
    routes.set(`/git/blobs/${sha}`, { sha, size, encoding: "base64", content: bytes.toString("base64").replace(/.{60}/g, "$&\n") });
  }
  const client = new GitHubClient({
    tokenProvider: async () => "offline",
    fetchImpl: async (url, init) => {
      assert.equal(init.method, "GET");
      const path = url.replace("https://api.github.com/repos/org/docs", "");
      calls.push(path);
      const body = routes.get(path);
      if (typeof body === "function") return body(init.signal);
      return Response.json(body ?? {}, { status: body ? 200 : 404 });
    }
  });
  const blobs = () => calls.filter(path => path.startsWith("/git/blobs/"));
  const run = (prev = null, signal) => fetchDocuments(client, source, prev, signal);
  return { client, routes, calls, blobs, ref, commit, tree, run };
}

test("reads exact branch then immutable commit/tree/blobs; excludes unsafe paths and non-documents", async () => {
  const text = "\ufeff# 中文资料\r\n";
  const f = fixture([["z/条目.MD", text], ["CHANGELOG.markdown", text]]);
  const item = f.tree.tree[0];
  for (const path of ["../bad.md", "a//b.md", "a\\b.md", "/etc/a.md", "a\nb.md", "a/.hidden.md", ".ci/a.md",
    "src/node_modules/b.md", "vendor/a.md", "Assets/a.md", "images/a.md", "logs/entry.md", "out.log.md", "x.mdx", "x.txt"]) {
    f.tree.tree.push({ ...item, path });
  }
  f.tree.tree.push({ ...item, path: "link.md", mode: "120000" }, { path: "sub.md", type: "commit", mode: "160000" });
  const result = await f.run(pinned);
  assert.deepEqual(f.calls, [...f.routes.keys()]);
  assert.deepEqual(result, { repositoryId: 42, revision, files: ["CHANGELOG.markdown", "z/条目.MD"].map(path =>
    ({ path, text, sha: item.sha, size: Buffer.byteLength(text) })) });
  assert.equal(validDocumentSnapshot(result), true);
});

test("verifies visibility, exact full name and pinned repository ID before reading refs", async () => {
  for (const [patch, code] of [
    [{ private: false }, "not_private"], [{ visibility: "internal" }, "not_private"], [{ visibility: undefined }, "not_private"],
    [{ full_name: "Org/docs" }, "repository_mismatch"], [{ id: 43 }, "repository_mismatch"], [{ id: "42" }, "repository_mismatch"]
  ]) {
    const f = fixture();
    Object.assign(f.routes.get(""), patch);
    await assert.rejects(f.run(pinned), { code });
    assert.deepEqual(f.calls, [""]);
  }
});

test("rejects tags, fallback refs, mutable object substitutions, malformed and truncated trees", async () => {
  for (const mutate of [
    f => { f.ref.ref = "refs/tags/releases/v2"; }, f => { f.ref.object.type = "tag"; },
    f => { f.ref.object.sha = "short"; }, f => { f.commit.sha = treeSha; }, f => { f.commit.tree.sha = "main"; },
    f => { f.tree.sha = revision; }, f => { f.tree.tree[0].sha = "../x"; }, f => { f.tree.tree[0].size = -1; },
    f => { f.tree.tree.push(f.tree.tree[0]); }
  ]) {
    const f = fixture();
    mutate(f);
    await assert.rejects(f.run(), { code: "invalid_response" });
    assert.deepEqual(f.blobs(), []);
  }
  const missing = fixture();
  missing.routes.delete("/git/ref/heads/releases/v2");
  await assert.rejects(missing.run(), { code: "not_found" });
  assert.equal(missing.calls.length, 2);
  const truncated = fixture();
  truncated.tree.truncated = true;
  await assert.rejects(truncated.run(), { code: "truncated" });
});

test("applies count and byte budgets before downloads, including duplicate content", async () => {
  const max = 256 * 1024;
  for (const [count, size] of [[101, 1], [1, max + 1], [9, max]]) {
    const f = fixture();
    f.tree.tree = Array.from({ length: count }, (_, i) => ({ ...f.tree.tree[0], path: `${i}.md`, size }));
    await assert.rejects(f.run(), { code: "too_large" });
    assert.deepEqual(f.blobs(), []);
  }
  const full = fixture(Array.from({ length: 8 }, (_, i) => [`${i}.md`, "a".repeat(max)]));
  assert.equal(validDocumentSnapshot(await full.run()), true);
  assert.equal(full.blobs().length, 1);
  await assert.rejects(fixture([]).run(), { code: "empty" });
  await assert.rejects(fixture([["a.md", " \n"]]).run(), { code: "empty" });
});

test("checks blob identity, size, encoding, Git hash, strict UTF-8 and NULs", async () => {
  for (const patch of [{ sha: revision }, { size: 1 }, { encoding: "utf-8" }, { content: "IyBHdWlkZQ==!" },
    { content: Buffer.from("# Other").toString("base64") }]) {
    const f = fixture();
    Object.assign(f.routes.get(`/git/blobs/${f.tree.tree[0].sha}`), patch);
    await assert.rejects(f.run(), { code: "invalid_response" });
  }
  for (const bytes of [Buffer.from([0xff]), Buffer.from([97, 0, 98])]) {
    await assert.rejects(fixture([["x.md", bytes]]).run(), { code: "invalid_response" });
  }
});

test("reuses only verified blobs across moves; corrupt cache is ignored; failures never mutate it", async () => {
  const previous = await fixture().run();
  const original = structuredClone(previous);
  Object.freeze(previous.files[0]);
  Object.freeze(previous.files);
  Object.freeze(previous);
  const f = fixture([["moved.md", "# Guide"], ["new.md", "# New"]]);
  const unchanged = fixture();
  assert.deepEqual(await unchanged.run(previous), previous);
  assert.equal(unchanged.calls.length, 2);
  const startup = fixture([['renamed.md', '# Guide']]);
  const verified = await fetchDocuments(startup.client, source, previous, undefined, false);
  assert.equal(verified.files[0].path, 'renamed.md');
  assert.equal(startup.calls.length, 4);
  assert.equal(startup.blobs().length, 0);
  const older = { ...previous, revision: '9'.repeat(40) };
  const updated = await f.run(older);
  assert.equal(f.blobs().length, 1);
  assert.equal(updated.files[0].text, "# Guide");
  assert.notEqual(updated.files[0], previous.files[0]);
  const bad = fixture([["moved.md", "# Guide"], ["new.md", Buffer.from([0xff])]]);
  await assert.rejects(bad.run(older), { code: "invalid_response" });
  assert.deepEqual(previous, original);
  for (const patch of [{ path: "../secret.md" }, { path: "a.log.md" }, { size: 99 }, { sha: treeSha }, { text: "# Other" }]) {
    assert.equal(validDocumentSnapshot({ ...original, files: [{ ...original.files[0], ...patch }] }), false);
  }
  for (const invalid of [null, pinned, { ...previous, revision: "bad" }, { ...previous, repositoryId: 0 }]) {
    assert.equal(validDocumentSnapshot(invalid), false);
  }
  original.files[0].text = "# Other";
  const fresh = fixture();
  assert.deepEqual(await fresh.run(original), previous);
  assert.equal(fresh.blobs().length, 1);
});

test("limits parallel downloads and cancels sibling requests on failure", async () => {
  const f = fixture(Array.from({ length: 9 }, (_, i) => [`${i}.md`, `# ${i}`]));
  let active = 0;
  let peak = 0;
  for (const [path, body] of f.routes) {
    if (!path.includes("/blobs/")) continue;
    f.routes.set(path, async () => {
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setImmediate(resolve));
      active--;
      return Response.json(body);
    });
  }
  assert.equal((await f.run()).files.length, 9);
  assert.equal(peak, 4);
  f.calls.length = 0;
  let cancelled = 0;
  for (const [i, file] of f.tree.tree.entries()) {
    f.routes.set(`/git/blobs/${file.sha}`, signal => {
      if (!i) return Response.json({}, { status: 429 });
      return new Promise((_, reject) => signal.addEventListener("abort", () => { cancelled++; reject(signal.reason); }));
    });
  }
  await assert.rejects(f.run(), { code: "rate_limit" });
  assert.equal(cancelled, 3);
  assert.equal(f.blobs().length, 4);
});

test("cancellation and upstream errors expose only whitelisted codes", async () => {
  const f = fixture();
  await assert.rejects(f.run(null, AbortSignal.abort("private reason")), { code: "aborted", message: "aborted" });
  assert.deepEqual(f.calls, []);
  f.client.fetchImpl = async () => { throw new Error("private reason"); };
  await assert.rejects(f.run(), { code: "network", message: "network" });
  f.client.tokenProvider = async () => { throw new Error("private reason"); };
  await assert.rejects(f.run(), { code: "auth", message: "auth" });
});
