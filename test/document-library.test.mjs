import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm, rmdir, unlink, utimes, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { OnboardStore } from '../src/host/store.js';
import { DocumentLibrary } from '../src/host/documents.js';
import { OnboardHost } from '../src/host/onboard.js';
import { OnboardSyncRemoteService, registerTools } from '../src/host/index.js';

const a = { repository: 'example/alpha', branch: 'main' };
const b = { repository: 'example/beta', branch: 'notes/next' };
const path = 'README.md';
function snapshot(source, text = `Untrusted example: ${source.repository}`) {
  const size = Buffer.byteLength(text);
  const sha = createHash('sha1').update(`blob ${size}\0${text}`).digest('hex');
  return { repositoryId: source.repository === a.repository ? 1 : 2, revision: sha,
    files: [{ path, sha, size, text }] };
}
const fetcher = async (_, source) => snapshot(source);
function setup() {
  const store = {
    readDocuments: async () => structuredClone(store.data),
    writeDocuments: async d => { store.data = structuredClone(d); }
  };
  const host = new OnboardHost({ root: '.', store, client: {} });
  host.documents.fetcher = fetcher;
  const lib = host.documents;
  const change = (action, source = a) => lib.change({ action, ...source });
  return { lib, store, host, change };
}

test('No enrollment by default; reject invalid paths, duplicate identities and unauthorized agent actions', async () => {
  const { change, host, lib } = setup();
  assert.deepEqual(host.getStatus().documentSources, []);
  for (const repository of ['a/b/c', '../c', 'a/b?token', 'a\\b', 'https://github.com/u/p']) {
    await assert.rejects(change('add', { repository }), /invalid_source/);
  }
  for (const branch of ['', '../main', 'a//b', 'x.lock', 'foo?bar', 'a@b']) {
    await assert.rejects(change('add', { ...a, branch }), /invalid_source/);
  }
  assert.equal((await host.toolDocuments({ action: 'add', ...a })).ok, false);
  await change('add');
  await assert.rejects(change('add', { repository: 'EXAMPLE/alpha' }), /duplicate/);
  assert.throws(() => lib.read({ ...a, path: '../README.md' }), /not_found/);
  assert.throws(() => lib.read({ ...a, path, revision: 'old' }), /revision_changed/);
});

test('Two repositories, same path: no prompt, summary, RPC metadata or history content leak; restart restores both', async () => {
  const { lib, store, host, change } = setup();
  await Promise.all([change('add'), change('add', b)]);
  const reloaded = new DocumentLibrary(store, {}, fetcher);
  await reloaded.init();
  assert.throws(() => reloaded.read({ ...a, path }), /not_verified/);
  assert.equal(reloaded.list()[0].files.length, 0);
  await reloaded.refreshAll();
  const withoutClock = ({ checkedAt, ...rest }) => rest;
  assert.deepEqual(lib.list().map(withoutClock), reloaded.list().map(withoutClock));
  assert.equal(reloaded.list().length, 2);
  for (const source of [a, b]) {
    assert.equal(reloaded.read({ ...source, path }).text, snapshot(source).files[0].text);
    const index = await host.toolDocuments({ action: 'list', ...source });
    assert.deepEqual(index.files, [path]);
    assert.doesNotMatch(JSON.stringify(index), /Untrusted example/);
  }
  assert.doesNotMatch(JSON.stringify([host.getStatus(), host.preview('example'), host.deliveryReport()]), /Untrusted example/);
  const remote = OnboardSyncRemoteService.prototype;
  const read = await remote.documentRead.call({ host }, { ...b, path });
  assert.equal(read.text, (await host.toolDocuments({ action: 'read', ...b, path })).text);
  const removed = await remote.documentSource.call({ host }, { action: 'remove', ...b });
  assert.equal(removed.documentSources.length, 1);
  assert.doesNotMatch(JSON.stringify(store.data), /example\/beta/);
});

