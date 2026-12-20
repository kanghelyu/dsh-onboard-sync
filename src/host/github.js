// GitHub reader for Onboard Sync.
// Uses the Git Trees + Blobs API with a single ETag on the tree: unchanged
// repositories cost one conditional request, changed ones download only the
// files the manifest points at (or standards/**/*.md when there is no list).
import { execFile as execFileCallback } from "node:child_process";
import { promisify } from "node:util";
import {
  LIMITS,
  MANIFEST_PATH,
  ValidationError,
  buildSnapshotFromFiles,
  normalizeRepository,
  parseManifest,
  safeRepoPath
} from "./core.js";

const execFile = promisify(execFileCallback);
const TOKEN_ENV_NAMES = ["ONBOARD_SYNC_GITHUB_TOKEN", "ONBOARD_SYNC_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"];
const TOKEN_TTL_MS = 5 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;

export class GitHubSourceError extends Error {
  constructor(code, message, { hint = "", status = 0, retryAfterSeconds = 0 } = {}) {
    super(message);
    this.name = "GitHubSourceError";
    this.code = code;
    this.hint = hint;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

let cachedToken = { value: null, expiresAt: 0, checked: false };

export function clearTokenCache() {
  cachedToken = { value: null, expiresAt: 0, checked: false };
}

/**
 * Resolve a read token without ever persisting it. Environment variables win;
 * otherwise ask the GitHub CLI keyring through `gh auth token`.
 */
export async function resolveGitHubToken({
  env = process.env,
  execFileImpl = execFile,
  now = Date.now(),
  useCache = true
} = {}) {
  for (const name of TOKEN_ENV_NAMES) {
    const value = env?.[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  if (useCache && cachedToken.checked && now < cachedToken.expiresAt) return cachedToken.value;
  let token = null;
  try {
    const { stdout } = await execFileImpl("gh", ["auth", "token"], {
      timeout: 6000,
      windowsHide: true,
      maxBuffer: 16 * 1024
    });
    const value = String(stdout ?? "").trim();
    if (value) token = value;
  } catch {
    token = null;
  }
  if (useCache) cachedToken = { value: token, expiresAt: now + TOKEN_TTL_MS, checked: true };
  return token;
}

export class GitHubClient {
  constructor(options = {}) {
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.tokenProvider = options.tokenProvider ?? (() => resolveGitHubToken());
    this.apiBase = String(options.apiBase ?? "https://api.github.com").replace(/\/+$/, "");
    this.userAgent = options.userAgent ?? "dsh-onboard-sync";
    this.timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : REQUEST_TIMEOUT_MS;
  }

  headers(token, extra = {}) {
    const headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": this.userAgent,
      ...extra
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }

  async request(url, { token, etag, allow304 = false, signal, action = "读取 GitHub 响应", method = "GET", body, write = false } = {}) {
    if (typeof this.fetchImpl !== "function") {
      throw new GitHubSourceError("network", "当前运行环境没有可用的 fetch，无法访问 GitHub。");
    }
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.timeoutMs);
    const onAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener("abort", onAbort, { once: true });
    }
    const abortedError = () => new GitHubSourceError("aborted", "同步已取消。", { hint: "已有缓存保持可用。" });
    const timeoutError = () =>
      new GitHubSourceError("network", "连接 GitHub 超时，请检查网络或代理后重试。", {
        hint: "已有缓存会继续生效；稍后会自动重试。"
      });
    const transportFailed = (error) => {
      if (signal?.aborted) return abortedError();
      const isTimeout = timedOut || error?.name === "TimeoutError" || error?.name === "AbortError";
      return isTimeout
        ? timeoutError()
        : new GitHubSourceError("network", `无法连接 GitHub：${error?.message ?? error}`, {
            hint: "已有缓存会继续生效；稍后会自动重试。"
          });
    };
    // Some fetch implementations (or mocks) return a body whose json() ignores
    // AbortSignal. Race every body read against the controller so a stalled
    // response can never outlive the timeout or an external abort.
    const readJson = async (response) => {
      const body = Promise.resolve().then(() => response.json());
      body.catch(() => {});
      let onAbort;
      const aborted = new Promise((_, reject) => {
        onAbort = () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        if (controller.signal.aborted) onAbort();
        else controller.signal.addEventListener("abort", onAbort, { once: true });
      });
      try {
        return await Promise.race([body, aborted]);
      } finally {
        controller.signal.removeEventListener("abort", onAbort);
      }
    };
    try {
      let response;
      try {
        const headers = this.headers(token, {
          ...(etag ? { "If-None-Match": etag } : {}),
          ...(body !== undefined ? { "Content-Type": "application/json" } : {})
        });
        const init = { method, headers, signal: controller.signal };
        if (body !== undefined) init.body = typeof body === "string" ? body : JSON.stringify(body);
        response = await this.fetchImpl(url, init);
      } catch (error) {
        throw transportFailed(error);
      }
      if (allow304 && response.status === 304) {
        return { notModified: true, response };
      }
      if (!response.ok) {
        let payload = null;
        try {
          payload = await readJson(response);
        } catch (error) {
          if (signal?.aborted) throw abortedError();
          if (timedOut || error?.name === "TimeoutError" || error?.name === "AbortError") throw timeoutError();
          // A malformed error body should not hide the HTTP status mapping.
          payload = null;
        }
        if (signal?.aborted) throw abortedError();
        throw await mapGitHubError(response, { url, tokenPresent: Boolean(token), payload, write });
      }
      // Read and parse the body while the request timeout and external abort
      // signal are still armed. A stalled body must never outlive the request.
      if (response.status === 204) {
        return { response, payload: null };
      }
      try {
        return { response, payload: await readJson(response) };
      } catch (error) {
        if (signal?.aborted) throw abortedError();
        if (timedOut || error?.name === "TimeoutError" || error?.name === "AbortError") throw timeoutError();
        throw new GitHubSourceError(
          "invalid_response",
          `${action}失败：GitHub 返回了无法解析的响应（${error?.message ?? error}）。`
        );
      }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  }

  /**
   * Fetch a snapshot. Returns `{ notModified: true, etag, checkedAt }` when the
   * tree ETag still matches, otherwise a complete snapshot ready for the host.
   */
  async resolveDefaultBranch(base, token, signal) {
    const result = await this.request(base, { token, signal, action: "读取仓库信息" });
    const payload = result.payload;
    const branch = typeof payload?.default_branch === "string" ? payload.default_branch.trim() : "";
    if (branch && /^[A-Za-z0-9._/-]{1,200}$/.test(branch) && !branch.includes("..") && !branch.startsWith("/") && !branch.endsWith("/")) {
      return branch;
    }
    return null;
  }

  async fetchSnapshot({ repository, etag = null, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const token = await this.tokenProvider();
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const checkedAt = new Date().toISOString();
    let resolvedRef = repo.ref;
    if (repo.ref === "auto") {
      resolvedRef = (await this.resolveDefaultBranch(base, token, signal)) || "HEAD";
    }
    const treeUrlFor = (ref) => `${base}/git/trees/${encodeURIComponent(ref)}?recursive=1`;
    let treeResult;
    try {
      treeResult = await this.request(treeUrlFor(resolvedRef), { token, etag: etag || undefined, allow304: true, signal, action: "读取仓库文件树" });
    } catch (error) {
      // Backward compatibility: existing profiles pin "main". If the repo's
      // default branch is master/other, resolve it once and retry instead of
      // failing until the user edits settings by hand.
      if (repo.ref === "main" && error?.code === "not_found") {
        let fallback = null;
        try {
          fallback = await this.resolveDefaultBranch(base, token, signal);
        } catch (metaError) {
          if (metaError?.code !== "not_found") throw metaError;
        }
        if (!fallback || fallback === "main") throw error;
        resolvedRef = fallback;
        treeResult = await this.request(treeUrlFor(resolvedRef), { token, etag: etag || undefined, allow304: true, signal, action: "读取仓库文件树" });
      } else {
        throw error;
      }
    }
    if (treeResult.notModified) {
      return {
        notModified: true,
        etag: treeResult.response.headers?.get?.("etag") ?? etag,
        checkedAt
      };
    }
    const treeResponse = treeResult.response;
    const tree = treeResult.payload;
    if (!tree || typeof tree !== "object" || !Array.isArray(tree.tree)) {
      throw new GitHubSourceError("invalid_response", "GitHub 文件树响应格式异常。");
    }
    if (tree.truncated === true) {
      throw new GitHubSourceError(
        "invalid",
        "仓库文件树过大，GitHub 返回了截断结果，无法安全同步。",
        { hint: "请把标准集中在 standards/ 目录，或拆分仓库。" }
      );
    }
    const treeSha = String(tree.sha ?? "");
    if (!treeSha) throw new GitHubSourceError("invalid_response", "GitHub 文件树缺少 sha。");
    const treeEtag = treeResponse.headers?.get?.("etag") ?? null;
    const entries = new Map();
    for (const item of tree.tree) {
      if (!item || typeof item.path !== "string" || item.type !== "blob") continue;
      if (!safeRepoPath(item.path)) continue;
      entries.set(item.path, item);
    }

    const files = {};
    let totalBytes = 0;
    const fetched = new Map();
    const fetchBlob = async (path, reason) => {
      if (fetched.has(path)) return fetched.get(path);
      const item = entries.get(path);
      if (!item) {
        throw new ValidationError(`${reason}引用的文件不存在或不是普通文件：${path}`);
      }
      const size = Number(item.size ?? 0);
      if (size > LIMITS.maxFileBytes) {
        throw new ValidationError(`${path} 大小 ${size} 字节，超过单文件 ${LIMITS.maxFileBytes} 字节上限。`);
      }
      if (totalBytes + size > LIMITS.maxTotalBytes) {
        throw new ValidationError(`标准文件总大小超过 ${LIMITS.maxTotalBytes} 字节上限，请精简仓库。`);
      }
      const blobUrl = `${base}/git/blobs/${encodeURIComponent(item.sha)}`;
      const result = await this.request(blobUrl, { token, signal, action: `读取 ${path}` });
      const data = result.payload;
      if (!data || typeof data.content !== "string") {
        throw new GitHubSourceError("invalid_response", `GitHub 没有返回 ${path} 的内容。`);
      }
      let text;
      if (data.encoding === "base64") {
        const normalized = data.content.replace(/\s+/g, "");
        text = Buffer.from(normalized, "base64").toString("utf8");
      } else {
        text = data.content;
      }
      const bytes = Buffer.byteLength(text, "utf8");
      if (bytes > LIMITS.maxFileBytes) {
        throw new ValidationError(`${path} 解码后大小 ${bytes} 字节，超过单文件上限。`);
      }
      if (totalBytes + bytes > LIMITS.maxTotalBytes) {
        throw new ValidationError(`标准文件解码后的总大小超过 ${LIMITS.maxTotalBytes} 字节上限，请精简仓库。`);
      }
      totalBytes += bytes;
      files[path] = text;
      fetched.set(path, text);
      return text;
    };

    let manifestRaw = null;
    if (entries.has(MANIFEST_PATH)) {
      manifestRaw = await fetchBlob(MANIFEST_PATH, "清单");
    }
    let manifest = null;
    if (manifestRaw !== null) {
      // Parse early so errors point at the manifest, not at a missing file.
      manifest = parseManifest(manifestRaw);
    }
    let paths;
    if (manifest && manifest.entries.length > 0) {
      paths = manifest.entries.map((entry) => entry.file);
    } else {
      paths = [...entries.keys()]
        .filter((path) => path.startsWith("standards/") && path.toLowerCase().endsWith(".md") && !/(^|\/)readme\.md$/i.test(path))
        .sort((a, b) => a.localeCompare(b));
    }
    if (paths.length > LIMITS.maxFiles) {
      throw new ValidationError(`标准文件数量 ${paths.length} 超过上限 ${LIMITS.maxFiles}。`);
    }
    const dedupedPaths = [...new Set(paths)];
    for (const path of dedupedPaths) {
      if (!safeRepoPath(path)) throw new ValidationError(`清单中的标准路径非法：${path}`);
      if (path === MANIFEST_PATH) continue;
      if (!entries.has(path)) throw new ValidationError(`清单引用的文件不存在或不是普通文件：${path}`);
      const item = entries.get(path);
      if (Number(item.size ?? 0) > LIMITS.maxFileBytes) {
        throw new ValidationError(`${path} 大小 ${item.size} 字节，超过单文件 ${LIMITS.maxFileBytes} 字节上限。`);
      }
    }
    // Bounded concurrency keeps private-repo requests fast without abusing the API.
    const queue = [...dedupedPaths];
    const workers = Array.from({ length: Math.min(4, Math.max(1, queue.length)) }, async () => {
      for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
        if (path === MANIFEST_PATH || files[path] !== undefined) continue;
        await fetchBlob(path, "标准列表");
      }
    });
    await Promise.all(workers);
    if (totalBytes > LIMITS.maxTotalBytes) {
      throw new ValidationError(`标准文件解码后的总大小 ${totalBytes} 字节，超过 ${LIMITS.maxTotalBytes} 字节上限。`);
    }

    const displayRepository = { ...repo, ref: resolvedRef };
    const snapshot = buildSnapshotFromFiles({
      files,
      repository: displayRepository,
      treeSha,
      etag: treeEtag,
      fetchedAt: checkedAt
    });
    snapshot.treeEtag = treeEtag;
    snapshot.sourceUrl = `https://github.com/${repo.owner}/${repo.repo}/tree/${resolvedRef.split("/").map(encodeURIComponent).join("/")}`;
    return snapshot;
  }

  /**
   * Read the current state of a Pull Request opened by the Authoring Studio.
   * "merged" and "closed" are terminal; "open" still needs a maintainer.
   */
  async fetchPullRequest({ repository, number, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const prNumber = Number(number);
    if (!Number.isInteger(prNumber) || prNumber <= 0) throw new GitHubSourceError("invalid", "Pull Request 编号不合法。");
    const token = await this.tokenProvider();
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const result = await this.request(`${base}/pulls/${prNumber}`, { token, signal, action: `读取 PR #${prNumber}` });
    const pr = result.payload;
    if (!pr || typeof pr !== "object") throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的 Pull Request。");
    const isMerged = Boolean(pr.merged) || pr.merged_at !== null && pr.merged_at !== undefined;
    const state = isMerged ? "merged" : pr.state === "closed" ? "closed" : "open";
    return {
      number: Number(pr.number ?? prNumber),
      state,
      url: String(pr.html_url ?? ""),
      title: String(pr.title ?? ""),
      branch: String(pr.head?.ref ?? ""),
      base: String(pr.base?.ref ?? ""),
      mergedAt: pr.merged_at ?? null,
      closedAt: pr.closed_at ?? null
    };
  }

  /**
   * Propose a change the safe way: branch from the base head, commit the files
   * there, optionally register a new standard in an explicit manifest, then
   * open a Pull Request. The default branch is never written directly. If any
   * step after branch creation fails, the throw-away branch is deleted.
   */
  async proposeChange({ repository, branch, title, body = "", files = [], manifest = null, baseRef = null, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "提交变更需要已登录且具备写权限的 GitHub 凭据。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const cleanBranch = String(branch ?? "").trim();
    if (
      !/^[A-Za-z0-9._/-]{3,120}$/.test(cleanBranch) ||
      cleanBranch.includes("..") ||
      cleanBranch.startsWith("/") ||
      cleanBranch.endsWith("/") ||
      cleanBranch.startsWith(".") ||
      cleanBranch.includes("//")
    ) {
      throw new GitHubSourceError("invalid", "提交分支名称不合法。");
    }
    const prTitle = String(title ?? "").trim().slice(0, 200);
    if (!prTitle) throw new GitHubSourceError("invalid", "请填写 Pull Request 标题。");
    const prBody = String(body ?? "").slice(0, 20000);
    const fileList = Array.isArray(files) ? files : [];
    if (!fileList.length) throw new GitHubSourceError("invalid", "没有可提交的文件变更。");

    const seen = new Set();
    const prepared = [];
    for (const item of fileList) {
      const path = String(item?.path ?? "").replace(/\\/g, "/").trim();
      if (!safeRepoPath(path) || path === MANIFEST_PATH || path.startsWith(".git/")) {
        throw new GitHubSourceError("invalid", `提交路径不合法：${path || "(空)"}`);
      }
      if (seen.has(path)) throw new GitHubSourceError("invalid", `提交文件重复：${path}`);
      seen.add(path);
      const content = typeof item?.content === "string" ? item.content : "";
      if (!content.trim()) throw new GitHubSourceError("invalid", `${path} 内容为空，无法提交。`);
      const bytes = Buffer.byteLength(content, "utf8");
      if (bytes > LIMITS.maxFileBytes) {
        throw new GitHubSourceError("invalid", `${path} 大小 ${bytes} 字节，超过单文件 ${LIMITS.maxFileBytes} 字节上限。`);
      }
      prepared.push({
        path,
        content,
        message: String(item?.message ?? "").trim().slice(0, 200) || `docs(onboard): update ${path}`.slice(0, 200)
      });
    }
    const manifestSpec = manifest && typeof manifest === "object" ? manifest : null;
    if (manifestSpec) {
      if (manifestSpec.path !== MANIFEST_PATH || typeof manifestSpec.transform !== "function") {
        throw new GitHubSourceError("invalid", "清单更新参数不合法。");
      }
    }

    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    let baseBranch = baseRef && baseRef !== "auto" ? String(baseRef) : repo.ref;
    if (!baseBranch || baseBranch === "auto") {
      baseBranch = (await this.resolveDefaultBranch(base, token, signal)) || "main";
    }
    const refUrl = (name) => `${base}/git/refs/heads/${name.split("/").map(encodeURIComponent).join("/")}`;
    const contentUrl = (path) => `${base}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
    const readAtBase = async (path) => {
      try {
        const result = await this.request(`${contentUrl(path)}?ref=${encodeURIComponent(baseBranch)}`, {
          token,
          signal,
          write: true,
          action: `读取 ${path}`
        });
        return result.payload;
      } catch (error) {
        if (error?.code === "not_found") return null;
        throw error;
      }
    };
    const headResult = await this.request(refUrl(baseBranch), {
      token,
      signal,
      write: true,
      action: "读取目标分支"
    });
    const baseSha = String(headResult.payload?.object?.sha ?? "");
    if (!baseSha) throw new GitHubSourceError("invalid_response", "GitHub 没有返回目标分支的最新提交。");

    let branchCreated = false;
    try {
      await this.request(`${base}/git/refs`, {
        token,
        signal,
        method: "POST",
        write: true,
        action: "创建提交分支",
        body: { ref: `refs/heads/${cleanBranch}`, sha: baseSha }
      });
      branchCreated = true;

      const putFile = async (path, content, message, knownExisting = undefined) => {
        const existing = knownExisting !== undefined ? knownExisting : await readAtBase(path);
        const payload = {
          message: message.slice(0, 200),
          content: Buffer.from(content, "utf8").toString("base64"),
          branch: cleanBranch
        };
        if (existing?.sha) payload.sha = existing.sha;
        await this.request(contentUrl(path), {
          token,
          signal,
          method: "PUT",
          write: true,
          action: `写入 ${path}`,
          body: payload
        });
      };

      for (const file of prepared) {
        await putFile(file.path, file.content, file.message);
      }

      if (manifestSpec) {
        const existingManifest = await readAtBase(MANIFEST_PATH);
        let raw = "";
        if (existingManifest) {
          if (typeof existingManifest.content !== "string") {
            throw new GitHubSourceError("invalid_response", "GitHub 没有返回标准清单内容。");
          }
          raw = Buffer.from(existingManifest.content.replace(/\s+/g, ""), "base64").toString("utf8");
        }
        let edited;
        try {
          edited = await manifestSpec.transform(raw);
        } catch (error) {
          throw new GitHubSourceError("invalid", error?.message || "无法更新标准清单。");
        }
        if (edited?.changed) {
          if (typeof edited.content !== "string" || !edited.content.trim()) {
            throw new GitHubSourceError("invalid", "标准清单更新结果为空，已取消提交。");
          }
          if (Buffer.byteLength(edited.content, "utf8") > LIMITS.maxFileBytes) {
            throw new GitHubSourceError("invalid", "标准清单超过单文件大小上限。");
          }
          await putFile(MANIFEST_PATH, edited.content, `chore(onboard): register ${prepared[0].path}`.slice(0, 200), existingManifest);
        }
      }

      const prResult = await this.request(`${base}/pulls`, {
        token,
        signal,
        method: "POST",
        write: true,
        action: "创建 Pull Request",
        body: { title: prTitle, head: cleanBranch, base: baseBranch, body: prBody, maintainer_can_modify: true }
      });
      const pr = prResult.payload;
      if (!pr || !Number.isFinite(Number(pr.number)) || !pr.html_url) {
        throw new GitHubSourceError("invalid_response", "GitHub 创建了无法识别的 Pull Request 响应。");
      }
      return {
        number: Number(pr.number),
        url: String(pr.html_url),
        title: String(pr.title || prTitle),
        state: "open",
        branch: cleanBranch,
        base: baseBranch,
        submittedAt: new Date().toISOString()
      };
    } catch (error) {
      if (branchCreated) {
        try {
          await this.request(refUrl(cleanBranch), {
            token,
            method: "DELETE",
            write: true,
            action: "清理失败的提交分支"
          });
        } catch {
          // Best-effort cleanup: the original failure is the useful message.
        }
      }
      throw error;
    }
  }
}

function secondsFromNow(unixSeconds) {
  const t = Number(unixSeconds);
  if (!Number.isFinite(t) || t <= 0) return 0;
  return Math.max(0, t - Math.floor(Date.now() / 1000));
}

export function parseRetryAfter(value, now = Date.now()) {
  if (value === undefined || value === null) return 0;
  const raw = String(value).trim();
  if (!raw) return 0;
  if (/^\d+$/.test(raw)) {
    const seconds = Number.parseInt(raw, 10);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  }
  const at = Date.parse(raw);
  if (!Number.isFinite(at)) return 0;
  return Math.max(0, Math.ceil((at - now) / 1000));
}

async function mapGitHubError(response, { tokenPresent, payload = null, write = false }) {
  const status = response.status;
  const ghMessage = typeof payload?.message === "string" ? payload.message : "";
  const rateRemaining = response.headers?.get?.("x-ratelimit-remaining");
  const rateReset = response.headers?.get?.("x-ratelimit-reset");
  const retryAfter = response.headers?.get?.("retry-after");
  // GitHub has both primary rate limits and secondary/abuse limits. The latter
  // can arrive as a 403 without x-ratelimit-remaining: 0, so honour Retry-After
  // and the well-known secondary-limit wording as well.
  const rateLimited =
    status === 429 ||
    (status === 403 &&
      (rateRemaining === "0" ||
        retryAfter !== undefined && retryAfter !== null && String(retryAfter).trim() !== "" ||
        /rate limit|secondary rate|abuse detection|too many requests/i.test(ghMessage)));
  if (rateLimited) {
    // Secondary rate limits send Retry-After; primary limits send
    // x-ratelimit-reset. Prefer Retry-After (numeric or HTTP-date) first.
    const wait = parseRetryAfter(retryAfter) || secondsFromNow(rateReset) || 60;
    return new GitHubSourceError(
      "rate_limit",
      wait > 0 ? `GitHub API 速率受限，约 ${Math.ceil(wait / 60)} 分钟后恢复。` : "GitHub API 速率受限，请稍后重试。",
      { status, retryAfterSeconds: wait, hint: "已有缓存会继续生效；插件会按刷新周期自动重试。" }
    );
  }
  if (status === 401) {
    clearTokenCache();
    return new GitHubSourceError("auth", write ? "GitHub 凭据无效或已过期，无法提交变更。" : "GitHub 凭据无效或已过期，无法读取私有仓库。", {
      status,
      hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN 后重试。"
    });
  }
  if (status === 403) {
    return new GitHubSourceError("auth", write ? "当前 GitHub 凭据没有权限向该仓库提交变更。" : "当前 GitHub 凭据没有权限读取该仓库。", {
      status,
      hint: tokenPresent
        ? write
          ? "确认 token 具有 repo 权限（Contents 与 Pull requests 写入）、SSO 已授权，且仓库所有者正确。"
          : "确认 token 具有 repo 读取权限、SSO 已授权，且仓库所有者正确。"
        : "运行 gh auth login 并授予 repo 权限。"
    });
  }
  if (status === 404) {
    return new GitHubSourceError("not_found", write ? "找不到仓库、分支或文件，或当前凭据无权写入。" : "找不到仓库或分支，或当前凭据无权访问。", {
      status,
      hint: tokenPresent
        ? write
          ? "检查 owner/repo/ref 是否拼写正确、目标分支是否存在，且 token 对私有仓库有写入权限。"
          : "检查 owner/repo/ref 是否拼写正确、仓库是否为私有且 token 有权限。"
        : "私有仓库需要登录：在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN。"
    });
  }
  if (status === 422) {
    return new GitHubSourceError(
      "invalid",
      write
        ? `GitHub 拒绝了提交（422）：${ghMessage || "请检查分支是否已存在、内容是否冲突，以及凭据是否有写权限。"}`
        : "GitHub 拒绝了请求（422）：请检查分支或 tag 是否存在。",
      { status }
    );
  }
  if (status >= 500) {
    return new GitHubSourceError("server", `GitHub 服务暂时不可用（HTTP ${status}），请稍后重试。`, { status });
  }
  return new GitHubSourceError("http", `GitHub 请求失败（HTTP ${status}）${ghMessage ? `：${ghMessage}` : "。"}`, { status });
}

export function describeSourceError(error) {
  const code = error?.code ?? "error";
  const message = error?.message ?? String(error);
  const hint = error?.hint ?? "";
  return { code, message, hint, retryAfterSeconds: error?.retryAfterSeconds ?? 0 };
}
