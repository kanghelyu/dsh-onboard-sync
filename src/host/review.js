// Review Room — pure review model for Pull Requests opened by the Authoring
// Studio. Everything here is deterministic: GitHub I/O lives in github.js,
// state and mutations live in onboard.js. Keeping this module pure lets the
// tests exercise scope, manifest, diff and verdict rules without a network.
import {
  MANIFEST_PATH,
  normalizeRepository,
  normalizeStandard,
  nowIso,
  parseManifest,
  safeRepoPath
} from "./core.js";

export const REVIEW_STATES = ["open", "merged", "closed"];
export const REVIEW_LIMITS = {
  maxFiles: 40,
  maxPatchLines: 400,
  maxBodyLines: 700,
  maxBodyMatrix: 160_000,
  maxBody: 6000
};

const MANAGED_BRANCH_RE = /^onboard\/[a-z0-9][a-z0-9-]{0,62}-[0-9]{14}-[0-9a-f]{4}$/;
const STANDARD_PATH_RE = /^standards\/([a-z0-9][a-z0-9-]{1,62})\.md$/;
const STATUSES = new Set(["added", "modified", "removed"]);

export function isManagedReviewBranch(branch) {
  return MANAGED_BRANCH_RE.test(String(branch ?? ""));
}

export function isStandardReviewPath(path) {
  const p = String(path ?? "");
  return STANDARD_PATH_RE.test(p) && !/(^|\/)readme\.md$/i.test(p);
}

export function isAllowedReviewPath(path) {
  const p = String(path ?? "");
  return p === MANIFEST_PATH || isStandardReviewPath(p);
}

export function reviewPathKind(path) {
  if (path === MANIFEST_PATH) return "manifest";
  if (isStandardReviewPath(path)) return "standard";
  return "other";
}

function normalizeFilePath(value) {
  return String(value ?? "").replace(/\\/g, "/").trim();
}

/**
 * Normalize a raw GitHub Pull Request payload. "merged" and "closed" are
 * terminal; a merged PR also has state "closed" on GitHub, so check merged_at
 * first. sameRepo requires both the head and base repository to be the
 * configured repo — fork PRs are visible to GitHub but never merged here.
 */
export function normalizePullRequest(pr, repository) {
  const repo = normalizeRepository(repository);
  const repoFull = `${repo.owner}/${repo.repo}`.toLowerCase();
  const headRepo = String(pr?.head?.repo?.full_name ?? "").toLowerCase();
  const baseRepo = String(pr?.base?.repo?.full_name ?? "").toLowerCase();
  const state = pr?.merged || pr?.merged_at ? "merged" : pr?.state === "closed" ? "closed" : "open";
  const branch = String(pr?.head?.ref ?? "");
  const base = String(pr?.base?.ref ?? "");
  return {
    number: Number(pr?.number),
    title: String(pr?.title ?? ""),
    body: String(pr?.body ?? "").slice(0, REVIEW_LIMITS.maxBody),
    state,
    url: String(pr?.html_url ?? ""),
    author: String(pr?.user?.login ?? "unknown"),
    branch,
    base,
    managedBranch: isManagedReviewBranch(branch),
    sameRepo: Boolean(headRepo) && headRepo === repoFull && baseRepo === repoFull,
    headRepo,
    baseRepo,
    draft: Boolean(pr?.draft),
    headSha: String(pr?.head?.sha ?? ""),
    baseSha: String(pr?.base?.sha ?? ""),
    mergeable: typeof pr?.mergeable === "boolean" ? pr.mergeable : null,
    mergeableState: String(pr?.mergeable_state ?? "unknown"),
    createdAt: pr?.created_at ?? null,
    updatedAt: pr?.updated_at ?? null,
    mergedAt: pr?.merged_at ?? null,
    closedAt: pr?.closed_at ?? null,
    mergedBy: pr?.merged_by?.login ?? null
  };
}

