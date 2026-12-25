import { createHash } from "node:crypto";

const MAX_FILES = 100;
const MAX_FILE_BYTES = 256 * 1024;
const MAX_TOTAL_BYTES = 2 * 1024 * 1024;
const CONCURRENCY = 4;
const REQUEST_CODES = new Set(["auth", "not_found", "rate_limit", "aborted", "invalid_response"]);

// Never propagate request URLs, response bodies, or token-provider exceptions.
function fail(code) {
  throw Object.assign(new Error(code), { code });
}

function isSha(value) {
  return typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
}

function isDocumentPath(path) {
  if (typeof path !== "string" || path.length > 512 || !path.isWellFormed() || !/\.(md|markdown)$/i.test(path)) return false;
  if (/[\\:\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(path)) return false;
  if (/(^|[/.])logs?\.(md|markdown)$/i.test(path)) return false;
  return path.split("/").every(part => part && part === part.trim() && !part.startsWith(".") &&
    !/^(assets?|images?|media|node_modules|vendor|deps|dependencies|third[_-]party|logs?)$/i.test(part));
}

// Apply the same budget to disk snapshots and fresh trees, counting each path
// even if its content is shared. Check the entire tree before fetching blobs.
function checkEntries(files) {
  if (!files.length) fail("empty");
  if (files.length > MAX_FILES) fail("too_large");
  let total = 0;
  const paths = new Set();
  for (const { path, sha, size } of files) {
    if (!isDocumentPath(path) || paths.has(path) || !isSha(sha) || !Number.isSafeInteger(size) || size < 0) {
      fail("invalid_response");
    }
    paths.add(path);
    total += size;
    if (size > MAX_FILE_BYTES || total > MAX_TOTAL_BYTES) fail("too_large");
  }
}

function checkBytes({ sha, size }, bytes) {
  if (bytes.length !== size || bytes.includes(0) ||
      createHash("sha1").update(`blob ${size}\0`).update(bytes).digest("hex") !== sha) {
    fail("invalid_response");
  }
}

export function validDocumentSnapshot(snapshot) {
  try {
    const { repositoryId, revision, files } = snapshot;
    if (!Number.isSafeInteger(repositoryId) || repositoryId <= 0 || !isSha(revision) || !Array.isArray(files)) return false;
    checkEntries(files);
    for (const file of files) {
      if (typeof file.text !== "string" || file.text.length > file.size || !file.text.isWellFormed()) return false;
      checkBytes(file, Buffer.from(file.text));
    }
    return files.some(file => file.text.trim());
  } catch {
    return false;
  }
}

function decodeBlob(file, blob) {
  if (blob?.sha !== file.sha || blob.size !== file.size || blob.encoding !== "base64" ||
      typeof blob.content !== "string" || blob.content.length > 2 * MAX_FILE_BYTES) fail("invalid_response");
  const encoded = blob.content.replace(/[\r\n]/g, "");
  const bytes = Buffer.from(encoded, "base64");
  // Buffer's base64 decoder otherwise silently ignores invalid characters.
  if (bytes.toString("base64") !== encoded) fail("invalid_response");
  checkBytes(file, bytes);
  try {
    // Preserve a UTF-8 BOM so re-encoding the cache reproduces the Git blob.
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    fail("invalid_response");
  }
}

export async function fetchDocuments(client, { repository, branch }, previous, signal, verified = true) {
  const cancel = new AbortController();
  const active = signal ? AbortSignal.any([signal, cancel.signal]) : cancel.signal;
  if (active.aborted) fail("aborted");
  let token;
  try {
    token = await client.tokenProvider();
  } catch {
    fail(active.aborted ? "aborted" : "auth");
  }
  if (active.aborted) fail("aborted");
  if (!token) fail("auth");

  const base = `${client.apiBase}/repos/${repository.split("/").map(encodeURIComponent).join("/")}`;
  async function get(path) {
    if (active.aborted) fail("aborted");
    let result;
    try {
      result = await client.request(base + path, { token, signal: active });
    } catch (error) {
      if (active.aborted) fail("aborted");
      if (error?.code === 'rate_limit') {
        throw Object.assign(new Error('rate_limit'), { code: 'rate_limit', retryAfterSeconds: Number(error.retryAfterSeconds) || 0 });
      }
      fail(REQUEST_CODES.has(error?.code) ? error.code : "network");
    }
    if (active.aborted) fail("aborted");
    if (result?.response?.redirected) fail("repository_mismatch");
    if (!result?.payload) fail("invalid_response");
    return result.payload;
  }

  const repo = await get("");
  if (repo.private !== true || repo.visibility !== "private") fail("not_private");
  const repositoryId = repo.id;
  if (repo.full_name !== repository || !Number.isSafeInteger(repositoryId) || repositoryId <= 0 ||
      (previous?.repositoryId != null && previous.repositoryId !== repositoryId)) fail("repository_mismatch");

  // Only the exact head is mutable. Never retry a missing branch as a tag,
  // default branch, or another repository; address all subsequent objects by ID.
  const ref = await get(`/git/ref/heads/${branch.split("/").map(encodeURIComponent).join("/")}`);
  const revision = ref.object?.sha;
  if (ref.ref !== `refs/heads/${branch}` || ref.object?.type !== "commit" || !isSha(revision)) fail("invalid_response");
  if (verified && previous?.revision === revision && validDocumentSnapshot(previous)) {
    return { repositoryId, revision, files: previous.files };
  }
  const commit = await get(`/git/commits/${revision}`);
  if (commit.sha !== revision || !isSha(commit.tree?.sha)) fail("invalid_response");
  const tree = await get(`/git/trees/${commit.tree.sha}?recursive=1`);
  if (tree.truncated === true) fail("truncated");
  if (tree.truncated !== false || tree.sha !== commit.tree.sha || !Array.isArray(tree.tree)) fail("invalid_response");

  const files = [];
  for (const item of tree.tree) {
    if (typeof item?.path !== "string") fail("invalid_response");
    if (!isDocumentPath(item.path) || item.type === "tree" || item.type === "commit" || item.mode === "120000") continue;
    if (item.type !== "blob" || !["100644", "100755"].includes(item.mode)) fail("invalid_response");
    files.push({ path: item.path, sha: item.sha, size: item.size });
    if (files.length > MAX_FILES) fail("too_large");
  }
  checkEntries(files);
  files.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

  // Reuse verified content by SHA, including moves and duplicate blobs. The
  // caller's previous snapshot remains untouched even if a worker fails.
  const blobs = new Map();
  if (validDocumentSnapshot(previous)) {
    for (const file of previous.files) blobs.set(file.sha, { size: file.size, text: file.text });
  }
  const pending = [];
  for (const file of files) {
    if (!blobs.has(file.sha)) {
      blobs.set(file.sha, file);
      pending.push(file);
    }
    if (blobs.get(file.sha).size !== file.size) fail("invalid_response");
  }
  let next = 0;
  async function worker() {
    while (next < pending.length) {
      const file = pending[next++];
      file.text = decodeBlob(file, await get(`/git/blobs/${file.sha}`));
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));
  } catch (error) {
    cancel.abort();
    throw error;
  }
  if (active.aborted) fail("aborted");
  for (const file of files) file.text = blobs.get(file.sha).text;
  if (!files.some(file => file.text.trim())) fail("empty");
  return { repositoryId, revision, files };
}
