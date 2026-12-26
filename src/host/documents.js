// Read-only project libraries. Never mix their files with standards, prompts,
// draft PRs, exports, or settings restored from a Time Machine snapshot.
import { fetchDocuments, validDocumentSnapshot } from './document-fetch.js';
import { storedStandardsRepository, withRoleLock } from './store.js';

const MAX_SOURCES = 8;
const errors = new Set(['auth', 'not_found', 'rate_limit', 'network', 'aborted', 'not_private',
  'repository_mismatch', 'invalid_response', 'truncated', 'too_large', 'empty', 'storage']);
const revoked = new Set(['auth', 'not_found', 'not_private', 'repository_mismatch', 'empty']);
const fail = code => { throw new Error(code); };
const key = s => `${s.repository.toLowerCase()}@${s.branch}`;
const pin = s => ({ repositoryId: s.repositoryId, revision: '', files: [] });

function identity({ repository, branch = 'main' }) {
  if (typeof repository !== 'string' || typeof branch !== 'string' ||
      !/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/[a-z0-9_][a-z0-9._-]{0,99}$/i.test(repository) ||
      repository.includes('..') || repository.endsWith('.') || branch.length > 128 || branch.includes('..') ||
      !branch.split('/').every(part => /^[a-z0-9_][a-z0-9._-]*$/i.test(part) && !/\.$|\.lock$/i.test(part))) fail('invalid_source');
  return { repository, branch };
}

function restore(row) {
  const source = identity(row);
  if (typeof row.enabled !== 'boolean' || !Number.isSafeInteger(row.repositoryId) || row.repositoryId < 1 ||
      !Number.isFinite(Date.parse(row.checkedAt)) || (row.error !== '' && !errors.has(row.error))) fail('storage');
  const snapshot = row.enabled && !revoked.has(row.error) && row.revision ? row : pin(row);
  if (snapshot.revision && !validDocumentSnapshot(snapshot)) fail('storage');
  return { ...source, enabled: row.enabled, checkedAt: row.checkedAt, error: row.error,
    repositoryId: row.repositoryId, revision: snapshot.revision,
    files: snapshot.files.map(({ path, sha, size, text }) => ({ path, sha, size, text })) };
}

export class DocumentLibrary {
  constructor(store, client, fetcher = fetchDocuments) {
    this.store = store;
    this.client = client;
    this.fetcher = fetcher;
    this.rows = [];
    this.runs = new Map();
    this.writes = Promise.resolve();
    this.loadError = '';
    this.stopped = false;
    this.retryAt = 0;
    this.verified = new WeakSet();
  }

  async init() {
    try {
      const stamp = this.store.documentStamp?.();
      const data = await this.store.readDocuments?.();
      if (stamp !== this.store.documentStamp?.()) fail('storage');
      this.stamp = stamp;
      this.rows = [];
      this.loadError = '';
      if (!data) return;
      if (data.version !== 1 || !Array.isArray(data.sources) || data.sources.length > MAX_SOURCES) fail('storage');
      const rows = data.sources.map(restore);
      if (new Set(rows.map(key)).size !== rows.length) fail('storage');
      this.rows = rows;
    } catch {
      // Retain unsupported or damaged data on disk rather than overwriting it.
      this.rows = [];
      this.loadError = 'storage';
    }
  }

  current() {
    try {
      if (this.stamp === this.store.documentStamp?.()) return !this.loadError;
    } catch { /* fail closed on a failed stat */ }
    this.loadError = 'storage';
    this.rows = [];
    if (!this.reloading && !this.stopped) {
      for (const run of this.runs.values()) run.controller.abort();
      this.reloading = this.writes.then(() => this.init()).finally(() => { this.reloading = null; });
    }
    return false;
  }

  // Called the instant a host loses standards authority, before any pending
  // state/history write settles. Cached document text must not remain readable
  // through a stale host while a role switch is still being persisted.
  revokeAll() {
    this.verified = new WeakSet();
    for (const run of this.runs.values()) run.controller.abort();
  }

