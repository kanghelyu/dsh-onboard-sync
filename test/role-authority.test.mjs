import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { OnboardStore } from '../src/host/store.js';
import { OnboardHost } from '../src/host/onboard.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const HEAD = 'a'.repeat(40);

async function makeHost(root, client) {
  const instance = new OnboardHost({
    root,
    store: new OnboardStore(root),
    client,
    autoRefresh: false
  });
  await instance.init();
  instance.refresh = async () => ({ ok: true });
  return instance;
}

test('Corrupt state and missing persisted role fail closed and keep the evidence', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-corrupt-authority-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  await store.ensure();
  const corruptText = '{"version":1,"settings":';
  await writeFile(store.statePath, corruptText);
  const host = await makeHost(root);

  assert.equal(host.roleStale?.code, 'stale_role');
  assert.equal(host.cache, null);
  assert.equal(host.renderPromptForContext({}), '');
  assert.equal(host.historyView().length, 0);
  assert.equal(host.toolList({}).count, 0);
  assert.equal(host.status.error.code, 'stale_role');
  await assert.rejects(host.saveSettings({ paused: true }), /Settings storage is unavailable/);
  assert.equal(await readFile(store.statePath, 'utf8'), corruptText);
  assert.ok((await readdir(root)).some((name) => name.startsWith('state.corrupt-')));

  // Only an explicit standards-repository choice may replace damaged authority.
  await host.saveSettings({ repository: { owner: 'example', repo: 'recovered', ref: 'auto' } });
  assert.equal(host.roleStale, null);
  assert.equal((await store.readState()).settings.repository.repo, 'recovered');

  const missingRoot = await mkdtemp(join(tmpdir(), 'onboard-missing-role-'));
  t.after(() => rm(missingRoot, { recursive: true, force: true }));
  const missingStore = new OnboardStore(missingRoot);
  await missingStore.ensure();
  const missingText = JSON.stringify({ version: 1, settings: { paused: true }, cache: null, activity: [], drafts: [] });
  await writeFile(missingStore.statePath, missingText);
  const missing = await makeHost(missingRoot);
  assert.equal(missing.roleStale?.code, 'stale_role');
  assert.equal(missing.cache, null);
  assert.equal(missing.renderPromptForContext({}), '');
  await assert.rejects(missing.saveSettings({ paused: false }), /Settings storage is unavailable/);
  assert.equal(await readFile(missingStore.statePath, 'utf8'), missingText);
});

test('An ordinary save cannot recreate a missing established authority with defaults', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-missing-established-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  const host = await makeHost(root, {});
  await host.saveSettings({ repository: { owner: 'example', repo: 'established', ref: 'auto' } });
  assert.equal(host.authorityEstablished, true);
  await rm(store.statePath);

  const status = host.getStatus();
  assert.equal(status.status.state, 'error');
  assert.equal(host.roleStale?.code, 'stale_role');
  assert.equal(host.cache, null);
  await assert.rejects(host.saveSettings({ paused: false }), /persisted standards authority is missing/);
  await assert.rejects(host.saveSettings({ repository: {} }), /persisted standards authority is missing/);
  await assert.rejects(host.saveSettings({ repository: { ref: 'main' } }), /persisted standards authority is missing/);
  assert.equal(host.renderPromptForContext({}), '');
  assert.equal(await store.readState(), null);

  // The explicit repository choice is the deliberate recovery path.
  await host.saveSettings({ repository: { owner: 'example', repo: 'recovered', ref: 'auto' } });
  assert.equal(host.roleStale, null);
  assert.equal((await store.readState()).settings.repository.repo, 'recovered');
});

test('A role change while review fetch is pending prevents the merge or delete', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-review-authority-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const calls = [];
  const client = {
    mergePullRequest: async () => { calls.push('merge'); return { sha: 'b'.repeat(40), url: 'https://example.test/pr/1' }; },
    deleteBranch: async () => { calls.push('delete'); return true; },
    closePullRequest: async () => { calls.push('close'); return { url: 'https://example.test/pr/1' }; },
    fetchSnapshot: async () => { calls.push('fetch'); return null; }
  };
  const actor = await makeHost(root, client);
  const other = await makeHost(root, client);
  await actor.saveSettings({ repository: { owner: 'example', repo: 'old-role', ref: 'auto' } });
  let releaseFetch;
  let signalStarted;
  const started = new Promise((resolve) => { signalStarted = resolve; });
  const gate = new Promise((resolve) => { releaseFetch = resolve; });
  actor.fetchReviewDetail = async () => {
    signalStarted();
    await gate;
    return {
      headSha: HEAD,
      title: 'reviewed change',
      branch: 'onboard/example',
      base: 'main',
      url: 'https://example.test/pr/1',
      verdict: { mergeReady: true, closeReady: true }
    };
  };

  const merge = actor.applyReviewMerge({ number: 1, headSha: HEAD });
  await started;
  await other.saveSettings({ repository: { owner: 'example', repo: 'new-role', ref: 'auto' } });
  releaseFetch();
  await assert.rejects(merge, (error) => error?.code === 'stale_role');
  assert.deepEqual(calls, []);
  assert.equal(actor.cache, null);
  assert.equal(actor.historyView().length, 0);
});

