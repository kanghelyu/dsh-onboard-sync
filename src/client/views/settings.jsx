import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { cx, formatCountdown, formatRelative, formatSeconds, formatFullDate, shortSha, syncInfo, refLabel, Toggle } from "../ui.jsx";
import { rangeFillStyle } from "../range-fill.js";
import { t } from "../i18n.js";
const INTERVAL_PRESETS = () => [{
  seconds: 30,
  label: t("30 秒"),
  hint: t("高频")
}, {
  seconds: 60,
  label: t("1 分钟"),
  hint: t("实时")
}, {
  seconds: 300,
  label: t("5 分钟"),
  hint: t("推荐")
}, {
  seconds: 900,
  label: t("15 分钟"),
  hint: t("从容")
}, {
  seconds: 1800,
  label: t("30 分钟"),
  hint: t("低频")
}, {
  seconds: 3600,
  label: t("1 小时"),
  hint: t("省流")
}];
const MIN_INTERVAL = 15;
const MAX_INTERVAL = 86400;
const SLIDER_MAX = 3600;
const TOOL_DOCS = () => [{
  name: "onboard_list",
  icon: "list",
  desc: t("返回紧凑规范索引（id、标题、rule、优先级、激活方式、标签、负责人），支持关键词、激活方式、工作区过滤与包含已停用项。")
}, {
  name: "onboard_search",
  icon: "search",
  desc: t("中英文主题检索：中文按二元组覆盖率、英文支持词形变化，按字段权重排序返回最相关的规则。")
}, {
  name: "onboard_get",
  icon: "file",
  desc: t("按 id 取回完整标准正文、检查清单与场景说明，适合动手前核对细节。")
}, {
  name: "onboard_sync",
  icon: "refresh",
  desc: t("让 Agent 主动检查远端修订并返回差异；失败时保留旧缓存并给出原因。")
}];
const DEFAULT_RHYTHM = {
  refreshIntervalSeconds: 300,
  paused: false,
  maxChars: 1600,
  contextualMaxChars: 800
};
const PROMPT_BATCH_LIMIT = 32;
const PROMPT_DEFAULT_MODEL = "__default__";
function promptModelValue(model) {
  return model && typeof model.provider === "string" && typeof model.model === "string" ? JSON.stringify({
    provider: model.provider,
    model: model.model
  }) : PROMPT_DEFAULT_MODEL;
}
function parsePromptModelValue(value) {
  if (value === PROMPT_DEFAULT_MODEL) return null;
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed.provider === "string" && typeof parsed.model === "string") {
      return {
        provider: parsed.provider,
        model: parsed.model
      };
    }
  } catch {}
  return undefined;
}
export function SettingsView({
  data,
  now,
  saveSettings,
  resetOverrides,
  startPromptRefresh,
  cancelPromptRefresh,
  resetPromptOverrides,
  pushToast,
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
    storage,
    version: pluginVersion
  } = data;
  const info = syncInfo(data);
  const promptRefresh = data.promptRefresh || {};
  const promptSettings = settings.promptRefresh || {
    enabled: false,
    model: null
  };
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
  const [promptBusy, setPromptBusy] = useState(false);
  const [promptActionBusy, setPromptActionBusy] = useState(false);
  const [promptError, setPromptError] = useState(null);
  const [promptResetArmed, setPromptResetArmed] = useState(false);
  const promptPrevStateRef = useRef(promptRefresh.state);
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
  useEffect(() => {
    const previous = promptPrevStateRef.current;
    promptPrevStateRef.current = promptRefresh.state;
    if (previous !== "running") return;
    const run = promptRefresh.lastRun;
    if (promptRefresh.state === "done") {
      pushToast({
        kind: run?.state === "partial" ? "info" : "success",
        title: run?.state === "partial" ? t("提示词已部分更新") : t("提示词已更新"),
        message: run?.updated ? t("已更新 {{v0}} 条；下一次会话组装起生效。", {
          v0: run.updated
        }) : t("下一次会话组装起生效。")
      });
    } else if (promptRefresh.state === "error") {
      pushToast({
        kind: "error",
        title: t("提示词更新未完成"),
        message: promptRefresh.error?.message || t("请稍后重试；已有提示词保持不变。")
      });
    }
  }, [promptRefresh.state, promptRefresh.lastRun, promptRefresh.error, pushToast]);
  const intervalNumber = Number(intervalInput);
  const intervalInt = Number.isFinite(intervalNumber) ? Math.round(intervalNumber) : NaN;
  const intervalValid = Number.isFinite(intervalNumber) && intervalInt >= MIN_INTERVAL && intervalInt <= MAX_INTERVAL && /^\s*\d+\s*$/.test(intervalInput);
  const intervalDirty = intervalValid && intervalInt !== settings.refreshIntervalSeconds;
  const intervalPreview = intervalValid ? intervalInt : settings.refreshIntervalSeconds;
  const intervalSlider = Math.min(SLIDER_MAX, Math.max(MIN_INTERVAL, intervalPreview));
  const overridden = useMemo(() => (standards || []).filter(standard => standard.overridden), [standards]);
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? Math.max(0, nextAt - now) : null;
  const promptModel = promptRefresh.model || {
    defaultAvailable: false,
    customAllowed: false,
    routes: [],
    defaultRoute: null,
    configured: null,
    configuredAvailable: true,
    canStart: false,
    error: null
  };
  const promptRoutes = Array.isArray(promptModel.routes) ? promptModel.routes : [];
  const promptCounts = promptRefresh.counts || {
    eligible: 0,
    refreshed: 0,
    stale: 0
  };
  const promptRunning = promptRefresh.state === "running";
  const promptConfigured = promptSettings.model || null;
  const promptConfiguredUnavailable = Boolean(promptConfigured && !promptModel.configuredAvailable);
  const promptCanEnable = Boolean(promptModel.defaultAvailable && promptModel.configuredAvailable);
  const promptSelectDisabled = promptBusy || promptRunning || (!promptModel.customAllowed && !promptConfigured);
  const promptLimitExceeded = promptCounts.eligible > PROMPT_BATCH_LIMIT;
  const promptLastRun = promptRefresh.lastRun || null;
  const repoDirty = repoOwner.trim() !== repository.owner || repoName.trim() !== repository.repo || repoRef.trim() !== repository.ref;
  const repoValid = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(repoOwner.trim()) && /^[A-Za-z0-9._-]{1,100}$/.test(repoName.trim()) && /^(auto|[A-Za-z0-9._/-]{1,200})$/.test(repoRef.trim());
  async function applyInterval() {
    if (!intervalValid) {
      setIntervalError(t("请输入 {{v0}}–{{v1}} 之间的整数秒数。", {
        v0: MIN_INTERVAL,
        v1: MAX_INTERVAL
      }));
      return;
    }
    setIntervalBusy(true);
    setIntervalError(null);
    try {
      await saveSettings({
        refreshIntervalSeconds: intervalInt
      });
      pushToast({
        kind: "success",
        title: t("同步节奏已更新"),
        message: t("每 {{v0}} 校验一次远端修订。", {
          v0: formatSeconds(intervalInt)
        })
      });
    } catch (error) {
      setIntervalError(error?.message || t("保存失败，请稍后重试。"));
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
      await saveSettings({
        paused: next
      });
      pushToast({
        kind: next ? "info" : "success",
        title: next ? t("已暂停自动刷新") : t("已恢复自动刷新"),
        message: next ? t("已有规范继续生效；可随时手动同步或恢复。") : t("将每 {{v0}} 自动校验一次。", {
          v0: formatSeconds(settings.refreshIntervalSeconds)
        })
      });
    } catch (error) {
      pushToast({
        kind: "error",
        title: t("操作失败"),
        message: error?.message || t("请稍后重试")
      });
    } finally {
      setPausedBusy(false);
    }
  }
  async function toggleInjection(next) {
    setInjectBusy(true);
    try {
      await saveSettings({
        injection: {
          enabled: next
        }
      });
      pushToast({
        kind: next ? "success" : "info",
        title: next ? t("已开启上下文注入") : t("已关闭上下文注入"),
        message: next ? t("下一次会话组装时自动生效。") : t("工具检索仍可用；系统提示词不再包含团队标准。")
      });
    } catch (error) {
      pushToast({
        kind: "error",
        title: t("操作失败"),
        message: error?.message || t("请稍后重试")
      });
    } finally {
      setInjectBusy(false);
    }
  }
  async function togglePromptAuto(next) {
    if (next && !promptCanEnable) {
      setPromptError(!promptModel.defaultAvailable ? t("当前没有可用的 Subagent 服务，无法开启自动更新。") : t("已选的更新模型当前不可用，请先重新选择模型。"));
      return;
    }
    setPromptBusy(true);
    setPromptError(null);
    try {
      await saveSettings({
        promptRefresh: {
          enabled: next,
          model: promptSettings.model ?? null
        }
      });
      pushToast({
        kind: next ? "success" : "info",
        title: next ? t("已开启提示词自动更新") : t("已关闭提示词自动更新"),
        message: next ? t("仓库下一次校验到内容变化后，会用 Subagent 更新注入提示词。") : t("已有提示词覆盖继续生效；仍可手动更新。")
      });
    } catch (error) {
      setPromptError(error?.message || t("保存失败，请稍后重试。"));
    } finally {
      setPromptBusy(false);
    }
  }
  async function changePromptModel(event) {
    const next = parsePromptModelValue(event.target.value);
    if (next === undefined) return;
    setPromptBusy(true);
    setPromptError(null);
    try {
      await saveSettings({
        promptRefresh: {
          enabled: promptSettings.enabled,
          model: next
        }
      });
      pushToast({
        kind: "success",
        title: t("提示词更新模型已保存"),
        message: next ? t("后续更新将使用 {{v0}}。", {
          v0: `${next.provider} / ${next.model}`
        }) : t("后续更新将跟随 DSH 默认 Subagent 模型。")
      });
    } catch (error) {
      setPromptError(error?.message || t("保存失败，请稍后重试。"));
    } finally {
      setPromptBusy(false);
    }
  }
  async function runPromptRefreshNow() {
    setPromptActionBusy(true);
    setPromptError(null);
    try {
      await startPromptRefresh();
      pushToast({
        kind: "info",
        title: t("已启动提示词更新"),
        message: t("Subagent 正在更新提示词；期间可继续使用当前提示词。")
      });
    } catch (error) {
      setPromptError(error?.message || t("启动失败，请稍后重试。"));
    } finally {
      setPromptActionBusy(false);
    }
  }
  async function cancelPromptRefreshNow() {
    setPromptActionBusy(true);
    setPromptError(null);
    try {
      await cancelPromptRefresh();
    } catch (error) {
      setPromptError(error?.message || t("取消失败，请稍后重试。"));
    } finally {
      setPromptActionBusy(false);
    }
  }
  async function resetPromptOverridesNow() {
    setPromptActionBusy(true);
    setPromptError(null);
    try {
      await resetPromptOverrides();
      setPromptResetArmed(false);
      pushToast({
        kind: "success",
        title: t("已恢复仓库提示词"),
        message: t("已清除 Subagent 生成的提示词覆盖；下一次会话组装使用仓库原文。")
      });
    } catch (error) {
      setPromptError(error?.message || t("恢复失败，请稍后重试。"));
    } finally {
      setPromptActionBusy(false);
    }
  }
  async function applyRepo() {
    if (!repoValid) {
      setRepoError(t("仓库格式不正确：owner 仅字母数字和连字符，repo 可含 . _ -，ref 可含 /，或填 auto 自动识别默认分支。"));
      return;
    }
    setRepoBusy(true);
    setRepoError(null);
    try {
      const nextRef = repoRef.trim();
      await saveSettings({
        repository: {
          owner: repoOwner.trim(),
          repo: repoName.trim(),
          ref: nextRef
        }
      });
      pushToast({
        kind: "success",
        title: t("已切换到该仓库"),
        message: t("已进入 {{v0}}/{{v1}}@{{v2}} 的独立工作区，并开始同步。", {
          v0: repoOwner.trim(),
          v1: repoName.trim(),
          v2: nextRef === "auto" ? t("默认分支") : nextRef
        })
      });
      setRepoOpen(false);
    } catch (error) {
      setRepoError(error?.message || t("切换失败，请检查仓库地址、分支与访问权限。"));
    } finally {
      setRepoBusy(false);
    }
  }
  function armConfirm(kind) {
    clearTimeout(confirmTimer.current);
    setDangerError(null);
    setConfirm(current => current === kind ? null : kind);
    confirmTimer.current = setTimeout(() => setConfirm(null), 6000);
  }
  async function doResetOverrides() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await resetOverrides();
      setConfirm(null);
      pushToast({
        kind: "success",
        title: t("已清空本地覆盖"),
        message: t("所有规范恢复仓库默认的启停与生效方式。")
      });
    } catch (error) {
      setDangerError(error?.message || t("清空失败，请稍后重试。"));
    } finally {
      setDangerBusy(false);
    }
  }
  async function doResetRhythm() {
    setDangerBusy(true);
    setDangerError(null);
    try {
      await saveSettings({
        refreshIntervalSeconds: DEFAULT_RHYTHM.refreshIntervalSeconds,
        paused: false,
        injection: {
          enabled: true,
          maxChars: DEFAULT_RHYTHM.maxChars,
          contextualMaxChars: DEFAULT_RHYTHM.contextualMaxChars
        }
      });
      setConfirm(null);
      pushToast({
        kind: "success",
        title: t("已恢复默认节奏与预算"),
        message: t("刷新间隔 5 分钟，常驻 1600 字 / 场景 800 字，注入已开启。")
      });
    } catch (error) {
      setDangerError(error?.message || t("恢复失败，请稍后重试。"));
    } finally {
      setDangerBusy(false);
    }
  }
  const repoUrl = `https://github.com/${repository.owner}/${repository.repo}`;
  return <div className="ob-page ob-settings">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />PREFERENCES <span className="ob-eyebrow__slash">/</span>{t(" 设置")}</div>
        <h1 className="ob-pagehead__title">{t("设置")}</h1>
          <p className="ob-pagehead__desc">{t("所有选项仅影响本机，不需要向仓库提交任何配置。团队默认由仓库维护；这里的选择是你个人的工作方式。")}</p>
        </div>
        <div className="ob-pagehead__side">
          <div className={cx("ob-statuspill is-" + info.tone)}>
            <span className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
            {info.label}
          </div>
          <div className="ob-pagehead__count-sub">{t("插件 v")}{pluginVersion || "2.0.0"}{t(" · 配置只存本机")}</div>
        </div>
      </header>

      <div className="ob-settings-grid">
        <div className="ob-settings-main">
          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-cyan"><Icon name="clock" size={19} /></span>
              <div><h2>{t("同步节奏")}</h2><p>{t("控制多久检查一次 GitHub 修订，以及是否暂停自动轮询。")}</p></div>
              <div className="ob-setcard__head-side">
                <span className="ob-setcard__label">{t("自动刷新")}</span>
                <Toggle checked={!settings.paused} onChange={next => togglePaused(!next)} disabled={pausedBusy} label={t("自动刷新")} tone="cyan" busy={pausedBusy} />
              </div>
            </div>

            <div className="ob-setrow">
              <div className="ob-setrow__label">
                <strong>{t("刷新间隔")}</strong>
                <span>{t("下一次校验：")}{settings.paused ? t("已暂停") : status.syncing ? t("正在同步") : remaining != null ? t("约 {{v0}} 后", {
                  v0: formatCountdown(remaining)
                }) : t("等待调度")}</span>
              </div>
              <div className="ob-interval">
                <div className="ob-interval__presets">
                  {INTERVAL_PRESETS().map(preset => <button key={preset.seconds} type="button" className={cx("ob-interval__preset", intervalPreview === preset.seconds && "is-active")} onClick={() => {
                  setIntervalInput(String(preset.seconds));
                  setIntervalError(null);
                }}>
                      <strong>{preset.label}</strong><span>{preset.hint}</span>
                    </button>)}
                </div>
                <div className="ob-interval__custom">
                  <div className="ob-interval__slider-wrap">
                    <input type="range" className="ob-range" min={MIN_INTERVAL} max={SLIDER_MAX} step={5} value={intervalSlider} style={rangeFillStyle(intervalSlider, MIN_INTERVAL, SLIDER_MAX)} onChange={event => {
                    setIntervalInput(event.target.value);
                    setIntervalError(null);
                  }} aria-label={t("刷新间隔滑块")} />
                    <div className="ob-interval__ticks"><span>{t("15 秒")}</span><span>{t("1 分钟")}</span><span>{t("15 分钟")}</span><span>{t("1 小时")}</span></div>
                  </div>
                  <div className="ob-interval__number">
                    <button type="button" className="ob-stepbtn" onClick={() => stepInterval(-30)} aria-label={t("减少 30 秒")}><Icon name="minus" size={14} /></button>
                    <div className="ob-interval__field">
                      <input type="number" min={MIN_INTERVAL} max={MAX_INTERVAL} step={1} value={intervalInput} onChange={event => {
                      setIntervalInput(event.target.value);
                      setIntervalError(null);
                    }} onKeyDown={event => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void applyInterval();
                      }
                    }} aria-label={t("自定义刷新间隔（秒）")} />
                      <span>{t("秒 / 次")}</span>
                    </div>
                    <button type="button" className="ob-stepbtn" onClick={() => stepInterval(30)} aria-label={t("增加 30 秒")}><Icon name="plus" size={14} /></button>
                    <button type="button" className="ob-btn ob-btn--primary ob-btn--sm ob-interval__apply" onClick={applyInterval} disabled={!intervalDirty || intervalBusy || !intervalValid}>
                      {intervalBusy ? <span className="ob-btn__spinner" /> : <Icon name="check" size={14} />}
                      {intervalBusy ? t("应用中…") : t("应用间隔")}
                    </button>
                  </div>
                </div>
                <div className="ob-interval__foot">
                  <span className={cx("ob-interval__preview", intervalDirty && "is-dirty")}>
                    {intervalDirty ? <>{t("待应用：每 ")}<strong>{formatSeconds(intervalPreview)}</strong>{t("（")}{intervalPreview}{t(" 秒）")}</> : <>{t("当前生效：每 ")}<strong>{formatSeconds(settings.refreshIntervalSeconds)}</strong>{t("（")}{settings.refreshIntervalSeconds}{t(" 秒）")}</>}
                  </span>
                  <span>{t("可调范围 ")}{MIN_INTERVAL}{t(" 秒 – 24 小时；滑块上限 1 小时，更长间隔可直接输入秒数。")}</span>
                </div>
                {intervalError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {intervalError}</div>}
              </div>
            </div>

            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label"><strong>{t("此刻状态")}</strong><span>{t("上次成功：")}{formatRelative(status.lastSuccessAt, now)}{t(" · 来源：")}{status.source === "github" ? t("GitHub 实时") : status.source === "seed" ? t("内置种子") : t("无")}</span></div>
              <div className="ob-setrow__actions">
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={refresh} disabled={refreshing || status.syncing}>
                  <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
                  {refreshing || status.syncing ? t("同步中…") : t("立即校验一次")}
                </button>
              </div>
            </div>
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-violet"><Icon name="sparkle" size={19} /></span>
              <div><h2>{t("上下文提示词自动更新")}</h2><p>{t("仓库内容更新后，由 Subagent 按你选的模型重写注入用提示词；校验通过且来源未变才生效，来源再变时旧覆盖自动失效。")}</p></div>
              <div className="ob-setcard__head-side">
                <span className="ob-setcard__label">{t("自动更新")}</span>
                <Toggle checked={Boolean(promptSettings.enabled)} onChange={togglePromptAuto} disabled={promptBusy || (!promptSettings.enabled && !promptCanEnable)} label={t("提示词自动更新")} tone="violet" busy={promptBusy} />
              </div>
            </div>
            <div className="ob-promptrefresh">
              <div className="ob-promptrefresh__stats">
                <div className="ob-promptrefresh__stat"><span>{t("可更新标准")}</span><strong>{promptCounts.eligible}</strong></div>
                <div className="ob-promptrefresh__stat"><span>{t("已由 Subagent 刷新")}</span><strong>{promptCounts.refreshed}</strong></div>
                <div className={cx("ob-promptrefresh__stat", promptCounts.stale > 0 && "is-stale")}><span>{t("等待更新")}</span><strong>{promptCounts.stale}</strong></div>
              </div>
              <div className="ob-promptrefresh__controls">
                <label className="ob-promptrefresh__field">
                  <span>{t("更新使用的模型")}</span>
                  <select className="ob-promptrefresh__select" value={promptModelValue(promptSettings.model)} onChange={changePromptModel} disabled={promptSelectDisabled} aria-label={t("提示词更新使用的模型")}>
                    <option value={PROMPT_DEFAULT_MODEL}>{promptModel.defaultRoute ? t("跟随 DSH 默认模型（{{v0}}）", {
                        v0: `${promptModel.defaultRoute.provider} / ${promptModel.defaultRoute.model}`
                      }) : t("跟随 DSH 默认模型")}</option>
                    {promptRoutes.map(route => <option key={promptModelValue(route)} value={promptModelValue(route)}>{route.provider} / {route.model}</option>)}
                    {promptConfiguredUnavailable && <option value={promptModelValue(promptConfigured)} disabled>{promptConfigured.provider} / {promptConfigured.model}{t("（当前不可用）")}</option>}
                  </select>
                </label>
                <div className="ob-promptrefresh__actions">
                  {promptRunning ? <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={cancelPromptRefreshNow} disabled={promptActionBusy}>
                      {promptActionBusy ? <span className="ob-btn__spinner" /> : <Icon name="close" size={14} />}
                      {promptActionBusy ? t("取消中…") : t("取消更新")}
                    </button> : <button type="button" className="ob-btn ob-btn--primary ob-btn--sm" onClick={runPromptRefreshNow} disabled={promptActionBusy || !promptModel.canStart || promptCounts.eligible === 0 || promptLimitExceeded}>
                      {promptActionBusy ? <span className="ob-btn__spinner" /> : <Icon name="sparkle" size={14} />}
                      {promptActionBusy ? t("启动中…") : t("立即更新提示词")}
                    </button>}
                  <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => {
                      setPromptResetArmed(true);
                      setPromptError(null);
                    }} disabled={promptActionBusy || promptRunning || promptRefresh.overridden === 0}>
                    <Icon name="reset" size={14} />{t("恢复仓库提示词")}
                  </button>
                </div>
              </div>
              {!promptModel.defaultAvailable && <div className="ob-promptrefresh__hint is-warn"><Icon name="alert" size={13} /><span>{t("当前宿主没有可用的独立 Subagent 服务，暂时无法更新提示词。")}</span></div>}
              {promptModel.defaultAvailable && !promptModel.customAllowed && <p className="ob-promptrefresh__hint">{t("当前未开放 Subagent 模型自选。请在 DSH 的「插件 → Subagent → 模型选择」中开启「允许 Agent 为子智能体选择模型」并授权模型；未开启时跟随 DSH 默认模型。")}</p>}
              {promptModel.defaultAvailable && promptConfiguredUnavailable && <div className="ob-promptrefresh__hint is-warn"><Icon name="alert" size={13} /><span>{t("已保存的更新模型当前不可用，请重新选择可用模型，或改回默认模型。")}</span></div>}
              {promptModel.defaultAvailable && promptModel.customAllowed && !promptConfiguredUnavailable && <p className="ob-promptrefresh__hint">{t("模型列表来自 DSH 已授权的 Subagent 路由；选择只影响本插件发起的更新。")}</p>}
              {promptCounts.eligible === 0 && <p className="ob-promptrefresh__hint">{t("当前没有已启用且带合法英文 prompt 的标准；启用标准后才能更新提示词。")}</p>}
              {promptLimitExceeded && <div className="ob-promptrefresh__hint is-warn"><Icon name="alert" size={13} /><span>{t("当前有 {{v0}} 条可更新标准，超过单次上限 {{v1}} 条。请先停用部分标准，再分次刷新。", {
                    v0: promptCounts.eligible,
                    v1: PROMPT_BATCH_LIMIT
                  })}</span></div>}
              {promptRunning && <div className="ob-promptrefresh__status is-running"><span className="ob-btn__spinner" /><span>{t("Subagent 正在更新提示词。期间可继续使用当前提示词；完成后下一次会话组装起生效。")}</span></div>}
              {!promptRunning && promptRefresh.error && <div className="ob-promptrefresh__status is-error"><Icon name="alert" size={14} /><span><strong>{t("上一次更新未完成：")}</strong>{promptRefresh.error.message}{promptRefresh.error.hint ? ` ${promptRefresh.error.hint}` : ""}</span></div>}
              {!promptRunning && promptLastRun && <div className="ob-promptrefresh__status"><Icon name={promptLastRun.state === "failed" ? "alert" : "info"} size={14} /><span>{t("最近一次：")}{promptLastRun.reason === "auto" ? t("自动") : t("手动")}{t(" · ")}{promptLastRun.state === "done" ? t("已更新") : promptLastRun.state === "partial" ? t("部分更新") : promptLastRun.state === "cancelled" ? t("已取消") : promptLastRun.state === "skipped" ? t("已跳过") : t("未完成")}{promptLastRun.state === "done" || promptLastRun.state === "partial" ? ` ${promptLastRun.updated} ${t("条")}` : ""}{promptLastRun.modelLabel ? ` · ${promptLastRun.modelLabel}` : ""}{promptLastRun.at && formatRelative(promptLastRun.at, now) ? ` · ${formatRelative(promptLastRun.at, now)}` : ""}</span></div>}
              {!promptRunning && !promptLastRun && promptRefresh.error == null && <p className="ob-promptrefresh__hint">{t("尚未运行。开启自动更新后，会在下一次仓库内容变化时执行；也可以现在手动更新。每次更新会产生一次真实的模型调用。")}</p>}
              {promptRefresh.overridden > 0 && <p className="ob-promptrefresh__hint">{t("当前有 {{v0}} 条提示词来自 Subagent 覆盖；仓库原文仍保留，可随时恢复。", {
                  v0: promptRefresh.overridden
                })}</p>}
              {promptResetArmed && <div className="ob-confirm">
                  <Icon name="alert" size={15} />
                  <span>{t("将清除 {{v0}} 条 Subagent 提示词覆盖，恢复使用仓库原文提示词；不会修改仓库文件，也不会关闭自动更新。", {
                      v0: promptRefresh.overridden
                    })}</span>
                  <button type="button" className="ob-btn ob-btn--danger ob-btn--sm" onClick={resetPromptOverridesNow} disabled={promptActionBusy}>{promptActionBusy ? t("恢复中…") : t("确认恢复")}</button>
                  <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setPromptResetArmed(false)} disabled={promptActionBusy}>{t("取消")}</button>
                </div>}
              {promptError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {promptError}</div>}
            </div>
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-mint"><Icon name="sparkle" size={19} /></span>
              <div><h2>{t("上下文注入")}</h2><p>{t("总开关与预算决定团队标准如何进入 system prompt；逐条启停与优先级在规范库和注入实验室调整。")}</p></div>
              <div className="ob-setcard__head-side">
                <span className="ob-setcard__label">{t("自动注入")}</span>
                <Toggle checked={settings.injection.enabled} onChange={toggleInjection} disabled={injectBusy} label={t("自动注入")} tone="mint" busy={injectBusy} />
              </div>
            </div>
            <div className="ob-injectcfg">
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-mint">{t("常驻预算")}</span>
                <strong>{injection.resident.chars} <small>/ {settings.injection.maxChars}{t(" 字")}</small></strong>
                <p>{t("每次会话都注入的 always 规则，当前 ")}{injection.resident.included?.length ?? 0}{t(" 条。")}</p>
              </div>
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-cyan">{t("场景预算")}</span>
                <strong>{settings.injection.contextualMaxChars} <small>{t("字上限")}</small></strong>
                <p>{t("工作区命中 matching 规则时追加，未命中不占预算。")}</p>
              </div>
              <div className="ob-injectcfg__item">
                <span className="ob-injectcfg__tag is-amber">{t("按需工具")}</span>
                <strong>{counts.manual} <small>{t("条按需")}</small></strong>
                <p>{t("不进入提示词，Agent 通过 onboard_get 取回完整正文。")}</p>
              </div>
            </div>
            <div className="ob-setrow ob-setrow--split">
              <div className="ob-setrow__label"><strong>{t("想精细调节预算？")}</strong><span>{t("逐条查看「常驻 / 场景 / 命中 / 溢出」，并实时预览真实 system prompt。")}</span></div>
              <div className="ob-setrow__actions">
                <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={() => navigate("injection")}><Icon name="eye" size={14} />{t(" 打开注入实验室 ")}<Icon name="arrowRight" size={13} /></button>
              </div>
            </div>
          </section>

          <section className="ob-card ob-setcard">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-amber"><Icon name="sliders" size={19} /></span>
              <div><h2>{t("数据源与本地覆盖")}</h2><p>{t("每个仓库保存各自的规范、文档、草稿与历史；输入另一个仓库或分支会添加并切换到它的独立工作区，不会覆盖当前仓库。")}</p></div>
              <div className="ob-setcard__head-side">
                <a className="ob-btn ob-btn--outline ob-btn--sm" href={repoUrl} target="_blank" rel="noreferrer noopener"><Icon name="github" size={14} />{t(" 打开仓库 ")}<Icon name="arrowUpRight" size={12} /></a>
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
                    <span><Icon name="lock" size={12} />{t(" 私有仓库 · 只读令牌")}</span>
                  </div>
                </div>
              </div>
              <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setRepoOpen(value => !value)} aria-expanded={repoOpen}>
                <Icon name="settings" size={14} /> {repoOpen ? t("收起") : t("切换 / 添加仓库")} <Icon name="chevronDown" size={13} className={cx("ob-chevron", repoOpen && "is-open")} />
              </button>
            </div>
            {repoOpen && <div className="ob-repo-edit">
                <div className="ob-repo-edit__fields">
                  <label><span>Owner</span><input type="text" value={repoOwner} onChange={event => {
                  setRepoOwner(event.target.value);
                  setRepoError(null);
                }} placeholder="kanghelyu" spellCheck={false} /></label>
                  <span className="ob-repo-edit__slash">/</span>
                  <label><span>Repository</span><input type="text" value={repoName} onChange={event => {
                  setRepoName(event.target.value);
                  setRepoError(null);
                }} placeholder="dsh-onboard-sync-standards" spellCheck={false} /></label>
                  <span className="ob-repo-edit__slash">@</span>
                  <label className="is-ref"><span>Branch / Tag</span><input type="text" value={repoRef} onChange={event => {
                  setRepoRef(event.target.value);
                  setRepoError(null);
                }} placeholder={t("auto 或 main")} spellCheck={false} title={t("填 auto 自动识别默认分支；也可填 main、release/2026.12 或任意 tag/分支名")} /></label>
                </div>
                <div className="ob-repo-edit__foot">
          <span><Icon name="info" size={13} />{t(" 保存后会进入该仓库的工作区并立即同步；分支填 auto 会自动识别默认分支；令牌从环境变量或 gh CLI 读取，不写入配置。")}</span>
                  <button type="button" className="ob-btn ob-btn--primary ob-btn--sm" onClick={applyRepo} disabled={!repoDirty || repoBusy || !repoValid}>
                    {repoBusy ? <span className="ob-btn__spinner" /> : <Icon name="check" size={14} />}
          {repoBusy ? t("切换并同步中…") : t("保存并切换")}
                  </button>
                </div>
                {repoError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {repoError}</div>}
              </div>}

            <div className="ob-setrow ob-setrow--split ob-setrow--bordered">
              <div className="ob-setrow__label">
                <strong>{t("本地覆盖 ")}<span className="ob-count-pill">{counts.overridden}</span></strong>
                <span>{overridden.length === 0 ? t("当前没有本地覆盖，所有规范沿用仓库默认。") : overridden.map(standard => standard.title).join("、")}</span>
              </div>
              <div className="ob-setrow__actions">
                <button type="button" className={cx("ob-btn ob-btn--sm", confirm === "overrides" ? "ob-btn--danger" : "ob-btn--outline")} onClick={() => armConfirm("overrides")} disabled={counts.overridden === 0 || dangerBusy}>
                  <Icon name="reset" size={14} />
                  {confirm === "overrides" ? t("再次点击确认清空") : t("清空本地覆盖")}
                </button>
              </div>
            </div>
            {confirm === "overrides" && <div className="ob-confirm">
                <Icon name="alert" size={15} />
                <span>{t("将移除 ")}{counts.overridden}{t(" 条本地停用 / 生效方式覆盖，恢复仓库默认。此操作不可撤销，但不会修改仓库文件。")}</span>
                <button type="button" className="ob-btn ob-btn--danger ob-btn--sm" onClick={doResetOverrides} disabled={dangerBusy}>{dangerBusy ? t("清空中…") : t("确认清空")}</button>
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setConfirm(null)} disabled={dangerBusy}>{t("取消")}</button>
              </div>}
            <div className="ob-setrow ob-setrow--split ob-setrow--bordered">
              <div className="ob-setrow__label">
                <strong>{t("恢复默认节奏与预算")}</strong>
                <span>{t("刷新间隔 5 分钟 · 注入开启 · 常驻 1600 字 / 场景 800 字。不会修改仓库地址与本地覆盖。")}</span>
              </div>
              <div className="ob-setrow__actions">
                <button type="button" className={cx("ob-btn ob-btn--sm", confirm === "rhythm" ? "ob-btn--danger" : "ob-btn--outline")} onClick={() => armConfirm("rhythm")} disabled={dangerBusy}>
                  <Icon name="reset" size={14} />
                  {confirm === "rhythm" ? t("再次点击确认恢复") : t("恢复默认值")}
                </button>
              </div>
            </div>
            {confirm === "rhythm" && <div className="ob-confirm">
                <Icon name="alert" size={15} />
                <span>{t("将把刷新间隔、暂停状态、注入开关与两层预算恢复为默认；本地覆盖与数据源保持不变。")}</span>
                <button type="button" className="ob-btn ob-btn--danger ob-btn--sm" onClick={doResetRhythm} disabled={dangerBusy}>{dangerBusy ? t("恢复中…") : t("确认恢复")}</button>
                <button type="button" className="ob-btn ob-btn--ghost ob-btn--sm" onClick={() => setConfirm(null)} disabled={dangerBusy}>{t("取消")}</button>
              </div>}
            {dangerError && <div className="ob-inline-error"><Icon name="alert" size={14} /> {dangerError}</div>}
          </section>
        </div>

        <aside className="ob-settings-side">
          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-violet"><Icon name="terminal" size={19} /></span>
              <div><h2>{t("Agent 工具带")}</h2><p>{t("四个原生 DSH 工具随插件注册，不占提示词预算。")}</p></div>
            </div>
            <div className="ob-tool-docs">
              {TOOL_DOCS().map(tool => <div key={tool.name} className="ob-tool-doc">
                  <span className="ob-tool-doc__icon"><Icon name={tool.icon} size={15} /></span>
                  <div><code>{tool.name}</code><p>{tool.desc}</p></div>
                </div>)}
            </div>
            <div className="ob-tool-docs__foot"><Icon name="info" size={13} />{t(" 工具只读取本地同步缓存，不会修改仓库；停用某条规范后仍可通过 onboard_get 取回正文。")}</div>
          </section>

          <section className="ob-card ob-setcard ob-setcard--compact">
            <div className="ob-setcard__head">
              <span className="ob-setcard__icon is-amber"><Icon name="lock" size={19} /></span>
              <div><h2>{t("认证与隐私")}</h2><p>{t("私有仓库通过只读令牌访问；凭证只驻留进程内存。")}</p></div>
            </div>
            <ul className="ob-privacy">
              <li><Icon name="check" size={14} /><span>{t("令牌来源：环境变量 ")}<code>ONBOARD_SYNC_GITHUB_TOKEN</code>{t("、")}<code>ONBOARD_SYNC_TOKEN</code>{t("、")}<code>GITHUB_TOKEN</code>{t("、")}<code>GH_TOKEN</code>{t("，或本机 ")}<code>gh auth token</code>{t("。")}</span></li>
              <li><Icon name="check" size={14} /><span>{t("标准正文、覆盖与设置只保存在本机数据目录；仅在你启用或手动触发提示词更新时，相关标准内容会发送给所选模型提供方。")}</span></li>
              <li><Icon name="check" size={14} /><span>{t("仅读取配置仓库中的规范文件；插件不会向 GitHub 写入内容。")}</span></li>
              <li><Icon name="check" size={14} /><span>{t("只读令牌缺失或过期时，旧缓存继续生效并在界面提示原因。")}</span></li>
            </ul>
            <div className="ob-data-path">
              <span>{t("数据目录")}</span>
              <code title={storage?.dataDir}>{storage?.dataDir || "—"}</code>
              <span>{t("状态文件")}</span>
              <code title={storage?.statePath}>{storage?.statePath || "—"}</code>
              <span>{t("上次同步尝试")}</span>
              <code>{status?.lastAttemptAt ? formatFullDate(status.lastAttemptAt) : "—"}</code>
            </div>
          </section>

          <section className="ob-card ob-setcard ob-setcard--compact ob-aboutcard">
            <div className="ob-aboutcard__brand">
              <span className="ob-aboutcard__mark"><Icon name="orbit" size={22} /></span>
              <div><strong>{t("同频 Onboard Sync")}</strong><span>v{pluginVersion || "2.0.0"}{t(" · DeepSeek Harness 插件")}</span></div>
            </div>
            <p>{t("把团队开发流程与注意事项，变成会自己抵达会话的活规范。")}</p>
            <div className="ob-aboutcard__links">
              <a href={repoUrl} target="_blank" rel="noreferrer noopener"><Icon name="github" size={14} />{t(" 标准仓库 ")}<Icon name="arrowUpRight" size={12} /></a>
              <button type="button" onClick={() => navigate("flow")}><Icon name="flow" size={14} />{t(" 查看标准流 ")}<Icon name="arrowRight" size={12} /></button>
              <button type="button" onClick={() => navigate("injection")}><Icon name="eye" size={14} />{t(" 注入实验室 ")}<Icon name="arrowRight" size={12} /></button>
            </div>
          </section>
        </aside>
      </div>
    </div>;
}
