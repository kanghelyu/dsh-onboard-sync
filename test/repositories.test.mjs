import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSnapshotFromFiles, normalizeRepository } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";
import { OnboardStore } from "../src/host/store.js";
import {
  RepositoryRegistry,
  distributeLegacyDocuments,
  workspaceDirectoryName
} from "../src/host/repositories.js";
import { OnboardSyncRemoteService } from "../src/host/index.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const repoB = { owner: "acme", repo: "beta", ref: "dev" };
const repoDocs = { repository: "example/docs", branch: "main" };

function md({ id, title, rule }) {
  return `---\nid: ${id}\ntitle: ${title}\nrule: ${rule}\npriority: core\nowner: team\ntags: [test]\n---\n\n# ${title}\n\nDetails for ${id}.\n`;
}

function makeSnapshot(repository, { id, title, rule, treeSha } = {}) {
  return buildSnapshotFromFiles({
    repository,
    treeSha: treeSha ?? "1111111111111111",
    files: {
      ".onboard-sync.json": JSON.stringify({ name: "Fixture", version: "1.0.0", standards: [{ file: "standards/a.md", priority: "core" }] }),
      "standards/a.md": md({ id, title, rule })
    }
  });
}

function makeClient() {
  return {
    async fetchSnapshot({ repository }) {
      const letter = repository.repo.slice(0, 1);
      return makeSnapshot(repository, {
        id: `${repository.repo}-rule`,
        title: `${repository.repo} rule`,
        rule: `Only ${repository.repo} content.`,
        treeSha: `${letter.repeat(16)}`
      });
    }
  };
}

function sha1(text) {
  return createHash("sha1").update(`blob ${Buffer.byteLength(text)}\0${text}`).digest("hex");
}

function docFetcher() {
  return async (_client, source) => {
    const text = `Document body for ${source.repository}@${source.branch}`;
    const sha = sha1(text);
    return { repositoryId: 7, revision: sha, files: [{ path: "README.md", sha, size: Buffer.byteLength(text), text }] };
  };
}

async function tempRoot(t, prefix) {
  const root = await mkdtemp(join(tmpdir(), prefix));
  assert.ok(root.startsWith(tmpdir()));
  t.after(async () => {
    await rm(root, { recursive: true, force: true });
  });
  return root;
}

async function makeHost(root, entry, registry, extra = {}) {
  const host = new OnboardHost({
    root: registry.rootFor(entry),
    // Keep background polling out of these deterministic tests. Manual
    // refresh still works while paused.
    config: { paused: true, ...(extra.config ?? {}), repository: entry.repository },
    store: new OnboardStore(registry.rootFor(entry)),
    client: extra.client ?? makeClient(),
    registry,
    workspaceKind: entry.kind,
    useSeed: false,
    autoRefresh: false
  });
  await host.init();
  return host;
}

test("Repository addresses accept an explicit #ref and reject ambiguous double-refs", () => {
  assert.deepEqual(normalizeRepository("acme/beta#release/v1"), {
    owner: "acme", repo: "beta", ref: "release/v1"
  });
  assert.throws(() => normalizeRepository("acme/beta#main#other"), /仓库|repository/i);
  assert.throws(() => normalizeRepository("acme/beta#"), /仓库|repository|分支|branch/i);
});

test("Legacy bootstrap gives each document source its own directory and moves its cache out of the primary workspace", async (t) => {
  const root = await tempRoot(t, "onboard-repo-bootstrap-");
  const rootStore = new OnboardStore(root);
  await rootStore.ensure();
  await writeFile(rootStore.statePath, JSON.stringify({
    version: 1,
    savedAt: new Date().toISOString(),
    settings: { repository: repoA, refreshIntervalSeconds: 300, paused: false, injection: { enabled: false, maxChars: 10000, contextualMaxChars: 3000 }, overrides: {} },
    cache: null,
    activity: [],
    drafts: [],
    meta: {}
  }));
  const docs = {
    version: 1,
    sources: [{
      repository: "example/docs", branch: "main", enabled: true, checkedAt: new Date().toISOString(),
      error: "", repositoryId: 7, revision: "abc", files: [{ path: "README.md", sha: "x", size: 3, text: "hey" }]
    }]
  };
  await rootStore.writeDocuments(docs, rootStore.documentStamp());

  const registry = new RepositoryRegistry(root);
  await registry.load();
  assert.equal(registry.initialized, false);
  await registry.bootstrap({ repository: repoA, documentSources: docs.sources });
  assert.deepEqual(registry.entries.map(entry => entry.key), ["acme/alpha", "example/docs"]);
  assert.equal(registry.activeKey, "acme/alpha");
  assert.equal(registry.entry("example/docs").primary, false);
  assert.equal(registry.rootFor(registry.entry("example/docs")), join(root, workspaceDirectoryName("example/docs")));

  const moved = await distributeLegacyDocuments({ root, registry });
  assert.equal(moved, 1);
  const rootDocs = await new OnboardStore(root).readDocuments();
  const docsStore = new OnboardStore(registry.rootFor(registry.entry("example/docs")));
  const isolatedDocs = await docsStore.readDocuments();
  assert.deepEqual(rootDocs.sources, []);
  assert.equal(isolatedDocs.sources.length, 1);
  assert.equal(isolatedDocs.sources[0].repository, "example/docs");
  assert.equal(isolatedDocs.sources[0].files[0].text, "hey");
});

