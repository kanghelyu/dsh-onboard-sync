import React from "react";
import { Icon } from "../icons.jsx";
import { countUnit, getLanguage, t } from "../i18n.js";
import { formatRelative, shortSha } from "../ui.jsx";

// Documents workspaces have their own read-only settings surface. They must
// never mount the standards SettingsView: its cadence, injection budgets,
// standard tool list, overrides and standards-repository editor belong to the
// standards workspace, not to this repository.
function sourceStatus(source) {
  if (source.enabled === false) return ["neutral", t("已停用")];
  if (source.syncing) return ["cyan", t("同步中…")];
  if (source.error) {
    return source.revision && Array.isArray(source.files) && source.files.length
      ? ["amber", t("缓存可能已过期")]
      : ["rose", t("同步异常")];
  }
  return source.revision ? ["mint", t("已同步")] : ["neutral", t("请刷新以验证访问权限")];
}

function formatDate(value) {
  if (!value) return "—";
  const time = new Date(value);
  if (!Number.isFinite(time.getTime())) return "—";
  return time.toLocaleString(getLanguage() === "zh" ? "zh-CN" : "en");
}

function sourceKey(source) {
  return `${source.repository || ""}@${source.branch || "main"}`;
}

export function DocumentSettingsView({ data, now, navigate, refresh, refreshing }) {
  const sources = Array.isArray(data.documentSources) ? data.documentSources : [];
  const storageError = data.documentStorageError;
  const storage = data.storage || {};
  const status = data.status || {};
  const repository = data.repository || {};
  const busy = Boolean(refreshing) || Boolean(status.syncing);
  const pluginVersion = data.version || "11.5.1";
  const checked = sources.map(source => source.checkedAt).filter(Boolean).sort().at(-1) || null;
  return <div className="ob-page ob-settings" data-ob-doc-settings>
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />PREFERENCES <span className="ob-eyebrow__slash">/</span>{t(" 设置")}</div>
          <h1 className="ob-pagehead__title">{t("设置")}</h1>
          <p className="ob-pagehead__desc">{t("当前只读文档仓库的本机设置。这里只显示这个仓库的文档缓存与访问信息。")}</p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-statuspill is-mint">
            <span className="ob-status-dot is-mint" />
            {t("只读模式")}
          </div>
          <div className="ob-pagehead__count-sub">Onboard Sync v{pluginVersion}{t(" · 配置只存本机")}</div>
        </div>
      </header>

      <div className="ob-settings-grid">
        <div className="ob-settings-main">
          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-cyan"><Icon name="file" size={19} /></span>
              <div>
                <h2>{t("当前文档仓库")}</h2>
                <p>{t("只读同步私有 GitHub 仓库中的 Markdown 文件。文档不属于团队规范，不会自动注入会话。")}</p>
              </div>
            </div>
            {storageError ? <p className="ob-docs__notice" role="alert">{t("无法读取文档缓存，请查看文档库。")}</p> : sources.length === 0 ? <p className="ob-docs__note">{t("尚未添加文档仓库。文档不会作为团队规范自动注入。")}</p> : sources.map(source => {
              const [tone, label] = sourceStatus(source);
              const files = Array.isArray(source.files) ? source.files.length : 0;
              return <div className="ob-setrow ob-setrow--split" key={sourceKey(source)}>
                  <div className="ob-setrow__label">
                    <strong><bdi>{source.repository || "—"}</bdi><span className={`ob-badge ob-badge--${tone}`}>{label}</span></strong>
                    <span>
                      {t("分支：")}<bdi>{source.branch || "—"}</bdi>
                      {source.revision ? <>{` · rev ${shortSha(source.revision, 10)}`}</> : null}
                      {` · ${files}${countUnit(files, " 篇文档", "document", "documents")}`}
                    </span>
                  </div>
                  <div className="ob-setrow__actions">
                    <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => navigate("documents")}>
                      <Icon name="file" size={14} />{t("浏览文档")}<Icon name="arrowRight" size={13} />
                    </button>
                  </div>
                </div>;
            })}
            {!storageError && sources.length > 0 && <div className="ob-data-path">
                <span>{t("上次检查")}</span>
                <code>{formatDate(checked)}</code>
                <span>{t("数据目录")}</span>
                <code title={storage.dataDir}>{storage.dataDir || "—"}</code>
                <span>{t("状态文件")}</span>
                <code title={storage.statePath}>{storage.statePath || "—"}</code>
              </div>}
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-mint"><Icon name="refresh" size={19} /></span>
              <div>
                <h2>{t("刷新与缓存")}</h2>
                <p>{t("当前展示的一切都来自这个只读文档仓库；它的缓存独立于其他仓库。")}</p>
              </div>
            </div>
            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label">
                <strong>{t("刷新当前文档仓库的缓存")}</strong>
                <span>{t("只重新拉取这个文档仓库；其他仓库和团队规范不会参与。")}</span>
              </div>
              <div className="ob-setrow__actions">
                <button type="button" className="ob-btn ob-btn--primary ob-btn--sm" onClick={refresh} disabled={busy}>
                  {busy ? <span className="ob-btn__spinner" /> : <Icon name="refresh" size={14} className={busy ? "ob-spin" : ""} />}
                  {busy ? t("正在刷新文档") : t("立即同步")}
                </button>
              </div>
            </div>
            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label">
                <strong>{t("上次检查")}</strong>
                <span>{checked ? `${formatDate(checked)} · ${formatRelative(checked, now)}` : t("尚未同步")}</span>
              </div>
              <div className="ob-setrow__actions">
                <span className="ob-setcard__label">{t("当前仓库")}</span>
                <code className="ob-doc-settings__key"><bdi>{repository.owner || "—"}/{repository.repo || "—"}</bdi></code>
              </div>
            </div>
          </section>
        </div>

        <aside className="ob-settings-side">
          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-amber"><Icon name="lock" size={19} /></span>
              <div><h2>{t("只读与隐私")}</h2><p>{t("私有仓库通过只读令牌访问；凭证只驻留进程内存。")}</p></div>
            </div>
            <ul className="ob-privacy">
              <li><Icon name="check" size={14} /><span>{t("只读令牌来自环境变量或本机 gh CLI，不写入配置；插件不会向 GitHub 写入内容。")}</span></li>
              <li><Icon name="check" size={14} /><span>{t("启用后，文档会缓存在本机。所有共享此插件数据目录的 Agent 均可按需读取，包括其他配置下的 Agent；每个仓库的缓存彼此独立。")}</span></li>
              <li><Icon name="check" size={14} /><span>{t("只读取当前文档仓库中的 Markdown 文件；这个只读工作区不运行团队规范注入。")}</span></li>
            </ul>
          </section>

          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-cyan"><Icon name="file" size={19} /></span>
              <div><h2>{t("管理当前仓库的文档")}</h2><p>{t("浏览、筛选并纯文本阅读当前文档仓库里的 Markdown。")}</p></div>
            </div>
            <div className="ob-setrow__actions">
              <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => navigate("documents")}>
                <Icon name="file" size={14} />{t("打开文档库")}<Icon name="arrowRight" size={13} />
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>;
}