test('With-role-authority holds the cross-host role lock for its whole side effect', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-outbound-lock-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const holder = await makeHost(root, {});
  await holder.saveSettings({ repository: { owner: 'example', repo: 'old-role', ref: 'auto' } });
  const other = await makeHost(root, {});
  let releaseTask;
  let signalStarted;
  const started = new Promise((resolve) => { signalStarted = resolve; });
  const taskGate = new Promise((resolve) => { releaseTask = resolve; });
  const outbound = holder.withRoleAuthority(async () => {
    signalStarted();
    await taskGate;
    return 'sent';
  });
  await started;
  let saveFinished = false;
  const switching = other.saveSettings({ repository: { owner: 'example', repo: 'new-role', ref: 'auto' } })
    .then(() => { saveFinished = true; });
  await delay(40);
  assert.equal(saveFinished, false, 'the role change must wait for the outbound side effect');
  releaseTask();
  assert.equal(await outbound, 'sent');
  await switching;
  assert.equal(saveFinished, true);
  assert.equal((await other.store.readState()).settings.repository.repo, 'new-role');
  assert.equal(holder.roleStale, null, 'the holder has not read again yet');
  await assert.rejects(
    holder.withRoleAuthority(async () => { throw new Error('must not run'); }),
    (error) => error?.code === 'stale_role'
  );
  assert.equal(holder.roleStale?.code, 'stale_role');
});

test('A deleted authority cannot be recreated by a queued persist or insights reset', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-deleted-authority-race-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const host = await makeHost(root, {});
  await host.saveSettings({ repository: { owner: 'example', repo: 'persisted', ref: 'auto' } });
  let release;
  host.writeChain = new Promise(resolve => { release = resolve; });
  const queuedPersist = host.persist();
  await rm(host.store.statePath);
  release();
  await assert.rejects(queuedPersist, /storage/);
  assert.equal(await host.store.readState(), null);
  await assert.rejects(host.insightsReset(), error => error?.code === 'insights_reset_failed');
  assert.equal(await host.store.readState(), null);
});

test('Two queued initial writes cannot recreate authority after the first established it', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-queued-first-authority-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  const host = new OnboardHost({
    root, store, client: {}, autoRefresh: false,
    config: { repository: { owner: 'example', repo: 'initial', ref: 'auto' } }
  });
  let releaseGate;
  const gate = new Promise(resolve => { releaseGate = resolve; });
  let pausedSecond = false;
  let writeNumber = 0;
  const originalWriteState = store.writeState.bind(store);
  store.writeState = async (state, options) => {
    writeNumber += 1;
    if (writeNumber === 2) {
      pausedSecond = true;
      await gate;
    }
    return originalWriteState(state, options);
  };
  const first = host.persist();
  const second = host.persist();
  await first;
  for (let i = 0; i < 20 && !pausedSecond; i += 1) await delay(1);
  assert.equal(pausedSecond, true);
  await rm(store.statePath);
  releaseGate();
  await assert.rejects(second, /storage/);
  assert.equal(await store.readState(), null);
});

test('Ordinary first persistence refuses a repository already used as a document source', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-first-role-conflict-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  // Exercise the durable write boundary itself, without init establishing a
  // default authority first.
  const host = new OnboardHost({ root, store: new OnboardStore(root), client: {}, autoRefresh: false });
  host.settings = { ...host.settings, repository: { ...host.settings.repository, owner: 'example', repo: 'already-docs' } };
  await host.store.writeDocuments(
    { version: 1, sources: [{ repository: 'example/already-docs' }] },
    host.store.documentStamp()
  );
  await assert.rejects(host.persist(), /storage/);
  assert.equal(await host.store.readState(), null);
});

test('init refuses first authority when the configured repository is already a document source', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-init-role-conflict-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  await store.writeDocuments(
    { version: 1, sources: [{ repository: 'example/already-docs' }] },
    store.documentStamp()
  );
  const host = new OnboardHost({
    root, store, client: {}, autoRefresh: false,
    config: { repository: { owner: 'example', repo: 'already-docs', ref: 'auto' } }
  });
  await host.init();
  assert.equal(host.roleStale?.code, 'stale_role');
  assert.equal(host.authorityEstablished, false);
  assert.equal(await store.readState(), null);
  assert.equal(host.renderPromptForContext({}), '');
  await assert.rejects(host.withRoleAuthority(async () => 'must not run'), error => error?.code === 'stale_role');
});

