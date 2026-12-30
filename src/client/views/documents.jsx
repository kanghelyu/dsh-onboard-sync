import React, { memo, useEffect, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { countUnit, getLanguage, t } from "../i18n.js";
import { shortSha } from "../ui.jsx";

const DOCUMENT_ERROR_CODES = new Set([
  "invalid_source", "duplicate", "source_limit", "disabled", "revision_changed",
  "auth", "not_found", "rate_limit", "network", "aborted", "not_private",
  "repository_mismatch", "invalid_response", "truncated", "too_large", "empty", "storage"
]);

export function isDocumentErrorCode(code) {
  return typeof code === "string" && DOCUMENT_ERROR_CODES.has(code);
}

// Never echo a transport error, remote URL or repository response into the UI.
export function documentProblem(error) {
  const code = typeof error === "string" ? error : error?.message || error?.code;
  switch (code) {
    case "invalid_source": return t("请检查仓库名和分支名。仓库格式为 owner/name，不要填写网址。");
    case "duplicate": return t("这个文档仓库已添加。请直接在仓库菜单切换。");
    case "source_limit": return t("已达到文档仓库上限。");
    case "disabled": return t("此仓库已停用，请先启用。");
    case "revision_changed": return t("文档版本已变化，请从列表重新打开。");
    case "auth": return t("无法访问仓库。请检查 GitHub 登录状态和读取权限。");
    case "not_found": return t("未找到仓库、分支或文件。请检查名称和读取权限。");
    case "rate_limit": return t("GitHub 请求已达上限，请稍后刷新。");
    case "network": return t("无法连接 GitHub，请检查网络后刷新。");
    case "aborted": return t("文档同步已中断，请重新刷新。");
    case "not_private": return t("只能添加私有 GitHub 仓库。");
    case "repository_mismatch": return t("GitHub 返回的仓库与配置不符。请核对所有者和仓库名，包括大小写。");
    case "invalid_response": return t("无法验证 GitHub 返回的文档，请稍后刷新。");
    case "truncated": return t("GitHub 返回的文件列表不完整，请改用较小的仓库。");
    case "too_large": return t("文档数量或大小超出上限，请缩小仓库或文件。");
    case "empty": return t("这个分支中没有可读取的 Markdown 文档。");
    case "storage": return t("无法访问本地文档缓存，请检查磁盘空间和权限。");
    default: return t("文档操作失败。请检查连接后再试。");
  }
}

function sourceKey({ repository, branch }) {
  return `${repository}@${branch}`;
}

function sourceStatus(source) {
  if (!source.enabled) return ["neutral", t("已停用")];
  if (source.syncing) return ["cyan", t("同步中…")];
  if (source.error) return source.revision && source.files.length
    ? ["amber", t("缓存可能已过期")] : ["rose", t("同步异常")];
  return source.revision ? ["mint", t("已同步")] : ["neutral", t("请刷新以验证访问权限")];
}

function SourceInfo({ source, detailed }) {
  const [tone, label] = sourceStatus(source);
  const count = source.files.length;
  return <div className="ob-docs__info">
    <div className="ob-docs__line">
      <strong><bdi>{source.repository}</bdi></strong>
      <span className={`ob-badge ob-badge--${tone}`}>{label}</span>
    </div>
    <div className="ob-docs__meta">
      <bdi>{source.branch}</bdi>
      {source.revision && <code title={source.revision}>rev {shortSha(source.revision, 10)}</code>}
      {source.revision && <span>{count}{countUnit(count, " 篇文档", "document", "documents")}</span>}
      {detailed && source.checkedAt && <time dateTime={source.checkedAt}>{t("上次检查：{{v0}}", {
        v0: new Date(source.checkedAt).toLocaleString(getLanguage() === "zh" ? "zh-CN" : "en")
      })}</time>}
    </div>
  </div>;
}

function Unsupported() {
  return <p className="ob-docs__note" role="status">{t("当前宿主不支持文档库。请升级同频插件并重新加载页面。")}</p>;
}

function Progress({ label }) {
  return <div className="ob-docs__progress" role="status">
    {label}<progress aria-label={label} />
  </div>;
}

// This component only mounts after an explicit file selection. The caller keys
// it by snapshot and file; discarded reads cannot populate a different preview.
function Reader({ call, repository, branch, revision, path, onClose }) {
  const heading = useRef(null);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    heading.current?.focus();
    call("documentRead", { request: { repository, branch, revision, path } }).then(response => {
      if (!current) return;
      if (response?.revision !== revision || response?.path !== path || typeof response?.text !== "string") {
        setResult({ error: documentProblem("revision_changed") });
      } else {
        setResult({ text: response.text });
      }
    }, error => {
      if (current) setResult({ error: documentProblem(error) });
    });
    return () => { current = false; };
  }, [call, repository, branch, revision, path, attempt]);

  return <section className="ob-docs__reader" aria-label={t("纯文本预览")}>
    <div className="ob-docs__row">
      <h3 ref={heading} tabIndex={-1}><bdi>{path}</bdi></h3>
      <button type="button" className="ob-iconbtn" aria-label={t("关闭文档")} onClick={onClose}><Icon name="close" size={16} /></button>
    </div>
    {!result ? <Progress label={t("正在读取文档…")} /> : result.error ?
      <div className="ob-docs__notice" role="alert">{result.error}
        <button type="button" className="ob-btn ob-btn--sm" onClick={() => { setResult(null); setAttempt(value => value + 1); }}>{t("重试")}</button>
      </div> : result.text ? <pre tabIndex={0} aria-label={t("纯文本预览")}>{result.text}</pre> :
        <p className="ob-docs__note" role="status">{t("这个文档是空的。")}</p>}
  </section>;
}