export function normalizeReviewItem(pr, repository) {
  const info = normalizePullRequest(pr, repository);
  return {
    number: info.number,
    title: info.title,
    state: info.state,
    url: info.url,
    author: info.author,
    branch: info.branch,
    base: info.base,
    managedBranch: info.managedBranch,
    sameRepo: info.sameRepo,
    draft: info.draft,
    headSha: info.headSha,
    createdAt: info.createdAt,
    updatedAt: info.updatedAt,
    mergedAt: info.mergedAt,
    closedAt: info.closedAt
  };
}

const FIELD_SPECS = [
  { key: "id", label: "标识", value: (s) => s.id ?? "" },
  { key: "title", label: "标题", value: (s) => s.title ?? "" },
  { key: "summary", label: "摘要", value: (s) => s.summary ?? "" },
  { key: "rule", label: "常驻规则", value: (s) => s.rule ?? "", important: true },
  { key: "category", label: "分类", value: (s) => s.category ?? "" },
  { key: "priority", label: "优先级", value: (s) => s.priority ?? "" },
  { key: "activation", label: "触发方式", value: (s) => s.activation ?? "" },
  { key: "owner", label: "负责人", value: (s) => s.owner ?? "" },
  { key: "tags", label: "标签", value: (s) => (Array.isArray(s.tags) ? s.tags : []) },
  { key: "workspaces", label: "适用目录", value: (s) => (Array.isArray(s.match?.workspaces) ? s.match.workspaces : []) },
  { key: "checks", label: "检查点", value: (s) => (Array.isArray(s.checks) ? s.checks : []) },
  { key: "version", label: "版本", value: (s) => s.version ?? "" },
  { key: "updated", label: "更新日期", value: (s) => s.updated ?? "" }
];

function isEmptyField(value) {
  if (value === null || value === undefined) return true;
  if (Array.isArray(value)) return value.length === 0;
  return String(value).trim() === "";
}

function sameField(a, b) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/**
 * Compare two parsed standards and return only the fields that matter:
 * added/removed standards list their non-empty fields, modified ones list
 * only changed values. Body changes are handled separately by lineDiff.
 */
export function diffStandardFields(before, after) {
  const out = [];
  for (const spec of FIELD_SPECS) {
    const beforeValue = before ? spec.value(before) : null;
    const afterValue = after ? spec.value(after) : null;
    if (before && after) {
      if (sameField(beforeValue, afterValue)) continue;
      out.push({ key: spec.key, label: spec.label, status: "changed", before: beforeValue, after: afterValue, important: Boolean(spec.important) });
    } else if (!before && after) {
      if (isEmptyField(afterValue)) continue;
      out.push({ key: spec.key, label: spec.label, status: "added", before: null, after: afterValue, important: Boolean(spec.important) });
    } else if (before && !after) {
      if (isEmptyField(beforeValue)) continue;
      out.push({ key: spec.key, label: spec.label, status: "removed", before: beforeValue, after: null, important: Boolean(spec.important) });
    }
  }
  return out;
}

function splitLines(text) {
  const raw = String(text ?? "").replace(/\r\n?/g, "\n");
  if (raw === "") return [];
  return raw.split("\n");
}

function hunkHeader(lines) {
  const oldLines = lines.filter((line) => line.t !== "+");
  const newLines = lines.filter((line) => line.t !== "-");
  const firstOld = oldLines.find((line) => typeof line.oldLine === "number")?.oldLine ?? 0;
  const firstNew = newLines.find((line) => typeof line.newLine === "number")?.newLine ?? 0;
  return `@@ -${firstOld ?? 0},${oldLines.length} +${firstNew ?? 0},${newLines.length} @@`;
}

