import React, { useMemo } from "react";
import { Icon } from "../icons.jsx";
import { EmptyState, LaneLegend, PromptMeter, cx, errorHint, formatChars, formatCountdown, formatDateTime, formatRelative, pct, refLabel, shortSha, syncInfo } from "../ui.jsx";
import { countUnit, t } from "../i18n.js";
import { activityDetailHint, activityMessage } from "../activity-i18n.js";
import { DocumentSummary } from "./documents.jsx";
function basename(path) {
  const parts = String(path || "").split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || t("工作区");
}
function activityDetailText(event) {
  const detail = event?.detail;
  if (!detail) return "";
  if (typeof detail === "string") return detail;
  if (typeof detail !== "object") return "";
  if (Array.isArray(detail.added) || Array.isArray(detail.updated) || Array.isArray(detail.removed)) {
    const parts = [];
    if (detail.added?.length) parts.push(t("新增 {{v0}} 条", {
      v0: detail.added.length
    }));
    if (detail.updated?.length) parts.push(t("更新 {{v0}} 条", {
      v0: detail.updated.length
    }));
    if (detail.removed?.length) parts.push(t("移除 {{v0}} 条", {
      v0: detail.removed.length
    }));
    return parts.join(" · ") || (detail.baseline ? t("已建立初始基线，后续将只展示增量") : t("远端内容与本地一致"));
  }
  if (typeof detail.hint === "string") return activityDetailHint(event);
  if (typeof detail.message === "string") return activityMessage({ message: detail.message });
  if ("override" in detail) return detail.override ? t("已写入本地覆盖") : t("已恢复仓库默认");
  return "";
}
export function OverviewView({
  data,
  now,
  navigate,
  refresh,
  refreshing
}) {
  const {
    settings,
    status,
    repository,
    injection,
    counts,
    standards,
    activity,
    manifest
  } = data;
  const recipe = data.recipe || {};
  const recipeActive = Boolean(recipe.applied && recipe.effectiveCounts);
  // The three injection stats describe what is actually assembled into the
  // prompt right now. With an active recipe they must follow its overlay; the
  // standards library total stays global because tools still read it all.
  const viewCounts = recipeActive ? recipe.effectiveCounts : counts;
  const info = syncInfo(data);
  const paused = Boolean(settings.paused);
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? nextAt - now : null;
  const hasSchedule = Boolean(nextAt) && !paused && !status.syncing;
  const syncing = Boolean(status.syncing) || refreshing;
  const recent = useMemo(() => [...(activity || [])].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5), [activity]);
  const residentChars = injection?.resident?.chars ?? 0;
  const residentMax = recipeActive ? recipe.maxChars : settings.injection.maxChars;
  const primarySession = injection?.activeSessions?.[0] || null;
  const contextualChars = primarySession?.contextual?.chars ?? 0;
  const contextualMax = recipeActive ? recipe.contextualMaxChars : settings.injection.contextualMaxChars;
  const showWarn = data.warnings?.length > 0;
  const showError = status.state === "error" && status.error;
  const syncTone = info.tone === "rose" ? "is-err" : info.tone === "amber" ? "is-warn" : info.tone === "mint" ? "" : "is-idle";
  // Ring segments mirror the real lane distribution used by the injection
  // budget below. A recipe overlay changes these counts, so read viewCounts.
  const laneValues = [Math.max(0, Number(viewCounts.always) || 0), Math.max(0, Number(viewCounts.matching) || 0), Math.max(0, Number(viewCounts.manual) || 0)];
  const laneTotal = laneValues.reduce((sum, value) => sum + value, 0);
  const laneColors = ["#b1f7c9", "#78e3ee", "#ffd27d"];
  let laneCursor = 0;
  const laneStops = laneValues.map((value, index) => {
    const end = laneCursor + (laneTotal > 0 ? value / laneTotal * 100 : 0);
    const stop = `${laneColors[index]} ${laneCursor.toFixed(2)}% ${end.toFixed(2)}%`;
    laneCursor = end;
    return stop;
  });
  const laneRing = laneTotal > 0 ? `conic-gradient(${laneStops.join(", ")})` : "conic-gradient(rgba(255,255,255,.12) 0% 100%)";
  return <div className="ob-page ob-overview">
      <section className="ob-ovhero" aria-labelledby="ob-ovhero-title">
        <div className="ob-ovhero__copy">
          <span className="ob-ovhero__kicker"><i className="ob-ovhero__live" aria-hidden="true" />{t("团队标准")}<em aria-hidden="true">·</em>{t("实时同步")}</span>
          <h1 id="ob-ovhero-title">{t("让对的规范，刚好在场。")}</h1>
          <p className="ob-ovhero__lead">{t("团队标准从 GitHub 同步到每一次会话：该常驻的常驻，该命中的命中，其余按需检索。")}</p>
          <div className="ob-ovhero__actions">
            <button type="button" className="ob-ovhero__primary" onClick={() => navigate("standards")}>
              <Icon name="library" size={15} />{t("浏览规范")}<span className="ob-ovhero__count">{counts.total}</span><Icon name="arrowRight" size={14} />
            </button>
            <button type="button" className="ob-ovhero__ghost" onClick={() => navigate("recipes")}>
              <Icon name="layers" size={15} />{t("场景配方")}
            </button>
          </div>
        </div>
        <aside className="ob-ovhero__side" aria-label={t("分层分布")}>
          <div className="ob-ovhero__ring" style={{ background: laneRing }} aria-hidden="true">
            <div className="ob-ovhero__ringcore">
              <strong>{viewCounts.total ?? laneTotal}</strong>
              <span>{countUnit(viewCounts.total ?? laneTotal, " 条规范", "standard", "standards").trim()}</span>
            </div>
          </div>
          <ul className="ob-ovhero__legend">
            <li className={laneValues[0] === 0 ? "is-zero" : undefined}><i className="is-a" aria-hidden="true" />{t("常驻")}<b>{laneValues[0]}</b></li>
            <li className={laneValues[1] === 0 ? "is-zero" : undefined}><i className="is-b" aria-hidden="true" />{t("场景追加")}<b>{laneValues[1]}</b></li>
            <li className={laneValues[2] === 0 ? "is-zero" : undefined}><i className="is-c" aria-hidden="true" />{t("按需检索")}<b>{laneValues[2]}</b></li>
          </ul>
        </aside>
      </section>

      <section className="ob-syncbar" aria-label={t("主规范仓库")}>
        <div className="ob-syncbar__main">
          <span className={cx("ob-syncbar__dot", syncTone)} aria-hidden="true" />
          <div className="ob-syncbar__text">
            <div className="ob-syncbar__line">
              <strong>{t("主规范仓库")}</strong>
              <span role="status">{syncing ? t("正在从 GitHub 拉取最新规范…") : info.label}</span>
              {!syncing && <small>{t("上次同步 {{v0}} · 下次 {{v1}}", {
                v0: formatRelative(status.lastSuccessAt, now),
                v1: hasSchedule ? formatCountdown(remaining) : t("待定")
              })}</small>}
            </div>
            <div className="ob-syncbar__meta">
              <a className="ob-syncbar__repo" href={repository.url} target="_blank" rel="noreferrer noopener">
                <Icon name="github" size={13} /><bdi>{repository.owner}/{repository.repo}</bdi><span>· {refLabel(repository)}</span>
              </a>
              <span>rev <code>{status.revision ? shortSha(status.revision, 10) : "seed · local"}</code></span>
              <span>{counts.total}{countUnit(counts.total, " 条规范", "standard", "standards")}</span>
              {manifest?.version && <span>{t("规范集 v")}{manifest.version}</span>}
            </div>
          </div>
        </div>
        <div className="ob-syncbar__actions">
          <button type="button" className="ob-btn ob-btn--sm ob-btn--primary" onClick={refresh} disabled={refreshing || Boolean(status.syncing)}>
            <Icon name="refresh" size={14} className={syncing ? "ob-spin" : ""} />{syncing ? t("同步中…") : t("立即同步")}
          </button>
        </div>
      </section>

      {showError && <div className="ob-alert ob-alert--rose" role="alert">
          <span className="ob-alert__icon"><Icon name="alert" size={18} /></span>
          <div className="ob-alert__body">
            <strong>{t("同步遇到问题，正在使用最近一次可用缓存")}</strong>
            <p>{status.error.message} {errorHint(status.error)}</p>
          </div>
          <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={refresh} disabled={refreshing}>
            <Icon name="refresh" size={14} className={refreshing ? "ob-spin" : ""} />{t("立即重试")}</button>
        </div>}
      {showWarn && <div className="ob-alert ob-alert--amber" role="status">
          <span className="ob-alert__icon"><Icon name="info" size={18} /></span>
          <div className="ob-alert__body">
            <strong>{t("仓库中有 ")}{data.warnings.length}{t(" 条内容被跳过")}</strong>
            <p>{data.warnings.slice(0, 2).join("；")}{data.warnings.length > 2 ? "；…" : ""}</p>
          </div>
        </div>}
      {injection.promptError && <div className="ob-alert ob-alert--amber" role="alert">
          <span className="ob-alert__icon"><Icon name="alert" size={18} /></span>
          <div className="ob-alert__body">
            <strong>{t("动态提示词 section 绑定遇到问题")}</strong>
            <p>{injection.promptError}</p>
          </div>
        </div>}
      {recipeActive && <div className="ob-inline-note ob-inline-note--mint" data-ob-overview-recipe>
          <Icon name="layers" size={13} />
          {recipe.warning ? <span>{t("自动注入由场景配方「")}{recipe.activeName}{t("」接管，但当前有提醒：")}{recipe.warning}{t(" 全局注入预算暂不生效，其余标准仍可被工具检索。")}</span> : <span>{t("自动注入正由场景配方「")}{recipe.activeName}{t("」接管：")}{recipe.validCount}{t(" 条标准按配方分层与预算生效，全局注入预算暂不生效；其余 ")}{Math.max(0, counts.total - recipe.validCount)}{t(" 条不进入自动注入，仍可被工具检索。")}</span>}
          <button type="button" className="ob-textbtn" onClick={() => navigate("recipes")}>{t("查看配方")}</button>
        </div>}

      <DocumentSummary sources={data.documentSources} storageError={data.documentStorageError} navigate={navigate} />

      <section className="ob-stats" aria-label={t("核心指标")}>
        <article className="ob-stat" data-tone="neutral">
          <div className="ob-stat__head">
            <span className="ob-stat__label">{t("标准总数 ")}<em>TOTAL</em></span>
            <span className="ob-stat__icon"><Icon name="library" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(counts.total).padStart(2, "0")}<small>{countUnit(counts.total, "条", " standard", " standards")}</small></div>
          <div className="ob-stat__foot">
            <span>{counts.enabled}{countUnit(counts.enabled, " 条启用", " standard enabled", " standards enabled")}</span>
            <i />
            <span>{counts.disabled}{countUnit(counts.disabled, " 条停用", " standard disabled", " standards disabled")}</span>
            {counts.overridden > 0 && <><i /><span className="ob-stat__accent">{counts.overridden}{countUnit(counts.overridden, " 项本地覆盖", " local override", " local overrides")}</span></>}
          </div>
        </article>
        <article className="ob-stat" data-tone="mint">
          <div className="ob-stat__head">
            <span className="ob-stat__label">{t("常驻注入 ")}<em>ALWAYS</em></span>
            <span className="ob-stat__icon"><Icon name="bolt" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.always).padStart(2, "0")}<small>{t("条")}</small><span className="ob-stat__side">≈ {formatChars(residentChars)}{t(" 字")}</span></div>
          <div className="ob-stat__foot">
            <span>{t("每次会话自动生效")}</span>
            <i />
            <span>{t("占预算 ")}{pct(residentChars, residentMax)}%</span>
          </div>
        </article>
        <article className="ob-stat" data-tone="cyan">
          <div className="ob-stat__head">
            <span className="ob-stat__label">{t("场景追加 ")}<em>MATCHING</em></span>
            <span className="ob-stat__icon"><Icon name="target" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.matching).padStart(2, "0")}<small>{t("条")}</small><span className="ob-stat__side">{primarySession ? t("命中 {{v0}} 条", {
              v0: primarySession.matched?.length ?? 0
            }) : t("等待工作区")}</span></div>
          <div className="ob-stat__foot">
            <span>{t("仅当 glob 命中工作区时追加")}</span>
          </div>
        </article>
        <article className="ob-stat" data-tone="amber">
          <div className="ob-stat__head">
            <span className="ob-stat__label">{t("按需检索 ")}<em>ON DEMAND</em></span>
            <span className="ob-stat__icon"><Icon name="search" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.manual).padStart(2, "0")}<small>{t("条")}</small><span className="ob-stat__side">{t("0 字上下文占用")}</span></div>
          <div className="ob-stat__foot">
            <span>{recipeActive ? t("工具仍可检索全部 {{v0}} 条", {
              v0: counts.total
            }) : t("onboard_search / onboard_get 展开")}</span>
          </div>
        </article>
      </section>

      <div className="ob-ov-grid">
        <section className="ob-card ob-budget">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">{t("每一次会话")}</div>
              <h2 className="ob-card__title">{t("上下文预算")}</h2>
            </div>
            <button type="button" className="ob-linkbtn" onClick={() => navigate("injection")}>{t("注入实验室 ")}<Icon name="arrowRight" size={14} />
            </button>
          </div>
          {!injection.enabled && <div className="ob-inline-note ob-inline-note--amber">
              <Icon name="pause" size={13} />{t(" 上下文注入已关闭，以下预算暂不生效。")}<button type="button" className="ob-textbtn" onClick={() => navigate("injection")}>{t("去开启")}</button>
            </div>}
          <div className="ob-budget__meters">
            <PromptMeter label={t("常驻注入")} tone="mint" value={residentChars} max={residentMax} badge={<span className="ob-meter__badge">{injection.resident?.included?.length ?? viewCounts.always}{countUnit(injection.resident?.included?.length ?? viewCounts.always, " 条", " standard", " standards")}</span>} caption={t("每次会话都会带上 · 占预算 {{v0}}%", {
            v0: pct(residentChars, residentMax)
          })} />
            <PromptMeter label={t("场景追加")} tone="cyan" value={contextualChars} max={contextualMax} badge={<span className="ob-meter__badge">{primarySession ? basename(primarySession.cwd) : t("未命中")}</span>} caption={primarySession ? t("当前工作区命中 {{v0}} 条场景规则", {
            v0: primarySession.matched?.length ?? 0
          }) : t("没有活跃会话；命中工作区时才会占用")} />
          </div>
          <div className="ob-budget__dist">
            <div className="ob-budget__dist-head">
              <span>{t("分层分布")}</span>
              <LaneLegend counts={viewCounts} compact />
            </div>
            <div className="ob-distbar" aria-hidden="true">
              {viewCounts.always > 0 && <span className="ob-distbar__seg ob-distbar__seg--mint" style={{
              flex: viewCounts.always
            }} />}
              {viewCounts.matching > 0 && <span className="ob-distbar__seg ob-distbar__seg--cyan" style={{
              flex: viewCounts.matching
            }} />}
              {viewCounts.manual > 0 && <span className="ob-distbar__seg ob-distbar__seg--amber" style={{
              flex: viewCounts.manual
            }} />}
              {(viewCounts.injectable ?? viewCounts.enabled) === 0 && <span className="ob-distbar__empty">{t("暂无可注入的规范")}</span>}
            </div>
            <div className="ob-budget__hint">
              <Icon name="info" size={13} />
              <span>{t("预算未满时按声明顺序纳入；超出部分自动省略并在结果中提示，完整正文始终可通过工具取回。")}</span>
            </div>
          </div>
        </section>

        <section className="ob-card ob-recent">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">{t("实时动态")}</div>
              <h2 className="ob-card__title">{t("同步动态")}</h2>
            </div>
            <button type="button" className="ob-linkbtn" onClick={() => navigate("activity")}>{t("全部动态 ")}<Icon name="arrowRight" size={14} />
            </button>
          </div>
          {recent.length === 0 ? <EmptyState icon="activity" title={t("暂时没有动态")} description={t("同步、设置调整与本地覆盖都会记录在这里。")} /> : <ol className="ob-recent__list">
              {recent.map(event => {
            const meta = {
              success: ["check", "mint"],
              error: ["alert", "rose"],
              info: ["info", "cyan"],
              seed: ["sparkle", "violet"],
              setting: ["settings", "amber"],
              override: ["reset", "violet"]
            }[event.kind] || ["info", "cyan"];
            return <li key={event.id} className={cx("ob-recent__item", `is-${meta[1]}`)}>
                    <span className={cx("ob-recent__icon", `is-${meta[1]}`)}><Icon name={meta[0]} size={14} /></span>
                    <div className="ob-recent__body">
                      <strong>{activityMessage(event)}</strong>
                      {activityDetailText(event) && <p>{activityDetailText(event)}</p>}
                    </div>
                    <time title={formatDateTime(event.at)}>{formatRelative(event.at, now)}</time>
                  </li>;
          })}
            </ol>}
          <div className="ob-recent__foot">
            <span className={cx("ob-live-dot", status.state === "error" && "is-error")} />
            {status.state === "error" ? t("同步异常 · 缓存仍可使用") : t("自动跟踪中 · 变更无需重启")}
            <span className="ob-recent__sep" />
            <button type="button" className="ob-textbtn" onClick={() => navigate("flow")}>{t("查看标准流 ")}<Icon name="arrowRight" size={12} />
            </button>
          </div>
        </section>
      </div>
    </div>;
}
