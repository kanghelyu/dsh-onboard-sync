import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles, repositoryKey } from "../src/host/core.js";
import { GitHubSourceError } from "../src/host/github.js";
import { OnboardHost } from "../src/host/onboard.js";

const repoA = { owner: "acme", repo: "alpha", ref: "main" };
const repoB = { owner: "acme", repo: "beta", ref: "main" };

function md({ id, title, rule }) {
  return `---\nid: ${id}\ntitle: ${title}\nrule: ${rule}\npriority: core\nowner: team\ntags: [test]\n---\n\n# ${title}\n\nDetails for ${id}.\n`;
}

function makeSnapshot(repository, { treeSha, id = "rule-a", title = "Rule A", rule = "Always run tests." } = {}) {
  const files = {
    ".onboard-sync.json": JSON.stringify({ name: "Fixture", version: "1.0.0", standards: [{ file: "standards/a.md", priority: "core" }] }),
    "standards/a.md": md({ id, title, rule })
  };
  return buildSnapshotFromFiles({ files, repository, treeSha });
}

class MemoryStore {
  constructor({ seed = null } = {}) {
    this.state = null;
    this.seed = seed;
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
    return this.seed ? JSON.parse(JSON.stringify(this.seed)) : null;
  }
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function setup(client, { repository = repoA, interval = 300 } = {}, { seed = null } = {}) {
  const store = new MemoryStore({ seed });
  const logger = { warn() {}, error() {}, info() {} };
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository, refreshIntervalSeconds: interval, injectionEnabled: true },
    store,
    client,
    logger,
    autoRefresh: false
  });
  await host.init();
  return { host, store };
}

function waitFor(predicate, timeoutMs = 1_000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (predicate()) return resolve();
      if (Date.now() - started > timeoutMs) return reject(new Error("waitFor timed out"));
      setImmediate(tick);
    };
    tick();
  });
}

test("switching repository aborts the old run and never publishes its snapshot under new settings", async () => {
  const snapA = makeSnapshot(repoA, { treeSha: "aaaaaaa1111111", id: "alpha-rule", title: "Alpha rule", rule: "Never publish secrets." });
  const snapB = makeSnapshot(repoB, { treeSha: "bbbbbbb2222222", id: "beta-rule", title: "Beta rule", rule: "Always run tests." });
  const oldDeferred = deferred();
  const calls = [];
  const client = {
    fetchSnapshot(args) {
      calls.push({ repository: { ...args.repository }, signal: args.signal });
      return args.repository.repo === "alpha" ? oldDeferred.promise : Promise.resolve(snapB);
    }
  };
  const { host, store } = await setup(client, { repository: repoA });
  const oldPromise = host.refresh("manual");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].signal.aborted, false);

  // Same repository + same key: callers share the in-flight promise.
  const samePromise = host.refresh("manual");
  assert.equal(samePromise, oldPromise);
  assert.equal(calls.length, 1);

  const savePromise = host.saveSettings({ repository: repoB });
  // Settings mutations are serialized on a promise chain; let the queued
  // task start before asserting on its side effects.
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls[0].signal.aborted, true, "changing repository must abort the in-flight run");

  const saveResult = await savePromise;
  assert.equal(saveResult.ok, true);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].repository.repo, "beta");
  assert.equal(calls[1].signal.aborted, false);

  // Simulate a transport that ignores AbortSignal and resolves the old fetch
  // late. The generation/key guard must discard it.
  oldDeferred.resolve(snapA);
  const oldResult = await oldPromise;
  assert.equal(oldResult.aborted, true);
  assert.equal(oldResult.stale, true);
  assert.equal(await samePromise, oldResult);

  assert.equal(host.settings.repository.repo, "beta");
  assert.equal(host.cache.repositoryKey, "acme/beta@main");
  assert.ok(!JSON.stringify(host.cache).includes("aaaaaaa1111111"));
  assert.ok(host.cache.standards.every((standard) => standard.id === "beta-rule"));
  const status = host.getStatus();
  assert.equal(status.repository.repo, "beta");
  assert.equal(status.repository.key, "acme/beta@main");
  assert.ok(status.repository.url.includes("/acme/beta/"), status.repository.url);
  assert.equal(status.standards.length, 1);
  assert.equal(status.standards[0].id, "beta-rule");
  assert.ok(status.standards[0].url.includes("/acme/beta/blob/main/standards/a.md"));
  assert.equal(store.state.settings.repository.repo, "beta");
  assert.equal(store.state.cache.repositoryKey, "acme/beta@main");
  assert.ok(!JSON.stringify(store.state.cache).includes("aaaaaaa1111111"));
  assert.equal(host.status.syncing, false);
  assert.equal(host.activeRun, null);
});