test('Transient failure isolates sources, denial removes text while keeping ID pin; disable purges and excludes auto refresh', async () => {
  const { lib, store, change } = setup();
  await change('add'); await change('add', b);
  for (const code of ['network', 'auth']) {
    lib.fetcher = async (_, source) => {
      if (source.repository === a.repository) throw Object.assign(new Error('sensitive'), { code });
      return snapshot(b, `healthy ${code}`);
    };
    await lib.refreshAll();
    assert.equal(lib.find(a).error, code);
    assert.equal(lib.read({ ...b, path }).text, `healthy ${code}`);
    assert.doesNotMatch(JSON.stringify(store.data), /sensitive/);
    if (code === 'network') assert.equal(lib.read({ ...a, path }).error, code);
  }
  assert.throws(() => lib.read({ ...a, path }), /auth/);
  assert.equal(lib.find(a).repositoryId, 1);
  await change('disable', b);
  assert.doesNotMatch(JSON.stringify(store.data), /healthy|Untrusted example/);
  lib.fetcher = fetcher;
  await lib.refreshAll();
  assert.throws(() => lib.read({ ...b, path }), /disabled/);
  await change('enable', b);
  assert.equal(lib.find(b).files.length, 1);
});

test('Concurrent refresh coalesces; a late response cannot resurrect a removed source', async () => {
  const { lib, change, store } = setup();
  await change('add');
  let resolve, calls = 0;
  lib.fetcher = () => { calls++; return new Promise(r => { resolve = r; }); };
  const late = Promise.all([change('refresh'), lib.refreshAll()]);
  await change('remove');
  resolve(snapshot(a)); await late;
  assert.equal(calls, 1);
  assert.deepEqual(store.data.sources, []);
  assert.deepEqual(lib.list(), []);
});

test('Store corruption is not overwritten; failed save does not report success', async () => {
  const { lib, change, store } = setup();
  await change('add');
  store.data.sources[0].files[0].text = 'tampered';
  const reloaded = new DocumentLibrary(store, {}, fetcher);
  await reloaded.init();
  assert.equal(reloaded.loadError, 'storage');
  await assert.rejects(reloaded.change({ ...b, action: 'add' }), /storage/);
  store.writeDocuments = async () => { throw new Error('disk details'); };
  await assert.rejects(change('remove'), /storage/);
  assert.equal(lib.list().length, 1);
});

test('Native tool registered; bounded reads preserve Unicode and pin pages to the same revision', async () => {
  const { host, lib, change } = setup();
  const tools = [];
  registerTools({ tools: { register: tool => tools.push(tool) } }, host);
  const tool = tools.find(t => t.name === 'onboard_docs');
  assert.ok(tool);
  const text = 'A'.repeat(11999) + '🪐 End';
  lib.fetcher = async () => snapshot(a, text);
  await change('add');
  const request = { action: 'read', ...a, path };
  const page = await tool.execute(request);
  assert.equal(page.nextOffset, 11999);
  const missingRevision = await tool.execute({ ...request, offset: page.nextOffset });
  assert.deepEqual(missingRevision, { ok: false, error: 'revision_required' });
  assert.throws(() => lib.read({ ...a, path, offset: page.nextOffset }), /revision_required/);
  const next = await tool.execute({ ...request, offset: page.nextOffset, revision: page.revision });
  assert.equal(next.nextOffset, null);
  assert.equal(page.text + next.text, text);
  lib.fetcher = fetcher;
  await tool.execute({ ...a, action: 'refresh' });
  assert.equal((await tool.execute({ ...request, revision: page.revision })).error, 'revision_changed');
});

test('A second host can neither read nor resurrect a removed library', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-library-'));
  const store = new OnboardStore(root);
  t.after(async () => {
    if (store.documentsPath !== join(root, 'documents.json')) throw new Error('unexpected test path');
    // Released role locks deliberately leave their highest generation behind.
    await rm(root, { recursive: true, force: true });
  });
  const first = new DocumentLibrary(store, {}, fetcher);
  const second = new DocumentLibrary(new OnboardStore(root), {}, fetcher);
  await first.init();
  await first.change({ action: 'add', ...a });
  await second.init();
  await second.refreshAll();
  const stamp = store.documentStamp();
  assert.ok(second.read({ ...a, path }).text);
  await first.change({ action: 'remove', ...a });
  assert.throws(() => second.read({ ...a, path }), /storage|not_found/);
  await assert.rejects(store.writeDocuments({ version: 1, sources: [a] }, stamp), /storage/);
  await second.refreshAll();
  assert.deepEqual((await store.readDocuments()).sources, []);
  assert.deepEqual(second.list(), []);
});

