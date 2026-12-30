// OnboardHost — sync scheduler, state owner and context renderer.
// The UI, tools and system-prompt section all read from this one object.
import { randomBytes } from "node:crypto";
import { RemoteError } from "@deepseek-ai/dsh-typert-protocol";
import {
  ACTIVATIONS,
  DEFAULT_SETTINGS,
  LIMITS,
  MANIFEST_PATH,
  ValidationError,
  agentPromptText,
  clampInt,
  diffSnapshots,
  effectiveStandards,
  matchWorkspaces,
  normalizeCwd,
  normalizeRepository,
  normalizeSettings,
  nowIso,
  publicStandard,
  renderAllStandardsPrompt,
  renderCombinedPrompt,
  renderContextualPrompt,
  renderResidentPrompt,
  repositoryKey,
  searchStandards,
  sortStandards,
  standardMatchesQuery
} from "./core.js";
import {
  PROMPT_REFRESH_LIMITS,
  PromptRefreshError,
  buildPromptRefreshPrompt,
  parsePromptRefreshOutput,
  promptRefreshCounts,
  promptRefreshErrorInfo,
  promptRefreshOutputText,
  promptRefreshPlan
} from "./prompt-refresh.js";
import {
  DRAFT_LIMITS,
  appendManifestPath,
  draftFingerprint,
  mergeDraftContent,
  publicDraft,
  validateDraft as validateDraftContent
} from "./authoring.js";
import { describeSourceError } from "./github.js";
import { previewBridgeFlow } from "./flow-bridge.js";
import { diffDoctorReports, runDoctor } from "./doctor.js";
import { probeRepository } from "./github-probe.js";
import {
  buildReviewDetail,
  normalizeReviewItem,
  summarizeReview
} from "./review.js";
import { OnboardStore, normalizeStoredState, withRoleLock } from "./store.js";
import {
  RepositoryRegistry,
  moveDocumentsBetweenWorkspaces,
  repositorySlug
} from "./repositories.js";
import {
  HISTORY_LIMITS,
  addHistoryEntry,
  applyRestoredSnapshot,
  buildCurrentView,
  buildHistoryEntry,
  compareSnapshots,
  describeHistoryEntry,
  exportSnapshotBundle,
  exportSnapshotFilename,
  normalizeHistory,
  parseImportBundle,
  snapshotRepositorySlug
} from "./time-machine.js";
import {
  analyzeInsights,
  createEmptyInsights,
  normalizeInsights,
  recordInjection,
  recordToolCall,
  renderInsightsMarkdown
} from "./insights.js";
import {
  RECIPE_LAYER_LABELS,
  RECIPE_LIMITS,
  RECIPE_TONES,
  buildRecipePresets,
  createEmptyRecipes,
  findRecipeNameConflict,
  normalizeRecipe,
  normalizeRecipesState,
  previewRecipeDraft,
  promptSettingsForActive,
  resolveActiveRecipe
} from "./recipes.js";
import { buildReleaseReport, renderReleaseReportMarkdown } from "./delivery.js";
import { DRAFT_CONFLICT_REMOTE_CODE } from "../shared/remote-errors.js";

import { DocumentLibrary } from './documents.js';
export const PLUGIN_VERSION = "11.6.0";

const PROMPT_SECTION_NAME = "onboard-sync:standards";
const INSIGHTS_PERSIST_DEBOUNCE_MS = 2500;
const INSIGHTS_RESET_MESSAGE = "团队洞察已重置：本机观测计数已清空，规范、快照与设置保持不变。";

// Review Room reads PRs straight from GitHub. Listing evaluates at most this
// many open PRs in full; each detail is three extra requests, so the cap keeps
// a noisy repository from burning the hourly rate limit just to draw cards.
const REVIEW_LIST_DETAIL_LIMIT = 8;

function parseReviewNumber(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0 || number > 99999999) throw new Error("PR 编号不合法。");
  return number;
}
const PROMPT_SECTION_ORDER = 610;
const PROMPT_REPLACEMENT = "Team onboarding standards were updated.";
const PROMPT_RETIREMENT = "Team onboarding standards are no longer active.";

const ACTION_LABELS = { create: "新增", update: "修订", rename: "原地重命名" };
const ACTIVATION_LABELS_FOR_PR = { always: "常驻", matching: "项目触发", manual: "按需" };
const PRIORITY_LABELS_FOR_PR = { core: "核心", recommended: "推荐", optional: "可选" };

function cleanProposalText(value, max) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

function validationFailure(result) {
  const error = new Error(result.errors.map((item) => item.message).join(" "));
  error.code = "invalid";
  error.details = result.errors;
  return error;
}

function requestRevision(input) {
  return typeof input?.baseUpdatedAt === "string" ? input.baseUpdatedAt.trim() : "";
}

/**
 * Optimistic lock for local drafts. Two studio tabs (or the UI and a script)
 * can hold the same draft; a save/delete/submit must name the exact revision
 * its editor was working from or it would silently overwrite newer edits.
 */
function assertDraftRevision(draft, baseUpdatedAt, action) {
  const base = typeof baseUpdatedAt === "string" ? baseUpdatedAt.trim() : "";
  if (!base) {
    throw new RemoteError(
      DRAFT_CONFLICT_REMOTE_CODE,
      `缺少草稿版本信息，无法${action}。请刷新草稿后重试。`,
      {}
    );
  }
  if (base !== (draft.updatedAt || "")) {
    throw new RemoteError(
      DRAFT_CONFLICT_REMOTE_CODE,
      `这篇草稿已在另一个窗口或标签页被更新，${action}已取消。请先复制需要保留的内容，点「撤销」载入最新版本后再继续。`,
      {}
    );
  }
}

function hasDraftSubstance(draft) {
  return Boolean(draft && (draft.id || draft.title || draft.rule || draft.body || draft.summary));
}

function buildProposalBody({ draft, action, targetPath, description, baseLabel }) {
  const actionLabel = ACTION_LABELS[action] || "更新";
  const activation = ACTIVATION_LABELS_FOR_PR[draft.activation] || draft.activation;
  const priority = PRIORITY_LABELS_FOR_PR[draft.priority] || draft.priority;
  const scope =
    draft.activation === "matching" && draft.workspaces.length
      ? `（${draft.workspaces.map((pattern) => `\`${pattern}\``).join("、")}）`
      : "";
  return [
    "## 变更说明",
    "",
    description || "由 Onboard Sync · Authoring Studio 提交。",
    "",
    "## 规范摘要",
    "",
    `- 标准：**${draft.title}**（\`${draft.id}\`）`,
    `- 文件：\`${targetPath}\` · ${actionLabel}`,
    `- 激活：${activation}${scope}`,
    `- 优先级：${priority}`,
    `- Owner：${draft.owner || "未指定"}`,
    `- 常驻规则：${draft.rule}`,
    "",
    "## 审核清单",
    "",
    "- [ ] `rule` 只保留一句可执行指令，细节放在正文，避免提示词膨胀",
    "- [ ] `checks` 可勾选、可验证",
    "- [ ] 工作目录模式不过宽或过窄",
    "- [ ] 合并后 DSH 客户端会自动同步；个别项目需要例外时可在 Onboard Sync 面板本地覆盖",
    "",
    "---",
    `由 Onboard Sync v${PLUGIN_VERSION} · Authoring Studio 创建。此 PR 只写入独立分支，不会直接修改 \`${baseLabel}\`。`
  ].join("\n").slice(0, 20000);
}

export class OnboardHost {
  constructor({
    root,
    config = {},
    store,
    client,
    logger = console,
    autoRefresh = true,
    registry = null,
    workspaceKind = "standards",
    useSeed = true,
    baseConfig = null
  }) {
    this.root = root;
    this.store = store;
    this.client = client;
    this.registry = registry;
    this.workspaceKind = workspaceKind === "documents" ? "documents" : "standards";
    this.useSeed = useSeed;
    this.baseConfig = baseConfig ? { ...baseConfig } : { ...config };
    this.repositorySwitchChain = Promise.resolve();
    this.documents = new DocumentLibrary(store, client);
    this.documents.isStandards = slug => {
      const { owner, repo } = this.settings.repository;
      if (`${owner}/${repo}`.toLowerCase() === slug) return true;
      return Boolean(this.registry?.entries?.some(entry =>
        entry.kind === "standards" && repositorySlug(entry.repository) === slug));
    };
    this.logger = logger;
    this.autoRefresh = autoRefresh;
    this.configured = normalizeSettings({
      repository: config.repository ?? config.repo,
      refreshIntervalSeconds: config.refreshIntervalSeconds ?? config.intervalSeconds,
      paused: config.paused,
      injection: {
        enabled: config.injectionEnabled,
        maxChars: config.maxChars,
        contextualMaxChars: config.contextualMaxChars
      }
    });
    this.settings = this.configured;
    this.cache = null;
    this.roleStale = null;
    this.authorityEstablished = false;
    this.activity = [];
    this.drafts = [];
    this.history = [];
    this.lastDoctorReport = null;
    this.lastDoctorAt = null;
    this.toolNames = null;
    this.status = {
      state: "idle",
      error: null,
      syncing: false,
      lastAttemptAt: null,
      lastSuccessAt: null,
      lastCheckedAt: null,
      changed: false,
      lastChange: null
    };
    this.meta = { lastAttemptAt: null, lastSuccessAt: null, lastCheckedAt: null };
    this.nextSyncAt = null;
    this.failures = 0;
    this.timer = null;
    this.activeRun = null;
    this.runGeneration = 0;
    this.mutationChain = Promise.resolve();
    this.writeChain = Promise.resolve();
    this.writeHistoryChain = Promise.resolve();
    this.insights = createEmptyInsights();
    this.insightsDirty = false;
    this.insightsPersistTimer = null;
    this.insightsWriteChain = Promise.resolve();
    this.recipes = createEmptyRecipes();
    this.recipeWriteChain = Promise.resolve();
    this.activitySeq = 0;
    this.systemPrompt = null;
    this.detachPrompt = null;
    this.promptError = null;
    this.ctx = null;
    this.promptRefreshState = {
      state: "idle",
      reason: null,
      startedAt: null,
      finishedAt: null,
      error: null,
      lastRun: null
    };
    this.promptRefreshRun = null;
  }

  // Kept as a getter for callers/tests that used `host.syncing`; the source of
  // truth is now the active run object, which carries a generation + signal.
  get syncing() {
    return this.activeRun?.promise ?? null;
  }

  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------

  async init() {
    await this.store.ensure();
    await this.documents.init();
    // A documents workspace is a read-only lens over one enrolled document
    // repository. It deliberately has no standards-authority state.json: the
    // same repository slug appears in documents.json by design, and writing a
    // team-standards role here would be both meaningless and a role conflict.
    // Its settings come from the workspace registry; document rows and their
    // verified cache live in this workspace's documents.json only.
    if (this.workspaceKind === "documents") {
      this.roleStale = null;
      this.authorityEstablished = false;
      this.settings = this.configured;
      this.cache = null;
      return this;
    }
    this.roleStale = null;
    const raw = await this.store.readState();
    // Once a state file existed, losing it is not a fresh installation. The
    // distinction is what prevents an ordinary save from minting a new default
    // authority after the durable one disappears.
    this.authorityEstablished = raw !== null && raw !== undefined;
    if (raw?.__corrupt) {
      this.addActivity("error", `本地状态文件损坏，已保留原文件并暂停使用标准（备份：${raw.__backup ?? "未能创建"}）。`);
      // Corruption is an unavailable authority, not a fresh installation.
      // Never synthesize a default role/cache and overwrite the evidence.
      this.invalidateStaleRole();
      return this;
    }
    // Normalize the loaded role before comparing it with the file. Comparing
    // against configured defaults here would falsely reject every persisted
    // non-default repository after a reload.
    const stored = normalizeStoredState(raw && !raw.__corrupt ? raw : {}, this.configured);
    this.settings = stored.settings;
    if (raw && this.persistedRoleMismatch(raw)) {
      this.addActivity("error", "本地状态文件缺少可用的标准仓库信息，已暂停使用标准并保留原文件。");
      this.invalidateStaleRole();
      return this;
    }
    if (raw !== null && raw !== undefined && this.workspaceKind !== "documents") {
      let overlapsDocuments = true;
      try {
        const slug = `${this.settings.repository.owner}/${this.settings.repository.repo}`;
        overlapsDocuments = await withRoleLock(this.store, () => this.documents.conflictsWithDocuments(slug));
      } catch {
        // An unreadable or changing document library cannot prove the old
        // persisted role is separate from its sources. Keep the evidence but
        // do not continue with standards authority in that ambiguous state.
      }
      if (overlapsDocuments) {
        this.addActivity("error", "本地标准仓库同时被登记为文档来源，已暂停使用标准；请保留其中一种用途后重新选择仓库。");
        this.invalidateStaleRole();
        return this;
      }
    }
    this.cache = stored.cache;
    this.activity = stored.activity;
    this.drafts = stored.drafts ?? [];
    this.history = [];
    try {
      if (typeof this.store.readHistory === "function") {
        const rawHistory = await this.store.readHistory();
        if (rawHistory?.__corrupt) {
          this.addActivity("error", `本机历史文件损坏，已备份并重置历史（${rawHistory.__backup ?? "未知路径"}）。`);
        }
        const entries = Array.isArray(rawHistory) ? rawHistory : rawHistory?.entries ?? rawHistory?.history ?? [];
        this.history = normalizeHistory(entries);
      }
    } catch (error) {
      this.logger.warn?.(`[onboard-sync] history load skipped: ${error?.message ?? error}`);
      this.addActivity("error", `本机历史文件读取失败，本次以空历史继续（${error?.message ?? error}）。`);
    }
    this.insights = createEmptyInsights();
    this.insightsDirty = false;
    try {
      if (typeof this.store.readInsights === "function") {
        const rawInsights = await this.store.readInsights();
        if (rawInsights?.__corrupt) {
          this.addActivity("error", `洞察台账损坏，已备份并重置（${rawInsights.__backup ?? "未知路径"}）。`);
        } else if (rawInsights) {
          const payload =
            rawInsights.insights && typeof rawInsights.insights === "object" ? rawInsights.insights : rawInsights;
          this.insights = normalizeInsights(payload);
        }
      }
    } catch (error) {
      this.logger.warn?.(`[onboard-sync] insights load skipped: ${error?.message ?? error}`);
      this.addActivity("error", `洞察台账读取失败，本次以空台账继续（${error?.message ?? error}）。`);
    }
    this.recipes = createEmptyRecipes();
    try {
      if (typeof this.store.readRecipes === "function") {
        const rawRecipes = await this.store.readRecipes();
        if (rawRecipes?.__corrupt) {
          this.addActivity("error", `场景配方文件损坏，已备份并重置（${rawRecipes.__backup ?? "未知路径"}）。`);
        } else if (rawRecipes) {
          this.recipes = normalizeRecipesState(rawRecipes);
        }
      }
    } catch (error) {
      this.logger.warn?.(`[onboard-sync] recipes load skipped: ${error?.message ?? error}`);
      this.addActivity("error", `场景配方读取失败，本次以空配方列表继续（${error?.message ?? error}）。`);
    }
    this.meta = {
      lastAttemptAt: typeof raw?.meta?.lastAttemptAt === "string" ? raw.meta.lastAttemptAt : null,
      lastSuccessAt: typeof raw?.meta?.lastSuccessAt === "string" ? raw.meta.lastSuccessAt : null,
      lastCheckedAt: typeof raw?.meta?.lastCheckedAt === "string" ? raw.meta.lastCheckedAt : null
    };
    const key = repositoryKey(this.settings.repository);
    if (this.cache && this.cache.repositoryKey !== key) this.cache = null;
    if (this.cache) {
      this.cache.repositoryKey = key;
      this.cache.seed = this.cache.revision === "seed" || this.cache.seed === true;
      if (this.cache.seed) {
        this.cache.revision = "seed";
        this.meta.lastSuccessAt = null;
      }
    }
    if (!this.cache && this.useSeed) {
      try {
        this.cache = await this.store.loadSeed(this.settings.repository);
      } catch (error) {
        this.logger.warn?.(`[onboard-sync] seed load skipped: ${error?.message ?? error}`);
      }
      if (this.cache) {
        this.cache.repositoryKey = key;
        this.meta.lastSuccessAt = null;
        if (!this.activity.some((a) => a.kind === "seed")) {
          this.addActivity("seed", `首次启动：载入内置种子快照（${this.cache.standards.length} 条），等待连接 GitHub 获取最新版本。`);
        }
      }
    }
    // A brand-new host establishes its configured standards repository before
    // any refresh or outbound GitHub action can use it. The same role lock and
    // document-source conflict check as an explicit Save make this first
    // publication atomic. Re-check absence INSIDE the lock: a host that loses
    // the race must not overwrite the winner's already established settings,
    // drafts or cache with the defaults loaded earlier in init().
    if ((raw === null || raw === undefined) && !this.roleStale) {
      try {
        await withRoleLock(this.store, async () => {
          const observed = await this.store.readState();
          if (observed !== null && observed !== undefined) {
            throw new Error("another host established standards authority concurrently");
          }
          await this.store.writeState(this.buildPersistedState(), { roleLocked: true });
        });
        this.authorityEstablished = true;
      } catch (error) {
        this.addActivity("error", `首次建立标准仓库失败，已暂停使用标准：${error?.message ?? error}`);
        this.invalidateStaleRole();
        return this;
      }
    }
    if (this.adoptMergedDraftSources()) await this.persist();
    // Upgrading from a pre-history build leaves a valid cache but no snapshots.
    // Adopt that cache once as a baseline so the Time Machine is never empty
    // for an existing installation (fresh installs still capture on first sync).
    if (!this.currentHistoryEntries().length && this.cache && !this.cache.seed && this.cache.standards?.length) {
      await this.captureSyncSnapshot({ baseline: true, at: nowIso(), label: "本机基线" });
    }
    const lastAttempt = Date.parse(this.meta.lastAttemptAt ?? "");
    this.status.lastAttemptAt = Number.isFinite(lastAttempt) ? this.meta.lastAttemptAt : null;
    this.status.lastSuccessAt = this.meta.lastSuccessAt ?? null;
    this.status.lastCheckedAt = this.meta.lastCheckedAt ?? null;
    this.status.state = "idle";
    if (this.cache && !this.cache.seed && !this.settings.paused) {
      this.nextSyncAt = Date.now() + this.settings.refreshIntervalSeconds * 1000;
    } else {
      this.nextSyncAt = this.settings.paused ? null : Date.now();
    }
    return this;
  }