test('init refuses an already-persisted role that overlaps a document source', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-existing-role-conflict-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const repository = { owner: 'example', repo: 'shared-existing', ref: 'auto' };
  const first = new OnboardHost({
    root, store: new OnboardStore(root), client: {}, autoRefresh: false,
    config: { repository }
  });
  await first.init();
  await first.store.writeDocuments(
    { version: 1, sources: [{ repository: 'example/shared-existing' }] },
    first.store.documentStamp()
  );
  const reopened = new OnboardHost({
    root, store: new OnboardStore(root), client: {}, autoRefresh: false,
    config: { repository }
  });
  await reopened.init();
  assert.equal(reopened.roleStale?.code, 'stale_role');
  assert.equal(reopened.cache, null);
  assert.equal(reopened.renderPromptForContext({}), '');
  assert.ok(await reopened.store.readState(), 'the existing state evidence is retained');
});

test('init does not overwrite authority established concurrently by another host', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-concurrent-init-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const repository = { owner: 'example', repo: 'concurrent-init', ref: 'auto' };
  const first = new OnboardHost({
    root, store: new OnboardStore(root), client: {}, autoRefresh: false,
    config: { repository }
  });
  const secondStore = new OnboardStore(root);
  const entered = {};
  entered.promise = new Promise(resolve => { entered.resolve = resolve; });
  let releaseHistory;
  const historyGate = new Promise(resolve => { releaseHistory = resolve; });
  secondStore.readHistory = async () => {
    entered.resolve();
    await historyGate;
    return [];
  };
  const second = new OnboardHost({ root, store: secondStore, client: {}, autoRefresh: false, config: { repository } });
  const initializing = second.init();
  await entered.promise;
  await first.init();
  await first.saveSettings({ paused: true });
  releaseHistory();
  await initializing;
  assert.equal(second.roleStale?.code, 'stale_role');
  assert.equal((await second.store.readState()).settings.paused, true);
  await assert.rejects(second.saveSettings({ refreshIntervalSeconds: 600 }), /changed in another Onboard host/);
  assert.equal((await second.store.readState()).settings.paused, true);
});

test('An ordinary settings save cannot recreate authority deleted before its durable write', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-settings-delete-race-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const host = await makeHost(root, {});
  await host.saveSettings({ repository: { owner: 'example', repo: 'settings-race', ref: 'auto' } });
  const originalWriteState = host.store.writeState.bind(host.store);
  let deleted = false;
  host.store.writeState = async (state, options) => {
    if (!deleted) {
      deleted = true;
      await rm(host.store.statePath);
    }
    return originalWriteState(state, options);
  };
  await assert.rejects(host.saveSettings({ paused: true }), /storage/);
  assert.equal(deleted, true);
  assert.equal(await host.store.readState(), null);
});

test('A settings save rejects authority deletion hidden in its final state read', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-settings-read-delete-race-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const host = await makeHost(root, {});
  await host.saveSettings({ repository: { owner: 'example', repo: 'settings-read-race', ref: 'auto' } });
  const originalReadState = host.store.readState.bind(host.store);
  let reads = 0;
  host.store.readState = async () => {
    const value = await originalReadState();
    reads += 1;
    // The initial check and the locked write each see the valid file; delete
    // only after the second read has already obtained its parsed value.
    if (reads === 2) await rm(host.store.statePath);
    return value;
  };
  await assert.rejects(host.saveSettings({ paused: true }), /storage/);
  assert.equal(await host.store.readState(), null);
});

test('Separately loaded store instances in one process still probe and exclude each other', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-same-pid-lock-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const firstModule = await import('../src/host/store.js?instance=first');
  const secondModule = await import('../src/host/store.js?instance=second');
  const first = new firstModule.OnboardStore(root);
  const second = new secondModule.OnboardStore(root);
  let release;
  let entered;
  const enteredPromise = new Promise(resolve => { entered = resolve; });
  const gate = new Promise(resolve => { release = resolve; });
  const holding = first.withRoleLock(async () => { entered(); await gate; });
  await enteredPromise;
  let secondEntered = false;
  const waiting = second.withRoleLock(async () => { secondEntered = true; });
  await delay(80);
  assert.equal(secondEntered, false, 'the second module instance must not bypass the live same-PID owner');
  release();
  await holding;
  await waiting;
  assert.equal(secondEntered, true);
});