// Fallback for unusually large bodies: show a bounded remove/add block
// instead of an O(n*m) table. The caller still receives accurate counts.
function fallbackLineDiff(al, bl, { maxLines }) {
  const cap = 160;
  const oldSlice = al.slice(0, cap);
  const newSlice = bl.slice(0, cap);
  const lines = [
    ...oldSlice.map((s, index) => ({ t: "-", s, oldLine: index + 1, newLine: null })),
    ...newSlice.map((s, index) => ({ t: "+", s, oldLine: null, newLine: index + 1 }))
  ];
  const totalLines = al.length + bl.length;
  const truncated = totalLines > lines.length || oldSlice.length < al.length || newSlice.length < bl.length;
  const limited = lines.slice(0, maxLines);
  return {
    hunks: limited.length ? [{ header: hunkHeader(limited), lines: limited }] : [],
    added: bl.length,
    removed: al.length,
    truncated: truncated || limited.length < lines.length,
    fallback: true
  };
}

/**
 * Line-based LCS diff producing hunks with line numbers. Bodies are capped at
 * 20k chars upstream, so the DP table stays small for normal standards; very
 * large inputs take the bounded fallback path.
 */
export function lineDiff(beforeRaw, afterRaw, { context = 2, maxLines = REVIEW_LIMITS.maxPatchLines } = {}) {
  const al = splitLines(beforeRaw);
  const bl = splitLines(afterRaw);
  if (al.length === bl.length && al.every((line, index) => line === bl[index])) {
    return { hunks: [], added: 0, removed: 0, truncated: false, fallback: false };
  }
  const n = al.length;
  const m = bl.length;
  if (n === 0 && m === 0) return { hunks: [], added: 0, removed: 0, truncated: false, fallback: false };
  if (n * m > REVIEW_LIMITS.maxBodyMatrix || n + m > REVIEW_LIMITS.maxBodyLines || n > 65535 || m > 65535) {
    return fallbackLineDiff(al, bl, { maxLines });
  }
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] = al[i] === bl[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  let oldLine = 1;
  let newLine = 1;
  let added = 0;
  let removed = 0;
  while (i < n || j < m) {
    if (i < n && j < m && al[i] === bl[j]) {
      ops.push({ t: " ", s: al[i], oldLine, newLine });
      i += 1;
      j += 1;
      oldLine += 1;
      newLine += 1;
    } else if (j >= m || (i < n && dp[i + 1][j] >= dp[i][j + 1])) {
      ops.push({ t: "-", s: al[i], oldLine, newLine: null });
      i += 1;
      oldLine += 1;
      removed += 1;
    } else {
      ops.push({ t: "+", s: bl[j], oldLine: null, newLine });
      j += 1;
      newLine += 1;
      added += 1;
    }
  }
  if (!added && !removed) return { hunks: [], added: 0, removed: 0, truncated: false, fallback: false };
  const ranges = [];
  ops.forEach((op, index) => {
    if (op.t === " ") return;
    const start = Math.max(0, index - context);
    const end = Math.min(ops.length - 1, index + context);
    const last = ranges[ranges.length - 1];
    if (last && start <= last.end + 1) last.end = Math.max(last.end, end);
    else ranges.push({ start, end });
  });
  let remaining = Math.max(1, maxLines);
  let truncated = false;
  const hunks = [];
  for (const range of ranges) {
    if (remaining <= 0) {
      truncated = true;
      break;
    }
    let lines = ops.slice(range.start, range.end + 1);
    if (lines.length > remaining) {
      lines = lines.slice(0, remaining);
      truncated = true;
    }
    hunks.push({ header: hunkHeader(lines), lines });
    remaining -= lines.length;
  }
  return { hunks, added, removed, truncated, fallback: false };
}

function readContent(contents, side, path) {
  const map = contents?.[side];
  if (!map || typeof map !== "object" || !Object.prototype.hasOwnProperty.call(map, path)) return undefined;
  const value = map[path];
  return typeof value === "string" ? value : value === null ? null : undefined;
}

function normalizeEntryList(manifest) {
  return (manifest?.entries ?? []).map((entry) => ({
    ...entry,
    file: normalizeFilePath(entry.file)
  }));
}

