import React, { useMemo } from "react";
import { Icon, OrbitArt } from "../icons.jsx";
import {
  ActivationBadge,
  CopyButton,
  CountdownRing,
  EmptyState,
  LaneLegend,
  PromptMeter,
  PriorityBadge,
  Toggle,
  cx,
  errorHint,
  formatChars,
  formatCountdown,
  formatDateTime,
  formatRelative,
  formatSeconds,
  laneOf,
  pct,
  refLabel,
  shortSha,
  syncInfo
} from "../ui.jsx";

function basename(path) {
  const parts = String(path || "").split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || "工作区";
}

function activityDetailText(event) {
  const detail = event?.detail;
  if (!detail) return "";
  if (typeof detail === "string") return detail;
  if (typeof detail !== "object") return "";
  if (Array.isArray(detail.added) || Array.isArray(detail.updated) || Array.isArray(detail.removed)) {
    const parts = [];
    if (detail.added?.length) parts.push(`新增 ${detail.added.length} 条`);
    if (detail.updated?.length) parts.push(`更新 ${detail.updated.length} 条`);
    if (detail.removed?.length) parts.push(`移除 ${detail.removed.length} 条`);
    return parts.join(" · ") || (detail.baseline ? "已建立初始基线，后续将只展示增量" : "远端内容与本地一致");
  }
  if (typeof detail.hint === "string") return detail.hint;
  if (typeof detail.message === "string") return detail.message;
  if ("override" in detail) return detail.override ? "已写入本地覆盖" : "已恢复仓库默认";
  return "";
}

