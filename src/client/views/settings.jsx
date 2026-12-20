import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import {
  cx,
  formatCountdown,
  formatRelative,
  formatSeconds,
  formatFullDate,
  shortSha,
  syncInfo,
  refLabel,
  Toggle
} from "../ui.jsx";

const INTERVAL_PRESETS = [
  { seconds: 30, label: "30 秒", hint: "高频" },
  { seconds: 60, label: "1 分钟", hint: "实时" },
  { seconds: 300, label: "5 分钟", hint: "推荐" },
  { seconds: 900, label: "15 分钟", hint: "从容" },
  { seconds: 1800, label: "30 分钟", hint: "低频" },
  { seconds: 3600, label: "1 小时", hint: "省流" }
];
const MIN_INTERVAL = 15;
const MAX_INTERVAL = 86400;
const SLIDER_MAX = 3600;

const TOOL_DOCS = [
  { name: "onboard_list", icon: "list", desc: "返回紧凑规范索引（id、标题、rule、优先级、激活方式、标签、负责人），支持关键词、激活方式、工作区过滤与包含已停用项。" },
  { name: "onboard_search", icon: "search", desc: "中英文主题检索：中文按二元组覆盖率、英文支持词形变化，按字段权重排序返回最相关的规则。" },
  { name: "onboard_get", icon: "file", desc: "按 id 取回完整标准正文、检查清单与场景说明，适合动手前核对细节。" },
  { name: "onboard_sync", icon: "refresh", desc: "让 Agent 主动检查远端修订并返回差异；失败时保留旧缓存并给出原因。" }
];

const DEFAULT_RHYTHM = { refreshIntervalSeconds: 300, paused: false, maxChars: 1600, contextualMaxChars: 800 };

