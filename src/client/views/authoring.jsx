import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../icons.jsx";
import { useModalFocus } from "../modal.js";
import {
  ActivationBadge,
  LANES,
  Markdown,
  PRIORITIES,
  PriorityBadge,
  Tag,
  cx,
  formatChars,
  formatRelative,
  shortSha
} from "../ui.jsx";

const MAX_DRAFTS = 20;

const FIELD_LABELS = {
  id: "规范 ID",
  title: "标题",
  summary: "摘要",
  category: "分类",
  priority: "优先级",
  activation: "激活方式",
  owner: "维护者",
  version: "版本",
  tags: "标签",
  workspaces: "工作目录匹配",
  checks: "验收清单",
  rule: "常驻规则",
  budget: "常驻预算",
  body: "正文",
  sourcePath: "源规范",
  general: "整体"
};

const ACTION_COPY = {
  create: "将新增文件",
  update: "将更新现有文件",
  rename: "将重命名并更新"
};

const FILTERS = [
  { key: "all", label: "全部" },
  { key: "local", label: "待提交" },
  { key: "open", label: "审核中" },
  { key: "merged", label: "已合并" },
  { key: "closed", label: "已关闭" }
];

const ACTIVATION_COPY = {
  always: "每次会话自动注入，计入常驻预算",
  matching: "工作目录命中 glob 时追加注入",
  manual: "不自动注入，由 Agent 按需检索"
};

const TEMPLATES = [
  {
    key: "blank",
    name: "空白起点",
    english: "FREE FORM",
    badge: "自由书写",
    icon: "pen",
    tone: "mint",
    desc: "只给一副干净骨架：id、一句规则、正文，完全按你的方式写。",
    draft: {
      id: "",
      title: "未命名规范",
      summary: "",
      category: "",
      priority: "recommended",
      activation: "manual",
      owner: "",
      tags: [],
      workspaces: [],
      checks: [],
      rule: "",
      prompt: "",
      version: "1.0.0",
      body: "# 未命名规范\n\n## 背景\n\n写下这条规范要解决的问题。\n\n## 做法\n\n1. \n2. \n\n## 反例\n\n- \n"
    }
  },
  {
    key: "sop",
    name: "流程 SOP",
    english: "STEP BY STEP",
    badge: "分步执行",
    icon: "list",
    tone: "cyan",
    desc: "把一项重复工作的准备、执行、验证与回滚写成可执行流程。",
    draft: {
      id: "",
      title: "发布流程 SOP",
      summary: "把一次可回滚的发布拆成准备、执行与验证三个步骤，每一步都留下可检查的产物。",
      category: "process",
      priority: "recommended",
      activation: "matching",
      owner: "",
      tags: ["发布", "SOP"],
      workspaces: ["packages/**"],
      checks: ["发布前确认版本号与变更记录已更新", "每一步产物可回滚，失败时能回到上一个稳定版本", "发布后完成冒烟验证并记录结果"],
      rule: "改动前先确认版本、依赖与回滚路径；按步骤执行并记录每一步的产物。",
      prompt: "Confirm version, dependencies, and rollback before release; record evidence.",
      version: "1.0.0",
      body: "# 发布流程 SOP\n\n## 适用场景\n\n当需要把一批改动交付到共享环境时，按本流程执行。\n\n## 步骤\n\n1. **准备**：确认版本号、变更记录与回滚方案。\n2. **执行**：按小批次推进，每一步记录产物与结果。\n3. **验证**：执行冒烟检查；失败立即回滚。\n\n## 反例\n\n- 跳过验证直接全量发布。\n- 没有记录回滚路径就覆盖旧版本。\n"
    }
  },
  {
    key: "pitfalls",
    name: "避坑清单",
    english: "PITFALL CHECKLIST",
    badge: "常驻提醒",
    icon: "alert",
    tone: "amber",
    desc: "把踩过的坑浓缩成一句常驻规则，再加一份可勾选的检查清单。",
    draft: {
      id: "",
      title: "常见踩坑清单",
      summary: "记录这个项目里最常复发的三类坑，以及每次动手前应先确认的检查项。",
      category: "quality",
      priority: "core",
      activation: "always",
      owner: "",
      tags: ["避坑", "检查清单"],
      workspaces: [],
      checks: ["动手前先复现问题并确认影响范围", "异常没有被静默吞掉，失败路径有日志或明确报错", "修复后补一条回归验证并记录结果"],
      rule: "遇到构建、依赖或发布异常，先查本清单再重试，不要静默绕过。",
      prompt: "On build, dependency, or release errors, check known pitfalls before retrying.",
      version: "1.0.0",
      body: "# 常见踩坑清单\n\n## 这个项目最容易踩的坑\n\n1. **只看现象就动手**：先复现并确认影响范围。\n2. **把异常吞掉**：失败路径必须有日志或明确报错。\n3. **修完不复盘**：补一条回归验证，避免同样的坑再踩一次。\n\n## 每次动手前\n\n- 查一遍最近变更与已知问题。\n- 修改后运行最小相关验证。\n"
    }
  },
  {
    key: "onboarding",
    name: "快速上手",
    english: "GET STARTED",
    badge: "新人落地",
    icon: "sparkle",
    tone: "violet",
    desc: "给第一次接触项目的同伴：最小背景、第一条命令和求助方式。",
    draft: {
      id: "",
      title: "项目快速上手",
      summary: "新同伴第一次接触项目时，先看什么、先跑什么、卡住时找谁。",
      category: "onboarding",
      priority: "recommended",
      activation: "matching",
      owner: "",
      tags: ["上手", "Onboarding"],
      workspaces: ["**"],
      checks: ["能说出项目解决的核心问题与主要目录职责", "能在本地跑起最小验证并看懂输出", "知道卡住时在哪里记录问题、找谁确认"],
      rule: "接到新任务先读 README 与最近一次变更记录，再动手；不确定就记录问题并提问。",
      prompt: "Before starting, read README and recent changes; ask when unclear.",
      version: "1.0.0",
      body: "# 项目快速上手\n\n## 第一次打开项目\n\n1. 读 README 的「这是什么」与「如何运行」。\n2. 找到你接下来要改的目录，先读附近的一篇现有规范。\n3. 跑一次最小验证，确认环境可用。\n\n## 遇到问题\n\n- 先在团队规范里搜索关键词。\n- 仍然卡住，就把复现步骤与已尝试的方法写进提问。\n\n## 推荐的第一条命令\n\n- 请替换成项目真实的安装与验证命令。\n"
    }
  }
];

