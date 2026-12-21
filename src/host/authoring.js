// Onboard Sync — Authoring Studio domain logic (v5).
// Drafts are deliberately forgiving so developers can save half-finished work;
// validation is strict only when it is time to turn a draft into a real file
// and a reviewable pull request. Nothing here talks to GitHub or the disk.
import { createHash } from "node:crypto";
import {
  ACTIVATIONS,
  LIMITS,
  MANIFEST_PATH,
  PRIORITIES,
  hash,
  isAgentPrompt,
  isValidId,
  normalizeStandard,
  normalizeSettings,
  renderResidentPrompt,
  nowIso
} from "./core.js";

export const DRAFT_LIMITS = Object.freeze({
  maxDrafts: 20,
  descriptionChars: 3000,
  ownerChars: 80,
  categoryChars: 60,
  versionChars: 24,
  tags: 12,
  tagChars: 32,
  workspaces: 24,
  workspaceChars: 160,
  checks: 24,
  checkChars: 180
});

// `readme` is skipped by auto-discovery, so a standard with that id would
// silently never reach the context in auto-discovered repositories. Windows
// device names cannot be checked out on Windows at all. The plugin's own ids
// would shadow `onboard_get`/`onboard_list` lookups and make the team rule
// look like a built-in tool. `index` is intentionally NOT reserved: it is a
// harmless file name in both manifest and auto-discovery modes.
const WINDOWS_DEVICE_NAMES = Object.freeze([
  "con", "prn", "aux", "nul",
  ...Array.from({ length: 9 }, (_, index) => `com${index + 1}`),
  ...Array.from({ length: 9 }, (_, index) => `lpt${index + 1}`)
]);
export const RESERVED_DRAFT_IDS = Object.freeze([
  "onboard",
  "onboard-sync",
  "team-onboarding",
  "readme",
  ...WINDOWS_DEVICE_NAMES
]);

const CONTENT_FIELDS = [
  "id",
  "title",
  "summary",
  "category",
  "priority",
  "activation",
  "owner",
  "tags",
  "workspaces",
  "checks",
  "rule",
  "prompt",
  "version",
  "body"
];

function cleanLine(value, max = 500) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanList(value, { maxItems, maxChars, split }) {
  let source;
  if (Array.isArray(value)) source = value;
  else if (typeof value === "string") source = value.split(split);
  else source = [];
  const out = [];
  const seen = new Set();
  for (const item of source) {
    if (typeof item !== "string" && typeof item !== "number") continue;
    const line = cleanLine(item, maxChars);
    if (!line || seen.has(line)) continue;
    seen.add(line);
    out.push(line);
    if (out.length >= maxItems) break;
  }
  return out;
}

function cleanBody(value) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, LIMITS.maxStandardBodyChars)
    .replace(/\s+$/, "");
}

function safeSourcePath(value) {
  const raw = cleanLine(value, 300).replace(/\\/g, "/");
  if (!raw) return "";
  if (!/^standards\/[A-Za-z0-9._/-]+\.md$/i.test(raw)) return "";
  if (raw.split("/").some((segment) => segment === "." || segment === "..")) return "";
  return raw;
}

export function sanitizeDraftFields(input = {}) {
  const raw = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const activation = ACTIVATIONS.includes(raw.activation) ? raw.activation : "manual";
  const priority = PRIORITIES.includes(raw.priority) ? raw.priority : "recommended";
  return {
    id: cleanLine(raw.id, 64).toLowerCase(),
    title: cleanLine(raw.title, LIMITS.maxTitleChars),
    summary: cleanLine(raw.summary, LIMITS.maxSummaryChars),
    category: cleanLine(raw.category, DRAFT_LIMITS.categoryChars),
    priority,
    activation,
    owner: cleanLine(raw.owner, DRAFT_LIMITS.ownerChars),
    tags: cleanList(raw.tags, { maxItems: DRAFT_LIMITS.tags, maxChars: DRAFT_LIMITS.tagChars, split: /[,，\n]/ }),
    workspaces: cleanList(raw.workspaces, { maxItems: DRAFT_LIMITS.workspaces, maxChars: DRAFT_LIMITS.workspaceChars, split: /\r?\n/ }),
    checks: cleanList(raw.checks, { maxItems: DRAFT_LIMITS.checks, maxChars: DRAFT_LIMITS.checkChars, split: /\r?\n/ }),
    rule: cleanLine(raw.rule, LIMITS.maxRuleChars),
    prompt: cleanLine(raw.prompt, 400),
    version: cleanLine(raw.version, DRAFT_LIMITS.versionChars),
    body: cleanBody(raw.body),
    sourcePath: safeSourcePath(raw.sourcePath)
  };
}