  async start() {
    if (this.timer) return;
    let lastDocumentsCheck = Date.now();
    this.timer = setInterval(() => {
      if (!this.autoRefresh || this.settings.paused) return;
      if (Date.now() - lastDocumentsCheck >= Math.max(120, this.settings.refreshIntervalSeconds) * 1000) {
        lastDocumentsCheck = Date.now();
        void this.documents.refreshAll();
      }
      if (this.workspaceKind === "documents") return;
      if (this.syncing) return;
      if (this.nextSyncAt != null && Date.now() >= this.nextSyncAt) void this.refresh("auto");
    }, 1000);
    if (typeof this.timer.unref === "function") this.timer.unref();
    if (!this.settings.paused) {
      if (this.workspaceKind !== "documents") void this.refresh("startup");
      void this.documents.refreshAll();
    }
  }

  async stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const refreshRun = this.promptRefreshRun;
    if (refreshRun) {
      this.abortPromptRefresh("stop");
      try {
        await refreshRun.promise;
      } catch {
        // aborted prompt refreshes settle without touching settings
      }
    }
    const closingDocuments = this.documents.stop();
    const active = this.activeRun;
    if (active) {
      this.abortActiveRun("stop");
      try {
        await active.promise;
      } catch {
        // aborted runs settle as skipped results
      }
    }
    await closingDocuments;
    if (this.status.state === "syncing") this.status.state = this.cache ? "ok" : "idle";
    this.status.syncing = false;
    this.detachPrompt?.();
    this.detachPrompt = null;
    this.systemPrompt = null;
    try {
      await this.mutationChain.catch(() => {});
      await this.writeHistoryChain.catch(() => {});
      await this.flushInsights().catch(() => {});
      await this.recipeWriteChain.catch(() => {});
      await this.persist();
    } catch {
      // best-effort flush on shutdown
    }
  }

  setContext(ctx) {
    this.ctx = ctx;
  }

  // -------------------------------------------------------------------------
  // Prompt integration
  // -------------------------------------------------------------------------

  attachPrompt(systemPrompt) {
    if (!systemPrompt || typeof systemPrompt.section !== "function") {
      this.promptError = "systemPrompt.section 不可用";
      return null;
    }
    this.detachPrompt?.();
    this.systemPrompt = systemPrompt;
    try {
      const dispose = systemPrompt.section({
        name: PROMPT_SECTION_NAME,
        order: PROMPT_SECTION_ORDER,
        interpolate: false,
        replacement: PROMPT_REPLACEMENT,
        retirement: PROMPT_RETIREMENT,
        text: (context) => this.renderPromptForContext(context)
      });
      this.promptError = null;
      this.detachPrompt = () => {
        try {
          if (typeof dispose === "function") dispose();
        } catch (error) {
          this.logger.warn?.(`[onboard-sync] prompt dispose failed: ${error?.message ?? error}`);
        }
        if (this.systemPrompt === systemPrompt) this.systemPrompt = null;
        if (this.detachPrompt === detach) this.detachPrompt = null;
      };
      const detach = this.detachPrompt;
      return detach;
    } catch (error) {
      this.promptError = String(error?.message ?? error);
      this.logger.error?.(`[onboard-sync] register prompt section failed: ${this.promptError}`);
      return null;
    }
  }

  renderPromptForContext(context) {
    // Another Onboard host may have atomically switched the repository role.
    // Do not inject standards fetched for the role we used to own even if this
    // host was asleep and never received a mutation event.
    if (!this.checkRoleAuthoritySync()) return "";
    const cwd = normalizeCwd(context?.session?.header?.cwd);
    const combined = renderCombinedPrompt(this.cache, this.effectivePromptSettings(), cwd);
    // Only real system-prompt renders are counted here. preview(), previews in
    // the Injection Lab and status polling reuse renderCombinedPrompt without
    // touching the observation ledger, so the metrics cannot be inflated by UI
    // or tests that merely look at the prompt.
    if (combined.text) {
      this.insights = recordInjection(this.insights, {
        cwd,
        includedIds: combined.included,
        omittedIds: combined.omitted,
        chars: combined.chars,
        truncated: combined.truncated
      });
      this.scheduleInsightsPersist();
    }
    return combined.text;
  }

  renderCombined(cwd) {
    // Use the normal empty-layer shape when ownership is stale instead of
    // inventing a partial preview structure.
    const snapshot = this.checkRoleAuthoritySync() ? this.cache : null;
    const combined = renderCombinedPrompt(snapshot, this.effectivePromptSettings(), cwd);
    return { text: combined.text, chars: combined.chars, resident: combined.resident, contextual: combined.contextual };
  }

  /**
   * Automatic prompt rendering (real injection, Injection Lab preview and the
   * read-only exposure surface) runs through the active Context Recipe overlay.
   * The stored global settings and the on-demand onboard_* tool catalog are not
   * mutated: a recipe focuses what is always in context, never what can be read.
   */
  effectivePromptSettings() {
    const standards = effectiveStandards(this.cache, this.settings);
    return promptSettingsForActive(this.settings, this.recipes, standards).settings;
  }

  activeAgentWorkspaces() {
    const workspaces = [];
    try {
      const agents = this.ctx?.get?.("agents");
      const list = agents?.list?.() ?? [];
      for (const agent of list) {
        const cwd = normalizeCwd(agent?.session?.header?.cwd);
        if (cwd && !workspaces.includes(cwd)) workspaces.push(cwd);
      }
    } catch (error) {
      this.logger.warn?.(`[onboard-sync] cannot inspect active agents: ${error?.message ?? error}`);
    }
    return workspaces.slice(0, 8);
  }

  // -------------------------------------------------------------------------
  // Sync
  // -------------------------------------------------------------------------

  abortActiveRun(reason = "superseded") {
    const run = this.activeRun;
    if (!run) return;
    this.activeRun = null;
    run.abortReason = reason;
    try {
      run.controller.abort(new Error(reason));
    } catch {
      run.controller.abort();
    }
  }

  isCurrentRun(run) {
    return Boolean(
      run &&
      this.activeRun === run &&
      this.runGeneration === run.generation &&
      !run.controller.signal.aborted &&
      repositoryKey(this.settings.repository) === run.key
    );
  }

  persistedRoleMismatch(raw) {
    if (raw === null || raw === undefined) return false;
    if (typeof raw !== "object" || Array.isArray(raw)) return true;
    if (raw.__corrupt || raw.__unavailable !== undefined) return true;
    const persisted = this.parsePersistedRole(raw);
    if (!persisted) return true;
    return repositoryKey(persisted) !== repositoryKey(this.settings.repository);
  }

  // Unlike normalizeRepository(), this never fills an absent owner/repo from
  // defaults: persisted authority must already be complete. Defaults are only
  // valid for a new, explicitly established role.
  parsePersistedRole(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (raw.__corrupt || raw.__unavailable !== undefined) return null;
    const stored = raw.settings?.repository;
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return null;
    if (typeof stored.owner !== "string" || !stored.owner.trim() ||
        typeof stored.repo !== "string" || !stored.repo.trim() ||
        typeof stored.ref !== "string" || !stored.ref.trim()) return null;
    try {
      return normalizeRepository(stored, { owner: "", repo: "", ref: "" });
    } catch {
      return null;
    }
  }

  invalidateStaleRole() {
    if (this.roleStale) return;
    const at = nowIso();
    this.roleStale = { code: "stale_role", detectedAt: at };
    this.cache = null;
    // Hide already verified document bytes synchronously; a caller may still be
    // awaiting an unrelated state write when it discovers the role switch.
    this.documents.revokeAll?.();
    this.abortActiveRun("role-stale");
    this.nextSyncAt = null;
    this.status.syncing = false;
    this.status.state = "error";
    this.status.error = {
      code: "stale_role",
      message: "标准仓库已由另一个 Onboard 宿主重新指定，本实例不再使用旧标准。",
      hint: "请重新加载 Onboard Sync；如需继续使用旧仓库，请由你明确重新选择并保存该仓库。",
      at
    };
  }

  checkRoleAuthoritySync() {
    // Read-only document workspaces do not own a standards role and never
    // persist one, so the absence of state.json is their normal condition.
    if (this.workspaceKind === "documents") return true;
    if (this.roleStale) return false;
    if (typeof this.store?.readStateSync !== "function") return true;
    let raw;
    try {
      raw = this.store.readStateSync();
    } catch {
      this.invalidateStaleRole();
      return false;
    }
    if (raw == null) {
      if (this.authorityEstablished) {
        this.invalidateStaleRole();
        return false;
      }
      return true;
    }
    if (this.persistedRoleMismatch(raw)) {
      this.invalidateStaleRole();
      return false;
    }
    // Seeing a matching durable role proves authority was established, even
    // when this instance did not perform that write itself.
    this.authorityEstablished = true;
    return true;
  }

  async checkRoleAuthority() {
    if (this.workspaceKind === "documents") return true;
    if (this.roleStale) return false;
    if (typeof this.store?.readState !== "function") return this.checkRoleAuthoritySync();
    let raw;
    try {
      raw = await this.store.readState();
    } catch {
      this.invalidateStaleRole();
      return false;
    }
    if (raw == null) {
      if (this.authorityEstablished) {
        this.invalidateStaleRole();
        return false;
      }
      return true;
    }
    if (this.persistedRoleMismatch(raw)) {
      this.invalidateStaleRole();
      return false;
    }
    this.authorityEstablished = true;
    return true;
  }

  staleRoleError() {
    const error = new Error("The standards repository changed in another Onboard host. Reload before continuing.");
    error.code = "stale_role";
    return error;
  }

  assertRoleAuthoritySync() {
    if (!this.checkRoleAuthoritySync()) throw this.staleRoleError();
  }

  // Serialize an outbound side effect with role changes in other hosts. The
  // persisted role is checked after acquiring the cross-process lock and is
  // protected until the irreversible GitHub call has finished.
  async withRoleAuthority(task) {
    const run = async () => {
      if (!(await this.checkRoleAuthority())) throw this.staleRoleError();
      return task();
    };
    if (this.store && typeof this.store.withRoleLock === "function") {
      return this.store.withRoleLock(run);
    }
    return run();
  }

  refresh(reason = "manual") {
    if (this.workspaceKind === "documents") {
      return Promise.resolve({ ok: true, skipped: true, documentsOnly: true, changed: false, state: this.status.state, error: null });
    }
    if (reason === "auto" && this.settings.paused) return Promise.resolve({ ok: true, skipped: true, paused: true });
    if (!this.checkRoleAuthoritySync() || this.roleStale) {
      return Promise.resolve({ ok: false, skipped: true, staleRole: true, changed: false, state: this.status.state, error: this.status.error });
    }
    const key = repositoryKey(this.settings.repository);
    if (this.activeRun) {
      if (this.activeRun.key === key) return this.activeRun.promise;
      // Repository changed while a run was in flight: cancel it so its result
      // can never be published under the new settings, then start a fresh run.
      this.abortActiveRun("superseded");
    }
    if (reason === "manual") this.failures = 0;
    const run = {
      key,
      reason,
      generation: ++this.runGeneration,
      controller: new AbortController(),
      abortReason: null,
      promise: null
    };
    this.activeRun = run;
    this.status.syncing = true;
    run.promise = this.performRefresh(run).finally(() => {
      if (this.activeRun === run) {
        this.activeRun = null;
        this.status.syncing = false;
        if (this.status.state === "syncing") {
          this.status.state = this.status.error ? "error" : this.cache ? "ok" : "idle";
        }
      }
    });
    return run.promise;
  }

  async performRefresh(run) {
    const { key, controller, reason } = run;
    const signal = controller.signal;
    const staleResult = (extra = {}) => ({
      ok: false,
      aborted: true,
      stale: true,
      changed: false,
      revision: this.cache?.revision ?? "",
      state: this.status.state,
      ...extra
    });
    if (!this.isCurrentRun(run)) return staleResult();
    const startedAt = nowIso();
    if (reason === "manual") this.failures = 0;
    this.status.syncing = true;
    this.status.state = "syncing";
    this.status.lastAttemptAt = startedAt;
    this.status.error = null;
    this.meta.lastAttemptAt = startedAt;
    const repositoryForRun = { ...this.settings.repository };
    const previous = this.cache;
    const previousKey = previous?.repositoryKey ?? null;
    // Caches written by older versions do not carry manifestSource / manifestFiles.
    // Revalidating one with ETag would let GitHub answer 304 forever and keep the
    // legacy cache alive, so authoring would not know it must register new files
    // in an explicit manifest. Force one full fetch to upgrade such caches.
    const cacheHasManifestMetadata = Boolean(previous && typeof previous.manifestSource === "string" && Array.isArray(previous.manifestFiles));
    const canRevalidate = Boolean(previous && !previous.seed && previousKey === key && cacheHasManifestMetadata);
    const requestEtag = canRevalidate ? previous.etag ?? previous.treeEtag ?? null : null;
    try {
      const result = await this.client.fetchSnapshot({ repository: repositoryForRun, etag: requestEtag, signal });
      if (!this.isCurrentRun(run)) return staleResult();
      // Re-read the durable role after the network turn so a host that slept
      // through another host's repository switch cannot publish old results.
      // This async check happens AFTER initiating fetch to preserve refresh()'s
      // existing synchronous start semantics relied on by callers and tests.
      if (!await this.checkRoleAuthority()) {
        return staleResult({ ok: false, staleRole: true, error: this.status.error });
      }
      if (!this.isCurrentRun(run)) return staleResult();
      const finishedAt = nowIso();
      let changed = false;
      let diff = { added: [], updated: [], removed: [], changed: false };
      let baseline = false;
      let snapshot;
      if (result?.notModified) {
        snapshot = previous;
        if (snapshot) {
          snapshot.etag = result.etag ?? snapshot.etag;
          snapshot.lastCheckedAt = finishedAt;
        }
      } else {
        snapshot = result;
        // fetchSnapshot() returns a fresh snapshot without repositoryKey; the
        // host assigns it below. Compare the cache's key with this run's key,
        // otherwise every revalidation would be misread as a new baseline.
        baseline = !previous || previousKey !== key || previous.seed === true;
        diff = diffSnapshots(previous, snapshot);
        changed = baseline ? true : diff.changed;
      }
      const sourceRef = repositoryForRun.ref === "auto" && snapshot?.repository?.ref ? snapshot.repository.ref : repositoryForRun.ref;
      if (snapshot) {
        snapshot.repositoryKey = key;
        snapshot.seed = false;
        snapshot.etag = snapshot.etag ?? snapshot.treeEtag ?? requestEtag;
        snapshot.lastCheckedAt = finishedAt;
        snapshot.savedAt = finishedAt;
        snapshot.sourceUrl = snapshot.sourceUrl ?? `https://github.com/${repositoryForRun.owner}/${repositoryForRun.repo}/tree/${sourceRef}`;
        this.cache = snapshot;
        this.adoptMergedDraftSources();
      }
      this.failures = 0;
      this.status.state = "ok";
      this.status.error = null;
      this.status.changed = changed;
      this.status.lastChangedAt = changed ? finishedAt : this.status.lastChangedAt ?? null;
      this.meta.lastCheckedAt = finishedAt;
      this.meta.lastSuccessAt = finishedAt;
      this.status.lastCheckedAt = finishedAt;
      this.status.lastSuccessAt = finishedAt;
      if (changed) {
        this.status.lastChange = {
          at: finishedAt,
          baseline,
          added: diff.added,
          updated: diff.updated,
          removed: diff.removed,
          revision: snapshot?.revision ?? ""
        };
      }
      const count = snapshot?.standards?.length ?? 0;
      if (result?.notModified) {
        if (reason === "manual") this.addActivity("info", "手动检查：远端没有变化，当前规范已是最新。");
      } else if (baseline) {
        this.addActivity(
          "success",
          `同步完成：从 ${repositoryForRun.owner}/${repositoryForRun.repo}@${sourceRef} 载入 ${count} 条标准（rev ${snapshot?.revision ?? "?"}）。`,
          { added: diff.added, updated: [], removed: [], baseline: true }
        );
      } else if (changed) {
        const detail = [];
        if (diff.added.length) detail.push(`新增 ${diff.added.length}`);
        if (diff.updated.length) detail.push(`更新 ${diff.updated.length}`);
        if (diff.removed.length) detail.push(`移除 ${diff.removed.length}`);
        this.addActivity("success", `同步完成：${detail.join(" · ")}（共 ${count} 条，rev ${snapshot?.revision ?? "?"}）。`, diff);
      } else if (reason === "manual") {
        this.addActivity("info", `手动刷新完成：远端文件有更新，但标准内容无变化（rev ${snapshot?.revision ?? "?"}）。`);
      }
      // A successful content change is also captured into local history. A
      // history failure must never turn a good sync into a failed sync.
      if (changed) await this.captureSyncSnapshot({ baseline, at: finishedAt });
      this.scheduleNext();
      await this.persist();
      if (changed) this.triggerAutoPromptRefresh();
      return {
        ok: true,
        changed,
        baseline,
        notModified: Boolean(result?.notModified),
        revision: snapshot?.revision ?? "",
        counts: this.counts(),
        added: diff.added,
        updated: diff.updated,
        removed: diff.removed,
        state: this.status.state,
        at: finishedAt
      };
    } catch (error) {
      if (signal.aborted || !this.isCurrentRun(run)) return staleResult();
      this.failures += 1;
      const info = error instanceof ValidationError
        ? { code: "invalid", message: error.message, hint: "修正仓库内容后，下一次刷新会自动重试；旧缓存继续生效。", retryAfterSeconds: 0 }
        : describeSourceError(error);
      if (info.code === "aborted") return staleResult();
      const at = nowIso();
      this.status.state = "error";
      this.status.error = { ...info, at };
      this.status.changed = false;
      this.meta.lastCheckedAt = at;
      this.status.lastCheckedAt = at;
      this.addActivity("error", `同步失败：${info.message}`, { code: info.code, hint: info.hint, keptCache: Boolean(this.cache) });
      let delay;
      const intervalMs = this.settings.refreshIntervalSeconds * 1000;
      if (info.retryAfterSeconds > 0) {
        // Honour the server's Retry-After / rate-limit reset window directly,
        // with a small floor; do not let a long normal interval override it.
        delay = Math.max(1_000, info.retryAfterSeconds * 1000);
      } else {
        delay = Math.max(intervalMs, Math.min(600_000, intervalMs * 2 ** Math.min(this.failures - 1, 3)));
      }
      this.nextSyncAt = this.settings.paused ? null : Date.now() + delay;
      this.logger.warn?.(`[onboard-sync] refresh failed (${info.code}): ${info.message}`);
      await this.persist();
      return {
        ok: false,
        changed: false,
        revision: this.cache?.revision ?? "",
        state: this.status.state,
        error: { ...info, at },
        keptCache: Boolean(this.cache),
        retryAt: this.nextSyncAt ? new Date(this.nextSyncAt).toISOString() : null
      };
    }
  }

  scheduleNext() {
    if (this.settings.paused) {
      this.nextSyncAt = null;
      return;
    }
    this.nextSyncAt = Date.now() + this.settings.refreshIntervalSeconds * 1000;
  }

  // -------------------------------------------------------------------------
  // Prompt refresh (repository changes -> optional Subagent rewrite)
  // -------------------------------------------------------------------------

  _service(name) {
    try {
      if (typeof this.ctx?.get === "function") {
        const service = this.ctx.get(name);
        if (service) return service;
      }
    } catch {}
    try {
      return this.ctx?.[name] ?? null;
    } catch {
      return null;
    }
  }

  promptRefreshModelInfo() {
    const configured = this.settings.promptRefresh?.model ?? null;
    const info = {
      defaultAvailable: false,
      customAllowed: false,
      routes: [],
      defaultRoute: null,
      configured,
      configuredAvailable: false,
      canStart: false,
      error: null
    };
    const subagents = this._service("subagents");
    if (!subagents || typeof subagents.startActivation !== "function" || typeof subagents.getProvider !== "function") {
      return { ...info, error: "当前宿主没有可用的 Subagent 服务。" };
    }
    let providerInfo = null;
    try {
      providerInfo = subagents.getProvider("spawn");
    } catch {}
    const supported = Boolean(
      providerInfo &&
      providerInfo?.capabilities?.agentPreset === true &&
      providerInfo?.inheritsParentContext === false
    );
    if (!supported) {
      return { ...info, error: "当前宿主没有支持独立 chat preset 的 spawn Subagent provider。" };
    }
    info.defaultAvailable = true;
    if (providerInfo?.capabilities?.agentOptions === true) {
      const selection = this._service("subagentModelSelection");
      if (selection && typeof selection.allowedRoutes === "function") {
        try {
          const allowed = selection.allowedRoutes();
          if (Array.isArray(allowed)) {
            info.customAllowed = true;
            const seen = new Set();
            for (const route of allowed) {
              const provider = typeof route?.provider === "string" ? route.provider.trim() : "";
              const model = typeof route?.model === "string" ? route.model.trim() : "";
              if (!provider || !model) continue;
              const key = `${provider}\u0000${model}`;
              if (seen.has(key)) continue;
              seen.add(key);
              info.routes.push({ provider, model });
            }
            if (typeof selection.defaultRoute === "function") {
              const route = selection.defaultRoute();
              const provider = typeof route?.provider === "string" ? route.provider.trim() : "";
              const model = typeof route?.model === "string" ? route.model.trim() : "";
              if (provider && model) info.defaultRoute = { provider, model };
            }
          }
        } catch (error) {
          info.error = `无法读取可用的 Subagent 模型：${error?.message ?? error}`;
          info.customAllowed = false;
          info.routes = [];
          info.defaultRoute = null;
        }
      }
    }
    if (configured) {
      info.configuredAvailable = info.customAllowed &&
        info.routes.some((route) => route.provider === configured.provider && route.model === configured.model);
    } else {
      info.configuredAvailable = info.defaultAvailable;
    }
    info.canStart = info.defaultAvailable && info.configuredAvailable;
    return info;
  }

  promptRefreshModelLabel(model) {
    return model ? `${model.provider}/${model.model}` : "DSH 默认 Subagent 模型";
  }

  promptRefreshParentInfo() {
    const agents = this._service("agents");
    if (!agents || typeof agents.list !== "function") return { parent: null, sessionId: null };
    let list = [];
    try {
      list = agents.list() ?? [];
    } catch {
      return { parent: null, sessionId: null };
    }
    for (const item of Array.isArray(list) ? list : []) {
      if (!item) continue;
      const id = item.id ?? item.sessionId ?? item.session?.id ?? item.session?.sessionId ?? null;
      let parent = null;
      if (id !== null && id !== undefined && typeof agents.get === "function") {
        try {
          parent = agents.get(id);
        } catch {}
      }
      if (!parent && typeof item === "object" && item.session) parent = item;
      if (parent) return { parent, sessionId: id === null || id === undefined ? null : String(id) };
    }
    return { parent: null, sessionId: null };
  }

  promptRefreshSnapshot() {
    const key = repositoryKey(this.settings.repository);
    const usable = this.workspaceKind === "standards" && !this.roleStale && this.cache?.repositoryKey === key;
    const counts = usable
      ? promptRefreshCounts(this.cache, this.settings)
      : { eligible: 0, refreshed: 0, stale: 0 };
    return {
      ...this.promptRefreshState,
      counts,
      // Only count overrides that still apply to the current snapshot. A stale
      // override (or one left over from another repository) is kept on disk for
      // the source to return, but it is not an active prompt override.
      overridden: counts.refreshed,
      model: this.promptRefreshModelInfo()
    };
  }

  _promptRefreshLastRun(run, outcome) {
    const finishedAt = outcome.finishedAt ?? new Date().toISOString();
    const startedAt = run?.startedAt ?? null;
    return {
      at: finishedAt,
      reason: run?.reason ?? outcome.reason ?? null,
      requested: run?.targets?.length ?? outcome.requested ?? 0,
      updated: outcome.updated ?? 0,
      skipped: outcome.skipped ?? 0,
      state: outcome.state,
      message: outcome.message ?? "",
      modelLabel: run?.modelLabel ?? this.promptRefreshModelLabel(this.settings.promptRefresh?.model ?? null),
      startedAt,
      durationMs: startedAt && Number.isFinite(Date.parse(startedAt))
        ? Math.max(0, Date.parse(finishedAt) - Date.parse(startedAt))
        : null
    };
  }

  _recordPromptRefreshSkip(reason, message) {
    this.promptRefreshState = {
      ...this.promptRefreshState,
      lastRun: {
        at: new Date().toISOString(),
        reason,
        requested: 0,
        updated: 0,
        skipped: 0,
        state: "skipped",
        message,
        modelLabel: this.promptRefreshModelLabel(this.settings.promptRefresh?.model ?? null),
        startedAt: null,
        durationMs: null
      }
    };
    this.addActivity("info", `提示词自动更新已跳过：${message}`);
  }

  startPromptRefresh(reason = "manual") {
    const mode = reason === "auto" ? "auto" : "manual";
    if (this.workspaceKind !== "standards") {
      throw new PromptRefreshError("unavailable", "这个工作区不提供提示词刷新。");
    }
    if (this.roleStale) {
      throw new PromptRefreshError("stale_role", "标准仓库归属已变化，请重新打开后再更新提示词。");
    }
    if (this.promptRefreshRun) {
      throw new PromptRefreshError("busy", "提示词正在更新中，请等待本次完成或先取消。");
    }
    if (mode === "auto" && (!this.settings.promptRefresh.enabled || this.settings.paused)) return null;
    if (!this.cache || this.cache.repositoryKey !== repositoryKey(this.settings.repository)) {
      throw new PromptRefreshError("no_cache", "当前还没有可用的仓库内容，无法更新提示词。", "请先完成一次同步。");
    }
    const modelInfo = this.promptRefreshModelInfo();
    if (!modelInfo.defaultAvailable) {
      if (mode === "auto") {
        this._recordPromptRefreshSkip(mode, modelInfo.error ?? "Subagent 服务不可用。");
        return null;
      }
      throw new PromptRefreshError(
        "subagent_unavailable",
        modelInfo.error ?? "当前宿主没有可用的 Subagent 服务，无法更新提示词。",
        "请确认 Subagent 工具已启用，并使用支持独立 chat preset 的 spawn provider。"
      );
    }
    if (modelInfo.configured && !modelInfo.configuredAvailable) {
      const message = "已选的提示词更新模型当前不可用，请重新选择模型或改用默认。";
      if (mode === "auto") {
        this._recordPromptRefreshSkip(mode, message);
        return null;
      }
      throw new PromptRefreshError("model_unavailable", message, "在设置中重新选择可用的 Subagent 模型。");
    }
    const plan = promptRefreshPlan(this.cache, this.settings, { mode });
    if (!plan.targets.length) {
      if (mode === "auto") return null;
      throw new PromptRefreshError(
        "nothing_to_update",
        "当前没有已启用且带合法英文提示词的标准可供更新。",
        "请先启用带英文 prompt 的标准。"
      );
    }
    if (plan.targets.length > PROMPT_REFRESH_LIMITS.maxTargets) {
      throw new PromptRefreshError(
        "too_many_targets",
        `单次最多更新 ${PROMPT_REFRESH_LIMITS.maxTargets} 条标准，当前需要 ${plan.targets.length} 条。`,
        "请减少启用标准后重试；本次未启动子代理。"
      );
    }
    const parentInfo = this.promptRefreshParentInfo();
    if (!parentInfo.parent) {
      if (mode === "auto") {
        this._recordPromptRefreshSkip(mode, "当前没有活跃会话，无法启动子代理。");
        return null;
      }
      throw new PromptRefreshError(
        "session_unavailable",
        "当前没有活跃会话，无法启动子代理更新提示词。",
        "请打开一个会话后再试。"
      );
    }
    const startedAt = new Date().toISOString();
    const run = {
      reason: mode,
      controller: new AbortController(),
      targets: plan.targets.map((standard) => ({ id: standard.id, fingerprint: standard.fingerprint })),
      planTargets: plan.targets,
      providerInfo: this._service("subagents")?.getProvider?.("spawn") ?? null,
      model: modelInfo.configured ? { ...modelInfo.configured } : null,
      modelLabel: this.promptRefreshModelLabel(modelInfo.configured),
      parent: parentInfo.parent,
      sessionId: parentInfo.sessionId,
      startedAt
    };
    this.promptRefreshRun = run;
    this.promptRefreshState = {
      state: "running",
      reason: mode,
      startedAt,
      finishedAt: null,
      error: null,
      lastRun: this.promptRefreshState.lastRun
    };
    run.promise = this.performPromptRefresh(run)
      .catch((error) => this._finishPromptRefreshFailure(run, error))
      .finally(() => {
        if (this.promptRefreshRun === run) this.promptRefreshRun = null;
      });
    return run.promise;
  }

  triggerAutoPromptRefresh() {
    if (!this.settings.promptRefresh.enabled || this.settings.paused) return;
    let pending;
    try {
      pending = this.startPromptRefresh("auto");
    } catch (error) {
      if (error?.code === "busy") return;
      void this._finishPromptRefreshFailure(null, error);
      return;
    }
    if (pending) void pending.catch(() => {});
  }

  abortPromptRefresh(reason = "cancel") {
    const run = this.promptRefreshRun;
    if (!run) return;
    const message = reason === "stop" ? "已停止提示词更新。" : "已取消提示词更新。";
    run.controller.abort(new PromptRefreshError("cancelled", message));
  }

  async promptRefreshCancel() {
    const run = this.promptRefreshRun;
    if (run) {
      this.abortPromptRefresh("cancel");
      try {
        await run.promise;
      } catch {}
    }
    return this.getStatus();
  }

  async performPromptRefresh(run) {
    const signal = run.controller.signal;
    try {
      const prompt = buildPromptRefreshPrompt({
        repository: this.settings.repository,
        targets: run.planTargets,
        now: run.startedAt
      });
      const output = await this.invokePromptRefreshSubagent(run, prompt, signal);
      if (signal.aborted) {
        throw signal.reason instanceof Error ? signal.reason : new PromptRefreshError("cancelled", "已取消提示词更新。");
      }
      const expectedIds = run.planTargets.map((standard) => standard.id);
      const parsed = parsePromptRefreshOutput(output, expectedIds);
      const outcome = await this.enqueueMutation(async () => {
        if (signal.aborted) {
          throw signal.reason instanceof Error ? signal.reason : new PromptRefreshError("cancelled", "已取消提示词更新。");
        }
        const currentPlan = promptRefreshPlan(this.cache, this.settings, { mode: "manual" });
        const currentById = new Map(currentPlan.eligible.map((standard) => [standard.id, standard]));
        const nextOverrides = { ...this.settings.promptOverrides };
        const refreshedAt = new Date().toISOString();
        let updated = 0;
        let skipped = 0;
        for (const target of run.targets) {
          const current = currentById.get(target.id);
          const nextPrompt = parsed.get(target.id);
          if (!current || current.fingerprint !== target.fingerprint || !nextPrompt) {
            skipped += 1;
            continue;
          }
          nextOverrides[target.id] = {
            prompt: nextPrompt,
            sourceFingerprint: current.fingerprint,
            refreshedAt,
            modelLabel: run.modelLabel
          };
          updated += 1;
        }
        if (!updated) {
          throw new PromptRefreshError(
            "stale_sources",
            "生成期间仓库内容或标准启用状态发生了变化，本次结果没有应用。",
            "旧提示词保持不变；可待下一次刷新或重试。"
          );
        }
        const previous = this.settings;
        this.settings = { ...previous, promptOverrides: nextOverrides };
        try {
          await this.persist();
        } catch (error) {
          this.settings = previous;
          throw new PromptRefreshError(
            "persist_failed",
            `保存刷新后的提示词失败：${error?.message ?? error}`,
            "请检查本地状态存储后重试；本次结果尚未生效。"
          );
        }
        return { updated, skipped };
      });
      const finishedAt = new Date().toISOString();
      const message = `已用 Subagent 更新 ${outcome.updated} 条提示词${outcome.skipped ? `，${outcome.skipped} 条因来源变化或停用未应用` : ""}（${run.modelLabel}）。`;
      this.addActivity("success", message, {
        updated: outcome.updated,
        skipped: outcome.skipped,
        reason: run.reason,
        modelLabel: run.modelLabel
      });
      this.promptRefreshState = {
        state: "done",
        reason: run.reason,
        startedAt: run.startedAt,
        finishedAt,
        error: null,
        lastRun: this._promptRefreshLastRun(run, {
          state: outcome.skipped ? "partial" : "done",
          updated: outcome.updated,
          skipped: outcome.skipped,
          message,
          finishedAt
        })
      };
      // Persist the success activity along with the prompt overrides already
      // written inside the mutation queue. A failure here must not turn a
      // completed refresh into an error: the prompts are already durable.
      try {
        await this.persist();
      } catch {}
      return this.getStatus();
    } catch (error) {
      return this._finishPromptRefreshFailure(run, error);
    }
  }

  async invokePromptRefreshSubagent(run, prompt, signal) {
    const subagents = this._service("subagents");
    if (!subagents || typeof subagents.startActivation !== "function") {
      throw new PromptRefreshError("subagent_unavailable", "当前宿主没有可用的 Subagent 服务，无法更新提示词。");
    }
    const providerInfo = run.providerInfo ?? this._service("subagents")?.getProvider?.("spawn") ?? null;
    const isolated = Boolean(
      providerInfo &&
      providerInfo?.capabilities?.agentPreset === true &&
      providerInfo?.inheritsParentContext === false
    );
    if (!isolated) {
      throw new PromptRefreshError(
        "subagent_unavailable",
        "当前宿主无法以受限模式启动 Subagent，未开始更新提示词。",
        "需要支持独立 chat preset 的 spawn Subagent。"
      );
    }
    if (run.model && providerInfo?.capabilities?.agentOptions !== true) {
      throw new PromptRefreshError(
        "model_unavailable",
        "当前 Subagent provider 不支持自定义模型。",
        "请改用默认模型。"
      );
    }
    const name = `onboard-prompt-${Date.now().toString(36).slice(-7)}`;
    let activation;
    try {
      activation = await subagents.startActivation({
        provider: "spawn",
        agentPreset: "chat",
        label: "Onboard Sync · 提示词更新",
        name,
        prompt: [{ type: "text", text: prompt }],
        parent: run.parent,
        signal,
        delivery: "caller",
        ...(run.model ? { agentOptions: { provider: run.model.provider, model: run.model.model } } : {})
      });
    } catch (error) {
      if (signal.aborted) {
        throw signal.reason instanceof Error ? signal.reason : new PromptRefreshError("cancelled", "已取消提示词更新。");
      }
      throw new PromptRefreshError(
        "subagent_unavailable",
        `无法启动 Subagent：${error?.message ?? error}`,
        "请检查会话状态与模型权限后重试。"
      );
    }
    try {
      const result = await new Promise((resolve, reject) => {
        let settled = false;
        let abortListener = null;
        const finish = (fn, value) => {
          if (settled) return;
          settled = true;
          if (abortListener) signal.removeEventListener("abort", abortListener);
          fn(value);
        };
        abortListener = () => {
          finish(reject, signal.reason instanceof Error ? signal.reason : new PromptRefreshError("cancelled", "已取消提示词更新。"));
        };
        if (signal.aborted) {
          abortListener();
          return;
        }
        signal.addEventListener("abort", abortListener, { once: true });
        Promise.resolve(activation.result).then(
          (value) => finish(resolve, value),
          (error) => finish(reject, error)
        );
      });
      if (signal.aborted) {
        throw signal.reason instanceof Error ? signal.reason : new PromptRefreshError("cancelled", "已取消提示词更新。");
      }
      if (result?.stopReason && result.stopReason !== "completed") {
        throw new PromptRefreshError(
          "generation_invalid",
          `Subagent 未正常完成（${result.stopReason}），本次提示词没有更新。`,
          "可重试或换用其他模型。"
        );
      }
      const text = promptRefreshOutputText(result);
      if (!text.trim()) {
        throw new PromptRefreshError(
          "generation_invalid",
          "Subagent 没有返回可解析的文本结果。",
          "可重试或换用其他模型。"
        );
      }
      return text;
    } finally {
      try {
        await activation.dispose?.();
      } catch {
        // Disposal is best effort; the result has already been determined.
      }
    }
  }

  async _finishPromptRefreshFailure(run, error) {
    const info = promptRefreshErrorInfo(error);
    const signal = run?.controller?.signal;
    const cancelled = Boolean(signal?.aborted) || info.code === "cancelled" || info.code === "aborted";
    const finishedAt = new Date().toISOString();
    if (cancelled) {
      const message = "已取消提示词更新。";
      this.promptRefreshState = {
        state: "idle",
        reason: run?.reason ?? null,
        startedAt: run?.startedAt ?? null,
        finishedAt,
        error: null,
        lastRun: this._promptRefreshLastRun(run, { state: "cancelled", message, finishedAt })
      };
      this.addActivity("info", "已取消提示词更新，原有提示词保持不变。");
      return this.getStatus();
    }
    this.promptRefreshState = {
      state: "error",
      reason: run?.reason ?? this.promptRefreshState.reason ?? null,
      startedAt: run?.startedAt ?? null,
      finishedAt,
      error: { ...info, at: finishedAt },
      lastRun: this._promptRefreshLastRun(run, {
        state: "failed",
        message: info.message,
        finishedAt
      })
    };
    this.addActivity("error", `提示词更新未完成：${info.message}${info.hint ? ` ${info.hint}` : ""}`, {
      code: info.code,
      hint: info.hint
    });
    return this.getStatus();
  }

  async resetPromptOverrides() {
    // Abort and await a running update before entering the mutation queue.
    // Waiting for run.promise inside the queue would deadlock when the run is
    // itself waiting to enqueue its result.
    const run = this.promptRefreshRun;
    if (run) {
      this.abortPromptRefresh("settings");
      try {
        await run.promise;
      } catch {}
    }
    return this.enqueueMutation(() => this.applyResetPromptOverrides());
  }

  async applyResetPromptOverrides() {
    if (!Object.keys(this.settings.promptOverrides ?? {}).length) return this.getStatus();
    const previous = this.settings;
    this.settings = { ...previous, promptOverrides: {} };
    try {
      await this.persist();
    } catch (error) {
      this.settings = previous;
      throw error;
    }
    this.addActivity("override", "已清空提示词覆盖，恢复使用仓库原文提示词。");
    return this.getStatus();
  }

  // -------------------------------------------------------------------------
  // Settings & overrides
  // -------------------------------------------------------------------------

  enqueueMutation(task) {
    const run = this.mutationChain.catch(() => {}).then(task);
    this.mutationChain = run.catch(() => {});
    return run;
  }

  // -------------------------------------------------------------------------
  // Repository workspaces
  // -------------------------------------------------------------------------
  // Each repository is a complete Onboard workspace (state, drafts, history,
  // insights, recipes and documents). Switching swaps the workspace rather
  // than filtering a merged snapshot, so nothing from repo A can leak into B.

  async addRepository(input = {}) {
    const registry = this.registry;
    if (!registry?.initialized) throw new Error("仓库列表尚未就绪，请稍后重试。");
    const repository = normalizeRepository(input?.repository ?? input, this.settings.repository);
    const existing = registry.entry(repositorySlug(repository));
    if (existing?.kind === "documents") {
      const error = new Error("该仓库已是只读文档仓库，请直接从仓库列表切换查看。");
      error.code = "repository_document_source";
      throw error;
    }
    const { entry } = await registry.add({ repository, kind: "standards", activate: false });
    return this.switchRepository({ key: entry.key });
  }

  /**
   * Open a repository as a standards workspace after its reviewed snapshot is
   * ready. An already-enrolled read-only documents workspace is promoted in
   * place (same folder, registry key and history): its read-only document rows
   * are removed first so the standards host never inherits a dual-role mix.
   */
  async openStandardsRepository(input = {}) {
    const registry = this.registry;
    if (!registry?.initialized) throw new Error("仓库列表尚未就绪，请稍后重试。");
    let repository;
    try {
      repository = normalizeRepository(input?.repository ?? input, this.settings.repository);
    } catch (error) {
      return Promise.reject(error);
    }
    const key = repositorySlug(repository);
    let existing = registry.entry(key);
    if (existing?.kind === "documents") {
      const isActive = existing.key === registry.activeKey;
      const targetRoot = registry.rootFor(existing);
      const store = isActive ? this.store : new OnboardStore(targetRoot);
      if (!isActive) await store.ensure();
      const library = isActive ? this.documents : new DocumentLibrary(store, this.client);
      if (!isActive) await library.init();
      const rows = (library.rows ?? []).filter(row => repositorySlug(row.repository) === key);
      for (const row of rows) {
        await library.change({ action: "remove", repository: row.repository, branch: row.branch });
      }
      existing = await registry.convertToStandards(key, repository);
    } else if (existing) {
      existing = (await registry.add({ repository, kind: "standards", activate: false })).entry;
    } else {
      existing = (await registry.add({ repository, kind: "standards", activate: false })).entry;
    }
    return this.switchRepository({ key: existing.key });
  }

  async switchRepository(input = {}) {
    const registry = this.registry;
    if (!registry?.initialized) throw new Error("仓库列表尚未就绪，请稍后重试。");
    const requested = input && typeof input === "object" ? input : {};
    let entry = null;
    if (requested.key) entry = registry.entry(requested.key);
    else if (requested.repository) {
      let repository;
      try {
        repository = normalizeRepository(requested.repository, this.settings.repository);
      } catch (error) {
        return Promise.reject(error);
      }
      entry = registry.entry(repositorySlug(repository));
    }
    if (!entry) throw new Error("该仓库不在仓库列表中。");
    if (entry.key === registry.activeKey && entry.key === repositorySlug(this.settings.repository) && entry.kind === this.workspaceKind) {
      if (repositoryKey(entry.repository) !== repositoryKey(this.settings.repository)) {
        return this.saveSettings({ repository: entry.repository });
      }
      return this.getStatus();
    }
    const run = this.repositorySwitchChain.catch(() => {}).then(() => this.performRepositorySwitch(entry));
    this.repositorySwitchChain = run.catch(() => {});
    return run;
  }

  async removeRepository(input = {}) {
    const registry = this.registry;
    if (!registry?.initialized) throw new Error("仓库列表尚未就绪，请稍后重试。");
    const key = typeof input === "string" ? input : input?.key ?? input?.repository;
    await registry.remove(key);
    return this.getStatus();
  }

  async performRepositorySwitch(entry) {
    const registry = this.registry;
    const oldEntry = registry.activeEntry();
    const oldStore = this.store;
    const oldRoot = this.root;
    const oldKind = this.workspaceKind;
    const ctx = this.ctx;
    const savedPrompt = this.systemPrompt;
    let fresh = null;
    let targetStore = null;
    let movedDocuments = 0;
    let replaced = false;
    let registryActivated = false;
    const useSeedFor = item => item.kind === "standards" && Boolean(item.primary) &&
      repositorySlug(item.repository) === repositorySlug(DEFAULT_SETTINGS.repository);
    try {
      await this.stop();
      const targetRoot = registry.rootFor(entry);
      targetStore = new OnboardStore(targetRoot);
      await targetStore.ensure();
      // A repository's cached documents belong with that repository. Move
      // them out of the workspace being left before the new host boots.
      movedDocuments = await moveDocumentsBetweenWorkspaces({ fromStore: oldStore, toStore: targetStore, slug: entry.key });
      fresh = new OnboardHost({
        root: targetRoot,
        config: { ...(this.baseConfig || {}), repository: entry.repository },
        store: targetStore,
        client: this.client,
        logger: this.logger,
        autoRefresh: this.autoRefresh,
        registry,
        workspaceKind: entry.kind,
        useSeed: useSeedFor(entry),
        baseConfig: this.baseConfig
      });
      fresh.setContext(ctx);
      await fresh.init();
      // A repository's branch can be changed while it is not active. Make
      // sure the opened workspace also follows the registry once more; this
      // is an explicit role choice for that workspace, never a silent merge.
      if (entry.kind === "standards" && repositoryKey(fresh.settings.repository) !== repositoryKey(entry.repository)) {
        await fresh.saveSettings({ repository: entry.repository });
      }
      await registry.setActive(entry.key);
      registryActivated = true;
      const previousChain = this.repositorySwitchChain;
      Object.assign(this, fresh);
      this.repositorySwitchChain = previousChain;
      replaced = true;
      if (savedPrompt) this.attachPrompt(savedPrompt);
      await this.start();
      return this.getStatus();
    } catch (error) {
      // Best-effort rollback keeps the UI usable if a target workspace cannot
      // be opened. Restore the registry pointer and any moved document rows
      // before rebuilding the previous host on the same object.
      if (replaced) {
        try {
          await this.stop();
        } catch {
          // The original switching error remains the actionable failure.
        }
      }
      if (oldEntry) {
        if (registryActivated && registry.activeKey !== oldEntry.key) {
          try { await registry.setActive(oldEntry.key); } catch { /* best effort */ }
        }
        if (movedDocuments > 0 && targetStore) {
          try {
            await moveDocumentsBetweenWorkspaces({ fromStore: targetStore, toStore: oldStore, slug: entry.key });
          } catch { /* Source rows remain on disk in the target; never delete them silently. */ }
        }
        if (registry.activeKey === oldEntry.key) {
          try {
            const rollback = new OnboardHost({
              root: oldRoot,
              config: { ...(this.baseConfig || {}), repository: oldEntry.repository },
              store: oldStore,
              client: this.client,
              logger: this.logger,
              autoRefresh: this.autoRefresh,
              registry,
              workspaceKind: oldKind,
              useSeed: useSeedFor(oldEntry),
              baseConfig: this.baseConfig
            });
            rollback.setContext(ctx);
            await rollback.init();
            const previousChain = this.repositorySwitchChain;
            Object.assign(this, rollback);
            this.repositorySwitchChain = previousChain;
            if (savedPrompt) this.attachPrompt(savedPrompt);
            await this.start();
          } catch {
            // Keep the original switching error as the actionable failure.
          }
        }
      }
      throw error;
    }
  }

  saveSettings(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    // With a repository registry, choosing a different repository in Settings
    // adds/opens that repository's own workspace instead of overwriting the
    // current workspace's standards. The old and new repos stay side by side.
    if (this.registry?.initialized && input.repository !== undefined && input.repository !== null) {
      try {
        const next = normalizeRepository(input.repository, this.settings.repository);
        if (repositorySlug(next) !== repositorySlug(this.settings.repository)) {
          const existing = this.registry.entry(repositorySlug(next));
          if (existing) return this.switchRepository({ key: existing.key });
          return this.addRepository({ repository: next });
        }
        if (this.workspaceKind === "documents" &&
            repositoryKey(next) !== repositoryKey(this.settings.repository)) {
          throw new Error("文档仓库的分支由文档来源固定；请先在文档库中移除该来源，再重新添加新分支。");
        }
      } catch (error) {
        return Promise.reject(error);
      }
    }
    // A newly queued repository/pause change must cancel any settings-triggered
    // refresh immediately, instead of waiting behind its network request in the
    // mutation queue. The refresh itself runs after the mutation chain is
    // released (see below), so follow-up saves can start right away.
    if (input.repository !== undefined || input.paused === true) this.abortActiveRun("settings");
    const applied = this.enqueueMutation(() => this.applySettings(input));
    return applied.then(async (outcome) => {
      if (this.registry?.initialized) {
        // Keep the registry's branch in step with Settings for standards
        // workspaces. Without this, switching away and back would read the
        // old ref from repositories.json and invalidate this state as stale.
        const entry = this.registry.entry(repositorySlug(this.settings.repository));
        if (entry && repositoryKey(entry.repository) !== repositoryKey(this.settings.repository)) {
          await this.registry.add({ repository: this.settings.repository, kind: entry.kind, activate: false });
        }
      }
      if (outcome?.awaitRefresh) return this.refresh("settings");
      return outcome?.snapshot ?? this.getStatus();
    });
  }

  async applySettings(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    // Ordinary persists also take the store's role lock before touching
    // state.json. Let those queued writes drain first, so holding the lock
    // while waiting for writeChain can never deadlock against them.
    await this.writeChain.catch(() => {});
    return withRoleLock(this.store, () => this.applySettingsLocked(input));
  }

  async applySettingsLocked(input) {
    const suppliedRepository = Object.prototype.hasOwnProperty.call(input, "repository") &&
      input.repository !== null && input.repository !== undefined;
    // An empty object/string is not a deliberate repository choice. In
    // particular, `{}` must not act as the recovery key for missing authority
    // merely because normalizeRepository() can fill it from old defaults.
    const explicitRepository = suppliedRepository &&
      ((typeof input.repository === "string" && input.repository.trim().length > 0) ||
       (typeof input.repository === "object" && !Array.isArray(input.repository) &&
        ((typeof input.repository.slug === "string" && input.repository.slug.trim().length > 0) ||
         (typeof input.repository.owner === "string" && input.repository.owner.trim().length > 0 &&
          typeof input.repository.repo === "string" && input.repository.repo.trim().length > 0))));
    let repoInput;
    if (typeof input.repository === "string") {
      repoInput = { ...this.settings.repository, slug: input.repository.trim() };
    } else if (input.repository && typeof input.repository === "object") {
      repoInput = { ...this.settings.repository, ...input.repository };
    } else {
      repoInput = this.settings.repository;
    }
    let nextRepo;
    try {
      nextRepo = normalizeRepository(repoInput);
    } catch (error) {
      throw new Error(error?.message ?? "仓库配置无效");
    }
    const currentRefresh = this.settings.promptRefresh ?? { enabled: false, model: null };
    const inputRefresh = input.promptRefresh && typeof input.promptRefresh === "object" ? input.promptRefresh : null;
    const candidate = normalizeSettings({
      repository: nextRepo,
      refreshIntervalSeconds: input.refreshIntervalSeconds ?? this.settings.refreshIntervalSeconds,
      paused: input.paused ?? this.settings.paused,
      injection: {
        ...this.settings.injection,
        ...(input.injection && typeof input.injection === "object" ? input.injection : {})
      },
      overrides: this.settings.overrides,
      promptRefresh: {
        enabled: inputRefresh && inputRefresh.enabled !== undefined ? inputRefresh.enabled === true : currentRefresh.enabled,
        model: inputRefresh && Object.prototype.hasOwnProperty.call(inputRefresh, "model") ? inputRefresh.model : currentRefresh.model
      },
      promptOverrides: this.settings.promptOverrides
    });
    if (candidate.promptRefresh.model && inputRefresh &&
        (Object.prototype.hasOwnProperty.call(inputRefresh, "model") || inputRefresh.enabled === true)) {
      const modelInfo = this.promptRefreshModelInfo();
      const chosen = candidate.promptRefresh.model;
      if (!modelInfo.customAllowed || !modelInfo.routes.some((route) => route.provider === chosen.provider && route.model === chosen.model)) {
        throw new Error("所选模型不在当前可用的 Subagent 模型列表中，请重新选择或改用默认模型。");
      }
    }
    if (input.refreshIntervalSeconds !== undefined) {
      const n = Number(input.refreshIntervalSeconds);
      if (!Number.isFinite(n) || n < LIMITS.refreshIntervalSeconds.min || n > LIMITS.refreshIntervalSeconds.max) {
        throw new Error(`刷新间隔需在 ${LIMITS.refreshIntervalSeconds.min}–${LIMITS.refreshIntervalSeconds.max} 秒之间。`);
      }
    }
    const prev = this.settings;
    let raw = null;
    let persistedRepository = null;
    let invalidPersistedRole = false;
    if (typeof this.store.readState === "function") {
      try {
        raw = await this.store.readState();
      } catch {
        throw new Error("Settings storage is unavailable. Try again without changing the repository.");
      }
      if (raw !== null && raw !== undefined) {
        persistedRepository = this.parsePersistedRole(raw);
        invalidPersistedRole = !persistedRepository;
      }
    }
    if (invalidPersistedRole && !explicitRepository) {
      // An explicit standards-repository choice is the user's deliberate
      // recovery action; ordinary settings cannot replace damaged evidence.
      throw new Error("Settings storage is unavailable. Try again without changing the repository.");
    }
    const prevKey = repositoryKey(prev.repository);
    const nextKey = repositoryKey(candidate.repository);
    const wasRoleStale = Boolean(this.roleStale);
    const authorityMissing = (raw === null || raw === undefined) && (this.authorityEstablished || wasRoleStale);
    if (authorityMissing && !explicitRepository) {
      throw new Error("The persisted standards authority is missing. Reload Onboard or explicitly select a repository to recover.");
    }
    // A stale host must not use an unrelated settings save to overwrite the
    // live state of the host that won the race, even when both instances were
    // configured with the same repository. Only an explicit repository choice
    // is a deliberate recovery action; viewing or changing other settings is
    // not. Missing-authority precedence above is kept for its existing UI.
    if (wasRoleStale && !explicitRepository) {
      throw new Error("The standards repository changed in another Onboard host. Reload before changing other settings.");
    }
    if (persistedRepository && repositoryKey(persistedRepository) !== prevKey) {
      // The in-memory settings of this host predate a role change committed
      // by another host. Saving an unrelated switch must not write the old
      // standards repository (nor its cache) back over that decision.
      if (!explicitRepository) {
        throw new Error("The standards repository changed in another Onboard host. Reload before changing other settings.");
      }
    }
    const persistedKey = persistedRepository ? repositoryKey(persistedRepository) : null;
    const repoChanged = prevKey !== nextKey || (persistedKey !== null && persistedKey !== nextKey);
    const firstEstablishment = !this.authorityEstablished && !wasRoleStale &&
      (raw === null || raw === undefined || invalidPersistedRole);
    // Explicitly saving the old slug is also a valid way to recover a stale
    // host after another host selected a different repository. Treat it like
    // a role selection so the old cache is discarded and a fresh seed/refresh
    // is started under the user's new decision.
    // A brand-new host likewise has no authority merely because in-memory
    // defaults happen to equal the submitted settings: its first save must
    // still check whether another host already uses that repository elsewhere.
    const roleChanged = repoChanged || firstEstablishment || authorityMissing || (wasRoleStale && explicitRepository);
    if (roleChanged) {
      const slug = `${nextRepo.owner}/${nextRepo.repo}`.toLowerCase();
      let conflict = true;
      try {
        conflict = await this.documents.conflictsWithDocuments(slug);
      } catch {
        // Unreadable document storage is a reason to fail closed.
      }
      // conflictsWithDocuments() reads the authoritative documents.json while
      // this role lock is held; no document commit can race this check. Never
      // call current()/await a DocumentLibrary reload here: those wait on this
      // library's writes queue, while a pending commit in that queue may be
      // waiting for this very role lock (a circular wait).
      if (conflict) {
        throw new Error('Check document storage and remove the read-only document source before using it for standards.');
      }
    }
    const wasPaused = prev.paused;
    if (roleChanged || candidate.paused) this.abortActiveRun(candidate.paused ? "paused" : "settings");
    const promptRefreshChanged = prev.promptRefresh.enabled !== candidate.promptRefresh.enabled ||
      prev.promptRefresh.model?.provider !== candidate.promptRefresh.model?.provider ||
      prev.promptRefresh.model?.model !== candidate.promptRefresh.model?.model;
    if (roleChanged || promptRefreshChanged) this.abortPromptRefresh(roleChanged ? "switch" : "settings");
    this.settings = candidate;
    // Keep the scheduler from starting a run against a half-switched cache
    // while the new seed/snapshot is loading.
    if (roleChanged) this.nextSyncAt = null;
    const notes = [];
    if (repoChanged) {
      notes.push(`数据源切换为 ${candidate.repository.owner}/${candidate.repository.repo}@${candidate.repository.ref}`);
    }
    if (roleChanged) {
      // The bundled seed belongs to the primary Onboard repository only. A
      // secondary standards workspace or a changed branch must never inherit
      // another repository's seed standards.
      this.cache = this.useSeed ? await this.store.loadSeed(candidate.repository) : null;
      if (this.cache) this.cache.repositoryKey = nextKey;
      this.failures = 0;
      this.status.error = null;
      this.status.state = this.cache ? "ok" : "idle";
      this.status.lastChange = null;
      this.meta.lastSuccessAt = null;
      this.status.lastSuccessAt = null;
    }
    if (prev.refreshIntervalSeconds !== candidate.refreshIntervalSeconds) {
      notes.push(`刷新间隔 ${prev.refreshIntervalSeconds}s → ${candidate.refreshIntervalSeconds}s`);
    }
    if (prev.paused !== candidate.paused) notes.push(candidate.paused ? "已暂停自动刷新" : "已恢复自动刷新");
    if (prev.injection.enabled !== candidate.injection.enabled) notes.push(candidate.injection.enabled ? "已开启上下文注入" : "已关闭上下文注入");
    if (prev.injection.maxChars !== candidate.injection.maxChars) notes.push(`常驻预算 ${prev.injection.maxChars} → ${candidate.injection.maxChars} 字符`);
    if (prev.injection.contextualMaxChars !== candidate.injection.contextualMaxChars) notes.push(`项目触发预算 ${prev.injection.contextualMaxChars} → ${candidate.injection.contextualMaxChars} 字符`);
    if (prev.promptRefresh.enabled !== candidate.promptRefresh.enabled) notes.push(candidate.promptRefresh.enabled ? "已开启提示词自动刷新" : "已关闭提示词自动刷新");
    if (promptRefreshChanged && candidate.promptRefresh.model) {
      notes.push(`提示词更新模型改为 ${candidate.promptRefresh.model.provider}/${candidate.promptRefresh.model.model}`);
    } else if (promptRefreshChanged && prev.promptRefresh.model && !candidate.promptRefresh.model) {
      notes.push("提示词更新模型改为跟随 DSH 默认");
    }
    if (notes.length) this.addActivity("setting", `设置已更新：${notes.join("；")}。`);
    if (candidate.paused) {
      this.nextSyncAt = null;
      this.status.syncing = false;
      if (this.status.state === "syncing") this.status.state = this.cache ? "ok" : "idle";
    } else if (roleChanged || wasPaused) {
      this.nextSyncAt = Date.now();
    } else if (prev.refreshIntervalSeconds !== candidate.refreshIntervalSeconds) {
      this.nextSyncAt = Date.now() + candidate.refreshIntervalSeconds * 1000;
    }
    // We already hold the role lock. Bypass persist()/writeChain here: an
    // ordinary persist started while this lock is held is queued behind us.
    await this.store.writeState(this.buildPersistedState(), {
      roleLocked: true,
      replaceRole: roleChanged,
      // An ordinary save (including pausing or changing an interval) cannot
      // recreate missing authority if state.json disappears between the read
      // above and the durable write. A deliberate role selection/recovery is
      // the only settings path allowed to establish or replace the role.
      requireExistingAuthority: !roleChanged
    });
    this.authorityEstablished = true;
    // Unrelated setting saves must also not clear a fail-closed state caused
    // by a transiently unreadable authority file. An explicit repository save
    // is the user's reselection (including deliberately choosing the old slug
    // back after another host changed it).
    if (roleChanged) {
      this.roleStale = null;
      if (this.status.error?.code === "stale_role") {
        this.status.error = null;
        this.status.state = this.cache ? "ok" : "idle";
      }
    }
    const awaitRefresh = roleChanged && !candidate.paused;
    if (!awaitRefresh && wasPaused && !candidate.paused && !this.syncing) {
      // Let the scheduler pick it up immediately; no need to block the save.
      this.nextSyncAt = Date.now();
    }
    return { snapshot: this.getStatus(), awaitRefresh };
  }

  setStandard(request = {}) {
    return this.enqueueMutation(() => this.applySetStandard(request));
  }

  async applySetStandard(request = {}) {
    const id = typeof request.id === "string" ? request.id.trim() : "";
    if (!id) throw new Error("缺少标准 id。");
    const standard = (this.cache?.standards ?? []).find((s) => s.id === id);
    if (!standard) throw new Error(`找不到标准「${id}」。`);
    if (request.activation !== undefined && request.activation !== null && !ACTIVATIONS.includes(request.activation)) {
      throw new Error(`生效方式必须是 ${ACTIVATIONS.join(" / ")}。`);
    }
    const next = { ...this.settings.overrides };
    const current = { ...(next[id] ?? {}) };
    let changed = false;
    if (request.enabled !== undefined) {
      if (request.enabled === null) {
        if ("enabled" in current) {
          delete current.enabled;
          changed = true;
        }
      } else if (typeof request.enabled === "boolean") {
        if (current.enabled !== request.enabled) {
          current.enabled = request.enabled;
          changed = true;
        }
      }
    }
    if (request.activation !== undefined) {
      if (request.activation === null) {
        if ("activation" in current) {
          delete current.activation;
          changed = true;
        }
      } else if (current.activation !== request.activation) {
        current.activation = request.activation;
        changed = true;
      }
    }
    if (!changed) return this.getStatus();
    if (Object.keys(current).length) next[id] = current;
    else delete next[id];
    this.settings = { ...this.settings, overrides: next };
    const eff = effectiveStandards(this.cache, this.settings).find((s) => s.id === id);
    const notes = [];
    if (request.enabled === false) notes.push("已在本机停用");
    else if (request.enabled === true) notes.push("已在本机启用");
    if (request.activation) notes.push(`生效方式改为 ${request.activation}`);
    else if (request.activation === null) notes.push("生效方式恢复仓库默认");
    if (request.enabled === null) notes.push("启用状态恢复仓库默认");
    this.addActivity("override", `本地覆盖：「${standard.title}」${notes.join("，") || "已更新"}。`, { id, override: next[id] ?? null });
    await this.persist();
    return { ...this.getStatus(), effectiveActivation: eff?.effectiveActivation ?? standard.activation };
  }

  resetOverrides() {
    return this.enqueueMutation(() => this.applyResetOverrides());
  }

  async applyResetOverrides() {
    if (Object.keys(this.settings.overrides).length === 0) return this.getStatus();
    this.settings = { ...this.settings, overrides: {} };
    this.addActivity("override", "已清空全部本地覆盖，恢复仓库默认。");
    await this.persist();
    return this.getStatus();
  }

  // -------------------------------------------------------------------------
  // Read surfaces
  // -------------------------------------------------------------------------

  countsFor(settings = this.settings) {
    this.checkRoleAuthoritySync();
    const items = effectiveStandards(this.cache, settings);
    const auto = (standard) => Boolean(standard.enabled && agentPromptText(standard));
    return {
      total: items.length,
      enabled: items.filter((s) => s.enabled).length,
      // Lanes describe text that can actually enter a prompt. A legacy rule
      // without a valid English `prompt` is still readable via tools, but it
      // must never inflate "always / matching / manual" or the recipe counts.
      always: items.filter((s) => auto(s) && s.effectiveActivation === "always").length,
      matching: items.filter((s) => auto(s) && s.effectiveActivation === "matching").length,
      manual: items.filter((s) => auto(s) && s.effectiveActivation === "manual").length,
      core: items.filter((s) => s.priority === "core").length,
      recommended: items.filter((s) => s.priority === "recommended").length,
      optional: items.filter((s) => s.priority === "optional").length,
      overridden: items.filter((s) => s.overridden).length,
      disabled: items.filter((s) => !s.enabled).length,
      injectable: items.filter((s) => auto(s)).length,
      missingPrompt: items.filter((s) => s.enabled && !agentPromptText(s)).length
    };
  }

  counts() {
    return this.countsFor(this.settings);
  }

  /** Public recipe state for the shell banner, Overview and Delivery report. */
  recipeOverview(recipes = this.recipes) {
    this.checkRoleAuthoritySync();
    const standards = effectiveStandards(this.cache, this.settings);
    const resolved = resolveActiveRecipe(recipes, standards);
    const overlay = promptSettingsForActive(this.settings, recipes, standards);
    return {
      ...resolved.summary,
      effectiveCounts: overlay.applied ? this.countsFor(overlay.settings) : null
    };
  }

  getInjectionInfo() {
    this.checkRoleAuthoritySync();
    const promptSettings = this.effectivePromptSettings();
    const resident = renderResidentPrompt(this.cache, promptSettings);
    const effective = effectiveStandards(this.cache, promptSettings);
    const contextualRules = sortStandards(effective.filter((s) => s.enabled && s.effectiveActivation === "matching" && agentPromptText(s))).map((s) => ({
      id: s.id,
      title: s.title,
      rule: s.rule,
      workspaces: s.match.workspaces,
      priority: s.priority,
      owner: s.owner
    }));
    const workspaces = this.activeAgentWorkspaces();
    const activeSessions = workspaces.map((cwd) => {
      const combined = this.renderCombined(cwd);
      return {
        cwd,
        matched: combined.contextual.included,
        text: combined.text,
        chars: combined.chars,
        resident: combined.resident,
        contextual: combined.contextual
      };
    });
    return {
      enabled: this.settings.injection.enabled,
      bound: Boolean(this.systemPrompt),
      promptError: this.promptError,
      resident,
      contextualRules,
      activeSessions,
      all: renderAllStandardsPrompt(this.cache, this.settings)
    };
  }

  /**
   * A draft opened from scratch has no sourcePath. Once its PR is merged, the
   * next fresh snapshot tells us the canonical file path; adopting it turns the
   * draft into a normal revision of that standard so later edits and re-submits
   * keep working without a stale-path error.
   */
  adoptMergedDraftSources() {
    if (!this.cache || this.cache.seed) return false;
    const standards = this.cache.standards ?? [];
    if (!standards.length) return false;
    const key = repositoryKey(this.settings.repository);
    let changed = false;
    this.drafts = this.drafts.map((draft) => {
      if (draft.sourcePath || draft.proposal?.state !== "merged") return draft;
      if (draft.repositoryKey && draft.repositoryKey !== key) return draft;
      const match = standards.find((standard) => standard.id === draft.id);
      if (!match) return draft;
      changed = true;
      return { ...draft, sourcePath: match.sourcePath };
    });
    return changed;
  }

  getStatus() {
    this.checkRoleAuthoritySync();
    const key = repositoryKey(this.settings.repository);
    const effective = effectiveStandards(this.cache, this.settings);
    const cacheRepository = this.cache?.repository ?? this.settings.repository;
    const cacheRef = cacheRepository.ref ?? this.settings.repository.ref;
    // Only a live GitHub snapshot carries a trustworthy resolved default
    // branch. The bundled seed keeps ref:"auto"; never present that as resolved.
    const resolvedAutoRef =
      this.settings.repository.ref === "auto" &&
      this.cache &&
      !this.cache.seed &&
      this.cache.repositoryKey === key &&
      cacheRef &&
      cacheRef !== "auto"
        ? cacheRef
        : null;
    const standards = sortStandards(effective).map((standard) =>
      publicStandard(standard, { repository: cacheRepository, manifest: this.cache?.manifest })
    );
    const currentDrafts = this.drafts
      .filter((draft) => !draft.repositoryKey || draft.repositoryKey === key)
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    return {
      ok: true,
      generatedAt: nowIso(),
      version: PLUGIN_VERSION,
      workspaceKind: this.workspaceKind,
      repositories: this.registry?.list?.() ?? [],
      documentSources: this.documents.list(),
      documentStorageError: this.documents.loadError,
      settings: this.settings,
      repository: {
        ...this.settings.repository,
        key,
        kind: this.workspaceKind,
        ...(resolvedAutoRef ? { resolvedRef: resolvedAutoRef } : {}),
        url:
          this.cache?.sourceUrl ??
          (cacheRef === "auto"
            ? `https://github.com/${cacheRepository.owner}/${cacheRepository.repo}`
            : `https://github.com/${cacheRepository.owner}/${cacheRepository.repo}/tree/${cacheRef}`)
      },
      status: {
        state: this.status.state,
        paused: this.settings.paused,
        syncing: Boolean(this.syncing),
        lastAttemptAt: this.status.lastAttemptAt,
        lastSuccessAt: this.status.lastSuccessAt,
        lastCheckedAt: this.status.lastCheckedAt,
        nextSyncAt:
          this.workspaceKind === "documents" || this.settings.paused
            ? null
            : this.nextSyncAt
              ? new Date(this.nextSyncAt).toISOString()
              : null,
        error: this.status.error,
        failures: this.failures,
        source:
          this.workspaceKind === "documents"
            ? "documents"
            : this.cache?.seed
              ? "seed"
              : this.cache
                ? "github"
                : "none",
        staleRole: Boolean(this.roleStale),
        revision: this.cache?.revision ?? null,
        treeSha: this.cache?.treeSha ?? null,
        changed: this.status.changed,
        lastChange: this.status.lastChange ?? null,
        lastChangedAt: this.status.lastChangedAt ?? null
      },
      manifest: this.cache?.manifest ?? null,
      manifestSource: this.cache?.manifestSource ?? "auto",
      standards,
      drafts: currentDrafts.map(publicDraft),
      draftsArchived: this.drafts.length - currentDrafts.length,
      counts: this.counts(),
      recipe: this.recipeOverview(),
      injection: this.getInjectionInfo(),
      promptRefresh: this.promptRefreshSnapshot(),
      activity: this.activity,
      warnings: this.cache?.warnings ?? [],
      history: this.historyView(),
      historyLimit: HISTORY_LIMITS.maxEntries,
      cache: {
        restoredFrom: this.cache?.restoredFrom ?? null,
        restoredAt: this.cache?.restoredAt ?? null
      },
      doctor: {
        lastCheckedAt: this.lastDoctorAt,
        overall: this.lastDoctorReport?.overall ?? null
      },
      storage: { dataDir: this.root, statePath: this.store.statePath, seed: Boolean(this.cache?.seed) },
      insights: {
        hasActivity: this.insights.totals.promptRenders + this.insights.totals.toolCalls > 0,
        promptRenders: this.insights.totals.promptRenders,
        promptChars: this.insights.totals.promptChars,
        toolCalls: this.insights.totals.toolCalls,
        toolGets: this.insights.totals.toolGets,
        toolSearches: this.insights.totals.toolSearches,
        toolLists: this.insights.totals.toolLists,
        searchMisses: this.insights.totals.searchMisses,
        omitted: this.insights.totals.omitted
      },
      sourceUrl: this.cache?.sourceUrl ?? `https://github.com/${this.settings.repository.owner}/${this.settings.repository.repo}`
    };
  }

  preview(cwd) {
    const workspace = normalizeCwd(cwd);
    const combined = this.renderCombined(workspace || null);
    return {
      workspace,
      resident: combined.resident,
      contextual: combined.contextual,
      combined: combined.text,
      chars: combined.chars,
      recipe: this.recipeOverview(),
      repository: this.settings.repository,
      revision: this.cache?.revision ?? null,
      contentRevision: this.cache?.contentRevision ?? null,
      generatedAt: nowIso()
    };
  }

  /**
   * Compile a DeepSeek Flow preview from the current team standards. Pure data:
   * no GitHub call, no DSF write. The client imports explicitly through DSF's
   * own dflow/put + dflow/activate RPCs.
   */
  bridgePreview(request = {}) {
    this.checkRoleAuthoritySync();
    const effective = effectiveStandards(this.cache, this.settings);
    return previewBridgeFlow({
      standards: effective,
      repository: this.cache?.repository,
      revision: this.cache?.revision,
      request: request ?? {}
    });
  }

  // -------------------------------------------------------------------------
  // Tool handlers
  // -------------------------------------------------------------------------

  /**
   * Resolve the workspace a tool call belongs to without changing the
   * tool's public parameters: an explicit args.cwd wins, otherwise use the
   * calling session's cwd from the DSH tool execution context. Attribution is
   * best-effort — an unresolvable workspace is simply omitted, never guessed.
   */
  toolCwd(args = {}, exec = {}) {
    const explicit = normalizeCwd(args?.cwd);
    if (explicit) return explicit;
    const candidates = [
      exec?.cwd,
      exec?.agent?.session?.header?.cwd,
      exec?.session?.header?.cwd,
      exec?.agent?.session?.cwd,
      exec?.session?.cwd
    ];
    for (const candidate of candidates) {
      const cwd = normalizeCwd(candidate);
      if (cwd) return cwd;
    }
    // Fallback for hosts that expose cwd through the workingDirectory service.
    try {
      const service = this.ctx?.get?.("workingDirectory");
      const session = exec?.agent?.session ?? exec?.session;
      const fromService = session ? service?.get?.(session) : "";
      return normalizeCwd(fromService);
    } catch {
      return "";
    }
  }

  toolList(args = {}, exec = {}) {
    if (!this.checkRoleAuthoritySync()) {
      return {
        source: "none",
        repository: null,
        revision: null,
        rulesRevision: null,
        count: 0,
        standards: [],
        hint: "Onboard is reloading: the standards repository changed in another Onboard host. Do not use standards from the previous role."
      };
    }
    const effective = effectiveStandards(this.cache, this.settings);
    const query = typeof args.query === "string" ? args.query.trim() : "";
    const activation = ACTIVATIONS.includes(args.activation) ? args.activation : null;
    const includeDisabled = args.includeDisabled === true;
    const cwd = this.toolCwd(args, exec);
    let items = effective.filter((s) => includeDisabled || s.enabled);
    if (activation) items = items.filter((s) => s.effectiveActivation === activation);
    if (query) items = items.filter((s) => standardMatchesQuery(s, query));
    items = sortStandards(items);
    const origin = this.cache?.repository;
    const result = {
      source: this.cache ? (this.cache.seed ? "seed" : "github") : "none",
      repository: origin ? `${origin.owner}/${origin.repo}@${origin.ref}` : null,
      revision: this.cache?.revision ?? null,
      rulesRevision: this.cache?.contentRevision ?? null,
      count: items.length,
      standards: items.map((s) => ({
        id: s.id,
        title: s.title,
        rule: s.rule,
        prompt: s.prompt || "",
        priority: s.priority,
        activation: s.effectiveActivation,
        ...(s.effectiveActivation === "matching" ? { workspaces: s.match.workspaces, matched: cwd ? matchWorkspaces(s, cwd) : undefined } : {}),
        tags: s.tags,
        owner: s.owner,
        ...(s.enabled ? {} : { enabled: false })
      })),
      ...(items.length
        ? { hint: "Call onboard_get(id) for full guidance." }
        : { hint: query ? "No matches. Call onboard_list without filters." : "No enabled standards. Enable or sync them in Onboard Sync." })
    };
    this.insights = recordToolCall(this.insights, {
      tool: "list",
      ids: items.map((s) => s.id),
      cwd,
      count: items.length
    });
    this.scheduleInsightsPersist();
    return result;
  }

  toolGet(args = {}, exec = {}) {
    if (!this.checkRoleAuthoritySync()) {
      throw new Error("Onboard is reloading: the standards repository changed in another Onboard host. Reload Onboard Sync before reading standards.");
    }
    const id = typeof args.id === "string" ? args.id.trim().toLowerCase() : "";
    if (!id) throw new Error("Missing id. Call onboard_list or onboard_search first.");
    const effective = effectiveStandards(this.cache, this.settings);
    const found = effective.find((s) => s.id === id) ?? effective.find((s) => s.title.trim().toLowerCase() === id);
    if (!found) {
      const ids = sortStandards(effective).map((s) => s.id).slice(0, 24).join(", ");
      throw new Error(`Standard "${id}" not found. Available ids: ${ids || "(none)"}`);
    }
    const origin = this.cache?.repository;
    const result = {
      ...publicStandard(found, {}),
      revision: this.cache?.revision ?? null,
      source: this.cache ? (this.cache.seed ? "seed" : "github") : "none",
      repository: origin ? `${origin.owner}/${origin.repo}@${origin.ref}` : null,
      ...(found.enabled ? {} : { notice: "Disabled locally; not auto-injected. Enable it in Onboard Sync if needed." })
    };
    this.insights = recordToolCall(this.insights, {
      tool: "get",
      ids: [found.id],
      cwd: this.toolCwd(args, exec)
    });
    this.scheduleInsightsPersist();
    return result;
  }

  toolSearch(args = {}, exec = {}) {
    if (!this.checkRoleAuthoritySync()) {
      return {
        query: typeof args.query === "string" ? args.query.trim() : "",
        source: "none",
        revision: null,
        rulesRevision: null,
        count: 0,
        matches: [],
        hint: "Onboard is reloading: the standards repository changed in another Onboard host. Do not use standards from the previous role."
      };
    }
    const query = typeof args.query === "string" ? args.query.trim() : "";
    if (!query) throw new Error("Missing query. Use keywords, stack, or topic.");
    const limit = clampInt(args.limit, { min: 1, max: 10, fallback: 5 });
    const matches = searchStandards(this.cache, this.settings, query, { limit });
    const origin = this.cache?.repository;
    const result = {
      query,
      source: this.cache ? (this.cache.seed ? "seed" : "github") : "none",
      revision: this.cache?.revision ?? null,
      rulesRevision: this.cache?.contentRevision ?? null,
      count: matches.length,
      matches: matches.map((s) => ({
        id: s.id,
        title: s.title,
        rule: s.rule,
        prompt: s.prompt || "",
        priority: s.priority,
        activation: s.effectiveActivation,
        tags: s.tags,
        score: s.score
      })),
      hint: matches.length ? "Call onboard_get(id) for the full standard." : "No matches. Call onboard_list for all standards.",
      ...(origin ? { repository: `${origin.owner}/${origin.repo}@${origin.ref}` } : {})
    };
    // The query text itself is intentionally not recorded; only the matched
    // ids and counts reach the local ledger.
    this.insights = recordToolCall(this.insights, {
      tool: "search",
      ids: matches.map((s) => s.id),
      cwd: this.toolCwd(args, exec),
      count: matches.length
    });
    this.scheduleInsightsPersist();
    return result;
  }

  async refreshSources() {
    if (this.workspaceKind === "documents") {
      await this.documents.refreshAll();
      return { ok: true, skipped: true, documentsOnly: true, changed: false };
    }
    const [result] = await Promise.all([this.refresh('manual'), this.documents.refreshAll()]);
    return result;
  }

  async toolDocuments(args = {}) {
    try {
      if (!this.documents.current()) return { ok: false, error: 'storage' };
      const { action = 'list', repository, branch = 'main' } = args;
      if (action === 'read') {
        const doc = this.documents.read(args);
        const offset = args.offset ?? 0;
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > doc.text.length) return { ok: false, error: 'invalid_offset' };
        if (offset > 0 && !args.revision) return { ok: false, error: 'revision_required' };
        let end = Math.min(offset + 12000, doc.text.length);
        if (end < doc.text.length && /[\uD800-\uDBFF]/.test(doc.text[end - 1])) end--;
        return { ok: true, ...doc, offset, text: doc.text.slice(offset, end), nextOffset: end < doc.text.length ? end : null };
      }
      if (action === 'refresh') await this.documents.change({ action, repository, branch });
      else if (action !== 'list') return { ok: false, error: 'invalid_action' };
      const rows = this.documents.list().filter(r => r.enabled);
      if (!repository) return { ok: rows.every(row => !row.error && row.revision), sources: rows.map(({ files, ...row }) => ({ ...row, count: files.length })) };
      const requested = this.documents.find({ repository, branch });
      if (!requested.enabled) return { ok: false, error: 'disabled' };
      const row = rows.find(r => r.repository === requested.repository && r.branch === branch);
      return { ok: !row.error && !!row.revision, ...row, files: row.files.map(f => f.path) };
    } catch (e) { return { ok: false, error: e.message }; }
  }

  async toolSync() {
    const result = await this.refreshSources();
    const cache = this.cache;
    const origin = cache?.repository;
    const currentKey = repositoryKey(this.settings.repository);
    const summary = {
      ok: result.ok !== false,
      changed: Boolean(result.changed),
      revision: result.revision ?? cache?.revision ?? null,
      counts: result.counts ?? this.counts(),
      added: result.added ?? [],
      updated: result.updated ?? [],
      removed: result.removed ?? [],
      source: cache ? (cache.seed ? "seed" : "github") : "none",
      repository: origin ? `${origin.owner}/${origin.repo}@${origin.ref}` : null,
      ...(cache && cache.repositoryKey && cache.repositoryKey !== currentKey ? { stale: true } : {})
    };
    if (result.error) {
      summary.error = { message: result.error.message, hint: result.error.hint || "Check GitHub access, then retry onboard_sync." };
      summary.keptCache = Boolean(result.keptCache);
    }
    if (this.documents.rows.length || this.documents.loadError) {
      summary.documents = await this.toolDocuments();
      summary.allSourcesOk = summary.ok && summary.documents.ok;
    }
    return summary;
  }

  // -------------------------------------------------------------------------
  // Authoring Studio — drafts, validation and reviewable pull requests
  // -------------------------------------------------------------------------

  saveDraft(request = {}) {
    return this.enqueueMutation(() => this.applySaveDraft(request));
  }

  async applySaveDraft(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    const payload = input.draft && typeof input.draft === "object" ? input.draft : input;
    const key = repositoryKey(this.settings.repository);
    const localId = typeof input.localId === "string" ? input.localId.trim() : "";
    if (localId) {
      const index = this.drafts.findIndex((item) => item.localId === localId);
      if (index < 0) throw new Error("找不到要保存的草稿（可能已被删除）。");
      const existing = this.drafts[index];
      if (existing.repositoryKey && existing.repositoryKey !== key) {
        throw new Error("这篇草稿属于另一个仓库的数据源，请切换回原仓库后再编辑。");
      }
      assertDraftRevision(existing, requestRevision(input), "保存");
      const merged = mergeDraftContent(existing, payload, { now: nowIso() });
      if (!hasDraftSubstance(merged)) throw new Error("草稿还是空的：至少写一句 rule、标题或正文再保存。");
      this.drafts[index] = { ...merged, localId, repositoryKey: existing.repositoryKey || key };
      await this.persist();
      return this.getStatus();
    }
    const activeCount = this.drafts.filter((item) => !item.repositoryKey || item.repositoryKey === key).length;
    if (activeCount >= DRAFT_LIMITS.maxDrafts) {
      throw new Error(`草稿最多保留 ${DRAFT_LIMITS.maxDrafts} 篇，请先删除不用的草稿。`);
    }
    const merged = mergeDraftContent(null, payload, { now: nowIso(), localId: `draft-${randomBytes(5).toString("hex")}` });
    if (!hasDraftSubstance(merged)) throw new Error("草稿还是空的：至少写一句 rule、标题或正文再保存。");
    this.drafts.unshift({ ...merged, repositoryKey: key });
    await this.persist();
    return this.getStatus();
  }

  deleteDraft(request = {}) {
    return this.enqueueMutation(() => this.applyDeleteDraft(request));
  }

  async applyDeleteDraft(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    const localId = typeof input.localId === "string" ? input.localId.trim() : "";
    if (!localId) throw new Error("缺少要删除的草稿 localId。");
    const index = this.drafts.findIndex((item) => item.localId === localId);
    if (index < 0) throw new Error("找不到要删除的草稿（可能已被删除）。");
    assertDraftRevision(this.drafts[index], requestRevision(input), "删除");
    const [removed] = this.drafts.splice(index, 1);
    const label = removed.title || removed.id || "未命名草稿";
    const openProposal = removed.proposal?.state === "open";
    this.addActivity(
      "info",
      `已删除本地草稿「${label}」${openProposal ? `；GitHub 上的 PR #${removed.proposal.number} 不受影响` : ""}。`,
      openProposal ? { number: removed.proposal.number, url: removed.proposal.url } : null
    );
    await this.persist();
    return this.getStatus();
  }

  validateDraft(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    let payload = input.draft && typeof input.draft === "object" ? input.draft : input;
    if (!payload.sourcePath) {
      const localId = typeof input.localId === "string" ? input.localId : typeof payload.localId === "string" ? payload.localId : "";
      const stored = localId ? this.drafts.find((draft) => draft.localId === localId) : null;
      const merged = stored?.proposal?.state === "merged" || payload.proposal?.state === "merged";
      if (merged) {
        const match = (this.cache?.standards ?? []).find((standard) => standard.id === payload.id || standard.id === stored?.id);
        if (match) payload = { ...payload, sourcePath: match.sourcePath };
      }
    }
    const result = this.validateCurrentDraft(payload);
    return {
      ok: result.ok,
      errors: result.errors,
      warnings: result.warnings,
      targetPath: result.targetPath,
      action: result.action,
      budget: result.budget ?? null
    };
  }

  /**
   * Single host-side validation entry point: it always runs against the live
   * snapshot and settings, so the resident-budget simulation matches what
   * the DSH prompt section will actually render.
   */
  validateCurrentDraft(payload) {
    return validateDraftContent(payload, {
      existingStandards: this.cache?.standards ?? [],
      snapshot: this.cache ?? null,
      settings: this.settings
    });
  }

  refreshProposal(request = {}) {
    return this.enqueueMutation(() => this.applyRefreshProposal(request));
  }

  async applyRefreshProposal(request = {}) {
    this.assertRoleAuthoritySync();
    const input = request && typeof request === "object" ? request : {};
    const localId = typeof input.localId === "string" ? input.localId.trim() : "";
    if (!localId) throw new Error("缺少草稿 localId。");
    const index = this.drafts.findIndex((item) => item.localId === localId);
    if (index < 0) throw new Error("找不到草稿（可能已被删除）。");
    const draft = this.drafts[index];
    const key = repositoryKey(this.settings.repository);
    if (draft.repositoryKey && draft.repositoryKey !== key) throw new Error("这篇草稿属于另一个仓库的数据源。");
    if (!draft.proposal?.number) throw new Error("这篇草稿还没有提交过 PR。");
    if (typeof this.client.fetchPullRequest !== "function") throw new Error("当前 GitHub 客户端不支持查询 PR 状态。");
    let info;
    try {
      info = await this.client.fetchPullRequest({ repository: this.settings.repository, number: draft.proposal.number });
    } catch (error) {
      throw new Error(`无法获取 PR #${draft.proposal.number} 状态：${error?.message ?? error}`);
    }
    if (!(await this.checkRoleAuthority())) throw this.staleRoleError();
    return this.persistProposalState(index, info);
  }

  // -------------------------------------------------------------------------
  // Review Room — read PRs, merge or close them after a fresh server-side gate.
  // Nothing here trusts the client's copy of the verdict or headSha: both are
  // recomputed from GitHub inside the same serialized mutation that writes.
  // -------------------------------------------------------------------------

  reviewExistingStandards() {
    const key = repositoryKey(this.settings.repository);
    if (!this.cache || this.cache.seed || this.cache.repositoryKey !== key) return [];
    return this.cache.standards ?? [];
  }

  async fetchReviewDetail(request = {}) {
    this.assertRoleAuthoritySync();
    const number = parseReviewNumber(request?.number);
    if (typeof this.client.fetchReviewDetail !== "function") {
      throw new Error("当前 GitHub 客户端不支持审阅室读取 PR 详情。");
    }
    const raw = await this.client.fetchReviewDetail({ repository: this.settings.repository, number });
    // A merged/closed PR keeps its local outcome so the archive view can tell
    // the truth about the follow-up refresh and branch cleanup (the GitHub PR
    // itself has no idea whether this client managed to sync afterwards).
    const outcomeEntry = this.activity.find(
      (entry) =>
        entry?.kind === "review" &&
        entry.detail?.number === number &&
        (entry.detail?.action === "merged" || entry.detail?.action === "closed")
    );
    const reviewOutcome = outcomeEntry
      ? {
          action: outcomeEntry.detail.action,
          refreshOk: outcomeEntry.detail.refreshOk,
          branchCleanup: outcomeEntry.detail.branchCleanup ?? null,
          at: outcomeEntry.at
        }
      : null;
    return buildReviewDetail({
      ...raw,
      repository: this.settings.repository,
      existingStandards: this.reviewExistingStandards(),
      reviewOutcome
    });
  }

  async reviewList(request = {}) {
    this.assertRoleAuthoritySync();
    const input = request && typeof request === "object" ? request : {};
    if (typeof this.client.listPullRequests !== "function") {
      throw new Error("当前 GitHub 客户端不支持审阅室列出 PR。");
    }
    const wantedState = input.state === "open" ? "open" : "all";
    const raw = await this.client.listPullRequests({
      repository: this.settings.repository,
      state: wantedState,
      limit: 40
    });
    const repository = this.settings.repository;
    const items = [];
    let evaluated = 0;
    let attempted = 0;
    let skipped = 0;
    for (const pr of raw) {
      const item = normalizeReviewItem(pr, repository);
      item.summary = null;
      item.summaryError = null;
      if (item.state === "open" && item.sameRepo) {
        if (attempted >= REVIEW_LIST_DETAIL_LIMIT) {
          skipped += 1;
          item.summarySkipped = true;
        } else {
          attempted += 1;
          try {
            const detail = await this.fetchReviewDetail({ number: item.number });
            item.summary = summarizeReview(detail);
            evaluated += 1;
          } catch (error) {
            item.summaryError = String(error?.message ?? error);
          }
        }
      }
      items.push(item);
    }
    return {
      ok: true,
      generatedAt: nowIso(),
      repository: { ...repository },
      items,
      total: items.length,
      openCount: raw.filter((pr) => pr?.state === "open").length,
      evaluated,
      attempted,
      skipped,
      detailLimit: REVIEW_LIST_DETAIL_LIMIT
    };
  }

  reviewMerge(request = {}) {
    return this.enqueueMutation(() => this.applyReviewMerge(request));
  }

  async cleanupReviewBranch(branch) {
    if (typeof this.client.deleteBranch !== "function") return { ok: false, deleted: false, skipped: true };
    try {
      const deleted = await this.withRoleAuthority(() =>
        this.client.deleteBranch({ repository: this.settings.repository, branch })
      );
      return { ok: true, deleted: Boolean(deleted) };
    } catch (error) {
      if (error?.code === "stale_role") {
        return { ok: false, deleted: false, staleRole: true, message: String(error?.message ?? error) };
      }
      return { ok: false, deleted: false, message: String(error?.message ?? error) };
    }
  }

  async applyReviewDraftState(number, info) {
    let updated = 0;
    for (let index = 0; index < this.drafts.length; index += 1) {
      const draft = this.drafts[index];
      if (draft?.proposal?.number !== number) continue;
      if (info.state === "merged" && draft.proposal.state === "merged" && draft.sourcePath) continue;
      if (info.state === "closed" && draft.proposal.state === "closed") continue;
      await this.persistProposalState(index, info);
      updated += 1;
    }
    return updated;
  }

  async applyReviewMerge(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    const number = parseReviewNumber(input.number);
    const expectedSha = typeof input.headSha === "string" ? input.headSha.trim() : "";
    if (!/^[0-9a-f]{7,64}$/i.test(expectedSha)) {
      throw new Error("缺少审阅快照 headSha，请刷新审阅详情后重新确认。");
    }
    const detail = await this.fetchReviewDetail({ number });
    if (expectedSha !== detail.headSha) {
      throw new Error("PR 在审阅后有了新提交，请刷新审阅详情后重新确认。");
    }
    if (!detail.verdict?.mergeReady) {
      const blockers = Array.isArray(detail.verdict?.blockers) && detail.verdict.blockers.length
        ? detail.verdict.blockers.join("；")
        : "存在未通过的审阅门禁";
      throw new Error(`审阅门禁未通过：${blockers}`);
    }
    const merged = await this.withRoleAuthority(() =>
      this.client.mergePullRequest({
        repository: this.settings.repository,
        number,
        sha: detail.headSha,
        title: detail.title,
        message: "Reviewed via DSH Onboard Sync Review Room; gate checks passed before merge."
      })
    );
    const branchCleanup = await this.cleanupReviewBranch(detail.branch);
    let refresh;
    try {
      refresh = await this.refresh("manual");
    } catch (error) {
      refresh = { ok: false, error: { message: String(error?.message ?? error) } };
    }
    const draftUpdated = await this.applyReviewDraftState(number, {
      state: "merged",
      url: merged.url || detail.url,
      title: detail.title,
      branch: detail.branch,
      base: detail.base
    });
    this.addActivity("review", `审阅室已合并 PR #${number}：「${detail.title}」`, {
      number,
      url: merged.url || detail.url,
      sha: merged.sha,
      action: "merged",
      refreshOk: refresh?.ok !== false,
      branchCleanup
    });
    await this.persist();
    return {
      ok: true,
      action: "merge",
      number,
      merged: true,
      sha: merged.sha,
      url: merged.url || detail.url,
      title: detail.title,
      branchCleanup,
      refresh: {
        ok: refresh?.ok !== false,
        error: refresh?.error
          ? String(typeof refresh.error === "string" ? refresh.error : refresh.error.message ?? refresh.error)
          : null
      },
      draftUpdated,
      status: this.getStatus()
    };
  }

  reviewClose(request = {}) {
    return this.enqueueMutation(() => this.applyReviewClose(request));
  }

  async applyReviewClose(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    const number = parseReviewNumber(input.number);
    const expectedSha = typeof input.headSha === "string" ? input.headSha.trim() : "";
    if (!/^[0-9a-f]{7,64}$/i.test(expectedSha)) {
      throw new Error("缺少审阅快照 headSha，请刷新审阅详情后重新确认。");
    }
    const detail = await this.fetchReviewDetail({ number });
    if (expectedSha !== detail.headSha) {
      throw new Error("PR 在审阅后有了新提交，请刷新审阅详情后重新确认。");
    }
    if (!detail.verdict?.closeReady) {
      throw new Error("这个 PR 当前不能从审阅室关闭：仅支持关闭当前仓库、受管分支上开放中的 PR。");
    }
    const closed = await this.withRoleAuthority(() =>
      this.client.closePullRequest({ repository: this.settings.repository, number })
    );
    const branchCleanup = await this.cleanupReviewBranch(detail.branch);
    const draftUpdated = await this.applyReviewDraftState(number, {
      state: "closed",
      url: closed.url || detail.url,
      title: detail.title,
      branch: detail.branch,
      base: detail.base
    });
    this.addActivity("review", `审阅室已关闭 PR #${number}：「${detail.title}」（未合并）`, {
      number,
      url: closed.url || detail.url,
      action: "closed",
      branchCleanup
    });
    await this.persist();
    return {
      ok: true,
      action: "close",
      number,
      closed: true,
      url: closed.url || detail.url,
      title: detail.title,
      branchCleanup,
      draftUpdated,
      status: this.getStatus()
    };
  }

  async persistProposalState(index, info) {
    const draft = this.drafts[index];
    if (!draft?.proposal) return this.getStatus();
    const previous = draft.proposal;
    const nextState = ["open", "merged", "closed"].includes(info?.state) ? info.state : "open";
    const next = {
      ...previous,
      state: nextState,
      url: info?.url || previous.url,
      title: info?.title || previous.title,
      branch: info?.branch || previous.branch,
      base: info?.base || previous.base,
      checkedAt: nowIso()
    };
    let sourcePath = draft.sourcePath;
    if (nextState === "merged" && !sourcePath) {
      const merged = (this.cache?.standards ?? []).find((standard) => standard.id === draft.id);
      if (merged) sourcePath = merged.sourcePath;
    }
    this.drafts[index] = { ...draft, ...(sourcePath ? { sourcePath } : {}), proposal: next };
    if (previous.state !== nextState) {
      if (nextState === "merged") {
        this.addActivity("author", `PR #${next.number} 已合并：「${draft.title}」进入远端规范库。`, {
          id: draft.id,
          localId: draft.localId,
          number: next.number,
          url: next.url,
          state: "merged",
          action: "merged"
        });
      } else if (nextState === "closed") {
        this.addActivity("info", `PR #${next.number} 已关闭（未合并）：「${draft.title}」仍保留为本地草稿。`, {
          id: draft.id,
          localId: draft.localId,
          number: next.number,
          url: next.url,
          state: "closed"
        });
      }
    }
    await this.persist();
    return this.getStatus();
  }

  submitDraft(request = {}) {
    return this.enqueueMutation(() => this.applySubmitDraft(request));
  }

  async applySubmitDraft(request = {}) {
    const input = request && typeof request === "object" ? request : {};
    const localId = typeof input.localId === "string" ? input.localId.trim() : "";
    if (!localId) throw new Error("缺少要提交的草稿 localId。");
    const index = this.drafts.findIndex((item) => item.localId === localId);
    if (index < 0) throw new Error("找不到要提交的草稿（可能已被删除）。");
    const key = repositoryKey(this.settings.repository);
    let draft = this.drafts[index];
    if (draft.repositoryKey && draft.repositoryKey !== key) {
      throw new Error("这篇草稿属于另一个仓库的数据源，请切换回原仓库后再提交。");
    }
    assertDraftRevision(draft, requestRevision(input), "提交");

    // A PR may have been merged or closed since the draft was last touched.
    // Check before blocking so an already-merged draft can never dead-end.
    if (draft.proposal?.number && draft.proposal.state === "open" && typeof this.client.fetchPullRequest === "function") {
      let info;
      try {
        info = await this.client.fetchPullRequest({ repository: this.settings.repository, number: draft.proposal.number });
      } catch (error) {
        throw new Error(`无法确认已有 PR #${draft.proposal.number} 的状态：${error?.message ?? error}。请稍后重试，或在 GitHub 上查看。`);
      }
      await this.persistProposalState(index, info);
      draft = this.drafts[index] ?? draft;
    }
    if (draft.proposal?.state === "open") {
      throw new Error(`这篇草稿已有待审核的 PR #${draft.proposal.number}，请先在 GitHub 上合并或关闭它；也可以刷新 PR 状态后再试。`);
    }

    const before = this.validateCurrentDraft(draft);
    if (!before.ok) throw validationFailure(before);

    // Confirm the latest remote head before choosing a target path, so a
    // concurrently merged id collision can never corrupt the manifest.
    const refreshed = await this.refresh("manual");
    if (!refreshed || refreshed.ok === false) {
      const error = new Error(`提交前无法确认仓库最新状态：${refreshed?.error?.message || "同步失败"}`);
      error.code = refreshed?.error?.code || "refresh";
      throw error;
    }
    const refreshedDraft = this.drafts[index] ?? draft;
    if (!refreshedDraft.sourcePath && refreshedDraft.proposal?.state === "merged") {
      const merged = (this.cache?.standards ?? []).find((standard) => standard.id === refreshedDraft.id);
      if (merged) {
        refreshedDraft.sourcePath = merged.sourcePath;
        this.drafts[index] = refreshedDraft;
        await this.persist();
      }
    }
    draft = refreshedDraft;
    const validation = this.validateCurrentDraft(draft);
    if (!validation.ok) throw validationFailure(validation);
    if (typeof this.client.proposeChange !== "function") {
      throw new Error("当前 GitHub 客户端不支持提交变更，请更新插件后重试。");
    }

    const repo = this.settings.repository;
    const cacheRepository = this.cache?.repository ?? repo;
    const baseRef = this.cache && !this.cache.seed && cacheRepository.ref ? cacheRepository.ref : repo.ref;
    const baseLabel = baseRef && baseRef !== "auto" ? baseRef : "默认分支";
    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
    const branch = `onboard/${draft.id}-${stamp}-${randomBytes(2).toString("hex")}`;
    const actionVerb = ACTION_LABELS[validation.action] || "更新";
    const title =
      cleanProposalText(input.title, 160).replace(/\s+/g, " ") || `docs(onboard): ${actionVerb}「${draft.title}」(${draft.id})`;
    const description = cleanProposalText(input.description, DRAFT_LIMITS.descriptionChars);
    const body = buildProposalBody({
      draft,
      action: validation.action,
      targetPath: validation.targetPath,
      description,
      baseLabel
    });
    const manifest = this.cache?.manifestSource === "manifest" && (this.cache?.manifestFiles?.length ?? 0) > 0
      ? { path: MANIFEST_PATH, transform: (raw) => appendManifestPath(raw, validation.targetPath) }
      : null;

    let proposal;
    try {
      proposal = await this.withRoleAuthority(() =>
        this.client.proposeChange({
          repository: repo,
          baseRef,
          branch,
          title,
          body,
          files: [
            {
              path: validation.targetPath,
              content: validation.markdown,
              message: `docs(onboard): ${validation.action === "create" ? "add" : "update"} ${draft.id}`
            }
          ],
          manifest
        })
      );
    } catch (error) {
      if (error?.code === "stale_role") throw error;
      const wrapped = new Error(`提交 PR 失败：${error?.message ?? error}`);
      wrapped.code = error?.code || "submit";
      throw wrapped;
    }
    if (!proposal || !Number.isFinite(Number(proposal.number)) || !proposal.url) {
      throw new Error("GitHub 返回了不完整的 Pull Request 信息，请到仓库确认后再重试。");
    }
    const savedProposal = {
      number: Number(proposal.number),
      url: String(proposal.url),
      title: String(proposal.title || title),
      branch: String(proposal.branch || branch),
      base: String(proposal.base || baseRef),
      state: "open",
      submittedAt: proposal.submittedAt || nowIso(),
      fingerprint: draftFingerprint(draft)
    };
    this.drafts[index] = { ...draft, proposal: savedProposal };
    this.addActivity("author", `已提交 PR #${savedProposal.number}：${actionVerb}「${draft.title}」`, {
      id: draft.id,
      localId: draft.localId,
      number: savedProposal.number,
      url: savedProposal.url,
      branch: savedProposal.branch,
      action: validation.action,
      targetPath: validation.targetPath
    });
    await this.persist();
    return this.getStatus();
  }

  // -------------------------------------------------------------------------
  // Doctor & Time Machine
  // -------------------------------------------------------------------------

  currentHistoryEntries() {
    const slug = snapshotRepositorySlug({ repository: this.settings.repository });
    return this.history.filter((entry) => entry.repositoryKey === slug);
  }

  findCurrentHistoryEntry(id) {
    if (typeof id !== "string" || !id) return null;
    return this.currentHistoryEntries().find((entry) => entry.id === id) ?? null;
  }

  historyView() {
    // History snapshots contain standards text from the prior repository.
    // Return no rows when that role is no longer authoritative.
    if (!this.checkRoleAuthoritySync()) return [];
    const slug = snapshotRepositorySlug({ repository: this.settings.repository });
    const key = repositoryKey(this.settings.repository);
    const currentContent = this.cache && this.cache.repositoryKey === key ? this.cache.contentRevision ?? null : null;
    return this.history
      .filter((entry) => entry.repositoryKey === slug)
      .map((entry) =>
        describeHistoryEntry(entry, {
          current: Boolean(currentContent && entry.contentRevision === currentContent),
          currentCache: this.cache
        })
      )
      .filter(Boolean);
  }

  async persistHistory() {
    this.history = normalizeHistory(this.history);
    if (typeof this.store.writeHistory !== "function") return;
    const snapshot = this.history;
    this.writeHistoryChain = this.writeHistoryChain
      .catch(() => {})
      .then(() => this.store.writeHistory(snapshot));
    return this.writeHistoryChain;
  }

  /**
   * Automatic capture after a changed sync. Manual/imported/restored entries
   * are protected from eviction by automatic snapshots; if every slot is
   * protected the automatic snapshot is skipped rather than displacing useful
   * history. Failures are logged and never bubble into performRefresh.
   */
  async captureSyncSnapshot({ baseline = false, at, label } = {}) {
    try {
      if (!this.cache || this.cache.seed || !this.cache.standards?.length) return null;
      const kind = baseline ? "baseline" : "auto";
      const entry = buildHistoryEntry({
        cache: this.cache,
        settings: this.settings,
        kind,
        label: label || (baseline ? "首次同步基线" : "自动同步"),
        now: at
      });
      const protectedIds = this.history.filter((item) => item.kind !== "auto" && item.kind !== "baseline").map((item) => item.id);
      const result = addHistoryEntry(this.history, entry, { dedupeAuto: !baseline, protectIds: protectedIds });
      if (result.duplicate) return null;
      if (result.history.length > HISTORY_LIMITS.maxEntries) {
        this.logger.warn?.("[onboard-sync] history is full of protected snapshots; automatic snapshot skipped");
        return null;
      }
      this.history = result.history;
      await this.persistHistory();
      return result.entry;
    } catch (error) {
      this.logger.warn?.(`[onboard-sync] automatic snapshot skipped: ${error?.message ?? error}`);
      this.addActivity("error", `自动保存历史快照失败：${error?.message ?? error}`);
      return null;
    }
  }

  /**
   * Run the Doctor: a read-only GitHub probe plus local status, injection,
   * authoring and history checks. The previous in-memory report is diffed so
   * the UI can show what a re-check fixed or regressed.
   */
  async doctorRun(request = {}) {
    if (!this.checkRoleAuthoritySync() || this.roleStale) throw this.staleRoleError();
    const checkedKey = repositoryKey(this.settings.repository);
    const input = request && typeof request === "object" ? request : {};
    let probe = null;
    if (input.probe !== false) {
      try {
        probe = await probeRepository(this.client, { repository: this.settings.repository });
      } catch (error) {
        if (error?.code === "aborted") throw error;
        const info = describeSourceError(error);
        probe = { ok: false, error: { code: info.code, message: info.message, hint: info.hint } };
      }
    }
    if (!this.checkRoleAuthoritySync() || this.roleStale ||
        repositoryKey(this.settings.repository) !== checkedKey) throw this.staleRoleError();
    const report = runDoctor({
      status: this.getStatus(),
      probe,
      history: this.currentHistoryEntries(),
      tools: Array.isArray(this.toolNames) && this.toolNames.length ? this.toolNames : undefined
    });
    const previousAt = this.lastDoctorAt ?? null;
    const diff = this.lastDoctorReport ? diffDoctorReports(this.lastDoctorReport, report) : null;
    this.lastDoctorReport = report;
    this.lastDoctorAt = report.checkedAt;
    return { ok: true, report, diff, previousAt };
  }

  historyCreate(request = {}) {
    return this.enqueueMutation(() => this.applyHistoryCreate(request));
  }

  async applyHistoryCreate(request = {}) {
    this.assertRoleAuthoritySync();
    if (!this.cache || this.cache.seed || !this.cache.standards?.length) {
      throw new ValidationError("尚无来自 GitHub 的规范快照；请先完成一次同步再创建历史快照。");
    }
    const label = typeof request?.label === "string" ? request.label : "";
    const entry = buildHistoryEntry({ cache: this.cache, settings: this.settings, kind: "manual", label });
    const result = addHistoryEntry(this.history, entry, { dedupeAuto: false, evictProtected: true });
    this.history = result.history;
    this.addActivity("history", `已创建本机快照：「${entry.label}」（${entry.counts?.total ?? entry.standards.length} 条，rev ${entry.revision}）。`, {
      id: entry.id,
      kind: entry.kind
    });
    await this.persistHistory();
    await this.persist();
    return {
      ok: true,
      action: "create",
      entry: describeHistoryEntry(entry, {
        current: Boolean(this.cache?.contentRevision && entry.contentRevision === this.cache.contentRevision),
        currentCache: this.cache
      }),
      evicted: result.evicted,
      status: this.getStatus()
    };
  }

  historyDelete(request = {}) {
    return this.enqueueMutation(() => this.applyHistoryDelete(request));
  }

  async applyHistoryDelete(request = {}) {
    this.assertRoleAuthoritySync();
    const id = typeof request?.id === "string" ? request.id : "";
    const entry = this.findCurrentHistoryEntry(id);
    if (!entry) throw new ValidationError("找不到要删除的本机快照。");
    this.history = this.history.filter((item) => item.id !== id);
    this.addActivity("history", `已删除本机快照：「${entry.label}」。`, { id });
    await this.persistHistory();
    await this.persist();
    return { ok: true, action: "delete", deletedId: id, status: this.getStatus() };
  }

  historyCompare(request = {}) {
    this.assertRoleAuthoritySync();
    const key = repositoryKey(this.settings.repository);
    const before = this.findCurrentHistoryEntry(request?.beforeId);
    if (!before) throw new ValidationError("请选择当前仓库的历史快照进行对比。");
    let after;
    let afterView;
    if (!request?.afterId || request.afterId === "current") {
      if (!this.cache || this.cache.seed || this.cache.repositoryKey !== key || !this.cache.standards?.length) {
        throw new ValidationError("当前工作副本不是来自该仓库的有效同步，无法与当前状态对比。");
      }
      after = buildCurrentView({ cache: this.cache, settings: this.settings, now: nowIso(), id: "current", label: "当前状态" });
      afterView = describeHistoryEntry(after, { current: true, currentCache: this.cache });
      afterView = { ...afterView, id: "current", kind: "current", kindLabel: "当前状态", label: "当前状态" };
    } else {
      const entry = this.findCurrentHistoryEntry(request.afterId);
      if (!entry) throw new ValidationError("找不到用于对比的另一个历史快照。");
      after = entry;
      afterView = describeHistoryEntry(entry, {
        current: Boolean(this.cache?.contentRevision && entry.contentRevision === this.cache.contentRevision),
        currentCache: this.cache
      });
    }
    const comparison = compareSnapshots(before, after);
    const beforeView = describeHistoryEntry(before, {
      current: Boolean(this.cache?.contentRevision && before.contentRevision === this.cache.contentRevision),
      currentCache: this.cache
    });
    return { ok: true, before: beforeView, after: afterView, comparison };
  }

  historyExport(request = {}) {
    this.assertRoleAuthoritySync();
    const entry = this.findCurrentHistoryEntry(request?.id);
    if (!entry) throw new ValidationError("找不到要导出的本机快照。");
    const bundle = exportSnapshotBundle(entry);
    return {
      ok: true,
      filename: exportSnapshotFilename(entry),
      bundle,
      json: JSON.stringify(bundle, null, 2)
    };
  }

  historyImport(request = {}) {
    return this.enqueueMutation(() => this.applyHistoryImport(request));
  }

  async applyHistoryImport(request = {}) {
    this.assertRoleAuthoritySync();
    const text = typeof request?.text === "string" ? request.text : "";
    const entry = parseImportBundle(text, {
      repository: this.settings.repository,
      existingIds: this.history.map((item) => item.id)
    });
    const result = addHistoryEntry(this.history, entry, { dedupeAuto: false, evictProtected: true });
    this.history = result.history;
    this.addActivity("history", `已导入本机快照：「${entry.label}」（${entry.standards.length} 条，rev ${entry.revision}）。`, {
      id: entry.id,
      kind: "import"
    });
    await this.persistHistory();
    await this.persist();
    return {
      ok: true,
      action: "import",
      importedId: entry.id,
      entry: describeHistoryEntry(entry, { current: false, currentCache: this.cache }),
      evicted: result.evicted,
      status: this.getStatus()
    };
  }

  historyRestore(request = {}) {
    return this.enqueueMutation(() => this.applyHistoryRestore(request));
  }

  async applyHistoryRestore(request = {}) {
    const entry = this.findCurrentHistoryEntry(request?.id);
    if (!entry) throw new ValidationError("找不到要恢复的本机快照。");
    this.assertRoleAuthoritySync();

    // A restore must not race an in-flight fetch: cancel it and wait until its
    // stale result is discarded before replacing the working copy.
    if (this.activeRun) {
      const active = this.activeRun;
      this.abortActiveRun("restore");
      try {
        await active.promise;
      } catch {
        // aborted runs settle as stale results
      }
      if (!(await this.checkRoleAuthority())) throw this.staleRoleError();
      this.status.syncing = false;
      this.status.state = this.cache ? "ok" : "idle";
    }

    let beforeRestoreId = null;
    let nextHistory = this.history;
    const key = repositoryKey(this.settings.repository);
    if (this.cache && !this.cache.seed && this.cache.repositoryKey === key && this.cache.standards?.length) {
      try {
        const before = buildHistoryEntry({
          cache: this.cache,
          settings: this.settings,
          kind: "before-restore",
          label: "恢复前自动存档"
        });
        const result = addHistoryEntry(nextHistory, before, { protectIds: [entry.id] });
        if (result.history.length <= HISTORY_LIMITS.maxEntries) {
          nextHistory = result.history;
          beforeRestoreId = before.id;
        }
      } catch (error) {
        this.logger.warn?.(`[onboard-sync] before-restore snapshot skipped: ${error?.message ?? error}`);
      }
    }

    const restoreSettings = Boolean(request?.restoreSettings);
    const restored = applyRestoredSnapshot(entry, this.settings, { restoreSettings });
    this.cache = restored.cache;
    this.settings = restored.settings;
    this.history = normalizeHistory(nextHistory);
    this.failures = 0;
    this.status.state = "ok";
    this.status.error = null;
    this.status.changed = false;
    this.status.lastChange = null;
    this.scheduleNext();
    this.addActivity(
      "restore",
      `已恢复到本机快照「${entry.label}」（rev ${entry.revision}）${beforeRestoreId ? "；恢复前副本已自动存档" : ""}。下一次同步会重新校验 GitHub 远端。`,
      { id: entry.id, beforeRestoreId, restoreSettings }
    );
    await this.persistHistory();
    await this.persist();
    return { ok: true, action: "restore", restoredId: entry.id, beforeRestoreId, restoreSettings, status: this.getStatus() };
  }

  // -------------------------------------------------------------------------
  // Context Recipes & delivery (local-only presets + health report)
  // -------------------------------------------------------------------------

  recipesData() {
    this.checkRoleAuthoritySync();
    const standards = effectiveStandards(this.cache, this.settings);
    return {
      ok: true,
      state: this.recipes,
      summary: this.recipeOverview(),
      presets: buildRecipePresets(standards, { now: Date.now() }),
      limits: RECIPE_LIMITS,
      tones: RECIPE_TONES,
      layerLabels: RECIPE_LAYER_LABELS,
      generatedAt: nowIso()
    };
  }

  recipeSave(request = {}) {
    return this.enqueueMutation(() => this.applyRecipeSave(request));
  }

  async applyRecipeSave(request = {}) {
    const raw = request?.recipe && typeof request.recipe === "object" ? request.recipe : request;
    const draft = raw && typeof raw === "object" ? raw : {};
    const existingId = typeof draft.id === "string" && draft.id.trim() ? draft.id.trim() : null;
    const existing = existingId ? this.recipes.recipes.find((recipe) => recipe.id === existingId) ?? null : null;
    if (existingId && !existing) throw new Error("该场景配方已不存在，可能已被删除；请刷新后重试。");
    if (!existing && this.recipes.recipes.length >= RECIPE_LIMITS.maxRecipes) {
      throw new Error(`最多保存 ${RECIPE_LIMITS.maxRecipes} 个场景配方，请先删除一个再创建。`);
    }
    const standards = effectiveStandards(this.cache, this.settings);
    const now = Date.now();
    const recipe = normalizeRecipe(
      { ...draft, ...(existing ? { createdAt: existing.createdAt } : {}) },
      { id: existing?.id ?? null, standards, existingIds: this.recipes.recipes.map((item) => item.id), now }
    );
    const conflict = findRecipeNameConflict(this.recipes.recipes, recipe.name, recipe.id);
    if (conflict) throw new Error(`已有同名场景配方「${conflict.name}」，请换一个名称。`);
    const list = existing
      ? this.recipes.recipes.map((item) => (item.id === recipe.id ? recipe : item))
      : [...this.recipes.recipes, recipe];
    const wasActive = this.recipes.activeRecipeId === recipe.id;
    const nextRecipes = normalizeRecipesState({ ...this.recipes, savedAt: nowIso(), recipes: list }, { now });
    // Write first, commit second: a failed disk write leaves the live state,
    // the active recipe and the activity log exactly as they were.
    let saved;
    try {
      saved = await this.persistRecipes(nextRecipes);
    } catch (error) {
      this.addActivity("error", `保存场景配方「${recipe.name}」失败：${error?.message ?? error}。未写入磁盘，当前配方与自动注入保持不变。`);
      throw error;
    }
    this.recipes = saved;
    this.addActivity(
      "recipe",
      existing
        ? `场景配方「${recipe.name}」已更新${wasActive ? "并立即生效" : ""}（${recipe.standardIds.length} 条标准，${recipe.maxChars}/${recipe.contextualMaxChars} 字）。`
        : `场景配方「${recipe.name}」已创建（${recipe.standardIds.length} 条标准，${recipe.maxChars}/${recipe.contextualMaxChars} 字）。`,
      { id: recipe.id, action: existing ? "update" : "create" }
    );
    return this.getStatus();
  }

  recipeActivate(request = {}) {
    return this.enqueueMutation(() => this.applyRecipeActivate(request));
  }

  async applyRecipeActivate(request = {}) {
    const rawId = request?.id;
    if (rawId === null) {
      if (!this.recipes.activeRecipeId) return this.getStatus();
      const previous = this.recipes.recipes.find((recipe) => recipe.id === this.recipes.activeRecipeId);
      const nextRecipes = normalizeRecipesState({ ...this.recipes, savedAt: nowIso(), activeRecipeId: null });
      let saved;
      try {
        saved = await this.persistRecipes(nextRecipes);
      } catch (error) {
        this.addActivity("error", `停用场景配方${previous ? `「${previous.name}」` : ""}失败：${error?.message ?? error}。未写入磁盘，自动注入保持不变。`);
        throw error;
      }
      this.recipes = saved;
      this.addActivity("recipe", `已停用场景配方${previous ? `「${previous.name}」` : ""}，自动注入恢复为全局设置。`, {
        action: "deactivate"
      });
      return this.getStatus();
    }
    if (typeof rawId !== "string" || !rawId.trim()) throw new Error("缺少场景配方 id。");
    const id = rawId.trim();
    const recipe = this.recipes.recipes.find((item) => item.id === id);
    if (!recipe) throw new Error("找不到该场景配方，可能已被删除；请刷新后重试。");
    if (this.recipes.activeRecipeId === id) return this.getStatus();
    const nextRecipes = normalizeRecipesState({ ...this.recipes, savedAt: nowIso(), activeRecipeId: id });
    const overview = this.recipeOverview(nextRecipes);
    let saved;
    try {
      saved = await this.persistRecipes(nextRecipes);
    } catch (error) {
      this.addActivity("error", `激活场景配方「${recipe.name}」失败：${error?.message ?? error}。未写入磁盘，自动注入保持不变。`);
      throw error;
    }
    this.recipes = saved;
    this.addActivity(
      "recipe",
      overview.warning
        ? `已激活场景配方「${recipe.name}」，但${overview.warning}`
        : `已激活场景配方「${recipe.name}」：自动注入改用 ${overview.validCount} 条标准（${overview.maxChars}/${overview.contextualMaxChars} 字）。`,
      { id, action: "activate", warning: overview.warning ?? null }
    );
    return this.getStatus();
  }

  recipeDelete(request = {}) {
    return this.enqueueMutation(() => this.applyRecipeDelete(request));
  }

  async applyRecipeDelete(request = {}) {
    const id = typeof request?.id === "string" ? request.id.trim() : "";
    if (!id) throw new Error("缺少场景配方 id。");
    const recipe = this.recipes.recipes.find((item) => item.id === id);
    if (!recipe) throw new Error("找不到该场景配方，可能已被删除；请刷新后重试。");
    const wasActive = this.recipes.activeRecipeId === id;
    const nextRecipes = normalizeRecipesState({
      ...this.recipes,
      savedAt: nowIso(),
      activeRecipeId: wasActive ? null : this.recipes.activeRecipeId,
      recipes: this.recipes.recipes.filter((item) => item.id !== id)
    });
    let saved;
    try {
      saved = await this.persistRecipes(nextRecipes);
    } catch (error) {
      this.addActivity("error", `删除场景配方「${recipe.name}」失败：${error?.message ?? error}。未写入磁盘，当前配方与自动注入保持不变。`);
      throw error;
    }
    this.recipes = saved;
    this.addActivity(
      "recipe",
      `已删除场景配方「${recipe.name}」${wasActive ? "；自动注入恢复为全局设置" : ""}。`,
      { id, action: "delete", wasActive }
    );
    return this.getStatus();
  }

  recipePreview(request = {}) {
    this.checkRoleAuthoritySync();
    const input = request && typeof request === "object" ? request : {};
    const raw =
      input.draft && typeof input.draft === "object"
        ? input.draft
        : input.recipe && typeof input.recipe === "object"
          ? input.recipe
          : input;
    const draft = raw && typeof raw === "object" ? raw : {};
    const existingId = typeof draft.id === "string" && draft.id.trim() ? draft.id.trim() : null;
    const existing = existingId ? this.recipes.recipes.find((recipe) => recipe.id === existingId) ?? null : null;
    return previewRecipeDraft(
      this.cache,
      this.settings,
      { ...draft, ...(existing ? { createdAt: existing.createdAt } : {}) },
      input.cwd ?? "",
      { now: Date.now(), id: existing?.id ?? null, existingIds: this.recipes.recipes.map((recipe) => recipe.id) }
    );
  }

  deliveryReport() {
    const now = Date.now();
    const status = this.getStatus();
    const report = buildReleaseReport({
      status,
      insights: this.insightsAnalysis(),
      recipeSummary: status.recipe,
      doctorReport: this.lastDoctorReport,
      now
    });
    const markdown = renderReleaseReportMarkdown(report);
    const repository = this.cache?.repository ?? this.settings.repository;
    const slug =
      `${repository?.owner ?? "team"}-${repository?.repo ?? "standards"}`
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "") || "team";
    return {
      ok: true,
      report,
      markdown,
      filename: `onboard-release-${slug}-${new Date(now).toISOString().slice(0, 10)}.md`,
      generatedAt: report.generatedAt
    };
  }

  async persistRecipes(nextRecipes = this.recipes) {
    const snapshot = { ...nextRecipes, savedAt: nowIso() };
    const write = this.recipeWriteChain
      .catch(() => {})
      .then(() => {
        if (typeof this.store.writeRecipes !== "function") return undefined;
        return this.store.writeRecipes(snapshot);
      });
    this.recipeWriteChain = write.catch(() => {});
    await write;
    return snapshot;
  }

  // -------------------------------------------------------------------------
  // Team Insights (local-only observation ledger)
  // -------------------------------------------------------------------------

  /** Aggregate the current ledger against the standards currently in effect. */
  insightsAnalysis() {
    // A live recipe narrows what can enter the prompt. Coverage and silent
    // counts must describe that overlay too; unselected standards are disabled
    // for automatic injection while remaining readable through the tools.
    const effective = effectiveStandards(this.cache, this.effectivePromptSettings());
    return analyzeInsights(this.insights, { standards: effective });
  }

  /** Markdown report for the user-initiated download; never sent anywhere automatically. */
  insightsExport() {
    const analysis = this.insightsAnalysis();
    const markdown = renderInsightsMarkdown(analysis);
    const repository = this.cache?.repository ?? this.settings.repository;
    const slug =
      `${repository?.owner ?? "team"}-${repository?.repo ?? "standards"}`
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "") || "team";
    const filename = `onboard-insights-${slug}-${new Date().toISOString().slice(0, 10)}.md`;
    return { ok: true, markdown, filename, analysis };
  }

  /**
   * Clear only the local observation counts. The synced working copy, local
   * snapshots, drafts, settings and standards repository are never touched.
   *
   * Reset is a two-file commit (insights.json + the reset marker in state.json)
   * that runs on the SAME serialized ledger chain as debounced flushes. Nothing
   * is swapped into memory until BOTH writes have succeeded. The empty ledger is
   * written first; if the state write then fails, the previous ledger is
   * restored so a reported failure really does leave the old ledger intact.
   * The old memory ledger is never cleared on a failed attempt, so stop()/the
   * debounced flush cannot later persist an empty ledger by accident.
   *
   * Observations that arrive while the two files are being written are cleared
   * with the reset, and a debounce flush queued during that window re-checks
   * `insightsDirty` only after reset has settled. It therefore cannot snapshot
   * the old window and write it back after the empty ledger lands. On failure,
   * observations made during the attempt remain in memory and dirty=true so the
   * next flush (or stop()) reconciles disk with the retained data.
   */
  async insightsReset() {
    this.clearInsightsTimer();
    const resetFailure = (cause) => {
      const error = new Error("重置失败，当前洞察数据已保留，请稍后重试。");
      error.code = "insights_reset_failed";
      error.cause = cause;
      return error;
    };
    // Queue behind any pending state write and hold writeChain for the whole
    // two-file commit. Inside, enqueue on the ledger chain as well: this both
    // waits for in-flight ledger writes and serializes every future flush
    // behind the reset until it settles.
    const run = this.writeChain.catch(() => {}).then(async () => {
      const job = this.insightsWriteChain.catch(() => {}).then(async () => {
        // First settle a pending debounced ledger write. If this fails, the old
        // ledger is still the source of truth and nothing below is attempted.
        const oldLedger = normalizeInsights(this.insights);
        if (this.insightsDirty) {
          this.insightsDirty = false;
          try {
            await this.store.writeInsights(oldLedger);
          } catch (error) {
            this.insightsDirty = true;
            throw resetFailure(error);
          }
        }

        const oldActivity = this.activity.slice();
        const nextActivity = [
          {
            id: `act-${Date.now().toString(36)}-${this.activitySeq + 1}`,
            at: nowIso(),
            kind: "insights",
            message: INSIGHTS_RESET_MESSAGE
          },
          ...oldActivity
        ].slice(0, LIMITS.maxActivity);
        const nextState = this.buildPersistedState(nextActivity);
        const emptyLedger = createEmptyInsights();

        let ledgerWritten = false;
        try {
          // Write the empty ledger first. A failure here leaves state.json
          // untouched (no orphan reset activity).
          await this.store.writeInsights(emptyLedger);
          ledgerWritten = true;
          // Reset is maintenance, never a way to recreate a deleted or damaged
          // standards authority from this host's old in-memory defaults.
          await this.store.writeState(nextState, { requireExistingAuthority: true });
        } catch (error) {
          if (ledgerWritten) {
            try {
              await this.store.writeInsights(oldLedger);
            } catch (rollbackError) {
              // The ledger on disk may now be empty while memory still holds the
              // old data. Mark it dirty so the next debounced write / stop()
              // restores the old ledger; never silently accept the loss.
              this.insightsDirty = true;
              this.logger.warn?.(`[onboard-sync] insights reset rollback failed: ${rollbackError?.message ?? rollbackError}`);
            }
          }
          // Observations that arrived during this attempt have already set
          // insightsDirty=true; leave that flag alone so they are persisted.
          throw resetFailure(error);
        }

        // Commit in memory only after both files are durable. Any observation
        // that arrived during the commit belongs to the old window and is
        // cleared here; its queued debounce will see dirty=false on this same
        // chain and become a no-op. New observations after this line start
        // from the fresh ledger.
        this.clearInsightsTimer();
        this.activitySeq += 1;
        this.activity = nextActivity;
        this.insights = emptyLedger;
        this.insightsDirty = false;
        return { ok: true, analysis: this.insightsAnalysis() };
      });
      this.insightsWriteChain = job.catch(() => {});
      return job;
    });
    this.writeChain = run.catch(() => {});
    return run;
  }

  clearInsightsTimer() {
    if (this.insightsPersistTimer) {
      clearTimeout(this.insightsPersistTimer);
      this.insightsPersistTimer = null;
    }
  }

  scheduleInsightsPersist() {
    this.insightsDirty = true;
    if (this.insightsPersistTimer) return;
    // Debounced so a burst of tool calls or prompt renders in one turn produces
    // one small local write instead of hammering the disk.
    this.insightsPersistTimer = setTimeout(() => {
      this.insightsPersistTimer = null;
      void this.flushInsights().catch((error) => {
        this.logger.warn?.(`[onboard-sync] insights persist failed: ${error?.message ?? error}`);
      });
    }, INSIGHTS_PERSIST_DEBOUNCE_MS);
    if (typeof this.insightsPersistTimer.unref === "function") this.insightsPersistTimer.unref();
  }

  /**
   * Write the ledger if it changed. Serialized through insightsWriteChain.
   * Both the dirty check and the snapshot are taken inside the serialized job:
   * a flush queued while a reset is committing must not capture pre-reset data
   * and overwrite the empty ledger after it lands.
   */
  async flushInsights() {
    this.clearInsightsTimer();
    const run = this.insightsWriteChain.catch(() => {}).then(async () => {
      if (!this.insightsDirty) return false;
      this.insightsDirty = false;
      const snapshot = normalizeInsights(this.insights);
      try {
        if (typeof this.store.writeInsights !== "function") return true;
        await this.store.writeInsights(snapshot);
      } catch (error) {
        this.insightsDirty = true;
        this.logger.warn?.(`[onboard-sync] insights persist failed: ${error?.message ?? error}`);
        throw error;
      }
      return true;
    });
    this.insightsWriteChain = run.catch(() => {});
    return run;
  }

  // -------------------------------------------------------------------------
  // Activity & persistence
  // -------------------------------------------------------------------------

  addActivity(kind, message, detail = null) {
    this.activitySeq += 1;
    this.activity.unshift({
      id: `act-${Date.now().toString(36)}-${this.activitySeq}`,
      at: nowIso(),
      kind,
      message,
      ...(detail ? { detail } : {})
    });
    if (this.activity.length > LIMITS.maxActivity) this.activity.length = LIMITS.maxActivity;
  }

  buildPersistedState(activity = this.activity) {
    return {
      version: 1,
      savedAt: nowIso(),
      settings: this.settings,
      cache: this.cache,
      activity: activity.slice(0, LIMITS.maxActivity),
      drafts: this.drafts,
      meta: {
        lastAttemptAt: this.status.lastAttemptAt ?? this.meta.lastAttemptAt ?? null,
        lastSuccessAt: this.meta.lastSuccessAt ?? null,
        lastCheckedAt: this.meta.lastCheckedAt ?? null
      }
    };
  }

  async persist() {
    // A documents workspace has no standards state.json; its document rows are
    // committed atomically by DocumentLibrary instead.
    if (this.workspaceKind === "documents") return;
    if (!this.checkRoleAuthoritySync() || this.roleStale) {
      throw new Error("The standards repository changed in another Onboard host. Reload before saving.");
    }
    // Evaluate this under the role lock. If an earlier queued write established
    // authority, or if state.json disappears while this write waits, the later
    // locked commit must reject rather than recreate authority from this
    // already-enqueued snapshot.
    const requireExistingAuthority = () => Boolean(this.authorityEstablished);
    const state = this.buildPersistedState();
    this.writeChain = this.writeChain
      .catch(() => {})
      .then(() => this.store.writeState(state, { requireExistingAuthority }));
    return this.writeChain.then((result) => {
      this.authorityEstablished = true;
      return result;
    });
  }
}