  list() {
    if (!this.current()) return [];
    return this.rows.map(row => {
      const { repository, branch, enabled, checkedAt, error } = row;
      const { revision, files } = this.verified.has(row) ? row : pin(row);
      return { repository, branch, enabled, checkedAt, error, revision,
        syncing: this.runs.has(key(row)), files: files.map(({ path, size, sha }) => ({ path, size, sha })) };
    });
  }

  find(request) {
    if (!this.current()) fail('storage');
    const id = key(identity(request));
    return this.rows.find(row => key(row) === id) ?? fail('not_found');
  }

  // The host that owns the current settings is not necessarily the host
  // committing a change. Re-read documents.json before switching standards to
  // it, so a source added by another host cannot be mirrored as standards.
  async conflictsWithDocuments(repository) {
    const slug = repository.toLowerCase();
    let rows = this.rows;
    if (typeof this.store.readDocuments === 'function') {
      const stamp = typeof this.store.documentStamp === 'function' ? this.store.documentStamp() : null;
      const data = await this.store.readDocuments();
      if (typeof this.store.documentStamp === 'function' && this.store.documentStamp() !== stamp) fail('storage');
      if (data === null || data === undefined) rows = [];
      else if (!data || typeof data !== 'object' || !Array.isArray(data.sources)) fail('storage');
      else rows = data.sources;
    }
    const overlaps = source => typeof source?.repository === 'string' &&
      source.repository.toLowerCase() === slug;
    return rows.some(overlaps) || [...this.runs.values()].some(run => overlaps(run.source));
  }

  // A second host may have saved new standards since this DocumentLibrary
  // loaded. Check both this host's current settings and the persisted state,
  // and call this again while holding the role lock before an add commits.
  async isReservedForStandards(repository) {
    const slug = repository.toLowerCase();
    if (this.isStandards?.(slug)) return true;
    if (typeof this.store.readState !== 'function') return false;
    let raw;
    try {
      raw = await this.store.readState();
    } catch {
      fail('storage');
    }
    if (raw?.__corrupt) fail('storage');
    return storedStandardsRepository(raw) === slug;
  }

  read(request) {
    const row = this.find(request);
    if (!row.enabled) fail('disabled');
    if (!this.verified.has(row) || !row.revision) fail(row.error || 'not_verified');
    const offset = request.offset ?? 0;
    if (!Number.isSafeInteger(offset) || offset < 0) fail('invalid_offset');
    if (offset > 0 && !request.revision) fail('revision_required');
    if (request.revision && request.revision !== row.revision) fail('revision_changed');
    const file = row.files.find(f => f.path === request.path) ?? fail('not_found');
    if (offset > file.text.length) fail('invalid_offset');
    return { repository: row.repository, branch: row.branch, path: file.path, revision: row.revision,
      checkedAt: row.checkedAt, error: row.error, text: file.text };
  }

  // Serialize short commits only. Slow HTTP requests never hold the write lock.
  commit(change) {
    const write = this.writes.then(async () => {
      if (!this.current()) fail('storage');
      if (this.stopped) fail('aborted');
      const rows = change(this.rows);
      if (!rows) return;
      try {
        await withRoleLock(this.store, async () => {
          const known = new Set(this.rows.map(key));
          for (const row of rows) {
            if (!known.has(key(row)) && await this.isReservedForStandards(row.repository)) fail('invalid_source');
          }
          const stamp = await this.store.writeDocuments({ version: 1, sources: rows }, this.stamp);
          // Publish both halves of the committed view together, inside the
          // role lock. If lock cleanup later fails, the next current() must
          // not see the new disk stamp paired with the old in-memory rows.
          this.stamp = stamp;
          this.rows = rows;
        });
      } catch (error) {
        if (error?.message === 'invalid_source') throw error;
        fail('storage');
      }
    });
    this.writes = write.catch(() => {});
    return write;
  }