function Browser({ source, call }) {
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState(null);
  const trigger = useRef(null);
  const filter = useRef(null);
  const { repository, branch, revision, files } = source;
  const needle = query.trim().toLowerCase();
  const matches = files.filter(file => file.path.toLowerCase().includes(needle));
  const current = selection?.revision === revision && files.some(file => file.path === selection.path && file.sha === selection.sha);
  function close() {
    setSelection(null);
    (trigger.current?.isConnected ? trigger.current : filter.current)?.focus();
  }
  return <div className="ob-docs__browser">
    <div>
      <div className="ob-docs__filter">
        <input ref={filter} type="search" value={query} onChange={event => setQuery(event.target.value)}
          aria-label={t("筛选文档路径")} placeholder={t("筛选文档路径")} autoComplete="off" spellCheck={false} />
        <span role="status">{matches.length} / {files.length}</span>
      </div>
      {!matches.length ? <p className="ob-docs__note">{t("没有找到匹配项")}</p> :
        <ul className="ob-docs__files" aria-label={t("文档列表")}>
          {matches.map(file => <li key={file.path}>
            <button type="button" aria-current={current && selection.path === file.path ? "true" : undefined} onClick={event => {
              trigger.current = event.currentTarget;
              setSelection({ path: file.path, sha: file.sha, revision });
            }}>
              <Icon name="file" size={14} /><bdi>{file.path}</bdi>
              <small>{file.size < 1024 ? `${file.size} B` : `${(file.size / 1024).toFixed(1)} KiB`}</small>
            </button>
          </li>)}
        </ul>}
    </div>
    {current ? <Reader key={`${revision}:${selection.path}:${selection.sha}`} call={call} repository={repository} branch={branch}
      revision={revision} path={selection.path} onClose={close} /> :
      <p className="ob-docs__placeholder" role="status">{selection ? documentProblem("revision_changed") : t("选择文档以查看纯文本。链接和图片不会加载。")}</p>}
  </div>;
}

