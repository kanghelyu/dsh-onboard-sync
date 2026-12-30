import test from "node:test";
import assert from "node:assert/strict";
import { buildSnapshotFromFiles } from "../src/host/core.js";
import { OnboardHost } from "../src/host/onboard.js";

const repository = { owner: "acme", repo: "prompt-refresh", ref: "main" };

function standardMd({ id = "alpha", title = "Alpha rule", prompt = "Always apply alpha." } = {}) {
  return `---\nid: ${id}\ntitle: ${title}\nsummary: ${title} summary\nrule: ${title}\nprompt: ${JSON.stringify(prompt)}\nactivation: always\nowner: team\ntags: [test]\n---\n\n# ${title}\n\nDetails for ${title}.\n`;
}

function makeSnapshot({ treeSha = "1111111", prompt = "Always apply alpha." } = {}) {
  const files = {
    ".onboard-sync.json": JSON.stringify({
      name: "Prompt fixture",
      version: "1.0.0",
      standards: [{ file: "standards/a.md", priority: "core" }]
    }),
    "standards/a.md": standardMd({ prompt })
  };
  return buildSnapshotFromFiles({ files, repository, treeSha });
}

class MemoryStore {
  constructor() {
    this.state = null;
    this.writes = [];
    this.statePath = "memory://state.json";
  }
  async ensure() {}
  async readState() {
    return this.state ? JSON.parse(JSON.stringify(this.state)) : null;
  }
  async writeState(state) {
    this.state = JSON.parse(JSON.stringify(state));
    this.writes.push(this.state);
  }
  async loadSeed() {
    return null;
  }
}

function waitFor(predicate, timeoutMs = 2_000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (predicate()) return resolve();
      if (Date.now() - started > timeoutMs) return reject(new Error("waitFor timed out"));
      setImmediate(tick);
    };
    tick();
  });
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function setup(client, services) {
  const store = new MemoryStore();
  const logger = { warn() {}, error() {}, info() {} };
  const host = new OnboardHost({
    root: "memory://root",
    config: { repository, refreshIntervalSeconds: 300, injectionEnabled: true },
    store,
    client,
    logger,
    autoRefresh: false
  });
  await host.init();
  if (services) host.setContext(services.ctx);
  return { host, store };
}

function makeServices({
  agentOptions = true,
  routes = [{ provider: "deepseek", model: "chat" }],
  defaultRoute = routes?.[0] ?? null,
  startActivation
} = {}) {
  const parent = { id: "session-1", session: { id: "session-1" } };
  const calls = [];
  const capabilities = { agentPreset: true };
  if (agentOptions) capabilities.agentOptions = true;
  const subagents = {
    getProvider(name) {
      return name === "spawn" ? { capabilities, inheritsParentContext: false } : null;
    },
    startActivation(spec) {
      calls.push(spec);
      return startActivation(spec);
    }
  };
  const agents = {
    list() {
      return [{ id: "session-1" }];
    },
    get(id) {
      return id === "session-1" ? parent : null;
    }
  };
  const services = { subagents, agents };
  if (routes !== null) {
    services.subagentModelSelection = {
      allowedRoutes() {
        return routes;
      },
      defaultRoute() {
        return defaultRoute;
      }
    };
  }
  return {
    ctx: {
      get(name) {
        return services[name] ?? null;
      }
    },
    parent,
    calls
  };
}

function completed(result) {
  return {
    result: Promise.resolve(result),
    dispose: async () => {}
  };
}

