import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { cx } from "../ui.jsx";
import { getLanguage, t } from "../i18n.js";
import { useModalFocus } from "../modal.js";
import { localizeHostText } from "../repo-browser-host-text.js";

// ---------------------------------------------------------------------------
// GitHub repository browser
//
// A self-contained modal for browsing every GitHub repository the signed-in
// user can see, inspecting whether a repository fits the team-standards
// workspace format, and (when needed) launching a real Subagent job that
// generates the standards and opens the workspace.
//
// RPC (passed in as `call(method, args)`; resolves to the raw value):
//   repositoryCatalog({ refresh? })                     -> { ok, login, total, repositories }
//   repositoryInspect({ repository })                   -> { ok, inspection } | { ok:false, error }
//   repositoryOnboardStart({ repository, sessionId })   -> { ok, job } | { ok:false, error }
//   repositoryOnboardStatus({ jobId })                  -> { ok, job } | { ok:false, error }
//   repositoryOnboardCancel({ jobId })                  -> { ok, job } | { ok:false, error }
//
// Completion never happens silently: when a job reaches `completed` the
// component calls `onCompleted({ ...job.result, key })` and then `onClose()`.
// Cancelled / failed jobs never call `onCompleted` and stay visible in the
// modal so the failure title, message and details can be read.
//
// Starting a Subagent is a two-step, user-owned decision. Selecting a repo
// only inspects it; when inspection returns `needs-generation`, the detail
// pane explains the plan and opens an in-modal confirmation dialog. No
// `repositoryOnboardStart` RPC is sent until that dialog is explicitly
// confirmed (Cancel, Escape or the backdrop leave everything untouched).
// ---------------------------------------------------------------------------

const POLL_INTERVAL_MS = 1000;
const ASK_OPEN_GUARD_MS = 450;
const EMPTY_LIST = [];
const KNOWN_INSPECT_STATES = new Set(["compatible", "needs-generation", "invalid"]);
const TERMINAL_JOB_STATES = new Set(["completed", "failed", "cancelled", "canceled"]);
const STEP_STATES = new Set(["pending", "active", "done", "failed", "skipped"]);
const STEP_ICONS = {
  pending: "clock",
  active: "refresh",
  done: "check",
  failed: "alert",
  skipped: "minus"
};

function repoFullName(repository) {
  if (!repository) return "";
  if (repository.fullName) return String(repository.fullName);
  const owner = repository.owner || "";
  const repo = repository.repo || "";
  if (owner && repo) return `${owner}/${repo}`;
  return String(owner || repo || "");
}

function repositoryKey(repository) {
  if (!repository || !repository.owner || !repository.repo) return "";
  return `${repository.owner}/${repository.repo}@${repository.ref || "auto"}`;
}

function splitFullName(fullName) {
  const raw = String(fullName || "");
  const slash = raw.indexOf("/");
  if (slash <= 0) return { owner: raw, repo: "" };
  return { owner: raw.slice(0, slash), repo: raw.slice(slash + 1) };
}

function requestFromRepository(repository) {
  if (!repository) return null;
  const fallback = repository.fullName ? splitFullName(repository.fullName) : { owner: "", repo: "" };
  const owner = repository.owner || fallback.owner;
  const repo = repository.repo || fallback.repo;
  if (!owner || !repo) return null;
  return {
    owner,
    repo,
    ...(repository.ref ? { ref: repository.ref } : {})
  };
}

/**
 * Pure client-side repository filter. Matches every whitespace-separated term
 * against owner/repo, description, language and topics (case-insensitive).
 */