export function publicContent(draft) {
  const out = {};
  for (const field of CONTENT_FIELDS) out[field] = draft[field];
  out.sourcePath = draft.sourcePath || "";
  return out;
}

export function draftFingerprint(draft) {
  // A draft's identity (sourcePath, localId, timestamps, proposal metadata) is
  // host-owned and is not part of what a reviewer would see as a content edit.
  const content = {};
  for (const field of CONTENT_FIELDS) content[field] = draft?.[field];
  return hash(JSON.stringify(content));
}

function quote(value) {
  return JSON.stringify(String(value));
}

function arrayBlock(key, values) {
  if (!values.length) return [`${key}: []`];
  return [`${key}:`, ...values.map((item) => `  - ${quote(item)}`)];
}

/**
 * Serialize a draft into the same Markdown + YAML format the repository uses.
 * Scalars are JSON-quoted so colons, quotes and leading hyphens always survive
 * the round-trip through the YAML parser.
 */
export function buildStandardMarkdown(input, { date = new Date().toISOString().slice(0, 10) } = {}) {
  const d = sanitizeDraftFields(input);
  const lines = [
    "---",
    `id: ${quote(d.id)}`,
    `title: ${quote(d.title)}`,
    `summary: ${quote(d.summary)}`,
    `category: ${quote(d.category)}`,
    `priority: ${quote(d.priority)}`,
    `activation: ${quote(d.activation)}`,
    `owner: ${quote(d.owner || "未指定")}`,
    `version: ${quote(d.version || "1")}`,
    `updated: ${quote(date)}`,
    ...arrayBlock("tags", d.tags),
    "match:",
    ...(d.workspaces.length
      ? ["  workspaces:", ...d.workspaces.map((pattern) => `    - ${quote(pattern)}`)]
      : ["  workspaces: []"]),
    ...arrayBlock("checks", d.checks),
    `rule: ${quote(d.rule)}`,
    `prompt: ${quote(d.prompt)}`,
    "---",
    ""
  ].join("\n");
  const body = d.body.trim();
  return body ? `${lines}\n${body}\n` : `${lines}\n`;
}

function fail(field, message) {
  const error = new Error(message);
  error.field = field;
  return error;
}

/**
 * Decide where a draft would live and how it relates to the current standards.
 * A sourcePath is honoured only if it belongs to a standard in the current
 * snapshot, so a stale or tampered draft can never be used to overwrite an
 * arbitrary repository path.
 */
export function resolveDraftTarget(input, existingStandards = []) {
  const d = sanitizeDraftFields(input);
  const list = Array.isArray(existingStandards) ? existingStandards : [];
  const existing = list.find((item) => item.id === d.id) || null;
  const byPath = d.sourcePath ? list.find((item) => item.sourcePath === d.sourcePath) || null : null;

  if (existing && d.sourcePath && existing.sourcePath !== d.sourcePath) {
    throw fail("id", `id「${d.id}」已被另一篇规范占用（${existing.sourcePath}）。请换一个 id，或从规范库打开原规范进行编辑。`);
  }
  if (existing) {
    if (!d.sourcePath) {
      throw fail("id", `id「${d.id}」已被仓库中的 ${existing.sourcePath} 占用。请换一个 id；若要修订现有规范，请从规范库中打开它再编辑。`);
    }
    return { targetPath: existing.sourcePath, action: "update", baseExisting: existing };
  }
  if (byPath) {
    return { targetPath: byPath.sourcePath, action: "rename", baseExisting: byPath };
  }
  if (d.sourcePath) {
    throw fail("sourcePath", "草稿关联的源规范已不在当前快照中（可能已被重命名或删除）。请刷新同步后重试，或在规范库中重新打开。");
  }
  return { targetPath: `standards/${d.id}.md`, action: "create", baseExisting: null };
}

/**
 * Validate a draft without side effects. Field-level errors are shaped for the
 * studio form; warnings never block saving or submitting.
 */