test("a failed manual refresh keeps the previous cache and its origin", async () => {
  const snapA = makeSnapshot(repoA, { treeSha: "aaaaaaa1111111" });
  let mode = "ok";
  const client = {
    fetchSnapshot() {
      if (mode === "ok") return Promise.resolve(snapA);
      return Promise.reject(new GitHubSourceError("network", "offline", { hint: "cached" }));
    }
  };
  const { host } = await setup(client, { repository: repoA });
  const first = await host.refresh("manual");
  assert.equal(first.ok, true);
  mode = "fail";
  const second = await host.refresh("manual");
  assert.equal(second.ok, false);
  assert.equal(second.keptCache, true);
  assert.equal(host.cache.revision, "aaaaaaa");
  assert.equal(host.getStatus().repository.key, "acme/alpha@main");
  assert.deepEqual(host.toolList().repository, "acme/alpha@main");
});

test("rate limit backoff honours Retry-After instead of the normal refresh interval", async () => {
  const err = new GitHubSourceError("rate_limit", "rate limited", { retryAfterSeconds: 45 });
  const client = { fetchSnapshot: () => Promise.reject(err) };
  const { host } = await setup(client, { repository: repoA, interval: 300 });
  const before = Date.now();
  const result = await host.refresh("manual");
  const delay = Date.parse(result.retryAt) - before;
  assert.equal(result.ok, false);
  assert.ok(delay >= 43_000 && delay <= 47_000, `expected ~45s retry, got ${delay}ms`);
  assert.equal(host.status.state, "error");
  assert.equal(host.nextSyncAt, Date.parse(result.retryAt));
  assert.equal(host.status.error.retryAfterSeconds, 45);
});

test("ordinary network failure still uses the normal interval with capped exponential backoff", async () => {
  const err = new GitHubSourceError("network", "offline", { hint: "retry later" });
  const client = { fetchSnapshot: () => Promise.reject(err) };
  const { host } = await setup(client, { repository: repoA, interval: 300 });
  const before = Date.now();
  const result = await host.refresh("manual");
  const delay = Date.parse(result.retryAt) - before;
  assert.ok(delay >= 299_000 && delay <= 303_000, `expected ~300s retry, got ${delay}ms`);
});

test("stop aborts an in-flight sync, awaits it, keeps cached standards and leaves no active status", async () => {
  const snapA = makeSnapshot(repoA, { treeSha: "ccccccc3333333" });
  let count = 0;
  const client = {
    fetchSnapshot({ signal }) {
      count += 1;
      if (count === 1) return Promise.resolve(snapA);
      return new Promise((resolve, reject) => {
        signal.addEventListener("abort", () => reject(new GitHubSourceError("aborted", "aborted")), { once: true });
      });
    }
  };
  const { host, store } = await setup(client, { repository: repoA });
  await host.refresh("manual");
  assert.equal(host.cache.revision, "ccccccc");
  const pending = host.refresh("manual");
  assert.equal(host.status.syncing, true);
  await host.stop();
  const result = await pending;
  assert.equal(result.aborted, true);
  assert.equal(host.cache.revision, "ccccccc");
  assert.equal(host.status.syncing, false);
  assert.equal(host.status.state, "ok");
  assert.equal(host.activeRun, null);
  assert.equal(host.timer, null);
  assert.equal(store.state.cache.revision, "ccccccc");
});

test("toolSync reports no source when the first sync fails", async () => {
  const client = { fetchSnapshot: () => Promise.reject(new GitHubSourceError("network", "offline")) };
  const { host } = await setup(client, { repository: repoA });
  const result = await host.toolSync();
  assert.equal(result.ok, false);
  assert.equal(result.source, "none");
  assert.equal(result.repository, null);
  assert.equal(result.keptCache, false);
  assert.match(result.error.message, /offline/);
});