test("manual prompt refresh uses the default subagent route and stores a fingerprint-bound override", async () => {
  let current = makeSnapshot();
  const client = { fetchSnapshot: async () => current };
  const services = makeServices({
    agentOptions: false,
    routes: null,
    startActivation: () => completed({
      stopReason: "completed",
      output: [{ type: "text", text: JSON.stringify({ prompts: [{ id: "alpha", prompt: "Check alpha before every edit." }] }) }]
    })
  });
  const { host, store } = await setup(client, services);
  await host.refresh("manual");
  host.setContext(services.ctx);

  assert.equal(host.getStatus().promptRefresh.state, "idle");
  assert.equal(host.getStatus().promptRefresh.model.defaultAvailable, true);
  assert.equal(host.getStatus().promptRefresh.model.customAllowed, false);
  await assert.rejects(
    host.saveSettings({ promptRefresh: { enabled: true, model: { provider: "deepseek", model: "chat" } } }),
    /不在当前可用的 Subagent 模型列表/
  );
  assert.equal(host.settings.promptRefresh.model, null);

  const status = await host.startPromptRefresh("manual");
  assert.equal(status.promptRefresh.state, "done");
  assert.equal(status.promptRefresh.lastRun.reason, "manual");
  assert.equal(status.promptRefresh.lastRun.updated, 1);
  assert.equal(services.calls.length, 1);
  assert.equal(services.calls[0].provider, "spawn");
  assert.equal(services.calls[0].agentPreset, "chat");
  assert.equal(services.calls[0].parent, services.parent);
  assert.equal(Object.hasOwn(services.calls[0], "agentOptions"), false);

  assert.equal(host.settings.promptOverrides.alpha.prompt, "Check alpha before every edit.");
  assert.equal(host.settings.promptOverrides.alpha.sourceFingerprint, host.cache.standards[0].fingerprint);
  assert.equal(host.settings.promptOverrides.alpha.modelLabel, "DSH 默认 Subagent 模型");
  assert.equal(status.standards[0].prompt, "Check alpha before every edit.");
  assert.equal(status.standards[0].promptOriginal, "Always apply alpha.");
  assert.equal(status.standards[0].promptRefreshed, true);
  assert.equal(status.standards[0].promptStale, false);
  assert.equal(store.state.settings.promptOverrides.alpha.prompt, "Check alpha before every edit.");
  assert.equal(status.promptRefresh.overridden, 1);
  assert.deepEqual(status.promptRefresh.counts, { eligible: 1, refreshed: 1, stale: 0 });
});

test("auto refresh runs only after a changed sync and forwards the chosen model route", async () => {
  let current = makeSnapshot({ treeSha: "1111111" });
  const client = { fetchSnapshot: async () => current };
  let disposed = 0;
  const services = makeServices({
    routes: [
      { provider: "deepseek", model: "chat" },
      { provider: "other", model: "other-model" }
    ],
    defaultRoute: { provider: "deepseek", model: "chat" },
    startActivation: () => ({
      result: Promise.resolve({
        stopReason: "completed",
        output: JSON.stringify({ prompts: [{ id: "alpha", prompt: "Check alpha using the latest checklist." }] })
      }),
      dispose: async () => {
        disposed += 1;
      }
    })
  });
  const { host } = await setup(client, services);
  await host.refresh("manual");
  assert.equal(host.getStatus().promptRefresh.state, "idle");
  assert.equal(services.calls.length, 0);

  await host.saveSettings({ promptRefresh: { enabled: true, model: { provider: "other", model: "other-model" } } });
  assert.equal(host.promptRefreshSnapshot().model.configuredAvailable, true);
  await host.refresh("manual");
  assert.equal(services.calls.length, 0, "an unchanged sync must not start the subagent");

  current = makeSnapshot({ treeSha: "2222222", prompt: "Always apply alpha v2." });
  const changed = await host.refresh("manual");
  assert.equal(changed.changed, true);
  await waitFor(() => host.promptRefreshSnapshot().state === "done" && host.promptRefreshRun === null);

  assert.equal(services.calls.length, 1);
  assert.deepEqual(services.calls[0].agentOptions, { provider: "other", model: "other-model" });
  assert.equal(host.promptRefreshSnapshot().lastRun.reason, "auto");
  assert.equal(host.promptRefreshSnapshot().lastRun.state, "done");
  assert.equal(host.promptRefreshSnapshot().lastRun.modelLabel, "other/other-model");
  assert.equal(disposed, 1);
  assert.equal(host.getStatus().standards[0].prompt, "Check alpha using the latest checklist.");
  assert.equal(host.settings.promptOverrides.alpha.sourceFingerprint, host.cache.standards[0].fingerprint);
});

test("a changed source during generation is rejected without applying the stale result", async () => {
  let current = makeSnapshot({ treeSha: "1111111" });
  const client = { fetchSnapshot: async () => current };
  const pending = deferred();
  let disposed = 0;
  const services = makeServices({
    agentOptions: false,
    routes: null,
    startActivation: () => ({
      result: pending.promise,
      dispose: async () => {
        disposed += 1;
      }
    })
  });
  const { host } = await setup(client, services);
  await host.refresh("manual");
  host.setContext(services.ctx);

  const runPromise = host.startPromptRefresh("manual");
  await waitFor(() => services.calls.length === 1);
  current = makeSnapshot({ treeSha: "2222222", prompt: "Always apply alpha v2." });
  const changed = await host.refresh("manual");
  assert.equal(changed.changed, true);

  pending.resolve({
    stopReason: "completed",
    output: JSON.stringify({ prompts: [{ id: "alpha", prompt: "Old alpha prompt." }] })
  });
  const status = await runPromise;
  assert.equal(status.promptRefresh.state, "error");
  assert.equal(status.promptRefresh.error.code, "stale_sources");
  assert.equal(host.settings.promptOverrides.alpha, undefined);
  assert.equal(host.getStatus().standards[0].prompt, "Always apply alpha v2.");
  assert.equal(disposed, 1);
  assert.ok(host.getStatus().activity.some((entry) => entry.kind === "error" && entry.message.includes("发生了变化")));
});