export function validateDraft(
  input,
  { existingStandards = [], now = new Date(), settings = null, snapshot = null } = {}
) {
  const draft = sanitizeDraftFields(input);
  const errors = [];
  const warnings = [];
  const addError = (field, message) => errors.push({ field, message });
  const addWarning = (field, message) => warnings.push({ field, message });

  if (!draft.id) addError("id", "请填写规范 id（2–63 位小写字母、数字或连字符）。");
  else if (!isValidId(draft.id)) addError("id", "id 只能包含小写字母、数字和连字符，长度 2–63，且以字母或数字开头、结尾。");
  else if (RESERVED_DRAFT_IDS.includes(draft.id)) {
    const reason = draft.id === "readme"
      ? "「readme」是保留文件名：自动扫描模式会跳过 standards/readme.md，这条规则不会进入团队上下文。"
      : WINDOWS_DEVICE_NAMES.includes(draft.id)
        ? `id「${draft.id}」是 Windows 保留设备名，检出仓库时无法创建同名文件。`
        : `id「${draft.id}」已被插件自身的工具/提示词分区保留，会遮蔽内置工具或提示词分区。`;
    addError("id", `${reason}请换一个 id（例如 ${draft.id}-guide）。`);
  }
  if (!draft.title) addError("title", "请填写规范标题（title）。");
  if (!draft.rule) addError("rule", "请写一句可执行的常驻规则（rule）。细节请放进正文，避免把提示词堆成山。");
  if (!draft.prompt) addError("prompt", "请写一句给 agent 的英文 prompt（≤160 字符，单行）。自动注入与流程桥只发送这一句。");
  else if (draft.prompt.length > LIMITS.maxPromptChars) addError("prompt", `英文 prompt 长 ${draft.prompt.length} 字符，超过 ${LIMITS.maxPromptChars} 字符上限；请压成一句可执行的英文指令。`);
  else if (!isAgentPrompt(draft.prompt)) addError("prompt", "prompt 必须是一句英文指令（仅 ASCII 字符），只写动作与验收条件，不要写中文或复述整篇文档。");
  if (draft.activation === "matching" && draft.workspaces.length === 0) {
    addError("workspaces", "激活方式为「项目触发」时，至少填写一个工作目录 glob（例如 **/*.sql）。");
  }

  let target = null;
  if (!errors.length) {
    try {
      target = resolveDraftTarget(draft, existingStandards);
    } catch (error) {
      addError(error.field || "general", error.message);
    }
  }

  let markdown = null;
  let standard = null;
  const today = now.toISOString().slice(0, 10);
  if (target) {
    const base = target.baseExisting;
    try {
      // Compare semantics with the remote copy using its own "updated" date,
      // so an unchanged draft cannot masquerade as a fresh revision.
      const probeRaw = buildStandardMarkdown(draft, { date: base ? base.updated || "" : today });
      const probe = normalizeStandard({ file: target.targetPath, raw: probeRaw });
      if (base && probe.standard.fingerprint === base.fingerprint) {
        addError("general", "内容与当前线上规范完全一致，无需提交 PR。可以修改内容，或直接关闭草稿。");
      } else {
        markdown = buildStandardMarkdown(draft, { date: today });
        standard = normalizeStandard({ file: target.targetPath, raw: markdown }).standard;
        for (const warning of probe.warnings) addWarning("general", warning);
      }
    } catch (error) {
      addError("general", error?.message || "规范内容无法通过格式校验。");
    }
  }

  // Simulate the real resident prompt with the candidate standard inserted.
  // This runs the same renderer the DSH prompt section uses, so a green
  // "发布体检" is a statement about the actual injection budget: a new or
  // edited `always` rule must fit *and* must not silently evict a peer.
  let budget = null;
  if (standard && draft.activation === "always") {
    const baseSettings = normalizeSettings(settings && typeof settings === "object" ? settings : {});
    const baseSnapshot =
      snapshot && Array.isArray(snapshot.standards) ? snapshot : { standards: existingStandards };
    // Author intent wins over a local override that hid this draft's id in
    // the baseline: we are checking what the repository rule will do.
    const overrides = { ...baseSettings.overrides };
    delete overrides[draft.id];
    const budgetSettings = {
      ...baseSettings,
      overrides,
      injection: { ...baseSettings.injection, enabled: true }
    };
    const baseline = renderResidentPrompt(baseSnapshot, budgetSettings);
    const others = baseSnapshot.standards.filter(
      (item) => item.id !== draft.id && (!target?.baseExisting || item.id !== target.baseExisting.id)
    );
    // Mirror the order a merged rule actually gets in buildSnapshotFromFiles:
    // updates keep their slot; a new rule is appended to an explicit manifest,
    // while auto-discovery inserts it by path. Without this, an order-less
    // candidate sorts to the head of its priority group and can turn a rule
    // that will really be omitted into a false "fits" verdict.
    let candidateOrder;
    if (target?.baseExisting) {
      candidateOrder = target.baseExisting.order ?? 0;
    } else if (
      baseSnapshot.manifestSource === "manifest" &&
      (baseSnapshot.manifestFiles?.length ?? 0) > 0
    ) {
      candidateOrder = others.length;
    } else {
      const targetPath = target?.targetPath || `standards/${draft.id}.md`;
      candidateOrder = others.filter((item) => String(item.sourcePath || "").localeCompare(targetPath) < 0).length;
    }
    const candidateStandard = { ...standard, order: candidateOrder };
    const candidate = renderResidentPrompt(
      { ...baseSnapshot, standards: [...others, candidateStandard] },
      budgetSettings
    );
    const baselineMapped = baseline.included.map((id) =>
      target?.baseExisting && id === target.baseExisting.id ? draft.id : id
    );
    const evicted = baselineMapped.filter((id) => !candidate.included.includes(id));
    const selfIncluded = candidate.included.includes(draft.id);
    budget = {
      maxChars: candidate.maxChars,
      baselineChars: baseline.chars,
      baselineIncluded: baseline.included,
      baselineOmitted: baseline.omitted,
      chars: candidate.chars,
      included: candidate.included,
      omitted: candidate.omitted,
      selfIncluded,
      evicted,
      added: candidate.included.filter((id) => id === draft.id)
    };
    if (!selfIncluded) {
      addError(
        "budget",
        `常驻预算放不下这篇规则：当前上限 ${candidate.maxChars} 字符，加入后已有 ${candidate.included.length} 条规则占满（${candidate.chars}/${candidate.maxChars} 字符），「${draft.id}」会被排到预算之外。请缩短 rule、提高优先级，或到「设置」调高常驻注入预算后再提交。`
      );
    } else if (evicted.length) {
      addError(
        "budget",
        `这篇常驻规则会挤出已有规则：${evicted.map((id) => `「${id}」`).join("、")}。当前上限 ${candidate.maxChars} 字符，加入后 ${candidate.chars}/${candidate.maxChars} 字符。请缩短 rule、提高优先级，或到「设置」调高常驻注入预算后再提交。`
      );
    }
  }

  if (draft.activation === "matching" && draft.workspaces.length === 0) {
    // Already reported above; keep this branch out of warnings to avoid noise.
  } else if (draft.activation === "matching" && draft.workspaces.every((pattern) => !/[*?[\]{}]/.test(pattern))) {
    addWarning("workspaces", "工作目录模式里没有通配符：请确认这是精确路径，而不是无意中写成的前缀。");
  }
  if (draft.rule.length > 120) addWarning("rule", "常驻 rule 超过 120 字符。它会被注入每一轮对话，建议只保留一句核心指令，把解释移到正文。");
  if (draft.prompt.length > 120) addWarning("prompt", "英文 prompt 超过 120 字符；自动注入每轮都会发送它，建议再精简到 ≤ 120 字符。");
  if (!draft.checks.length) addWarning("checks", "还没有验收清单（checks）：onboard_get 将没有可勾选的完成标准。");
  if (!draft.owner) addWarning("owner", "未填写 owner，仓库页面会显示为「未指定」。");
  if (!draft.category) addWarning("category", "未填写分类，会显示为「未分类」。");
  if (!draft.body.trim()) {
    addWarning("body", "正文为空：建议补充适用场景、步骤与反例，onboard_get 才有可执行的细节。");
  } else {
    if (draft.body.length > 6000) addWarning("body", "正文超过 6000 字符，按需加载会偏重；考虑拆成多篇标准。");
    if (!/^#\s+\S/m.test(draft.body)) addWarning("body", "正文没有一级标题（# …），展开阅读时缺少清晰的标题层级。");
  }
  if (target?.action === "rename" && target.baseExisting) {
    addWarning("id", `提交后会原地重命名规范：${target.baseExisting.sourcePath} 中的 id「${target.baseExisting.id}」将变为「${draft.id}」。`);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    draft,
    targetPath: target?.targetPath ?? null,
    action: target?.action ?? null,
    markdown,
    standard,
    budget
  };
}

/**
 * Keep an explicit manifest entry list in sync with a newly created standard.
 * Repositories that rely on auto-discovery have no "standards" array (or an
 * empty one) and are left untouched.
 */
export function appendManifestPath(raw, targetPath) {
  const source = String(raw ?? "");
  let data;
  try {
    data = JSON.parse(source);
  } catch (error) {
    throw new Error(`${MANIFEST_PATH} 不是合法 JSON，无法自动登记新标准：${error?.message ?? error}`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${MANIFEST_PATH} 顶层必须是对象，无法自动登记新标准。`);
  }
  const entries = data.standards;
  if (!Array.isArray(entries) || entries.length === 0) {
    return { content: source, changed: false };
  }
  const listed = entries.some((entry) =>
    typeof entry === "string" ? entry.replace(/\\/g, "/") === targetPath : entry && typeof entry === "object" && String(entry.file || "").replace(/\\/g, "/") === targetPath
  );
  if (listed) return { content: source, changed: false };
  data.standards = [...entries, targetPath];
  return { content: `${JSON.stringify(data, null, 2)}\n`, changed: true };
}

function normalizeProposal(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const number = Number(raw.number);
  const branch = cleanLine(raw.branch, 140);
  const url = cleanLine(raw.url, 500);
  if (!Number.isFinite(number) || number <= 0 || !branch) return null;
  if (url && !/^https?:\/\//i.test(url)) return null;
  const state = ["open", "merged", "closed"].includes(raw.state) ? raw.state : "open";
  return {
    number: Math.trunc(number),
    url,
    title: cleanLine(raw.title, 200),
    branch,
    base: cleanLine(raw.base, 140),
    state,
    submittedAt: cleanLine(raw.submittedAt, 40) || "",
    fingerprint: cleanLine(raw.fingerprint, 80)
  };
}

function normalizeTimestamps(raw, fallback) {
  const created = cleanLine(raw.createdAt, 40) || fallback;
  const updated = cleanLine(raw.updatedAt, 40) || created;
  return { createdAt: created, updatedAt: updated };
}

/** Restore persisted drafts defensively; bad rows are dropped, never thrown. */
export function normalizeDrafts(raw, { fallbackNow = nowIso() } = {}) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const content = sanitizeDraftFields(item);
    const stamp = normalizeTimestamps(item, fallbackNow);
    let localId = cleanLine(item.localId, 64);
    if (!localId || seen.has(localId)) {
      localId = `draft-${hash(`${content.id}|${content.title}|${stamp.createdAt}|${out.length}`).slice(0, 12)}`;
    }
    if (seen.has(localId)) continue;
    seen.add(localId);
    out.push({
      localId,
      ...content,
      ...stamp,
      repositoryKey: cleanLine(item.repositoryKey, 200),
      proposal: normalizeProposal(item.proposal)
    });
    if (out.length >= DRAFT_LIMITS.maxDrafts) break;
  }
  return out;
}

export function publicDraft(draft) {
  const fingerprint = draftFingerprint(draft);
  return {
    localId: draft.localId,
    ...publicContent(draft),
    createdAt: draft.createdAt || "",
    updatedAt: draft.updatedAt || "",
    proposal: draft.proposal || null,
    fingerprint,
    dirty: !draft.proposal || draft.proposal.fingerprint !== fingerprint
  };
}

/**
 * A draft revision token must advance on every content change. Two saves can
 * land in the same millisecond (fast clicks, tests, scripted clients); reusing
 * that timestamp would let a stale editor overwrite the newer revision with a
 * still-matching base. Nudge the timestamp forward by 1 ms in that case.
 */
export function nextRevisionTime(existingUpdatedAt, now = nowIso()) {
  const previous = Date.parse(typeof existingUpdatedAt === "string" ? existingUpdatedAt : "");
  const current = Date.parse(now);
  if (Number.isFinite(previous) && Number.isFinite(current) && current <= previous) {
    return new Date(previous + 1).toISOString();
  }
  return now;
}

/**
 * Apply a client draft payload onto an existing draft (or a fresh template)
 * without letting it spoof localId, timestamps or proposal metadata.
 */
export function mergeDraftContent(existing, incoming, { now = nowIso(), localId, makeLocalId } = {}) {
  const source = incoming && typeof incoming === "object" && !Array.isArray(incoming) ? incoming : {};
  const before = existing ? publicContent(existing) : null;
  const nextContent = sanitizeDraftFields({
    ...(existing || {}),
    ...source,
    // sourcePath is host-owned once a draft exists; clients cannot repoint it.
    sourcePath: existing ? existing.sourcePath : source.sourcePath
  });
  const changed = !before || draftFingerprint(nextContent) !== draftFingerprint(before);
  const targetId = localId || existing?.localId || makeLocalId?.();
  if (!targetId) throw new Error("无法为草稿生成 localId。");
  return {
    localId: targetId,
    ...nextContent,
    createdAt: existing?.createdAt || now,
    updatedAt: changed ? nextRevisionTime(existing?.updatedAt, now) : existing?.updatedAt || now,
    repositoryKey: existing?.repositoryKey || "",
    proposal: existing?.proposal || null
  };
}

export function describeTarget(targetPath, action) {
  if (action === "update") return `将修订 ${targetPath}`;
  if (action === "rename") return `将原地重命名 ${targetPath}`;
  return `将新增 ${targetPath}`;
}

export { CONTENT_FIELDS };