test("auto ref keeps configured ref and reports resolved branch once synced", async () => {
  const autoRepo = { owner: "acme", repo: "gamma", ref: "auto" };
  const snap = makeSnapshot({ ...autoRepo, ref: "trunk" }, { treeSha: "ddddddd4444444" });
  snap.sourceUrl = "https://github.com/acme/gamma/tree/trunk";
  const client = { fetchSnapshot: () => Promise.resolve(snap) };
  const { host } = await setup(client, { repository: autoRepo });
  assert.equal(repositoryKey(host.settings.repository), "acme/gamma@auto");
  const result = await host.refresh("manual");
  assert.equal(result.ok, true);
  const status = host.getStatus();
  assert.equal(status.repository.ref, "auto");
  assert.equal(status.repository.resolvedRef, "trunk");
  assert.equal(status.repository.url, "https://github.com/acme/gamma/tree/trunk");
  assert.ok(status.standards[0].url.includes("/acme/gamma/blob/trunk/standards/a.md"), status.standards[0].url);
  assert.equal(host.toolList().repository, "acme/gamma@trunk");
});

test("a queued repository switch aborts the in-flight settings refresh and starts the newest repo immediately", async () => {
  const repoC = { owner: "acme", repo: "gamma", ref: "main" };
  const snapC = makeSnapshot(repoC, { treeSha: "ccccccc3333333", id: "gamma-rule", title: "Gamma rule" });
  const requests = [];
  let betaRequest = null;
  const client = {
    fetchSnapshot(args) {
      requests.push({ repo: args.repository.repo, signal: args.signal });
      if (args.repository.repo === "beta") {
        return new Promise((resolve, reject) => {
          betaRequest = { signal: args.signal };
          const fail = () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
          if (args.signal.aborted) fail();
          else args.signal.addEventListener("abort", fail, { once: true });
        });
      }
      return Promise.resolve(snapC);
    }
  };
  const { host } = await setup(client, { repository: repoA });
  const saveB = host.saveSettings({ repository: repoB });
  await waitFor(() => Boolean(betaRequest));
  assert.equal(betaRequest.signal.aborted, false);

  const started = Date.now();
  const saveC = host.saveSettings({ repository: repoC });
  assert.equal(betaRequest.signal.aborted, true, "queued switch must abort the in-flight beta refresh immediately");
  const resultC = await saveC;
  assert.ok(Date.now() - started < 500, "the newer repository must not wait behind the aborted request");
  assert.equal(resultC.ok, true);
  assert.equal(host.settings.repository.repo, "gamma");
  assert.equal(host.cache.repositoryKey, "acme/gamma@main");
  assert.deepEqual(requests.map((r) => r.repo), ["beta", "gamma"]);

  const resultB = await saveB;
  assert.equal(resultB.aborted, true);
  assert.equal(host.cache.repositoryKey, "acme/gamma@main", "the aborted beta result must not replace gamma");
  assert.equal(host.status.syncing, false);
});

test("offline seed with auto ref never reports a resolved branch or a dead /tree/auto link", async () => {
  const autoRepo = { owner: "acme", repo: "gamma", ref: "auto" };
  const seed = makeSnapshot(autoRepo, { treeSha: "eeeeeee5555555", id: "seed-rule", title: "Seed rule" });
  seed.seed = true;
  seed.revision = "seed";
  const client = { fetchSnapshot: () => Promise.reject(new GitHubSourceError("network", "offline")) };
  const { host } = await setup(client, { repository: autoRepo }, { seed });
  const status = host.getStatus();
  assert.equal(status.status.source, "seed");
  assert.equal(status.repository.ref, "auto");
  assert.equal(status.repository.resolvedRef, undefined);
  assert.equal(status.repository.url, "https://github.com/acme/gamma");
  assert.ok(status.standards.length >= 1);
  for (const standard of status.standards) {
    assert.ok(!standard.url.includes("/blob/auto/"), standard.url);
    assert.ok(!standard.url.includes("/tree/auto"), standard.url);
  }
  assert.equal(host.toolList().repository, "acme/gamma@auto");
});