export function OverviewView({ data, now, navigate, openStandard, refresh, refreshing, setStandard, pushToast }) {
  const { settings, status, repository, injection, counts, standards, activity, manifest } = data;
  const recipe = data.recipe || {};
  const recipeActive = Boolean(recipe.applied && recipe.effectiveCounts);
  // The three injection stats describe what is actually assembled into the
  // prompt right now. With an active recipe they must follow its overlay; the
  // standards library total above stays global because tools still read it all.
  const viewCounts = recipeActive ? recipe.effectiveCounts : counts;
  const info = syncInfo(data);
  const paused = Boolean(settings.paused);
  const intervalMs = settings.refreshIntervalSeconds * 1000;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? nextAt - now : null;
  const hasSchedule = Boolean(nextAt) && !paused && !status.syncing;

  const enabled = useMemo(() => standards.filter((s) => s.enabled).sort((a, b) => a.order - b.order), [standards]);
  const quick = useMemo(() => {
    const rank = { core: 0, recommended: 1, optional: 2 };
    return [...standards]
      .sort((a, b) => Number(b.enabled) - Number(a.enabled) || rank[a.priority] - rank[b.priority] || a.order - b.order)
      .slice(0, 4);
  }, [standards]);
  const recent = useMemo(() => [...(activity || [])].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 4), [activity]);

  const residentChars = injection?.resident?.chars ?? 0;
  const residentMax = recipeActive ? recipe.maxChars : settings.injection.maxChars;
  const primarySession = injection?.activeSessions?.[0] || null;
  const contextualChars = primarySession?.contextual?.chars ?? 0;
  const contextualMax = recipeActive ? recipe.contextualMaxChars : settings.injection.contextualMaxChars;
  const showWarn = data.warnings?.length > 0;
  const showError = status.state === "error" && status.error;

  return (
    <div className="ob-page ob-overview">
      <section className="ob-hero">
        <div className="ob-hero__texture" aria-hidden="true" />
        <div className="ob-hero__copy">
          <div className="ob-eyebrow ob-eyebrow--light">
            <span className="ob-eyebrow__dot" />
            TEAM STANDARDS <span className="ob-eyebrow__slash">/</span> IN SYNC
          </div>
          <h1>
            团队共识，
            <br />
            <span className="ob-hero__grad">无声抵达</span>。
          </h1>
          <p className="ob-hero__lead">
            把 GitHub 上的工程规范，变成 DSH 里自然生效的上下文。常驻护栏不多不少，场景规则命中即来，其余交给工具按需展开——开发者只需专注创造。
          </p>
          <div className="ob-hero__actions">
            <button type="button" className="ob-btn ob-btn--mint ob-btn--lg" onClick={() => navigate("injection")}>
              <Icon name="injection" size={17} />
              进入注入实验室
              <Icon name="arrowRight" size={16} />
            </button>
            <button type="button" className="ob-btn ob-btn--ghostlight ob-btn--lg" onClick={() => navigate("standards")}>
              <Icon name="library" size={16} />
              浏览 {counts.total} 条规范
            </button>
          </div>
          <div className="ob-hero__meta">
            <a className="ob-hero__repo" href={repository.url} target="_blank" rel="noreferrer noopener">
              <Icon name="github" size={15} />
              <span>{repository.owner}/{repository.repo}</span>
              <span className="ob-hero__branch">{refLabel(repository)}</span>
            </a>
            <span className="ob-hero__meta-sep" />
            <span className="ob-hero__rev">rev {status.revision ? shortSha(status.revision, 10) : "seed · local"}</span>
            {manifest?.version && <><span className="ob-hero__meta-sep" /><span>规范集 v{manifest.version}</span></>}
          </div>
        </div>
        <div className="ob-hero__art">
          <OrbitArt
            total={counts.total}
            resident={viewCounts.always}
            matching={viewCounts.matching}
            manual={viewCounts.manual}
            syncing={status.syncing}
            paused={paused}
          />
          <div className="ob-hero__art-foot">
            <span className={cx("ob-status-dot", `is-${info.tone}`)} />
            {status.syncing ? "正在从 GitHub 拉取最新规范…" : paused ? "自动轮询已暂停，可随时手动同步" : `上次同步 ${formatRelative(status.lastSuccessAt, now)} · 下次 ${hasSchedule ? formatCountdown(remaining) : "待定"}`}
          </div>
        </div>
      </section>

      {showError && (
        <div className="ob-alert ob-alert--rose" role="alert">
          <span className="ob-alert__icon"><Icon name="alert" size={18} /></span>
          <div className="ob-alert__body">
            <strong>同步遇到问题，正在使用最近一次可用缓存</strong>
            <p>{status.error.message} {errorHint(status.error)}</p>
          </div>
          <button type="button" className="ob-btn ob-btn--sm ob-btn--outline" onClick={refresh} disabled={refreshing}>
            <Icon name="refresh" size={14} className={refreshing ? "ob-spin" : ""} />
            立即重试
          </button>
        </div>
      )}
      {showWarn && (
        <div className="ob-alert ob-alert--amber" role="status">
          <span className="ob-alert__icon"><Icon name="info" size={18} /></span>
          <div className="ob-alert__body">
            <strong>仓库中有 {data.warnings.length} 条内容被跳过</strong>
            <p>{data.warnings.slice(0, 2).join("；")}{data.warnings.length > 2 ? "；…" : ""}</p>
          </div>
        </div>
      )}
      {injection.promptError && (
        <div className="ob-alert ob-alert--amber" role="alert">
          <span className="ob-alert__icon"><Icon name="alert" size={18} /></span>
          <div className="ob-alert__body">
            <strong>动态提示词 section 绑定遇到问题</strong>
            <p>{injection.promptError}</p>
          </div>
        </div>
      )}
      {recipeActive && (
        <div className="ob-inline-note ob-inline-note--mint" data-ob-overview-recipe>
          <Icon name="layers" size={13} />
          {recipe.warning ? (
            <span>自动注入由场景配方「{recipe.activeName}」接管，但当前有提醒：{recipe.warning} 全局注入预算暂不生效，其余标准仍可被工具检索。</span>
          ) : (
            <span>自动注入正由场景配方「{recipe.activeName}」接管：{recipe.validCount} 条标准按配方分层与预算生效，全局注入预算暂不生效；其余 {Math.max(0, counts.total - recipe.validCount)} 条不进入自动注入，仍可被工具检索。</span>
          )}
          <button type="button" className="ob-textbtn" onClick={() => navigate("recipes")}>查看配方</button>
        </div>
      )}

      <section className="ob-stats" aria-label="核心指标">
        <article className="ob-stat" data-tone="neutral">
          <div className="ob-stat__head">
            <span className="ob-stat__label">标准总数 <em>TOTAL</em></span>
            <span className="ob-stat__icon"><Icon name="library" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(counts.total).padStart(2, "0")}<small>条</small></div>
          <div className="ob-stat__foot">
            <span>{counts.enabled} 条启用</span>
            <i />
            <span>{counts.disabled} 条停用</span>
            {counts.overridden > 0 && <><i /><span className="ob-stat__accent">{counts.overridden} 项本地覆盖</span></>}
          </div>
        </article>
        <article className="ob-stat" data-tone="mint">
          <div className="ob-stat__head">
            <span className="ob-stat__label">常驻注入 <em>ALWAYS</em></span>
            <span className="ob-stat__icon"><Icon name="bolt" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.always).padStart(2, "0")}<small>条</small><span className="ob-stat__side">≈ {formatChars(residentChars)} 字</span></div>
          <div className="ob-stat__foot">
            <span>每次会话自动生效</span>
            <i />
            <span>占预算 {pct(residentChars, residentMax)}%</span>
          </div>
        </article>
        <article className="ob-stat" data-tone="cyan">
          <div className="ob-stat__head">
            <span className="ob-stat__label">场景追加 <em>MATCHING</em></span>
            <span className="ob-stat__icon"><Icon name="target" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.matching).padStart(2, "0")}<small>条</small><span className="ob-stat__side">{primarySession ? `命中 ${primarySession.matched?.length ?? 0} 条` : "等待工作区"}</span></div>
          <div className="ob-stat__foot">
            <span>仅当 glob 命中工作区时追加</span>
          </div>
        </article>
        <article className="ob-stat" data-tone="amber">
          <div className="ob-stat__head">
            <span className="ob-stat__label">按需检索 <em>ON DEMAND</em></span>
            <span className="ob-stat__icon"><Icon name="search" size={17} /></span>
          </div>
          <div className="ob-stat__value">{String(viewCounts.manual).padStart(2, "0")}<small>条</small><span className="ob-stat__side">0 字上下文占用</span></div>
          <div className="ob-stat__foot">
            <span>{recipeActive ? `工具仍可检索全部 ${counts.total} 条` : "onboard_search / onboard_get 展开"}</span>
          </div>
        </article>
      </section>

      <div className="ob-ov-grid">
        <section className="ob-card ob-budget">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">CONTEXT BUDGET</div>
              <h2 className="ob-card__title">上下文预算</h2>
            </div>
            <button type="button" className="ob-linkbtn" onClick={() => navigate("injection")}>
              注入实验室 <Icon name="arrowRight" size={14} />
            </button>
          </div>
          {!injection.enabled && (
            <div className="ob-inline-note ob-inline-note--amber">
              <Icon name="pause" size={13} /> 上下文注入已关闭，以下预算暂不生效。
              <button type="button" className="ob-textbtn" onClick={() => navigate("injection")}>去开启</button>
            </div>
          )}
          <div className="ob-budget__meters">
            <PromptMeter
              label="常驻注入"
              tone="mint"
              value={residentChars}
              max={residentMax}
              badge={<span className="ob-meter__badge">{injection.resident?.included?.length ?? viewCounts.always} 条</span>}
              caption={`每次会话都会带上 · 占预算 ${pct(residentChars, residentMax)}%`}
            />
            <PromptMeter
              label="场景追加"
              tone="cyan"
              value={contextualChars}
              max={contextualMax}
              badge={<span className="ob-meter__badge">{primarySession ? basename(primarySession.cwd) : "未命中"}</span>}
              caption={primarySession ? `当前工作区命中 ${primarySession.matched?.length ?? 0} 条场景规则` : "没有活跃会话；命中工作区时才会占用"}
            />
          </div>
          <div className="ob-budget__dist">
            <div className="ob-budget__dist-head">
              <span>分层分布</span>
              <LaneLegend counts={viewCounts} compact />
            </div>
            <div className="ob-distbar" aria-hidden="true">
              {viewCounts.always > 0 && <span className="ob-distbar__seg ob-distbar__seg--mint" style={{ flex: viewCounts.always }} />}
              {viewCounts.matching > 0 && <span className="ob-distbar__seg ob-distbar__seg--cyan" style={{ flex: viewCounts.matching }} />}
              {viewCounts.manual > 0 && <span className="ob-distbar__seg ob-distbar__seg--amber" style={{ flex: viewCounts.manual }} />}
                  {(viewCounts.injectable ?? viewCounts.enabled) === 0 && <span className="ob-distbar__empty">暂无可注入的规范</span>}
            </div>
            <div className="ob-budget__hint">
              <Icon name="info" size={13} />
              <span>预算未满时按声明顺序纳入；超出部分自动省略并在结果中提示，完整正文始终可通过工具取回。</span>
            </div>
          </div>
        </section>

        <section className="ob-card ob-pulse">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">SYNC PULSE</div>
              <h2 className="ob-card__title">同步脉搏</h2>
            </div>
            <span className={cx("ob-statuspill", `is-${info.tone}`)}>
              <span className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
              {info.label}
            </span>
          </div>
          <div className="ob-pulse__body">
            <CountdownRing
              remainingMs={remaining ?? 0}
              totalMs={intervalMs}
              paused={paused}
              syncing={status.syncing}
              hasSchedule={hasSchedule}
              size={154}
              stroke={8}
            >
              <strong className="ob-ring__time">{status.syncing ? "SYNC" : hasSchedule ? formatCountdown(remaining) : paused ? "PAUSED" : "--:--"}</strong>
              <span className="ob-ring__caption">{status.syncing ? "正在拉取" : hasSchedule ? "距离下次同步" : paused ? "自动刷新已暂停" : "等待调度"}</span>
            </CountdownRing>
            <dl className="ob-pulse__facts">
              <div>
                <dt>轮询间隔</dt>
                <dd>每 {formatSeconds(settings.refreshIntervalSeconds)}</dd>
              </div>
              <div>
                <dt>上次成功</dt>
                <dd>{formatRelative(status.lastSuccessAt, now)}</dd>
              </div>
              <div>
                <dt>数据来源</dt>
                <dd>{status.source === "github" ? "GitHub 实时仓库" : status.source === "seed" ? "内置离线种子" : "尚无数据"}</dd>
              </div>
              <div>
                <dt>当前修订</dt>
                <dd className="ob-mono">{status.revision ? shortSha(status.revision, 10) : "—"}</dd>
              </div>
            </dl>
          </div>
          <div className="ob-pulse__foot">
            <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => navigate("settings")}>
              <Icon name="settings" size={14} />
              调整节奏
            </button>
            <button type="button" className={cx("ob-btn ob-btn--dark ob-btn--sm", refreshing && "is-loading")} onClick={refresh} disabled={refreshing || status.syncing}>
              <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
              {refreshing || status.syncing ? "同步中…" : "立即同步"}
            </button>
          </div>
        </section>
      </div>

      <div className="ob-ov-grid ob-ov-grid--lower">
        <section className="ob-card ob-quick">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">STANDARDS AT A GLANCE</div>
              <h2 className="ob-card__title">此刻生效的规范</h2>
            </div>
            <button type="button" className="ob-linkbtn" onClick={() => navigate("standards")}>
              全部 {counts.total} 条 <Icon name="arrowRight" size={14} />
            </button>
          </div>
          {quick.length === 0 ? (
            <EmptyState icon="library" title="还没有可展示的规范" description="同步完成后，团队规范会出现在这里。" />
          ) : (
            <div className="ob-quick__list">
              {quick.map((standard, index) => {
                const lane = laneOf(standard);
                return (
                  <div
                    key={standard.id}
                    className={cx("ob-quick-row", !standard.enabled && "is-disabled")}
                    role="button"
                    tabIndex={0}
                    onClick={() => openStandard(standard.id)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openStandard(standard.id); }
                    }}
                    aria-label={`查看规范：${standard.title}`}
                  >
                    <span className="ob-quick-row__index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="ob-quick-row__body">
                      <span className="ob-quick-row__meta">
                        <PriorityBadge priority={standard.priority} compact />
                        <span className="ob-quick-row__cat">{standard.category}</span>
                        {standard.overridden && <span className="ob-minitag ob-minitag--violet">本地覆盖</span>}
                        {!standard.enabled && <span className="ob-minitag">已停用</span>}
                      </span>
                      <strong className="ob-quick-row__title">{standard.title}</strong>
                      <span className="ob-quick-row__rule">{standard.rule}</span>
                    </span>
                    <span className="ob-quick-row__side">
                      <ActivationBadge activation={standard.activation} effective={standard.effectiveActivation} compact />
                      <Toggle
                        checked={standard.enabled}
                        onChange={(next) => setStandard(standard.id, { enabled: next ? null : false })}
                        label={`${standard.enabled ? "停用" : "启用"} ${standard.title}`}
                        size="sm"
                        tone={lane.tone}
                      />
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <div className="ob-quick__foot">
            <Icon name="info" size={13} />
            点击任一规范查看完整正文；开关立即生效，并记录为本地覆盖，不污染共享仓库。
          </div>
        </section>

        <section className="ob-card ob-recent">
          <div className="ob-card__head">
            <div>
              <div className="ob-card__kicker">LIVE ACTIVITY</div>
              <h2 className="ob-card__title">同步动态</h2>
            </div>
            <button type="button" className="ob-linkbtn" onClick={() => navigate("activity")}>
              全部动态 <Icon name="arrowRight" size={14} />
            </button>
          </div>
          {recent.length === 0 ? (
            <EmptyState icon="activity" title="暂时没有动态" description="同步、设置调整与本地覆盖都会记录在这里。" />
          ) : (
            <ol className="ob-recent__list">
              {recent.map((event) => {
                const meta = { success: ["check", "mint"], error: ["alert", "rose"], info: ["info", "cyan"], seed: ["sparkle", "violet"], setting: ["settings", "amber"], override: ["reset", "violet"] }[event.kind] || ["info", "cyan"];
                return (
                  <li key={event.id} className={cx("ob-recent__item", `is-${meta[1]}`)}>
                    <span className={cx("ob-recent__icon", `is-${meta[1]}`)}><Icon name={meta[0]} size={14} /></span>
                    <div className="ob-recent__body">
                      <strong>{event.message}</strong>
                      {activityDetailText(event) && <p>{activityDetailText(event)}</p>}
                    </div>
                    <time title={formatDateTime(event.at)}>{formatRelative(event.at, now)}</time>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="ob-recent__foot">
            <span className={cx("ob-live-dot", status.state === "error" && "is-error")} />
            {status.state === "error" ? "同步异常 · 缓存仍可使用" : "自动跟踪中 · 变更无需重启"}
            <span className="ob-recent__sep" />
            <button type="button" className="ob-textbtn" onClick={() => navigate("flow")}>
              查看标准流 <Icon name="arrowRight" size={12} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