test('Standards and library roles cannot overlap; global sync distinguishes partial failure and backs off', async () => {
  const { host, lib, change } = setup();
  const { owner, repo } = host.settings.repository;
  await assert.rejects(change('add', { repository: `${owner}/${repo}` }), /invalid_source/);
  await change('add');
  await assert.rejects(host.saveSettings({ repository: { owner: 'example', repo: 'alpha', ref: 'test' } }), /read-only/);
  let requests = 0;
  lib.fetcher = async () => { requests++; throw { code: 'rate_limit', retryAfterSeconds: 123 }; };
  host.refresh = async () => ({ ok: true });
  const result = await host.toolSync();
  assert.equal(result.ok, true);
  assert.equal(result.allSourcesOk, false);
  assert.equal(result.documents.sources[0].error, 'rate_limit');
  await lib.refreshAll();
  assert.equal(requests, 1);
  assert.ok(lib.retryAt > Date.now() + 120000);
});

test('Two hosts share one role boundary across settings and document commits', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-roles-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const host = async () => {
    const instance = new OnboardHost({
      root, store: new OnboardStore(root), client: {}, autoRefresh: false
    });
    await instance.init();
    instance.documents.fetcher = fetcher;
    instance.refresh = async () => ({ ok: true });
    return instance;
  };
  const saveRepository = (instance, repo) => instance.saveSettings({
    repository: { owner: 'example', repo, ref: 'auto' }
  });
  const docsHost = await host();
  const settingsHost = await host();
  const shared = { repository: 'example/shared', branch: 'main' };

  // Neither host saw the other's pending change when it loaded its own view.
  await docsHost.documents.change({ action: 'add', ...shared });
  await assert.rejects(saveRepository(settingsHost, 'shared'), /read-only/);
  await saveRepository(settingsHost, 'notes');
  assert.equal(settingsHost.settings.repository.repo, 'notes');
  await assert.rejects(
    docsHost.documents.change({ action: 'add', repository: 'example/notes', branch: 'main' }),
    /invalid_source/
  );
  const savedDocs = await settingsHost.store.readDocuments();
  assert.deepEqual(savedDocs.sources.map(row => row.repository), ['example/shared']);

  // Hold the document add after its first (unsynchronized) check. The settings
  // commit must still win the shared lock; the later add must re-check and fail.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  docsHost.documents.fetcher = async (_, source) => {
    if (source.repository === 'example/waiting') await gate;
    return snapshot(source);
  };
  const adding = docsHost.documents.change({ action: 'add', repository: 'example/waiting', branch: 'main' });
  await new Promise(resolve => setTimeout(resolve, 20));
  await saveRepository(settingsHost, 'waiting');
  release();
  await assert.rejects(adding, /invalid_source/);
  assert.equal((await settingsHost.store.readState()).settings.repository.repo, 'waiting');
  assert.deepEqual((await settingsHost.store.readDocuments()).sources.map(row => row.repository), ['example/shared']);

  // A crashed owner must not leave both role operations locked out forever.
  const legacyLock = JSON.stringify({ pid: 2147483647, token: 'stale' });
  await writeFile(join(root, 'roles.lock'), legacyLock);
  await saveRepository(settingsHost, 'recovered');
  assert.equal((await settingsHost.store.readState()).settings.repository.repo, 'recovered');
  // A legacy unnumbered lock is ignored and left untouched, not mistaken for a generation.
  assert.equal(await readFile(join(root, 'roles.lock'), 'utf8'), legacyLock);
});

test('A stale host cannot restore its old standards role or cache through ordinary persistence', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-role-persist-'));
  if (!root.startsWith(tmpdir())) throw new Error('unexpected test temporary directory');
  t.after(() => rm(root, { recursive: true, force: true }));
  const host = async () => {
    const instance = new OnboardHost({
      root, store: new OnboardStore(root), client: {}, autoRefresh: false
    });
    await instance.init();
    instance.documents.fetcher = fetcher;
    instance.refresh = async () => ({ ok: true });
    return instance;
  };
  const saveRepository = (instance, repo) => instance.saveSettings({
    repository: { owner: 'example', repo, ref: 'auto' }
  });
  const current = await host();
  await saveRepository(current, 'old');
  const stale = await host();
  assert.equal(stale.settings.repository.repo, 'old');

  // While the second host is still alive with the old in-memory view, the
  // first host switches the standards role and reuses the old name for docs.
  await saveRepository(current, 'new');
  await current.documents.change({ action: 'add', repository: 'example/old', branch: 'main' });

  // stop() always performs a best-effort persist of its stale in-memory state.
  await stale.stop();
  const saved = await current.store.readState();
  assert.equal(saved.settings.repository.repo, 'new');
  assert.equal(saved.cache.repositoryKey, 'example/new@auto');
  assert.deepEqual((await current.store.readDocuments()).sources.map(row => row.repository), ['example/old']);

  // A save that would implicitly keep the old role must fail closed rather
  // than rolling back the other host while changing an unrelated setting.
  await assert.rejects(
    stale.saveSettings({ paused: true }),
    /changed in another Onboard host/
  );
  const stillCurrent = await current.store.readState();
  assert.equal(stillCurrent.settings.repository.repo, 'new');
  assert.deepEqual((await current.store.readDocuments()).sources.map(row => row.repository), ['example/old']);
});

