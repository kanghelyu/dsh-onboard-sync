import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rmdir, unlink } from 'node:fs/promises';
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
    await unlink(store.documentsPath);
    await rmdir(root);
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
