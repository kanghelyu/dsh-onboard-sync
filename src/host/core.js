// Onboard Sync — pure domain logic.
// Everything that decides *what* a standard means, *when* it applies and
// *how much* context it may consume lives here, so the host, UI previews,
// tools and tests all share one source of truth.
import { createHash } from "node:crypto";
import { parse as parseYaml } from "yaml";

export const SCHEMA_VERSION = 1;
export const MANIFEST_PATH = ".onboard-sync.json";
export const ACTIVATIONS = ["always", "matching", "manual"];
export const PRIORITIES = ["core", "recommended", "optional"];
export const PRIORITY_LABELS = { core: "核心", recommended: "推荐", optional: "可选" };
export const ACTIVATION_LABELS = { always: "常驻", matching: "项目触发", manual: "按需" };

export const LIMITS = {
  refreshIntervalSeconds: { min: 15, max: 86400, fallback: 300 },
  maxChars: { min: 160, max: 8000, fallback: 1600 },
  contextualMaxChars: { min: 80, max: 6000, fallback: 800 },
  maxFiles: 120,
  maxFileBytes: 256 * 1024,
  maxTotalBytes: 4 * 1024 * 1024,
  maxTitleChars: 120,
  maxRuleChars: 240,
  maxPromptChars: 160,
  maxSummaryChars: 400,
  maxActivity: 60,
  maxStandardBodyChars: 20000
};

export const DEFAULT_SETTINGS = Object.freeze({
  repository: {
    owner: "kanghelyu",
    repo: "dsh-onboard-sync-standards",
    ref: "auto"
  },
  refreshIntervalSeconds: 300,
  paused: false,
  injection: {
    enabled: true,
    maxChars: 1600,
    contextualMaxChars: 800
  },
  overrides: {},
  promptRefresh: {
    enabled: false,
    model: null
  },
  promptOverrides: {}
});

export class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = "ValidationError";
    this.code = "invalid";
    this.details = details;
  }
}

export function nowIso() {
  return new Date().toISOString();
}

export function clampInt(value, { min, max, fallback }) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function normalizeRepository(input, base = DEFAULT_SETTINGS.repository) {
  const src = typeof input === "string" ? { slug: input } : input && typeof input === "object" ? input : {};
  let owner = typeof src.owner === "string" ? src.owner.trim() : "";
  let repo = typeof src.repo === "string" ? src.repo.trim() : "";
  const slug = typeof src.slug === "string" ? src.slug.trim() : "";
  let slugRef = "";
  if (slug) {
    // Repository addresses typed by a person may pin a branch with a #ref
    // suffix. The persisted shape keeps owner/repo/ref separate; accept the
    // friendly form here only when the caller did not provide an explicit ref.
    const hash = slug.indexOf("#");
    const slugPath = hash === -1 ? slug : slug.slice(0, hash);
    if (hash !== -1) {
      slugRef = slug.slice(hash + 1).trim();
      if (!slugRef || slugRef.includes("#")) {
        throw new ValidationError("仓库分支格式不正确；示例：kanghelyu/dsh-onboard-sync-standards#main。");
      }
    }
    const parts = slugPath.split("/");
    if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim() || /\s/.test(slug)) {
      throw new ValidationError("仓库地址格式不正确，应为 owner/repo 或 owner/repo#分支（例如 kanghelyu/dsh-onboard-sync-standards）。");
    }
    [owner, repo] = parts.map((part) => part.trim());
  }
  if (!owner) owner = base.owner;
  if (!repo) repo = base.repo;
  let rawRef;
  if (typeof src.ref === "string") rawRef = src.ref.trim();
  else if (src.ref === undefined || src.ref === null) rawRef = "";
  else rawRef = String(src.ref).trim();
  if (!rawRef && slugRef) rawRef = slugRef;
  let ref = rawRef || base.ref || "auto";
  if (!rawRef || rawRef.toLowerCase() === "auto" || rawRef.toUpperCase() === "HEAD") ref = "auto";
  else ref = rawRef.replace(/^refs\/heads\//, "");
  validateRepository({ owner, repo, ref });
  return { owner, repo, ref };
}

export function validateRepository(repository) {
  const { owner, repo, ref } = repository ?? {};
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(String(owner ?? ""))) {
    throw new ValidationError("GitHub 用户名格式不正确（仅字母、数字与连字符）。");
  }
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(String(repo ?? "")) || repo === "." || repo === "..") {
    throw new ValidationError("GitHub 仓库名格式不正确。");
  }
  if (ref !== "auto" && (!/^[A-Za-z0-9._/-]{1,200}$/.test(String(ref ?? "")) || String(ref).includes("..") || String(ref).startsWith("/") || String(ref).endsWith("/"))) {
    throw new ValidationError("分支或 tag 名称格式不正确（例如 main、release/2026.12，或填 auto 自动识别默认分支）。");
  }
  return true;
}

export function repositoryKey(repository) {
  return `${repository.owner}/${repository.repo}@${repository.ref}`;
}

