// dsh-onboard-sync — host plugin entry.
// Owns: GitHub sync scheduler, prompt section, onboard_* tools, RPC surface.
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { defineTool } from "@deepseek-ai/dsh-tools";
import { Remote, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
import { GitHubClient } from "./github.js";
import { OnboardHost } from "./onboard.js";
import { OnboardStore } from "./store.js";

export const name = "onboard-sync";
export const inject = ["tools"];

const jsonRender = (_args, value) => [{ type: "text", text: JSON.stringify(value) }];
const jsonOutput = { schema: { type: "json" }, render: jsonRender };

export function registerTools(ctx, host) {
  ctx.tools.register(defineTool({
    name: "onboard_list",
    description: "List the team's onboarding standards as a compact index (id, title, rule, priority, activation, tags, owner). Call at task start or when unsure which standards exist, then call onboard_get(id) only for standards that apply — keep full checklists out of context until needed.",
    parameters: {
      query: { type: "string", description: "Optional case-insensitive filter over id, title, tags, summary, rule, category, owner, checks and body." },
      activation: { type: "string", enum: ["always", "matching", "manual"], description: "Optional filter by effective activation mode." },
      includeDisabled: { type: "boolean", description: "Include standards disabled by local overrides (default false)." },
      cwd: { type: "string", description: "Optional workspace path; adds matched=true/false to matching-mode standards so you can tell which apply here." }
    },
    output: jsonOutput,
    async execute(args, exec) {
      return host.toolList(args ?? {}, exec);
    }
  }));

  ctx.tools.register(defineTool({
    name: "onboard_get",
    description: "Read one team onboarding standard in full: rule, rationale, steps, checklist, source path and URL. Call with an id seen in the resident Team Onboarding block, onboard_list or onboard_search before acting on it.",
    parameters: {
      id: { type: "string", required: true, description: "Standard id, e.g. verify-before-delivery or dsh-plugin-boundaries." }
    },
    output: jsonOutput,
    async execute(args, exec) {
      return host.toolGet(args ?? {}, exec);
    }
  }));

  ctx.tools.register(defineTool({
    name: "onboard_search",
    description: "Search the team's onboarding standards by keyword, technology, tag or a natural-language topic (English or Chinese, e.g. 'release', 'secrets', 'DSH plugin', '交付 验证'). Returns ranked compact matches; then call onboard_get(id) to read the matching standard in full.",
    parameters: {
      query: { type: "string", required: true, description: "Keywords or a natural-language topic; Chinese text is split into overlapping bigrams and checked across full standard content." },
      limit: { type: "integer", description: "Maximum matches to return (1–10, default 5)." }
    },
    output: jsonOutput,
    async execute(args, exec) {
      return host.toolSearch(args ?? {}, exec);
    }
  }));

  ctx.tools.register(defineTool({
    name: "onboard_sync",
    description: "Refresh team onboarding standards from the shared GitHub repo immediately and return what was added, updated or removed. Use when the user asks for the latest standards, after a teammate merged a change, or when the cached revision looks stale. Never required for reading current standards.",
    parameters: {},
    output: jsonOutput,
    async execute() {
      return host.toolSync();
    }
  }));
  host.toolNames = ["onboard_list", "onboard_get", "onboard_search", "onboard_sync"];
}

// ---------------------------------------------------------------------------
// Remote RPC surface — consumed by the visual client through /api RPC.
// Client calls: connection.rpc.call("/api", "onsync/<method>", { args: { request } })
// ---------------------------------------------------------------------------

function registerRemoteMethods(service, methods) {
  for (const [implementation, exportName] of methods) {
    const method = service[implementation];
    if (typeof method !== "function") throw new Error(`Remote implementation ${implementation} is not callable`);
    const initializers = [];
    Remote(exportName)(method, {
      name: implementation,
      private: false,
      static: false,
      addInitializer: (initializer) => {
        initializers.push(initializer);
      }
    });
    for (const initializer of initializers) initializer.call(service);
  }
}

export class OnboardSyncRemoteService extends TypertRemoteService {
  constructor(ctx, host) {
    super(ctx, "onboardSync", { namespace: "onsync" });
    this.host = host;
    registerRemoteMethods(this, [
      ["status", "status"],
      ["refresh", "refresh"],
      ["saveSettings", "saveSettings"],
      ["setStandard", "setStandard"],
      ["resetOverrides", "resetOverrides"],
      ["preview", "preview"],
      ["bridgePreview", "bridgePreview"],
      ["validateDraft", "validateDraft"],
      ["saveDraft", "saveDraft"],
      ["deleteDraft", "deleteDraft"],
      ["submitDraft", "submitDraft"],
      ["refreshProposal", "refreshProposal"],
      ["reviewList", "reviewList"],
      ["reviewDetail", "reviewDetail"],
      ["reviewMerge", "reviewMerge"],
      ["reviewClose", "reviewClose"],
      ["doctorRun", "doctorRun"],
      ["historyCreate", "historyCreate"],
      ["historyDelete", "historyDelete"],
      ["historyCompare", "historyCompare"],
      ["historyExport", "historyExport"],
      ["historyImport", "historyImport"],
      ["historyRestore", "historyRestore"],
      ["insights", "insights"],
      ["insightsExport", "insightsExport"],
      ["insightsReset", "insightsReset"]
    ]);
  }

  /** Full UI snapshot: settings, sync status, standards, injection preview and activity. */
  async status() {
    return this.host.getStatus();
  }

  /** Manual refresh; resolves with the fresh UI snapshot even when the sync fails (status.error explains why). */
  async refresh() {
    await this.host.refresh("manual");
    return this.host.getStatus();
  }

  /** Persist repository/interval/pause/budget changes. request is a partial settings object. */
  async saveSettings(request) {
    return this.host.saveSettings(request ?? {});
  }

  /** Set local override for one standard. request: { id, enabled?, activation? } (null resets a field). */
  async setStandard(request) {
    return this.host.setStandard(request ?? {});
  }

  /** Clear every local override. */
  async resetOverrides() {
    return this.host.resetOverrides();
  }

  /** Authoritative preview of the prompt that a session with request.cwd would receive. */
  async preview(request) {
    return this.host.preview(request?.cwd ?? "");
  }

  /**
   * Compile selected standards into a DeepSeek Flow workflow preview.
   * request: { standardIds: string[], mode: "loop" | "linear", maxIterations?: number }
   */
  async bridgePreview(request) {
    return this.host.bridgePreview(request ?? {});
  }

  /** Check a draft without saving or touching GitHub. request: { draft } or the draft itself. */
  async validateDraft(request) {
    return this.host.validateDraft(request ?? {});
  }

  /** Create or update a local draft. Returns the full UI snapshot. */
  async saveDraft(request) {
    return this.host.saveDraft(request ?? {});
  }

  /** Delete a local draft. A PR already opened from it is left untouched. */
  async deleteDraft(request) {
    return this.host.deleteDraft(request ?? {});
  }

  /** Validate, refresh, and open a reviewable PR for a draft. */
  async submitDraft(request) {
    return this.host.submitDraft(request ?? {});
  }

  /** Reconcile a draft's PR state with GitHub (open / merged / closed). */
  async refreshProposal(request) {
    return this.host.refreshProposal(request ?? {});
  }

  /** List PRs in the configured standards repository with compact gate summaries for open ones. */
  async reviewList(request) {
    return this.host.reviewList(request ?? {});
  }

  /** Full review detail for one PR: diffs, manifest, checks and verdict. request: { number }. */
  async reviewDetail(request) {
    return this.host.fetchReviewDetail(request ?? {});
  }

  /** Re-validate against GitHub, then squash-merge with the reviewed headSha. request: { number, headSha }. */
  async reviewMerge(request) {
    return this.host.reviewMerge(request ?? {});
  }

  /** Re-validate against GitHub, close an open PR and clean up its managed branch. request: { number, headSha }. */
  async reviewClose(request) {
    return this.host.reviewClose(request ?? {});
  }

  /** Run the read-only Doctor check-up. request: { probe?: boolean } */
  async doctorRun(request) {
    return this.host.doctorRun(request ?? {});
  }

  /** Save a manual local snapshot of the current synced working copy. request: { label? } */
  async historyCreate(request) {
    return this.host.historyCreate(request ?? {});
  }

  /** Delete one local snapshot. request: { id } */
  async historyDelete(request) {
    return this.host.historyDelete(request ?? {});
  }

  /** Compare two local snapshots, or one snapshot with the current working copy. request: { beforeId, afterId? } */
  async historyCompare(request) {
    return this.host.historyCompare(request ?? {});
  }

  /** Export one snapshot as a portable JSON bundle. request: { id } */
  async historyExport(request) {
    return this.host.historyExport(request ?? {});
  }

  /** Validate and import a snapshot JSON bundle into local history. request: { text } */
  async historyImport(request) {
    return this.host.historyImport(request ?? {});
  }

  /** Restore a local snapshot into the working copy (local only). request: { id, restoreSettings? } */
  async historyRestore(request) {
    return this.host.historyRestore(request ?? {});
  }

  /** Aggregated local Team Insights: coverage, trends, quality gaps and suggestions. */
  async insights() {
    return { ok: true, analysis: this.host.insightsAnalysis() };
  }

  /** User-initiated Markdown report for manual download; nothing is sent automatically. */
  async insightsExport() {
    return this.host.insightsExport();
  }

  /** Clear only the local observation ledger; standards, snapshots and settings stay untouched. */
  async insightsReset() {
    return this.host.insightsReset();
  }
}

export async function apply(ctx, config = {}) {
  const dshHome = process.env.DSH_HOME ?? join(homedir(), ".dsh");
  const root = resolve(config?.dataDir ?? join(dshHome, "onboard-sync"));
  const store = new OnboardStore(root);
  const client = new GitHubClient();
  const host = new OnboardHost({ root, config, store, client });
  host.setContext(ctx);
  await host.init();

  // Remote service + tools are available even while the first fetch is in flight;
  // the cache (persisted, seed, or empty) is readable immediately.
  new OnboardSyncRemoteService(ctx, host);
  registerTools(ctx, host);

  // systemPrompt may be mounted after this plugin: inject reactively.
  ctx.inject(["systemPrompt"], (promptCtx) => {
    host.attachPrompt(promptCtx.systemPrompt);
    promptCtx.effect(() => () => {
      host.detachPrompt?.();
      host.detachPrompt = null;
      host.systemPrompt = null;
    }, "onboardSync.promptBinding()");
  });

  if (typeof ctx.effect === "function") {
    ctx.effect(() => () => {
      void host.stop();
    }, "onboardSync.lifecycle()");
  }

  await host.start();
}

export { OnboardHost } from "./onboard.js";
export { GitHubClient, GitHubSourceError, resolveGitHubToken } from "./github.js";
export { OnboardStore } from "./store.js";