test("Switching between standards repositories swaps complete workspaces; caches, status and names never mix", async (t) => {
  const root = await tempRoot(t, "onboard-repo-switch-");
  const registry = new RepositoryRegistry(root);
  await registry.load();
  await registry.bootstrap({ repository: repoA, documentSources: [] });
  const alphaEntry = registry.activeEntry();
  const host = await makeHost(root, alphaEntry, registry);
  t.after(() => host.stop());
  await host.refresh("manual");
  assert.equal(host.getStatus().standards[0].id, "alpha-rule");
  assert.equal(host.getStatus().repository.repo, "alpha");
  const alphaCacheBefore = await readFile(join(root, "state.json"), "utf8");

  const added = await host.addRepository({ repository: "acme/beta#dev" });
  assert.equal(added.workspaceKind, "standards");
  assert.equal(added.repository.key, "acme/beta@dev");
  assert.equal(added.repository.kind, "standards");
  assert.equal(added.standards.length, 0, "a newly added repository never inherits the alpha cache");
  assert.doesNotMatch(JSON.stringify(added), /alpha-rule|alpha rule/i);
  assert.deepEqual(added.repositories.map(repo => repo.key).sort(), ["acme/alpha", "acme/beta"]);
  assert.equal(registry.activeKey, "acme/beta");
  const betaRoot = registry.rootFor(registry.entry("acme/beta"));
  assert.notEqual(betaRoot, root);
  assert.equal(registry.entry("acme/beta").repository.ref, "dev");
  assert.equal(JSON.parse(await readFile(join(betaRoot, "state.json"), "utf8")).settings.repository.ref, "dev");

  await host.refresh("manual");
  const status = host.getStatus();
  assert.equal(status.standards.length, 1);
  assert.equal(status.standards[0].id, "beta-rule");
  assert.doesNotMatch(JSON.stringify(status), /alpha-rule|alpha rule/i);
  assert.equal(status.status.source, "github");
  // The old repository's cache is still intact in its own workspace.
  assert.match(await readFile(join(root, "state.json"), "utf8"), /alpha-rule/);
  assert.equal(alphaCacheBefore.includes("alpha-rule"), true);

  const back = await host.switchRepository({ key: "acme/alpha" });
  assert.equal(back.repository.repo, "alpha");
  assert.equal(back.standards.length, 1);
  assert.equal(back.standards[0].id, "alpha-rule");
  assert.doesNotMatch(JSON.stringify(back), /beta-rule|beta rule/i);
  assert.equal(registry.activeKey, "acme/alpha");
});

test("Adding a document repository opens its own read-only workspace; docs and standards never appear together", async (t) => {
  const root = await tempRoot(t, "onboard-repo-docs-");
  const registry = new RepositoryRegistry(root);
  await registry.load();
  await registry.bootstrap({ repository: repoA, documentSources: [] });
  const host = await makeHost(root, registry.activeEntry(), registry);
  t.after(() => host.stop());
  await host.refresh("manual");
  host.documents.fetcher = docFetcher();

  const remote = OnboardSyncRemoteService.prototype;
  const switched = await remote.documentSource.call({ host }, { action: "add", ...repoDocs });
  assert.equal(switched.workspaceKind, "documents");
  assert.equal(switched.repository.key, "example/docs@main");
  assert.equal(switched.repository.kind, "documents");
  assert.equal(registry.activeKey, "example/docs");
  assert.equal(switched.status.staleRole, false, "a documents workspace is not a standards role conflict");
  assert.equal(switched.status.error, null);
  // The fresh host uses the production document fetcher until a verifier is
  // supplied; verify the moved source through the same explicit path the UI
  // uses, with the fixture fetcher installed only on this test host.
  host.documents.fetcher = docFetcher();
  await host.documents.refreshAll();
  const added = host.getStatus();
  assert.equal(added.repository.key, "example/docs@main");
  assert.equal(added.repository.kind, "documents");
  assert.equal(registry.activeKey, "example/docs");
  assert.equal(added.standards.length, 0);
  assert.equal(added.documentSources.length, 1);
  assert.equal(added.documentSources[0].repository, "example/docs");
  assert.equal(added.documentSources[0].files.length, 1);
  assert.equal(added.status.source, "documents");
  assert.doesNotMatch(JSON.stringify(added), /alpha-rule|alpha rule/i);

  const alphaRoot = registry.rootFor(registry.entry("acme/alpha"));
  assert.deepEqual((await new OnboardStore(alphaRoot).readDocuments()).sources, [], "the document row moved with its repository");
  const docsRoot = registry.rootFor(registry.entry("example/docs"));
  assert.equal((await new OnboardStore(docsRoot).readDocuments()).sources[0].repository, "example/docs");
  assert.equal(await new OnboardStore(docsRoot).readState(), null, "documents workspaces never mint a standards state.json");

  const back = await host.switchRepository({ key: "acme/alpha" });
  assert.equal(back.workspaceKind, "standards");
  assert.equal(back.documentSources.length, 0);
  assert.equal(back.standards.length, 1);
  assert.equal(back.standards[0].id, "alpha-rule");
  assert.doesNotMatch(JSON.stringify({ documentSources: back.documentSources, standards: back.standards }), /Document body|example\/docs/);

  // The two purposes remain mutually exclusive in both directions.
  await assert.rejects(host.addRepository({ repository: "example/docs" }), /文档仓库|repository_document_source/);
  await assert.rejects(remote.documentSource.call({ host }, { action: "add", ...repoA }), /invalid_source/);
});

