// 同频 Onboard Sync — 规范库 + 活动时间线.

export const standards = String.raw`
/* ============================================================
   STANDARDS LIBRARY
   ============================================================ */
.ob-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ob-search{position:relative;display:flex;align-items:center;gap:8px;flex:1 1 260px;min-width:200px;height:40px;padding:0 10px 0 13px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input);box-shadow:inset 0 1px 0 var(--ob-sheen);transition:border-color .16s ease,box-shadow .16s ease}
.ob-search:focus-within{border-color:color-mix(in srgb,var(--ob-mint) 55%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-search>.ob-icon{color:var(--ob-ink-3);flex:none}
.ob-search__icon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-ink-3);flex:none}
.ob-search input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--ob-ink);font:500 12.5px var(--ob-font)}
.ob-search input::placeholder{color:var(--ob-ink-4)}
.ob-search__clear{display:inline-grid;place-items:center;width:22px;height:22px;border:0;border-radius:7px;background:transparent;color:var(--ob-ink-3);cursor:pointer}
.ob-search__clear:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-search__kbd{flex:none}
.ob-selectwrap{position:relative;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 28px 0 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);transition:border-color .16s ease}
.ob-selectwrap:hover{border-color:var(--ob-border-2)}
.ob-selectwrap>.ob-icon{color:var(--ob-ink-3);flex:none;pointer-events:none}
.ob-selectwrap select{appearance:none;-webkit-appearance:none;border:0;outline:0;background:transparent;color:var(--ob-ink);font:550 11.5px var(--ob-font);padding:0 2px 0 0;cursor:pointer;max-width:150px}
.ob-selectwrap select option{background:var(--ob-panel-solid);color:var(--ob-ink)}
.ob-selectwrap__chevron{position:absolute;right:9px;top:50%;translate:0 -50%;color:var(--ob-ink-3);pointer-events:none;display:inline-flex}

.ob-filterbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-filterbar__chips{display:flex;gap:6px;flex-wrap:wrap}
.ob-chip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:9px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-2);font:550 10.5px var(--ob-font);cursor:pointer;transition:all .15s ease;white-space:nowrap}
.ob-chip:hover{background:var(--ob-hover);color:var(--ob-ink);border-color:var(--ob-border-2)}
.ob-chip.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong);box-shadow:0 6px 18px -12px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-chip.is-active.is-mint{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 38%,transparent);color:var(--ob-mint)}
.ob-chip.is-active.is-cyan{background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 38%,transparent);color:var(--ob-cyan)}
.ob-chip.is-active.is-amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 38%,transparent);color:var(--ob-amber)}
.ob-chip__count{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:6px;background:var(--ob-hover);font:650 9px var(--ob-mono);color:var(--ob-ink-2);font-variant-numeric:tabular-nums}
.ob-chip.is-active .ob-chip__count{background:color-mix(in srgb,currentColor 15%,transparent);color:inherit}
.ob-filterbar__meta{font-size:10px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-filterbar__meta b{color:var(--ob-ink-2);font-weight:650;font-variant-numeric:tabular-nums}

.ob-stdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:13px;align-items:stretch}
.ob-stdcard{--lane:var(--ob-ink-2);--lane-soft:var(--ob-panel-2);position:relative;isolation:isolate;display:flex;flex-direction:column;min-width:0;padding:16px 16px 13px;border-radius:18px;border:1px solid var(--ob-border);background:linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 84%,transparent),color-mix(in srgb,var(--ob-panel) 62%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);overflow:hidden;transition:transform .2s cubic-bezier(.2,.8,.2,1),border-color .2s ease,box-shadow .2s ease;animation:ob-rise .42s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 32ms)}
.ob-stdcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,var(--lane),transparent 85%);opacity:.85;z-index:2}
.ob-stdcard::after{content:"";position:absolute;right:-52px;top:-64px;width:170px;height:170px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--lane) 16%,transparent),transparent 72%);pointer-events:none;z-index:-1;transition:opacity .2s ease}
.ob-stdcard.is-mint{--lane:var(--ob-mint);--lane-soft:var(--ob-mint-soft)}
.ob-stdcard.is-cyan{--lane:var(--ob-cyan);--lane-soft:var(--ob-cyan-soft)}
.ob-stdcard.is-amber{--lane:var(--ob-amber);--lane-soft:var(--ob-amber-soft)}
.ob-stdcard:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--lane) 34%,var(--ob-border-2));box-shadow:0 30px 56px -34px rgba(0,0,0,.8),inset 0 1px 0 var(--ob-sheen)}
.ob-stdcard.is-disabled{opacity:.6}
.ob-stdcard.is-disabled:hover{opacity:.82}
.ob-stdcard__top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}
.ob-stdcard__meta{display:inline-flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
.ob-stdcard__no{font:650 8.5px var(--ob-mono);letter-spacing:.11em;color:var(--lane);white-space:nowrap}
.ob-stdcard__cat{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;background:var(--lane-soft);color:var(--lane);font:600 9px var(--ob-font);white-space:nowrap;max-width:120px;overflow:hidden;text-overflow:ellipsis}
.ob-stdcard__controls{display:inline-flex;align-items:center;gap:6px;flex:none}
.ob-stdcard__title{margin:0 0 5px;font-size:15px;font-weight:690;letter-spacing:-.02em;line-height:1.35;color:var(--ob-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-stdcard__summary{margin:0 0 10px;font-size:11px;line-height:1.7;color:var(--ob-ink-2);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:0}
.ob-stdcard__rule{position:relative;margin:auto 0 10px;padding:9px 10px 9px 12px;border-radius:10px;background:color-mix(in srgb,var(--lane-soft) 70%,var(--ob-input));border:1px solid color-mix(in srgb,var(--lane) 15%,transparent);display:flex;gap:8px;align-items:flex-start}
.ob-stdcard__rule-tag{flex:none;margin-top:1px;font:700 7.5px var(--ob-mono);letter-spacing:.12em;color:var(--lane);border:1px solid color-mix(in srgb,var(--lane) 34%,transparent);border-radius:4px;padding:2px 4px;line-height:1.2}
.ob-stdcard__rule p{margin:0;font-size:10.5px;line-height:1.68;color:var(--ob-ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ob-stdcard__rule p::before{content:"“";color:var(--lane);font-weight:700;margin-right:1px}
.ob-stdcard__rule p::after{content:"”";color:var(--lane);font-weight:700;margin-left:1px}
.ob-stdcard__bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:9px}
.ob-stdcard__dot{color:var(--ob-ink-4);font-weight:700}
.ob-stdcard__tags{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
.ob-stdcard__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px dashed var(--ob-border);margin-top:0}
.ob-stdcard__foot>*{min-width:0}
.ob-owner{display:inline-flex;align-items:center;gap:6px;min-width:0}
.ob-avatar{display:inline-grid;place-items:center;width:21px;height:21px;border-radius:7px;background:linear-gradient(140deg,var(--ob-panel-3),var(--ob-panel-2));border:1px solid var(--ob-border-2);font:700 8.5px var(--ob-font);color:var(--ob-ink-2);text-transform:uppercase;flex:none}
.ob-owner>div{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-owner__name{color:var(--ob-ink-2);font-weight:600;overflow:hidden;text-overflow:ellipsis}
.ob-owner__dot{width:2px;height:2px;border-radius:50%;background:var(--ob-ink-4);flex:none}
.ob-owner__time{overflow:hidden;text-overflow:ellipsis}
.ob-stdcard__open{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);font:600 10px var(--ob-font);cursor:pointer;white-space:nowrap;transition:all .15s ease;flex:none}
.ob-stdcard__open:hover{background:var(--lane-soft);color:var(--lane);border-color:color-mix(in srgb,var(--lane) 26%,transparent)}
.ob-stdcard__open .ob-chevron{transition:transform .15s ease}
.ob-stdcard__open:hover .ob-chevron{transform:translateX(2px)}
.ob-stdcard__foot .ob-chevron{display:none}
.ob-mark{padding:1px 2px;border-radius:3px;background:var(--ob-mint-soft);color:var(--ob-mint);box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--ob-mint) 35%,transparent)}
.ob-listfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:2px 2px 0;font-size:9.5px;color:var(--ob-ink-3)}
.ob-listfoot b{color:var(--ob-ink-2);font-weight:650}
.ob-listfoot button{background:transparent;border:0;color:var(--ob-ink-3);font:550 9.5px var(--ob-font);cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:4px 6px;border-radius:7px}
.ob-listfoot button:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-stdcard__controls .ob-toggle{transform:scale(.92);transform-origin:right center}
.ob-stdcard__controls .ob-tag{height:20px;font-size:8.5px;padding:0 6px}

/* ============================================================
   ACTIVITY TIMELINE
   ============================================================ */
.ob-activity-stats{display:flex;gap:10px;flex-wrap:wrap}
.ob-activity-stat{flex:0 0 auto;display:flex;flex-direction:column;gap:4px;padding:12px 14px 11px;min-width:118px;border-radius:15px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 82%,transparent),color-mix(in srgb,var(--ob-panel) 60%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(12px)}
.ob-activity-stat>span{font-size:9.5px;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-activity-stat>strong{font-size:23px;font-weight:750;letter-spacing:-.04em;line-height:1.12;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-activity-stat>strong small{font-size:9.5px;font-weight:550;color:var(--ob-ink-3);letter-spacing:0;margin-left:3px}
.ob-activity-stat>small{font-size:9px;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.ob-activity-stat--grow{flex:1 1 280px;min-width:240px}
.ob-activity-stat__repo{display:flex;align-items:center;gap:8px;min-width:0;margin-top:2px}
.ob-activity-stat__repo strong{font-size:13px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-activity-stat__repo span{font:500 9.5px var(--ob-mono);color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:none}
.ob-activity-stat__icon{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;flex:none;border:1px solid transparent}
.ob-activity-stat__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 20%,transparent)}
.ob-activity-stat__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 20%,transparent)}
.ob-activity-stat__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 20%,transparent)}
.ob-activity-stat__icon.is-rose{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 20%,transparent)}
.ob-activity-stat__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 20%,transparent)}
.ob-activity-card{padding:16px 18px 14px;border-radius:20px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 80%,transparent),color-mix(in srgb,var(--ob-panel) 56%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);animation:ob-rise .42s cubic-bezier(.2,.8,.2,1) both}
.ob-activity-card__bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:13px;border-bottom:1px solid var(--ob-border)}
.ob-activity-filters{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.ob-activity-filter{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;transition:all .15s ease}
.ob-activity-filter:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-activity-filter.is-active{background:var(--ob-panel-3);border-color:var(--ob-border-2);color:var(--ob-ink);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-activity-filter i{width:5px;height:5px;border-radius:50%;flex:none}
.ob-activity-filter i.is-mint{background:var(--ob-mint)}
.ob-activity-filter i.is-cyan{background:var(--ob-cyan)}
.ob-activity-filter i.is-amber{background:var(--ob-amber)}
.ob-activity-filter i.is-rose{background:var(--ob-rose)}
.ob-activity-filter i.is-violet{background:var(--ob-violet)}
.ob-activity-filter i.is-neutral{background:var(--ob-ink-3)}
.ob-activity-filter span{font:650 8.5px var(--ob-mono);color:var(--ob-ink-3)}
.ob-activity-filter em{font-style:normal;font-size:9px;color:var(--ob-ink-3)}
.ob-activity-card__bar .ob-activity-card__hint{font-size:9.5px;color:var(--ob-ink-3);display:inline-flex;align-items:center;gap:5px}
.ob-activity-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:52px 20px;text-align:center}
.ob-activity-empty__icon{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:4px;border:1px solid var(--ob-border)}
.ob-activity-empty strong{font-size:13px;font-weight:650;color:var(--ob-ink)}
.ob-activity-empty p{margin:0;font-size:10.5px;color:var(--ob-ink-3);max-width:320px;line-height:1.7}
.ob-timeline{display:flex;flex-direction:column;gap:15px;padding-top:16px}
.ob-timeline-day{display:flex;flex-direction:column;gap:7px}
.ob-timeline-day__head{display:flex;align-items:center;gap:8px;padding:0 2px}
.ob-timeline-day__label{font:650 9px var(--ob-mono);letter-spacing:.08em;color:var(--ob-ink-3);white-space:nowrap}
.ob-timeline-day__line{flex:1;height:1px;background:linear-gradient(90deg,var(--ob-border),transparent)}
.ob-timeline-day__count{font:600 8.5px var(--ob-mono);color:var(--ob-ink-4);white-space:nowrap}
.ob-timeline-day__items{display:flex;flex-direction:column;gap:2px;position:relative}
.ob-timeline-row{position:relative;display:flex;gap:11px;padding:8px 8px 8px 4px;border-radius:11px;transition:background .15s ease}
.ob-timeline-row:hover{background:var(--ob-hover)}
.ob-timeline-row__marker{position:relative;flex:none;width:22px;height:22px;margin-top:2px;border-radius:8px;display:grid;place-items:center;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3)}
.ob-timeline-row__marker::before{content:"";position:absolute;left:50%;top:-11px;bottom:-13px;width:1px;background:var(--ob-border);translate:-50% 0;z-index:-1}
.ob-timeline-row:first-child .ob-timeline-row__marker::before{top:50%}
.ob-timeline-row:last-child .ob-timeline-row__marker::before{bottom:50%}
.ob-timeline-row__marker.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-timeline-row__marker.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent)}
.ob-timeline-row__marker.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent)}
.ob-timeline-row__marker.is-rose{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent)}
.ob-timeline-row__marker.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent)}
.ob-timeline-row.is-rose .ob-timeline-row__marker{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent)}
.ob-timeline-row__body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-timeline-row__top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-timeline-row__kind{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink-2)}
.ob-timeline-row__kind.is-mint{color:var(--ob-mint)}
.ob-timeline-row__kind.is-cyan{color:var(--ob-cyan)}
.ob-timeline-row__kind.is-amber{color:var(--ob-amber)}
.ob-timeline-row__kind.is-rose{color:var(--ob-rose)}
.ob-timeline-row__kind.is-violet{color:var(--ob-violet)}
.ob-timeline-row__kind.is-neutral{color:var(--ob-ink-3)}
.ob-timeline-row__top time{font:500 9px var(--ob-mono);color:var(--ob-ink-3);margin-left:auto;white-space:nowrap}
.ob-timeline-row__rel{font-size:9px;color:var(--ob-ink-4);white-space:nowrap;min-width:52px;text-align:right}
.ob-timeline-row__message{margin:0;font-size:11.5px;line-height:1.6;color:var(--ob-ink);word-break:break-word}
.ob-timeline-row__meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:3px}
.ob-mini-chip{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;font:600 8.5px var(--ob-font);border:1px solid var(--ob-border);color:var(--ob-ink-2);background:var(--ob-panel-2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-mini-chip.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);background:var(--ob-mint-soft)}
.ob-mini-chip.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent);background:var(--ob-cyan-soft)}
.ob-mini-chip.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);background:var(--ob-amber-soft)}
.ob-mini-chip.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);background:var(--ob-rose-soft)}
.ob-mini-chip.is-violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent);background:var(--ob-violet-soft)}
.ob-timeline-row__more{display:inline-flex;align-items:center;gap:3px;height:21px;padding:0 5px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);font:550 9px var(--ob-font);cursor:pointer;margin-left:auto}
.ob-timeline-row__more:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-timeline-row__more .ob-chevron{transition:transform .18s ease}
.ob-timeline-row.is-open .ob-timeline-row__more .ob-chevron{transform:rotate(90deg)}
.ob-timeline-row__detail{display:flex;flex-direction:column;gap:6px;margin-top:7px;padding:9px 10px;border-radius:10px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-input) 72%,transparent);animation:ob-fade .22s ease both;overflow-wrap:anywhere}
.ob-timeline-row__detail .ob-timeline-row__hint{font-size:9.5px;line-height:1.65;color:var(--ob-ink-3)}
.ob-timeline-row__ids{display:flex; align-items:center;gap:5px;flex-wrap:wrap}
.ob-timeline-row__ids>span{font-size:8.5px;color:var(--ob-ink-4);letter-spacing:.03em;margin-right:1px}
.ob-timeline-row__ids code{font:550 8.5px/1.5 var(--ob-mono);padding:2px 5px;border-radius:5px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border);word-break:break-all}
.ob-activity-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:13px;padding-top:11px;border-top:1px dashed var(--ob-border);font-size:9px;color:var(--ob-ink-3)}
.ob-activity-foot code{font:500 8.5px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border)}
@media (max-width:640px){
  .ob-activity-stat{flex:1 1 calc(50% - 5px)}
  .ob-activity-stat--grow{flex-basis:100%}
  .ob-stdgrid{grid-template-columns:1fr}
  .ob-timeline-row__rel{display:none}
}
`;
