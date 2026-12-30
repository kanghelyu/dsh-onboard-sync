import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { cx } from "../ui.jsx";
import { t } from "../i18n.js";

function repoName(repository) {
  const owner = repository?.owner || "—";
  const repo = repository?.repo || "—";
  return `${owner}/${repo}`;
}

function repoKindLabel(entry) {
  if (entry.kind === "documents") return t("文档仓库");
  return entry.primary ? t("主规范仓库") : t("规范仓库");
}

function splitRepositoryInput(value) {
  const trimmed = String(value || "").trim();
  const hash = trimmed.indexOf("#");
  if (hash < 0) return { repository: trimmed, branch: "" };
  return { repository: trimmed.slice(0, hash).trim(), branch: trimmed.slice(hash + 1).trim() };
}

/**
 * Repository workspace switcher.
 *
 * Each entry is a complete Onboard workspace, not a filter over a shared
 * snapshot: switching swaps the repository, standards, documents, history,
 * drafts, recipes and insights together. The menu also accepts a GitHub
 * `owner/repo` (optionally `owner/repo#ref`) to add another standards repo or
 * a read-only documents repo.
 */
export function RepoSwitcher({
  data,
  busy = false,
  onSwitch,
  onAdd,
  onBrowse,
  triggerRef: externalTriggerRef
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [addKind, setAddKind] = useState("standards");
  const rootRef = useRef(null);
  const localTriggerRef = useRef(null);
  const triggerRef = externalTriggerRef || localTriggerRef;
  const inputRef = useRef(null);
  const repository = data?.repository || {};
  const workspaceKind = data?.workspaceKind || repository.kind || "standards";
  const currentLabel = repoName(repository);
  const repositories = Array.isArray(data?.repositories) && data.repositories.length ? data.repositories : [{
    key: currentLabel.toLowerCase(),
    repository,
    kind: workspaceKind,
    primary: true,
    active: true
  }];
  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [open]);
  function toggle() {
    if (busy) return;
    setOpen(value => !value);
    setDraft("");
    setAddKind("standards");
  }
  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }
  async function choose(entry) {
    if (busy) return;
    if (entry.active) {
      setOpen(false);
      return;
    }
    const result = await onSwitch?.(entry.key);
    if (result) setOpen(false);
  }
  function browse() {
    if (busy) return;
    setOpen(false);
    setDraft("");
    onBrowse?.();
  }
  async function add(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value || busy) return;
    let result;
    if (addKind === "documents") {
      const parsed = splitRepositoryInput(value);
      if (!parsed.repository) return;
      result = await onAdd?.(parsed.repository, "documents", parsed.branch || undefined);
    } else {
      result = await onAdd?.(value, "standards");
    }
    if (result) {
      setDraft("");
      setOpen(false);
    }
  }
  return <div ref={rootRef} className={cx("ob-reposwitch", open && "is-open")} onKeyDown={handleKeyDown}>
      <button ref={triggerRef} type="button" className="ob-reposwitch__trigger" aria-haspopup="menu" aria-expanded={open} aria-controls="repo-workspace-popover" onClick={toggle} disabled={busy} title={t("切换仓库工作区 · 当前 {{v0}}", {
      v0: currentLabel
    })} data-ob-repo-trigger>
        <span className="ob-reposwitch__icon"><Icon name={workspaceKind === "documents" ? "file" : "repo"} size={15} /></span>
        <span className="ob-reposwitch__copy">
          <small>{t("当前仓库")}</small>
          <strong>{currentLabel}</strong>
        </span>
        <span className={cx("ob-reposwitch__kind", workspaceKind === "documents" && "is-doc")}>{workspaceKind === "documents" ? t("文档") : t("规范")}</span>
        <Icon name="chevronDown" size={13} className={cx("ob-reposwitch__chev", open && "is-open")} />
      </button>

      {open && <div className="ob-reposwitch__menu" id="repo-workspace-popover" role="menu" aria-label={t("仓库工作区")}>
          <div className="ob-reposwitch__head">
            <span className="ob-reposwitch__headtitle"><Icon name="layers" size={13} />{t("仓库工作区")}</span>
            <small>{t("切换后只显示该仓库的内容")}</small>
          </div>

          {typeof onBrowse === "function" && <button type="button" role="menuitem" className="ob-reposwitch__browse" disabled={busy} onClick={browse} data-ob-repo-browse>
              <span className="ob-reposwitch__browseicon"><Icon name="search" size={14} /></span>
              <span className="ob-reposwitch__browsecopy">
                <strong>{t("浏览我的全部 GitHub 仓库")}</strong>
                <small>{t("搜索并选择仓库；缺少规范时先检查，再由你确认是否生成")}</small>
              </span>
              <span className="ob-reposwitch__browsearrow"><Icon name="chevronRight" size={13} /></span>
            </button>}

          <div className="ob-reposwitch__list" role="group" aria-label={t("已接入的仓库")}>
            {repositories.map(entry => {
            const name = repoName(entry.repository);
            const active = Boolean(entry.active);
            const ref = entry.repository?.ref && entry.repository.ref !== "auto" ? entry.repository.ref : "";
            return <button key={entry.key} type="button" role="menuitemradio" aria-checked={active} className={cx("ob-reposwitch__item", active && "is-active")} disabled={busy} onClick={() => choose(entry)} title={`${name}${ref ? `#${ref}` : ""}`} data-ob-repo-key={entry.key}>
                  <span className="ob-reposwitch__itemicon"><Icon name={entry.kind === "documents" ? "file" : "repo"} size={14} /></span>
                  <span className="ob-reposwitch__itemcopy">
                    <strong>{name}</strong>
                    <small>{repoKindLabel(entry)}{ref ? ` · ${ref}` : ""}{active ? ` · ${t("当前")}` : ""}</small>
                  </span>
                  <span className="ob-reposwitch__mark">
                    <Icon name={active ? "check" : "chevronRight"} size={13} />
                  </span>
                </button>;
          })}
          </div>

          <form className="ob-reposwitch__add" onSubmit={add}>
            <div className="ob-reposwitch__addlabel"><Icon name="plus" size={12} />{t("接入另一个仓库")}</div>
            <div className="ob-reposwitch__kinds" role="radiogroup" aria-label={t("仓库类型")}>
              <button type="button" role="radio" aria-checked={addKind === "standards"} className={cx("ob-reposwitch__kindbtn", addKind === "standards" && "is-active")} disabled={busy} onClick={() => setAddKind("standards")} data-ob-add-kind="standards">
                <Icon name="repo" size={12} />{t("规范仓库")}
              </button>
              <button type="button" role="radio" aria-checked={addKind === "documents"} className={cx("ob-reposwitch__kindbtn", "is-doc", addKind === "documents" && "is-active")} disabled={busy} onClick={() => setAddKind("documents")} data-ob-add-kind="documents">
                <Icon name="file" size={12} />{t("文档仓库")}
              </button>
            </div>
            <div className="ob-reposwitch__addrow">
              <input ref={inputRef} type="text" className="ob-reposwitch__input" value={draft} onChange={event => setDraft(event.target.value)} placeholder={addKind === "documents" ? "owner/repo（文档）或 owner/repo#分支" : "owner/repo 或 owner/repo#分支"} aria-label={t("新仓库地址")} autoComplete="off" spellCheck={false} autoCapitalize="off" disabled={busy} data-ob-repo-input />
              <button type="submit" className="ob-btn ob-btn--sm ob-btn--mint ob-reposwitch__addbtn" disabled={busy || !draft.trim()} data-ob-repo-submit>
                <Icon name={busy ? "refresh" : "arrowRight"} size={13} className={busy ? "ob-spin" : ""} />
                {busy ? t("正在打开") : t("添加并切换")}
              </button>
            </div>
            <small className="ob-reposwitch__hint">{addKind === "documents"
              ? t("填写 GitHub 文档仓库，例如 your-name/your-docs；带 #分支 可指定版本。仅读取 Markdown，不自动注入会话。")
              : t("填写 GitHub 仓库地址，例如 kanghelyu/dsh-onboard-sync-standards；带 #分支 可固定版本。")}</small>
          </form>

          <div className="ob-reposwitch__foot">
            <Icon name="shield" size={12} />
            <span>{t("每个仓库独立保存规范、文档、草稿、历史与配方，互不混用。")}</span>
          </div>
        </div>}
    </div>;
}