export function normalizeSettings(input, base = DEFAULT_SETTINGS) {
  const src = input && typeof input === "object" ? input : {};
  const baseRepo = normalizeRepository(base.repository ?? DEFAULT_SETTINGS.repository);
  const repository = normalizeRepository(
    src.repository && typeof src.repository === "object" ? { ...baseRepo, ...src.repository } : baseRepo,
    baseRepo
  );
  const baseInjection = { ...DEFAULT_SETTINGS.injection, ...(base.injection ?? {}) };
  const inj = src.injection && typeof src.injection === "object" ? { ...baseInjection, ...src.injection } : baseInjection;
  const overrides = {};
  const rawOverrides = src.overrides && typeof src.overrides === "object" ? src.overrides : base.overrides ?? {};
  for (const [id, value] of Object.entries(rawOverrides)) {
    if (!isValidId(id) || !value || typeof value !== "object") continue;
    const entry = {};
    if (typeof value.enabled === "boolean") entry.enabled = value.enabled;
    if (ACTIVATIONS.includes(value.activation)) entry.activation = value.activation;
    if (Object.keys(entry).length) overrides[id] = entry;
  }
  const baseRefresh = base.promptRefresh && typeof base.promptRefresh === "object" ? base.promptRefresh : DEFAULT_SETTINGS.promptRefresh;
  const rawRefresh = src.promptRefresh && typeof src.promptRefresh === "object" ? { ...baseRefresh, ...src.promptRefresh } : baseRefresh;
  const refreshModel = rawRefresh.model && typeof rawRefresh.model === "object"
    ? {
        provider: typeof rawRefresh.model.provider === "string" ? rawRefresh.model.provider.trim() : "",
        model: typeof rawRefresh.model.model === "string" ? rawRefresh.model.model.trim() : ""
      }
    : null;
  const promptRefresh = {
    enabled: rawRefresh.enabled === true,
    model: refreshModel && refreshModel.provider && refreshModel.model ? refreshModel : null
  };
  const promptOverrides = {};
  const rawPromptOverrides = src.promptOverrides && typeof src.promptOverrides === "object"
    ? src.promptOverrides
    : base.promptOverrides ?? {};
  for (const [id, value] of Object.entries(rawPromptOverrides)) {
    if (!isValidId(id) || !value || typeof value !== "object") continue;
    const prompt = oneLine(value.prompt);
    const sourceFingerprint = typeof value.sourceFingerprint === "string" ? value.sourceFingerprint.trim().toLowerCase() : "";
    if (!isAgentPrompt(prompt) || !/^[a-f0-9]{64}$/.test(sourceFingerprint)) continue;
    promptOverrides[id] = {
      prompt,
      sourceFingerprint,
      refreshedAt: typeof value.refreshedAt === "string" ? value.refreshedAt : "",
      modelLabel: typeof value.modelLabel === "string" ? value.modelLabel.slice(0, 160) : ""
    };
  }
  return {
    repository,
    refreshIntervalSeconds: clampInt(src.refreshIntervalSeconds ?? base.refreshIntervalSeconds, LIMITS.refreshIntervalSeconds),
    paused: src.paused === true,
    injection: {
      enabled: inj.enabled !== false,
      maxChars: clampInt(inj.maxChars, LIMITS.maxChars),
      contextualMaxChars: clampInt(inj.contextualMaxChars, LIMITS.contextualMaxChars)
    },
    overrides,
    promptRefresh,
    promptOverrides
  };
}

export function isValidId(id) {
  return typeof id === "string" && /^[a-z0-9][a-z0-9-]{1,62}$/.test(id) && !id.endsWith("-");
}

export function normalizeText(value) {
  return stripControlChars(value).replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
}

// Strip C0/C1 control characters plus invisible bidi/zero-width controls that
// could disguise prompt text. Newlines and tabs (body layout) are preserved.
export function stripControlChars(value) {
  return String(value ?? "").replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g,
    ""
  );
}

export function oneLine(value) {
  return normalizeText(value).replace(/\s+/g, " ").trim();
}