function parseManifestText(raw) {
  if (typeof raw !== "string") return { manifest: null, error: "" };
  try {
    return { manifest: parseManifest(raw), error: "" };
  } catch (error) {
    return { manifest: null, error: String(error?.message ?? "清单解析失败") };
  }
}

function parseStandardSafe({ path, raw, manifest }) {
  const entries = normalizeEntryList(manifest);
  const entry = entries.find((item) => item.file === path) ?? {};
  const defaults = manifest?.defaults && typeof manifest.defaults === "object" && !Array.isArray(manifest.defaults) ? manifest.defaults : {};
  try {
    return { standard: normalizeStandard({ file: path, raw, entry, defaults }).standard, error: "" };
  } catch (error) {
    return { standard: null, error: String(error?.message ?? "标准校验失败") };
  }
}

function treeSetOf(headTree) {
  if (!Array.isArray(headTree)) return null;
  const set = new Set();
  for (const item of headTree) {
    const path = typeof item === "string" ? item : item?.path;
    const type = typeof item === "string" ? "blob" : item?.type;
    if (path && type !== "tree") set.add(normalizeFilePath(path));
  }
  return set;
}

function formatMergeableReason(state) {
  const map = {
    dirty: "存在合并冲突",
    blocked: "被分支保护规则或必需检查阻塞",
    behind: "落后于目标分支",
    unstable: "必需的状态检查未通过",
    unknown: "GitHub 尚无法判断"
  };
  return map[state] || "GitHub 报告不可合并";
}

/**
 * Build the complete Review Room detail object from a raw GitHub PR, its
 * files, base/head contents (null = not found; string = UTF-8), the head file
 * tree, and the current cached standards. Never throws for malformed PR data;
 * problems become failed checks and blockers instead.
 */