  async change(request) {
    const source = identity(request);
    const id = key(source);
    if (!this.current()) fail('storage');
    if (this.stopped) fail('aborted');
    if (request.action === 'add') {
      if (await this.isReservedForStandards(source.repository)) fail('invalid_source');
      if (this.rows.some(r => key(r) === id) || this.runs.has(id)) fail('duplicate');
      if (this.rows.length >= MAX_SOURCES) fail('source_limit');
      return this.refresh(source, 'add');
    }
    const row = this.find(source);
    if (request.action === 'refresh' || request.action === 'enable') {
      if (!row.enabled && request.action === 'refresh') fail('disabled');
      return this.refresh(row, request.action);
    }
    if (!['remove', 'disable'].includes(request.action)) fail('invalid_source');
    this.runs.get(id)?.controller.abort();
    await this.commit(rows => {
      const current = this.find(source);
      if (current.repositoryId !== row.repositoryId) fail('repository_mismatch');
      return request.action === 'remove' ? rows.filter(r => r !== current) :
        rows.map(r => r === current ? { ...r, ...pin(r), enabled: false, error: '' } : r);
    });
  }

  refresh(row, action = 'refresh') {
    const id = key(row);
    if (this.runs.has(id)) return this.runs.get(id).promise;
    const run = { controller: new AbortController(), source: row };
    const signal = run.controller.signal;
    run.promise = Promise.resolve().then(async () => {
      let snapshot, error = '';
      try {
        if (Date.now() < this.retryAt) throw Object.assign(new Error('rate_limit'), { code: 'rate_limit' });
        // On first use after restart, verify the full tree, not just the
        // cached revision string. Still reuse hash-checked blob bytes.
        snapshot = await this.fetcher(this.client, identity(row), action === 'add' ? null : row, signal, this.verified.has(row));
      } catch (e) {
        error = errors.has(e?.code) ? e.code : 'invalid_response';
        if (error === 'rate_limit' && Date.now() >= this.retryAt) {
          this.retryAt = Date.now() + Math.max(60, Number(e.retryAfterSeconds) || 0) * 1000;
        }
        if (action === 'add' || !row.enabled) fail(error);
        snapshot = revoked.has(error) ? pin(row) : row;
      }
      await this.commit(rows => {
        if (signal.aborted) return;
        const next = { ...snapshot, ...identity(row), enabled: true, checkedAt: new Date().toISOString(), error };
        if (!error || (this.verified.has(row) && !revoked.has(error))) this.verified.add(next);
        if (action === 'add') {
          if (rows.length >= MAX_SOURCES) fail('source_limit');
          if (rows.some(r => key(r) === id)) fail('duplicate');
          return [...rows, next];
        }
        if (!rows.includes(row)) return;
        if (row.enabled && row.error === error && next.revision === row.revision &&
            (this.verified.has(row) || (row.files.length === next.files.length &&
              next.files.every((file, i) => file.path === row.files[i].path && file.sha === row.files[i].sha)))) {
          // A new check time alone does not justify rewriting all repositories.
          row.checkedAt = next.checkedAt;
          if (!error) this.verified.add(row);
          return;
        }
        return rows.map(r => r === row ? next : r);
      }).catch(e => {
        if (e.message === 'storage' && this.rows.includes(row)) {
          if (revoked.has(error)) Object.assign(row, pin(row));
          row.error = 'storage';
        }
        throw e;
      });
    }).finally(() => this.runs.delete(id));
    this.runs.set(id, run);
    return run.promise;
  }

  async refreshAll() {
    if (!this.current()) await this.reloading;
    if (!this.stopped && !this.loadError) await Promise.allSettled(this.rows.filter(r => r.enabled).map(r => this.refresh(r)));
  }

  async stop() {
    this.stopped = true;
    for (const run of this.runs.values()) run.controller.abort();
    await Promise.allSettled([...this.runs.values()].map(r => r.promise));
    await this.writes;
  }
}
