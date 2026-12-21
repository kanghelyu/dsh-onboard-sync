// Doctor — pure self-check engine for Onboard Sync.
//
// `runDoctor` never performs network or file I/O. The host gathers a live
// read-only probe plus the current status and history, then passes them here;
// the same plain object powers both the UI check-list and the Markdown report.
// No tokens, Authorization headers or raw remote payloads are ever accepted or
// included in the output.
export const DOCTOR_STATUS = Object.freeze({
  pass: "pass",
  warn: "warn",
  fail: "fail",
  skip: "skip"
});

export const DOCTOR_STATUS_LABELS = Object.freeze({
  pass: "通过",
  warn: "需关注",
  fail: "未通过",
  skip: "未检查"
});

export const DOCTOR_OVERALL_LABELS = Object.freeze({
  pass: "一切正常",
  warn: "可以使用，但有需要留意的地方",
  fail: "存在阻断问题"
});

export const DOCTOR_SECTIONS = Object.freeze([
  { id: "connection", title: "连接与凭据", hint: "这次体检实时请求了 GitHub，只读取仓库与文件树，不会同步或写入任何内容。" },
  { id: "sync", title: "同步与数据", hint: "检查定时刷新、缓存新鲜度、清单与解析警告。" },
  { id: "injection", title: "注入与上下文", hint: "核对系统提示词挂载、预算占用与活动工作区匹配。" },
  { id: "authoring", title: "协作与权限", hint: "核对写权限与草稿 PR 状态。" },
  { id: "history", title: "本机历史", hint: "快照仅保存在本机，用于对比与恢复；恢复不会改变远端仓库。" }
]);

const STATUS_RANK = { pass: 0, skip: 1, warn: 2, fail: 3 };
const STATUS_ICONS = { pass: "✅", warn: "⚠️", fail: "❌", skip: "⏭️" };
const MAX_TEXT = 240;

function clean(value, max = MAX_TEXT) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function check(id, label, status, detail, hint = "") {
  return {
    id,
    label,
    status: Object.hasOwn(STATUS_RANK, status) ? status : "skip",
    statusLabel: DOCTOR_STATUS_LABELS[status] ?? DOCTOR_STATUS_LABELS.skip,
    detail: clean(detail),
    hint: clean(hint, 360)
  };
}

