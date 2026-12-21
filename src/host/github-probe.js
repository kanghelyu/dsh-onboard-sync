// Read-only GitHub probe used by the Doctor. It fetches repository metadata,
// the default branch, the recursive tree and (when present) only the manifest
// blob — never the standards bodies.
import {
  MANIFEST_PATH,
  normalizeRepository,
  parseManifest,
  safeRepoPath
} from "./core.js";

function parseRateLimit(headers) {
  if (!headers || typeof headers.get !== "function") return null;
  const read = (name) => {
    const value = headers.get(name);
    if (value === null || value === undefined || value === "") return null;
    return value;
  };
  const number = (name) => {
    const raw = read(name);
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  };
  const limit = number("x-ratelimit-limit");
  const remaining = number("x-ratelimit-remaining");
  const reset = number("x-ratelimit-reset");
  const used = number("x-ratelimit-used");
  if ([limit, remaining, reset, used].every((value) => value === null)) return null;
  return {
    limit,
    remaining,
    used,
    resource: read("x-ratelimit-resource"),
    resetAt: reset !== null && reset > 0 ? new Date(reset * 1000).toISOString() : null
  };
}

function decodeBlob(payload) {
  if (!payload || typeof payload.content !== "string") return null;
  if (payload.encoding === "base64") return Buffer.from(payload.content.replace(/\s+/g, ""), "base64").toString("utf8");
  return payload.content;
}

/**
 * @param {import("../../src/host/github.js").GitHubClient} client
 * @param {{repository?: object, signal?: AbortSignal|null}} options
 */
export async function probeRepository(client, { repository, signal = null } = {}) {
  const repo = normalizeRepository(repository);
  const token = await client.tokenProvider();
  const base = `${client.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
  const checkedAt = new Date().toISOString();
  const metaResult = await client.request(base, { token, signal, action: "读取仓库信息" });
  const meta = metaResult.payload && typeof metaResult.payload === "object" ? metaResult.payload : {};
  const metaBranch = typeof meta.default_branch === "string" ? meta.default_branch.trim() : "";
  const defaultBranch = metaBranch && /^[A-Za-z0-9._/-]{1,200}$/.test(metaBranch) && !metaBranch.includes("..") && !metaBranch.startsWith("/") && !metaBranch.endsWith("/") ? metaBranch : null;
  let resolvedRef = repo.ref === "auto" ? defaultBranch || "HEAD" : repo.ref;
  const treeUrl = (ref) => `${base}/git/trees/${encodeURIComponent(ref)}?recursive=1`;
  let treeResult;
  try {
    treeResult = await client.request(treeUrl(resolvedRef), { token, signal, action: "读取仓库文件树" });
  } catch (error) {
    if (repo.ref === "main" && error?.code === "not_found" && defaultBranch && defaultBranch !== "main") {
      resolvedRef = defaultBranch;
      treeResult = await client.request(treeUrl(resolvedRef), { token, signal, action: "读取仓库文件树" });
    } else {
      throw error;
    }
  }
  const tree = treeResult.payload;
  if (!tree || typeof tree !== "object" || !Array.isArray(tree.tree)) {
    const error = new Error("GitHub 文件树响应格式异常。");
    error.code = "invalid_response";
    throw error;
  }
  const treeSha = String(tree.sha ?? "");
  if (!treeSha) {
    const error = new Error("GitHub 文件树缺少 sha。");
    error.code = "invalid_response";
    throw error;
  }
  const entries = new Map();
  for (const item of tree.tree) {
    if (!item || typeof item.path !== "string" || item.type !== "blob") continue;
    if (!safeRepoPath(item.path)) continue;
    entries.set(item.path, item);
  }

  let manifestPresent = false;
  let manifestValid = null;
  let manifestError = "";
  let manifest = null;
  if (entries.has(MANIFEST_PATH)) {
    manifestPresent = true;
    try {
      const blob = await client.request(`${base}/git/blobs/${encodeURIComponent(entries.get(MANIFEST_PATH).sha)}`, {
        token,
        signal,
        action: "读取仓库清单"
      });
      const raw = decodeBlob(blob.payload);
      if (raw === null) throw new Error("GitHub 没有返回清单内容。");
      manifest = parseManifest(raw);
      manifestValid = true;
    } catch (error) {
      if (error?.code === "aborted") throw error;
      manifestValid = false;
      manifestError = String(error?.message ?? error);
    }
  }

  let standardFiles;
  if (manifest && manifest.entries.length > 0) {
    standardFiles = manifest.entries.map((entry) => entry.file);
  } else {
    standardFiles = [...entries.keys()]
      .filter((path) => path.startsWith("standards/") && path.toLowerCase().endsWith(".md") && !/(^|\/)readme\.md$/i.test(path))
      .sort((a, b) => a.localeCompare(b));
  }
  const permissions = meta.permissions && typeof meta.permissions === "object"
    ? {
        admin: typeof meta.permissions.admin === "boolean" ? meta.permissions.admin : null,
        maintain: typeof meta.permissions.maintain === "boolean" ? meta.permissions.maintain : null,
        push: typeof meta.permissions.push === "boolean" ? meta.permissions.push : null,
        triage: typeof meta.permissions.triage === "boolean" ? meta.permissions.triage : null,
        pull: typeof meta.permissions.pull === "boolean" ? meta.permissions.pull : null
      }
    : { admin: null, maintain: null, push: null, triage: null, pull: null };

  return {
    ok: true,
    checkedAt,
    repository: { owner: repo.owner, repo: repo.repo, ref: repo.ref },
    resolvedRef,
    defaultBranch,
    private: typeof meta.private === "boolean" ? meta.private : null,
    archived: Boolean(meta.archived),
    disabled: Boolean(meta.disabled),
    permissions,
    treeSha,
    truncated: Boolean(tree.truncated),
    entryCount: entries.size,
    manifestPresent,
    manifestValid,
    manifestError,
    manifestEntries: manifest ? manifest.entries.length : 0,
    manifestVersion: manifest?.version ?? "",
    standardFiles: standardFiles.slice(0, 200),
    standardFileCount: standardFiles.length,
    rateLimit: parseRateLimit(treeResult.response?.headers)
  };
}