test("A failed target workspace leaves the current repository active and usable", async (t) => {
  const root = await tempRoot(t, "onboard-repo-rollback-");
  const registry = new RepositoryRegistry(root);
  await registry.load();
  await registry.bootstrap({ repository: repoA, documentSources: [] });
  const host = await makeHost(root, registry.activeEntry(), registry);
  t.after(() => host.stop());
  await host.refresh("manual");
  await registry.add({ repository: { owner: "acme", repo: "blocked", ref: "main" }, kind: "standards", activate: false });
  // A plain file where the workspace directory belongs makes creation fail.
  await mkdir(join(root, "repositories"), { recursive: true });
  await writeFile(join(root, workspaceDirectoryName("acme/blocked")), "not a directory");
  await assert.rejects(host.switchRepository({ key: "acme/blocked" }));
  assert.equal(registry.activeKey, "acme/alpha");
  const status = host.getStatus();
  assert.equal(status.repository.repo, "alpha");
  assert.equal(status.standards[0].id, "alpha-rule");
  assert.equal(status.workspaceKind, "standards");
});

test("A hand-edited registry cannot redirect a non-primary workspace outside its derived directory", async (t) => {
  const root = await tempRoot(t, "onboard-repo-path-");
  await writeFile(join(root, "repositories.json"), JSON.stringify({
    version: 1,
    updatedAt: new Date().toISOString(),
    active: "acme/alpha",
    repositories: [
      { key: "acme/alpha", repository: repoA, kind: "standards", primary: true },
      { key: "acme/beta", repository: repoB, kind: "standards", primary: false, dir: "repositories/../../outside" }
    ]
  }));
  const registry = new RepositoryRegistry(root);
  await assert.rejects(registry.load(), /workspace directory/);
});

test("Selecting a documents repository as standards converts its role in place and clears read-only rows", async (t) => {
  const root = await tempRoot(t, "onboard-repo-convert-");
  const registry = new RepositoryRegistry(root);
  await registry.load();
  await registry.bootstrap({ repository: repoA, documentSources: [] });
  const host = await makeHost(root, registry.activeEntry(), registry);
  t.after(() => host.stop());
  await host.refresh("manual");
  host.documents.fetcher = docFetcher();

  const remote = OnboardSyncRemoteService.prototype;
  const switched = await remote.documentSource.call({ host }, { action: "add", ...repoDocs });
  assert.equal(switched.workspaceKind, "documents");
  host.documents.fetcher = docFetcher();
  await host.documents.refreshAll();
  assert.equal(host.getStatus().documentSources.length, 1);
  const docsRoot = registry.rootFor(registry.entry("example/docs"));

  // The GitHub repository browser calls this when a repository previously
  // used for read-only documents now qualifies for standards authoring.
  const opened = await host.openStandardsRepository({
    repository: { owner: "example", repo: "docs", ref: "main" }
  });
  assert.equal(opened.workspaceKind, "standards");
  assert.equal(opened.repository.key, "example/docs@main");
  assert.equal(opened.repository.kind, "standards");
  assert.equal(registry.activeKey, "example/docs");
  assert.equal(registry.entry("example/docs").kind, "standards");
  assert.equal(registry.rootFor(registry.entry("example/docs")), docsRoot);
  assert.equal(opened.documentSources.length, 0);
  assert.equal((await new OnboardStore(docsRoot).readDocuments()).sources.length, 0);

  await host.refresh("manual");
  const status = host.getStatus();
  assert.equal(status.workspaceKind, "standards");
  assert.equal(status.repository.kind, "standards");
  assert.equal(status.standards.length, 1);
  assert.equal(status.standards[0].id, "docs-rule");
  assert.equal(status.documentSources.length, 0);
});