export function filterRepositories(repositories, query) {
  const list = Array.isArray(repositories) ? repositories : [];
  const terms = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return list;
  return list.filter(item => {
    if (!item) return false;
    const fields = [
      repoFullName(item),
      item.owner,
      item.repo,
      item.description,
      item.language,
      ...(Array.isArray(item.topics) ? item.topics : [])
    ].map(value => String(value ?? "").toLowerCase());
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}

function formatRepoDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const locale = getLanguage() === "en" ? "en-US" : "zh-CN";
  try {
    return new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function visibilityKey(item) {
  if (item?.private) return "private";
  if (item?.visibility === "internal") return "internal";
  return "public";
}

function visibilityLabel(key) {
  if (key === "private") return t("私有");
  if (key === "internal") return t("内部");
  return t("公开");
}

function manifestSourceLabel(source) {
  if (source === "manifest") return t("仓库清单");
  if (source === "auto") return t("自动识别");
  return t("未知");
}

function enrolledDescriptor(entry) {
  if (!entry || typeof entry !== "object") return null;
  const isDoc = entry.kind === "documents";
  if (entry.active) {
    return { text: t("当前工作区"), cls: "is-active", icon: isDoc ? "file" : "shield" };
  }
  if (isDoc) return { text: t("已接入 · 文档"), cls: "is-doc", icon: "file" };
  return { text: t("已接入 · 规范"), cls: "is-standards", icon: "shield" };
}

function jobStateOf(job) {
  return String(job?.state || job?.status || "");
}

function isJobActive(job) {
  if (!job) return false;
  const state = jobStateOf(job);
  if (!state) return true;
  return !TERMINAL_JOB_STATES.has(state);
}

function inspectionCanStart(inspection) {
  if (!inspection) return false;
  if (inspection.state === "compatible") return true;
  if (inspection.state === "needs-generation") {
    return inspection.plan?.mode === "generate" && inspection.canGenerate !== false;
  }
  return false;
}

function resultErrorText(result, fallback) {
  if (result && result.ok === false) {
    const error = result.error;
    if (typeof error === "string") return localizeHostText(error) || fallback;
    if (error && typeof error === "object") {
      return localizeHostText(error.message || error.title || error.code || "") || fallback;
    }
    return fallback;
  }
  return "";
}

function resultErrorCode(result) {
  if (!result || result.ok !== false || !result.error || typeof result.error !== "object") return "";
  return typeof result.error.code === "string" ? result.error.code : "";
}

function normalizeDetails(details) {
  if (!Array.isArray(details)) return [];
  return details
    .map(entry => {
      if (entry === null || entry === undefined) return "";
      if (typeof entry === "string") return entry;
      if (typeof entry === "number" || typeof entry === "boolean") return String(entry);
      if (typeof entry === "object") {
        return String(entry.message || entry.detail || entry.reason || entry.title || "");
      }
      return String(entry);
    })
    .filter(Boolean);
}

function looksNoncompliant(error) {
  if (!error || typeof error !== "object") return false;
  if (error.noncompliant === true) return true;
  const title = String(error.title || "");
  const code = String(error.code || "");
  if (title.includes("不符合规范")) return true;
  return /non[-_ ]?compliant|not[-_ ]?conform|non[-_ ]?standard|invalid[-_ ]?(repo|repository|format|standard|structure|layout)|format[-_ ]?invalid|standards?[-_ ]?invalid/i.test(code);
}

function looksCancelled(error, state, cancelledJobId, jobId) {
  if (state === "cancelled" || state === "canceled") return true;
  if (cancelledJobId && jobId && cancelledJobId === jobId) return true;
  if (!error || typeof error !== "object") return false;
  const code = String(error.code || "").toLowerCase();
  const title = String(error.title || "");
  if (/cancel|abort/.test(code)) return true;
  return /取消/.test(title);
}

function RepoStepList({ steps }) {
  if (!Array.isArray(steps) || steps.length === 0) return null;
  return (
    <ol className="ob-repobrowser__steps" data-ob-repo-steps aria-label={t("Subagent 执行步骤")}>
      {steps.map((step, index) => {
        const raw = step && typeof step === "object" ? step : {};
        const state = STEP_STATES.has(raw.state) ? raw.state : "pending";
        const icon = STEP_ICONS[state] || "clock";
        return (
          <li
            key={raw.key || `${index}`}
            className={cx("ob-repobrowser__step", `is-${state}`)}
            data-ob-repo-step={raw.key || undefined}
            data-state={state}
          >
            <span className="ob-repobrowser__stepmarker" aria-hidden="true">
              <Icon name={icon} size={12} className={state === "active" ? "ob-spin" : ""} />
            </span>
            <span className="ob-repobrowser__stepcopy">
              <strong>{localizeHostText(raw.label || raw.key || "")}</strong>
              {raw.detail ? <span>{localizeHostText(raw.detail)}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function RepoBrowser({
  sessionId,
  call,
  onClose,
  onCompleted,
  onBusyChange,
  returnFocusRef,
  theme = "dark",
  language = getLanguage()
}) {
  const dialogRef = useRef(null);
  const searchRef = useRef(null);
  const detailRef = useRef(null);
  const runningRef = useRef(null);
  const outcomeRef = useRef(null);
  const itemRefs = useRef([]);
  const aliveRef = useRef(true);
  const catalogSeqRef = useRef(0);
  const inspectSeqRef = useRef(0);
  const selectedRef = useRef("");
  const selectedItemRef = useRef(null);
  const inspectRef = useRef(null);
  const jobRef = useRef(null);
  const startingRef = useRef(false);
  const askDialogRef = useRef(null);
  const askCancelRef = useRef(null);
  const askTriggerRef = useRef(null);
  const askOpenedAtRef = useRef(0);
  const askWasOpenRef = useRef(false);
  const cancellingRef = useRef(false);
  const cancelInFlightRef = useRef(null);
  const cancelledJobRef = useRef("");
  const completionHandledRef = useRef("");
  const pendingCloseRef = useRef(false);
  const catalogLoadingRef = useRef(false);
  const busyNotifiedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const onCompletedRef = useRef(onCompleted);
  const onBusyChangeRef = useRef(onBusyChange);
  onCloseRef.current = onClose;
  onCompletedRef.current = onCompleted;
  onBusyChangeRef.current = onBusyChange;

  const [catalog, setCatalog] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [inspect, setInspect] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState("");
  const [askOpen, setAskOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [job, setJob] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [pollError, setPollError] = useState("");

  const repositories = catalog?.repositories || EMPTY_LIST;
  const filtered = useMemo(() => filterRepositories(repositories, query), [repositories, query]);
  const selectedItem = useMemo(
    () => (selected ? repositories.find(item => repoFullName(item) === selected) || null : null),
    [repositories, selected]
  );
  selectedItemRef.current = selectedItem;

  const jobState = jobStateOf(job);
  const jobActive = Boolean(job) && isJobActive(job);
  const jobCompleted = jobState === "completed";
  const jobFailed = jobState === "failed";
  const jobCancelled =
    jobState === "cancelled" ||
    jobState === "canceled" ||
    (jobFailed && looksCancelled(job?.error, jobState, cancelledJobRef.current, job?.id));
  const jobFailureNoncompliant = jobFailed && !jobCancelled && looksNoncompliant(job?.error);
  const busy = starting || jobActive;

  const inspectUnknown = Boolean(inspect) && !KNOWN_INSPECT_STATES.has(inspect.state);
  const detailState = jobFailureNoncompliant
    ? "invalid"
    : inspect && KNOWN_INSPECT_STATES.has(inspect.state)
      ? inspect.state
      : undefined;
  const detailHasError = Boolean(
    inspectError ||
    startError ||
    (jobFailed && !jobCancelled) ||
    inspect?.state === "invalid" ||
    inspectUnknown
  );

  // Keep refs synchronised for event handlers and async continuations.
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      catalogSeqRef.current += 1;
      inspectSeqRef.current += 1;
      if (busyNotifiedRef.current) {
        busyNotifiedRef.current = false;
        try {
          onBusyChangeRef.current?.(false);
        } catch {
          /* noop */
        }
      }
    };
  }, []);

  useEffect(() => {
    if (busyNotifiedRef.current === Boolean(busy)) return undefined;
    busyNotifiedRef.current = Boolean(busy);
    try {
      onBusyChangeRef.current?.(Boolean(busy));
    } catch {
      /* noop */
    }
    return undefined;
  }, [busy]);

  const resetJobState = useCallback(() => {
    jobRef.current = null;
    setJob(null);
    cancelledJobRef.current = "";
    completionHandledRef.current = "";
    pendingCloseRef.current = false;
    setPollError("");
    setCancelError("");
    cancellingRef.current = false;
    setCancelling(false);
  }, []);

  // -------------------------------------------------------------------------
  // Inspection
  // -------------------------------------------------------------------------
  const runInspect = useCallback(async (repository, name) => {
    const request = requestFromRepository(repository);
    if (!request) {
      setInspectError(t("无法确定仓库信息，请重新选择仓库。"));
      return;
    }
    // Remember what the user actually activated so an automatic confirmation
    // prompt can hand focus back to that control when it closes.
    const inspectTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const seq = ++inspectSeqRef.current;
    // A new inspection always invalidates any earlier generation prompt.
    setAskOpen(false);
    askTriggerRef.current = null;
    setStartError("");
    setInspectLoading(true);
    setInspectError("");
    try {
      // The host binds a successful needs-generation inspection to this
      // session and returns a short-lived confirmation token. It is only a
      // capability: the user still has to confirm before any Subagent starts.
      const result = await call("repositoryInspect", { request: { repository: request, sessionId: sessionId || "" } });
      if (!aliveRef.current || seq !== inspectSeqRef.current) return;
      const failure = resultErrorText(result, t("无法检查仓库，请稍后重试。"));
      if (!result || result.ok === false) {
        inspectRef.current = null;
        setInspect(null);
        setInspectError(failure || t("无法检查仓库，请稍后重试。"));
        return;
      }
      const next = result.inspection && typeof result.inspection === "object" ? result.inspection : null;
      if (!next) {
        inspectRef.current = null;
        setInspect(null);
        setInspectError(t("宿主没有返回检查结果，请稍后重试。"));
        return;
      }
      inspectRef.current = next;
      setInspect(next);
      // Selecting a repository only inspects it. When the result says that a
      // Subagent could generate standards, ask first instead of launching a
      // real job as a side effect of browsing.
      if (
        next.state === "needs-generation" &&
        inspectionCanStart(next) &&
        !startingRef.current &&
        !isJobActive(jobRef.current)
      ) {
        askTriggerRef.current = inspectTrigger;
        askOpenedAtRef.current = Date.now();
        setAskOpen(true);
      }
    } catch (error) {
      if (!aliveRef.current || seq !== inspectSeqRef.current) return;
      inspectRef.current = null;
      setInspect(null);
      setInspectError(error?.message || t("无法检查仓库，请稍后重试。"));
    } finally {
      if (aliveRef.current && seq === inspectSeqRef.current) setInspectLoading(false);
    }
  }, [call, sessionId]);

  // -------------------------------------------------------------------------
  // Catalog
  // -------------------------------------------------------------------------
  const loadCatalog = useCallback(async (refresh = false) => {
    const seq = ++catalogSeqRef.current;
    catalogLoadingRef.current = true;
    setCatalogLoading(true);
    setCatalogError("");
    try {
      const result = await call("repositoryCatalog", { request: refresh ? { refresh: true } : {} });
      if (!aliveRef.current || seq !== catalogSeqRef.current) return;
      const failure = resultErrorText(result, t("无法读取 GitHub 仓库，请稍后重试。"));
      if (!result || result.ok === false) {
        setCatalogError(failure || t("无法读取 GitHub 仓库，请稍后重试。"));
        return;
      }
      const list = Array.isArray(result.repositories) ? result.repositories.filter(Boolean) : [];
      const totalNumber = Number(result.total);
      const normalized = {
        login: typeof result.login === "string" ? result.login : "",
        total: Number.isFinite(totalNumber) ? totalNumber : list.length,
        repositories: list
      };
      setCatalog(normalized);
      setCatalogError("");
      const currentName = selectedRef.current;
      if (!currentName) return;
      const stillThere = list.find(item => repoFullName(item) === currentName) || null;
      if (!stillThere) {
        // The selected repository disappeared from the fresh catalog.
        inspectSeqRef.current += 1;
        selectedRef.current = "";
        selectedItemRef.current = null;
        inspectRef.current = null;
        setSelected("");
        setInspect(null);
        setInspectError("");
        setAskOpen(false);
        askTriggerRef.current = null;
        setStartError("");
        setInspectLoading(false);
        resetJobState();
        return;
      }
      if (refresh && !startingRef.current && !isJobActive(jobRef.current)) {
        // Refresh means "check everything again": drop a stale failure/job and
        // re-run inspection for the selected repository.
        resetJobState();
        inspectSeqRef.current += 1;
        inspectRef.current = null;
        setInspect(null);
        setInspectError("");
        setStartError("");
        runInspect(requestFromRepository(stillThere), currentName);
      }
    } catch (error) {
      if (!aliveRef.current || seq !== catalogSeqRef.current) return;
      setCatalogError(error?.message || t("无法读取 GitHub 仓库，请稍后重试。"));
    } finally {
      if (aliveRef.current && seq === catalogSeqRef.current) {
        catalogLoadingRef.current = false;
        setCatalogLoading(false);
      }
    }
  }, [call, runInspect, resetJobState]);

  useEffect(() => {
    loadCatalog(false);
    return undefined;
  }, [loadCatalog]);

  const handleRefresh = useCallback(() => {
    if (catalogLoadingRef.current || startingRef.current || isJobActive(jobRef.current)) return;
    loadCatalog(true);
  }, [loadCatalog]);

  const retryCatalog = useCallback(() => {
    if (catalogLoadingRef.current) return;
    loadCatalog(false);
  }, [loadCatalog]);

  // -------------------------------------------------------------------------
  // Selection
  // -------------------------------------------------------------------------
  const selectRepository = useCallback(item => {
    const name = repoFullName(item);
    const request = requestFromRepository(item);
    if (!name || !request) return;
    if (startingRef.current || isJobActive(jobRef.current)) return;
    selectedRef.current = name;
    selectedItemRef.current = item;
    setSelected(name);
    setInspect(null);
    inspectRef.current = null;
    setInspectError("");
    setStartError("");
    resetJobState();
    runInspect(request, name);
  }, [runInspect, resetJobState]);

  const retryInspect = useCallback(() => {
    const name = selectedRef.current;
    if (!name) return;
    if (startingRef.current || isJobActive(jobRef.current)) return;
    const request =
      requestFromRepository(inspectRef.current?.repository) ||
      requestFromRepository(selectedItemRef.current) ||
      requestFromRepository({ fullName: name });
    if (!request) return;
    resetJobState();
    inspectSeqRef.current += 1;
    inspectRef.current = null;
    setInspect(null);
    setInspectError("");
    setStartError("");
    runInspect(request, name);
  }, [runInspect, resetJobState]);

  // -------------------------------------------------------------------------
  // Onboarding job
  // -------------------------------------------------------------------------
  const startOnboard = useCallback(async () => {
    if (startingRef.current || isJobActive(jobRef.current)) return;
    const inspection = inspectRef.current;
    if (!inspection || !inspectionCanStart(inspection)) return;
    const request =
      requestFromRepository(inspection.repository) ||
      requestFromRepository(selectedItemRef.current) ||
      requestFromRepository({ fullName: selectedRef.current });
    if (!request) {
      setStartError(t("无法确定仓库信息，请重新检查。"));
      return;
    }
    resetJobState();
    setStartError("");
    startingRef.current = true;
    setStarting(true);
    let needsReconfirmation = false;
    try {
      const confirmationToken =
        typeof inspection.confirmationToken === "string" ? inspection.confirmationToken : "";
      const result = await call("repositoryOnboardStart", {
        request: {
          repository: request,
          sessionId: sessionId || "",
          ...(confirmationToken ? { confirmationToken } : {})
        }
      });
      if (!aliveRef.current) return;
      const failure = resultErrorText(result, t("无法启动 Subagent，请稍后重试。"));
      if (!result || result.ok === false) {
        needsReconfirmation = resultErrorCode(result) === "confirmation_required";
        throw new Error(failure || t("无法启动 Subagent，请稍后重试。"));
      }
      const nextJob = result.job && typeof result.job === "object" ? result.job : null;
      if (!nextJob) throw new Error(t("宿主没有返回生成任务，请稍后重试。"));
      jobRef.current = nextJob;
      setJob(nextJob);
    } catch (error) {
      if (!aliveRef.current) return;
      setStartError(error?.message || t("无法启动 Subagent，请稍后重试。"));
    } finally {
      if (aliveRef.current) {
        startingRef.current = false;
        setStarting(false);
        // The host rejected a stale, used or mismatched confirmation token.
        // Re-inspect (which refreshes the token) and show the consent dialog
        // again; never silently retry the start request.
        if (needsReconfirmation) {
          void runInspect(request, selectedRef.current || repoFullName(request));
        }
      }
    }
  }, [call, resetJobState, runInspect, sessionId]);

  // Poll the running job. Recursive setTimeout (never setInterval) guarantees
  // that two status requests can never overlap; cleanup stops on terminal
  // state, unmount, or a new job id.
  useEffect(() => {
    if (!job || !job.id || !isJobActive(job)) return undefined;
    const jobId = job.id;
    let stopped = false;
    let timer = null;
    async function tick() {
      let keepGoing = true;
      try {
        const result = await call("repositoryOnboardStatus", { request: { jobId } });
        if (stopped || !aliveRef.current) return;
        const failure = resultErrorText(result, "");
        if (!result || result.ok === false) {
          setPollError(failure || t("暂时无法获取任务状态，正在重试…"));
        } else {
          setPollError("");
          const next = result.job && typeof result.job === "object" ? result.job : null;
          if (!next) {
            setPollError(t("暂时无法获取任务状态，正在重试…"));
          } else {
            if (jobRef.current?.id === jobId) {
              jobRef.current = next;
              setJob(next);
            }
            if (!isJobActive(next)) keepGoing = false;
          }
        }
      } catch (error) {
        if (stopped || !aliveRef.current) return;
        setPollError(error?.message || t("暂时无法获取任务状态，正在重试…"));
      }
      if (!stopped && keepGoing) timer = setTimeout(tick, POLL_INTERVAL_MS);
    }
    timer = setTimeout(tick, POLL_INTERVAL_MS);
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [call, job?.id, job?.state]);

  // Cancel a running job. `closeAfter` is used by the close button, backdrop
  // and Escape: the task is cancelled first and the modal only closes once the
  // cancel request succeeded (or the job is already terminal). If cancelling
  // fails the modal stays open and shows the error plus a deliberate
  // "still close" escape hatch.
  const cancelJob = useCallback(async closeAfter => {
    const currentJob = jobRef.current;
    if (!currentJob || !currentJob.id || !isJobActive(currentJob)) {
      if (closeAfter) onCloseRef.current?.();
      return;
    }
    if (closeAfter) pendingCloseRef.current = true;
    if (cancelInFlightRef.current) return;
    cancellingRef.current = true;
    setCancelling(true);
    setCancelError("");
    const run = (async () => {
      let succeeded = false;
      try {
        const result = await call("repositoryOnboardCancel", { request: { jobId: currentJob.id } });
        if (!aliveRef.current) return;
        const failure = resultErrorText(result, t("取消生成失败，请稍后重试。"));
        if (!result || result.ok === false) throw new Error(failure || t("取消生成失败，请稍后重试。"));
        succeeded = true;
        cancelledJobRef.current = currentJob.id;
        const next = result.job && typeof result.job === "object" ? result.job : null;
        if (next && jobRef.current?.id === currentJob.id && jobRef.current?.state !== "completed") {
          jobRef.current = next;
          setJob(next);
        }
      } catch (error) {
        if (aliveRef.current && jobRef.current?.id === currentJob.id) {
          setCancelError(error?.message || t("取消生成失败，请稍后重试。"));
        }
      } finally {
        cancelInFlightRef.current = null;
        if (aliveRef.current) {
          cancellingRef.current = false;
          setCancelling(false);
        }
      }
      if (!aliveRef.current) return;
      const live = jobRef.current;
      const liveActive = Boolean(live && live.id === currentJob.id && isJobActive(live));
      if (pendingCloseRef.current) {
        pendingCloseRef.current = false;
        if (succeeded || !liveActive) onCloseRef.current?.();
      }
    })();
    cancelInFlightRef.current = run;
    return run;
  }, [call]);

  // Explicit, user-owned confirmation for the one operation that spends real
  // model usage and writes a branch + Pull Request. Opening the dialog has no
  // side effects; only confirmGenerate calls startOnboard.
  const openAsk = useCallback(trigger => {
    if (startingRef.current || isJobActive(jobRef.current)) return;
    const current = inspectRef.current;
    if (!current || current.state !== "needs-generation" || !inspectionCanStart(current)) return;
    askTriggerRef.current = trigger || null;
    askOpenedAtRef.current = Date.now();
    setAskOpen(true);
  }, []);

  const closeAsk = useCallback(() => {
    if (startingRef.current) return;
    setAskOpen(false);
  }, []);

  const confirmGenerate = useCallback(event => {
    if (startingRef.current) return;
    // The trigger button can sit directly underneath the centred confirm
    // button. A fast double click on the trigger must not "click through" to
    // Generate once the question appears. Keyboard activation (detail 0) and
    // deliberate clicks after the arming window still go through.
    if (event && event.detail !== 0 && Date.now() - askOpenedAtRef.current < ASK_OPEN_GUARD_MS) return;
    setAskOpen(false);
    void startOnboard();
  }, [startOnboard]);

  // Retrying a failed generation is still a fresh, billable Subagent run, so
  // it goes back through the same confirmation. Retrying a compatible
  // workspace open never generates anything and can proceed directly.
  const retryStart = useCallback(
    event => {
      const current = inspectRef.current;
      if (current && current.state === "needs-generation") {
        openAsk(event?.currentTarget || null);
        return;
      }
      void startOnboard();
    },
    [openAsk, startOnboard]
  );

  // Close request (X, backdrop, Esc). While a job is active the request first
  // cancels it; while the start RPC is still in flight closing is disabled (no
  // job id exists yet) and the header explains why.
  const requestClose = useCallback(() => {
    if (startingRef.current) return;
    if (askOpen) {
      // The confirmation sits above the browser; a click on the outer scrim
      // dismisses only the question and never the browser underneath.
      setAskOpen(false);
      return;
    }
    const currentJob = jobRef.current;
    if (currentJob && isJobActive(currentJob)) {
      cancelJob(true);
      return;
    }
    onCloseRef.current?.();
  }, [cancelJob, askOpen]);

  useModalFocus({
    containerRef: dialogRef,
    initialFocusRef: searchRef,
    returnFocusRef,
    onClose: requestClose,
    active: true,
    id: "repo-browser"
  });

  // Nested alertdialog: registered after the browser so Escape / Tab and
  // focus restoration belong to the topmost dialog only. Initial focus is
  // deliberately on Cancel so Enter cannot start a Subagent by accident.
  useModalFocus({
    containerRef: askDialogRef,
    initialFocusRef: askCancelRef,
    returnFocusRef: askTriggerRef,
    onClose: closeAsk,
    active: askOpen,
    id: "repo-generate-confirm"
  });

  // Completion: hand the result to the App exactly once, then close. The App
  // reloads status, switches to the new workspace and shows the toast.
  useEffect(() => {
    if (!job || !job.id || jobStateOf(job) !== "completed") return;
    if (completionHandledRef.current === job.id) return;
    completionHandledRef.current = job.id;
    const rawResult = job.result && typeof job.result === "object" ? job.result : {};
    const repository =
      rawResult.repository && typeof rawResult.repository === "object"
        ? rawResult.repository
        : job.repository && typeof job.repository === "object"
          ? job.repository
          : {};
    const payload = {
      kind: "standards",
      ...rawResult,
      repository,
      key: rawResult.key || repositoryKey(repository)
    };
    try {
      onCompletedRef.current?.(payload);
    } catch {
      /* A parent handler error must not prevent the modal from closing. */
    }
    onCloseRef.current?.();
  }, [job]);

  // Keep keyboard focus inside the dialog as its content changes.
  useEffect(() => {
    if (askOpen) return;
    if (starting || (job && isJobActive(job))) {
      const node = runningRef.current;
      if (node && !node.contains(document.activeElement)) {
        try {
          node.focus({ preventScroll: true });
        } catch {
          /* noop */
        }
      }
      return;
    }
    if (job) {
      const node = outcomeRef.current;
      if (node && !node.contains(document.activeElement)) {
        try {
          node.focus({ preventScroll: true });
        } catch {
          /* noop */
        }
      }
    }
  }, [starting, job, askOpen]);

  useEffect(() => {
    if (job || starting || askOpen) return;
    if (!startError && !inspectError) return;
    const node = outcomeRef.current;
    if (node && !node.contains(document.activeElement)) {
      try {
        node.focus({ preventScroll: true });
      } catch {
        /* noop */
      }
    }
  }, [job, starting, startError, inspectError, askOpen]);

  // Reset the detail scroll position whenever the pane content category
  // changes (new repo, loading, running, outcome), but not on every poll tick.
  const detailViewKey = job
    ? isJobActive(job)
      ? "job:active"
      : `job:${jobState}`
    : starting
      ? "starting"
      : startError
        ? "start-error"
        : inspectLoading
          ? "inspecting"
          : inspectError
            ? "inspect-error"
            : inspect
              ? `inspect:${inspect.state || "unknown"}`
              : selected
                ? "selected"
                : "idle";
  useEffect(() => {
    const node = detailRef.current;
    if (node && typeof node.scrollTo === "function") {
      try {
        node.scrollTo({ top: 0, behavior: "auto" });
      } catch {
        /* noop */
      }
    }
  }, [detailViewKey, selected]);

  // On stacked/mobile layouts the detail CTA can sit below the fold. Once the
  // confirmation layer is dismissed, reveal it so "Cancel" leaves the user on
  // a usable action instead of the top of a long inspection card.
  useEffect(() => {
    const wasOpen = askWasOpenRef.current;
    askWasOpenRef.current = askOpen;
    if (!wasOpen || askOpen) return;
    const node = detailRef.current;
    if (!node || typeof node.scrollTo !== "function") return;
    if (node.scrollHeight <= node.clientHeight + 4) return;
    try {
      node.scrollTo({ top: node.scrollHeight, behavior: "auto" });
    } catch {
      /* noop */
    }
  }, [askOpen]);

  // On narrow screens the list stacks above the detail pane; bring the detail
  // pane into view when a repository is picked.
  useEffect(() => {
    if (!selected) return;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(max-width: 820px)").matches) return;
    const node = detailRef.current;
    if (node && typeof node.scrollIntoView === "function") {
      try {
        node.scrollIntoView({ block: "nearest" });
      } catch {
        /* noop */
      }
    }
  }, [selected]);

  // -------------------------------------------------------------------------
  // Search / keyboard helpers
  // -------------------------------------------------------------------------
  const clearSearch = useCallback(() => {
    setQuery("");
    searchRef.current?.focus();
  }, []);

  function focusItem(index) {
    if (!filtered.length) return;
    const bounded = Math.max(0, Math.min(filtered.length - 1, index));
    const node = itemRefs.current[bounded];
    if (node && typeof node.focus === "function") node.focus();
  }

  function handleSearchKeyDown(event) {
    if (event.nativeEvent?.isComposing) return;
    if (event.key === "ArrowDown") {
      if (filtered.length) {
        event.preventDefault();
        focusItem(0);
      }
    } else if (event.key === "Enter") {
      if (!filtered.length) return;
      if (startingRef.current || isJobActive(jobRef.current)) return;
      event.preventDefault();
      selectRepository(filtered[0]);
    }
  }

  function handleItemKeyDown(event, index) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusItem(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index <= 0) searchRef.current?.focus();
      else focusItem(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusItem(filtered.length - 1);
    }
  }

  // -------------------------------------------------------------------------
  // Derived display values
  // -------------------------------------------------------------------------
  const currentName = selected || repoFullName(inspect?.repository) || "";
  const summary = selectedItem;
  const summaryVisibility = summary ? visibilityKey(summary) : "";
  const summaryEnrolled = inspect?.enrolled || summary?.enrolled || null;
  const summaryEnrollPill = enrolledDescriptor(summaryEnrolled);
  const updatedText = formatRepoDate(summary?.updatedAt);
  const githubUrl = (() => {
    const raw = typeof summary?.htmlUrl === "string" ? summary.htmlUrl : "";
    if (/^https?:\/\//i.test(raw)) return raw;
    return currentName ? `https://github.com/${currentName}` : "";
  })();
  const topics = Array.isArray(summary?.topics) ? summary.topics.filter(Boolean) : [];
  const jobRepositoryName = repoFullName(job?.repository) || currentName;
  const jobError = job && job.error && typeof job.error === "object" ? job.error : null;
  const jobDetails = normalizeDetails(jobError?.details);
  const inspection = inspect && typeof inspect === "object" ? inspect : null;
  const plan = inspection?.plan && typeof inspection.plan === "object" ? inspection.plan : {};
  const existingTitles = Array.isArray(plan.existingTitles) ? plan.existingTitles.filter(Boolean) : [];
  const standardCount = Number.isFinite(Number(inspection?.standardCount)) ? Number(inspection.standardCount) : null;
  const targetCount = plan.targetStandardCount === null || plan.targetStandardCount === undefined ? null : Number(plan.targetStandardCount);
  const inspectionWarnings = Array.isArray(inspection?.warnings) ? inspection.warnings.filter(Boolean) : [];
  const inspectionReasons = Array.isArray(inspection?.reasons) ? inspection.reasons.filter(Boolean) : [];
  const canStartInspection = inspectionCanStart(inspection);
  const startAllowed = canStartInspection;
  const total = catalog ? catalog.total : 0;
  const enrolledCount = repositories.reduce((count, item) => count + (item?.enrolled ? 1 : 0), 0);

  const closeLabel = starting
    ? t("正在启动 Subagent，请稍候…")
    : jobActive
      ? t("取消生成并关闭")
      : t("关闭仓库浏览器");
  const refreshLabel = catalogLoading ? t("正在刷新仓库列表") : t("刷新仓库列表");

  // -------------------------------------------------------------------------
  // Detail panes
  // -------------------------------------------------------------------------
  const renderPlaceholder = () => (
    <div className="ob-repobrowser__placeholder">
      <span className="ob-repobrowser__placeholderglyph" aria-hidden="true"><Icon name="repo" size={25} /></span>
      <strong>{t("选择一个仓库开始检查")}</strong>
      <p>{t("选中左侧仓库后，同频会检查它的团队规范格式，并给出可以执行的操作。")}</p>
      <ul className="ob-repobrowser__legend">
        <li>
          <i className="is-compatible" aria-hidden="true" />
          <span><strong>{t("符合团队规范")}</strong> → {t("直接打开已有的标准工作区")}</span>
        </li>
        <li>
          <i className="is-generate" aria-hidden="true" />
          <span><strong>{t("尚未生成规范")}</strong> → {t("确认后由 Subagent 生成规范并打开")}</span>
        </li>
        <li>
          <i className="is-invalid" aria-hidden="true" />
          <span><strong>{t("不符合规范")}</strong> → {t("说明原因，不打开该仓库")}</span>
        </li>
      </ul>
    </div>
  );

  const renderInspecting = () => (
    <div className="ob-repobrowser__loading" role="status" aria-live="polite">
      <span className="ob-repobrowser__loadingspin" aria-hidden="true"><Icon name="refresh" size={18} className="ob-spin" /></span>
      <strong>{t("正在检查 {{v0}}…", { v0: currentName })}</strong>
      <p>{t("正在读取仓库结构与团队规范清单，请稍候。")}</p>
      <div className="ob-repobrowser__skeletonlines" aria-hidden="true">
        <span className="ob-skeleton ob-repobrowser__skeletonline" />
        <span className="ob-skeleton ob-repobrowser__skeletonline" />
        <span className="ob-skeleton ob-repobrowser__skeletonline is-short" />
      </div>
    </div>
  );

  const renderInspectError = () => (
    <div className="ob-repobrowser__failure" role="alert" ref={outcomeRef} tabIndex={-1} data-ob-repo-error>
      <div className="ob-repobrowser__failurehead">
        <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={21} /></span>
        <div className="ob-repobrowser__failurecopy">
          <div className="ob-repobrowser__failurekicker">{t("无法检查仓库")}</div>
          <h4>{t("暂时无法检查这个仓库")}</h4>
          <p>{inspectError}</p>
        </div>
      </div>
      <div className="ob-repobrowser__failurefoot">
        <span className="ob-repobrowser__failurenote"><Icon name="info" size={11} />{t("检查未开始，仓库没有被打开或修改。")}</span>
        <div className="ob-repobrowser__failureactions">
          <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={() => onCloseRef.current?.()}>{t("关闭")}</button>
          <button
            type="button"
            className="ob-btn ob-btn--sm ob-btn--mint"
            data-ob-repo-retry
            onClick={retryInspect}
            disabled={inspectLoading}
          >
            <Icon name="refresh" size={13} />{t("重新检查")}
          </button>
        </div>
      </div>
    </div>
  );

  const renderInvalid = () => (
    <div className="ob-repobrowser__failure is-invalid" role="alert" ref={outcomeRef} tabIndex={-1} data-ob-repo-error>
      <div className="ob-repobrowser__failurehead">
        <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={23} /></span>
        <div className="ob-repobrowser__failurecopy">
          <div className="ob-repobrowser__failurekicker"><Icon name="shield" size={11} />{t("规范检查未通过")}</div>
          <h4>{localizeHostText(inspection?.title) || t("不符合规范，无法打开")}</h4>
          {inspection?.message ? <p>{localizeHostText(inspection.message)}</p> : null}
        </div>
      </div>
      {inspectionReasons.length > 0 && (
        <ul className="ob-repobrowser__reasons" aria-label={t("未通过的原因")}>
          {inspectionReasons.map((reason, index) => (
            <li key={`${index}-${String(reason)}`}>
              <Icon name="alert" size={12} />
              <span>{localizeHostText(reason)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="ob-repobrowser__failurefoot">
        <span className="ob-repobrowser__failurenote"><Icon name="lock" size={11} />{t("这个仓库不会被打开，也不会被修改。")}</span>
        <button
          type="button"
          className="ob-btn ob-btn--sm"
          data-ob-repo-retry
          onClick={retryInspect}
          disabled={inspectLoading}
        >
          <Icon name="refresh" size={13} />{t("重新检查")}
        </button>
      </div>
    </div>
  );

  const renderUnknownInspection = () => (
    <div className="ob-repobrowser__failure" role="alert" ref={outcomeRef} tabIndex={-1} data-ob-repo-error>
      <div className="ob-repobrowser__failurehead">
        <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={21} /></span>
        <div className="ob-repobrowser__failurecopy">
          <div className="ob-repobrowser__failurekicker">{t("无法识别检查结果")}</div>
          <h4>{t("暂时无法判断这个仓库是否符合规范")}</h4>
          <p>{localizeHostText(inspection?.message) || t("请重新检查，或稍后再试。")}</p>
        </div>
      </div>
      <div className="ob-repobrowser__failurefoot">
        <span className="ob-repobrowser__failurenote"><Icon name="lock" size={11} />{t("这个仓库不会被打开，也不会被修改。")}</span>
        <button
          type="button"
          className="ob-btn ob-btn--sm ob-btn--mint"
          data-ob-repo-retry
          onClick={retryInspect}
          disabled={inspectLoading}
        >
          <Icon name="refresh" size={13} />{t("重新检查")}
        </button>
      </div>
    </div>
  );

  const renderCompatible = () => (
    <div className="ob-repobrowser__result is-compatible" ref={outcomeRef} tabIndex={-1}>
      <div className="ob-repobrowser__resulthead">
        <span className="ob-repobrowser__statebadge is-ok"><Icon name="shield" size={11} />{t("符合团队规范")}</span>
        <h4>{localizeHostText(inspection?.title) || t("这个仓库符合团队规范格式")}</h4>
        <p>{localizeHostText(inspection?.message) || t("可以直接打开已有的标准工作区。")}</p>
      </div>
      {inspectionWarnings.length > 0 && (
        <div className="ob-repobrowser__notice is-warn" role="note">
          <Icon name="alert" size={13} />
          <div>
            <strong>{t("注意事项")}</strong>
            <ul className="ob-repobrowser__warnlist">
              {inspectionWarnings.map((warning, index) => <li key={`${index}-${String(warning)}`}>{localizeHostText(warning)}</li>)}
            </ul>
          </div>
        </div>
      )}
      <dl className="ob-repobrowser__facts">
        <div>
          <dt>{t("标准数量")}</dt>
          <dd>{standardCount !== null ? standardCount : existingTitles.length}</dd>
        </div>
        <div>
          <dt>{t("清单来源")}</dt>
          <dd>{manifestSourceLabel(inspection?.manifestSource)}</dd>
        </div>
        <div>
          <dt>{t("当前接入")}</dt>
          <dd>{summaryEnrolled ? (summaryEnrolled.kind === "documents" ? t("只读文档仓库") : t("规范工作区")) : t("尚未接入")}</dd>
        </div>
      </dl>
      {existingTitles.length > 0 && (
        <div className="ob-repobrowser__titles">
          <div className="ob-repobrowser__sectionlabel">{t("包含的标准")}</div>
          <ul className="ob-repobrowser__titlelist">
            {existingTitles.map((title, index) => (
              <li key={`${index}-${String(title)}`}><Icon name="check" size={10} />{title}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="ob-repobrowser__actions">
        <button
          type="button"
          className="ob-btn ob-btn--sm ob-btn--ghost"
          data-ob-repo-retry
          onClick={retryInspect}
          disabled={inspectLoading}
        >
          <Icon name="refresh" size={13} />{t("重新检查")}
        </button>
        <button
          type="button"
          className="ob-btn ob-btn--mint"
          data-ob-repo-start
          onClick={startOnboard}
          disabled={starting}
        >
          <Icon name="arrowRight" size={14} />{t("打开标准工作区")}
        </button>
      </div>
    </div>
  );

  const renderNeedsGeneration = () => {
    const documentsPromotion = inspection?.enrolled?.kind === "documents";
    return (
      <div className="ob-repobrowser__result is-generate" ref={outcomeRef} tabIndex={-1}>
        <div className="ob-repobrowser__resulthead">
          <span className="ob-repobrowser__statebadge is-generate"><Icon name="sparkle" size={11} />{t("尚未生成规范")}</span>
          <h4>{localizeHostText(inspection?.title) || t("这个仓库还没有团队规范，可以由 Subagent 生成")}</h4>
          <p>{localizeHostText(inspection?.message) || t("启动 Subagent 后会读取仓库结构，生成团队标准工作区并打开。")}</p>
        </div>
        {documentsPromotion && (
          <div className="ob-repobrowser__notice is-doc" role="note">
            <Icon name="file" size={13} />
            <span>{t("这个仓库当前以只读文档仓库接入；生成团队规范后，它会升级为规范工作区。")}</span>
          </div>
        )}
        {inspectionWarnings.length > 0 && (
          <div className="ob-repobrowser__notice is-warn" role="note">
            <Icon name="alert" size={13} />
            <div>
              <strong>{t("注意事项")}</strong>
              <ul className="ob-repobrowser__warnlist">
              {inspectionWarnings.map((warning, index) => <li key={`${index}-${String(warning)}`}>{localizeHostText(warning)}</li>)}
              </ul>
            </div>
          </div>
        )}
        <dl className="ob-repobrowser__facts">
          <div>
            <dt>{t("计划生成")}</dt>
            <dd>{targetCount !== null && Number.isFinite(targetCount) ? targetCount : standardCount !== null ? standardCount : "—"}</dd>
          </div>
          <div>
            <dt>{t("已有标准")}</dt>
            <dd>{standardCount !== null ? standardCount : existingTitles.length}</dd>
          </div>
          <div>
            <dt>{t("清单来源")}</dt>
            <dd>{manifestSourceLabel(inspection?.manifestSource)}</dd>
          </div>
          {inspection?.branchName ? (
            <div>
              <dt>{t("目标分支")}</dt>
              <dd>{inspection.branchName}</dd>
            </div>
          ) : null}
        </dl>
        {existingTitles.length > 0 && (
          <div className="ob-repobrowser__titles">
            <div className="ob-repobrowser__sectionlabel">{t("已有标准")}</div>
            <ul className="ob-repobrowser__titlelist">
              {existingTitles.map((title, index) => (
                <li key={`${index}-${String(title)}`}><Icon name="check" size={10} />{title}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="ob-repobrowser__notice is-plan" role="note">
          <Icon name="sparkle" size={13} />
          <span>{t("Subagent 还没有启动。只有你再次确认后，它才会在新分支上生成团队规范并创建 Pull Request；完成后自动打开标准工作区。")}</span>
        </div>
        {startAllowed ? (
          <div className="ob-repobrowser__actions">
            <button
              type="button"
              className="ob-btn ob-btn--sm ob-btn--ghost"
              data-ob-repo-retry
              onClick={retryInspect}
              disabled={inspectLoading}
            >
              <Icon name="refresh" size={13} />{t("重新检查")}
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--mint"
              data-ob-repo-ask
              onClick={event => openAsk(event.currentTarget)}
              disabled={starting}
            >
              <Icon name="sparkle" size={14} />{t("用 Subagent 生成规范…")}
            </button>
          </div>
        ) : (
          <div className="ob-repobrowser__notice is-warn" role="note">
            <Icon name="alert" size={13} />
              <span>{t("当前仓库不满足生成条件（可能没有写入权限或计划被阻止）。请确认权限后重新检查。")}</span>
            <button
              type="button"
              className="ob-btn ob-btn--sm"
              data-ob-repo-retry
              onClick={retryInspect}
              disabled={inspectLoading}
            >
              <Icon name="refresh" size={13} />{t("重新检查")}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderInspection = () => {
    if (!inspection) return renderInspecting();
    if (inspection.state === "compatible") return renderCompatible();
    if (inspection.state === "needs-generation") return renderNeedsGeneration();
    if (inspection.state === "invalid") return renderInvalid();
    return renderUnknownInspection();
  };

  const renderStartError = () => (
    <div className="ob-repobrowser__failure" role="alert" ref={outcomeRef} tabIndex={-1} data-ob-repo-error>
      <div className="ob-repobrowser__failurehead">
        <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={21} /></span>
        <div className="ob-repobrowser__failurecopy">
          <div className="ob-repobrowser__failurekicker">{t("无法启动 Subagent")}</div>
          <h4>{t("仓库接入没有开始")}</h4>
          <p>{startError}</p>
        </div>
      </div>
      <div className="ob-repobrowser__failurefoot">
        <span className="ob-repobrowser__failurenote"><Icon name="info" size={11} />{t("请确认当前 DSH 会话已有可用的 Agent，或稍后重试。")}</span>
        <div className="ob-repobrowser__failureactions">
          <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={() => onCloseRef.current?.()}>{t("关闭")}</button>
          <button
            type="button"
            className="ob-btn ob-btn--sm"
            data-ob-repo-retry
            onClick={retryInspect}
            disabled={inspectLoading}
          >
            <Icon name="refresh" size={13} />{t("重新检查")}
          </button>
          <button
            type="button"
            className="ob-btn ob-btn--sm ob-btn--mint"
            data-ob-repo-start
            onClick={retryStart}
            disabled={starting || !canStartInspection}
          >
            <Icon name="refresh" size={13} />{t("重试启动")}
          </button>
        </div>
      </div>
    </div>
  );

  const renderCompleted = () => {
    const result = job?.result && typeof job.result === "object" ? job.result : {};
    const hasPullRequest = Boolean(result.pullRequest);
    return (
      <div className="ob-repobrowser__success" ref={outcomeRef} tabIndex={-1} data-ob-repo-success role="status" aria-live="polite">
        <div className="ob-repobrowser__successhead">
          <span className="ob-repobrowser__successglyph" aria-hidden="true"><Icon name="check" size={22} /></span>
          <div className="ob-repobrowser__successcopy">
            <span className="ob-repobrowser__statebadge is-ok"><Icon name="shield" size={11} />{t("已完成")}</span>
            <h4>{hasPullRequest ? t("规范已生成，正在进入工作区…") : t("标准工作区已就绪，正在进入…")}</h4>
            <p>{localizeHostText(job?.message) || t("正在切换并刷新工作区…")}</p>
          </div>
        </div>
        {Array.isArray(job?.steps) && job.steps.length > 0 && (
          <div className="ob-repobrowser__stepswrap">
            <div className="ob-repobrowser__sectionlabel">{t("执行步骤")}</div>
            <RepoStepList steps={job.steps} />
          </div>
        )}
      </div>
    );
  };

  const renderCancelled = () => {
    const error = job?.error && typeof job.error === "object" ? job.error : null;
    return (
      <div className="ob-repobrowser__cancelled" ref={outcomeRef} tabIndex={-1} data-ob-repo-cancelled role="status">
        <div className="ob-repobrowser__jobhead">
          <span className="ob-repobrowser__cancelglyph" aria-hidden="true"><Icon name="close" size={19} /></span>
          <div className="ob-repobrowser__jobcopy">
            <div className="ob-repobrowser__jobkicker">{t("生成已取消")}</div>
            <h4>{localizeHostText(error?.title) || t("已取消生成")}</h4>
            <p>{localizeHostText(error?.message) || t("任务已取消，未打开工作区，也未切换当前仓库。")}</p>
          </div>
        </div>
        {jobDetails.length > 0 && (
          <ul className="ob-repobrowser__reasons" aria-label={t("失败详情")}>
            {jobDetails.map((detail, index) => (
              <li key={`${index}-${detail}`}><Icon name="info" size={12} /><span>{localizeHostText(detail)}</span></li>
            ))}
          </ul>
        )}
        {Array.isArray(job?.steps) && job.steps.length > 0 && (
          <div className="ob-repobrowser__stepswrap">
            <div className="ob-repobrowser__sectionlabel">{t("执行步骤")}</div>
            <RepoStepList steps={job.steps} />
          </div>
        )}
        <div className="ob-repobrowser__failurefoot">
          <span className="ob-repobrowser__failurenote"><Icon name="info" size={11} />{t("可以重新检查后再决定是否生成。")}</span>
          <div className="ob-repobrowser__failureactions">
            <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={() => onCloseRef.current?.()}>{t("关闭")}</button>
            <button
              type="button"
              className="ob-btn ob-btn--sm ob-btn--mint"
              data-ob-repo-retry
              onClick={retryInspect}
              disabled={inspectLoading}
            >
              <Icon name="refresh" size={13} />{t("重新检查")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFailed = () => {
    const noncompliant = jobFailureNoncompliant;
    const retryAllowed = !noncompliant && canStartInspection;
    const retryLabel = inspection?.state === "compatible" ? t("重试打开") : t("重试生成");
    return (
      <div className={cx("ob-repobrowser__failure", "is-job", noncompliant && "is-invalid")} role="alert" ref={outcomeRef} tabIndex={-1} data-ob-repo-error>
        <div className="ob-repobrowser__failurehead">
          <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={23} /></span>
          <div className="ob-repobrowser__failurecopy">
            <div className="ob-repobrowser__failurekicker"><Icon name="shield" size={11} />{noncompliant ? t("规范检查未通过") : t("仓库接入失败")}</div>
            <h4>{localizeHostText(jobError?.title) || t("仓库接入失败")}</h4>
            <p>{localizeHostText(jobError?.message || job?.message) || t("请稍后重试。")}</p>
          </div>
        </div>
        {jobDetails.length > 0 && (
          <ul className="ob-repobrowser__reasons" aria-label={t("失败详情")}>
            {jobDetails.map((detail, index) => (
              <li key={`${index}-${detail}`}><Icon name="alert" size={12} /><span>{localizeHostText(detail)}</span></li>
            ))}
          </ul>
        )}
        {Array.isArray(job?.steps) && job.steps.length > 0 && (
          <div className="ob-repobrowser__stepswrap">
            <div className="ob-repobrowser__sectionlabel">{t("执行步骤")}</div>
            <RepoStepList steps={job.steps} />
          </div>
        )}
        <div className="ob-repobrowser__failurefoot">
          <span className="ob-repobrowser__failurenote">
            <Icon name="lock" size={11} />
            {noncompliant ? t("这个仓库不会被打开，也不会被修改。") : t("工作区未打开；可以重新检查后再决定是否重试。")}
          </span>
          <div className="ob-repobrowser__failureactions">
            <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={() => onCloseRef.current?.()}>{t("关闭")}</button>
            <button
              type="button"
              className="ob-btn ob-btn--sm"
              data-ob-repo-retry
              onClick={retryInspect}
              disabled={inspectLoading}
            >
              <Icon name="refresh" size={13} />{t("重新检查")}
            </button>
            {retryAllowed && (
              <button
                type="button"
                className="ob-btn ob-btn--sm ob-btn--mint"
                data-ob-repo-start
                onClick={retryStart}
                disabled={starting}
              >
                <Icon name="refresh" size={13} />{retryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderRunning = () => {
    const error = job?.error && typeof job.error === "object" ? job.error : null;
    const started = Boolean(job && job.id);
    return (
      <div className="ob-repobrowser__job" ref={runningRef} tabIndex={-1} role="status" aria-live="polite">
        <div className="ob-repobrowser__jobhead">
          <span className="ob-repobrowser__jobglyph" aria-hidden="true"><Icon name="refresh" size={19} className="ob-spin" /></span>
          <div className="ob-repobrowser__jobcopy">
            <div className="ob-repobrowser__jobkicker">{started ? t("Subagent 正在工作") : t("正在启动 Subagent")}</div>
            <h4>{localizeHostText(job?.message) || (started ? t("正在处理仓库，请稍候…") : t("正在准备生成任务，请稍候…"))}</h4>
            <p>
              {started
                ? t("正在处理 {{v0}}；完成后会自动打开工作区并关闭此窗口。", { v0: jobRepositoryName })
                : t("正在为 {{v0}} 启动 Subagent…", { v0: currentName })}
            </p>
            {job?.detail ? <p className="ob-repobrowser__jobdetail">{localizeHostText(job.detail)}</p> : null}
          </div>
        </div>
        <div className="ob-repobrowser__jobbar" aria-hidden="true"><span /></div>
        {Array.isArray(job?.steps) && job.steps.length > 0 && <RepoStepList steps={job.steps} />}
        {pollError && (
          <div className="ob-repobrowser__inlinewarn" role="status">
            <Icon name="alert" size={13} />
            <span>{pollError}</span>
          </div>
        )}
        {cancelError && (
          <div className="ob-repobrowser__inlineerror" role="alert" data-ob-repo-cancel-error>
            <Icon name="alert" size={13} />
            <span>{cancelError}</span>
            <button type="button" className="ob-repobrowser__textbtn" onClick={() => onCloseRef.current?.()}>{t("仍然关闭")}</button>
          </div>
        )}
        {error && !cancelError && error.title ? (
          <div className="ob-repobrowser__inlinewarn" role="status">
            <Icon name="alert" size={13} />
            <span>{localizeHostText(error.title)}</span>
          </div>
        ) : null}
        <div className="ob-repobrowser__jobfoot">
          <span className="ob-repobrowser__jobnote">
            <Icon name="info" size={12} />
            {started
              ? t("生成期间请保持此窗口打开；关闭或按 Esc 会先取消任务，再关闭窗口。")
              : t("正在启动任务，完成启动前无法关闭此窗口。")}
          </span>
          {started ? (
            <button
              type="button"
              className="ob-btn ob-btn--sm ob-repobrowser__cancel"
              data-ob-repo-cancel
              onClick={() => cancelJob(false)}
              disabled={cancelling}
            >
              <Icon name={cancelling ? "refresh" : "close"} size={13} className={cancelling ? "ob-spin" : ""} />
              {cancelling ? t("正在取消…") : t("取消生成")}
            </button>
          ) : null}
        </div>
      </div>
    );
  };

  let detailPane;
  if (jobCompleted) detailPane = renderCompleted();
  else if (jobCancelled) detailPane = renderCancelled();
  else if (jobFailed) detailPane = renderFailed();
  else if (job || starting) detailPane = renderRunning();
  else if (startError) detailPane = renderStartError();
  else if (inspectLoading) detailPane = renderInspecting();
  else if (inspectError) detailPane = renderInspectError();
  else if (inspect) detailPane = renderInspection();
  else if (selected) detailPane = renderInspecting();
  else detailPane = renderPlaceholder();

  // -------------------------------------------------------------------------
  // List
  // -------------------------------------------------------------------------
  let listContent;
  if (catalogLoading && !catalog) {
    listContent = (
      <div className="ob-repobrowser__skeletons" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="ob-repobrowser__skeleton">
            <span className="ob-skeleton ob-repobrowser__skeleton-name" />
            <span className="ob-skeleton ob-repobrowser__skeleton-desc" />
            <span className="ob-skeleton ob-repobrowser__skeleton-meta" />
          </div>
        ))}
        <span className="ob-repobrowser__skeletonlabel" role="status">{t("正在读取 GitHub 仓库…")}</span>
      </div>
    );
  } else if (catalogError && !catalog) {
    listContent = (
      <div className="ob-repobrowser__liststate">
        <div className="ob-repobrowser__failure is-catalog" role="alert" data-ob-repo-error>
          <div className="ob-repobrowser__failurehead">
            <span className="ob-repobrowser__failureglyph" aria-hidden="true"><Icon name="alert" size={20} /></span>
            <div className="ob-repobrowser__failurecopy">
              <div className="ob-repobrowser__failurekicker">{t("仓库列表不可用")}</div>
              <h4>{t("无法读取 GitHub 仓库")}</h4>
              <p>{catalogError}</p>
            </div>
          </div>
          <p className="ob-repobrowser__failurehint">{t("请确认 GitHub 登录状态或网络连接后重试。")}</p>
          <div className="ob-repobrowser__failureactions">
            <button
              type="button"
              className="ob-btn ob-btn--sm ob-btn--mint"
              data-ob-repo-retry
              onClick={retryCatalog}
              disabled={catalogLoading}
            >
              <Icon name="refresh" size={13} className={catalogLoading ? "ob-spin" : ""} />
              {catalogLoading ? t("正在重试…") : t("重试")}
            </button>
          </div>
        </div>
      </div>
    );
  } else if (filtered.length === 0) {
    const noReposAtAll = repositories.length === 0;
    listContent = (
      <div className="ob-repobrowser__empty">
        <span className="ob-repobrowser__emptyglyph" aria-hidden="true"><Icon name={noReposAtAll ? "repo" : "search"} size={20} /></span>
        <strong>{noReposAtAll ? t("还没有可浏览的仓库") : t("没有匹配的仓库")}</strong>
        <p>
          {noReposAtAll
            ? t("当前 GitHub 账号下没有可访问的仓库。")
            : t("换个关键词试试：支持搜索 owner/repo、描述、语言与主题。")}
        </p>
        {!noReposAtAll && (
          <button type="button" className="ob-btn ob-btn--sm ob-btn--ghost" onClick={clearSearch}>
            <Icon name="close" size={12} />{t("清除搜索")}
          </button>
        )}
      </div>
    );
  } else {
    listContent = (
      <div className="ob-repobrowser__list" role="listbox" aria-label={t("GitHub 仓库")} aria-busy={catalogLoading ? "true" : undefined}>
        {filtered.map((item, index) => {
          const name = repoFullName(item);
          const isSelected = selected === name;
          const enrolled = enrolledDescriptor(item?.enrolled);
          const visibility = visibilityKey(item);
          const updated = formatRepoDate(item?.updatedAt);
          return (
            <button
              key={name || `${index}`}
              ref={node => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={cx("ob-repobrowser__item", isSelected && "is-selected")}
              onClick={() => selectRepository(item)}
              onKeyDown={event => handleItemKeyDown(event, index)}
              disabled={busy}
              title={item?.description ? `${name} — ${item.description}` : name}
              data-ob-repo-item={name}
            >
              <span className="ob-repobrowser__itemtop">
                <span className="ob-repobrowser__itemname">{name}</span>
                {enrolled && (
                  <span className={cx("ob-repobrowser__enrollpill", enrolled.cls)}>
                    <Icon name={enrolled.icon} size={9} />
                    {enrolled.text}
                  </span>
                )}
              </span>
              {item?.description ? <span className="ob-repobrowser__itemdesc">{item.description}</span> : null}
              <span className="ob-repobrowser__itemmeta">
                <span className={cx("ob-repobrowser__badge", `is-${visibility}`)}>
                  <Icon name={visibility === "private" ? "lock" : visibility === "internal" ? "eye" : "globe"} size={9} />
                  {visibilityLabel(visibility)}
                </span>
                {item?.archived && <span className="ob-repobrowser__badge is-archived">{t("已归档")}</span>}
                {item?.fork && <span className="ob-repobrowser__badge is-fork">{t("Fork")}</span>}
                {item?.disabled && <span className="ob-repobrowser__badge is-disabled">{t("已禁用")}</span>}
                {item?.language && (
                  <span className="ob-repobrowser__metaitem">
                    <i className="ob-repobrowser__langdot" aria-hidden="true" />
                    {item.language}
                  </span>
                )}
                {updated && <span className="ob-repobrowser__metaitem">{t("更新于 {{v0}}", { v0: updated })}</span>}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const refreshBanner = catalogError && catalog ? (
    <div
      className="ob-repobrowser__banner"
      role="alert"
      {...(detailHasError ? { "data-ob-repo-banner": "" } : { "data-ob-repo-error": "" })}
    >
      <Icon name="alert" size={13} />
      <span>{t("刷新仓库列表失败：{{v0}}", { v0: catalogError })}</span>
      <small>{t("点击右上角刷新重试。")}</small>
    </div>
  ) : null;

  const renderAskDialog = () => {
    if (!inspection || inspection.state !== "needs-generation") return null;
    const repoName = currentName || t("这个仓库");
    const askCount = targetCount !== null && Number.isFinite(targetCount) ? targetCount : standardCount;
    const promotion = inspection?.enrolled?.kind === "documents";
    const askBranch = typeof inspection?.branchName === "string" ? inspection.branchName : "";
    return (
      <div
        className="ob-repobrowser__ask"
        data-ob-repo-ask-layer
        role="presentation"
        onClick={event => {
          if (event.target === event.currentTarget) closeAsk();
        }}
      >
        <div
          ref={askDialogRef}
          className="ob-repobrowser__askdialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="ob-repobrowser-ask-title"
          aria-describedby="ob-repobrowser-ask-desc ob-repobrowser-askbounds ob-repobrowser-askwarn"
          tabIndex={-1}
          data-ob-repo-askdialog
        >
          <div className="ob-repobrowser__askscroll">
            <div className="ob-amodal__head">
            <span className="ob-amodal__glyph ob-repobrowser__askglyph" aria-hidden="true"><Icon name="sparkle" size={19} /></span>
            <div className="ob-amodal__title">
              <div className="ob-repobrowser__kicker">
                <span>SUBAGENT</span>
                <i aria-hidden="true" />
                <span>CONFIRM BEFORE START</span>
              </div>
              <h3 id="ob-repobrowser-ask-title">{t("要用 Subagent 生成团队规范吗？")}</h3>
            </div>
            <button
              type="button"
              className="ob-iconbtn ob-repobrowser__iconbtn ob-repobrowser__askclose"
              data-ob-repo-ask-close
              onClick={closeAsk}
              aria-label={t("暂不生成，返回仓库详情")}
              title={t("暂不生成，返回仓库详情")}
            >
              <Icon name="close" size={15} />
            </button>
          </div>
          <p id="ob-repobrowser-ask-desc" className="ob-amodal__desc">
            {t("检查已完成：这个仓库还没有团队规范。现在还没有开始生成；只有你明确确认后，才会启动一次真实的 Subagent 运行。")}
          </p>
          <dl className="ob-repobrowser__facts ob-repobrowser__askfacts">
            <div>
              <dt>{t("仓库")}</dt>
              <dd>{repoName}</dd>
            </div>
            {askCount !== null && Number.isFinite(Number(askCount)) ? (
              <div>
                <dt>{t("计划生成")}</dt>
                <dd>{t("{{v0}} 条规范", { v0: Number(askCount) })}</dd>
              </div>
            ) : null}
            {askBranch ? (
              <div className="is-wide">
                <dt>{t("目标分支")}</dt>
                <dd><code className="ob-repobrowser__askbranch">{askBranch}</code></dd>
              </div>
            ) : null}
          </dl>
          {promotion ? (
            <div className="ob-repobrowser__askpromo" role="note">
              <Icon name="file" size={13} />
              <span>{t("这个仓库目前是只读文档仓库；生成并通过校验后会升级为规范工作区，取消或失败不会升级。")}</span>
            </div>
          ) : null}
          <ol id="ob-repobrowser-askbounds" className="ob-repobrowser__askbounds">
            <li>
              <span className="ob-repobrowser__asknum" aria-hidden="true">1</span>
              <div>
                <strong>{t("读取范围")}</strong>
                <p>{t("只读取仓库元数据、文件路径与有限的相关文档（如 README、包清单、贡献指南），不克隆或执行仓库代码。")}</p>
              </div>
            </li>
            <li>
              <span className="ob-repobrowser__asknum" aria-hidden="true">2</span>
              <div>
                <strong>{t("写入范围")}</strong>
                <p>{t("校验通过后，在新分支提交 .onboard-sync.json 与规范文档，并创建 Pull Request；不会直接写默认分支。")}</p>
              </div>
            </li>
            <li>
              <span className="ob-repobrowser__asknum is-quiet" aria-hidden="true">3</span>
              <div>
                <strong>{t("取消之后")}</strong>
                <p>{t("不会启动 Subagent，不会打开或修改仓库；检查结果仍保留在这里。")}</p>
              </div>
            </li>
          </ol>
          <div id="ob-repobrowser-askwarn" className="ob-repobrowser__askwarn" role="note">
            <Icon name="alert" size={13} />
            <span>{t("确认会产生一次真实的模型用量，并在 GitHub 上创建分支和 Pull Request。")}</span>
          </div>
        </div>
        <div className="ob-amodal__actions ob-repobrowser__askactions">
          <span className="ob-repobrowser__askhint">{t("默认不会开始。按 Esc 也可以取消。")}</span>
          <button
            type="button"
            ref={askCancelRef}
            className="ob-btn ob-btn--ghost"
            data-ob-repo-ask-cancel
            onClick={closeAsk}
          >
            {t("暂不生成")}
          </button>
          <button
            type="button"
            className="ob-btn ob-btn--mint"
            data-ob-repo-start
            data-ob-repo-confirm-start
            onClick={confirmGenerate}
            disabled={starting}
          >
            <Icon name="sparkle" size={14} />{t("确认生成规范")}
          </button>
        </div>
      </div>
    </div>
    );
  };

  const dialog = (
    <div className="ob-amodal ob-repobrowser" data-ob-layer="repo-browser">
      <div className="ob-amodal__scrim" aria-hidden="true" onClick={requestClose} />
      <div
        ref={dialogRef}
        className="ob-repobrowser__dialog"
        role="dialog"
        aria-modal={askOpen ? undefined : "true"}
        aria-hidden={askOpen ? "true" : undefined}
        inert={askOpen ? true : undefined}
        aria-labelledby="ob-repobrowser-title"
        aria-describedby="ob-repobrowser-desc"
        tabIndex={-1}
        data-ob-repo-browser
        data-ob-repo-busy={busy ? "true" : "false"}
      >
        <header className="ob-repobrowser__head">
          <span className="ob-repobrowser__glyph" aria-hidden="true"><Icon name="github" size={20} /></span>
          <div className="ob-repobrowser__heading">
            <div className="ob-repobrowser__kicker">
              <span>GITHUB REPOSITORY BROWSER</span>
              <i aria-hidden="true" />
              <span>Onboard Sync</span>
            </div>
            <h3 id="ob-repobrowser-title">{t("从 GitHub 选择仓库")}</h3>
            <p id="ob-repobrowser-desc">
              {t("浏览你可见的全部 GitHub 仓库并检查格式；符合规范可直接打开；缺少规范时会先询问，只有你确认后才启动 Subagent 生成；不符合规范会说明原因且不会打开。")}
            </p>
          </div>
          <div className="ob-repobrowser__headactions">
            <button
              type="button"
              className="ob-iconbtn ob-repobrowser__iconbtn"
              data-ob-repo-refresh
              onClick={handleRefresh}
              disabled={catalogLoading || busy}
              aria-label={refreshLabel}
              title={busy ? t("生成进行中，暂不能刷新") : refreshLabel}
            >
              <Icon name="refresh" size={16} className={catalogLoading ? "ob-spin" : ""} />
            </button>
            <button
              type="button"
              className="ob-iconbtn ob-repobrowser__iconbtn ob-repobrowser__closebtn"
              data-ob-repo-close
              onClick={requestClose}
              disabled={starting}
              aria-label={closeLabel}
              title={closeLabel}
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </header>

        <div className="ob-repobrowser__body">
          <section className="ob-repobrowser__listpane" aria-label={t("GitHub 仓库列表")}>
            <div className="ob-repobrowser__searchrow">
              <div className="ob-repobrowser__searchbox">
                <Icon name="search" size={14} className="ob-repobrowser__searchicon" />
                <input
                  ref={searchRef}
                  type="text"
                  role="searchbox"
                  className="ob-repobrowser__search"
                  data-ob-repo-search
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={t("搜索仓库名称、描述、语言或主题…")}
                  title={t("搜索仓库名称、描述、语言或主题…")}
                  aria-label={t("搜索 GitHub 仓库")}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
                {query ? (
                  <button
                    type="button"
                    className="ob-repobrowser__searchclear"
                    onClick={clearSearch}
                    aria-label={t("清除搜索")}
                    title={t("清除搜索")}
                  >
                    <Icon name="close" size={11} />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="ob-repobrowser__summary">
              <span className="ob-repobrowser__summaryitem">
                <Icon name="github" size={11} />
                {catalog?.login ? `@${catalog.login}` : "GitHub"}
              </span>
              {catalog ? (
                <span className="ob-repobrowser__summaryitem">{t("共 {{v0}} 个仓库", { v0: total })}</span>
              ) : null}
              {catalog && query.trim() ? (
                <span className="ob-repobrowser__summaryitem is-filter">{t("匹配 {{v0}} 个", { v0: filtered.length })}</span>
              ) : null}
              {catalog && enrolledCount > 0 ? (
                <span className="ob-repobrowser__summaryitem is-enrolled">
                  <Icon name="check" size={10} />
                  {t("已接入 {{v0}} 个", { v0: enrolledCount })}
                </span>
              ) : null}
              {catalog && catalogLoading ? (
                <span className="ob-repobrowser__summaryitem is-loading">
                  <Icon name="refresh" size={10} className="ob-spin" />
                  {t("正在刷新…")}
                </span>
              ) : null}
            </div>

            {refreshBanner}
            {listContent}
          </section>

          <section
            ref={detailRef}
            className="ob-repobrowser__detail"
            data-ob-repo-detail
            data-ob-repo-state={detailState || undefined}
            data-ob-repo-job-state={jobState || undefined}
            aria-label={t("仓库检查与接入")}
            aria-busy={inspectLoading || busy || undefined}
          >
            {selected ? (
              <div className="ob-repobrowser__repohead">
                <span className="ob-repobrowser__repoicon" aria-hidden="true">
                  <Icon name={summary?.private ? "lock" : summary?.archived ? "history" : "repo"} size={18} />
                </span>
                <div className="ob-repobrowser__repotitle">
                  <div className="ob-repobrowser__repotitlerow">
                    <h4 title={currentName}>{currentName}</h4>
                    {summaryEnrollPill && (
                      <span className={cx("ob-repobrowser__enrollpill", summaryEnrollPill.cls)}>
                        <Icon name={summaryEnrollPill.icon} size={9} />
                        {summaryEnrollPill.text}
                      </span>
                    )}
                  </div>
                  {summary?.description ? <p className="ob-repobrowser__repodesc">{summary.description}</p> : null}
                  <div className="ob-repobrowser__repometa">
                    {summary ? (
                      <span className={cx("ob-repobrowser__badge", `is-${summaryVisibility}`)}>
                        <Icon name={summaryVisibility === "private" ? "lock" : summaryVisibility === "internal" ? "eye" : "globe"} size={9} />
                        {visibilityLabel(summaryVisibility)}
                      </span>
                    ) : null}
                    {summary?.archived && <span className="ob-repobrowser__badge is-archived">{t("已归档")}</span>}
                    {summary?.fork && <span className="ob-repobrowser__badge is-fork">{t("Fork")}</span>}
                    {summary?.disabled && <span className="ob-repobrowser__badge is-disabled">{t("已禁用")}</span>}
                    {summary?.defaultBranch && (
                      <span className="ob-repobrowser__repometaitem">
                        <Icon name="gitPull" size={10} />
                        {summary.defaultBranch}
                      </span>
                    )}
                    {summary?.language && (
                      <span className="ob-repobrowser__repometaitem">
                        <i className="ob-repobrowser__langdot" aria-hidden="true" />
                        {summary.language}
                      </span>
                    )}
                    {updatedText && (
                      <span className="ob-repobrowser__repometaitem">
                        <Icon name="clock" size={10} />
                        {t("更新于 {{v0}}", { v0: updatedText })}
                      </span>
                    )}
                    {githubUrl ? (
                      <a
                        className="ob-repobrowser__ghlink"
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t("在 GitHub 查看仓库")}
                      >
                        <Icon name="external" size={10} />
                        {t("在 GitHub 查看")}
                      </a>
                    ) : null}
                  </div>
                  {topics.length > 0 && (
                    <div className="ob-repobrowser__topics">
                      {topics.slice(0, 8).map(topic => (
                        <span key={String(topic)} className="ob-repobrowser__topic">{String(topic)}</span>
                      ))}
                      {topics.length > 8 && <span className="ob-repobrowser__topic">+{topics.length - 8}</span>}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
            {detailPane}
          </section>
        </div>
      </div>
      {askOpen ? renderAskDialog() : null}
    </div>
  );

  // App applies `.ob-root` on its mount node, but every ancestor there is a
  // transformed/overflow-clipped editor surface. A fixed modal inside it can
  // be captured by an ancestor's containing block, so render the browser at
  // the document root. Re-apply the root class (and its theme/lang tokens) so
  // existing `.ob-root .ob-repobrowser` CSS keeps working.
  if (typeof document === "undefined" || !document.body) return dialog;
  const activeLanguage = language === "en" ? "en" : "zh";
  return createPortal(
    <div
      className={cx("ob-root", "ob-portal-root", `ob-theme-${theme === "light" ? "light" : "dark"}`)}
      data-theme={theme === "light" ? "light" : "dark"}
      data-lang={activeLanguage}
      lang={activeLanguage === "en" ? "en" : "zh-CN"}
    >
      {dialog}
    </div>,
    document.body
  );
}

export default RepoBrowser;
