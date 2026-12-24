import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../icons.jsx";
import { LANES, cx, formatChars, formatCountdown, formatRelative, formatSeconds, refLabel, shortSha, syncInfo } from "../ui.jsx";
import { countUnit, t } from "../i18n.js";
const FLOW_EDGES = [{
  from: "source",
  to: "engine",
  tone: "neutral",
  kind: "context"
}, {
  from: "engine",
  to: "always",
  tone: "mint",
  kind: "context"
}, {
  from: "engine",
  to: "matching",
  tone: "cyan",
  kind: "context"
}, {
  from: "engine",
  to: "manual",
  tone: "amber",
  kind: "tool"
}, {
  from: "always",
  to: "context",
  tone: "mint",
  kind: "context"
}, {
  from: "matching",
  to: "context",
  tone: "cyan",
  kind: "context"
}, {
  from: "always",
  to: "tools",
  tone: "amber",
  kind: "tool"
}, {
  from: "matching",
  to: "tools",
  tone: "amber",
  kind: "tool"
}, {
  from: "manual",
  to: "tools",
  tone: "amber",
  kind: "tool"
}];
function FlowArrow({
  tone
}) {
  return <span className={cx("ob-flow-arrow", `is-${tone}`)} aria-hidden="true">
      <span />
      <Icon name="chevronRight" size={15} />
    </span>;
}
export function FlowView({
  data,
  now,
  navigate,
  openStandard,
  setFilter,
  refresh,
  refreshing
}) {
  const {
    settings,
    status,
    repository,
    manifest,
    counts,
    standards,
    injection
  } = data;
  const info = syncInfo(data);
  const paused = Boolean(settings.paused);
  const intervalMs = settings.refreshIntervalSeconds * 1000;
  const nextAt = status.nextSyncAt ? new Date(status.nextSyncAt).getTime() : null;
  const remaining = nextAt ? nextAt - now : null;
  const hasSchedule = Boolean(nextAt) && !paused && !status.syncing;
  const wrapRef = useRef(null);
  const nodeRefs = useRef({});
  const [canvas, setCanvas] = useState({
    width: 0,
    height: 0
  });
  const [edges, setEdges] = useState([]);
  const [mobile, setMobile] = useState(false);
  const lanes = useMemo(() => {
    const result = {
      always: [],
      matching: [],
      manual: []
    };
    for (const standard of standards) {
      if (standard.enabled && result[standard.effectiveActivation]) result[standard.effectiveActivation].push(standard);
    }
    for (const key of Object.keys(result)) result[key].sort((a, b) => a.order - b.order);
    return result;
  }, [standards]);
  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    setCanvas({
      width,
      height
    });
    if (width < 900) {
      setMobile(true);
      setEdges([]);
      return;
    }
    setMobile(false);
    const wrapRect = wrap.getBoundingClientRect();
    const port = (key, side) => {
      const el = nodeRefs.current[key];
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - wrapRect.left + (side === "right" ? rect.width : 0),
        y: rect.top - wrapRect.top + rect.height / 2
      };
    };
    const nextEdges = [];
    for (const edge of FLOW_EDGES) {
      const start = port(edge.from, "right");
      const end = port(edge.to, "left");
      if (!start || !end || end.x <= start.x) continue;
      const bend = Math.max(34, Math.min(110, (end.x - start.x) * 0.48));
      const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${(start.x + bend).toFixed(1)} ${start.y.toFixed(1)}, ${(end.x - bend).toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      nextEdges.push({
        ...edge,
        d,
        key: `${edge.from}-${edge.to}-${edge.kind}`
      });
    }
    setEdges(nextEdges);
  }, []);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    schedule();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(wrap);
    window.addEventListener("resize", schedule);
    const timer = setTimeout(schedule, 260);
    if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [measure, data.generatedAt, data.counts.always, data.counts.matching, data.counts.manual, data.status.state]);
  const registerNode = key => el => {
    if (el) nodeRefs.current[key] = el;else delete nodeRefs.current[key];
  };
  const resident = injection?.resident || {
    chars: 0,
    included: []
  };
  const primarySession = injection?.activeSessions?.[0] || null;
  const contextualChars = primarySession?.contextual?.chars ?? 0;
  function jumpToLane(laneKey) {
    setFilter({
      query: "",
      lane: laneKey,
      category: "all"
    });
    navigate("standards");
  }
  const laneCopy = {
    always: {
      desc: t("每次都自动进入 system prompt，只保留一句话规则。"),
      target: "context"
    },
    matching: {
      desc: t("glob 命中工作区时追加；未命中时不占任何预算。"),
      target: "context"
    },
    manual: {
      desc: t("不进入上下文；Agent 通过 onboard_get 展开完整正文。"),
      target: "tools"
    }
  };
  const laneOrder = ["always", "matching", "manual"];
  return <div className="ob-page ob-flow">
      <header className="ob-pagehead">
        <div>
          <div className="ob-eyebrow"><span className="ob-eyebrow__dot" />FLOW CANVAS <span className="ob-eyebrow__slash">/</span>{t(" 标准流")}</div>
        <h1 className="ob-pagehead__title">{t("标准流")}</h1>
          <p className="ob-pagehead__desc">{t("受 DeepSeek Flow 画布思路启发，把「同频」的同步与分层注入画成一张实时地图：左边是团队事实源，右边是 DSH 会话抵达点。每条连线都对应一份真实生效的规范。")}</p>
        </div>
        <div className="ob-pagehead__side">
          <div className="ob-pagehead__count"><strong>{counts.enabled}</strong><span>{t("条正在流动")}</span></div>
          <div className="ob-pagehead__count-sub">{t("全部连线由当前状态实时计算")}</div>
        </div>
      </header>

      <section className="ob-flow-card">
        <div className="ob-flow-card__bar">
          <div className="ob-flow-card__bar-left">
            <span className="ob-flow-card__live"><span className={cx("ob-live-dot", status.syncing && "is-pulsing")} /> LIVE FLOW</span>
            <span className="ob-flow-card__rev">rev <code>{status.revision ? shortSha(status.revision, 9) : "seed"}</code></span>
            {manifest?.version && <span className="ob-flow-card__rev">v{manifest.version}</span>}
          </div>
          <div className="ob-flow-card__bar-right">
            <span className={cx("ob-statuspill", `is-${info.tone}`)}>
              <span className={cx("ob-status-dot", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
              {info.label}
            </span>
            <button type="button" className="ob-btn ob-btn--outline ob-btn--sm" onClick={refresh} disabled={refreshing || status.syncing}>
              <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
              {refreshing || status.syncing ? t("同步中…") : t("立即同步")}
            </button>
          </div>
        </div>

        <div ref={wrapRef} className={cx("ob-flow-canvas", mobile && "is-mobile", paused && "is-paused")} style={{
        "--flow-dots": "var(--ob-grid)"
      }}>
          <div className="ob-flow-canvas__glow" aria-hidden="true" />
          {!mobile && edges.length > 0 && <svg className="ob-flow-edges" width={canvas.width} height={canvas.height} viewBox={`0 0 ${canvas.width} ${canvas.height}`} aria-hidden="true">
              <defs>
                {["neutral", "mint", "cyan", "amber"].map(tone => <marker key={tone} id={`ob-arrow-${tone}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={`ob-arrowhead is-${tone}`} />
                  </marker>)}
                <linearGradient id="ob-edge-mint" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="var(--ob-mint)" stopOpacity=".2" /><stop offset="100%" stopColor="var(--ob-mint)" stopOpacity=".9" /></linearGradient>
                <linearGradient id="ob-edge-cyan" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="var(--ob-cyan)" stopOpacity=".2" /><stop offset="100%" stopColor="var(--ob-cyan)" stopOpacity=".9" /></linearGradient>
                <linearGradient id="ob-edge-amber" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="var(--ob-amber)" stopOpacity=".25" /><stop offset="100%" stopColor="var(--ob-amber)" stopOpacity=".9" /></linearGradient>
              </defs>
              {edges.map(edge => <g key={edge.key} className={cx("ob-edge", `is-${edge.tone}`, `is-${edge.kind}`)}>
                  <path className="ob-edge__base" d={edge.d} markerEnd={`url(#ob-arrow-${edge.tone})`} />
                  <path className="ob-edge__flow" d={edge.d} />
                </g>)}
            </svg>}

          <div className="ob-flow-col ob-flow-col--source">
            <div className="ob-flow-colhead"><span>01</span><div><strong>{t("源头")}</strong><small>SOURCE</small></div></div>
            <div ref={registerNode("source")} className="ob-flow-node ob-flow-node--source">
              <div className="ob-node__top">
                <span className="ob-node__icon is-ink"><Icon name="github" size={19} /></span>
                <span className="ob-node__kind">TEAM REPOSITORY</span>
                <span className="ob-node__badge"><Icon name="lock" size={10} /> PRIVATE</span>
              </div>
              <strong className="ob-node__title">{t("团队标准仓库")}</strong>
              <code className="ob-node__repo">{repository.owner}/{repository.repo}</code>
              <p className="ob-node__desc">{t("规范、版本与修订记录的唯一事实源。团队成员在这里提交、评审与演进标准。")}</p>
              <div className="ob-node__facts">
                <span><Icon name="flow" size={13} /> {refLabel(repository)}</span>
                <span><Icon name="hash" size={13} /> {status.revision ? shortSha(status.revision, 8) : "seed"}</span>
                <span><Icon name="library" size={13} /> {counts.total}{countUnit(counts.total, " 条规范", " standard", " standards")}</span>
              </div>
              <a className="ob-node__link" href={repository.url} target="_blank" rel="noreferrer noopener" onClick={event => event.stopPropagation()}>
                <Icon name="github" size={14} />{t(" 在 GitHub 打开 ")}<Icon name="arrowUpRight" size={13} />
              </a>
            </div>
            <div className="ob-flow-colnote">{t("团队共享 · 单一事实源")}</div>
          </div>

          <FlowArrow tone="neutral" />

          <div className="ob-flow-col ob-flow-col--engine">
            <div className="ob-flow-colhead"><span>02</span><div><strong>{t("同步引擎")}</strong><small>SYNC ENGINE</small></div></div>
            <div ref={registerNode("engine")} className="ob-flow-node ob-flow-node--engine">
              <div className="ob-node__top">
                <span className="ob-node__icon is-ink"><Icon name="orbit" size={19} /></span>
                <span className="ob-node__kind">ONBOARD SYNC</span>
                <span className={cx("ob-node__pulse", `is-${info.tone}`, info.pulsing && "is-pulsing")} />
              </div>
              <strong className="ob-node__title">{t("同频同步引擎")}</strong>
              <p className="ob-node__desc">{t("按可调节奏轮询 GitHub；仅当修订变化时替换缓存，失败时保留旧版并退避重试。")}</p>
              <div className="ob-node__timer">
                <strong>{status.syncing ? "SYNC" : hasSchedule ? formatCountdown(remaining) : paused ? "PAUSED" : "--:--"}</strong>
                <span>{status.syncing ? t("正在拉取最新修订") : hasSchedule ? t("距离下次校验") : paused ? t("自动轮询已暂停") : t("等待调度")}</span>
              </div>
              <div className="ob-node__facts">
                <span><Icon name="clock" size={13} />{t(" 每 ")}{formatSeconds(settings.refreshIntervalSeconds)}</span>
                <span><Icon name="check" size={13} />{t(" 上次 ")}{formatRelative(status.lastSuccessAt, now)}</span>
              </div>
              <button type="button" className="ob-node__link is-button" onClick={refresh} disabled={refreshing || status.syncing}>
                <Icon name="refresh" size={14} className={refreshing || status.syncing ? "ob-spin" : ""} />
                {refreshing || status.syncing ? t("同步中…") : t("立即同步")} <Icon name="arrowRight" size={13} />
              </button>
            </div>
            <div className="ob-flow-colnote">{t("仅修订变化时替换缓存")}</div>
          </div>

          <FlowArrow tone="cyan" />

          <div className="ob-flow-col ob-flow-col--lanes">
            <div className="ob-flow-colhead"><span>03</span><div><strong>{t("分层路由")}</strong><small>TRIAGE</small></div></div>
            {laneOrder.map(key => {
            const lane = LANES[key];
            const items = lanes[key];
            return <div key={key} ref={registerNode(key)} className={cx("ob-flow-node ob-flow-node--lane", `is-${lane.tone}`)}>
                  <div className="ob-node__top">
                    <span className={cx("ob-node__icon", `is-${lane.tone}`)}><Icon name={lane.icon} size={17} /></span>
                    <span className="ob-node__kind">{lane.english} · {lane.label}</span>
                    <span className={cx("ob-node__count", `is-${lane.tone}`)}>{items.length}</span>
                  </div>
                  <strong className="ob-node__title">{lane.long}</strong>
                  <p className="ob-node__desc">{laneCopy[key].desc}</p>
                  <div className="ob-flow-pills">
                    {items.length > 0 ? items.map(standard => <button key={standard.id} type="button" className="ob-flow-pill" onClick={() => openStandard(standard.id)} title={standard.rule}>
                        <span className={cx("ob-dot", `ob-dot--${lane.tone}`)} />
                        {standard.title}
                      </button>) : <span className="ob-node__none">{t("暂无启用的规范")}</span>}
                  </div>
                  <div className="ob-node__lane-foot">
                    <span>{key === "always" || key === "matching" ? t("自动进入上下文") : t("仅工具层可见")}</span>
                    <button type="button" className="ob-node__link is-inline" onClick={() => jumpToLane(key)}>{t("查看全部 ")}<Icon name="arrowRight" size={12} />
                    </button>
                  </div>
                </div>;
          })}
          </div>

          <FlowArrow tone="mint" />

          <div className="ob-flow-col ob-flow-col--dest">
            <div className="ob-flow-colhead"><span>04</span><div><strong>{t("抵达")}</strong><small>ARRIVAL</small></div></div>
            <div ref={registerNode("context")} className="ob-flow-node ob-flow-node--context">
              <div className="ob-node__top">
                <span className="ob-node__icon is-mint"><Icon name="sparkle" size={18} /></span>
                <span className="ob-node__kind">DSH SYSTEM PROMPT</span>
                <span className="ob-node__badge is-mint">LIVE SECTION</span>
              </div>
              <strong className="ob-node__title">{t("会话上下文")}</strong>
              <p className="ob-node__desc">{t("Host 在每次组装时动态渲染：规范一更新，下一次组装自然采用新内容，不追加历史段落。")}</p>
              <div className="ob-contextstats">
                <div><span><i className="ob-dot ob-dot--mint" />{t(" 常驻")}</span><b>{formatChars(resident.chars)}<small>{t(" 字")}</small></b></div>
                <div><span><i className="ob-dot ob-dot--cyan" />{t(" 场景")}</span><b>{formatChars(contextualChars)}<small>{t(" 字")}</small></b></div>
              </div>
              <div className="ob-node__facts">
                <span><Icon name="bolt" size={13} /> {resident.included?.length ?? 0}{t(" 条常驻规则")}</span>
                <span><Icon name="target" size={13} /> {contextualChars > 0 ? t("{{v0}} 条场景命中", {
                  v0: primarySession?.matched?.length ?? 0
                }) : t("当前无场景命中")}</span>
              </div>
              <button type="button" className="ob-node__link is-button" onClick={() => navigate("injection")}>
                <Icon name="eye" size={14} />{t(" 在注入实验室查看真实预览 ")}<Icon name="arrowRight" size={13} />
              </button>
            </div>
            <div className="ob-flow-connector-label"><span>{t("按需展开")}</span></div>
            <div ref={registerNode("tools")} className="ob-flow-node ob-flow-node--tools">
              <div className="ob-node__top">
                <span className="ob-node__icon is-amber"><Icon name="terminal" size={18} /></span>
                <span className="ob-node__kind">NATIVE TOOL LAYER</span>
                <span className="ob-node__badge is-amber">0 PROMPT CHARS</span>
              </div>
              <strong className="ob-node__title">{t("DSH 原生工具")}</strong>
              <p className="ob-node__desc">{t("完整正文按需取回，不占系统提示词。")}</p>
              <div className="ob-node__tools">
                {["onboard_list", "onboard_search", "onboard_get", "onboard_sync"].map(tool => <code key={tool}>{tool}</code>)}
              </div>
              <div className="ob-node__facts">
                <span><Icon name="search" size={13} /> {counts.manual}{t(" 条按需规范")}</span>
                <span><Icon name="layers" size={13} />{t(" 全部 ")}{counts.enabled}{t(" 条可检索")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ob-flow-card__legend">
          <div className="ob-flow-legend">
            <span><i className="ob-legend-line is-solid" />{t(" 写入会话上下文")}</span>
            <span><i className="ob-legend-line is-dashed" />{t(" 工具按需检索")}</span>
            <span><i className="ob-legend-line is-dot" />{t(" 当前状态实时计算")}</span>
          </div>
          <span className="ob-flow-card__hint"><Icon name="info" size={13} />{t(" 点击节点里的规范即可阅读正文；点击「查看全部」跳到规范库对应分层。")}</span>
        </div>
      </section>

      <div className="ob-flow-summary">
        <div className="ob-flow-summary__item">
          <span className="ob-flow-summary__no">A</span>
          <div><strong>{t("无需复制粘贴")}</strong><p>{t("规范经 Host 注入，开发者零操作；每 ")}{formatSeconds(settings.refreshIntervalSeconds)}{t(" 自动校验一次修订。")}</p></div>
        </div>
        <div className="ob-flow-summary__item">
          <span className="ob-flow-summary__no">B</span>
          <div><strong>{t("预算显式可控")}</strong><p>{t("常驻 + 场景两层共享可见预算；超出立即提示，不静默丢弃。")}</p></div>
        </div>
        <div className="ob-flow-summary__item">
          <span className="ob-flow-summary__no">C</span>
          <div><strong>{t("团队各取所需")}</strong><p>{t("优先级、生效方式、启停、预算与仓库节奏均可调，覆盖只在本机生效。")}</p></div>
        </div>
      </div>
    </div>;
}