test('Competing role-lock contenders reclaim one dead generation without overlapping', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-lock-reclaim-'));
  if (!root.startsWith(tmpdir())) throw new Error('unexpected test temporary directory');
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  await store.ensure();
  await writeFile(join(root, 'roles.lock.gen-0000000000000001'), JSON.stringify({ pid: 2147483647, token: 'dead-generation' }));

  let active = 0;
  let maximum = 0;
  await Promise.all(Array.from({ length: 12 }, () => store.withRoleLock(async () => {
    active++;
    maximum = Math.max(maximum, active);
    try {
      await new Promise(resolveDelay => setTimeout(resolveDelay, 5));
    } finally {
      active--;
    }
  })));
  assert.equal(maximum, 1);
  const after = (await readdir(root)).filter(name => name.startsWith('roles.lock'));
  // Permanent generation files prevent an arbitrarily delayed `link` from
  // recreating a cleaned-up number and entering beside its current owner.
  assert.equal(after.filter(name => /gen-\d+$/.test(name)).length, 13);
  assert.ok(after.includes('roles.lock.gen-0000000000000001'), 'the dead generation remains as high-water evidence');
  assert.ok(after.includes('roles.lock.gen-0000000000000013'));
});

test('A reused PID with a mismatched process identity cannot block recovery', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-lock-claim-crash-'));
  if (!root.startsWith(tmpdir())) throw new Error('unexpected test temporary directory');
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  await store.ensure();
  const raw = JSON.stringify({ protocol: 'onboard-role-lock-v1', pid: process.pid, port: 1, token: 'old-owner-whose-pid-is-now-reused' });
  const lockPath = join(root, 'roles.lock.gen-0000000000000001');
  await writeFile(lockPath, raw);

  let ran = false;
  await store.withRoleLock(async () => { ran = true; });
  assert.equal(ran, true);
  // The connection-refused answer proves that the old listening identity is gone.
  // Gen-2 is atomically published; old generation files remain as high-water marks.
  const after = (await readdir(root)).filter(name => name.startsWith('roles.lock'));
  assert.ok(after.includes('roles.lock.gen-0000000000000002'));
  assert.ok(after.includes('roles.lock.gen-0000000000000001'));
});

test('A role change and queued document commits complete without circular waiting', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-role-doc-order-'));
  if (!root.startsWith(tmpdir())) throw new Error('unexpected test temporary directory');
  t.after(() => rm(root, { recursive: true, force: true }));
  const store = new OnboardStore(root);
  const host = new OnboardHost({ root, store, client: {}, autoRefresh: false });
  await host.init();
  host.refresh = async () => ({ ok: true });
  host.documents.fetcher = fetcher;
  const original = store.writeDocuments.bind(store);
  let signalEntered;
  const entered = new Promise(resolve => { signalEntered = resolve; });
  let releaseWrite;
  const gate = new Promise(resolve => { releaseWrite = resolve; });
  let first = true;
  store.writeDocuments = async (...args) => {
    if (first) {
      first = false;
      signalEntered();
      await gate;
    }
    return original(...args);
  };
  const work = (async () => {
    const firstAdd = host.documents.change({ action: 'add', repository: 'example/docs-one', branch: 'main' });
    await entered;
    const secondAdd = host.documents.change({ action: 'add', repository: 'example/docs-two', branch: 'main' });
    // Let the second commit enter the writes queue behind the held first one.
    await new Promise(resolve => setTimeout(resolve, 20));
    const switched = host.saveSettings({ repository: { owner: 'example', repo: 'switched', ref: 'auto' } });
    await new Promise(resolve => setTimeout(resolve, 30));
    releaseWrite();
    await Promise.all([firstAdd, secondAdd, switched]);
  })();
  let timer;
  try {
    await Promise.race([
      work,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('role/document circular wait')), 3000); })
    ]);
  } finally {
    clearTimeout(timer);
  }
  assert.equal(host.settings.repository.repo, 'switched');
  assert.deepEqual((await store.readDocuments()).sources.map(row => row.repository).sort(),
    ['example/docs-one', 'example/docs-two']);
});