// A documents workspace contains exactly one repository lens. Opening it shows
// that repository's markdown browser immediately: adding or switching sources
// belongs to the top repository menu, not to a management console inside the
// document lens. There are deliberately no standard, draft, history or recipe
// controls here.
function SourceCard({ source, call, busy, pending, refresh, failure }) {
  const [expanded, setExpanded] = useState(true);
  const name = sourceKey(source);
  const working = pending || source.syncing;
  const refreshing = busy || source.syncing;
  const readable = source.enabled && source.revision && source.files.length > 0;
  return <article className="ob-card ob-docs__source" aria-label={name}>
    <div className="ob-docs__row">
      <SourceInfo source={source} detailed />
      <div className="ob-docs__actions" role="group" aria-label={name}>
        {readable && <button type="button" className="ob-btn ob-btn--sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <Icon name="file" size={14} />{expanded ? t("收起文档") : t("浏览文档")}
        </button>}
        <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" disabled={refreshing} onClick={() => refresh(source)}>
          <Icon name="refresh" size={13} className={working ? "ob-spin" : ""} />{t("刷新")}
        </button>
      </div>
    </div>
    {working && <Progress label={source.syncing || pending === "refresh" ? t("同步中…") : t("正在更新文档仓库…")} />}
    {failure ? <p className="ob-docs__notice" role="alert">{failure}</p> :
      source.enabled && source.error && <p className="ob-docs__notice" role="status">{documentProblem(source.error)}</p>}
    {!readable && !working && !failure && !(source.enabled && source.error) &&
      <p className="ob-docs__note" role="status">{t("这个仓库还没有可读的 Markdown。请点「刷新」重试，或检查当前分支。")}</p>}
    {readable && expanded && <Browser source={source} call={call} />}
  </article>;
}

export const DocumentsView = memo(function DocumentsView({ sources, storageError, call, mutate, pushToast }) {
  const [pending, setPending] = useState(null);
  const [failure, setFailure] = useState(null);
  const supported = Array.isArray(sources);
  async function refresh(source) {
    if (pending) return;
    const request = { action: "refresh", repository: source.repository, branch: source.branch };
    const key = sourceKey(source);
    setFailure(null);
    setPending({ key, action: "refresh" });
    try {
      const snapshot = await mutate(() => call("documentSource", { request }));
      const updated = snapshot?.documentSources?.find(item => item.repository.toLowerCase() === source.repository.toLowerCase() && item.branch === source.branch);
      if (updated?.error && updated.enabled) {
        pushToast({ kind: "error", title: t("同步异常"), message: documentProblem(updated.error) });
      } else {
        pushToast({ kind: "success", title: t("文档仓库已刷新"), message: sourceKey(source) });
      }
    } catch (error) {
      setFailure({ key, message: documentProblem(error) });
    } finally {
      setPending(null);
    }
  }
  return <div className="ob-page ob-docs" data-ob-documents="readonly">
    <header className="ob-pagehead">
      <div>
        <h1>{t("文档库")}</h1>
        <p>{t("只读浏览当前文档仓库里的 Markdown。规范、草稿、历史与配方不会出现在这个工作区。")}</p>
      </div>
      <div className="ob-pagehead__side">
        <div className="ob-statuspill is-mint">
          <span className="ob-status-dot is-mint" />
          {t("只读模式")}
        </div>
        <div className="ob-pagehead__count-sub">{t("在顶部仓库菜单添加或切换文档仓库")}</div>
      </div>
    </header>
    {storageError ? <p className="ob-docs__notice" role="alert">{documentProblem(storageError)}</p> : !supported ? <Unsupported /> : <>
      {sources.length === 0 && <section className="ob-card ob-docs__empty">
        <div className="ob-docs__row">
          <h2 className="ob-card__title"><Icon name="file" size={15} />{t("这个文档仓库还没有可读文档")}</h2>
          <span className="ob-docs__note">{t("尚无本地缓存")}</span>
        </div>
        <p className="ob-docs__note">{t("正在同步当前文档仓库，或这个仓库里暂时没有 Markdown 文件。稍候片刻，或点击顶部「立即同步」重试。")}</p>
      </section>}
      {sources.map(source => <SourceCard key={sourceKey(source)} source={source} call={call}
        busy={!!pending} pending={pending?.key === sourceKey(source) ? pending.action : null}
        refresh={refresh} failure={failure?.key === sourceKey(source) ? failure.message : ""} />)}
    </>}
  </div>;
});