function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function parseTime(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function formatDuration(seconds) {
  const value = Math.max(0, Math.round(Number(seconds) || 0));
  if (value < 60) return `${value} 秒`;
  if (value < 3600) return `${Math.round(value / 60)} 分钟`;
  if (value < 86400) return `${(value / 3600).toFixed(value < 36000 ? 1 : 0)} 小时`;
  return `${(value / 86400).toFixed(1)} 天`;
}

function formatTime(value) {
  const time = parseTime(value);
  if (time === null) return "未知时间";
  return new Date(time).toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

function friendlyProbeError(probe) {
  const error = probe?.error ?? {};
  const code = String(error.code ?? "error");
  const message = clean(error.message, 300) || "实时请求 GitHub 失败。";
  const hint = clean(error.hint, 360);
  const labels = {
    auth: "凭据无效或权限不足",
    not_found: "找不到仓库或分支",
    rate_limit: "GitHub API 速率受限",
    network: "网络无法连接 GitHub",
    server: "GitHub 服务暂时不可用",
    invalid: "仓库或分支配置无效",
    aborted: "探测被取消",
    invalid_response: "GitHub 响应异常"
  };
  return { code, label: labels[code] ?? "连接失败", message, hint };
}

function resolveRateLimit(probe) {
  const info = probe?.rateLimit;
  if (!info || typeof info !== "object") return null;
  const remaining = finiteNumber(info.remaining);
  const limit = finiteNumber(info.limit);
  if (remaining === null && limit === null) return null;
  return {
    remaining,
    limit,
    resetAt: parseTime(info.resetAt) !== null ? new Date(parseTime(info.resetAt)).toISOString() : null
  };
}

/**
 * @param {object} input
 * @param {object} input.status  Result of host getStatus().
 * @param {object|null} input.probe  Result of host probeRepository() or { ok:false, error }.
 * @param {Array} [input.history]  Normalized history entries (may include settings/repository).
 * @param {string[]} [input.tools]  Registered tool names when known.
 * @param {string} [input.now]
 */
export function runDoctor({ status, probe = null, history = [], tools, now = new Date().toISOString() } = {}) {
  const checkedAt = new Date(now).toISOString();
  const settings = status?.settings ?? {};
  const settingsRepo = status?.repository ?? settings.repository ?? {};
  const repository = {
    owner: clean(settingsRepo.owner, 80),
    repo: clean(settingsRepo.repo, 80),
    ref: clean(settingsRepo.ref || settings.repository?.ref || "auto", 120),
    key: clean(settingsRepo.key, 170)
  };
  const statusInfo = status?.status ?? {};
  const syncStatus = {
    state: clean(statusInfo.state, 40),
    source: clean(statusInfo.source, 20),
    paused: Boolean(settings.paused),
    syncing: Boolean(statusInfo.syncing),
    lastAttemptAt: statusInfo.lastAttemptAt ?? null,
    lastSuccessAt: statusInfo.lastSuccessAt ?? null,
    nextSyncAt: statusInfo.nextSyncAt ?? null,
    revision: statusInfo.revision ?? null,
    error: statusInfo.error ?? null,
    failures: finiteNumber(statusInfo.failures) ?? 0
  };
  const cacheStatus = status?.status ?? {};
  const hasCache = statusInfo.source === "github" || Boolean(status?.counts?.total) || Boolean(status?.standards?.length);
  const isSeed = statusInfo.source === "seed" || Boolean(status?.storage?.seed);
  const injection = status?.injection ?? {};
  const resident = injection.resident ?? { text: "", chars: 0, maxChars: 0, included: [], omitted: [], total: 0 };
  const activeSessions = Array.isArray(injection.activeSessions) ? injection.activeSessions : [];
  const standards = Array.isArray(status?.standards) ? status.standards : [];
  const draftList = Array.isArray(status?.drafts) ? status.drafts : [];
  const warnings = Array.isArray(status?.warnings) ? status.warnings : [];
  const thresholdSeconds = Number(settings.refreshIntervalSeconds) || 0;

  const sections = [];
  const pushSection = (id, checks) => {
    const meta = DOCTOR_SECTIONS.find((section) => section.id === id);
    sections.push({ id, title: meta?.title ?? id, hint: meta?.hint ?? "", checks });
  };

  // ── 连接与凭据 ────────────────────────────────────────────────────────────
  {
    const checks = [];
    const repoValid = Boolean(repository.owner && repository.repo);
    checks.push(
      repoValid
        ? check("config.repo", "仓库配置", "pass", `${repository.owner}/${repository.repo} · ${repository.ref === "auto" ? "跟随默认分支" : `固定分支 ${repository.ref}`}`)
        : check("config.repo", "仓库配置", "fail", "尚未配置 owner/repo。", "在设置中填写团队规范仓库，例如 kanghelyu/dsh-onboard-sync-standards。")
    );

    if (probe?.ok) {
      const resolvedRef = clean(probe.resolvedRef, 120);
      const defaultBranch = clean(probe.defaultBranch, 120);
      checks.push(check("connection.reach", "实时访问 GitHub", "pass", `已连接 ${repository.owner}/${repository.repo} · ${probe.private === false ? "公开仓库" : "私有仓库"}${probe.archived ? " · 已归档" : ""}`));
      if (probe.private === false) {
        checks.push(check("connection.visibility", "仓库可见性", "warn", "该仓库当前是公开的，任何拿到链接的人都能阅读团队规范。", "如果规范包含内部流程，请在 GitHub 仓库设置中改为 Private；高敏内容不要写进标准。"));
      } else {
        checks.push(check("connection.visibility", "仓库可见性", "pass", "仓库为私有，只有获授权的成员可以读取。"));
      }
      if (probe.archived) {
        checks.push(check("connection.archived", "仓库归档状态", "warn", "仓库已归档，GitHub 会拒绝新的提交与合并；同步仍可读取。", "如需继续在创作工坊提交 PR，请先在 GitHub 取消归档。"));
      }
      checks.push(
        check(
          "connection.branch",
          "分支解析",
          "pass",
          defaultBranch
            ? `实际读取 ${resolvedRef || defaultBranch}（默认分支 ${defaultBranch}）${repository.ref !== "auto" ? "；当前固定分支，不会自动跟随默认分支变化" : "；已跟随默认分支"}`
            : `实际读取 ${resolvedRef || repository.ref}`
        )
      );
      if (probe.manifestPresent && probe.manifestValid === false) {
        checks.push(check("connection.manifest", "远端清单解析", "fail", `.onboard-sync.json 解析失败：${clean(probe.manifestError, 200) || "格式错误"}`, "修复仓库中的清单文件；解析失败时同步会回退/失败，详见仓库文档。"));
      } else if (probe.manifestPresent) {
        const count = finiteNumber(probe.manifestEntries) ?? 0;
        checks.push(check("connection.manifest", "远端清单解析", "pass", count > 0 ? `清单合法，显式登记 ${count} 条标准` : "清单合法，未显式登记文件（按 standards/*.md 自动发现）"));
      } else {
        checks.push(check("connection.manifest", "远端清单解析", "pass", "仓库未使用 .onboard-sync.json，按 standards/*.md 自动发现"));
      }
      const rate = resolveRateLimit(probe);
      if (rate && rate.remaining !== null) {
        const low = rate.remaining <= 10;
        checks.push(
          check(
            "connection.rate",
            "API 速率余量",
            low ? "warn" : "pass",
            `${rate.remaining}${rate.limit !== null ? ` / ${rate.limit}` : ""} 次剩余${rate.resetAt ? ` · 重置于 ${formatTime(rate.resetAt)}` : ""}`,
            low ? "余量较低；普通读取有 ETag，通常只消耗 1 次请求。等待重置窗口后再连续提交 PR。" : ""
          )
        );
      }
    } else if (probe) {
      const info = friendlyProbeError(probe);
      const blocking = !hasCache || isSeed;
      checks.push(check("connection.reach", "实时访问 GitHub", blocking ? "fail" : "warn", `${info.label}：${info.message}`, info.hint || "检查网络/代理、gh auth login 或 ONBOARD_SYNC_GITHUB_TOKEN 后重新体检。"));
      checks.push(check("connection.visibility", "仓库可见性", "skip", "实时连接失败，未读取到仓库可见性。"));
      checks.push(check("connection.branch", "分支解析", "skip", "实时连接失败，未解析分支。"));
      checks.push(check("connection.rate", "API 速率余量", "skip", "实时连接失败，未读取到速率信息。"));
    } else {
      checks.push(check("connection.reach", "实时访问 GitHub", "skip", "本次未执行实时探测。"));
    }
    pushSection("connection", checks);
  }

  // ── 同步与数据 ────────────────────────────────────────────────────────────
  {
    const checks = [];
    if (isSeed || syncStatus.source === "none") {
      checks.push(check("sync.source", "数据来源", "warn", "当前显示的是内置示例/空数据，尚未成功拉取团队仓库。", "检查仓库配置与凭据后点击“立即同步”。"));
    } else {
      checks.push(check("sync.source", "数据来源", "pass", `来自 GitHub 实时快照 · revision ${clean(syncStatus.revision, 12) || "未知"} · 缓存 ${standards.length} 条标准`));
    }

    const lastSuccess = parseTime(syncStatus.lastSuccessAt);
    const error = syncStatus.error && typeof syncStatus.error === "object" ? syncStatus.error : null;
    if (error) {
      const persistent = syncStatus.failures >= 3;
      checks.push(
        check(
          "sync.last",
          "最近一次同步",
          hasCache && !isSeed ? "warn" : "fail",
          `${clean(error.message, 220) || "同步失败"}${persistent ? ` · 已连续失败 ${syncStatus.failures} 次` : ""}${lastSuccess !== null ? ` · 上次成功 ${formatTime(syncStatus.lastSuccessAt)}` : ""}`,
          "已有缓存会继续生效；确认网络/凭据后重试。连续失败会按退避策略自动重试。"
        )
      );
    } else if (lastSuccess !== null) {
      checks.push(check("sync.last", "最近一次同步", "pass", `${formatTime(syncStatus.lastSuccessAt)} 成功 · ${syncStatus.state === "syncing" ? "当前正在刷新" : "当前空闲"}`));
    } else {
      checks.push(check("sync.last", "最近一次同步", "warn", "尚无成功同步记录。", "点击“立即同步”或在设置中确认仓库与凭据。"));
    }

    if (lastSuccess !== null) {
      const ageSeconds = Math.max(0, (Date.parse(now) - lastSuccess) / 1000);
      const staleAfter = Math.max(thresholdSeconds * 2 + 60, 180);
      const stale = syncStatus.paused ? ageSeconds > 86400 : ageSeconds > staleAfter;
      checks.push(
        check(
          "sync.freshness",
          "缓存新鲜度",
          stale ? "warn" : "pass",
          `${formatDuration(ageSeconds)}前更新${thresholdSeconds ? ` · 刷新间隔 ${thresholdSeconds} 秒` : ""}${syncStatus.paused ? " · 已暂停自动刷新" : ""}`,
          stale ? (syncStatus.paused ? "自动刷新已暂停，缓存可能已落后于团队仓库；恢复自动刷新或手动同步。" : "缓存比预期更旧，可能在等待退避重试或网络较慢；可手动刷新。") : ""
        )
      );
    } else {
      checks.push(check("sync.freshness", "缓存新鲜度", "skip", "尚无成功同步记录，无法判断新鲜度。"));
    }

    if (syncStatus.paused) {
      checks.push(check("sync.auto", "自动刷新", "warn", `自动刷新已暂停${syncStatus.nextSyncAt ? "" : "，不会在后台拉取团队更新"}。`, "在设置或概览中恢复自动刷新。"));
    } else {
      checks.push(
        check(
          "sync.auto",
          "自动刷新",
          "pass",
          `每 ${formatDuration(thresholdSeconds || settings.refreshIntervalSeconds || 0)} 自动刷新${syncStatus.nextSyncAt ? ` · 下次约 ${formatTime(syncStatus.nextSyncAt)}` : ""}`
        )
      );
    }

    const manifest = status?.manifest;
    const manifestSource = status?.manifestSource ?? "auto";
    const manifestEntries = Array.isArray(manifest?.entries) ? manifest.entries.length : 0;
    if (manifestSource === "manifest") {
      checks.push(
        check(
          "sync.manifest",
          "标准清单",
          "pass",
          manifestEntries > 0 ? `显式清单登记 ${manifestEntries} 条；缓存 ${standards.length} 条标准` : "使用清单文件，但未显式登记条目；按约定自动发现"
        )
      );
    } else {
      checks.push(check("sync.manifest", "标准清单", "pass", `自动发现模式：读取 standards/*.md（缓存 ${standards.length} 条）；新增未登记文件也会出现`));
    }

    checks.push(
      warnings.length
        ? check("sync.warnings", "解析警告", "warn", `${warnings.length} 条警告：${clean(warnings.slice(0, 2).join("；"), 200)}${warnings.length > 2 ? " …" : ""}`, "打开规范库查看被跳过的标准与原因；修正后它们才会进入注入与工具。")
        : check("sync.warnings", "解析警告", "pass", "没有解析或校验警告。")
    );
    pushSection("sync", checks);
  }

  // ── 注入与上下文 ──────────────────────────────────────────────────────────
  {
    const checks = [];
    if (!injection.enabled) {
      checks.push(check("injection.enabled", "系统提示词注入", "warn", "注入已关闭：上下文不会自动获得团队标准，但 onboard_* 工具仍可手动读取。", "在设置中开启“注入到系统提示词”。"));
    } else if (injection.promptError) {
      checks.push(check("injection.hook", "系统提示词注入", "fail", `注入失败：${clean(injection.promptError, 200)}`, "重启 DSH 会话或检查插件是否已启用。"));
    } else {
      checks.push(
        check(
          "injection.hook",
          "系统提示词注入",
          injection.bound ? "pass" : "warn",
          injection.bound ? "已挂载团队标准区段（order 610），只注入 always / 当前工作区匹配的规则与元信息。" : "当前没有检测到系统提示词挂载点；可能是宿主版本变化或插件未在主 profile 启用。",
          injection.bound ? "" : "确认 dsh-onboard-sync 在 DSH profile 中启用，并已重启应用。"
        )
      );
    }

    const chars = finiteNumber(resident.chars) ?? 0;
    const maxChars = finiteNumber(resident.maxChars) ?? finiteNumber(settings.injection?.maxChars) ?? 0;
    const included = Array.isArray(resident.included) ? resident.included : [];
    const omitted = Array.isArray(resident.omitted) ? resident.omitted : [];
    if (omitted.length > 0) {
      checks.push(
        check(
          "injection.budget",
          "常驻注入预算",
          "warn",
          `${chars} / ${maxChars} 字符 · 已纳入 ${included.length} 条 · 因预算未纳入 ${omitted.length} 条`,
          "提高“常驻预算”或降低低优先级标准的规则长度；被省略的规范仍可通过 onboard_search / onboard_get 按需读取。"
        )
      );
    } else if (included.length === 0) {
      checks.push(check("injection.budget", "常驻注入预算", "warn", "没有常驻规则进入系统提示词。", "确认至少有一条“总是注入”的标准且处于启用状态；场景规则需匹配工作目录。"));
    } else if (maxChars > 0 && chars / maxChars >= 0.85) {
      checks.push(check("injection.budget", "常驻注入预算", "warn", `${chars} / ${maxChars} 字符 · 已纳入 ${included.length} 条，接近上限`, "再增加常驻规则可能挤掉低优先级条目；可提高预算或精简规则。"));
    } else {
      checks.push(check("injection.budget", "常驻注入预算", "pass", `${chars} / ${maxChars || "—"} 字符 · 已纳入 ${included.length} 条，未触发截断`));
    }

    const manualCount = standards.filter((standard) => standard.activation === "manual").length;
    const enabledCount = standards.filter((standard) => standard.enabled !== false).length;
    checks.push(check("injection.catalog", "可检索规范库", "pass", `缓存 ${standards.length} 条 · 启用 ${enabledCount} 条 · 按需读取（manual）${manualCount} 条`));

    if (Array.isArray(tools) && tools.length > 0) {
      const required = ["onboard_list", "onboard_get", "onboard_search", "onboard_sync"];
      const missing = required.filter((name) => !tools.includes(name));
      checks.push(
        missing.length
          ? check("injection.tools", "工具注入", "fail", `缺少工具：${missing.join("、")}`, "重启 DSH 或检查插件是否完整安装。")
          : check("injection.tools", "工具注入", "pass", `已注册 ${required.join(" / ")}${tools.length > required.length ? ` 等 ${tools.length} 个工具` : ""}`)
      );
    } else {
      checks.push(check("injection.tools", "工具注入", "skip", "未提供工具清单，跳过工具级检查。"));
    }

    if (activeSessions.length === 0) {
      checks.push(check("injection.sessions", "活动工作区", "pass", "当前没有活动工作区会话；场景规则（matching）会在 agent 会话匹配到工作目录时注入。"));
    } else {
      let matched = 0;
      let contextOmitted = 0;
      let sessionChars = 0;
      let sessionMax = 0;
      for (const session of activeSessions) {
        const contextual = session?.contextual ?? {};
        matched += Array.isArray(contextual.included) ? contextual.included.length : 0;
        contextOmitted += Array.isArray(contextual.omitted) ? contextual.omitted.length : 0;
        sessionChars += finiteNumber(session?.chars) ?? 0;
        sessionMax = Math.max(sessionMax, finiteNumber(contextual.maxChars) ?? 0);
      }
      checks.push(
        contextOmitted > 0
          ? check("injection.sessions", "活动工作区", "warn", `${activeSessions.length} 个活动工作区 · 匹配 ${matched} 条场景规则 · 因预算省略 ${contextOmitted} 条`, "提高“场景预算”或缩短规则；被省略的场景规则仍可用 onboard_search 找到。")
          : check("injection.sessions", "活动工作区", "pass", `${activeSessions.length} 个活动工作区 · 匹配 ${matched} 条场景规则 · 合并预算使用 ${sessionChars} 字符${sessionMax ? `（场景层上限 ${sessionMax}）` : ""}`)
      );
    }
    pushSection("injection", checks);
  }

  // ── 协作与权限 ────────────────────────────────────────────────────────────
  {
    const checks = [];
    const canPush = probe?.ok ? probe.permissions?.push === true : null;
    if (canPush === true) {
      checks.push(check("authoring.write", "GitHub 写权限", "pass", "当前凭据可向受管分支提交 PR，并可在审阅室 squash 合并/关闭 PR。"));
    } else if (canPush === false) {
      checks.push(check("authoring.write", "GitHub 写权限", "warn", "当前凭据没有 push 权限：可以同步与查看规范，但创作工坊无法提交 PR，审阅室无法合并或关闭 PR。", "在终端运行 gh auth login 并授予 repo 权限，或设置具备 Contents + Pull requests 写权限的 ONBOARD_SYNC_GITHUB_TOKEN 后重启 DSH。"));
    } else {
      checks.push(check("authoring.write", "GitHub 写权限", "skip", probe ? "实时连接失败，无法确认写权限。" : "本次未执行实时探测，无法确认写权限。"));
    }

    const openDrafts = draftList.filter((draft) => draft?.proposal?.state === "open");
    const mergedDrafts = draftList.filter((draft) => draft?.proposal?.state === "merged");
    const closedDrafts = draftList.filter((draft) => draft?.proposal?.state === "closed");
    const localOnly = draftList.filter((draft) => !draft?.proposal);
    checks.push(
      check(
        "authoring.drafts",
        "创作工坊草稿",
        "pass",
        `本地草稿 ${draftList.length} 份：未提交 ${localOnly.length} · 开放 PR ${openDrafts.length} · 已合并 ${mergedDrafts.length} · 已关闭 ${closedDrafts.length}`
      )
    );
    checks.push(
      openDrafts.length > 0
        ? check("authoring.reviews", "待审阅 PR", "warn", `${openDrafts.length} 个草稿 PR 等待审阅（${openDrafts.slice(0, 3).map((draft) => `#${draft.proposal.number}`).join("、")}${openDrafts.length > 3 ? " …" : ""}）`, "打开审阅室核对四则门禁；合并与关闭都会二次校验 headSha / 受管分支，并清理受管分支。")
        : check("authoring.reviews", "待审阅 PR", "pass", "没有等待审阅的开放 PR。")
    );
    pushSection("authoring", checks);
  }

  // ── 本机历史 ──────────────────────────────────────────────────────────────
  {
    const checks = [];
    const entries = Array.isArray(history) ? history.filter((entry) => entry && typeof entry === "object" && entry.id) : [];
    if (entries.length === 0) {
      checks.push(check("history.entries", "历史快照", "pass", "尚无历史快照；下次同步内容变化时会自动保存第 1 条，也可在时光机手动创建。"));
    } else {
      const sorted = [...entries].sort((a, b) => (parseTime(b.createdAt) ?? 0) - (parseTime(a.createdAt) ?? 0));
      const latest = sorted[0];
      const oldest = sorted[sorted.length - 1];
      checks.push(
        check(
          "history.entries",
          "历史快照",
          "pass",
          `${entries.length} / 24 条 · ${formatTime(oldest.createdAt)} → ${formatTime(latest.createdAt)} · 最新：${clean(latest.label, 40)}${latest.kind ? `（${clean(latest.kind, 24)}）` : ""}`
        )
      );
    }
    const restoredFrom = status?.cache?.restoredFrom ?? status?.restoredFrom ?? null;
    if (restoredFrom) {
      checks.push(
        check(
          "history.restore",
          "恢复状态",
          "warn",
          `当前工作副本来自本机快照 ${clean(restoredFrom, 32)}${status?.cache?.restoredAt ? `（${formatTime(status.cache.restoredAt)}）` : ""}；下一次同步会用 GitHub 最新 revision 覆盖当前副本。`,
          "如果还要保留当前副本，请在时光机手动创建快照或导出 JSON；如需长期偏离远端，请先与团队确认。"
        )
      );
    } else if (status?.cache?.restoredAt) {
      checks.push(check("history.restore", "恢复状态", "warn", `当前工作副本在 ${formatTime(status.cache.restoredAt)} 被本机快照恢复过；下一次同步会用 GitHub 最新 revision 覆盖当前副本。`, "如仍需保留当前副本，请先创建快照或导出 JSON。"));
    } else {
      checks.push(check("history.restore", "恢复状态", "pass", "当前工作副本不是由本机快照恢复的。"));
    }
    pushSection("history", checks);
  }

  const summary = { pass: 0, warn: 0, fail: 0, skip: 0 };
  for (const section of sections) {
    for (const item of section.checks) summary[item.status] += 1;
  }
  const overall = summary.fail > 0 ? "fail" : summary.warn > 0 ? "warn" : "pass";
  const reportMarkdown = renderDoctorReport({ checkedAt, repository, overall, summary, sections });
  return {
    checkedAt,
    repository,
    overall,
    overallLabel: DOCTOR_OVERALL_LABELS[overall],
    summary,
    sections,
    reportMarkdown
  };
}

function escapeInline(text) {
  return clean(text, 500).replace(/\|/g, "\\|");
}

/**
 * Markdown report: safe to copy into an issue or handoff. Contains only
 * sanitized labels/details from runDoctor; never credentials or request dumps.
 */
export function renderDoctorReport({ checkedAt, repository, overall, summary, sections }) {
  const lines = [];
  lines.push("# 同频 Onboard Sync 体检报告");
  lines.push("");
  lines.push(`- 生成时间：${checkedAt}`);
  lines.push(`- 仓库：${repository?.owner && repository?.repo ? `${repository.owner}/${repository.repo} @ ${repository.ref || "auto"}` : "未配置"}`);
  lines.push(`- 结论：${DOCTOR_OVERALL_LABELS[overall] ?? overall}（通过 ${summary.pass} · 需关注 ${summary.warn} · 未通过 ${summary.fail} · 未检查 ${summary.skip}）`);
  lines.push("");
  for (const section of sections ?? []) {
    lines.push(`## ${section.title}`);
    for (const item of section.checks ?? []) {
      const icon = STATUS_ICONS[item.status] ?? "•";
      lines.push(`- ${icon} **${escapeInline(item.label)}**：${escapeInline(item.detail)}`);
      if (item.hint) lines.push(`  - 建议：${escapeInline(item.hint)}`);
    }
    lines.push("");
  }
  lines.push("---");
  lines.push("本报告由本机即时状态与一次只读 GitHub 探测生成；未包含 token、请求头或远端完整响应。");
  return lines.join("\n");
}

/**
 * Compare two doctor reports so the UI can say which checks changed after a
 * re-check. Returns ids grouped by transition.
 */
export function diffDoctorReports(previous, next) {
  const before = new Map();
  for (const section of previous?.sections ?? []) {
    for (const item of section.checks ?? []) before.set(item.id, item);
  }
  const changed = [];
  const fixed = [];
  const regressed = [];
  const seen = new Set();
  for (const section of next?.sections ?? []) {
    for (const item of section.checks ?? []) {
      seen.add(item.id);
      const old = before.get(item.id);
      if (!old) {
        changed.push({ id: item.id, label: item.label, from: null, to: item.status });
        continue;
      }
      if (old.status === item.status) continue;
      const entry = { id: item.id, label: item.label, from: old.status, to: item.status };
      changed.push(entry);
      if ((STATUS_RANK[item.status] ?? 0) < (STATUS_RANK[old.status] ?? 0)) fixed.push(entry);
      else regressed.push(entry);
    }
  }
  const removed = [...before.values()].filter((item) => !seen.has(item.id)).map((item) => ({ id: item.id, label: item.label, from: item.status, to: null }));
  return { changed, fixed, regressed, removed, hasChanges: changed.length > 0 || removed.length > 0 };
}