export function SettingsView({ data, now, saveSettings, resetOverrides, pushToast, navigate, refresh, refreshing }) {
  const { settings, status, repository, injection, counts, standards, storage, version: pluginVersion } = data;
  const info = syncInfo(data);

  const [intervalInput, setIntervalInput] = useState(String(settings.refreshIntervalSeconds));
  const [intervalBusy, setIntervalBusy] = useState(false);
  const [intervalError, setIntervalError] = useState(null);
  const [pausedBusy, setPausedBusy] = useState(false);
  const [injectBusy, setInjectBusy] = useState(false);

  const [repoOpen, setRepoOpen] = useState(false);
  const [repoOwner, setRepoOwner] = useState(repository.owner);
  const [repoName, setRepoName] = useState(repository.repo);
  const [repoRef, setRepoRef] = useState(repository.ref);
  const [repoBusy, setRepoBusy] = useState(false);
  const [repoError, setRepoError] = useState(null);

  const [confirm, setConfirm] = useState(null);
  const [dangerBusy, setDangerBusy] = useState(false);
  const [dangerError, setDangerError] = useState(null);
  const confirmTimer = useRef(null);

  useEffect(() => {
    setIntervalInput(String(settings.refreshIntervalSeconds));
    setIntervalError(null);
  }, [settings.refreshIntervalSeconds]);

  useEffect(() => {
    setRepoOwner(repository.owner);
    setRepoName(repository.repo);
    setRepoRef(repository.ref);
    setRepoError(null);
  }, [repository.owner, repository.repo, repository.ref]);

  useEffect(() => () => clearTimeout(confirmTimer.current), []);

  const intervalNumber = Number(intervalInput);
  const intervalInt = Number.isFinite(intervalNumber) ? Math.round(intervalNumber) : NaN;
  const intervalValid = Number.isFinite(intervalNumber) && intervalInt >= MIN_INTERVAL && intervalInt <= MAX_INTERVAL && /^\s*\d+\s*$/.test(intervalInput);
  const intervalDirty = intervalValid && intervalInt !== settings.refreshIntervalSeconds;
  const intervalPreview = intervalValid ? intervalInt : settings.refreshIntervalSeconds;

  const overridden = useMemo(() => (standards || []).filter((standard) => standard.overridden), [standards]);
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? Math.max(0, nextAt - now) : null;

  const repoDirty = repoOwner.trim() !== repository.owner || repoName.trim() !== repository.repo || repoRef.trim() !== repository.ref;
  const repoValid = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(repoOwner.trim()) && /^[A-Za-z0-9._-]{1,100}$/.test(repoName.trim()) && /^(auto|[A-Za-z0-9._/-]{1,200})$/.test(repoRef.trim());

  async function applyInterval() {
    if (!intervalValid) {
      setIntervalError(`请输入 ${MIN_INTERVAL}–${MAX_INTERVAL} 之间的整数秒数。`);
      return;
    }
    setIntervalBusy(true);
    setIntervalError(null);
    try {
      await saveSettings({ refreshIntervalSeconds: intervalInt });
      pushToast({ kind: "success", title: "同步节奏已更新", message: `每 ${formatSeconds(intervalInt)} 校验一次远端修订。` });
    } catch (error) {
      setIntervalError(error?.message || "保存失败，请稍后重试。");
    } finally {
      setIntervalBusy(false);
    }
  }

  function stepInterval(delta) {
    const base = intervalValid ? intervalInt : settings.refreshIntervalSeconds;
    const next = Math.min(MAX_INTERVAL, Math.max(MIN_INTERVAL, base + delta));
    setIntervalInput(String(next));
    setIntervalError(null);
  }

  async function togglePaused(next) {
    setPausedBusy(true);
    try {
      await saveSettings({ paused: next });
      pushToast({ kind: next ? "info" : "success", title: next ? "已暂停自动刷新" : "已恢复自动刷新", message: next ? "已有规范继续生效；可随时手动同步或恢复。" : `将每 ${formatSeconds(settings.refreshIntervalSeconds)} 自动校验一次。` });
    } catch (error) {
      pushToast({ kind: "error", title: "操作失败", message: error?.message || "请稍后重试" });
    } finally {
      setPausedBusy(false);
    }
  }

  async function toggleInjection(next) {
    setInjectBusy(true);
    try {
      await saveSettings({ injection: { enabled: next } });
      pushToast({ kind: next ? "success" : "info", title: next ? "已开启上下文注入" : "已关闭上下文注入", message: next ? "下一次会话组装时自动生效。" : "工具检索仍可用；系统提示词不再包含团队标准。" });
    } catch (error) {
      pushToast({ kind: "error", title: "操作失败", message: error?.message || "请稍后重试" });
    } finally {
      setInjectBusy(false);
    }
  }

  async function applyRepo() {
    if (!repoValid) {
      setRepoError("仓库格式不正确：owner 仅字母数字和连字符，repo 可含 . _ -，ref 可含 /，或填 auto 自动识别默认分支。");
      return;
    }
    setRepoBusy(true);
    setRepoError(null);
    try {
      const nextRef = repoRef.trim();
      await saveSettings({ repository: { owner: repoOwner.trim(), repo: repoName.trim(), ref: nextRef } });
      pushToast({ kind: "success", title: "数据源已切换", message: `${repoOwner.trim()}/${repoName.trim()}@${nextRef === "auto" ? "默认分支" : nextRef} 已开始同步。` });
      setRepoOpen(false);
    } catch (error) {
      setRepoError(error?.message || "切换失败，请检查仓库地址、分支与访问权限。");
    } finally {
      setRepoBusy(false);
    }
  }

  function armConfirm(kind) {
    clearTimeout(confirmTimer.current);
    setDangerError(null);
    setConfirm((current) => (current === kind ? null : kind));
    confirmTimer.current = setTimeout(() => setConfirm(null), 6000);
  }

  async function doResetOverrides() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await resetOverrides();
      setConfirm(null);
      pushToast({ kind: "success", title: "已清空本地覆盖", message: "所有规范恢复仓库默认的启停与生效方式。" });
    } catch (error) {
      setDangerError(error?.message || "清空失败，请稍后重试。");
    } finally {
      setDangerBusy(false);
    }
  }

  async function doResetRhythm() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await saveSettings({ refreshIntervalSeconds: DEFAULT_RHYTHM.refreshIntervalSeconds, paused: false, injection: { enabled: true, maxChars: DEFAULT_RHYTHM.maxChars, contextualMaxChars: DEFAULT_RHYTHM.contextualMaxChars } });
      setConfirm(null);
      pushToast({ kind: "success", title: "已恢复默认节奏与预算", message: "刷新间隔 5 分钟，常驻 1600 字 / 场景 800 字，注入已开启。" });
    } catch (error) {
      setDangerError(error?.message || "恢复失败，请稍后重试。");
    } finally {
      setDangerBusy(false);
    }
  }

  const repoUrl = `https://github.com/${repository.owner}/${repository.repo}`;

  return (
    <div className="ob-page ob-settings">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />PREFERENCES <span className="ob-eyebrow__slash">/</span> 设置</div>
          <h1 className="ob-pagehead__title">节奏、预算与数据源，都交给你。</h1>
          <p className="ob-pagehead__desc">所有选项仅影响本机，不需要向仓库提交任何配置。团队默认由仓库维护；这里的选择是你个人的工作方式。</p>
        </div>
        <div className="ob-pagehead__side">
          <div className={cx("ob-statuspill is-" + info.tone)}>
            <span className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
            {info.label}
          </div>
          <div className="ob-pagehead__count-sub">插件 v{pluginVersion || "2.0.0"} · 配置只存本机</div>
        </div>
      </header>

      <div className="ob-settings-grid">
        <div className="ob-settings-main">
          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-cyan"><Icon name="clock" size={19} /></span>
              <div><h2>同步节奏</h2><p>控制多久检查一次 GitHub 修订，以及是否暂停自动轮询。</p></div>
              <div className="ob-setcard__head-side">
                <span className="ob-setcard__label">自动刷新</span>
                <Toggle checked={!settings.paused} onChange={(next) => togglePaused(!next)} disabled={pausedBusy} label="自动刷新" tone="cyan" busy={pausedBusy} />
              </div>
            </div>

            <div className="ob-setrow">
              <div className="ob-setrow__label">
                <strong>刷新间隔</strong>
                <span>下一次校验：{settings.paused ? "已暂停" : status.syncing ? "正在同步" : remaining != null ? `约 ${formatCountdown(remaining)} 后` : "等待调度"}</span>
              </div>
              <div className="ob-interval">
                <div className="ob-interval__presets">
                  {INTERVAL_PRESETS.map((preset) => (
                    <button
                      key={preset.seconds}
                      type="button"
                      className={cx("ob-interval__preset", intervalPreview === preset.seconds && "is-active")}
                      onClick={() => { setIntervalInput(String(preset.seconds)); setIntervalError(null); }}
                    >
                      <strong>{preset.label}</strong><span>{preset.hint}</span>
                    </button>
                  ))}
                </div>
                <div className="ob-interval__custom">
                  <div className="ob-interval__slider-wrap">
                    <input
                      type="range"
                      className="ob-range"
                      min={MIN_INTERVAL}
                      max={SLIDER_MAX}
                      step={5}
                      value={Math.min(SLIDER_MAX, Math.max(MIN_INTERVAL, intervalPreview))}
                      onChange={(event) => { setIntervalInput(event.target.value); setIntervalError(null); }}
                      aria-label="刷新间隔滑块"
                    />
                    <div className="ob-interval__ticks"><span>15 秒</span><span>1 分钟</span><span>15 分钟</span><span>1 小时</span></div>
                  </div>
                  <div className="ob-interval__number">
                    <button type="button" className="ob-stepbtn" onClick={() => stepInterval(-30)} aria-label="减少 30 秒"><Icon name="minus" size={14} /></button>
                    <div className="ob-interval__field">
                      <input
                        type="number"
                        min={MIN_INTERVAL}
                        max={MAX_INTERVAL}
                        step={1}
                        value={intervalInput}
                        onChange={(event) => { setIntervalInput(event.target.value); setIntervalError(null); }}
                        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void applyInterval(); } }}
                        aria-label="自定义刷新间隔（秒）"
                      />
                      <span>秒 / 次</span>
                    </div>
                    <button type="button" className="ob-stepbtn" onClick={() => stepInterval(30)} aria-label="增加 30 秒"><Icon name="plus" size={14} /></button>
                    <button type="button" className="ob-btn ob-btn--primary ob-btn--sm ob-interval__apply" onClick={applyInterval} disabled={!intervalDirty || intervalBusy || !intervalValid}>
                      {intervalBusy ? <span className="ob-btn__spinner" /> : <Icon name="check" size={14} />}
                      {intervalBusy ? "应用中…" : "应用间隔"}
                    </button>
                  </div>
                </div>
                <div className="ob-interval__foot">
                  <span className={cx("ob-interval__preview", intervalDirty && "is-dirty")}>
                    {intervalDirty ? <>待应用：每 <strong>{formatSeconds(intervalPreview)}</strong>（{intervalPreview} 秒）</> : <>当前生效：每 <strong>{formatSeconds(settings.refreshIntervalSeconds)}</strong>（{settings.refreshIntervalSeconds} 秒）</>}
                  </span>
                  <span>可调范围 {MIN_INTERVAL} 秒 – 24 小时；滑块上限 1 小时，更长间隔可直接输入秒数。</span>
                </div>
                {intervalError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {intervalError}</div>}
              </div>
            </div>

            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label"><strong>此刻状态</strong><span>上次成功：{formatRelative(status.lastSuccessAt, now)} · 来源：{status.source === "github" ? "GitHub 实时" : status.source === "seed" ? "内置种子" : "无"}</span></div>
              <div className="ob-setrow__actions">
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={refresh} disabled={refreshing || status.syncing}>
                  <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
                  {refreshing || status.syncing ? "同步中…" : "立即校验一次"}
                </button>
              </div>
            </div>
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-mint"><Icon name="sparkle" size={19} /></span>
              <div><h2>上下文注入</h2><p>总开关与预算决定团队标准如何进入 system prompt；逐条启停与优先级在规范库和注入实验室调整。</p></div>
              <div className="ob-setcard__head-side">
                <span className="ob-setcard__label">自动注入</span>
                <Toggle checked={settings.injection.enabled} onChange={toggleInjection} disabled={injectBusy} label="自动注入" tone="mint" busy={injectBusy} />
              </div>
            </div>
            <div className="ob-injectcfg">
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-mint">常驻预算</span>
                <strong>{injection.resident.chars} <small>/ {settings.injection.maxChars} 字</small></strong>
                <p>每次会话都注入的 always 规则，当前 {injection.resident.included?.length ?? 0} 条。</p>
              </div>
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-cyan">场景预算</span>
                <strong>{settings.injection.contextualMaxChars} <small>字上限</small></strong>
                <p>工作区命中 matching 规则时追加，未命中不占预算。</p>
              </div>
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-amber">按需工具</span>
                <strong>{counts.manual} <small>条按需</small></strong>
                <p>不进入提示词，Agent 通过 onboard_get 取回完整正文。</p>
              </div>
            </div>
            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label"><strong>想精细调节预算？</strong><span>逐条查看「常驻 / 场景 / 命中 / 溢出」，并实时预览真实 system prompt。</span></div>
              <div className="ob-setrow__actions">
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => navigate("injection")}><Icon name="eye" size={14} /> 打开注入实验室 <Icon name="arrowRight" size={13} /></button>
              </div>
            </div>
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-amber"><Icon name="sliders" size={19} /></span>
              <div><h2>数据源与本地覆盖</h2><p>默认指向团队共享仓库；切换仓库地址或分支会重置缓存并立即拉取新源。</p></div>
              <div className="ob-setcard__head-side">
                <a className="ob-btn ob-btn--outline ob-btn--sm" href={repoUrl} target="_blank" rel="noreferrer noopener"><Icon name="github" size={14} /> 打开仓库 <Icon name="arrowUpRight" size={12} /></a>
              </div>
            </div>
            <div className="ob-repo-view">
              <div className="ob-repo-view__main">
                <span className="ob-repo-view__icon"><Icon name="repo" size={19} /></span>
                <div>
                  <strong>{repository.owner}/{repository.repo}</strong>
                  <div className="ob-repo-view__meta">
                    <span><Icon name="flow" size={12} /> {refLabel(repository)}</span>
                    <span><Icon name="hash" size={12} /> {status.revision ? shortSha(status.revision, 10) : "seed"}</span>
                    <span><Icon name="lock" size={12} /> 私有仓库 · 只读令牌</span>
                  </div>
                </div>
              </div>
              <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setRepoOpen((value) => !value)} aria-expanded={repoOpen}>
                <Icon name="settings" size={14} /> {repoOpen ? "收起" : "切换数据源"} <Icon name="chevronDown" size={13} className={cx("ob-chevron", repoOpen && "is-open")} />
              </button>
            </div>
            {repoOpen && (
              <div className="ob-repo-edit">
                <div className="ob-repo-edit__fields">
                  <label><span>Owner</span><input type="text" value={repoOwner} onChange={(event) => { setRepoOwner(event.target.value); setRepoError(null); }} placeholder="kanghelyu" spellCheck={false} /></label>
                  <span className="ob-repo-edit__slash">/</span>
                  <label><span>Repository</span><input type="text" value={repoName} onChange={(event) => { setRepoName(event.target.value); setRepoError(null); }} placeholder="dsh-onboard-sync-standards" spellCheck={false} /></label>
                  <span className="ob-repo-edit__slash">@</span>
                  <label className="is-ref"><span>Branch / Tag</span><input type="text" value={repoRef} onChange={(event) => { setRepoRef(event.target.value); setRepoError(null); }} placeholder="auto 或 main" spellCheck={false} title="填 auto 自动识别默认分支；也可填 main、release/2026.12 或任意 tag/分支名" /></label>
                </div>
                <div className="ob-repo-edit__foot">
                  <span><Icon name="info" size={13} /> 切换后旧缓存会被清空并立即同步；分支填 auto 会自动识别默认分支；令牌从环境变量或 gh CLI 读取，不写入配置。</span>
                  <button type="button" className="ob-btn ob-btn--primary ob-btn--sm" onClick={applyRepo} disabled={!repoDirty || repoBusy || !repoValid}>
                    {repoBusy ? <span className="ob-btn__spinner" /> : <Icon name="check" size={14} />}
                    {repoBusy ? "切换并同步中…" : "保存并切换"}
                  </button>
                </div>
                {repoError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {repoError}</div>}
              </div>
            )}

            <div className="ob-setrow ob-setrow--split ob-setrow--bordered">
              <div className="ob-setrow__label">
                <strong>本地覆盖 <span className="ob-count-pill">{counts.overridden}</span></strong>
                <span>{overridden.length === 0 ? "当前没有本地覆盖，所有规范沿用仓库默认。" : overridden.map((standard) => standard.title).join("、" )}</span>
              </div>
              <div className="ob-setrow__actions">
                <button type="button" className={cx("ob-btn ob-btn--sm", confirm === "overrides" ? "ob-btn--danger" : "ob-btn--outline")} onClick={() => armConfirm("overrides")} disabled={counts.overridden === 0 || dangerBusy}>
                  <Icon name="reset" size={14} />
                  {confirm === "overrides" ? "再次点击确认清空" : "清空本地覆盖"}
                </button>
              </div>
            </div>
            {confirm === "overrides" && (
              <div className="ob-confirm">
                <Icon name="alert" size={15} />
                <span>将移除 {counts.overridden} 条本地停用 / 生效方式覆盖，恢复仓库默认。此操作不可撤销，但不会修改仓库文件。</span>
                <button type="button" className="ob-btn ob-btn--danger ob-btn--sm" onClick={doResetOverrides} disabled={dangerBusy}>{dangerBusy ? "清空中…" : "确认清空"}</button>
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setConfirm(null)} disabled={dangerBusy}>取消</button>
              </div>
            )}
            <div className="ob-setrow ob-setrow--split ob-setrow--bordered">
              <div className="ob-setrow__label">
                <strong>恢复默认节奏与预算</strong>
                <span>刷新间隔 5 分钟 · 注入开启 · 常驻 1600 字 / 场景 800 字。不会修改仓库地址与本地覆盖。</span>
              </div>
              <div className="ob-setrow__actions">
                <button type="button" className={cx("ob-btn ob-btn--sm", confirm === "rhythm" ? "ob-btn--danger" : "ob-btn--outline")} onClick={() => armConfirm("rhythm")} disabled={dangerBusy}>
                  <Icon name="reset" size={14} />
                  {confirm === "rhythm" ? "再次点击确认恢复" : "恢复默认值"}
                </button>
              </div>
            </div>
            {confirm === "rhythm" && (
              <div className="ob-confirm">
                <Icon name="alert" size={15} />
                <span>将把刷新间隔、暂停状态、注入开关与两层预算恢复为默认；本地覆盖与数据源保持不变。</span>
                <button type="button" className="ob-btn ob-btn--danger ob-btn--sm" onClick={doResetRhythm} disabled={dangerBusy}>{dangerBusy ? "恢复中…" : "确认恢复"}</button>
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setConfirm(null)} disabled={dangerBusy}>取消</button>
              </div>
            )}
            {dangerError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {dangerError}</div>}
          </section>
        </div>

        <aside className="ob-settings-side">
          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-violet"><Icon name="terminal" size={19} /></span>
              <div><h2>Agent 工具带</h2><p>四个原生 DSH 工具随插件注册，不占提示词预算。</p></div>
            </div>
            <div className="ob-tool-docs">
              {TOOL_DOCS.map((tool) => (
                <div key={tool.name} className="ob-tool-doc">
                  <span className="ob-tool-doc__icon"><Icon name={tool.icon} size={15} /></span>
                  <div><code>{tool.name}</code><p>{tool.desc}</p></div>
                </div>
              ))}
            </div>
            <div className="ob-tool-docs__foot"><Icon name="info" size={13} /> 工具只读取本地同步缓存，不会修改仓库；停用某条规范后仍可通过 onboard_get 取回正文。</div>
          </section>

          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-amber"><Icon name="lock" size={19} /></span>
              <div><h2>认证与隐私</h2><p>私有仓库通过只读令牌访问；凭证只驻留进程内存。</p></div>
            </div>
            <ul className="ob-privacy">
              <li><Icon name="check" size={14} /><span>令牌来源：环境变量 <code>ONBOARD_SYNC_GITHUB_TOKEN</code>、<code>ONBOARD_SYNC_TOKEN</code>、<code>GITHUB_TOKEN</code>、<code>GH_TOKEN</code>，或本机 <code>gh auth token</code>。</span></li>
              <li><Icon name="check" size={14} /><span>标准正文、覆盖与设置只保存在本机数据目录；不发送到第三方服务。</span></li>
              <li><Icon name="check" size={14} /><span>仅读取配置仓库中的规范文件；插件不会向 GitHub 写入内容。</span></li>
              <li><Icon name="check" size={14} /><span>只读令牌缺失或过期时，旧缓存继续生效并在界面提示原因。</span></li>
            </ul>
            <div className="ob-data-path">
              <span>数据目录</span>
              <code title={storage?.dataDir}>{storage?.dataDir || "—"}</code>
              <span>状态文件</span>
              <code title={storage?.statePath}>{storage?.statePath || "—"}</code>
              <span>上次同步尝试</span>
              <code>{status?.lastAttemptAt ? formatFullDate(status.lastAttemptAt) : "—"}</code>
            </div>
          </section>

          <section className="ob-card ob-setcard ob-setcard--compact ob-aboutcard">
            <div className="ob-aboutcard__brand">
              <span className="ob-aboutcard__mark"><Icon name="orbit" size={22} /></span>
              <div><strong>同频 Onboard Sync</strong><span>v{pluginVersion || "2.0.0"} · DeepSeek Harness 插件</span></div>
            </div>
            <p>把团队开发流程与注意事项，变成会自己抵达会话的活规范。</p>
            <div className="ob-aboutcard__links">
              <a href={repoUrl} target="_blank" rel="noreferrer noopener"><Icon name="github" size={14} /> 标准仓库 <Icon name="arrowUpRight" size={12} /></a>
              <button type="button" onClick={() => navigate("flow")}><Icon name="flow" size={14} /> 查看标准流 <Icon name="arrowRight" size={12} /></button>
              <button type="button" onClick={() => navigate("injection")}><Icon name="eye" size={14} /> 注入实验室 <Icon name="arrowRight" size={12} /></button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
