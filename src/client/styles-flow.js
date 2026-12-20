// 同频 Onboard Sync — 同步引擎画廊 + 注入实验室.

export const flow = String.raw`
/* ============================================================
   SYNC FLOW GALLERY
   ============================================================ */
.ob-flow-card{position:relative;overflow:hidden;padding:0;border-radius:22px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 58%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px)}
.ob-flow-card__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,var(--ob-hover),transparent)}
.ob-flow-card__bar-left,.ob-flow-card__bar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ob-flow-card__live{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:7px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);color:var(--ob-mint);font:650 10px var(--ob-font);letter-spacing:.02em}
.ob-flow-card__rev{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-flow-card__rev code{font:550 10px var(--ob-mono);padding:2px 5px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border)}
.ob-flow-card__bar .ob-flow-card__hint{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px}
.ob-flow-canvas{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,.96fr) 22px minmax(0,1.2fr) 22px minmax(0,.92fr);align-items:start;gap:0;padding:20px 16px 18px;overflow:hidden;isolation:isolate}
.ob-flow-canvas__glow{position:absolute;left:12%;top:-80px;width:360px;height:240px;border-radius:50%;background:radial-gradient(closest-side,rgba(111,242,210,.12),transparent);filter:blur(20px);pointer-events:none;z-index:-1}
.ob-flow-canvas::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,var(--ob-grid-line) 1px,transparent 1.2px);background-size:19px 19px;mask-image:linear-gradient(180deg,#000,transparent 86%);-webkit-mask-image:linear-gradient(180deg,#000,transparent 86%)}
.ob-flow-edges{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;overflow:visible}
.ob-edge__base{fill:none;stroke-width:1.3;stroke-linecap:round;opacity:.42}
.ob-edge__flow{fill:none;stroke-width:1.7;stroke-linecap:round;stroke-dasharray:3 10;animation:ob-dash 1.35s linear infinite;filter:drop-shadow(0 0 4px currentColor)}
.ob-edge.is-mint .ob-edge__base{stroke:var(--ob-mint)}
.ob-edge.is-mint .ob-edge__flow{stroke:var(--ob-mint)}
.ob-edge.is-cyan .ob-edge__base{stroke:var(--ob-cyan)}
.ob-edge.is-cyan .ob-edge__flow{stroke:var(--ob-cyan)}
.ob-edge.is-amber .ob-edge__base{stroke:var(--ob-amber)}
.ob-edge.is-amber .ob-edge__flow{stroke:var(--ob-amber)}
.ob-edge.is-neutral .ob-edge__base{stroke:var(--ob-ink-3)}
.ob-edge.is-neutral .ob-edge__flow{stroke:var(--ob-ink-2)}
.ob-edge.is-dashed .ob-edge__base{stroke-dasharray:3 5;opacity:.36}
.ob-edge.is-paused .ob-edge__flow{animation:none;opacity:.42}
.ob-arrowhead.is-mint{color:var(--ob-mint)}
.ob-arrowhead.is-cyan{color:var(--ob-cyan)}
.ob-arrowhead.is-amber{color:var(--ob-amber)}
.ob-arrowhead.is-neutral{color:var(--ob-ink-3)}
.ob-flow-col{position:relative;z-index:4;display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-flow-colhead{display:flex;align-items:flex-start;gap:7px;padding:0 2px 5px;min-height:42px}
.ob-flow-colhead>span{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:650 10px var(--ob-mono);color:var(--ob-ink-3);flex:none;margin-top:1px}
.ob-flow-colhead div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-flow-colhead strong{font-size:11px;font-weight:680;letter-spacing:.01em;color:var(--ob-ink);line-height:1.35}
.ob-flow-colhead small{font-size:10px;line-height:1.45;color:var(--ob-ink-4);letter-spacing:.02em}
.ob-flow-node{position:relative;display:flex;flex-direction:column;gap:4px;min-width:0;padding:11px 11px 10px;border-radius:14px;border:1px solid var(--ob-border);background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-panel-2) 74%,transparent));box-shadow:0 16px 30px -24px rgba(0,0,0,.7),inset 0 1px 0 var(--ob-sheen);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.ob-flow-node:hover{transform:translateY(-2px);border-color:var(--ob-border-2);box-shadow:0 22px 36px -24px rgba(0,0,0,.75),inset 0 1px 0 var(--ob-sheen)}
.ob-flow-node--source{border-color:color-mix(in srgb,var(--ob-ink-3) 28%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 96%,transparent),color-mix(in srgb,var(--ob-panel-3) 55%,transparent))}
.ob-flow-node--engine{border-color:color-mix(in srgb,var(--ob-cyan) 32%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-cyan-soft) 42%,var(--ob-panel-2)));box-shadow:0 20px 38px -26px rgba(0,0,0,.75),0 0 0 1px color-mix(in srgb,var(--ob-cyan) 8%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-flow-node--lane.is-mint{border-color:color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border))}
.ob-flow-node--lane.is-cyan{border-color:color-mix(in srgb,var(--ob-cyan) 24%,var(--ob-border))}
.ob-flow-node--lane.is-amber{border-color:color-mix(in srgb,var(--ob-amber) 24%,var(--ob-border))}
.ob-flow-node--lane.is-mint::before,.ob-flow-node--lane.is-cyan::before,.ob-flow-node--lane.is-amber::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:2px;border-radius:2px;background:currentColor;opacity:.8}
.ob-flow-node--lane.is-mint::before{color:var(--ob-mint)}
.ob-flow-node--lane.is-cyan::before{color:var(--ob-cyan)}
.ob-flow-node--lane.is-amber::before{color:var(--ob-amber)}
.ob-flow-node--context{border-color:color-mix(in srgb,var(--ob-violet) 30%,var(--ob-border));background:linear-gradient(162deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-violet-soft) 40%,var(--ob-panel-2)))}
.ob-flow-node--tools{border-color:color-mix(in srgb,var(--ob-border-strong) 70%,transparent)}
.ob-flow-node__top,.ob-node__top{display:flex;align-items:center;gap:5px;min-width:0}
.ob-node__icon{display:inline-grid;place-items:center;width:23px;height:23px;border-radius:7px;flex:none;background:var(--ob-panel-3);color:var(--ob-ink-2);border:1px solid var(--ob-border)}
.ob-node__icon.is-ink{background:var(--ob-panel-3);color:var(--ob-ink)}
.ob-node__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-node__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent)}
.ob-node__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-node__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 24%,transparent)}
.ob-node__kind{font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-node__badge{margin-left:auto;display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-ink-2);font:600 10px var(--ob-font);white-space:nowrap;flex:none}
.ob-node__badge.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-node__badge.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-node__pulse{width:6px;height:6px;border-radius:50%;flex:none;margin-left:auto;background:var(--ob-ink-3)}
.ob-node__pulse.is-mint{background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-node__pulse.is-cyan{background:var(--ob-cyan);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-node__pulse.is-amber{background:var(--ob-amber);box-shadow:0 0 0 3px var(--ob-amber-soft)}
.ob-node__pulse.is-pulsing{animation:ob-pulse 1.3s ease-in-out infinite}
.ob-node__title{font-size:12px;font-weight:680;letter-spacing:-.01em;line-height:1.4;color:var(--ob-ink);margin-top:2px;overflow-wrap:anywhere}
.ob-flow-node--source .ob-node__title{font-size:12.5px}
.ob-node__repo{font:500 10px var(--ob-mono);color:var(--ob-cyan);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;line-height:1.5}
.ob-node__repo:hover{text-decoration:underline;text-underline-offset:2px}
.ob-node__desc{margin:1px 0 0;font-size:10px;line-height:1.62;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-node__facts{display:flex;flex-direction:column;gap:3px;margin-top:2px}
.ob-node__facts span{display:inline-flex;align-items:center;gap:4px;font-size:10px;line-height:1.5;color:var(--ob-ink-3);min-width:0}
.ob-node__facts .ob-icon{flex:none;color:var(--ob-ink-4)}
.ob-node__timer{display:flex;align-items:baseline;gap:6px;margin-top:4px;padding-top:6px;border-top:1px dashed var(--ob-border)}
.ob-node__timer strong{font:650 17px var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums;line-height:1.2}
.ob-node__timer span{font-size:10px;color:var(--ob-ink-3);line-height:1.45}
.ob-flow-node--engine .ob-node__timer strong{color:var(--ob-cyan)}
.ob-node__link{display:inline-flex;align-items:center;gap:3px;align-self:flex-start;margin-top:3px;padding:0;border:0;background:transparent;color:var(--ob-ink-2);font:550 10px var(--ob-font);line-height:1.5;cursor:pointer;text-align:left}
.ob-node__link:hover{color:var(--ob-mint)}
.ob-node__link.is-inline{color:var(--ob-ink-3);font-weight:500;cursor:default}
.ob-node__link.is-inline:hover{color:var(--ob-ink-3)}
.ob-node__count{font:650 20px/1.2 var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums;margin-top:2px}
.ob-node__count small{font:550 10px var(--ob-font);color:var(--ob-ink-3);letter-spacing:0;margin-left:3px}
.ob-node__count.is-mint{color:var(--ob-mint)}
.ob-node__count.is-cyan{color:var(--ob-cyan)}
.ob-node__count.is-amber{color:var(--ob-amber)}
.ob-node__pills,.ob-flow-pills{display:flex;flex-direction:column;gap:3px;margin-top:3px}
.ob-flow-pill{display:flex;align-items:center;gap:5px;width:100%;padding:4px 6px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;text-align:left;transition:all .15s ease;min-width:0}
.ob-flow-pill:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-flow-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-flow-pill i{width:4px;height:4px;border-radius:50%;flex:none}
.ob-flow-pill i.is-mint{background:var(--ob-mint)}
.ob-flow-pill i.is-cyan{background:var(--ob-cyan)}
.ob-flow-pill i.is-amber{background:var(--ob-amber)}
.ob-flow-pill i.is-violet{background:var(--ob-violet)}
.ob-flow-pill i.is-neutral{background:var(--ob-ink-3)}
.ob-node__none{font-size:10px;line-height:1.6;color:var(--ob-ink-4);padding:3px 0}
.ob-node__lane-foot{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:5px;padding-top:6px;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3);line-height:1.6}
.ob-node__lane-foot code{font:550 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px}
.ob-flow-node__top .ob-node__pulse+ .ob-node__badge{margin-left:0}
.ob-contextstats{display:flex;flex-direction:column;gap:5px;margin-top:3px}
.ob-contextstats>div{display:flex;align-items:center;gap:5px;font-size:10px;color:var(--ob-ink-2)}
.ob-contextstats>div>span{display:inline-flex;align-items:center;gap:4px;flex:1;white-space:nowrap}
.ob-contextstats b{font:650 11px var(--ob-mono);color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-contextstats small{font-size:10px;color:var(--ob-ink-3);min-width:44px;text-align:right}
.ob-contextstats .ob-dot--mint{background:var(--ob-mint)}
.ob-contextstats .ob-dot--cyan{background:var(--ob-cyan)}
.ob-contextstats .ob-dot--amber{background:var(--ob-amber)}
.ob-flow-node__tools,.ob-node__tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:4px}
.ob-flow-node__tools code,.ob-node__tools code{font:550 10px var(--ob-mono);padding:4px 5px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.ob-flow-node__tools code strong,.ob-node__tools code strong{color:var(--ob-mint);font-weight:650}
.ob-flow-arrow{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;align-self:stretch;min-height:80px;padding-top:10px;z-index:5;color:var(--ob-ink-4)}
.ob-flow-arrow>span{font:650 10px var(--ob-mono);letter-spacing:.06em;writing-mode:vertical-rl;text-orientation:mixed;opacity:.72;white-space:nowrap}
.ob-flow-arrow.is-neutral{color:var(--ob-ink-3)}
.ob-flow-arrow.is-mint{color:var(--ob-mint)}
.ob-flow-arrow.is-cyan{color:var(--ob-cyan)}
.ob-flow-arrow .ob-icon{opacity:.8}
.ob-flow-colnote{font-size:10px;line-height:1.65;color:var(--ob-ink-3);padding:8px 9px;border-radius:10px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 65%,transparent);display:flex;gap:5px;align-items:flex-start}
.ob-flow-colnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-flow-colnote code{font:500 10px var(--ob-mono);color:var(--ob-ink-2)}
.ob-flow-col--dest>.ob-flow-node{align-self:stretch}
.ob-flow-col--dest .ob-flow-node--context{flex:1}
.ob-flow-connector-label{position:absolute;left:50%;top:4px;translate:-50% 0;font:600 10px var(--ob-mono);letter-spacing:.06em;color:var(--ob-ink-4);white-space:nowrap;z-index:6;pointer-events:none}
.ob-flow-legend{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;padding-top:11px;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3)}
.ob-flow-card__legend{display:flex;flex-direction:column;min-width:0}
.ob-flow-col--source,.ob-flow-col--engine,.ob-flow-col--lanes{min-width:0}
.ob-flow-legend>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-legend-line{display:inline-block;width:18px;height:0;border-top:1.5px solid var(--ob-ink-3)}
.ob-legend-line.is-solid{border-color:var(--ob-ink-3)}
.ob-legend-line.is-dashed{border-top-style:dashed;border-color:var(--ob-cyan)}
.ob-legend-line.is-dot{width:4px;height:4px;border:0;border-radius:50%;background:var(--ob-mint)}
.ob-flow-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.ob-flow-summary__item{position:relative;display:flex;gap:8px;padding:11px 12px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 62%,transparent)}
.ob-flow-summary__no{font:700 10px var(--ob-mono);color:var(--ob-cyan);letter-spacing:.08em;margin-top:3px;flex:none}
.ob-flow-summary__item strong{display:block;font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;margin-bottom:2px}
.ob-flow-summary__item p{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-flow-canvas.is-mobile{display:flex;flex-direction:column;gap:7px;padding:14px}
.ob-flow-canvas.is-mobile .ob-flow-edges,.ob-flow-canvas.is-mobile .ob-flow-arrow{display:none}
.ob-flow-canvas.is-mobile .ob-flow-col{width:100%}
.ob-flow-canvas.is-mobile .ob-flow-colhead{min-height:0;padding:6px 2px 2px}
.ob-flow-canvas.is-mobile .ob-flow-col--dest{margin-top:5px}
.ob-flow-canvas.is-mobile .ob-flow-summary{grid-template-columns:1fr}

/* ============================================================
   INJECTION LAB
   ============================================================ */
.ob-inj-grid{display:grid;grid-template-columns:minmax(0,352px) minmax(0,1fr);gap:14px;align-items:start}
.ob-inj-controls{display:flex;flex-direction:column;gap:11px;min-width:0;position:sticky;top:0}
.ob-inj-control{padding:16px 16px 14px}
.ob-inj-control .ob-card__head{align-items:flex-start;margin-bottom:11px}
.ob-inj-control .ob-card__title{font-size:14px}
.ob-inj-switchrow{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input);margin-bottom:13px}
.ob-inj-switchrow.is-on{border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:color-mix(in srgb,var(--ob-mint-soft) 55%,var(--ob-input))}
.ob-inj-switchrow.is-off{border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:color-mix(in srgb,var(--ob-amber-soft) 45%,var(--ob-input))}
.ob-inj-switchrow>div{flex:1;min-width:0}
.ob-inj-switchrow strong{display:block;font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5}
.ob-inj-switchrow p{margin:1px 0 0;font-size:10px;line-height:1.55;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-inj-switchrow .ob-minitag{flex:none}
.ob-sliders{display:flex;flex-direction:column;gap:14px}
.ob-slider{display:flex;flex-direction:column;gap:7px}
.ob-slider__head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ob-slider__head label{font-size:10px;font-weight:600;color:var(--ob-ink-2);display:inline-flex;align-items:baseline;gap:6px}
.ob-slider__head label em{font-style:normal;font:650 10px var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4)}
.ob-slider__head output{font:650 14px var(--ob-mono);color:var(--ob-ink);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ob-slider__head output small{font:500 10px var(--ob-font);color:var(--ob-ink-3);margin-left:2px}
.ob-slider__foot{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:space-between;font:500 10px var(--ob-mono);color:var(--ob-ink-4)}
.ob-slider__presets{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;flex:1}
.ob-preset{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 6px;border-radius:6px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;transition:all .14s ease;white-space:nowrap}
.ob-preset:hover{border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-preset.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong)}
.ob-preset span{font:500 10px var(--ob-mono);color:var(--ob-ink-4)}
.ob-preset.is-active span{color:var(--ob-ink-2)}
.ob-inj-budgetfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:11px;padding-top:10px;border-top:1px dashed var(--ob-border)}
.ob-savestate{display:inline-flex;align-items:center;gap:5px;font-size:10px;color:var(--ob-ink-3);line-height:1.5}
.ob-savestate.is-saving{color:var(--ob-cyan)}
.ob-savestate.is-dirty{color:var(--ob-amber)}
.ob-inj-lanes{display:flex;flex-direction:column;gap:4px;margin-top:11px;padding:9px 10px;border-radius:11px;background:var(--ob-input);border:1px solid var(--ob-border)}
.ob-inj-lanes__row{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--ob-ink-2);line-height:1.9}
.ob-inj-lanes__row>span{display:inline-flex;align-items:center;gap:5px;flex:1;white-space:nowrap}
.ob-inj-lanes__row b{font:650 10.5px var(--ob-mono);color:var(--ob-ink);font-variant-numeric:tabular-nums;min-width:14px;text-align:right}
.ob-inj-lanes__row small{font-size:10px;color:var(--ob-ink-3);min-width:84px;text-align:right;white-space:nowrap}
.ob-dot{display:inline-block;width:5px;height:5px;border-radius:50%;flex:none}
.ob-dot--mint{background:var(--ob-mint)}
.ob-dot--cyan{background:var(--ob-cyan)}
.ob-dot--amber{background:var(--ob-amber)}
.ob-dot--rose{background:var(--ob-rose)}
.ob-dot--violet{background:var(--ob-violet)}
.ob-inj-workspace{padding:15px 16px 13px}
.ob-inj-workspace__desc{margin:0 0 9px;font-size:10px;line-height:1.65;color:var(--ob-ink-2)}
.ob-ws-active{margin-bottom:8px}
.ob-ws-active__label{display:block;font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-ink-4);margin-bottom:4px}
.ob-ws-active__chips{display:flex;gap:4px;flex-wrap:wrap}
.ob-ws-chip{display:inline-flex;align-items:center;gap:4px;height:25px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;max-width:100%;transition:all .14s ease}
.ob-ws-chip:hover{border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-ws-chip.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 40%,transparent);background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-ws-chip>span{font:500 10px var(--ob-mono);color:var(--ob-ink-3)}
.ob-ws-input{position:relative;display:flex;align-items:center;gap:6px;height:34px;padding:0 7px 0 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);transition:border-color .15s ease,box-shadow .15s ease}
.ob-ws-input:focus-within{border-color:color-mix(in srgb,var(--ob-cyan) 52%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-ws-input__icon{display:inline-flex;color:var(--ob-ink-3);flex:none}
.ob-ws-input input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--ob-ink);font:500 10px var(--ob-mono)}
.ob-ws-input input::placeholder{font-family:var(--ob-font);color:var(--ob-ink-4)}
.ob-ws-input__clear{display:inline-grid;place-items:center;width:21px;height:21px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);cursor:pointer;flex:none}
.ob-ws-input__clear:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-inj-workspace__hint{display:flex;gap:5px;align-items:flex-start;margin:6px 0 9px;font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-inj-workspace__hint .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-inj-workspace__hint code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 3px;border-radius:4px}
.ob-ws-result{display:flex;flex-direction:column;gap:0;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);overflow:hidden}
.ob-ws-result__row{display:flex;align-items:flex-start;gap:7px;padding:5px 8px;font-size:10px;line-height:1.55;border-bottom:1px dashed var(--ob-border);min-width:0}
.ob-ws-result__row:last-child{border-bottom:0}
.ob-ws-result__row>span:first-child{flex:none;color:var(--ob-ink-3);min-width:79px}
.ob-ws-result__row code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);word-break:break-all;min-width:0}
.ob-ws-result__row .ob-ws-result__hits{color:var(--ob-ink-2);min-width:0;overflow-wrap:anywhere}
.ob-ws-result__hits.is-hit{color:var(--ob-cyan);font-weight:550}
.ob-inj-tip{display:flex;gap:9px;align-items:flex-start;padding:11px 12px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-mint) 18%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint-soft) 60%,transparent),transparent)}
.ob-inj-tip__icon{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);flex:none}
.ob-inj-tip strong{display:block;font-size:10px;font-weight:650;color:var(--ob-ink);line-height:1.5;margin-bottom:2px}
.ob-inj-tip p{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-inj-tip code{font:500 10px var(--ob-mono);color:var(--ob-mint);background:var(--ob-mint-soft);padding:1px 3px;border-radius:4px}

.ob-inj-preview{display:flex;flex-direction:column;gap:11px;min-width:0}
.ob-previewbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 12px;border-radius:13px}
.ob-previewbar__left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.ob-previewbar__live{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink);white-space:nowrap}
.ob-live-dot{width:6px;height:6px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-live-dot.is-pulsing{animation:ob-pulse 1s ease-in-out infinite}
.ob-previewbar__meta{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap}
.ob-previewbar__meta code{font:550 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border)}
.ob-previewbar__right{display:flex;align-items:center;gap:6px}
.ob-layer{padding:15px 16px 13px;position:relative;overflow:hidden}
.ob-layer::before{content:"";position:absolute;left:0;top:0;right:0;height:2px;background:linear-gradient(90deg,var(--layer),transparent 72%);opacity:.8}
.ob-layer--mint{--layer:var(--ob-mint);--layer-soft:var(--ob-mint-soft)}
.ob-layer--cyan{--layer:var(--ob-cyan);--layer-soft:var(--ob-cyan-soft)}
.ob-layer--amber{--layer:var(--ob-amber);--layer-soft:var(--ob-amber-soft)}
.ob-layer.is-off{opacity:.74}
.ob-layer__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-layer__titlewrap{display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1 1 260px}
.ob-layer__no{font:700 25px/1 var(--ob-mono);letter-spacing:-.07em;color:var(--layer);opacity:.9;flex:none;margin-top:1px}
.ob-layer__kicker{display:inline-flex;align-items:center;gap:5px;font:650 10px var(--ob-mono);letter-spacing:.12em;color:var(--layer);margin-bottom:3px}
.ob-layer__title{margin:0 0 2px;font-size:14.5px;font-weight:700;letter-spacing:-.02em;color:var(--ob-ink);line-height:1.35}
.ob-layer__sub{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-2);max-width:520px}
.ob-layer__sub code{font:500 10px var(--ob-mono);color:var(--ob-ink);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px}
.ob-layer__counter{display:flex;align-items:baseline;gap:4px;flex:none;padding:5px 8px;border-radius:8px;background:var(--ob-input);border:1px solid var(--ob-border);font-family:var(--ob-mono)}
.ob-layer__counter strong{font-size:13px;font-weight:650;color:var(--layer);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ob-layer__counter span{font-size:10px;color:var(--ob-ink-3)}
.ob-layer__draftnote{display:flex;align-items:center;gap:5px;margin-bottom:7px;font-size:10px;color:var(--ob-amber);line-height:1.5}
.ob-layer__omitted{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:7px;padding:6px 8px;border-radius:8px;background:var(--ob-amber-soft);border:1px solid color-mix(in srgb,var(--ob-amber) 18%,transparent);font-size:10px;color:var(--ob-amber)}
.ob-layer__omitted>span{display:inline-flex;align-items:center;gap:4px;font-weight:600}
.ob-layer__omitted .ob-minitag{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 25%,transparent);background:transparent}
.ob-layer__matchlist{display:flex;flex-direction:column;gap:4px;margin-bottom:9px}
.ob-matchrow{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);font-size:10px;min-width:0}
.ob-matchrow.is-hit{border-color:color-mix(in srgb,var(--ob-cyan) 34%,transparent);background:color-mix(in srgb,var(--ob-cyan-soft) 42%,var(--ob-input))}
.ob-matchrow__state{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-4);flex:none}
.ob-matchrow.is-hit .ob-matchrow__state{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-matchrow>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-matchrow strong{font-size:10px;font-weight:600;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-matchrow__glob{display:flex;gap:3px;flex-wrap:wrap}
.ob-matchrow__glob code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:1px 4px;border-radius:4px;border:1px solid var(--ob-border);overflow-wrap:anywhere}
.ob-matchrow__result{font-size:10px;font-weight:600;color:var(--ob-ink-3);flex:none;white-space:nowrap}
.ob-matchrow.is-hit .ob-matchrow__result{color:var(--ob-cyan)}
.ob-layer__foot{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:9px;padding-top:8px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-layer__foot>span:first-child{display:inline-flex;gap:4px;align-items:flex-start;flex:1 1 240px;min-width:0}
.ob-layer__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-layer__foot-ids{display:inline-flex;gap:3px;flex-wrap:wrap;align-items:center}
.ob-layer__foot-ids code{font:500 10px var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-flow .ob-toolbelt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px}
.ob-toolbelt__tool{display:flex;align-items:center;gap:6px;padding:7px 7px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-amber) 17%,var(--ob-border));background:color-mix(in srgb,var(--ob-amber-soft) 28%,var(--ob-input));min-width:0}
.ob-toolbelt__icon{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--ob-amber-soft);color:var(--ob-amber);flex:none}
.ob-toolbelt__tool>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-toolbelt__tool code{font:600 10px var(--ob-mono);color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-toolbelt__tool span{font-size:10px;color:var(--ob-ink-3);line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandlist{display:flex;flex-direction:column;gap:5px}
.ob-demandrow{display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-demandrow__dot{width:5px;height:5px;border-radius:50%;flex:none}
.ob-demandrow__dot.is-rose{background:var(--ob-rose)}
.ob-demandrow__dot.is-cyan{background:var(--ob-cyan)}
.ob-demandrow__dot.is-neutral{background:var(--ob-ink-3)}
.ob-demandrow__main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-demandrow__main strong{font-size:10px;font-weight:600;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandrow__main span{font-size:10px;line-height:1.5;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-demandrow__meta{display:flex;align-items:center;gap:5px;flex:none}
.ob-demandrow__meta code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 4px;border-radius:4px;border:1px solid var(--ob-border);white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.ob-inj-footnote{display:flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.65;color:var(--ob-ink-3);padding:0 3px 4px}
.ob-inj-footnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}

/* Prompt output */
.ob-prompt__code{position:relative;margin:0;padding:11px 12px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 92%,#000 8%);overflow:auto;max-height:320px;font:500 10px/1.78 var(--ob-mono);color:var(--ob-ink-2);white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;tab-size:2;box-shadow:inset 0 1px 0 rgba(255,255,255,.025)}
.ob-root[data-theme="light"] .ob-prompt__code{background:color-mix(in srgb,var(--ob-panel-2) 72%,#fff)}
.ob-prompt__code pre{margin:0;padding:0;font:inherit;color:inherit;white-space:pre-wrap;word-break:break-word;tab-size:2}
.ob-prompt__line{display:block;padding:0 3px;border-radius:3px;overflow-wrap:anywhere}
.ob-prompt__line--h{color:var(--ob-ink);font-weight:700;margin-bottom:3px}
.ob-prompt__line--h3{color:var(--ob-cyan);font-weight:650;margin-top:7px;font-size:10px}
.ob-prompt__code.is-mint .ob-prompt__line--h3{color:var(--ob-mint)}
.ob-prompt__line--rule{display:flex;gap:5px;align-items:flex-start;background:color-mix(in srgb,var(--ob-mint-soft) 36%,transparent);padding:3px 5px;margin:1px 0}
.ob-prompt__line--sub{color:var(--ob-ink-2)}
.ob-prompt__line--meta{color:var(--ob-ink-3);font-size:10px}
.ob-prompt__line--bullet{padding-left:4px}
.ob-prompt__prio{font:650 10px var(--ob-mono);padding:0 3px;border-radius:3px;flex:none;margin-top:1px;line-height:1.5}
.ob-prompt__prio.is-rose{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-prompt__prio.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft)}
.ob-prompt__prio.is-neutral{color:var(--ob-ink-3);background:var(--ob-panel-3)}
.ob-prompt__bullet{color:var(--ob-mint);flex:none;line-height:1.78}
.ob-prompt__ruletext{min-width:0;color:var(--ob-ink)}
.ob-prompt__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 16px;border-radius:11px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 60%,transparent);min-height:104px}
.ob-prompt__empty>.ob-icon{color:var(--ob-ink-4);margin-bottom:5px}
.ob-prompt__empty-icon{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:11px;color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);margin-bottom:6px}
.ob-prompt__empty strong{font-size:10px;font-weight:600;color:var(--ob-ink-2);margin-bottom:2px}
.ob-prompt__empty p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:330px}
.ob-prompt__empty.is-disabled{opacity:.7}

@container ob (max-width:1180px){
  .ob-inj-grid{grid-template-columns:minmax(0,320px) minmax(0,1fr)}
  .ob-flow .ob-toolbelt{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:960px){
  .ob-inj-grid{grid-template-columns:1fr}
  .ob-inj-controls{position:static}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-flow-canvas:not(.is-mobile){grid-template-columns:minmax(0,1fr) 16px minmax(0,.95fr) 16px minmax(0,1.15fr) 16px minmax(0,.9fr);padding:16px 10px}
}
@container ob (max-width:640px){
  .ob-flow-card__bar{padding:10px 12px}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-layer{padding:13px 12px 11px}
  .ob-layer__no{font-size:21px}
  .ob-demandrow__meta .ob-minitag{display:none}
}
`;
