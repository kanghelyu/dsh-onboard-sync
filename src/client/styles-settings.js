// 同频 Onboard Sync — 设置页、表单控件与危险操作确认.

export const settings = String.raw`
/* ============================================================
   SETTINGS
   ============================================================ */
.ob-settings-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,340px);gap:14px;align-items:start}
.ob-settings-main,.ob-settings-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-setcard{padding:17px 18px 15px;overflow:hidden}
.ob-setcard--compact{padding:15px 16px 14px}
.ob-setcard__head{display:flex;align-items:flex-start;gap:10px;margin-bottom:13px;flex-wrap:wrap}
.ob-setcard--compact .ob-setcard__head{margin-bottom:10px}
.ob-setcard__icon{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:11px;flex:none;border:1px solid transparent}
.ob-setcard__icon.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-setcard__icon.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-setcard__icon.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-setcard__icon.is-violet{background:var(--ob-violet-soft);color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-setcard__head>div:not(.ob-setcard__head-side){flex:1;min-width:160px}
.ob-setcard__head h2{margin:0 0 2px;font-size:14px;font-weight:690;letter-spacing:-.015em;color:var(--ob-ink);line-height:1.4}
.ob-setcard__head p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-2)}
.ob-setcard__head-side{display:inline-flex;align-items:center;gap:7px;flex:none;margin-left:auto}
.ob-setcard__label{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-setrow{display:flex;flex-direction:column;gap:11px}
.ob-setrow+.ob-setrow{margin-top:13px;padding-top:13px;border-top:1px dashed var(--ob-border)}
.ob-setrow--split{flex-direction:row;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-setrow--split.ob-setrow--bordered{margin-top:12px;padding-top:12px;border-top:1px dashed var(--ob-border)}
.ob-setrow__label{display:flex;flex-direction:column;gap:2px;min-width:0;flex:0 0 auto}
.ob-setrow--split .ob-setrow__label{flex:1 1 220px}
.ob-setrow__label>strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-setrow__label>span{font-size:10px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-setrow__actions{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-count-pill{display:inline-grid;place-items:center;min-width:18px;height:17px;padding:0 5px;border-radius:6px;background:var(--ob-panel-3);border:1px solid var(--ob-border);font:650 10px var(--ob-mono);color:var(--ob-ink-2);font-variant-numeric:tabular-nums}

/* interval editor */
.ob-interval{display:flex;flex-direction:column;gap:9px}
.ob-interval__presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.ob-interval__preset{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:8px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);cursor:pointer;text-align:left;transition:all .15s ease;min-width:0}
.ob-interval__preset:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-interval__preset strong{font-size:11px;font-weight:650;line-height:1.4;color:var(--ob-ink);white-space:nowrap}
.ob-interval__preset span{font-size:10px;line-height:1.45;color:var(--ob-ink-3);white-space:nowrap}
.ob-interval__preset.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 46%,transparent);background:var(--ob-cyan-soft);box-shadow:0 0 0 1px color-mix(in srgb,var(--ob-cyan) 12%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-interval__preset.is-active strong{color:var(--ob-cyan)}
.ob-interval__preset.is-active span{color:var(--ob-ink-2)}
.ob-interval__custom{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:10px 11px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-interval__slider-wrap{flex:1 1 220px;min-width:160px;display:flex;flex-direction:column;gap:3px;padding-top:7px}
.ob-range{appearance:none;-webkit-appearance:none;width:100%;height:6px;border-radius:4px;border:0;outline:0;cursor:pointer;background:linear-gradient(90deg,var(--range-color,var(--ob-mint)) 0%,var(--range-color,var(--ob-mint)) var(--fill,0%),var(--ob-track) var(--fill,0%),var(--ob-track) 100%)}
.ob-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:var(--ob-panel-solid);border:2px solid var(--range-color,var(--ob-mint));box-shadow:0 2px 8px rgba(0,0,0,.4),0 0 0 3px color-mix(in srgb,var(--range-color,var(--ob-mint)) 14%,transparent);cursor:grab;transition:transform .12s ease}
.ob-range::-webkit-slider-thumb:hover{transform:scale(1.12)}
.ob-range::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:var(--ob-panel-solid);border:2px solid var(--range-color,var(--ob-mint));box-shadow:0 2px 8px rgba(0,0,0,.4);cursor:grab}
.ob-range::-moz-range-track{background:var(--ob-track);border-radius:4px;height:6px}
.ob-range:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px color-mix(in srgb,var(--range-color,var(--ob-mint)) 28%,transparent)}
.ob-range.is-mint{--range-color:var(--ob-mint)}
.ob-range.is-cyan{--range-color:var(--ob-cyan)}
.ob-range--mint{--range-color:var(--ob-mint)}
.ob-range--cyan{--range-color:var(--ob-cyan)}
.ob-range.is-amber{--range-color:var(--ob-amber)}
.ob-interval .ob-range{--range-color:var(--ob-cyan)}
.ob-interval__ticks{display:flex;justify-content:space-between;gap:4px;font:500 10px var(--ob-mono);color:var(--ob-ink-4);padding:0 1px}
.ob-interval__number{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-stepbtn{display:inline-grid;place-items:center;width:28px;height:32px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);cursor:pointer;transition:all .14s ease;flex:none}
.ob-stepbtn:hover{border-color:var(--ob-border-2);background:var(--ob-hover);color:var(--ob-ink)}
.ob-stepbtn:active{transform:scale(.96)}
.ob-interval__field{display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);transition:border-color .14s ease}
.ob-interval__field:focus-within{border-color:color-mix(in srgb,var(--ob-cyan) 48%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-interval__field input{width:55px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:650 12px var(--ob-mono);text-align:right;appearance:textfield;-moz-appearance:textfield;padding:0}
.ob-interval__field input::-webkit-outer-spin-button,.ob-interval__field input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.ob-interval__field span{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-interval__apply{height:32px;white-space:nowrap}
.ob-interval__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10px;line-height:1.6;color:var(--ob-ink-3);padding:0 1px}
.ob-interval__preview{font-size:10px;color:var(--ob-ink-2);display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap}
.ob-interval__preview strong{color:var(--ob-cyan);font-weight:650}
.ob-interval__preview.is-dirty strong{color:var(--ob-amber)}

/* injection summary */
.ob-injectcfg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:13px}
.ob-injectcfg__item{padding:10px 10px 9px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-injectcfg__tag{display:inline-flex;align-items:center;height:18px;padding:0 5px;border-radius:5px;font:600 10px var(--ob-font);margin-bottom:5px}
.ob-injectcfg__tag.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-injectcfg__tag.is-cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-injectcfg__tag.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-injectcfg__item strong{display:block;font:650 14px var(--ob-mono);letter-spacing:-.02em;color:var(--ob-ink);line-height:1.35;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-injectcfg__item strong small{font:500 10px var(--ob-font);color:var(--ob-ink-3);letter-spacing:0}
.ob-injectcfg__item p{margin:3px 0 0;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}

/* repo source */
.ob-repo-view{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-repo-view__main{display:flex;align-items:center;gap:9px;min-width:0}
.ob-repo-view__icon{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--ob-cyan-soft);color:var(--ob-cyan);border:1px solid color-mix(in srgb,var(--ob-cyan) 20%,transparent);flex:none}
.ob-repo-view__main>div{min-width:0}
.ob-repo-view__main strong{display:block;font:650 11px var(--ob-mono);color:var(--ob-ink);letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-repo-view__meta{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:3px;font-size:10px;color:var(--ob-ink-3)}
.ob-repo-view__meta span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.ob-repo-view__meta .ob-icon{color:var(--ob-ink-4)}
.ob-repo-edit{margin-top:8px;padding:11px;border-radius:12px;border:1px dashed var(--ob-border-2);background:color-mix(in srgb,var(--ob-input) 72%,transparent);animation:ob-fade .2s ease both}
.ob-repo-edit__fields{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap}
.ob-repo-edit__fields label{display:flex;flex-direction:column;gap:3px;flex:1 1 110px;min-width:92px}
.ob-repo-edit__fields label.is-ref{flex:0 1 130px}
.ob-repo-edit__fields label span{font:650 10px var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3);padding-left:1px}
.ob-repo-edit__fields input{height:32px;width:100%;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);padding:0 8px;color:var(--ob-ink);font:500 10px var(--ob-mono);outline:0;transition:border-color .14s ease,box-shadow .14s ease}
.ob-repo-edit__fields input:focus{border-color:color-mix(in srgb,var(--ob-cyan) 48%,transparent);box-shadow:0 0 0 3px var(--ob-cyan-soft)}
.ob-repo-edit__slash{display:inline-grid;place-items:center;height:32px;width:10px;color:var(--ob-ink-4);font:600 11px var(--ob-mono);flex:none}
.ob-repo-edit__foot{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap;margin-top:9px}
.ob-repo-edit__foot>span{display:inline-flex;align-items:flex-start;gap:5px;flex:1 1 240px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-repo-edit__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-confirm{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:9px;padding:9px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft);color:var(--ob-ink);font-size:10px;line-height:1.6;animation:ob-fade .18s ease both}
.ob-confirm>span{flex:1 1 240px;min-width:0}
.ob-confirm>.ob-icon{flex:none;color:var(--ob-rose)}

/* tool docs */
.ob-tool-docs{display:flex;flex-direction:column;gap:4px}
.ob-tool-doc{display:flex;align-items:flex-start;gap:7px;padding:7px 8px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-tool-doc__icon{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--ob-violet-soft);color:var(--ob-violet);flex:none}
.ob-tool-doc>div{min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-tool-doc code{font:600 10px var(--ob-mono);color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-tool-doc p{margin:0;font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-tool-docs__foot{display:flex;align-items:flex-start;gap:5px;margin-top:9px;padding-top:8px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-tool-docs__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}

/* privacy */
.ob-privacy{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.ob-privacy li{display:flex;align-items:flex-start;gap:6px;font-size:10px;line-height:1.68;color:var(--ob-ink-2)}
.ob-privacy li>.ob-icon{flex:none;margin-top:1px;color:var(--ob-mint)}
.ob-privacy code{font:500 10px var(--ob-mono);color:var(--ob-ink);background:var(--ob-panel-2);padding:1px 3px;border-radius:3px;border:1px solid var(--ob-border);word-break:break-all}
.ob-data-path{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;margin-top:10px;padding:8px 9px;border-radius:9px;border:1px dashed var(--ob-border);background:var(--ob-input);font-size:10px}
.ob-data-path span{color:var(--ob-ink-3);white-space:nowrap}
.ob-data-path code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}

/* about */
.ob-aboutcard{background:linear-gradient(158deg,color-mix(in srgb,var(--ob-panel-solid) 88%,transparent),color-mix(in srgb,var(--ob-mint-soft) 32%,var(--ob-panel)))}
.ob-aboutcard__brand{display:flex;align-items:center;gap:9px;margin-bottom:9px}
.ob-aboutcard__mark{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(140deg,var(--ob-mint-soft),var(--ob-cyan-soft));color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 26%,transparent);flex:none}
.ob-aboutcard__brand>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-aboutcard__brand strong{font-size:12px;font-weight:700;letter-spacing:-.015em;color:var(--ob-ink);line-height:1.4}
.ob-aboutcard__brand span{font-size:10px;color:var(--ob-ink-3)}
.ob-aboutcard>p{margin:0 0 10px;font-size:10px;line-height:1.7;color:var(--ob-ink-2)}
.ob-aboutcard__links{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-aboutcard__links a,.ob-aboutcard__links button{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);font:550 10px var(--ob-font);cursor:pointer;text-decoration:none;transition:all .14s ease;white-space:nowrap}
.ob-aboutcard__links a:hover,.ob-aboutcard__links button:hover{border-color:var(--ob-border-2);color:var(--ob-ink);background:var(--ob-hover)}

/* prompt refresh */
.ob-toggle.ob-toggle--violet.is-on{background:linear-gradient(135deg,var(--ob-violet),#ff9ecb);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-violet) 60%,transparent)}
.ob-promptrefresh{display:flex;flex-direction:column;gap:10px}
.ob-promptrefresh__stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ob-promptrefresh__stat{padding:9px 10px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-promptrefresh__stat span{display:block;font-size:10px;line-height:1.45;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-promptrefresh__stat strong{display:block;font:650 17px var(--ob-mono);letter-spacing:-.02em;line-height:1.35;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-promptrefresh__stat.is-stale strong{color:var(--ob-amber)}
.ob-promptrefresh__controls{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}
.ob-promptrefresh__field{display:flex;flex-direction:column;gap:4px;flex:1 1 250px;min-width:0}
.ob-promptrefresh__field>span{font-size:10px;line-height:1.5;color:var(--ob-ink-3);font-weight:600}
.ob-promptrefresh__select{width:100%;height:32px;padding:0 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink);font:550 10.5px var(--ob-font);outline:0;cursor:pointer;transition:border-color .14s ease,box-shadow .14s ease}
.ob-promptrefresh__select:focus-visible{border-color:color-mix(in srgb,var(--ob-violet) 52%,transparent);box-shadow:0 0 0 3px var(--ob-violet-soft)}
.ob-promptrefresh__select:disabled{opacity:.55;cursor:not-allowed}
.ob-promptrefresh__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-promptrefresh__hint{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-promptrefresh__hint .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-promptrefresh__hint.is-warn{color:var(--ob-amber)}
.ob-promptrefresh__hint.is-warn .ob-icon{color:var(--ob-amber)}
.ob-promptrefresh__status{display:flex;align-items:flex-start;gap:6px;padding:8px 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);font-size:10px;line-height:1.65;color:var(--ob-ink-2)}
.ob-promptrefresh__status>.ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-3)}
.ob-promptrefresh__status strong{font-weight:650;color:var(--ob-ink)}
.ob-promptrefresh__status.is-running{border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent);background:var(--ob-violet-soft);color:var(--ob-ink)}
.ob-promptrefresh__status.is-running .ob-btn__spinner{flex:none;margin-top:2px;width:11px;height:11px;border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent);border-top-color:var(--ob-violet)}
.ob-promptrefresh__status.is-error{border-color:color-mix(in srgb,var(--ob-rose) 32%,transparent);background:var(--ob-rose-soft);color:var(--ob-ink)}
.ob-promptrefresh__status.is-error>.ob-icon{color:var(--ob-rose)}
.ob-promptrefresh .ob-confirm{margin-top:0}

/* segmented control (shared with drawer) */
.ob-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-seg__btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:23px;padding:0 7px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);font:550 10px var(--ob-font);cursor:pointer;white-space:nowrap;transition:all .14s ease}
.ob-seg__btn:hover{color:var(--ob-ink)}
.ob-seg__btn.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:0 3px 8px -5px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-seg__btn:disabled{opacity:.5;cursor:not-allowed}
.ob-seg--sm{padding:1px}
.ob-seg--sm .ob-seg__btn{height:21px;font-size:10px;padding:0 6px}

@container ob (max-width:1080px){
  .ob-settings-grid{grid-template-columns:1fr}
  .ob-settings-side{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
  .ob-settings-side .ob-aboutcard{grid-column:1/-1}
}
@container ob (max-width:760px){
  .ob-injectcfg{grid-template-columns:1fr}
  .ob-interval__presets{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-settings-side{grid-template-columns:1fr}
  .ob-setcard{padding:14px 13px 12px}
}
@container ob (max-width:560px){
  .ob-promptrefresh__stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-promptrefresh__stat:last-child{grid-column:1/-1}
  .ob-promptrefresh__actions{width:100%}
  .ob-promptrefresh__actions .ob-btn{flex:1 1 auto}
  .ob-promptrefresh__field{flex-basis:100%}
}
`;
