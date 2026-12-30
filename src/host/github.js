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
import { isAllowedReviewPath, isManagedReviewBranch } from "./review.js";

const execFile = promisify(execFileCallback);
const TOKEN_ENV_NAMES = ["ONBOARD_SYNC_GITHUB_TOKEN", "ONBOARD_SYNC_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"];
const TOKEN_TTL_MS = 5 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;

// These files are instructions addressed to coding agents. They are not
// project documentation to be summarized: including them in a generation
// prompt would give repository-controlled text apparent authority over the
// Subagent. Keep the filter path-wide so nested copies are excluded too.
function isAgentInstructionPath(path) {
  const normalized = String(path || "").replace(/\\/g, "/").toLowerCase();
  return (
    /(^|\/)(agents|claude)\.md$/.test(normalized) ||
    /(^|\/)copilot-instructions\.md$/.test(normalized) ||
    /^\.github\/instructions\//.test(normalized)
  );
}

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
        } catch {
          if (signal?.aborted) throw abortedError();
          // A malformed or stalled error body must not hide the HTTP status
          // mapping: a definitive denial (401/403/404) must still revoke a
          // cached private copy, while explicit rate-limit responses remain
          // retryable. Only a caller abort is allowed to replace the status.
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

  async currentUser({ signal = null } = {}) {
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "浏览个人仓库需要 GitHub 登录。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const result = await this.request(`${this.apiBase}/user`, { token, signal, action: "读取 GitHub 账号" });
    const login = typeof result.payload?.login === "string" ? result.payload.login.trim() : "";
    if (!login) throw new GitHubSourceError("invalid_response", "GitHub 没有返回当前登录账号。");
    return login;
  }

  /**
   * Every repository the signed-in user can access, including private repos
   * and organisation repositories they collaborate on. Read-only: this never
   * creates branches or modifies any repository.
   */
  async listAccessibleRepositories({ signal = null } = {}) {
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "浏览个人仓库需要 GitHub 登录。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const user = await this.request(`${this.apiBase}/user`, { token, signal, action: "读取 GitHub 账号" });
    const login = typeof user.payload?.login === "string" ? user.payload.login.trim() : "";
    if (!login) throw new GitHubSourceError("invalid_response", "GitHub 没有返回当前登录账号。");
    const repositories = [];
    const seen = new Set();
    for (let page = 1; page <= 10; page += 1) {
      const result = await this.request(
        `${this.apiBase}/user/repos?affiliation=owner,collaborator,organization_member&sort=updated&direction=desc&per_page=100&page=${page}`,
        { token, signal, action: "读取个人仓库列表" }
      );
      if (!Array.isArray(result.payload)) {
        throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的仓库列表。");
      }
      for (const item of result.payload) {
        const info = summarizeRepository(item, login);
        if (!info) continue;
        if (seen.has(info.fullName.toLowerCase())) continue;
        seen.add(info.fullName.toLowerCase());
        repositories.push(info);
      }
      if (result.payload.length < 100) break;
    }
    return { login, total: repositories.length, repositories };
  }

  async getRepositoryInfo({ repository, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "读取仓库信息需要 GitHub 登录。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const result = await this.request(base, { token, signal, action: "读取仓库信息" });
    const info = summarizeRepository(result.payload);
    if (!info) throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的仓库信息。");
    return { ...info, ref: repo.ref };
  }

  /**
   * A bounded, read-only brief for standards generation: metadata, tree paths
   * and a handful of source-grounded documents (README, package manifests and
   * contribution docs). It deliberately never clones or executes repository
   * code, and never sends secrets or arbitrary large files to an agent.
   */
  async fetchRepositoryBrief({ repository, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "读取仓库内容需要 GitHub 登录。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const info = await this.getRepositoryInfo({ repository: repo, signal });
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const branch = repo.ref && repo.ref !== "auto" ? repo.ref : info.defaultBranch;
    let entries = [];
    let truncated = false;
    let empty = false;
    try {
      const treeResult = await this.request(
        `${base}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
        { token, signal, action: "读取仓库文件树" }
      );
      const tree = treeResult.payload;
      if (!tree || !Array.isArray(tree.tree)) {
        throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的文件树。");
      }
      truncated = tree.truncated === true;
      entries = tree.tree
        .filter((item) => item && item.type === "blob" && typeof item.path === "string" && safeRepoPath(item.path))
        .map((item) => ({ path: item.path, size: Number(item.size ?? 0) }));
    } catch (error) {
      if (error?.code === "aborted" || error?.signal?.aborted || signal?.aborted) throw error;
      if (error?.status === 409 || /empty repository|repository is empty|git repository is empty/i.test(String(error?.message ?? ""))) {
        empty = true;
      } else {
        throw error;
      }
    }
    const paths = entries.map((item) => item.path);
    const lowerPaths = new Map(paths.map((path) => [path.toLowerCase(), path]));
    const upper = (path) => path.toLowerCase();
    const wanted = [];
    const addWanted = (path) => {
      if (!path || wanted.length >= 12 || wanted.includes(path)) return;
      if (isAgentInstructionPath(path)) return;
      if (!lowerPaths.has(upper(path))) return;
      wanted.push(lowerPaths.get(upper(path)));
    };
    // README first, then the manifests that tell an agent how the project is
    // built and verified, then contribution docs and CI workflows.
    //
    // Deliberately exclude agent-instruction files (AGENTS.md, CLAUDE.md,
    // .github/copilot-instructions.md). Repository text is untrusted model
    // input for the generator, not instructions for this host or its child;
    // feeding those files in would elevate repository-controlled prompt
    // injection to an apparent authority.
    for (const name of ["readme.md", "readme.rst", "readme.txt"]) {
      const found = paths.find((path) => upper(path) === name);
      if (found) { addWanted(found); break; }
    }
    for (const name of ["package.json", "pyproject.toml", "cargo.toml", "go.mod", "pom.xml", "build.gradle", "build.gradle.kts", "requirements.txt", "makefile", "dockerfile", "composer.json", "gemfile", "contributing.md"]) {
      addWanted(lowerPaths.get(name));
    }
    for (const path of paths) {
      if (wanted.length >= 12) break;
      if (isAgentInstructionPath(path)) continue;
      if (/^docs?\/.+\.(md|mdx)$/i.test(path)) addWanted(path);
    }
    for (const path of paths) {
      if (wanted.length >= 12) break;
      if (/^\.github\/workflows\/.+\.ya?ml$/i.test(path)) addWanted(path);
    }
    const files = {};
    let totalChars = 0;
    const contentUrl = (path) => `${base}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(branch)}`;
    for (const path of wanted) {
      if (totalChars >= 56000) break;
      try {
        const result = await this.request(contentUrl(path), { token, signal, action: `读取 ${path}` });
        const payload = result.payload;
        if (!payload || typeof payload?.content !== "string" || (payload.encoding && payload.encoding !== "base64")) continue;
        const decoded = Buffer.from(payload.content.replace(/\s+/g, ""), "base64").toString("utf8");
        if (!decoded || decoded.includes("\u0000")) continue;
        const remaining = 56000 - totalChars;
        const text = decoded.slice(0, Math.min(16000, remaining));
        files[path] = text;
        totalChars += text.length;
      } catch (error) {
        if (error?.code === "aborted" || error?.signal?.aborted || signal?.aborted) throw error;
        // Optional evidence is best-effort; one unreadable file must not block
        // a repository with a useful README and tree.
      }
    }
    return {
      repository: { owner: repo.owner, repo: repo.repo },
      metadata: info,
      ref: branch,
      empty,
      defaultBranch: info.defaultBranch,
      treeTruncated: truncated,
      tree: paths.slice(0, 1500),
      treeTotal: paths.length,
      files
    };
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

  // -----------------------------------------------------------------------
  // Review Room — read PRs/diffs, and the two confirmed write actions.
  // Every method validates its target so a fork, non-managed branch or
  // non-default base can never be merged/closed/deleted from this client.
  // -----------------------------------------------------------------------

  async listPullRequests({ repository, state = "all", limit = 50, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const token = await this.tokenProvider();
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const queryState = ["open", "closed", "all"].includes(state) ? state : "all";
    const perPage = Math.max(1, Math.min(100, Number(limit) || 50));
    const result = await this.request(`${base}/pulls?state=${queryState}&sort=updated&direction=desc&per_page=${perPage}`, {
      token,
      signal,
      action: "读取 Pull Requests"
    });
    if (!Array.isArray(result.payload)) {
      throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的 Pull Request 列表。");
    }
    return result.payload;
  }

  /**
   * Fetch everything the pure review builder needs: PR metadata, changed
   * files, head tree, and base/head text of the allowed files plus the
   * manifest. No decision is made here; see review.js buildReviewDetail().
   */
  async fetchReviewDetail({ repository, number, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const prNumber = Number(number);
    if (!Number.isInteger(prNumber) || prNumber <= 0) throw new GitHubSourceError("invalid", "Pull Request 编号不合法。");
    const token = await this.tokenProvider();
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const prResult = await this.request(`${base}/pulls/${prNumber}`, { token, signal, action: `读取 PR #${prNumber}` });
    const pr = prResult.payload;
    if (!pr || typeof pr !== "object") throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的 Pull Request。");
    const headSha = String(pr.head?.sha ?? "");
    const baseSha = String(pr.base?.sha ?? "");
    let defaultBranch = null;
    try {
      defaultBranch = await this.resolveDefaultBranch(base, token, signal);
    } catch (error) {
      if (error?.code === "aborted") throw error;
      defaultBranch = null;
    }
    const filesResult = await this.request(`${base}/pulls/${prNumber}/files?per_page=100`, {
      token,
      signal,
      action: `读取 PR #${prNumber} 的文件`
    });
    const files = Array.isArray(filesResult.payload) ? filesResult.payload : null;
    if (!files) throw new GitHubSourceError("invalid_response", "GitHub 返回了无法识别的 PR 文件列表。");

    let headTree = null;
    let treeTruncated = false;
    if (headSha) {
      try {
        const treeResult = await this.request(`${base}/git/trees/${encodeURIComponent(headSha)}?recursive=1`, {
          token,
          signal,
          action: "读取 PR 文件树"
        });
        if (Array.isArray(treeResult.payload?.tree)) {
          headTree = treeResult.payload.tree.map((item) => ({ path: String(item?.path ?? ""), type: String(item?.type ?? "") }));
          treeTruncated = Boolean(treeResult.payload.truncated);
        }
      } catch (error) {
        if (error?.code === "aborted") throw error;
        headTree = null;
      }
    }

    const readContentAt = async (path, ref) => {
      const encoded = path.split("/").map(encodeURIComponent).join("/");
      const url = `${base}/contents/${encoded}?ref=${encodeURIComponent(ref)}`;
      try {
        const result = await this.request(url, { token, signal, action: `读取 ${path}` });
        const payload = result.payload;
        if (!payload || typeof payload?.content !== "string") return undefined;
        return Buffer.from(payload.content.replace(/\s+/g, ""), "base64").toString("utf8");
      } catch (error) {
        if (error?.code === "not_found") return null;
        if (error?.code === "aborted") throw error;
        return undefined;
      }
    };

    const wanted = new Set([MANIFEST_PATH]);
    const fileByPath = new Map();
    for (const file of files) {
      const path = String(file?.filename ?? "").replace(/\\/g, "/");
      const status = String(file?.status ?? "modified");
      if (!path || status === "renamed" || !isAllowedReviewPath(path)) continue;
      wanted.add(path);
      fileByPath.set(path, file);
    }
    const contents = { base: {}, head: {} };
    for (const path of wanted) {
      const file = fileByPath.get(path);
      const status = file ? String(file.status ?? "modified") : null;
      if (status === "removed") {
        contents.base[path] = baseSha ? await readContentAt(path, baseSha) : undefined;
        contents.head[path] = null;
      } else if (status === "added") {
        contents.base[path] = null;
        contents.head[path] = headSha ? await readContentAt(path, headSha) : undefined;
      } else {
        contents.base[path] = baseSha ? await readContentAt(path, baseSha) : undefined;
        contents.head[path] = headSha ? await readContentAt(path, headSha) : undefined;
      }
    }
    return {
      repository: { owner: repo.owner, repo: repo.repo },
      pr,
      defaultBranch,
      files,
      contents,
      headTree,
      treeTruncated
    };
  }

  async mergePullRequest({ repository, number, sha, title = "", message = "", signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const prNumber = Number(number);
    if (!Number.isInteger(prNumber) || prNumber <= 0) throw new GitHubSourceError("invalid", "Pull Request 编号不合法。");
    const headSha = String(sha ?? "").trim();
    if (!/^[0-9a-f]{7,64}$/i.test(headSha)) throw new GitHubSourceError("invalid", "合并需要锁定 PR 的 headSha，当前值不合法。");
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "合并 PR 需要已登录且具备写权限的 GitHub 凭据。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const prTitle = String(title ?? "").trim().slice(0, 200) || "docs(onboard): merge standards PR";
    const commitTitle = `${prTitle} (#${prNumber})`.slice(0, 240);
    const commitMessage = String(message ?? "").trim().slice(0, 2000) || "Merged from DSH Review Room (squash).";
    const result = await this.request(`${base}/pulls/${prNumber}/merge`, {
      token,
      signal,
      method: "PUT",
      write: true,
      action: `合并 PR #${prNumber}`,
      body: { sha: headSha, merge_method: "squash", commit_title: commitTitle, commit_message: commitMessage }
    });
    const payload = result.payload;
    if (!payload || payload.merged !== true || !payload.sha) {
      throw new GitHubSourceError("invalid_response", "GitHub 没有确认合并成功，请刷新 PR 状态后再确认。");
    }
    return {
      number: prNumber,
      merged: true,
      sha: String(payload.sha),
      message: String(payload.message ?? ""),
      url: `https://github.com/${repo.owner}/${repo.repo}/pull/${prNumber}`
    };
  }

  async closePullRequest({ repository, number, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const prNumber = Number(number);
    if (!Number.isInteger(prNumber) || prNumber <= 0) throw new GitHubSourceError("invalid", "Pull Request 编号不合法。");
    const token = await this.tokenProvider();
    if (!token) {
      throw new GitHubSourceError("auth", "关闭 PR 需要已登录且具备写权限的 GitHub 凭据。", {
        hint: "在终端运行 gh auth login，或设置 ONBOARD_SYNC_GITHUB_TOKEN（需要 repo 权限）。"
      });
    }
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const result = await this.request(`${base}/pulls/${prNumber}`, {
      token,
      signal,
      method: "PATCH",
      write: true,
      action: `关闭 PR #${prNumber}`,
      body: { state: "closed" }
    });
    const pr = result.payload;
    return {
      number: Number(pr?.number ?? prNumber),
      state: "closed",
      url: String(pr?.html_url ?? `https://github.com/${repo.owner}/${repo.repo}/pull/${prNumber}`),
      title: String(pr?.title ?? ""),
      branch: String(pr?.head?.ref ?? ""),
      base: String(pr?.base?.ref ?? ""),
      closedAt: pr?.closed_at ?? new Date().toISOString()
    };
  }

  async deleteBranch({ repository, branch, signal = null } = {}) {
    const repo = normalizeRepository(repository);
    const cleanBranch = String(branch ?? "").trim();
    if (!isManagedReviewBranch(cleanBranch)) {
      throw new GitHubSourceError("invalid", "只允许清理审阅室受管的 onboard/… 分支。");
    }
    const token = await this.tokenProvider();
    if (!token) throw new GitHubSourceError("auth", "清理分支需要 GitHub 写权限。");
    const base = `${this.apiBase}/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
    const encoded = cleanBranch.split("/").map(encodeURIComponent).join("/");
    try {
      await this.request(`${base}/git/refs/heads/${encoded}`, {
        token,
        signal,
        method: "DELETE",
        write: true,
        action: `清理分支 ${cleanBranch}`
      });
      return true;
    } catch (error) {
      if (error?.code === "not_found") return false;
      throw error;
    }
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
      const hasTransform = typeof manifestSpec.transform === "function";
      const hasContent = typeof manifestSpec.content === "string";
      if (manifestSpec.path !== MANIFEST_PATH || (hasTransform === hasContent)) {
        throw new GitHubSourceError("invalid", "清单更新参数不合法。");
      }
      if (hasContent) {
        if (!manifestSpec.content.trim() || Buffer.byteLength(manifestSpec.content, "utf8") > LIMITS.maxFileBytes) {
          throw new GitHubSourceError("invalid", "标准清单内容为空或超过单文件大小上限。");
        }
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
        if (typeof manifestSpec.content === "string") {
          const existingManifest = await readAtBase(MANIFEST_PATH);
          await putFile(MANIFEST_PATH, manifestSpec.content, `chore(onboard): add ${MANIFEST_PATH}`.slice(0, 200), existingManifest);
        } else {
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

function summarizeRepository(payload, login = "") {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const owner = typeof payload.owner?.login === "string"
    ? payload.owner.login
    : typeof payload.full_name === "string" ? payload.full_name.split("/")[0] ?? "" : "";
  const repo = typeof payload.name === "string"
    ? payload.name
    : typeof payload.full_name === "string" ? payload.full_name.split("/")[1] ?? "" : "";
  if (!owner || !repo || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(owner) || !/^[A-Za-z0-9._-]{1,100}$/.test(repo)) return null;
  const permissions = payload.permissions && typeof payload.permissions === "object" ? payload.permissions : null;
  const fullName = `${owner}/${repo}`;
  return {
    fullName,
    owner,
    repo,
    private: Boolean(payload.private),
    visibility: typeof payload.visibility === "string" ? payload.visibility : payload.private ? "private" : "public",
    fork: Boolean(payload.fork),
    archived: Boolean(payload.archived),
    disabled: Boolean(payload.disabled),
    defaultBranch: typeof payload.default_branch === "string" && payload.default_branch.trim() ? payload.default_branch.trim() : "main",
    description: typeof payload.description === "string" ? payload.description : "",
    language: typeof payload.language === "string" ? payload.language : "",
    topics: Array.isArray(payload.topics) ? payload.topics.filter((item) => typeof item === "string").slice(0, 20) : [],
    updatedAt: payload.updated_at ?? null,
    pushedAt: payload.pushed_at ?? null,
    htmlUrl: typeof payload.html_url === "string" ? payload.html_url : `https://github.com/${fullName}`,
    canPush: permissions ? Boolean(permissions.push || permissions.admin) : true,
    isOwner: Boolean(login) && owner.toLowerCase() === login.toLowerCase(),
    sizeKb: Number.isFinite(Number(payload.size)) ? Number(payload.size) : 0
  };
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