function splitTags(value) {
  return String(value || "")
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formFromDraft(draft) {
  const source = draft || {};
  return {
    id: source.id || "",
    title: source.title || "",
    summary: source.summary || "",
    category: source.category || "",
    priority: PRIORITIES[source.priority] ? source.priority : "recommended",
    activation: LANES[source.activation] ? source.activation : "manual",
    owner: source.owner || "",
    tags: Array.isArray(source.tags) ? source.tags.join(", ") : "",
    workspaces: Array.isArray(source.workspaces) ? [...source.workspaces] : [],
    checks: Array.isArray(source.checks) ? [...source.checks] : [],
    rule: source.rule || "",
    prompt: source.prompt || "",
    version: source.version || "1.0.0",
    body: source.body || ""
  };
}

function formKeyOf(form) {
  return JSON.stringify(form);
}

function payloadFromForm(form, sourcePath) {
  return {
    id: form.id,
    title: form.title,
    summary: form.summary,
    category: form.category,
    priority: form.priority,
    activation: form.activation,
    owner: form.owner,
    tags: splitTags(form.tags),
    workspaces: form.workspaces.map((item) => item.trim()).filter(Boolean),
    checks: form.checks.map((item) => item.trim()).filter(Boolean),
    rule: form.rule,
    prompt: form.prompt,
    version: form.version,
    body: form.body,
    ...(sourcePath ? { sourcePath } : {})
  };
}

function statusOf(draft) {
  if (!draft?.proposal) {
    return { key: "local", filter: "local", label: "本地草稿", tone: "cyan", step: 1 };
  }
  const number = Number(draft.proposal.number) || 0;
  const state = draft.proposal.state || "open";
  if (state === "merged") return { key: "merged", filter: "merged", label: `PR #${number} 已合并`, tone: "mint", step: 4 };
  if (state === "closed") return { key: "closed", filter: "closed", label: `PR #${number} 已关闭`, tone: "rose", step: 1 };
  return { key: "open", filter: "open", label: `PR #${number} 审核中`, tone: "amber", step: 3 };
}

function defaultProposalTitle(draft, action) {
  const verb = action === "create" ? "新增" : action === "rename" ? "重命名" : "更新";
  return `docs(onboard): ${verb}「${draft?.title || "未命名规范"}」(${draft?.id || "id"})`;
}

function FieldMessages({ field, errors, warnings }) {
  const errs = (errors || []).filter((entry) => entry.field === field);
  const warns = (warnings || []).filter((entry) => entry.field === field);
  if (!errs.length && !warns.length) return null;
  return (
    <div className="ob-fieldmessages">
      {errs.map((entry, index) => (
        <p key={`error-${index}`} className="ob-fieldmessage is-error"><Icon name="alert" size={13} /><span>{entry.message}</span></p>
      ))}
      {warns.map((entry, index) => (
        <p key={`warn-${index}`} className="ob-fieldmessage is-warn"><Icon name="info" size={13} /><span>{entry.message}</span></p>
      ))}
    </div>
  );
}

function ListEditor({ label, items, onChange, placeholder, addLabel, emptyHint, maxItems = 24, maxLength = 180 }) {
  const list = Array.isArray(items) ? items : [];
  const update = (index, value) => onChange(list.map((item, position) => (position === index ? value : item)));
  const remove = (index) => onChange(list.filter((_, position) => position !== index));
  const add = () => {
    if (list.length < maxItems) onChange([...list, ""]);
  };
  return (
    <div className="ob-listeditor">
      {list.length === 0 ? (
        <p className="ob-listeditor__empty">{emptyHint}</p>
      ) : (
        <div className="ob-listeditor__rows">
          {list.map((value, index) => (
            <div className="ob-listeditor__row" key={index}>
              <span className="ob-listeditor__num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <input
                type="text"
                className="ob-input ob-listeditor__input"
                value={value}
                maxLength={maxLength}
                placeholder={placeholder}
                aria-label={`${label}第 ${index + 1} 项`}
                onChange={(event) => update(index, event.target.value)}
              />
              <button
                type="button"
                className="ob-iconbtn ob-listeditor__remove"
                aria-label={`删除${label}第 ${index + 1} 项`}
                title="删除这一项"
                onClick={() => remove(index)}
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="ob-listeditor__foot">
        <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm ob-listeditor__add" onClick={add} disabled={list.length >= maxItems}>
          <Icon name="plus" size={14} />{addLabel}
        </button>
        <span className="ob-listeditor__count">{list.length} / {maxItems}</span>
      </div>
    </div>
  );
}

export function AuthoringView({ data, now, call, mutate, pushToast, openStandard, registerLeaveGuard, portalRootRef }) {
  const drafts = useMemo(() => (Array.isArray(data?.drafts) ? data.drafts : []), [data?.drafts]);
  const standards = useMemo(() => (Array.isArray(data?.standards) ? data.standards : []), [data?.standards]);
  const repository = data?.repository || {};

  const [filter, setFilter] = useState("all");
  const [selectedLocalId, setSelectedLocalId] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [startTab, setStartTab] = useState("templates");
  const [reviseQuery, setReviseQuery] = useState("");
  const [form, setForm] = useState(null);
  const [baselineKey, setBaselineKey] = useState("");
  const [mode, setMode] = useState("edit");
  const [busy, setBusy] = useState(null);
  const [check, setCheck] = useState(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitTitle, setSubmitTitle] = useState("");
  const [submitDescription, setSubmitDescription] = useState("");
  const [deleteArm, setDeleteArm] = useState(false);
  const [conflict, setConflict] = useState(null);
  const [remoteChanged, setRemoteChanged] = useState(false);

  const formRef = useRef(null);
  const baselineRef = useRef("");
  const syncedRef = useRef({ localId: null, updatedAt: "" });
  const errorSummaryRef = useRef(null);
  const submitRef = useRef(null);
  const submitTriggerRef = useRef(null);
  const prTitleRef = useRef(null);
  const deleteDialogRef = useRef(null);
  const deleteKeepRef = useRef(null);
  const inspectorRef = useRef(null);
  const proposalRef = useRef(null);

  const counts = useMemo(() => {
    const result = { all: drafts.length, local: 0, open: 0, merged: 0, closed: 0 };
    drafts.forEach((draft) => {
      const key = statusOf(draft).key;
      result[key] = (result[key] || 0) + 1;
    });
    return result;
  }, [drafts]);

  const filteredDrafts = useMemo(
    () => (filter === "all" ? drafts : drafts.filter((draft) => statusOf(draft).filter === filter)),
    [drafts, filter]
  );
  const activeDraft = filteredDrafts.find((draft) => draft.localId === selectedLocalId) || filteredDrafts[0] || null;
  const activeStatus = activeDraft ? statusOf(activeDraft) : null;
  const pr = activeDraft?.proposal || null;
  const formKey = form ? formKeyOf(form) : "";
  const editorDirty = Boolean(form && activeDraft && formKey !== baselineKey);
  const atMax = drafts.length >= MAX_DRAFTS;
  const showComposer = startOpen || drafts.length === 0;
  const showEditor = !showComposer && Boolean(activeDraft);
  const checkFresh = Boolean(check && activeDraft && check.localId === activeDraft.localId && check.key === formKey);
  const staleCheck = Boolean(check && !checkFresh);
  const errors = checkFresh ? (check.errors || []) : [];
  const warnings = checkFresh ? (check.warnings || []) : [];

  const submitDialogOpen = Boolean(submitOpen && activeDraft);
  const deleteDialogOpen = Boolean(deleteArm && activeDraft);
  useModalFocus({
    containerRef: submitRef,
    initialFocusRef: prTitleRef,
    returnFocusRef: submitTriggerRef,
    onClose: closeSubmitDialog,
    active: submitDialogOpen,
    id: "authoring-submit"
  });
  useModalFocus({
    containerRef: deleteDialogRef,
    initialFocusRef: deleteKeepRef,
    onClose: closeDeleteDialog,
    active: deleteDialogOpen,
    id: "authoring-delete"
  });

  useEffect(() => {
    if (typeof registerLeaveGuard !== "function") return undefined;
    registerLeaveGuard(() => !editorDirty);
    return () => registerLeaveGuard(null);
  }, [editorDirty, registerLeaveGuard]);

  useEffect(() => {
    if (!editorDirty) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [editorDirty]);

  formRef.current = form;
  baselineRef.current = baselineKey;

  const reviseStandards = useMemo(() => {
    const raw = reviseQuery.trim().toLowerCase();
    if (!raw) return standards;
    const tokens = raw.split(/\s+/).filter(Boolean);
    return standards.filter((standard) => {
      const haystack = [standard.title, standard.id, standard.category, standard.owner, standard.sourcePath, ...(standard.tags || [])].join(" ").toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [standards, reviseQuery]);

  function adoptDraft(draft, { resetUi = false } = {}) {
    const next = formFromDraft(draft);
    syncedRef.current = { localId: draft.localId, updatedAt: draft.updatedAt || "" };
    setForm(next);
    setBaselineKey(formKeyOf(next));
    setConflict(null);
    setRemoteChanged(false);
    if (resetUi) {
      setMode("edit");
      setCheck(null);
      setSubmitOpen(false);
      setDeleteArm(false);
    }
  }

  useEffect(() => {
    if (!activeDraft) {
      if (syncedRef.current.localId !== null) {
        syncedRef.current = { localId: null, updatedAt: "" };
        setForm(null);
        setBaselineKey("");
        setCheck(null);
        setSubmitOpen(false);
        setDeleteArm(false);
        setMode("edit");
        setConflict(null);
        setRemoteChanged(false);
      }
      return;
    }
    const previous = syncedRef.current;
    if (previous.localId !== activeDraft.localId) {
      adoptDraft(activeDraft, { resetUi: true });
      return;
    }
    if ((activeDraft.updatedAt || "") !== (previous.updatedAt || "")) {
      const currentForm = formRef.current;
      const dirtyNow = Boolean(currentForm && formKeyOf(currentForm) !== baselineRef.current);
      if (!dirtyNow) {
        adoptDraft(activeDraft);
        setRemoteChanged(false);
        setConflict(null);
        setCheck((previousCheck) => {
          const next = formFromDraft(activeDraft);
          return previousCheck && previousCheck.key === formKeyOf(next) ? previousCheck : null;
        });
      } else {
        // Keep the editor on the revision it was opened from. The host's
        // optimistic lock will reject a save built on a stale base instead of
        // silently overwriting what another window just wrote.
        setRemoteChanged(true);
      }
    }
  }, [activeDraft?.localId, activeDraft?.updatedAt]);

  function baseUpdatedAtFor(localId) {
    const synced = syncedRef.current;
    if (synced.localId === localId) return synced.updatedAt || "";
    return activeDraft?.localId === localId ? activeDraft.updatedAt || "" : "";
  }

  function isConflict(error) {
    return error?.code === "draft-conflict";
  }

  function closeSubmitDialog() {
    if (busy === "submit") return;
    setSubmitOpen(false);
  }

  function closeDeleteDialog() {
    if (busy === "delete") return;
    setDeleteArm(false);
  }

  function scrollToElement(ref) {
    window.setTimeout(() => {
      try {
        ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch {
        // Older webviews may not support options; the element is still visible on scroll.
      }
    }, 80);
  }

  function guardDirty(actionLabel) {
    if (!editorDirty) return true;
    pushToast({
      kind: "info",
      title: "先保存或撤销当前修改",
      message: `当前草稿有未保存的修改；${actionLabel}前请先保存，或点「撤销」回到上次保存的版本。`
    });
    return false;
  }

  function updateForm(patch) {
    setForm((previous) => (previous ? { ...previous, ...patch } : previous));
    if (submitOpen) setSubmitOpen(false);
    if (deleteArm) setDeleteArm(false);
  }

  function openComposer(tab) {
    if (busy) return;
    if (!guardDirty("新建或修订草稿")) return;
    if (atMax) {
      pushToast({ kind: "info", title: "草稿箱已满", message: `最多保留 ${MAX_DRAFTS} 篇草稿，请先删除不用的草稿。` });
      return;
    }
    setStartOpen(true);
    setStartTab(tab === "revise" ? "revise" : "templates");
    setReviseQuery("");
    setSubmitOpen(false);
    setDeleteArm(false);
  }

  function closeComposer() {
    if (busy) return;
    setStartOpen(false);
    setReviseQuery("");
  }

  function selectDraft(localId) {
    if (busy) return;
    if (activeDraft?.localId === localId) {
      if (startOpen) setStartOpen(false);
      return;
    }
    if (!guardDirty("切换草稿")) return;
    setStartOpen(false);
    setSubmitOpen(false);
    setDeleteArm(false);
    setSelectedLocalId(localId);
  }

  function setFilterSafe(key) {
    if (busy || key === filter) return;
    if (editorDirty && activeDraft) {
      const nextList = key === "all" ? drafts : drafts.filter((draft) => statusOf(draft).filter === key);
      if (!nextList.some((draft) => draft.localId === activeDraft.localId)) {
        pushToast({
          kind: "info",
          title: "先保存或撤销当前修改",
          message: "切换到这个筛选会离开当前草稿；请先保存或撤销未保存的修改。"
        });
        return;
      }
    }
    setFilter(key);
  }

  async function createDraft(payload, busyKey, successTitle, successMessage) {
    const previousIds = new Set(drafts.map((draft) => draft.localId));
    const snapshot = await mutate(() => call("saveDraft", { request: { draft: payload } }));
    const list = Array.isArray(snapshot?.drafts) ? snapshot.drafts : [];
    const saved = list.find((draft) => !previousIds.has(draft.localId)) || list[0] || null;
    if (!saved) throw new Error("草稿已保存，但未能从宿主状态中定位它。请稍后刷新。");
    setFilter("all");
    setStartOpen(false);
    setSubmitOpen(false);
    setDeleteArm(false);
    setSelectedLocalId(saved.localId);
    adoptDraft(saved, { resetUi: true });
    pushToast({ kind: "success", title: successTitle, message: successMessage });
  }

  async function createFromTemplate(template) {
    if (busy) return;
    if (atMax) {
      pushToast({ kind: "info", title: "草稿箱已满", message: `最多保留 ${MAX_DRAFTS} 篇草稿，请先删除不用的草稿。` });
      return;
    }
    if (!guardDirty("创建草稿")) return;
    const payload = {
      ...template.draft,
      tags: [...template.draft.tags],
      workspaces: [...template.draft.workspaces],
      checks: [...template.draft.checks]
    };
    setBusy(`create:${template.key}`);
    try {
      await createDraft(
        payload,
        `create:${template.key}`,
        "草稿已创建",
        "现在开始编辑。它不会影响线上，直到你提交 PR 并被合并。"
      );
    } catch (error) {
      pushToast({ kind: "error", title: "创建草稿失败", message: error?.message || "请稍后重试" });
    } finally {
      setBusy(null);
    }
  }

  async function reviseStandard(standard) {
    if (busy) return;
    if (!guardDirty("打开修订草稿")) return;
    const existing = drafts.find((draft) => draft.sourcePath && draft.sourcePath === standard.sourcePath);
    if (existing) {
      setFilter("all");
      setStartOpen(false);
      setSubmitOpen(false);
      setDeleteArm(false);
      setSelectedLocalId(existing.localId);
      pushToast({ kind: "info", title: "已打开现有草稿", message: `「${standard.title}」已经有一篇本地草稿，继续编辑即可。` });
      return;
    }
    if (atMax) {
      pushToast({ kind: "info", title: "草稿箱已满", message: `最多保留 ${MAX_DRAFTS} 篇草稿，请先删除不用的草稿。` });
      return;
    }
    const payload = {
      id: standard.id,
      title: standard.title,
      summary: standard.summary || "",
      category: standard.category || "",
      priority: standard.priority || "recommended",
      activation: standard.activation || "manual",
      owner: standard.owner || "",
      tags: [...(standard.tags || [])],
      workspaces: [...(standard.workspaces || standard.match?.workspaces || [])],
      checks: [...(standard.checks || [])],
      rule: standard.rule || "",
      prompt: standard.prompt || "",
      version: standard.version || "1.0.0",
      body: standard.body || "",
      sourcePath: standard.sourcePath
    };
    setBusy(`revise:${standard.id}`);
    try {
      await createDraft(
        payload,
        `revise:${standard.id}`,
        "已复制为修订草稿",
        `已关联源文件 ${standard.sourcePath || standard.id}；改动会以更新 PR 的形式提交。`
      );
    } catch (error) {
      pushToast({ kind: "error", title: "无法创建修订草稿", message: error?.message || "请稍后重试" });
    } finally {
      setBusy(null);
    }
  }

  async function persistForm() {
    const baseUpdatedAt = baseUpdatedAtFor(activeDraft.localId);
    const snapshot = await mutate(() => call("saveDraft", {
      request: {
        localId: activeDraft.localId,
        baseUpdatedAt,
        draft: payloadFromForm(form, activeDraft.sourcePath)
      }
    }));
    const saved = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === activeDraft.localId);
    if (!saved) throw new Error("草稿已提交，但未能从宿主状态中确认保存结果。");
    adoptDraft(saved);
    return saved;
  }

  async function handleSave() {
    if (busy || !activeDraft || !form) return;
    if (!editorDirty) {
      pushToast({ kind: "info", title: "没有需要保存的修改", message: "当前草稿与上次保存的版本一致。" });
      return;
    }
    setBusy("save");
    try {
      const saved = await persistForm();
      const savedKey = formKeyOf(formFromDraft(saved));
      setCheck((previous) => (previous && previous.key === savedKey ? previous : null));
      setSubmitOpen(false);
      setDeleteArm(false);
      pushToast({ kind: "success", title: "草稿已保存", message: "只保存在本机，尚未写入 GitHub。" });
    } catch (error) {
      if (isConflict(error)) {
        setConflict(error.message || "这篇草稿已在另一个窗口被更新，保存已取消。");
        pushToast({ kind: "error", title: "草稿已在其他窗口更新", message: error.message || "保存已取消，以免覆盖对方的修改。" });
      } else {
        pushToast({ kind: "error", title: "保存失败", message: error?.message || "请稍后重试" });
      }
    } finally {
      setBusy(null);
    }
  }

  async function handleValidate() {
    if (busy || !activeDraft || !form) return;
    const key = formKey;
    setBusy("validate");
    try {
      const result = await call("validateDraft", {
        request: { localId: activeDraft.localId, draft: payloadFromForm(form, activeDraft.sourcePath) }
      });
      setCheck({ ...result, localId: activeDraft.localId, key });
      if (!result.ok) {
        setMode("edit");
        setSubmitOpen(false);
        scrollToElement(errorSummaryRef);
      }
    } catch (error) {
      setCheck({
        ok: false,
        errors: [{ field: "general", message: error?.message || "校验请求失败" }],
        warnings: [],
        targetPath: null,
        action: null,
        localId: activeDraft.localId,
        key
      });
      setMode("edit");
      setSubmitOpen(false);
      scrollToElement(errorSummaryRef);
      pushToast({ kind: "error", title: "校验失败", message: error?.message || "请稍后重试" });
    } finally {
      setBusy(null);
    }
  }

  async function prepareSubmit() {
    if (busy || !activeDraft || !form) return;
    if (pr?.state === "open") {
      pushToast({ kind: "info", title: "当前 PR 还在评审中", message: `PR #${pr.number} 合并或关闭后再提交新的改动；也可以先刷新 PR 状态。` });
      return;
    }
    setBusy("prepare");
    let savedDraft = activeDraft;
    let nextForm = form;
    let nextKey = formKey;
    try {
      if (editorDirty) {
        const saved = await persistForm();
        savedDraft = saved;
        nextForm = formFromDraft(saved);
        nextKey = formKeyOf(nextForm);
      }
      const payload = payloadFromForm(nextForm, savedDraft.sourcePath);
      const result = await call("validateDraft", {
        request: { localId: savedDraft.localId, draft: payload }
      });
      setCheck({ ...result, localId: savedDraft.localId, key: nextKey });
      if (!result.ok) {
        setSubmitOpen(false);
        setMode("edit");
        scrollToElement(errorSummaryRef);
        return;
      }
      setSubmitTitle(defaultProposalTitle(savedDraft, result.action));
      setSubmitDescription("");
      setSubmitOpen(true);
      setMode("edit");
      scrollToElement(submitRef);
    } catch (error) {
      setSubmitOpen(false);
      setMode("edit");
      if (isConflict(error)) {
        setConflict(error.message || "这篇草稿已在另一个窗口被更新，提交已取消。");
        setCheck(null);
        pushToast({ kind: "error", title: "草稿已在其他窗口更新", message: error.message || "提交已取消，以免覆盖对方的修改。" });
      } else {
        setCheck({
          ok: false,
          errors: [{ field: "general", message: error?.message || "提交前校验失败" }],
          warnings: [],
          targetPath: null,
          action: null,
          localId: savedDraft.localId,
          key: nextKey
        });
        scrollToElement(errorSummaryRef);
        pushToast({ kind: "error", title: "提交前校验未通过", message: error?.message || "请稍后重试" });
      }
    } finally {
      setBusy(null);
    }
  }

  async function confirmSubmit() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    setBusy("submit");
    try {
      const snapshot = await mutate(() => call("submitDraft", {
        request: { localId, baseUpdatedAt: baseUpdatedAtFor(localId), title: submitTitle, description: submitDescription }
      }));
      const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
      if (updated) adoptDraft(updated);
      setSubmitOpen(false);
      scrollToElement(proposalRef);
      setCheck((previous) => (updated && previous && previous.key === formKeyOf(formFromDraft(updated)) ? previous : previous));
      const number = updated?.proposal?.number;
      pushToast({
        kind: "success",
        title: "Pull Request 已创建",
        message: number
          ? `PR #${number} 正在等待评审；合并后，下一轮同步会把它带到每个人的上下文。`
          : "PR 已创建，正在等待评审。"
      });
    } catch (error) {
      if (isConflict(error)) {
        setConflict(error.message || "这篇草稿已在另一个窗口被更新，提交已取消。");
        setSubmitOpen(false);
        setCheck(null);
        pushToast({ kind: "error", title: "草稿已在其他窗口更新", message: error.message || "提交已取消，以免覆盖对方的修改。" });
      } else {
        pushToast({ kind: "error", title: "创建 PR 失败", message: error?.message || "请稍后重试" });
      }
      try {
        const snapshot = await mutate(() => call("status"));
        const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
        if (updated?.proposal?.state === "open") {
          adoptDraft(updated);
          setSubmitOpen(false);
        }
      } catch {
        // The next poll will refresh state; the original failure toast is what matters.
      }
    } finally {
      setBusy(null);
    }
  }

  async function refreshProposal() {
    if (busy || !activeDraft?.proposal) return;
    const localId = activeDraft.localId;
    setBusy("refresh");
    try {
      const snapshot = await mutate(() => call("refreshProposal", { request: { localId } }));
      const updated = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).find((draft) => draft.localId === localId) || null;
      if (updated && !editorDirty) adoptDraft(updated);
      const state = updated?.proposal?.state;
      const number = updated?.proposal?.number;
      if (state === "merged") {
        pushToast({ kind: "success", title: `PR #${number} 已合并`, message: "它会在下一轮同步后进入团队规范库与上下文。" });
      } else if (state === "closed") {
        pushToast({ kind: "info", title: `PR #${number} 已关闭`, message: "草稿仍在本地；调整后可以再次提交 PR。" });
      } else {
        pushToast({ kind: "info", title: "PR 仍在评审中", message: "评审意见可以直接在 GitHub 上查看与讨论。" });
      }
    } catch (error) {
      pushToast({ kind: "error", title: "PR 状态刷新失败", message: error?.message || "请稍后重试" });
    } finally {
      setBusy(null);
    }
  }

  async function confirmDelete() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    const openNumber = activeDraft.proposal?.state === "open" ? activeDraft.proposal.number : null;
    setBusy("delete");
    try {
      const snapshot = await mutate(() => call("deleteDraft", { request: { localId, baseUpdatedAt: baseUpdatedAtFor(localId) } }));
      const remaining = (Array.isArray(snapshot?.drafts) ? snapshot.drafts : []).filter((draft) => draft.localId !== localId);
      setDeleteArm(false);
      setStartOpen(false);
      setSubmitOpen(false);
      const next = remaining[0] || null;
      if (next) {
        setSelectedLocalId(next.localId);
        adoptDraft(next, { resetUi: true });
      } else {
        setSelectedLocalId(null);
        syncedRef.current = { localId: null, updatedAt: "" };
        setForm(null);
        setBaselineKey("");
        setCheck(null);
        setMode("edit");
      }
      pushToast({
        kind: "success",
        title: "草稿已删除",
        message: openNumber ? `PR #${openNumber} 仍保留在 GitHub 上，不受影响。` : "这篇草稿已从本地草稿箱移除。"
      });
    } catch (error) {
      if (isConflict(error)) {
        setDeleteArm(false);
        setConflict(error.message || "这篇草稿已在另一个窗口被更新，删除已取消。");
        pushToast({ kind: "error", title: "草稿已在其他窗口更新", message: error.message || "删除已取消，以免误删新修改。" });
      } else {
        pushToast({ kind: "error", title: "删除失败", message: error?.message || "请稍后重试" });
      }
    } finally {
      setBusy(null);
    }
  }

  function handleRevert() {
    if (!activeDraft || busy) return;
    adoptDraft(activeDraft);
    setCheck(null);
    setSubmitOpen(false);
    setDeleteArm(false);
    pushToast({ kind: "info", title: "已撤销未保存的修改", message: "已回到上次保存的版本。" });
  }

  async function reloadLatestDraft() {
    if (busy || !activeDraft) return;
    const localId = activeDraft.localId;
    setBusy("reload");
    try {
      const snapshot = await mutate(() => call("status"));
      const list = Array.isArray(snapshot?.drafts) ? snapshot.drafts : [];
      const latest = list.find((draft) => draft.localId === localId) || null;
      if (!latest) {
        const remaining = list.filter((draft) => draft.localId !== localId);
        setConflict(null);
        setRemoteChanged(false);
        if (remaining[0]) {
          setSelectedLocalId(remaining[0].localId);
          adoptDraft(remaining[0], { resetUi: true });
        } else {
          setSelectedLocalId(null);
          syncedRef.current = { localId: null, updatedAt: "" };
          setForm(null);
          setBaselineKey("");
          setCheck(null);
          setMode("edit");
        }
        pushToast({ kind: "info", title: "草稿已在其他窗口被删除", message: "已载入草稿箱的最新状态。" });
        return;
      }
      adoptDraft(latest, { resetUi: true });
      pushToast({ kind: "info", title: "已载入最新版本", message: "另一窗口的修改已同步；你未保存的本地改动已放弃。" });
    } catch (error) {
      pushToast({ kind: "error", title: "载入最新版本失败", message: error?.message || "请稍后重试" });
    } finally {
      setBusy(null);
    }
  }

  function togglePreview() {
    if (busy) return;
    setMode((previous) => (previous === "preview" ? "edit" : "preview"));
  }

  let stage = 1;
  if (activeDraft) {
    if (activeStatus.key === "open") stage = 3;
    else if (activeStatus.key === "merged") stage = 4;
    else if (checkFresh && check?.ok && !editorDirty) stage = 2;
  }
  const steps = [
    { n: 1, title: "草稿", english: "DRAFT", icon: "pen", desc: `${drafts.length} 篇在手 · 只保存在本机` },
    { n: 2, title: "校验", english: "VALIDATE", icon: "shield", desc: checkFresh && check?.ok ? "本次校验已通过" : "结构、预算与冲突，一次查清" },
    { n: 3, title: "评审", english: "REVIEW", icon: "gitPull", desc: counts.open ? `${counts.open} 个 PR 等待同伴评审` : "PR 里讨论与打磨" },
    { n: 4, title: "合并", english: "MERGE", icon: "check", desc: counts.merged ? `${counts.merged} 条已进入标准流` : "合入主分支，下一次同步生效" }
  ];

  const targetPreview = checkFresh && check?.targetPath
    ? check.targetPath
    : form?.id
      ? `standards/${form.id}.md`
      : "standards/your-id.md";
  const actionPreview = checkFresh && check?.action
    ? ACTION_COPY[check.action] || "将会提交"
    : activeDraft?.sourcePath
      ? "修订现有规范"
      : "新增规范";
  const portalRoot = portalRootRef?.current || null;
  const portalTarget = portalRoot || (typeof document !== "undefined" ? document.body : null);

  let prTitle = "";
  let prNote = "";
  if (pr) {
    if (pr.state === "merged") {
      prTitle = `PR #${pr.number} 已合并`;
      prNote = activeDraft?.dirty
        ? "已合入主分支。你还有未提交的新改动，可再次提交 PR 继续修订。"
        : "已合入主分支。下一轮同步后，这条规范会出现在团队上下文与规范库中。";
    } else if (pr.state === "closed") {
      prTitle = `PR #${pr.number} 已关闭（未合并）`;
      prNote = activeDraft?.dirty
        ? "PR 已关闭，未合并；你的草稿与新改动都还在本地。调整后可以再次提交 PR。"
        : "PR 已关闭，未合并；草稿完整保留在本地，调整后可以再次提交 PR。";
    } else {
      prTitle = `PR #${pr.number} 正在评审`;
      prNote = activeDraft?.dirty
        ? "提交 PR 后你又修改了草稿；这些新改动不会自动进入当前 PR。等它合并或关闭后，再提交新的 PR。"
        : "PR 正在等待同伴评审。评审意见会留在 GitHub；合并后，下一轮同步将把这条规范带到每个人的上下文。";
    }
  }

  const checkClass = checkFresh ? (check?.ok ? "is-pass" : "is-fail") : "";
  const checkTitle = checkFresh
    ? check?.ok
      ? "可以提交评审"
      : "还差一点才能提交"
    : staleCheck
      ? "上一次校验已过期"
      : "把规则交给校验器";
  const checkDesc = checkFresh
    ? check?.ok
      ? check.warnings.length
        ? "没有阻塞错误；优化提醒不阻止提交，但值得顺手处理。"
        : check.budget
          ? "结构、常驻预算、冲突与格式全部通过。现在可以提交 PR，等待同伴评审。"
          : "结构、格式与目标路径全部通过；这种激活方式不占常驻预算。现在可以提交 PR，等待同伴评审。"
      : "修正下面的阻塞错误后重新校验；修复后无需手动刷新，编辑器会立刻同步状态。"
    : staleCheck
      ? "草稿在上次校验后又有改动。重新运行校验，确认最新版本。"
      : "检查必填项、ID 冲突、常驻规则预算与正文格式；也可以直接点「提交 PR」，宿主会先保存并校验。";
  const repoLabel = repository.owner && repository.repo ? `${repository.owner}/${repository.repo}` : "未配置仓库";
  const baselineLabel = data?.status?.source === "seed" ? "离线种子 · 尚未连接仓库" : `rev ${shortSha(data?.status?.revision || data?.status?.contentRevision, 9)}`;

  return (
    <div className="ob-page ob-authoring">
      <header className="ob-pagehead ob-authoring__head">
        <div className="ob-authoring__headcopy">
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />AUTHORING STUDIO<span className="ob-eyebrow__slash">/</span>创作工坊</div>
          <h1 className="ob-pagehead__title">把踩过的坑，写成团队的下一次默认。</h1>
          <p className="ob-pagehead__desc">
            在本地起草、按结构校验，再用一个 Pull Request 把经验交给同伴评审。合入主分支后，下一轮同步就会带着它抵达每个人的上下文。
          </p>
        </div>
        <div className="ob-pagehead__side ob-authoring__stats">
          <div className="ob-pagehead__count"><strong>{String(drafts.length).padStart(2, "0")}</strong><span>篇草稿在手</span></div>
          <div className="ob-pagehead__count-sub"><b>{counts.open} 个 PR 待评审</b><span>合并后自动进入下一次同步</span></div>
        </div>
      </header>

      <section className="ob-authoring__pipeline" aria-label="从草稿到上下文的四个阶段">
        <div className="ob-authoring__flow">
          {steps.map((step) => (
            <div
              key={step.n}
              className={cx(
                "ob-step",
                step.n < stage && "is-done",
                step.n === stage && "is-current",
                step.n > stage && "is-upcoming"
              )}
              aria-current={step.n === stage ? "step" : undefined}
            >
              <span className="ob-step__num">{String(step.n).padStart(2, "0")}</span>
              <span className="ob-step__icon"><Icon name={step.icon} size={18} /></span>
              <span className="ob-step__copy">
                <span className="ob-step__eyebrow">{step.english}</span>
                <strong className="ob-step__title">{step.title}</strong>
                <span className="ob-step__desc">{step.desc}</span>
              </span>
              {step.n === stage && <span className="ob-step__now">当前位置</span>}
            </div>
          ))}
        </div>
        <div className="ob-authoring__flowfoot">
          <span><Icon name="shield" size={14} />合入前只写本地草稿，不改线上注入</span>
          <span><Icon name="repo" size={14} /><code>{repoLabel}</code> · {baselineLabel}</span>
        </div>
      </section>

      <section className="ob-draftshelf ob-card" aria-label="我的草稿">
        <div className="ob-draftshelf__head">
          <div>
            <div className="ob-card__kicker">DRAFTS / 草稿箱</div>
            <h2 className="ob-draftshelf__title">我的草稿</h2>
            <p className="ob-draftshelf__desc">草稿只保存在这台机器上；校验、提交和 PR 状态都集中在这里。</p>
          </div>
          <div className="ob-draftshelf__actions">
            <button
              type="button"
              className="ob-btn ob-btn--mint ob-btn--sm"
              onClick={() => openComposer("templates")}
              disabled={Boolean(busy) || atMax}
              title={atMax ? `草稿箱已满（${MAX_DRAFTS} 篇），请先删除不用的草稿` : "从模板开始一篇新规范"}
            >
              <Icon name="plus" size={15} />新建草稿
            </button>
            <button
              type="button"
              className="ob-btn ob-btn--outline ob-btn--sm"
              onClick={() => openComposer("revise")}
              disabled={Boolean(busy) || atMax || standards.length === 0}
              title={standards.length === 0 ? "同步到团队规范后才能从规范库修订" : atMax ? `草稿箱已满（${MAX_DRAFTS} 篇），请先删除不用的草稿` : "复制一条现有规范为修订草稿"}
            >
              <Icon name="library" size={15} />从规范库修订
            </button>
          </div>
        </div>

        {drafts.length > 0 ? (
          <>
            <div className="ob-draftshelf__filters" role="group" aria-label="按状态筛选草稿">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={cx("ob-chip ob-chip--draft", filter === item.key && "is-active")}
                  aria-pressed={filter === item.key}
                  disabled={Boolean(busy)}
                  onClick={() => setFilterSafe(item.key)}
                >
                  {item.label}<span className="ob-chip__count">{counts[item.key] || 0}</span>
                </button>
              ))}
              {atMax && <span className="ob-draftshelf__limit"><Icon name="info" size={13} />草稿箱已满（{MAX_DRAFTS} 篇）</span>}
            </div>
            {filteredDrafts.length > 0 ? (
              <div className="ob-draftshelf__rail" role="list" aria-label="草稿列表">
                {filteredDrafts.map((draft) => {
                  const status = statusOf(draft);
                  const isActive = activeDraft?.localId === draft.localId;
                  const editingThis = isActive && editorDirty && !startOpen;
                  const dirtyAfterSubmit = Boolean(draft.proposal && draft.dirty);
                  const footText = editingThis
                    ? "有未保存的修改"
                    : draft.proposal
                      ? dirtyAfterSubmit
                        ? `PR #${draft.proposal.number} · 有新改动`
                        : `PR #${draft.proposal.number}`
                      : "尚未提交 PR";
                  return (
                    <button
                      key={draft.localId}
                      type="button"
                      role="listitem"
                      className={cx("ob-draftcard", `is-${status.key}`, isActive && "is-active", (editingThis || dirtyAfterSubmit) && "has-dirty")}
                      aria-pressed={isActive}
                      disabled={Boolean(busy)}
                      onClick={() => selectDraft(draft.localId)}
                    >
                      <span className="ob-draftcard__top">
                        <span className={cx("ob-draftstate", `is-${status.tone}`)}><i className="ob-draftstate__dot" />{status.label}</span>
                        <span className="ob-draftcard__time">{formatRelative(draft.updatedAt, now)}</span>
                      </span>
                      <strong className="ob-draftcard__title">{draft.title || "未命名规范"}</strong>
                      <span className="ob-draftcard__meta">
                        <code>{draft.id || "id 待填写"}</code><span>·</span><span>{draft.sourcePath ? "修订已有规范" : "新增规范"}</span>
                      </span>
                      <span className="ob-draftcard__foot">
                        <span className="ob-draftcard__signal"><i className={cx("ob-draftcard__sigdot", `is-${status.tone}`)} />{footText}</span>
                        <span className="ob-draftcard__arrow"><Icon name={isActive ? "arrowRight" : "chevronRight"} size={15} /></span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="ob-draftshelf__filterempty">
                <span>这个状态下还没有草稿。</span>
                <button type="button" className="ob-linkbtn" onClick={() => { setFilter("all"); }}>查看全部 {drafts.length} 篇</button>
              </div>
            )}
          </>
        ) : (
          <div className="ob-draftshelf__empty">
            <span className="ob-draftshelf__emptyicon"><Icon name="pen" size={20} /></span>
            <div>
              <strong>草稿箱还是空的</strong>
              <p>从下面的模板开始，或直接把你们团队口口相传的经验写下来。它不会影响线上，直到你提交 PR 并被合并。</p>
            </div>
          </div>
        )}
        {data?.draftsArchived > 0 && (
          <p className="ob-draftshelf__note"><Icon name="info" size={13} />另有 {data.draftsArchived} 篇草稿属于其他数据源，已为你收起。</p>
        )}
      </section>

      {showComposer && (
        <section className="ob-card ob-composer" aria-label="新建或修订草稿">
          <div className="ob-composer__head">
            <div>
              <div className="ob-card__kicker">START A NEW STANDARD / 新起草</div>
              <h2 className="ob-composer__title">{drafts.length === 0 ? "先从哪儿开始？" : "再写一篇？"}</h2>
              <p className="ob-composer__desc">
                模板只是起点，不是格式枷锁。写完后先在本地校验，再决定要不要交给同伴评审。
              </p>
            </div>
            {activeDraft && (
              <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={closeComposer} disabled={Boolean(busy)}>
                <Icon name="close" size={14} />返回编辑
              </button>
            )}
          </div>
          <div className="ob-composer__tabs" role="tablist" aria-label="选择草稿起点">
            <button
              type="button"
              role="tab"
              id="ob-tab-templates"
              aria-selected={startTab === "templates"}
              aria-controls="ob-panel-templates"
              className={cx("ob-composer__tab", startTab === "templates" && "is-active")}
              onClick={() => setStartTab("templates")}
              disabled={Boolean(busy)}
            >
              <Icon name="sparkle" size={15} />从模板出发<span>{TEMPLATES.length} 个起点</span>
            </button>
            <button
              type="button"
              role="tab"
              id="ob-tab-revise"
              aria-selected={startTab === "revise"}
              aria-controls="ob-panel-revise"
              className={cx("ob-composer__tab", startTab === "revise" && "is-active")}
              onClick={() => setStartTab("revise")}
              disabled={Boolean(busy)}
            >
              <Icon name="library" size={15} />从规范库修订<span>{standards.length} 条现有规范</span>
            </button>
          </div>

          {startTab === "templates" ? (
            <div id="ob-panel-templates" role="tabpanel" aria-labelledby="ob-tab-templates" className="ob-templates">
              {TEMPLATES.map((template) => (
                <button
                  key={template.key}
                  type="button"
                  className={cx("ob-template", `is-${template.tone}`)}
                  onClick={() => createFromTemplate(template)}
                  disabled={Boolean(busy) || atMax}
                >
                  <span className="ob-template__icon"><Icon name={template.icon} size={20} /></span>
                  <span className="ob-template__copy">
                    <span className="ob-template__kicker">{template.english}</span>
                    <strong>{template.name}</strong>
                    <span className="ob-template__desc">{template.desc}</span>
                  </span>
                  <span className="ob-template__foot">
                    <span className="ob-template__badge">{template.badge}</span>
                    <span className="ob-template__go"><Icon name="arrowRight" size={16} /></span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div id="ob-panel-revise" role="tabpanel" aria-labelledby="ob-tab-revise" className="ob-revise">
              {standards.length === 0 ? (
                <div className="ob-revise__none">
                  <span className="ob-revise__noneicon"><Icon name="library" size={20} /></span>
                  <strong>规范库还没有同步到内容</strong>
                  <p>先完成一次同步或切换到已连接 GitHub 的数据源，再回来修订现有规范。</p>
                </div>
              ) : (
                <>
                  <div className="ob-revise__searchrow">
                    <span className="ob-search ob-revise__searchbox">
                      <Icon name="search" size={15} />
                      <input
                        type="search"
                        value={reviseQuery}
                        onChange={(event) => setReviseQuery(event.target.value)}
                        placeholder="按标题、id、分类、维护者搜索现有规范…"
                        aria-label="搜索要修订的规范"
                      />
                    </span>
                    <span className="ob-revise__hint">复制为本地草稿，并保留源文件关联</span>
                  </div>
                  {reviseStandards.length > 0 ? (
                    <div className="ob-revise__list">
                      {reviseStandards.map((standard) => {
                        const lane = LANES[standard.effectiveActivation || standard.activation] || LANES.manual;
                        const hasDraft = drafts.some((draft) => draft.sourcePath && draft.sourcePath === standard.sourcePath);
                        return (
                          <div key={standard.id} className="ob-revise__row">
                            <span className={cx("ob-revise__glyph", `is-${lane.tone}`)}><Icon name={lane.icon} size={16} /></span>
                            <span className="ob-revise__info">
                              <strong>{standard.title}</strong>
                              <span><code>{standard.id}</code><span>·</span><span>{standard.category || "未分类"}</span><span>·</span><span>{standard.sourcePath || "—"}</span></span>
                            </span>
                            <span className="ob-revise__actions">
                              {typeof openStandard === "function" && (
                                <button type="button" className="ob-iconbtn" aria-label={`在规范库查看 ${standard.title}`} title="在规范库查看" onClick={() => openStandard(standard.id)}>
                                  <Icon name="eye" size={16} />
                                </button>
                              )}
                              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => reviseStandard(standard)} disabled={Boolean(busy)}>
                                <Icon name={hasDraft ? "pen" : "plus"} size={14} />{hasDraft ? "打开草稿" : "修订"}
                              </button>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="ob-revise__none">
                      <Icon name="search" size={20} />
                      <strong>没有匹配的规范</strong>
                      <p>换个关键词试试；或者从「从模板出发」写一条全新的规范。</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <div className="ob-composer__note">
            <Icon name="shield" size={14} />
            <span>草稿只保存在本机。只有当你点击「提交 PR」并由评审者合并后，新标准才会进入下一轮同步。</span>
          </div>
        </section>
      )}

      {showEditor && activeDraft && !form && (
        <section className="ob-card ob-studio ob-studio--loading" aria-busy="true">
          <div className="ob-studio__loading">
            <span className="ob-btn__spinner" />
            <span>正在载入草稿…</span>
          </div>
        </section>
      )}

      {showEditor && activeDraft && form && (
        <section className={cx("ob-card ob-studio", editorDirty && "is-dirty")} aria-label="创作台">
          <header className="ob-studio__bar">
            <div className="ob-studio__lead">
              <span className={cx("ob-draftstate", `is-${activeStatus.tone}`)}><i className="ob-draftstate__dot" />{activeStatus.label}</span>
              <span className="ob-studio__saved">
                <Icon name={editorDirty ? "pen" : "check"} size={13} />
                {editorDirty ? "有未保存的修改" : `已保存 ${formatRelative(activeDraft.updatedAt, now)}`}
              </span>
              {editorDirty && <span className="ob-studiodirty"><i className="ob-studiodirty__dot" />编辑中</span>}
            </div>
            <div className="ob-studio__modes" role="group" aria-label="编辑或预览当前草稿">
              <button
                type="button"
                className={cx("ob-studio__mode", mode === "edit" && "is-active")}
                aria-pressed={mode === "edit"}
                onClick={() => setMode("edit")}
                disabled={Boolean(busy)}
              >
                <Icon name="pen" size={14} />编写
              </button>
              <button
                type="button"
                className={cx("ob-studio__mode", mode === "preview" && "is-active")}
                aria-pressed={mode === "preview"}
                onClick={togglePreview}
                disabled={Boolean(busy)}
              >
                <Icon name="eye" size={14} />预览
              </button>
            </div>
            <div className="ob-studio__actions">
              {editorDirty && (
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={handleRevert} disabled={Boolean(busy)} title="放弃未保存的修改，回到上次保存的版本">
                  <Icon name="reset" size={14} />撤销
                </button>
              )}
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleSave} disabled={Boolean(busy) || !editorDirty} title={editorDirty ? "保存到本地草稿箱" : "当前没有未保存的修改"}>
                <Icon name="save" size={14} />{busy === "save" ? "保存中…" : "保存"}
              </button>
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleValidate} disabled={Boolean(busy)} title="运行结构、预算与冲突校验">
                <Icon name="shield" size={14} />{busy === "validate" ? "校验中…" : "校验"}
              </button>
              <button
                type="button"
                className="ob-btn ob-btn--mint ob-btn--sm"
                ref={submitTriggerRef}
                onClick={prepareSubmit}
                disabled={Boolean(busy) || pr?.state === "open"}
                aria-haspopup="dialog"
                title={pr?.state === "open" ? "当前 PR 还在审核中；合并或关闭后再提交新的改动" : "保存并校验后，填写 PR 信息"}
              >
                <Icon name="gitPull" size={14} />{busy === "prepare" ? "准备中…" : pr ? "再提一个 PR" : "提交 PR"}
              </button>
              <button
                type="button"
                className="ob-iconbtn ob-studio__delete"
                aria-label="删除当前草稿"
                aria-haspopup="dialog"
                title="删除当前草稿"
                onClick={() => setDeleteArm(true)}
                disabled={Boolean(busy)}
              >
                <Icon name="trash" size={16} />
              </button>
            </div>
          </header>

          {(remoteChanged || conflict) && activeDraft && (
            <div className={cx("ob-conflict", conflict && "is-error")} role={conflict ? "alert" : "status"}>
              <span className="ob-conflict__glyph"><Icon name={conflict ? "alert" : "info"} size={17} /></span>
              <div className="ob-conflict__copy">
                <strong>{conflict ? "这篇草稿已在其他窗口被更新" : "其他窗口更新了这篇草稿"}</strong>
                <p>{conflict || "你正在编辑较早的版本。保存、提交或删除前会先核对版本，不会悄悄覆盖另一窗口的修改。"}</p>
              </div>
              <div className="ob-conflict__actions">
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={reloadLatestDraft} disabled={Boolean(busy)}>
                  <Icon name="refresh" size={14} />{busy === "reload" ? "载入中…" : "载入最新版本"}
                </button>
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={handleRevert} disabled={Boolean(busy)}>
                  放弃本地改动
                </button>
              </div>
            </div>
          )}

          {pr && (
            <div ref={proposalRef} className={cx("ob-proposalbar", `is-${pr.state || "open"}`)}>
              <span className="ob-proposalbar__glyph">
                <Icon name={pr.state === "merged" ? "check" : pr.state === "closed" ? "info" : "clock"} size={19} />
              </span>
              <div className="ob-proposalbar__copy">
                <div className="ob-proposalbar__title">
                  <strong>{prTitle}</strong>
                  {pr.state === "open" && <span className="ob-live-dot" aria-hidden="true" />}
                </div>
                <p>{prNote}</p>
                <span className="ob-proposalbar__meta">
                  <Icon name="gitPull" size={13} />
                  分支 <code>{pr.branch || "—"}</code><span>→</span><code>{pr.base || "main"}</code>
                  {pr.submittedAt && <><span>·</span>提交于 {formatRelative(pr.submittedAt, now)}</>}
                </span>
              </div>
              <div className="ob-proposalbar__actions">
                {pr.url && (
                  <a className="ob-btn ob-btn--outline ob-btn--sm" href={pr.url} target="_blank" rel="noreferrer">
                    <Icon name="github" size={14} />查看 PR #{pr.number}<Icon name="external" size={13} />
                  </a>
                )}
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={refreshProposal} disabled={Boolean(busy)}>
                  <Icon name="refresh" size={14} className={busy === "refresh" ? "ob-spin" : ""} />{busy === "refresh" ? "查询中…" : "刷新 PR 状态"}
                </button>
              </div>
            </div>
          )}

          {checkFresh && !check?.ok && (
            <div ref={errorSummaryRef} className="ob-studio__errors" role="alert">
              <span className="ob-studio__errorsglyph"><Icon name="alert" size={18} /></span>
              <div className="ob-studio__errorscopy">
                <strong>还需要修正 {errors.length} 项，暂时不能提交 PR</strong>
                <ul>
                  {errors.map((entry, index) => (
                    <li key={index}><span>{FIELD_LABELS[entry.field] || "整体"}</span>{entry.message}</li>
                  ))}
                </ul>
              </div>
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => scrollToElement(inspectorRef)}>查看体检</button>
            </div>
          )}

          {mode === "edit" ? (
            <fieldset className="ob-formfieldset" disabled={Boolean(busy)}>
              <div className="ob-studio__canvas">
                <div className="ob-formgrid">
                  <section className="ob-formcard ob-formcard--identity">
                    <header className="ob-formcard__head">
                      <span className="ob-formcard__icon"><Icon name="user" size={17} /></span>
                      <div><h3>身份与定位</h3><p>让团队一眼知道它是什么、归谁维护。</p></div>
                      <span className="ob-formcard__tag">必填 *</span>
                    </header>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-id">规范 ID <span>写入文件名与调用标识</span></label>
                      <div className={cx("ob-inputwrap ob-inputwrap--id", errors.some((entry) => entry.field === "id") && "is-invalid")}>
                        <span className="ob-inputwrap__prefix">/standards/</span>
                        <input
                          id="ob-draft-id"
                          type="text"
                          className="ob-inputwrap__input"
                          value={form.id}
                          maxLength={63}
                          spellCheck={false}
                          autoCapitalize="off"
                          autoCorrect="off"
                          placeholder="team-release-checklist"
                          aria-invalid={errors.some((entry) => entry.field === "id") || undefined}
                          aria-describedby="ob-draft-id-help"
                          onChange={(event) => updateForm({ id: event.target.value.toLowerCase() })}
                        />
                        <span className="ob-inputwrap__suffix">.md</span>
                      </div>
                      <FieldMessages field="id" errors={errors} warnings={warnings} />
                      <p id="ob-draft-id-help" className="ob-field__help">2–63 位小写字母、数字或连字符；以字母或数字开头和结尾。已有同名 ID 会在校验时提示。</p>
                    </div>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-title">标题 <span>一句话说清这条规范</span></label>
                      <input
                        id="ob-draft-title"
                        type="text"
                        className="ob-input"
                        value={form.title}
                        maxLength={120}
                        placeholder="例如：发布前必须完成的五项检查"
                        aria-invalid={errors.some((entry) => entry.field === "title") || undefined}
                        onChange={(event) => updateForm({ title: event.target.value })}
                      />
                      <FieldMessages field="title" errors={errors} warnings={warnings} />
                    </div>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-summary">摘要 <span>展示在规范库卡片上</span></label>
                      <textarea
                        id="ob-draft-summary"
                        className="ob-input ob-textarea"
                        rows={2}
                        value={form.summary}
                        maxLength={400}
                        placeholder="这条规范解决什么问题？读完能带走什么？"
                        onChange={(event) => updateForm({ summary: event.target.value })}
                      />
                      <div className="ob-field__meta"><span>一句话让人决定要不要读下去</span><span>{formatChars(form.summary.length)} / 400</span></div>
                      <FieldMessages field="summary" errors={errors} warnings={warnings} />
                    </div>
                    <div className="ob-fieldrow">
                      <div className="ob-field">
                        <label className="ob-field__label" htmlFor="ob-draft-category">分类</label>
                        <input
                          id="ob-draft-category"
                          type="text"
                          className="ob-input"
                          list="ob-category-options"
                          value={form.category}
                          maxLength={60}
                          placeholder="process"
                          onChange={(event) => updateForm({ category: event.target.value })}
                        />
                        <datalist id="ob-category-options">
                          <option value="process">流程与协作</option>
                          <option value="quality">质量与测试</option>
                          <option value="security">安全与合规</option>
                          <option value="onboarding">上手指南</option>
                          <option value="release">发布与运维</option>
                          <option value="frontend">前端约定</option>
                          <option value="backend">后端约定</option>
                        </datalist>
                        <FieldMessages field="category" errors={errors} warnings={warnings} />
                      </div>
                      <div className="ob-field">
                        <label className="ob-field__label" htmlFor="ob-draft-owner">维护者</label>
                        <input
                          id="ob-draft-owner"
                          type="text"
                          className="ob-input"
                          value={form.owner}
                          maxLength={80}
                          placeholder="@team 或 owner"
                          onChange={(event) => updateForm({ owner: event.target.value })}
                        />
                        <FieldMessages field="owner" errors={errors} warnings={warnings} />
                      </div>
                      <div className="ob-field">
                        <label className="ob-field__label" htmlFor="ob-draft-version">版本</label>
                        <input
                          id="ob-draft-version"
                          type="text"
                          className="ob-input"
                          value={form.version}
                          maxLength={24}
                          placeholder="1.0.0"
                          onChange={(event) => updateForm({ version: event.target.value })}
                        />
                        <FieldMessages field="version" errors={errors} warnings={warnings} />
                      </div>
                    </div>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-tags">标签 <span>逗号分隔，便于检索</span></label>
                      <input
                        id="ob-draft-tags"
                        type="text"
                        className="ob-input"
                        value={form.tags}
                        maxLength={360}
                        placeholder="发布, 检查清单, 回滚"
                        onChange={(event) => updateForm({ tags: event.target.value })}
                      />
                      <div className="ob-tagpreview">
                        {splitTags(form.tags).slice(0, 12).map((tag, index) => <Tag key={`${tag}-${index}`} tone="cyan">{tag}</Tag>)}
                        {splitTags(form.tags).length === 0 && <span className="ob-field__help">尚未添加标签；标签会出现在规范卡片与搜索里。</span>}
                      </div>
                      <FieldMessages field="tags" errors={errors} warnings={warnings} />
                    </div>
                  </section>

                  <section className="ob-formcard ob-formcard--activation">
                    <header className="ob-formcard__head">
                      <span className="ob-formcard__icon"><Icon name="injection" size={17} /></span>
                      <div><h3>注入方式与规则</h3><p>决定它什么时候出现在上下文里，以及占多少注意力。</p></div>
                    </header>
                    <div className="ob-field">
                      <div className="ob-field__label" id="ob-activation-label">激活方式 <span>三种注入密度，按需选择</span></div>
                      <div className="ob-actopts" role="radiogroup" aria-labelledby="ob-activation-label">
                        {["always", "matching", "manual"].map((key) => {
                          const lane = LANES[key];
                          const selected = form.activation === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={cx("ob-actopt", `is-${lane.tone}`, selected && "is-active")}
                              onClick={() => updateForm({ activation: key })}
                            >
                              <span className="ob-actopt__radio" aria-hidden="true"><i /></span>
                              <span className="ob-actopt__icon"><Icon name={lane.icon} size={17} /></span>
                              <span className="ob-actopt__copy">
                                <strong>{lane.long}</strong>
                                <span>{ACTIVATION_COPY[key]}</span>
                              </span>
                              <span className="ob-actopt__en">{lane.english}</span>
                            </button>
                          );
                        })}
                      </div>
                      <FieldMessages field="activation" errors={errors} warnings={warnings} />
                    </div>
                    <div className="ob-field">
                      <div className="ob-field__label" id="ob-priority-label">优先级 <span>影响排序与默认预算</span></div>
                      <div className="ob-priorityopts" role="radiogroup" aria-labelledby="ob-priority-label">
                        {Object.keys(PRIORITIES).map((key) => {
                          const meta = PRIORITIES[key];
                          const selected = form.priority === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={cx("ob-priorityopt", `is-${meta.tone}`, selected && "is-active")}
                              onClick={() => updateForm({ priority: key })}
                            >
                              <span className={cx("ob-dot", `ob-dot--${meta.tone}`)} />{meta.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-rule">常驻规则 rule <span>会出现在每一轮上下文中</span></label>
                      <textarea
                        id="ob-draft-rule"
                        className={cx("ob-input ob-textarea ob-ruleinput", form.rule.length > 120 && "has-warn")}
                        rows={3}
                        value={form.rule}
                        maxLength={240}
                        placeholder="用一句可执行的话写下最重要的约束，例如：提交前必须运行测试并附上结果。"
                        aria-invalid={errors.some((entry) => entry.field === "rule") || undefined}
                        onChange={(event) => updateForm({ rule: event.target.value })}
                      />
                      <div className="ob-rulemeta">
                        <div className="ob-rulemeter" aria-hidden="true">
                          <span className={cx("ob-rulemeter__fill", form.rule.length > 120 && "is-warn")} style={{ width: `${Math.min(100, (form.rule.length / 240) * 100)}%` }} />
                          <i className="ob-rulemeter__mark" style={{ left: "50%" }} />
                        </div>
                        <span className={cx("ob-rulemeta__count", form.rule.length > 120 && "is-warn")}>{form.rule.length} / 240 字符<em>建议 ≤ 120</em></span>
                      </div>
                      <p className="ob-field__help">把步骤与解释放进正文，让常驻规则只保留一句真正需要每轮记住的话。</p>
                      <FieldMessages field="rule" errors={errors} warnings={warnings} />
                    </div>
                    <div className="ob-field">
                      <label className="ob-field__label" htmlFor="ob-draft-prompt">英文提示词 prompt <span>agent 只会收到这一句（≤160 字符，单行英文）</span></label>
                      <textarea
                        id="ob-draft-prompt"
                        className={cx("ob-input ob-textarea ob-ruleinput", form.prompt.length > 120 && "has-warn")}
                        rows={2}
                        value={form.prompt}
                        maxLength={160}
                        placeholder="Run tests before claiming done; report evidence."
                        aria-invalid={errors.some((entry) => entry.field === "prompt") || undefined}
                        onChange={(event) => updateForm({ prompt: event.target.value })}
                      />
                      <div className="ob-rulemeta">
                        <div className="ob-rulemeter" aria-hidden="true">
                          <span className={cx("ob-rulemeter__fill", form.prompt.length > 120 && "is-warn")} style={{ width: `${Math.min(100, (form.prompt.length / 160) * 100)}%` }} />
                          <i className="ob-rulemeter__mark" style={{ left: "75%" }} />
                        </div>
                        <span className={cx("ob-rulemeta__count", form.prompt.length > 120 && "is-warn")}>{form.prompt.length} / 160 字符<em>建议 ≤ 120</em></span>
                      </div>
                      <p className="ob-field__help">自动注入、按需读取提示与流程桥只发送这一句英文 prompt；标题、rule 与正文保留给人与 onboard_get 阅读。写清动作与验收条件，不要复述整篇文档。</p>
                      <FieldMessages field="prompt" errors={errors} warnings={warnings} />
                    </div>
                    <div className={cx("ob-field", form.activation !== "matching" && "is-soft")}>
                      <label className="ob-field__label" htmlFor="ob-draft-workspaces">工作目录匹配 workspaces <span>仅「场景追加」时生效</span></label>
                      {form.activation === "matching" ? (
                        <>
                          <p className="ob-field__help">每行一个 glob，例如 <code>packages/api/**</code> 或 <code>**/*.sql</code>。工作目录命中才会追加注入。</p>
                          <ListEditor
                            label="工作目录匹配"
                            items={form.workspaces}
                            onChange={(items) => updateForm({ workspaces: items })}
                            placeholder="packages/api/**"
                            addLabel="添加匹配规则"
                            emptyHint="尚未添加匹配规则；「场景追加」至少需要一条。"
                            maxItems={24}
                            maxLength={160}
                          />
                        </>
                      ) : (
                        <p className="ob-inline-note ob-inline-note--soft">
                          <Icon name="info" size={14} />
                          <span>当前是「{LANES[form.activation]?.long || "按需检索"}」，不依赖工作目录匹配。切到「场景追加」时会启用下列 glob。</span>
                        </p>
                      )}
                      {form.activation !== "matching" && form.workspaces.length > 0 && (
                        <div className="ob-softlist"><span><Icon name="layers" size={13} />已保留 {form.workspaces.length} 条匹配规则，切回场景追加即可继续使用。</span></div>
                      )}
                      <FieldMessages field="workspaces" errors={errors} warnings={warnings} />
                    </div>
                  </section>
                </div>

                <section className="ob-formcard ob-formcard--body">
                  <header className="ob-formcard__head">
                    <span className="ob-formcard__icon"><Icon name="file" size={17} /></span>
                    <div><h3>正文与实时预览</h3><p>把适用场景、步骤和反例写清楚；需要细节的人会通过 onboard_get 展开它。</p></div>
                    <span className="ob-bodycount">{formatChars(form.body.length)} / 20,000</span>
                  </header>
                  <div className="ob-bodysplit">
                    <div className="ob-bodyedit">
                      <div className="ob-bodyedit__bar"><span><Icon name="file" size={14} />Markdown 正文</span><span className="ob-bodyedit__hint">标题 · 列表 · 表格 · 代码块 · 引用</span></div>
                      <textarea
                        id="ob-draft-body"
                        className="ob-input ob-textarea ob-bodyedit__area"
                        rows={18}
                        value={form.body}
                        maxLength={20000}
                        spellCheck={false}
                        placeholder={"# 规范标题\n\n## 适用场景\n\n## 步骤\n\n1. \n\n## 反例\n"}
                        aria-label="规范正文 Markdown"
                        onChange={(event) => updateForm({ body: event.target.value })}
                      />
                      <FieldMessages field="body" errors={errors} warnings={warnings} />
                    </div>
                    <div className="ob-bodypreview">
                      <div className="ob-bodypreview__bar"><span><Icon name="eye" size={14} />实时预览</span><span className="ob-bodypreview__badge">MARKDOWN</span></div>
                      <div className="ob-bodypreview__scroll">
                        {form.body.trim() ? (
                          <Markdown source={form.body} />
                        ) : (
                          <div className="ob-bodypreview__empty">
                            <span><Icon name="file" size={20} /></span>
                            <strong>正文预览</strong>
                            <p>在左侧写下步骤、示例或反例，这里会实时渲染。</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="ob-formcard ob-formcard--checks">
                  <header className="ob-formcard__head">
                    <span className="ob-formcard__icon"><Icon name="check" size={17} /></span>
                    <div><h3>验收清单 checks</h3><p>每条一行、可勾选；Agent 展开规范时会看到它们，也是判断「做完没有」的标准。</p></div>
                    <span className="ob-bodycount">{form.checks.length} / 24</span>
                  </header>
                  <ListEditor
                    label="验收清单"
                    items={form.checks}
                    onChange={(items) => updateForm({ checks: items })}
                    placeholder="例如：发布后完成冒烟验证并记录结果"
                    addLabel="添加一条验收标准"
                    emptyHint="还没有验收清单；没有它，onboard_get 不会返回可勾选的完成标准。"
                    maxItems={24}
                    maxLength={180}
                  />
                  <FieldMessages field="checks" errors={errors} warnings={warnings} />
                </section>
              </div>
            </fieldset>
          ) : (
            <div className="ob-docpreview">
              <div className="ob-docpreview__top">
                <div className="ob-docpreview__intro">
                  <div className="ob-card__kicker">STANDARD PREVIEW / 规范预览</div>
                  <h2 className="ob-docpreview__title">{form.title || "未命名规范"}</h2>
                  <p className="ob-docpreview__summary">{form.summary || "还没有摘要。摘要会出现在规范卡片和检索结果中。"}</p>
                  <div className="ob-docpreview__badges">
                    <ActivationBadge activation={form.activation} />
                    <PriorityBadge priority={form.priority} />
                    <Tag tone="neutral">{form.category || "未分类"}</Tag>
                    {form.version && <Tag tone="violet">v{form.version.replace(/^v/i, "")}</Tag>}
                  </div>
                  <div className="ob-docpreview__metarow">
                    <span><Icon name="user" size={13} />{form.owner || "未指定维护者"}</span>
                    <span><Icon name="hash" size={13} /><code>{form.id || "id 待填写"}</code></span>
                  </div>
                </div>
                <div className="ob-docpreview__file">
                  <span>目标文件</span>
                  <code>{targetPreview}</code>
                  <em>{actionPreview}</em>
                </div>
              </div>
              <div className="ob-docpreview__rule">
                <div className="ob-docpreview__rulehead"><span><Icon name="bolt" size={15} />每轮注入的常驻规则</span><em>{form.rule.length} 字符</em></div>
                <blockquote>{form.rule || "还没有写 rule。它是注入上下文时唯一的常驻指令，请只保留一句可执行的话。"}</blockquote>
              </div>
              <div className="ob-docpreview__grid">
                <div className="ob-docpreview__checks">
                  <h4><Icon name="check" size={15} />验收清单 <span>{form.checks.filter((item) => item.trim()).length}</span></h4>
                  {form.checks.filter((item) => item.trim()).length > 0 ? (
                    <ol>
                      {form.checks.filter((item) => item.trim()).map((item, index) => <li key={index}>{item}</li>)}
                    </ol>
                  ) : (
                    <p className="ob-docpreview__muted">尚未添加验收标准。</p>
                  )}
                </div>
                <div className="ob-docpreview__meta">
                  <h4><Icon name="layers" size={15} />生效信息</h4>
                  <dl>
                    <div><dt>激活方式</dt><dd>{LANES[form.activation]?.long || "按需检索"}</dd></div>
                    <div><dt>匹配范围</dt><dd>{form.activation === "matching" ? (form.workspaces.filter((item) => item.trim()).join(" · ") || "未填写") : "无需匹配"}</dd></div>
                    <div><dt>标签</dt><dd>{splitTags(form.tags).length ? splitTags(form.tags).join(" / ") : "—"}</dd></div>
                    <div><dt>目标路径</dt><dd><code>{targetPreview}</code></dd></div>
                  </dl>
                </div>
              </div>
              <div className="ob-docpreview__body">
                <div className="ob-docpreview__bodyhead"><span><Icon name="file" size={14} />规范正文</span><em>Markdown 渲染预览</em></div>
                {form.body.trim() ? (
                  <Markdown source={form.body} />
                ) : (
                  <div className="ob-bodypreview__empty">
                    <span><Icon name="file" size={20} /></span>
                    <strong>正文还是空的</strong>
                    <p>推荐写清适用场景、步骤与反例。</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <section ref={inspectorRef} className={cx("ob-inspector", checkClass)} aria-live="polite" aria-label="发布体检">
            <header className="ob-inspector__head">
              <div className="ob-inspector__lead">
                <span className="ob-inspector__glyph"><Icon name={checkFresh ? (check?.ok ? "check" : "alert") : "shield"} size={19} /></span>
                <div>
                  <div className="ob-card__kicker">RELEASE CHECK / 发布体检</div>
                  <h3 className="ob-inspector__title">{checkTitle}</h3>
                  <p className="ob-inspector__desc">{checkDesc}</p>
                </div>
              </div>
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={handleValidate} disabled={Boolean(busy)}>
                <Icon name="shield" size={14} />{busy === "validate" ? "校验中…" : checkFresh ? "重新校验" : "运行校验"}
              </button>
            </header>
            {checkFresh && check ? (
              <>
                <div className="ob-inspector__summary">
                  <span className={cx("ob-inspector__stat", check.ok ? "is-ok" : "is-bad")}><strong>{check.ok ? "0" : errors.length}</strong><span>错误</span></span>
                  <span className={cx("ob-inspector__stat", warnings.length ? "is-warn" : "is-ok")}><strong>{warnings.length}</strong><span>提醒</span></span>
                  <span className="ob-inspector__target"><span>目标</span><code>{check.targetPath || targetPreview}</code>{check.action && <em>{ACTION_COPY[check.action] || check.action}</em>}</span>
                </div>
                {check.ok && warnings.length === 0 && (
                  <div className="ob-inspector__clear">
                    <Icon name="sparkle" size={17} />
                    <div>
                      <strong>{check.budget ? "结构、常驻预算与格式全部通过" : "结构、格式与目标路径全部通过"}</strong>
                      <p>
                        {check.budget
                          ? "没有任何需要处理的问题。现在可以提交 PR，等待同伴评审。"
                          : form.activation === "matching"
                            ? "项目触发方式不占常驻预算；目录命中时才会追加注入。现在可以提交 PR，等待同伴评审。"
                            : "手动按需方式不占常驻预算；Agent 需要时通过 onboard_get 加载。现在可以提交 PR，等待同伴评审。"}
                      </p>
                    </div>
                  </div>
                )}
                {check.budget && (
                  <div className={cx("ob-inspector__budget", check.budget.selfIncluded && check.budget.evicted.length === 0 ? "is-ok" : "is-bad")}>
                    <div className="ob-inspector__budgethead">
                      <span><Icon name="shield" size={13} />常驻预算模拟</span>
                      <em>
                        {!check.budget.selfIncluded
                          ? "本规则放不进常驻预算"
                          : check.budget.evicted.length
                            ? "会挤出已有规则"
                            : "可纳入常驻注入"}
                      </em>
                    </div>
                    <div className="ob-inspector__budgetnums">
                      <span className="ob-inspector__budgetnum">注入前 <strong>{check.budget.baselineChars}</strong> 字符</span>
                      <span className="ob-inspector__budgetarrow" aria-hidden="true">→</span>
                      <span className="ob-inspector__budgetnum">加入后 <strong>{check.budget.chars}</strong> <span className="ob-inspector__budgetcap">/ {check.budget.maxChars} 字符</span></span>
                      <span className="ob-inspector__budgetpill">已纳入 {check.budget.included.length} 条</span>
                    </div>
                    {check.budget.evicted.length > 0 && (
                      <p>会被挤出的已有规则：{check.budget.evicted.map((id) => `「${id}」`).join("、")}</p>
                    )}
                  </div>
                )}
                {errors.length > 0 && (
                  <div className="ob-inspector__block is-error">
                    <h4><Icon name="alert" size={14} />阻塞错误 <span>{errors.length}</span></h4>
                    <ul>
                      {errors.map((entry, index) => (
                        <li key={index}><span className="ob-inspector__fieldtag">{FIELD_LABELS[entry.field] || entry.field || "整体"}</span><span>{entry.message}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
                {warnings.length > 0 && (
                  <div className="ob-inspector__block is-warn">
                    <h4><Icon name="info" size={14} />优化提醒 <span>{warnings.length}</span></h4>
                    <ul>
                      {warnings.map((entry, index) => (
                        <li key={index}><span className="ob-inspector__fieldtag">{FIELD_LABELS[entry.field] || entry.field || "整体"}</span><span>{entry.message}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div className="ob-inspector__idle">
                <div>
                  <strong>{staleCheck ? "上次校验结果已不适用于当前草稿" : "还没有校验结果"}</strong>
                  <p>
                    {staleCheck
                      ? "内容在最近一次校验后发生了变化。点「重新校验」确认最新版本；或直接点右上角「提交 PR」，宿主会先保存并校验。"
                      : "点「运行校验」检查必填项、ID 冲突、预算与正文格式；也可以直接点右上角「提交 PR」，宿主会先保存并校验，再让你填写 PR 说明。"}
                  </p>
                </div>
                <div className="ob-inspector__idlefacts">
                  <span><Icon name="check" size={13} />必填项与格式</span>
                  <span><Icon name="shield" size={13} />常驻规则预算</span>
                  <span><Icon name="gitPull" size={13} />ID 冲突与重命名</span>
                  <span><Icon name="file" size={13} />正文 H1 与长度</span>
                </div>
              </div>
            )}
          </section>

        </section>
      )}

      {deleteDialogOpen && portalTarget && createPortal((
        <div className="ob-amodal" data-ob-layer="authoring-delete">
          <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeDeleteDialog} />
          <div
            ref={deleteDialogRef}
            className="ob-amodal__dialog ob-amodal__dialog--confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="authoring-delete-title"
            aria-describedby="authoring-delete-desc"
            tabIndex={-1}
          >
            <header className="ob-amodal__head">
              <span className="ob-amodal__glyph is-danger"><Icon name="alert" size={20} /></span>
              <div className="ob-amodal__title">
                <div className="ob-card__kicker">DELETE DRAFT / 移除草稿</div>
                <h3 id="authoring-delete-title">删除这篇草稿？</h3>
              </div>
              <button type="button" className="ob-iconbtn" aria-label="关闭删除确认" onClick={closeDeleteDialog} disabled={Boolean(busy)}>
                <Icon name="close" size={16} />
              </button>
            </header>
            <p id="authoring-delete-desc" className="ob-amodal__desc">
              本地草稿会从草稿箱移除，无法恢复。
              {pr?.state === "open" ? `GitHub 上已创建的 PR #${pr.number} 不会被关闭或删除。` : pr?.state === "merged" ? "已合并的规范不受影响。" : ""}
            </p>
            <div className="ob-amodal__actions">
              <button ref={deleteKeepRef} type="button" className="ob-btn ob-btn--outline" onClick={closeDeleteDialog} disabled={Boolean(busy)}>保留草稿</button>
              <button type="button" className="ob-btn ob-btn--danger" onClick={confirmDelete} disabled={Boolean(busy)}>
                <Icon name="trash" size={15} />{busy === "delete" ? "删除中…" : "确认删除"}
              </button>
            </div>
          </div>
        </div>
      ), portalTarget)}

      {submitDialogOpen && portalTarget && createPortal((
        <div className="ob-amodal" data-ob-layer="authoring-submit">
          <div className="ob-amodal__scrim" aria-hidden="true" onClick={closeSubmitDialog} />
          <div
            ref={submitRef}
            className="ob-amodal__dialog ob-submitbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="authoring-pr-dialog-title"
            aria-describedby="authoring-pr-dialog-desc"
            tabIndex={-1}
          >
            <div className="ob-submitbox__head">
              <span className="ob-submitbox__glyph"><Icon name="gitPull" size={20} /></span>
              <div className="ob-submitbox__copy">
                <div className="ob-card__kicker">OPEN A PULL REQUEST / 发起评审</div>
                <h3 id="authoring-pr-dialog-title">把这篇规范交给同伴评审</h3>
                <p id="authoring-pr-dialog-desc">提交后会在 <code>{repoLabel}</code> 上创建分支并打开 PR；不会直接写入 <code>main</code>。</p>
              </div>
              <button type="button" className="ob-iconbtn" aria-label="关闭 PR 表单" onClick={closeSubmitDialog} disabled={Boolean(busy)}>
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="ob-submitbox__grid">
              <div className="ob-field">
                <label className="ob-field__label" htmlFor="ob-pr-title">PR 标题 <span>给评审者的第一印象</span></label>
                <input
                  ref={prTitleRef}
                  id="ob-pr-title"
                  type="text"
                  className="ob-input"
                  maxLength={160}
                  value={submitTitle}
                  disabled={Boolean(busy)}
                  onChange={(event) => setSubmitTitle(event.target.value)}
                  placeholder={defaultProposalTitle(activeDraft, checkFresh ? check?.action : null)}
                />
              </div>
              <div className="ob-field">
                <label className="ob-field__label" htmlFor="ob-pr-desc">给评审者的话 <span>为什么需要它？期待怎样的反馈？</span></label>
                <textarea
                  id="ob-pr-desc"
                  className="ob-input ob-textarea"
                  rows={3}
                  maxLength={3000}
                  value={submitDescription}
                  disabled={Boolean(busy)}
                  onChange={(event) => setSubmitDescription(event.target.value)}
                  placeholder="例如：这次线上事故暴露了发布前检查的缺口；请重点评审「验收清单」是否足够具体。"
                />
              </div>
            </div>
            <div className="ob-submitbox__receipt">
              <div><Icon name="file" size={14} /><span>目标文件</span><code>{checkFresh && check?.targetPath ? check.targetPath : targetPreview}</code><em>{actionPreview}</em></div>
              <div><Icon name="shield" size={14} /><span>发布路径</span><span>保存 → 校验 → 新分支 → Pull Request → 同伴评审 → 合并 → 下一轮同步生效</span></div>
            </div>
            <div className="ob-submitbox__actions">
              <button type="button" className="ob-btn ob-btn--ghost" onClick={closeSubmitDialog} disabled={Boolean(busy)}>再检查一下</button>
              <button type="button" className="ob-btn ob-btn--mint" onClick={confirmSubmit} disabled={Boolean(busy)}>
                <Icon name="send" size={15} />{busy === "submit" ? "正在创建 PR…" : "确认创建 Pull Request"}
              </button>
            </div>
          </div>
        </div>
      ), portalTarget)}
    </div>
  );
}