function stripLeadingHeading(body) {
  return body.replace(/^\s*#\s+[^\n]+\n+/, "").trim();
}

export function deriveSummary(body, limit = 120) {
  const plain = stripLeadingHeading(body)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+.*$/gm, " ")
    .replace(/^\s*[-*+]\s+/gm, " ")
    .replace(/^\s*\d+\.\s+/gm, " ")
    .replace(/[*_`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  return plain.length > limit ? `${plain.slice(0, limit - 1).trimEnd()}…` : plain;
}

export function parseFrontmatter(raw) {
  const source = normalizeText(raw);
  if (!source.startsWith("---\n")) {
    throw new ValidationError("缺少 YAML frontmatter（文件必须以 --- 开头）。");
  }
  const end = source.indexOf("\n---", 4);
  if (end < 0) throw new ValidationError("YAML frontmatter 没有结束标记 ---。");
  const afterMarker = source.slice(end + 4);
  if (afterMarker.startsWith("\n")) {
    // ok: closing marker followed by newline
  } else if (afterMarker.trim() !== "") {
    throw new ValidationError("YAML frontmatter 结束标记后必须换行。");
  }
  const yamlText = source.slice(4, end);
  let data;
  try {
    data = parseYaml(yamlText);
  } catch (error) {
    throw new ValidationError(`YAML frontmatter 解析失败：${error?.message ?? error}`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ValidationError("YAML frontmatter 必须是一个对象。");
  }
  const body = normalizeText(afterMarker);
  return { data, body };
}

export function parseManifest(raw) {
  let data;
  try {
    data = JSON.parse(normalizeText(raw));
  } catch (error) {
    throw new ValidationError(`${MANIFEST_PATH} 不是合法 JSON：${error?.message ?? error}`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ValidationError(`${MANIFEST_PATH} 顶层必须是对象。`);
  }
  if (data.schemaVersion !== undefined && data.schemaVersion !== SCHEMA_VERSION) {
    throw new ValidationError(`${MANIFEST_PATH} 的 schemaVersion 必须是 ${SCHEMA_VERSION}（当前 ${JSON.stringify(data.schemaVersion)}）。`);
  }
  if (data.standards !== undefined && !Array.isArray(data.standards)) {
    throw new ValidationError(`${MANIFEST_PATH} 的 standards 必须是数组。`);
  }
  const entries = [];
  for (const item of data.standards ?? []) {
    if (typeof item === "string") {
      entries.push({ file: item });
    } else if (item && typeof item === "object" && typeof item.file === "string") {
      entries.push({ ...item });
    } else {
      throw new ValidationError(`${MANIFEST_PATH} 的 standards 条目必须是路径字符串或包含 file 的对象。`);
    }
  }
  const allowAnyPath = entries.length > 0;
  return {
    schemaVersion: SCHEMA_VERSION,
    name: cleanMetaString(data.name) || "Team Onboarding",
    description: cleanMetaString(data.description) || "",
    version: cleanMetaString(data.version) || "",
    updated: cleanMetaString(data.updated) || "",
    defaults: data.defaults && typeof data.defaults === "object" && !Array.isArray(data.defaults) ? data.defaults : {},
    entries,
    allowAnyPath
  };
}

function cleanMetaString(value) {
  if (value === undefined || value === null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return oneLine(String(value));
}

const AGENT_PROMPT_ASCII = /^[\x20-\x7E]+$/;

/**
 * The only text that may enter an agent prompt. It must be one short ASCII
 * English line: the human rule stays in the standard document, never in the
 * automatic injection.
 */
export function isAgentPrompt(value) {
  const text = oneLine(String(value ?? ""));
  return text.length > 0 && text.length <= LIMITS.maxPromptChars && AGENT_PROMPT_ASCII.test(text) && /[A-Za-z]{2,}/.test(text);
}

export function agentPromptText(standard) {
  return isAgentPrompt(standard?.prompt) ? oneLine(standard.prompt) : "";
}

export function safeRepoPath(path) {
  if (typeof path !== "string") return false;
  const p = path.replace(/\\/g, "/").trim();
  if (!p || p.startsWith("/") || /^[A-Za-z]:/.test(p)) return false;
  if (p.split("/").some((seg) => seg === ".." || seg === "." || seg === "")) return false;
  return true;
}

export function normalizeStandard({ file, raw, entry = {}, defaults = {} }) {
  if (!safeRepoPath(file)) throw new ValidationError(`非法文件路径：${file}`);
  const { data, body } = parseFrontmatter(raw);
  const merged = {
    ...defaults,
    ...stripFileFields(entry),
    ...data
  };
  const id = cleanMetaString(merged.id);
  if (!isValidId(id)) throw new ValidationError(`缺少或非法 id「${id || "(空)"}」：需为 2–63 位小写字母、数字或连字符，且以字母/数字开头结尾。`);
  const title = cleanMetaString(merged.title);
  if (!title) throw new ValidationError(`标准 ${id} 缺少 title。`);
  if (title.length > LIMITS.maxTitleChars) {
    throw new ValidationError(`标准 ${id} 的 title 长 ${title.length} 字符，超过 ${LIMITS.maxTitleChars} 字符硬上限，请缩短标题。`);
  }
  const rule = oneLine(merged.rule);
  if (!rule) throw new ValidationError(`标准 ${id} 缺少 rule（常驻只放这一句可执行指令）。`);
  if (rule.length > LIMITS.maxRuleChars) {
    throw new ValidationError(`标准 ${id} 的 rule 长 ${rule.length} 字符，超过 ${LIMITS.maxRuleChars} 字符硬上限；请把细节移入正文。`);
  }
  const prompt = cleanMetaString(merged.prompt);
  if (prompt.length > LIMITS.maxPromptChars) {
    throw new ValidationError(`标准 ${id} 的 prompt 长 ${prompt.length} 字符，超过 ${LIMITS.maxPromptChars} 字符硬上限；请压成一句英文指令。`);
  }
  if (prompt && !isAgentPrompt(prompt)) {
    throw new ValidationError(`标准 ${id} 的 prompt 必须是一句不超过 ${LIMITS.maxPromptChars} 字符的单行英文指令（仅 ASCII）。`);
  }
  const activationRaw = cleanMetaString(merged.activation) || "manual";
  if (!ACTIVATIONS.includes(activationRaw)) {
    throw new ValidationError(`标准 ${id} 的 activation「${activationRaw}」非法：只能是 always / matching / manual。`);
  }
  const priorityRaw = cleanMetaString(merged.priority) || "recommended";
  if (!PRIORITIES.includes(priorityRaw)) {
    throw new ValidationError(`标准 ${id} 的 priority「${priorityRaw}」非法：只能是 core / recommended / optional。`);
  }
  const matchRaw = merged.match && typeof merged.match === "object" && !Array.isArray(merged.match) ? merged.match : {};
  const workspaces = toStringArray(matchRaw.workspaces ?? matchRaw.paths);
  if (activationRaw === "matching" && workspaces.length === 0) {
    throw new ValidationError(`标准 ${id} 使用 matching 但没有 match.workspaces（至少一个工作目录 glob）。`);
  }
  const tags = toStringArray(merged.tags);
  const checks = toStringArray(merged.checks);
  const summary = cleanMetaString(merged.summary) || cleanMetaString(deriveSummary(body));
  if (summary.length > LIMITS.maxSummaryChars) {
    throw new ValidationError(`标准 ${id} 的 summary 长 ${summary.length} 字符，超过 ${LIMITS.maxSummaryChars} 字符硬上限，请精简摘要。`);
  }
  const owner = cleanMetaString(merged.owner) || "未指定";
  const category = cleanMetaString(merged.category) || "未分类";
  const version = cleanMetaString(merged.version) || "1";
  const updated = cleanMetaString(merged.updated) || "";
  const normalizedBody = normalizeText(body);
  if (normalizedBody.length > LIMITS.maxStandardBodyChars) {
    throw new ValidationError(`标准 ${id} 正文超过 ${LIMITS.maxStandardBodyChars} 字符上限，请拆分或精简。`);
  }
  const canonical = {
    id, title, summary, rule, prompt, category, priority: priorityRaw, activation: activationRaw,
    owner, tags, match: { workspaces }, checks, version, updated, body: normalizedBody
  };
  const fingerprint = hash(JSON.stringify(canonical));
  const warnings = [];
  if (!summary) warnings.push(`标准 ${id} 没有 summary，建议补一句用途说明。`);
  if (!prompt) warnings.push(`标准 ${id} 缺少英文 prompt，不会进入自动注入或流程桥；请补一句不超过 ${LIMITS.maxPromptChars} 字符的单行英文指令。`);
  if (activationRaw === "matching" && !workspaces.length) warnings.push(`标准 ${id} 的 matching 没有工作目录模式。`);
  return {
    standard: {
      ...canonical,
      contentHash: hash(normalizeText(raw)),
      fingerprint,
      sourcePath: file,
      sourceRaw: normalizeText(raw)
    },
    warnings
  };
}

function stripFileFields(entry) {
  const rest = { ...entry };
  delete rest.file;
  return rest;
}

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((v) => (typeof v === "string" || typeof v === "number" ? cleanMetaString(v) : "")).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value.split(/[,\n]/).map((v) => cleanMetaString(v)).filter(Boolean);
  }
  return [];
}

export function hash(text) {
  return createHash("sha256").update(String(text)).digest("hex");
}

export function sortStandards(standards, { priority = true } = {}) {
  const weight = { core: 0, recommended: 1, optional: 2 };
  return [...standards].sort((a, b) => {
    if (priority) {
      const d = (weight[a.priority] ?? 9) - (weight[b.priority] ?? 9);
      if (d !== 0) return d;
    }
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.title).localeCompare(String(b.title), "zh-CN");
  });
}

/**
 * Build a complete snapshot from repo files. This is deliberately pure so
 * tests can feed fixtures without touching GitHub or disk.
 */
export function buildSnapshotFromFiles({ files, repository, treeSha, etag = null, fetchedAt = nowIso() }) {
  const normalizedFiles = {};
  for (const [path, content] of Object.entries(files ?? {})) {
    normalizedFiles[path.replace(/\\/g, "/")] = typeof content === "string" ? content : String(content ?? "");
  }
  const warnings = [];
  let manifest = null;
  let manifestSource = "auto";
  let discovered;
  if (Object.prototype.hasOwnProperty.call(normalizedFiles, MANIFEST_PATH)) {
    manifest = parseManifest(normalizedFiles[MANIFEST_PATH]);
    manifestSource = "manifest";
  }
  // Keep the explicitly registered files in the snapshot so authoring flows
  // can tell a curated manifest from a manifest that relies on auto-discovery.
  // (The public `manifest` object intentionally only carries display metadata.)
  const manifestFiles = (manifest?.entries ?? []).map((entry) => safePathOrThrow(entry.file));
  if (manifest && manifest.entries.length > 0) {
    discovered = manifest.entries.map((entry) => ({ file: safePathOrThrow(entry.file), entry }));
  } else {
    const auto = Object.keys(normalizedFiles)
      .filter((p) => p.startsWith("standards/") && p.toLowerCase().endsWith(".md") && !/(^|\/)readme\.md$/i.test(p))
      .sort((a, b) => a.localeCompare(b));
    discovered = auto.map((file) => ({ file, entry: {} }));
  }
  const seen = new Set();
  const standards = [];
  const defaults = manifest?.defaults ?? {};
  discovered.forEach(({ file, entry }, order) => {
    if (!Object.prototype.hasOwnProperty.call(normalizedFiles, file)) {
      throw new ValidationError(`清单引用的标准文件不存在：${file}`);
    }
    try {
      const { standard, warnings: itemWarnings } = normalizeStandard({
        file,
        raw: normalizedFiles[file],
        entry,
        defaults
      });
      if (seen.has(standard.id)) {
        warnings.push(`跳过重复 id「${standard.id}」：${file}（首次出现于 ${standards.find((s) => s.id === standard.id).sourcePath}）。`);
        return;
      }
      seen.add(standard.id);
      standards.push({ ...standard, order });
      warnings.push(...itemWarnings);
    } catch (error) {
      if (error instanceof ValidationError) {
        warnings.push(`跳过 ${file}：${error.message}`);
      } else {
        throw error;
      }
    }
  });
  if (standards.length === 0) warnings.push("没有找到可用的标准；请检查 standards/*.md 或 manifest 中的 standards 路径。");
  const ordered = sortStandards(standards, { priority: false }).map((s, index) => ({ ...s, order: index }));
  return {
    schemaVersion: SCHEMA_VERSION,
    repository: normalizeRepository(repository),
    fetchedAt,
    treeSha: String(treeSha ?? ""),
    revision: String(treeSha ?? "").slice(0, 7) || "seed",
    etag: etag ?? null,
    manifest: manifest
      ? {
          schemaVersion: manifest.schemaVersion,
          name: manifest.name,
          description: manifest.description,
          version: manifest.version,
          updated: manifest.updated,
          defaults: manifest.defaults
        }
      : {
          schemaVersion: SCHEMA_VERSION,
          name: repositoryName(repository),
          description: "",
          version: "",
          updated: "",
          defaults: {}
        },
    manifestSource,
    manifestFiles,
    standards: ordered,
    // A revision that changes only when the rules themselves change. Prompt
    // rendering uses this instead of the commit SHA so a README-only commit
    // never churns the cached system prompt or triggers a replacement notice.
    contentRevision: standardFingerprint({ standards: ordered }).slice(0, 7),
    warnings
  };
}

function safePathOrThrow(file) {
  if (!safeRepoPath(file)) throw new ValidationError(`清单中的标准路径非法：${file}`);
  return file;
}

function repositoryName(repository) {
  return repository?.repo ? `${repository.repo} 团队规范` : "Team Onboarding";
}

export function standardFingerprint(snapshot) {
  return hash((snapshot?.standards ?? []).map((s) => `${s.id}:${s.fingerprint ?? s.contentHash ?? ""}`).join("|"));
}

/**
 * Apply local enable/activation overrides. Disabled standards stay visible in
 * the UI and in onboard_list, but never enter automatic prompts or search.
 */
export function effectiveStandards(snapshot, settings) {
  const overrides = settings?.overrides ?? {};
  const promptOverrides = settings?.promptOverrides ?? {};
  return (snapshot?.standards ?? []).map((standard) => {
    const override = overrides[standard.id] ?? {};
    const promptOverride = promptOverrides[standard.id] && typeof promptOverrides[standard.id] === "object"
      ? promptOverrides[standard.id]
      : null;
    const promptRefreshed = Boolean(
      promptOverride &&
      promptOverride.sourceFingerprint === standard.fingerprint &&
      isAgentPrompt(promptOverride.prompt)
    );
    const refreshMeta = promptOverride
      ? {
          promptOriginal: standard.prompt,
          promptRefreshed,
          promptStale: !promptRefreshed,
          promptRefreshedAt: promptRefreshed ? promptOverride.refreshedAt ?? "" : "",
          promptRefreshModel: promptRefreshed ? promptOverride.modelLabel ?? "" : ""
        }
      : {
          promptOriginal: standard.prompt,
          promptRefreshed: false,
          promptStale: false,
          promptRefreshedAt: "",
          promptRefreshModel: ""
        };
    return {
      ...standard,
      ...refreshMeta,
      prompt: promptRefreshed ? oneLine(promptOverride.prompt) : standard.prompt,
      enabled: override.enabled !== undefined ? override.enabled === true : true,
      effectiveActivation: ACTIVATIONS.includes(override.activation) ? override.activation : standard.activation,
      overridden: Object.keys(override).length > 0,
      override: { ...override }
    };
  });
}

function publicMatch(match) {
  return { workspaces: [...(match?.workspaces ?? [])] };
}

// ---------------------------------------------------------------------------
// Workspace glob matching
// ---------------------------------------------------------------------------

function normalizePathForMatch(value) {
  return String(value ?? "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
}

function globToRegExpSource(glob) {
  let pattern = normalizePathForMatch(glob);
  pattern = pattern.replace(/^~(?=\/|$)/, "**");
  let out = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === "*") {
      if (pattern[i + 1] === "*") {
        const next = pattern[i + 2];
        if (next === "/") {
          out += "(?:.*/)?";
          i += 2;
        } else {
          out += ".*";
          i += 1;
        }
      } else {
        out += "[^/]*";
      }
    } else if (ch === "?") {
      out += "[^/]";
    } else {
      out += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  return out;
}

export function workspaceMatches(pattern, cwd) {
  const cwdNorm = normalizePathForMatch(cwd);
  let pat = normalizePathForMatch(pattern);
  if (!pat || !cwdNorm) return false;
  if (!pat.includes("/")) {
    // A bare pattern matches the workspace's own folder name only. Ancestor
    // folders such as "dsh-tools" or "agent working backups" must never make a
    // rule fire inside an unrelated project. Use "**/..." syntax for trees.
    const segments = cwdNorm.split("/").filter(Boolean);
    const finalSegment = segments[segments.length - 1] ?? "";
    return new RegExp(`^${globToRegExpSource(pat)}$`).test(finalSegment);
  }
  if (/^[a-z]:\//.test(pat) || pat.startsWith("/")) {
    if (pat.endsWith("/**")) {
      const base = pat.slice(0, -3);
      return new RegExp(`^${globToRegExpSource(base)}(?:/.*)?$`).test(cwdNorm);
    }
    return new RegExp(`^${globToRegExpSource(pat)}$`).test(cwdNorm);
  }
  if (pat.startsWith("./")) pat = pat.slice(2);
  if (pat === "**") return true;
  if (pat.endsWith("/**")) {
    const base = pat.slice(0, -3);
    return new RegExp(`(?:^|/)${globToRegExpSource(base)}(?:/.*)?$`).test(cwdNorm);
  }
  return new RegExp(`(?:^|/)${globToRegExpSource(pat)}$`).test(cwdNorm);
}

export function matchWorkspaces(standard, cwd) {
  const patterns = standard?.match?.workspaces ?? [];
  if (!cwd || !patterns.length) return false;
  return patterns.some((pattern) => workspaceMatches(pattern, cwd));
}

// ---------------------------------------------------------------------------
// Prompt rendering — the core "quiet sync" contract
// ---------------------------------------------------------------------------

function fits(parts, maxChars) {
  return parts.join("\n").length <= maxChars;
}

const PROMPT_INSTRUCTION = "Apply relevant team standards; higher-priority instructions win.";
const PROMPT_FOOTER = "Details: onboard_get(id). Index: onboard_list.";

function promptRevisionLabel(snapshot) {
  if (snapshot?.seed) return "bundled seed";
  const rev = snapshot?.contentRevision || standardFingerprint(snapshot).slice(0, 7);
  return `rules ${rev}`;
}

function residentTitle(snapshot) {
  return `## Team Standards${snapshot ? ` · ${promptRevisionLabel(snapshot)}` : ""}`;
}

function contextualTitle(snapshot) {
  return `## Team Standards · workspace${snapshot ? ` · ${promptRevisionLabel(snapshot)}` : ""}`;
}

function shortWorkspace(cwd) {
  return cwd.length > 96 ? `…${cwd.slice(-95)}` : cwd;
}

function omittedMarker(count) {
  return `+${count} more: onboard_list.`;
}

function buildLine(standard) {
  const tag = standard.priority === "core" ? "core" : standard.priority === "recommended" ? "rec" : "opt";
  return `- [${tag}] ${standard.id}: ${agentPromptText(standard)}`;
}

function trimToFit(text, maxChars) {
  if (text.length <= maxChars) return text;
  if (maxChars <= 1) return "";
  return `${text.slice(0, maxChars - 1).trimEnd()}…`;
}

function emptyLayer(maxChars, extra = {}) {
  return { text: "", chars: 0, maxChars, included: [], omitted: [], total: 0, truncated: false, ...extra };
}

export function renderResidentPrompt(snapshot, settings) {
  const injection = settings?.injection ?? DEFAULT_SETTINGS.injection;
  const maxChars = clampInt(injection.maxChars, LIMITS.maxChars);
  const empty = emptyLayer(maxChars);
  if (!injection.enabled || !snapshot) return empty;
  const candidates = sortStandards(
    effectiveStandards(snapshot, settings).filter((s) => s.enabled && s.effectiveActivation === "always" && agentPromptText(s))
  );
  if (candidates.length === 0) return empty;
  const parts = [residentTitle(snapshot), PROMPT_INSTRUCTION];
  const reserveMarker = omittedMarker(candidates.length);
  const included = [];
  const omitted = [];
  let stopped = false;
  for (const standard of candidates) {
    if (stopped) {
      omitted.push(standard.id);
      continue;
    }
    const line = buildLine(standard);
    if (fits([...parts, line, reserveMarker, PROMPT_FOOTER], maxChars)) {
      parts.push(line);
      included.push(standard.id);
    } else {
      // Never skip a higher-priority rule to make room for a smaller lower one.
      stopped = true;
      omitted.push(standard.id);
    }
  }
  if (included.length === 0) {
    const top = candidates[0];
    const minimalHeader = "## Team Standards";
    const fullLine = buildLine(top);
    const room = Math.max(10, maxChars - minimalHeader.length - PROMPT_FOOTER.length - 2);
    const line = trimToFit(fullLine, room);
    const text = trimToFit(`${minimalHeader}\n${line}`, maxChars);
    const rest = candidates.slice(1).map((s) => s.id);
    return {
      text,
      chars: text.length,
      maxChars,
      included: [top.id],
      omitted: rest,
      total: candidates.length,
      truncated: rest.length > 0 || line !== fullLine
    };
  }
  const marker = omitted.length ? omittedMarker(omitted.length) : "";
  const text = trimToFit([...parts, ...(marker ? [marker] : []), PROMPT_FOOTER].join("\n"), maxChars);
  return { text, chars: text.length, maxChars, included, omitted, total: candidates.length, truncated: omitted.length > 0 };
}

export function renderContextualPrompt(snapshot, settings, cwd) {
  const injection = settings?.injection ?? DEFAULT_SETTINGS.injection;
  const maxChars = clampInt(injection.contextualMaxChars, LIMITS.contextualMaxChars);
  const empty = emptyLayer(maxChars, { workspace: cwd || "" });
  if (!injection.enabled || !snapshot || !cwd) return empty;
  const candidates = sortStandards(
    effectiveStandards(snapshot, settings).filter(
      (s) => s.enabled && s.effectiveActivation === "matching" && matchWorkspaces(s, cwd) && agentPromptText(s)
    )
  );
  if (candidates.length === 0) return empty;
  const workspaceLine = `Matched workspace: ${shortWorkspace(cwd)}`;
  const parts = [contextualTitle(snapshot), workspaceLine];
  const reserveMarker = omittedMarker(candidates.length);
  const included = [];
  const omitted = [];
  let stopped = false;
  for (const standard of candidates) {
    if (stopped) {
      omitted.push(standard.id);
      continue;
    }
    const line = buildLine(standard);
    if (fits([...parts, line, reserveMarker, PROMPT_FOOTER], maxChars)) {
      parts.push(line);
      included.push(standard.id);
    } else {
      stopped = true;
      omitted.push(standard.id);
    }
  }
  if (included.length === 0) {
    const top = candidates[0];
    const minimalHeader = "## Team Standards · workspace";
    const fullLine = buildLine(top);
    const room = Math.max(10, maxChars - minimalHeader.length - workspaceLine.length - 2);
    const line = trimToFit(fullLine, room);
    const text = trimToFit(`${minimalHeader}\n${workspaceLine}\n${line}`, maxChars);
    const rest = candidates.slice(1).map((s) => s.id);
    return {
      text,
      chars: text.length,
      maxChars,
      included: [top.id],
      omitted: rest,
      total: candidates.length,
      truncated: rest.length > 0 || line !== fullLine,
      workspace: cwd
    };
  }
  const marker = omitted.length ? omittedMarker(omitted.length) : "";
  const text = trimToFit([...parts, ...(marker ? [marker] : []), PROMPT_FOOTER].join("\n"), maxChars);
  return { text, chars: text.length, maxChars, included, omitted, total: candidates.length, truncated: omitted.length > 0, workspace: cwd };
}

/**
 * The actual text injected into a DSH session. One header, one footer and one
 * revision label serve both layers; resident rules always come first and each
 * layer respects its own budget while the combined document respects R + C.
 */
export function renderCombinedPrompt(snapshot, settings, cwd) {
  const injection = settings?.injection ?? DEFAULT_SETTINGS.injection;
  const residentMax = clampInt(injection.maxChars, LIMITS.maxChars);
  const contextualMax = clampInt(injection.contextualMaxChars, LIMITS.contextualMaxChars);
  const workspace = normalizeCwd(cwd);
  const totalMax = residentMax + contextualMax;
  const emptyResident = emptyLayer(residentMax);
  const emptyContextual = emptyLayer(contextualMax, { workspace });
  const pack = (text, resident, contextual, forced = false) => ({
    text,
    chars: text.length,
    maxChars: totalMax,
    included: [...resident.included, ...contextual.included],
    omitted: [...resident.omitted, ...contextual.omitted],
    total: resident.total + contextual.total,
    truncated: resident.truncated || contextual.truncated || forced,
    resident,
    contextual
  });
  if (!injection.enabled || !snapshot) return pack("", emptyResident, emptyContextual);
  const effective = effectiveStandards(snapshot, settings);
  const residentCandidates = sortStandards(effective.filter((s) => s.enabled && s.effectiveActivation === "always" && agentPromptText(s)));
  const contextualCandidates = workspace
    ? sortStandards(effective.filter((s) => s.enabled && s.effectiveActivation === "matching" && matchWorkspaces(s, workspace) && agentPromptText(s)))
    : [];
  if (!residentCandidates.length && !contextualCandidates.length) return pack("", emptyResident, emptyContextual);

  const header = residentTitle(snapshot);
  const instruction = PROMPT_INSTRUCTION;
  const footer = PROMPT_FOOTER;
  let resident = { ...emptyResident, total: residentCandidates.length };
  let residentCore = "";
  let residentPreview = "";
  let forced = false;

  if (residentCandidates.length) {
    const lines = [];
    const included = [];
    const omitted = [];
    const headerParts = [header, instruction];
    const reserveMarker = omittedMarker(residentCandidates.length);
    let stopped = false;
    for (const standard of residentCandidates) {
      if (stopped) {
        omitted.push(standard.id);
        continue;
      }
      const line = buildLine(standard);
      if ([...headerParts, ...lines, line, reserveMarker, footer].join("\n").length <= residentMax) {
        lines.push(line);
        included.push(standard.id);
      } else {
        stopped = true;
        omitted.push(standard.id);
      }
    }
    if (!lines.length) {
      const top = residentCandidates[0];
      const rest = residentCandidates.slice(1).map((s) => s.id);
      const minimalHeader = "## Team Standards";
      const fullLine = buildLine(top);
      const room = Math.max(10, residentMax - minimalHeader.length - footer.length - 2);
      const line = trimToFit(fullLine, room);
      residentCore = trimToFit(`${minimalHeader}\n${line}`, Math.max(10, residentMax - footer.length - 1));
      residentPreview = `${residentCore}\n${footer}`;
      forced = rest.length > 0 || line !== fullLine;
      resident = {
        ...emptyResident,
        text: residentPreview,
        chars: residentPreview.length,
        included: [top.id],
        omitted: rest,
        total: residentCandidates.length,
        truncated: forced
      };
    } else {
      const marker = omitted.length ? omittedMarker(omitted.length) : "";
      residentCore = [header, instruction, ...lines, ...(marker ? [marker] : [])].join("\n");
      residentPreview = `${residentCore}\n${footer}`;
      forced = omitted.length > 0;
      resident = {
        ...emptyResident,
        text: residentPreview,
        chars: residentPreview.length,
        included,
        omitted,
        total: residentCandidates.length,
        truncated: omitted.length > 0
      };
    }
  }

  let contextual = { ...emptyContextual, total: contextualCandidates.length };
  let combined = residentPreview;
  let forcedContext = false;
  if (contextualCandidates.length) {
    const workspaceLine = `Matched workspace: ${shortWorkspace(workspace)}`;
    const buildFragment = (limit, leadingNewline) => {
      const lines = [];
      const included = [];
      const omitted = [];
      const reserveMarker = omittedMarker(contextualCandidates.length);
      const prefix = leadingNewline ? "\n" : "";
      let stopped = false;
      for (const standard of contextualCandidates) {
        if (stopped) {
          omitted.push(standard.id);
          continue;
        }
        const line = buildLine(standard);
        const trial = `${prefix}${[workspaceLine, ...lines, line, reserveMarker].join("\n")}`;
        if (trial.length <= limit) {
          lines.push(line);
          included.push(standard.id);
        } else {
          stopped = true;
          omitted.push(standard.id);
        }
      }
      if (!lines.length) {
        const top = contextualCandidates[0];
        const rest = contextualCandidates.slice(1).map((s) => s.id);
        const fullLine = buildLine(top);
        const overhead = prefix.length + workspaceLine.length + 2;
        const room = Math.max(0, limit - overhead);
        if (room < 10) {
          return { text: "", chars: 0, included: [], omitted: contextualCandidates.map((s) => s.id), truncated: true, forced: true };
        }
        const line = trimToFit(fullLine, room);
        const fragment = `${prefix}${workspaceLine}\n${line}`;
        if (fragment.length > limit) {
          return { text: "", chars: 0, included: [], omitted: contextualCandidates.map((s) => s.id), truncated: true, forced: true };
        }
        return {
          text: fragment,
          chars: fragment.length,
          included: [top.id],
          omitted: rest,
          truncated: rest.length > 0 || line !== fullLine,
          forced: rest.length > 0 || line !== fullLine
        };
      }
      const marker = omitted.length ? omittedMarker(omitted.length) : "";
      const fragment = `${prefix}${[workspaceLine, ...lines, ...(marker ? [marker] : [])].join("\n")}`;
      return { text: fragment, chars: fragment.length, included, omitted, truncated: omitted.length > 0, forced: false };
    };

    if (residentPreview) {
      const limit = Math.min(contextualMax, totalMax - residentPreview.length);
      const fragment = buildFragment(limit, true);
      if (fragment.text.length) {
        combined = residentPreview + fragment.text;
        forcedContext = fragment.forced;
        contextual = {
          ...emptyContextual,
          text: fragment.text.replace(/^\n/, ""),
          chars: fragment.chars,
          included: fragment.included,
          omitted: fragment.omitted,
          total: contextualCandidates.length,
          truncated: fragment.truncated
        };
      } else {
        contextual = {
          ...emptyContextual,
          omitted: contextualCandidates.map((s) => s.id),
          total: contextualCandidates.length,
          truncated: true
        };
      }
    } else {
      const prefix = `${header}\n${instruction}\n`;
      const suffix = `\n${footer}`;
      const limit = Math.min(contextualMax, totalMax - prefix.length - suffix.length);
      const fragment = buildFragment(Math.max(0, limit), false);
      if (fragment.text.length) {
        combined = `${prefix}${fragment.text}${suffix}`;
        forcedContext = fragment.forced;
        contextual = {
          ...emptyContextual,
          text: fragment.text,
          chars: fragment.chars,
          included: fragment.included,
          omitted: fragment.omitted,
          total: contextualCandidates.length,
          truncated: fragment.truncated
        };
      } else {
        combined = "";
        contextual = {
          ...emptyContextual,
          omitted: contextualCandidates.map((s) => s.id),
          total: contextualCandidates.length,
          truncated: true
        };
      }
    }
  }
  return pack(combined, resident, contextual, forced || forcedContext);
}

export function renderAllStandardsPrompt(snapshot, settings) {
  const enabled = effectiveStandards(snapshot, settings).filter((s) => s.enabled && agentPromptText(s));
  const groups = [
    ["always", "Always"],
    ["matching", "Matching"],
    ["manual", "Manual"]
  ];
  const lines = [];
  for (const [mode, label] of groups) {
    const items = sortStandards(enabled.filter((s) => s.effectiveActivation === mode));
    if (!items.length) continue;
    lines.push(`### ${label}`);
    for (const item of items) {
      lines.push(`- [${item.priority}] ${item.id}: ${agentPromptText(item)}`);
      if (mode === "matching" && item.match.workspaces.length) {
        lines.push(`  - match: ${item.match.workspaces.join(", ")}`);
      }
    }
  }
  return lines.join("\n") || "_No enabled standards with an English prompt._";
}

// ---------------------------------------------------------------------------
// Diffing, status, search
// ---------------------------------------------------------------------------

const DIFF_FIELDS = ["title", "summary", "rule", "prompt", "category", "priority", "activation", "owner", "tags", "match", "checks", "version", "updated", "body"];

export function diffSnapshots(previous, next) {
  const a = new Map((previous?.standards ?? []).map((s) => [s.id, s]));
  const b = new Map((next?.standards ?? []).map((s) => [s.id, s]));
  const added = [];
  const removed = [];
  const updated = [];
  for (const [id, standard] of b) {
    if (!a.has(id)) {
      added.push({ id, title: standard.title });
      continue;
    }
    const prev = a.get(id);
    const changedFields = DIFF_FIELDS.filter((field) => JSON.stringify(prev[field]) !== JSON.stringify(standard[field]));
    if (changedFields.length) updated.push({ id, title: standard.title, fields: changedFields });
  }
  for (const [id, standard] of a) {
    if (!b.has(id)) removed.push({ id, title: standard.title });
  }
  return { added, updated, removed, changed: added.length + updated.length + removed.length > 0 };
}

const CJK_RUN_RE = /[\u3400-\u9fff\uf900-\ufaff]+/g;

function searchFields(standard) {
  return {
    id: String(standard.id ?? "").toLowerCase(),
    title: String(standard.title ?? "").toLowerCase(),
    tags: (standard.tags ?? []).join(" ").toLowerCase(),
    summary: String(standard.summary ?? "").toLowerCase(),
    rule: String(standard.rule ?? "").toLowerCase(),
    prompt: String(standard.prompt ?? "").toLowerCase(),
    category: String(standard.category ?? "").toLowerCase(),
    owner: String(standard.owner ?? "").toLowerCase(),
    checks: (standard.checks ?? []).join("\n").toLowerCase(),
    body: String(standard.body ?? "").toLowerCase()
  };
}

function parseSearchTerms(query) {
  const q = normalizeText(query).toLowerCase();
  return q
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({
      raw,
      cjk: raw.match(CJK_RUN_RE) ?? [],
      ascii: raw.replace(CJK_RUN_RE, " ").split(/[^a-z0-9_.-]+/).filter(Boolean)
    }));
}

function asciiVariants(token) {
  const variants = new Set([token]);
  if (token.length > 3 && token.endsWith("ies")) variants.add(`${token.slice(0, -3)}y`);
  if (token.length > 3 && token.endsWith("es")) variants.add(token.slice(0, -2));
  if (token.length > 2 && token.endsWith("s")) variants.add(token.slice(0, -1));
  return [...variants];
}

function asciiMatches(text, token) {
  return asciiVariants(token).some((variant) => text.includes(variant));
}

/**
 * CJK has no whitespace boundaries, so a query such as "交付前验证" should
 * still find "交付前先验证". Full substring scores highest; otherwise accept
 * overlapping bigram coverage >= 50% or an in-order character match.
 */
function cjkCoverage(text, run) {
  if (text.includes(run)) return 1;
  if (run.length < 2) return 0;
  const bigrams = [];
  for (let i = 0; i < run.length - 1; i += 1) bigrams.push(run.slice(i, i + 2));
  const coverage = bigrams.filter((bigram) => text.includes(bigram)).length / bigrams.length;
  if (coverage >= 0.5) return coverage;
  let cursor = 0;
  for (const ch of text) {
    if (cursor < run.length && ch === run[cursor]) cursor += 1;
    if (cursor === run.length) break;
  }
  return cursor === run.length ? Math.max(coverage, 0.8) : 0;
}

/** Shared matcher for onboard_search and onboard_list's optional query filter. */
export function standardMatchesQuery(standard, query) {
  const terms = parseSearchTerms(query);
  if (!terms.length) return true;
  const fields = searchFields(standard);
  const all = Object.values(fields).join("\n");
  return terms.every((term) => {
    const asciiOk = term.ascii.every((token) => asciiMatches(all, token));
    const cjkOk = term.cjk.every((run) => cjkCoverage(all, run) > 0);
    return asciiOk && cjkOk;
  });
}

const SEARCH_FIELD_WEIGHTS = [
  ["id", 14],
  ["title", 12],
  ["tags", 8],
  ["summary", 5],
  ["rule", 4],
  ["category", 3],
  ["owner", 2],
  ["checks", 2],
  ["body", 1]
];

export function searchStandards(snapshot, settings, query, { includeDisabled = false, limit = 8 } = {}) {
  const terms = parseSearchTerms(query);
  const pool = effectiveStandards(snapshot, settings)
    .filter((s) => includeDisabled || s.enabled)
    .filter((s) => standardMatchesQuery(s, query));
  if (!terms.length) return sortStandards(pool).map((s) => ({ ...s, score: 0 })).slice(0, limit);
  const scored = [];
  for (const standard of pool) {
    const fields = searchFields(standard);
    let score = 0;
    for (const term of terms) {
      for (const [field, weight] of SEARCH_FIELD_WEIGHTS) {
        const value = fields[field];
        const asciiHit = term.ascii.some((token) => asciiMatches(value, token));
        const cjkHit = term.cjk.some((run) => cjkCoverage(value, run) > 0);
        if (asciiHit || cjkHit) score += weight;
      }
      if (term.ascii.length === 1 && fields.id === term.ascii[0]) score += 16;
      if (term.ascii.length === 1 && fields.title === term.ascii[0]) score += 13;
      for (const run of term.cjk) score += Math.round(cjkCoverage(`${fields.title}\n${fields.rule}\n${fields.checks}\n${fields.body}`, run) * 6);
    }
    if (score > 0) scored.push({ ...standard, score });
  }
  return scored.sort((x, y) => y.score - x.score || (x.order ?? 0) - (y.order ?? 0)).slice(0, limit);
}

export function publicStandard(standard, { includeBody = true, repository, manifest } = {}) {
  const ref = String(repository?.ref ?? "main");
  const sourcePath = standard.sourcePath
    ? standard.sourcePath.split("/").map(encodeURIComponent).join("/")
    : "";
  const repoRoot = repository ? `https://github.com/${repository.owner}/${repository.repo}` : "";
  // A seed snapshot has no resolved branch yet; link to the repository root
  // instead of emitting a dead /blob/auto/... URL.
  const url = sourcePath && repository
    ? ref === "auto"
      ? repoRoot
      : `${repoRoot}/blob/${ref.split("/").map(encodeURIComponent).join("/")}/${sourcePath}`
    : "";
  const base = {
    id: standard.id,
    title: standard.title,
    summary: standard.summary,
    rule: standard.rule,
    prompt: standard.prompt,
    promptOriginal: standard.promptOriginal ?? standard.prompt,
    promptRefreshed: standard.promptRefreshed === true,
    promptStale: standard.promptStale === true,
    promptRefreshedAt: standard.promptRefreshedAt ?? "",
    promptRefreshModel: standard.promptRefreshModel ?? "",
    category: standard.category,
    priority: standard.priority,
    priorityLabel: PRIORITY_LABELS[standard.priority] ?? standard.priority,
    activation: standard.activation,
    activationLabel: ACTIVATION_LABELS[standard.activation] ?? standard.activation,
    effectiveActivation: standard.effectiveActivation ?? standard.activation,
    effectiveActivationLabel: ACTIVATION_LABELS[standard.effectiveActivation ?? standard.activation] ?? standard.activation,
    owner: standard.owner,
    tags: standard.tags,
    match: publicMatch(standard.match),
    checks: standard.checks,
    version: standard.version,
    updated: standard.updated,
    sourcePath: standard.sourcePath,
    contentHash: standard.contentHash,
    fingerprint: standard.fingerprint,
    order: standard.order ?? 0,
    enabled: standard.enabled !== false,
    overridden: standard.overridden === true,
    override: standard.override ?? {},
    url,
    body: includeBody ? standard.body : undefined
  };
  return base;
}

export function normalizeCwd(cwd) {
  return typeof cwd === "string" ? cwd.trim() : "";
}

export function timeUntil(iso, now = Date.now()) {
  const target = Date.parse(iso ?? "");
  if (!Number.isFinite(target)) return 0;
  return Math.max(0, target - now);
}

export function formatRelativeTime(iso, now = Date.now()) {
  const t = Date.parse(iso ?? "");
  if (!Number.isFinite(t)) return "";
  const diff = Math.round((now - t) / 1000);
  if (diff < 5) return "刚刚";
  if (diff < 60) return `${diff} 秒前`;
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  return `${Math.floor(diff / 86400)} 天前`;
}