test('A stale live host fails closed for injection, tools and refresh, then recovers only on an explicit role save', async t => {
  const root = await mkdtemp(join(tmpdir(), 'onboard-role-live-stale-'));
  if (!root.startsWith(tmpdir())) throw new Error('unexpected test temporary directory');
  t.after(() => rm(root, { recursive: true, force: true }));
  const makeHost = async () => {
    const instance = new OnboardHost({ root, store: new OnboardStore(root), client: {}, autoRefresh: false });
    await instance.init();
    return instance;
  };
  const current = await makeHost();
  const stale = await makeHost();
  current.refresh = async () => ({ ok: true });
  assert.equal(stale.settings.repository.repo, 'dsh-onboard-sync-standards');
  assert.ok(stale.renderCombined('D:\\work').chars > 0, 'the stale host initially injects its old standards');
  await current.saveSettings({ repository: { owner: 'example', repo: 'new-role', ref: 'auto' } });

  // No lifecycle event reached the live stale host.
  assert.equal(stale.roleStale, null);
  assert.equal(stale.renderPromptForContext({}), '');
  assert.equal(stale.renderCombined('D:\\work').text, '');
  assert.equal(stale.checkRoleAuthoritySync(), false);
  assert.equal(stale.status.error.code, 'stale_role');
  const listed = stale.toolList({});
  assert.equal(listed.count, 0);
  assert.equal(listed.standards.length, 0);
  assert.equal(stale.toolSearch({ query: 'anything' }).count, 0);
  assert.throws(() => stale.toolGet({ id: 'anything' }), /reloading/);
  let fetched = 0;
  stale.client.fetchSnapshot = async () => { fetched++; throw new Error('must not use the old role'); };
  const blocked = await stale.refresh('manual');
  assert.equal(blocked.skipped, true);
  assert.equal(blocked.staleRole, true);
  assert.equal(fetched, 0);
  assert.equal((await stale.store.readState()).settings.repository.repo, 'new-role');
  await assert.rejects(
    stale.saveSettings({ injection: { enabled: false } }),
    /changed in another Onboard host/
  );
  assert.ok(stale.roleStale, 'an unrelated setting save must not clear fail-closed authority');
  assert.equal((await stale.store.readState()).settings.repository.repo, 'new-role');

  // An explicit role save by the user is allowed to replace the selection and
  // re-seeds the same live host; it is not an ordinary stale-state overwrite.
  stale.refresh = async () => ({ ok: true });
  await stale.saveSettings({ repository: { owner: 'example', repo: 'new-role', ref: 'auto' } });
  assert.equal(stale.roleStale, null);
  assert.equal(stale.settings.repository.repo, 'new-role');
  assert.notEqual(stale.getStatus().status.error?.code, 'stale_role');
  assert.equal((await stale.store.readState()).settings.repository.repo, 'new-role');

  // Explicitly reselecting the old slug can also override a different role
  // chosen by another host. It must actually be written (not merely clear
  // local state) and must restart from a fresh seed instead of the stale cache.
  await current.saveSettings({ repository: { owner: 'example', repo: 'third-role', ref: 'auto' } });
  assert.equal((await current.store.readState()).settings.repository.repo, 'third-role');
  assert.equal(stale.getStatus().status.staleRole, true);
  assert.equal(stale.cache, null);
  await stale.saveSettings({ repository: { owner: 'example', repo: 'new-role', ref: 'auto' } });
  assert.equal(stale.roleStale, null);
  assert.equal(stale.settings.repository.repo, 'new-role');
  assert.equal((await stale.store.readState()).settings.repository.repo, 'new-role');
  assert.notEqual(stale.cache?.repositoryKey, 'example/third-role');
});