test("cancelling a prompt refresh aborts, disposes, and leaves overrides untouched", async () => {
  const current = makeSnapshot();
  const client = { fetchSnapshot: async () => current };
  const pending = deferred();
  let disposed = 0;
  let activationSignal = null;
  const services = makeServices({
    agentOptions: false,
    routes: null,
    startActivation: (spec) => {
      activationSignal = spec.signal;
      return {
        result: pending.promise,
        dispose: async () => {
          disposed += 1;
        }
      };
    }
  });
  const { host } = await setup(client, services);
  await host.refresh("manual");
  host.setContext(services.ctx);

  const runPromise = host.startPromptRefresh("manual");
  await waitFor(() => activationSignal !== null);
  assert.equal(activationSignal.aborted, false);
  const cancelled = await host.promptRefreshCancel();
  assert.equal(cancelled.promptRefresh.state, "idle");
  assert.equal(cancelled.promptRefresh.lastRun.state, "cancelled");
  assert.equal(activationSignal.aborted, true);
  assert.equal(disposed, 1);
  assert.equal(host.settings.promptOverrides.alpha, undefined);
  assert.ok(cancelled.activity.some((entry) => entry.kind === "info" && entry.message.includes("已取消提示词更新")));

  const runStatus = await runPromise;
  assert.equal(runStatus.promptRefresh.state, "idle");
  assert.equal(host.promptRefreshRun, null);
});

test("resetting prompt overrides restores the repository prompt and clears persisted overrides", async () => {
  const current = makeSnapshot();
  const client = { fetchSnapshot: async () => current };
  const services = makeServices({
    agentOptions: false,
    routes: null,
    startActivation: () => completed({
      stopReason: "completed",
      output: JSON.stringify({ prompts: [{ id: "alpha", prompt: "Temporary alpha prompt." }] })
    })
  });
  const { host, store } = await setup(client, services);
  await host.refresh("manual");
  host.setContext(services.ctx);
  const refreshed = await host.startPromptRefresh("manual");
  assert.equal(refreshed.standards[0].prompt, "Temporary alpha prompt.");
  assert.equal(host.promptRefreshSnapshot().overridden, 1);

  const reset = await host.resetPromptOverrides();
  assert.equal(reset.promptRefresh.overridden, 0);
  assert.equal(reset.standards[0].prompt, "Always apply alpha.");
  assert.equal(reset.standards[0].promptRefreshed, false);
  assert.deepEqual(reset.promptRefresh.counts, { eligible: 1, refreshed: 0, stale: 1 });
  assert.deepEqual(host.settings.promptOverrides, {});
  assert.deepEqual(store.state.settings.promptOverrides, {});
  assert.ok(reset.activity.some((entry) => entry.kind === "override" && entry.message.includes("恢复使用仓库原文")));
});

test("stale overrides stay stored for a matching source to return, but are not counted as active", async () => {
  let current = makeSnapshot();
  const client = { fetchSnapshot: async () => current };
  const services = makeServices({
    startActivation: () => completed({
      stopReason: "completed",
      output: JSON.stringify({ prompts: [{ id: "alpha", prompt: "Temporary alpha prompt." }] })
    })
  });
  const { host } = await setup(client, services);
  await host.refresh("manual");
  host.setContext(services.ctx);
  await host.startPromptRefresh("manual");
  assert.equal(host.promptRefreshSnapshot().overridden, 1);

  current = makeSnapshot({ treeSha: "2222222", prompt: "Always apply beta." });
  await host.refresh("manual");
  const status = host.getStatus();
  assert.equal(status.standards[0].prompt, "Always apply beta.");
  assert.equal(status.standards[0].promptRefreshed, false);
  assert.equal(status.standards[0].promptStale, true);
  assert.equal(status.promptRefresh.overridden, 0);
  assert.deepEqual(status.promptRefresh.counts, { eligible: 1, refreshed: 0, stale: 1 });
  assert.equal(host.settings.promptOverrides.alpha.prompt, "Temporary alpha prompt.");
});