export function buildReviewDetail({
  repository,
  pr,
  defaultBranch,
  files = [],
  contents = { base: {}, head: {} },
  headTree = null,
  treeTruncated = false,
  existingStandards = [],
  reviewOutcome = null,
  generatedAt = nowIso()
} = {}) {
  const repo = normalizeRepository(repository);
  const info = normalizePullRequest(pr, repo);
  const changedFiles = Array.isArray(files) ? files : [];
  const scopeErrors = [];
  const scopeWarnings = [];
  const standardErrors = [];
  const manifestErrors = [];
  const gateErrors = [];
  const warnings = [];

  // ---- scope ------------------------------------------------------------
  if (!changedFiles.length) scopeErrors.push("GitHub 没有返回文件变更，无法审阅。");
  if (changedFiles.length > REVIEW_LIMITS.maxFiles) {
    scopeErrors.push(`PR 包含 ${changedFiles.length} 个文件，超过审阅室 ${REVIEW_LIMITS.maxFiles} 个文件的受管上限。`);
  }
  if (changedFiles.length >= 100) {
    scopeErrors.push("变更文件达到 100 个（GitHub 可能已截断列表），无法完整审阅。");
  }
  const allowed = [];
  const seenPaths = new Set();
  for (const file of changedFiles) {
    const path = normalizeFilePath(file?.filename);
    const status = String(file?.status ?? "modified");
    if (!path || seenPaths.has(path)) {
      scopeErrors.push(`PR 返回了无效或重复的文件路径：${path || "(空)"}。`);
      continue;
    }
    seenPaths.add(path);
    if (status === "renamed") {
      scopeErrors.push(`PR 包含重命名/移动：${normalizeFilePath(file?.previous_filename) || "?"} → ${path}；审阅室不支持重命名合并。`);
      continue;
    }
    if (!STATUSES.has(status)) {
      scopeErrors.push(`不支持的变更类型（${status}）：${path}。`);
      continue;
    }
    if (!isAllowedReviewPath(path)) {
      scopeErrors.push(`超出受管范围：${path}（只允许 standards/<id>.md 与 ${MANIFEST_PATH}）。`);
      continue;
    }
    if (path === MANIFEST_PATH && status === "removed") {
      scopeErrors.push(`${MANIFEST_PATH} 不允许删除。`);
      continue;
    }
    allowed.push({ path, status, file });
  }
  const standardFiles = allowed.filter((item) => item.path !== MANIFEST_PATH);
  const manifestFile = allowed.find((item) => item.path === MANIFEST_PATH);
  const manifestChanged = Boolean(manifestFile);
  const existing = Array.isArray(existingStandards) ? existingStandards : [];
  const changedStandardPaths = new Set(standardFiles.map((item) => item.path));

  // ---- manifest ---------------------------------------------------------
  const headManifestText = readContent(contents, "head", MANIFEST_PATH);
  const baseManifestText = readContent(contents, "base", MANIFEST_PATH);
  const headParsed = parseManifestText(headManifestText);
  let headManifest = headParsed.manifest;
  if (headManifestText === undefined) {
    manifestErrors.push(`未能读取 ${MANIFEST_PATH} 的 head 版本，无法判断清单模式。`);
  } else if (headParsed.error) {
    manifestErrors.push(`head 清单校验失败：${headParsed.error}`);
    headManifest = null;
  }
  const headEntries = normalizeEntryList(headManifest);
  const headEntrySet = new Set(headEntries.map((entry) => entry.file));
  const manifestMode = headEntries.length > 0;
  if (headManifest) {
    if (headEntrySet.size !== headEntries.length) {
      for (const entry of headEntries) {
        const count = headEntries.filter((item) => item.file === entry.file).length;
        if (count > 1) manifestErrors.push(`清单存在重复条目：${entry.file}（出现 ${count} 次）。`);
      }
    }
    for (const entry of headEntries) {
      if (!safeRepoPath(entry.file)) manifestErrors.push(`清单条目路径不合法：${entry.file || "(空)"}。`);
    }
  }
  let baseManifest = null;
  if (manifestChanged && typeof baseManifestText === "string") {
    const parsed = parseManifestText(baseManifestText);
    baseManifest = parsed.manifest;
    if (parsed.error) scopeWarnings.push(`base 清单无法解析（${parsed.error}），清单差异只按当前版本展示。`);
  }
  if (manifestChanged && baseManifestText === undefined) {
    scopeWarnings.push("未能读取 base 清单，清单差异只按当前版本展示。");
  }

  if (headManifest) {
    if (manifestMode) {
      for (const item of standardFiles) {
        if (item.status === "added" || item.status === "modified") {
          if (!headEntrySet.has(item.path)) {
            manifestErrors.push(`显式清单未登记 ${item.path}；合并后自动同步不会载入它。`);
          }
        } else if (item.status === "removed" && headEntrySet.has(item.path)) {
          manifestErrors.push(`${item.path} 已从仓库删除，但显式清单仍引用它。`);
        }
      }
      const tree = treeSetOf(headTree);
      if (tree && !treeTruncated) {
        for (const entry of headEntries) {
          if (safeRepoPath(entry.file) && !tree.has(entry.file)) {
            manifestErrors.push(`显式清单列出的文件在 PR head 中不存在：${entry.file}。`);
          }
        }
        for (const path of tree) {
          const autoDiscoverable = path.startsWith("standards/") && path.toLowerCase().endsWith(".md") && !/(^|\/)readme\.md$/i.test(path);
          if (autoDiscoverable && !headEntrySet.has(path)) {
            manifestErrors.push(`显式清单漏列 ${path}；合并后该文件不会被自动同步载入。`);
          }
        }
      } else if (!tree) {
        warnings.push("未取得 PR head 文件树，跳过「清单条目存在性」检查。");
        for (const standard of existing) {
          const path = normalizeFilePath(standard?.sourcePath);
          if (!path || !STANDARD_PATH_RE.test(path) || changedStandardPaths.has(path)) continue;
          if (!headEntrySet.has(path)) {
            manifestErrors.push(`显式清单漏列 ${path}；合并后该标准不会被自动同步载入。`);
          }
        }
      } else {
        warnings.push("PR head 文件树被 GitHub 截断，跳过「清单条目存在性」检查。");
      }
    }
  }
  const baseEntries = normalizeEntryList(baseManifest);
  const baseEntrySet = new Set(baseEntries.map((entry) => entry.file));
  const addedEntries = headEntries.map((entry) => entry.file).filter((path) => !baseEntrySet.has(path));
  const removedEntries = baseEntries.map((entry) => entry.file).filter((path) => !headEntrySet.has(path));
  const metadata = [];
  if (manifestChanged && headManifest) {
    const metaSpecs = [
      ["name", "清单名称"],
      ["description", "清单描述"],
      ["version", "清单版本"],
      ["updated", "清单更新日期"],
      ["defaults", "默认元数据"]
    ];
    for (const [key, label] of metaSpecs) {
      const beforeValue = baseManifest ? baseManifest[key] ?? (key === "defaults" ? {} : "") : key === "defaults" ? {} : "";
      const afterValue = headManifest[key] ?? (key === "defaults" ? {} : "");
      if (!sameField(beforeValue, afterValue)) {
        metadata.push({ key, label, before: beforeValue, after: afterValue });
      }
    }
  }
  const manifestDiff = {
    changed: manifestChanged,
    mode: headManifestText === undefined || headParsed.error ? "unknown" : manifestMode ? "explicit" : "auto",
    beforeMode: baseManifest ? (baseEntries.length > 0 ? "explicit" : "auto") : "none",
    error: headParsed.error || manifestErrors[0] || "",
    beforeCount: baseEntries.length,
    afterCount: headEntries.length,
    added: addedEntries,
    removed: removedEntries,
    metadata
  };

  // ---- standards + diffs ------------------------------------------------
  const headIdMap = new Map();
  const changes = [];
  for (const item of standardFiles) {
    const { path, status } = item;
    const expectedId = STANDARD_PATH_RE.exec(path)?.[1] ?? "";
    const headText = status === "removed" ? null : readContent(contents, "head", path);
    const baseText = status === "added" ? null : readContent(contents, "base", path);
    let after = null;
    let before = null;
    let afterError = "";
    let beforeError = "";
    let beforeValid = true;
    if (status !== "removed") {
      if (typeof headText !== "string") {
        afterError = `无法读取 ${path} 的 head 版本内容，无法校验。`;
        standardErrors.push(afterError);
      } else {
        const parsed = parseStandardSafe({ path, raw: headText, manifest: headManifest });
        if (parsed.error) {
          afterError = `标准 ${path} 校验失败：${parsed.error}`;
          standardErrors.push(afterError);
        } else {
          after = parsed.standard;
        }
      }
      if (after && after.id !== expectedId) {
        const message = `标准 ${path} 的 id「${after.id}」必须与文件名一致（期望 ${expectedId}）。`;
        standardErrors.push(message);
        afterError = message;
      }
    }
    if (status !== "added") {
      if (typeof baseText !== "string") {
        beforeValid = false;
        beforeError = `无法读取 ${path} 的 base 版本内容。`;
        if (status === "removed") standardErrors.push(beforeError);
        else warnings.push(`无法读取 ${path} 的 base 版本（原文件可能已不可用），字段差异按新增展示。`);
      } else {
        const parsed = parseStandardSafe({ path, raw: baseText, manifest: baseManifest ?? headManifest });
        if (parsed.error) {
          beforeValid = false;
          beforeError = parsed.error;
          if (status === "modified") warnings.push(`base 版本 ${path} 校验失败（${parsed.error}）；本次 PR 可能是在修复一个旧问题，按无 base 对比展示。`);
          else standardErrors.push(`无法校验待删除标准 ${path} 的 base 内容：${parsed.error}`);
        } else {
          before = parsed.standard;
        }
      }
    }
    if (after) {
      if (headIdMap.has(after.id)) {
        standardErrors.push(`多个标准文件使用同一 id「${after.id}」：${headIdMap.get(after.id)} 与 ${path}。`);
      } else {
        headIdMap.set(after.id, path);
      }
      const other = existing.find(
        (standard) => standard && standard.id === after.id && standard.sourcePath && standard.sourcePath !== path && !changedStandardPaths.has(standard.sourcePath)
      );
      if (other) standardErrors.push(`标准 id「${after.id}」已被现有文件 ${other.sourcePath} 占用。`);
    }
    const kind = status === "added" ? "added" : status === "removed" ? "removed" : before && after && JSON.stringify(before) === JSON.stringify(after) ? "unchanged" : "updated";
    changes.push({
      path,
      kind,
      id: after?.id ?? before?.id ?? expectedId,
      title: after?.title ?? before?.title ?? expectedId,
      status,
      beforeValid,
      afterValid: Boolean(after),
      beforeError,
      afterError,
      fields: diffStandardFields(before, after),
      body: lineDiff(before?.body ?? "", after?.body ?? ""),
      contentChanged: Boolean(
        (typeof headText === "string" && typeof baseText === "string" && headText !== baseText) ||
        (status === "added" && typeof headText === "string") ||
        (status === "removed" && typeof baseText === "string")
      )
    });
  }

  // ---- checks -----------------------------------------------------------
  const manifestOk = manifestErrors.length === 0;
  let manifestDetail;
  if (!manifestOk) manifestDetail = manifestErrors[0];
  else if (manifestChanged) {
    const added = addedEntries.length;
    const removed = removedEntries.length;
    manifestDetail = manifestMode
      ? `显式清单 ${headEntries.length} 条；新增 ${added} 项、移除 ${removed} 项，已覆盖本次标准改动。`
      : "PR 将仓库切换为自动发现模式（清单没有显式列表）。";
  } else if (manifestMode) {
    manifestDetail = `显式清单 ${headEntries.length} 条，本次未修改清单；标准改动均已登记。`;
  } else {
    manifestDetail = headManifestText === null ? "仓库没有清单，使用自动发现模式。" : "清单无显式列表，使用自动发现模式。";
  }

  const standardsOk = standardErrors.length === 0;
  const standardsDetail = standardsOk
    ? standardFiles.length
      ? `${standardFiles.length} 个标准文件校验通过。`
      : "本次没有改动 standards/<id>.md 文件。"
    : standardErrors[0];
  const scopeOk = scopeErrors.length === 0;
  const scopeDetail = scopeOk
    ? `${allowed.length} 个受管文件变更${manifestChanged ? "（含清单）" : ""}。`
    : scopeErrors[0];

  let gateOk;
  let gateDetail;
  if (info.state !== "open") {
    gateOk = true;
    const when = info.state === "merged" ? info.mergedAt : info.closedAt;
    gateDetail = info.state === "merged"
      ? `PR 已合并${when ? `（${when}）` : ""}，仅保留记录，不会再次合并。`
      : `PR 已关闭${when ? `（${when}）` : ""}，仅保留记录。`;
  } else {
    if (!info.headSha) gateErrors.push("PR 缺少 head 提交 SHA，无法锁定审阅快照。");
    if (!info.sameRepo) gateErrors.push("PR 不是同仓库分支，审阅室不会合并 fork 或其它仓库的提交。");
    if (!info.managedBranch) gateErrors.push(`分支「${info.branch || "(空)"}」不是受管 onboard/… 分支，审阅室不会合并。`);
    if (!defaultBranch) gateErrors.push("无法确认仓库默认分支，审阅室不会合并。");
    else if (info.base !== defaultBranch) gateErrors.push(`PR 目标是 ${info.base || "(空)"}，不是默认分支 ${defaultBranch}；审阅室只合并到默认分支。`);
    if (info.draft) gateErrors.push("PR 仍是草稿，暂不能合并。");
    if (info.mergeable === false) gateErrors.push(`GitHub 报告当前不可合并：${formatMergeableReason(info.mergeableState)}。`);
    gateOk = gateErrors.length === 0;
    if (!gateOk) gateDetail = gateErrors[0];
    else if (info.mergeable !== true) {
      gateDetail = "GitHub 尚未返回可合并性结果（可能仍在计算）；合并请求时由 GitHub 复核 headSha 与可合并状态。";
      warnings.push("GitHub 尚未返回可合并性结果，合并请求时会再次校验 headSha 与可合并状态。");
    } else gateDetail = "可合并（squash）；合并前会再次校验 headSha。";
  }

  const contentOk = scopeOk && standardsOk && manifestOk;
  const mergeReady = contentOk && info.state === "open" && gateOk;
  const blockers = [...scopeErrors, ...standardErrors, ...manifestErrors, ...(info.state === "open" ? gateErrors : [])];
  const checks = [
    { key: "scope", label: "改动范围", ok: scopeOk, detail: scopeDetail },
    { key: "standards", label: "标准校验", ok: standardsOk, detail: standardsDetail },
    { key: "manifest", label: "清单与同步", ok: manifestOk, detail: manifestDetail },
    { key: "gate", label: "合并条件", ok: gateOk, detail: gateDetail }
  ];
  const addedStandards = changes.filter((change) => change.kind === "added").length;
  const updatedStandards = changes.filter((change) => change.kind === "updated").length;
  const removedStandards = changes.filter((change) => change.kind === "removed").length;
  return {
    ok: true,
    generatedAt,
    repository: { owner: repo.owner, repo: repo.repo },
    defaultBranch: defaultBranch || null,
    ...info,
    reviewOutcome: reviewOutcome || null,
    stats: {
      files: changedFiles.length,
      allowed: allowed.length,
      additions: changedFiles.reduce((sum, file) => sum + (Number(file?.additions) || 0), 0),
      deletions: changedFiles.reduce((sum, file) => sum + (Number(file?.deletions) || 0), 0),
      standards: changes.length,
      added: addedStandards,
      updated: updatedStandards,
      removed: removedStandards,
      manifestChanged
    },
    changes,
    manifest: manifestDiff,
    checks,
    verdict: {
      ok: contentOk,
      mergeReady,
      blockers,
      warnings: [...new Set([...warnings, ...scopeWarnings])],
      closeReady: info.state === "open" && info.sameRepo && info.managedBranch && Boolean(info.headSha)
    },
    allowedActions: {
      merge: mergeReady,
      close: info.state === "open" && info.sameRepo && info.managedBranch && Boolean(info.headSha)
    }
  };
}

export { REVIEW_STATES as REVIEW_STATE_KEYS };

/**
 * Compact list-card projection of a full review detail. Keeps the things a
 * reviewer needs to decide whether to open the PR, without shipping every
 * diff and file body on every list refresh.
 */
export function summarizeReview(detail) {
  const verdict = detail?.verdict ?? {};
  const blockers = Array.isArray(verdict.blockers) ? verdict.blockers : [];
  const warnings = Array.isArray(verdict.warnings) ? verdict.warnings : [];
  return {
    mergeReady: Boolean(verdict.mergeReady),
    contentOk: Boolean(verdict.ok),
    closeReady: Boolean(verdict.closeReady),
    blockersCount: blockers.length,
    warningsCount: warnings.length,
    blocker: blockers[0] ?? null,
    warnings: warnings.slice(0, 3),
    checks: (detail?.checks ?? []).map((check) => ({ key: check.key, label: check.label, ok: Boolean(check.ok), detail: check.detail })),
    stats: detail?.stats ?? null
  };
}
