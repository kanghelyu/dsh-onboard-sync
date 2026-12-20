// 同频 Onboard Sync — DeepSeek Flow Bridge view.
// All selectors live under .ob-bridge; widths react to the .ob-root container.

export const bridge = String.raw`
/* ============================================================
   Flow Bridge — from team standards to an executable workflow
   ============================================================ */
.ob-bridge{gap:16px;min-width:0}
.ob-bridge__headside{gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-bridge-source{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:6px 10px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font:600 10px/1.3 var(--ob-mono);letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-bridge-source svg{flex:none}
.ob-bridge-source--rev{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge .ob-eyebrow--muted{color:var(--ob-ink-3)}

.ob-bridge-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start;min-width:0}
@container ob (min-width:1090px){
  .ob-bridge-grid{grid-template-columns:minmax(282px,.74fr) minmax(0,1.52fr)}
}

/* ---------- left: config ---------- */
.ob-bridge-config{display:flex;flex-direction:column;gap:16px;padding:19px 18px;min-width:0}
.ob-bridge-sechead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ob-bridge-sechead h2,.ob-bridge-previewhead h2{margin-top:4px;font-size:16.5px;font-weight:720;letter-spacing:-.02em;line-height:1.25;color:var(--ob-ink)}
.ob-bridge-count{display:inline-flex;align-items:baseline;gap:3px;flex:none;padding:5px 9px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font:600 10px/1 var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-bridge-count strong{font-size:14px;font-weight:720;color:var(--ob-ink)}
.ob-bridge-count i{font-style:normal;opacity:.55}
.ob-bridge-count.is-full{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 36%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-count.is-full strong{color:var(--ob-amber)}

.ob-bridge-field{display:flex;flex-direction:column;gap:9px;min-width:0}
.ob-bridge-field + .ob-bridge-field{padding-top:15px;border-top:1px solid var(--ob-border)}
.ob-bridge-field__head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ob-bridge-label{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;letter-spacing:.01em;color:var(--ob-ink)}
.ob-bridge-label svg{color:var(--ob-mint);flex:none}
.ob-bridge-field__tools{display:inline-flex;align-items:center;gap:6px;font-size:10px;color:var(--ob-ink-3)}
.ob-bridge-field__tools--muted{font-size:9.5px;letter-spacing:.02em}
.ob-bridge-link{display:inline-flex;align-items:center;gap:4px;padding:2px 3px;border:0;border-radius:5px;background:transparent;color:var(--ob-mint);font-size:10px;font-weight:650;line-height:1.4;transition:color .16s ease,background .16s ease}
.ob-bridge-link:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-bridge-link:disabled{opacity:.4;cursor:not-allowed}
.ob-bridge-help-text{font-size:10.8px;line-height:1.62;color:var(--ob-ink-3)}

.ob-bridge-picks{display:flex;flex-direction:column;gap:7px;max-height:372px;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 2px 0;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-bridge-picks::-webkit-scrollbar{width:6px}
.ob-bridge-picks::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-bridge-pick{position:relative;display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease;min-width:0}
.ob-bridge-pick:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3)}
.ob-bridge-pick input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.ob-bridge-pick__box{display:inline-flex;align-items:center;justify-content:center;flex:none;width:17px;height:17px;margin-top:1px;border:1.5px solid var(--ob-border-strong);border-radius:6px;background:var(--ob-input);color:var(--ob-on-mint);transition:background .16s ease,border-color .16s ease,box-shadow .16s ease}
.ob-bridge-pick__box svg{opacity:0;transform:scale(.6);transition:opacity .16s ease,transform .16s ease}
.ob-bridge-pick.is-picked{border-color:color-mix(in srgb,var(--ob-mint) 40%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-pick.is-picked .ob-bridge-pick__box{border-color:transparent;background:linear-gradient(135deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 4px 10px -4px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-bridge-pick.is-picked .ob-bridge-pick__box svg{opacity:1;transform:scale(1)}
.ob-bridge-pick.is-picked:hover{border-color:color-mix(in srgb,var(--ob-mint) 58%,var(--ob-border))}
.ob-bridge-pick:focus-within{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px}
.ob-bridge-pick.is-locked{opacity:.48;cursor:not-allowed}
.ob-bridge-pick.is-locked:hover{border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-bridge-pick.is-disabled-standard:not(.is-picked) .ob-bridge-pick__title{color:var(--ob-ink-2)}
.ob-bridge-pick__body{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.ob-bridge-pick__top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ob-bridge-pick__title{font-size:12px;font-weight:660;line-height:1.4;color:var(--ob-ink);min-width:0;overflow-wrap:anywhere}
.ob-bridge-pick__rule{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ob-bridge-pick__meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:9.5px;color:var(--ob-ink-3);line-height:1.5}
.ob-bridge-pick__meta code{font:600 9px/1.4 var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-3);padding:1px 5px;border-radius:5px;max-width:100%;overflow-wrap:anywhere}
.ob-bridge-pick__checks{color:var(--ob-ink-3)}
.ob-bridge-pick__off{color:var(--ob-amber);font-weight:600}
.ob-bridge-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;border:1px dashed var(--ob-border-2);border-radius:14px;text-align:center;color:var(--ob-ink-3)}
.ob-bridge-empty svg{color:var(--ob-mint);opacity:.8;margin-bottom:2px}
.ob-bridge-empty strong{font-size:12px;font-weight:650;color:var(--ob-ink)}
.ob-bridge-empty span{font-size:10.5px;line-height:1.6}
.ob-bridge-limitnote{display:flex;align-items:flex-start;gap:6px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-bridge-limitnote svg{flex:none;margin-top:2px;color:var(--ob-amber)}

.ob-bridge-modes{display:flex;flex-direction:column;gap:7px}
.ob-bridge-mode{display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);color:var(--ob-ink);text-align:left;transition:border-color .18s ease,background .18s ease,box-shadow .18s ease,transform .18s ease;min-width:0}
.ob-bridge-mode:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-bridge-mode__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:10px;background:var(--ob-cyan-soft);color:var(--ob-cyan);border:1px solid color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-bridge-mode.is-loop .ob-bridge-mode__icon{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-bridge-mode.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 44%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-cyan) 8%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 12px 26px -22px var(--ob-cyan)}
.ob-bridge-mode.is-loop.is-active{border-color:color-mix(in srgb,var(--ob-mint) 48%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2)),var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 12px 26px -22px var(--ob-mint)}
.ob-bridge-mode__body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.ob-bridge-mode__title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:680;line-height:1.4}
.ob-bridge-mode__radio{position:relative;flex:none;width:14px;height:14px;border-radius:50%;border:1.5px solid var(--ob-border-strong);background:var(--ob-input);transition:border-color .16s ease,background .16s ease}
.ob-bridge-mode.is-active .ob-bridge-mode__radio{border-color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint) 14%,var(--ob-input))}
.ob-bridge-mode.is-active.is-linear .ob-bridge-mode__radio{border-color:var(--ob-cyan);background:color-mix(in srgb,var(--ob-cyan) 14%,var(--ob-input))}
.ob-bridge-mode.is-active .ob-bridge-mode__radio::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--ob-mint)}
.ob-bridge-mode.is-active.is-linear .ob-bridge-mode__radio::after{background:var(--ob-cyan)}
.ob-bridge-mode__short{font-size:10.5px;font-weight:600;color:var(--ob-ink-2);line-height:1.5}
.ob-bridge-mode__desc{font-size:10px;line-height:1.6;color:var(--ob-ink-3)}

.ob-bridge-iters{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:9px;padding:10px 11px;border:1px dashed var(--ob-border-2);border-radius:12px;background:color-mix(in srgb,var(--ob-panel-2) 70%,transparent)}
.ob-bridge-iters__text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1 1 160px}
.ob-bridge-iters__hint{font-size:9.8px;line-height:1.6;color:var(--ob-ink-3)}
.ob-bridge-stepper{display:flex;align-items:center;gap:4px;flex:none}
.ob-bridge-stepper__btn{display:inline-flex;align-items:center;justify-content:center;width:27px;height:27px;padding:0;border:1px solid var(--ob-border-2);border-radius:8px;background:var(--ob-panel-2);color:var(--ob-ink-2);transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-stepper__btn:hover:not(:disabled){border-color:var(--ob-mint);color:var(--ob-mint);background:var(--ob-mint-soft)}
.ob-bridge-stepper__btn:disabled{opacity:.35}
.ob-bridge-stepper__value{display:inline-flex;align-items:baseline;gap:2px;min-width:42px;justify-content:center;font-family:var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-bridge-stepper__value strong{font-size:15px;font-weight:720;color:var(--ob-ink);line-height:1}
.ob-bridge-stepper__value i{font-style:normal;font-size:9px;color:var(--ob-ink-3)}
.ob-bridge-iterdots{display:inline-flex;align-items:center;gap:3px;margin-left:4px}
.ob-bridge-iterdots i{width:5px;height:5px;border-radius:50%;background:var(--ob-track);transition:background .18s ease,box-shadow .18s ease}
.ob-bridge-iterdots i.is-on{background:var(--ob-mint);box-shadow:0 0 0 2px color-mix(in srgb,var(--ob-mint) 16%,transparent)}

.ob-bridge-runbook{display:flex;flex-direction:column;gap:9px;padding:13px 13px 12px;border:1px solid var(--ob-border);border-radius:14px;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-sidebar) 78%,transparent),color-mix(in srgb,var(--ob-panel-2) 80%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-runbook__title{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase;color:var(--ob-mint)}
.ob-bridge-runbook ol{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.ob-bridge-runbook li{display:flex;align-items:flex-start;gap:8px;font-size:10.5px;line-height:1.55;color:var(--ob-ink-2)}
.ob-bridge-runbook li > span{flex:none;font:650 8.5px/1.7 var(--ob-mono);color:var(--ob-mint);letter-spacing:.04em}
.ob-bridge-runbook li:nth-child(4) > span{color:var(--ob-cyan)}

/* ---------- right: preview ---------- */
.ob-bridge-preview{display:flex;flex-direction:column;gap:13px;padding:19px 19px 18px;min-width:0;min-height:520px}
.ob-bridge-previewhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-bridge-previewhead__status{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ob-bridge-dsfstate{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-state{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid var(--ob-border);border-radius:999px;background:var(--ob-panel-2);color:var(--ob-ink-3);font-size:9.5px;font-weight:600;line-height:1.4;white-space:nowrap}
.ob-bridge-state > i{width:5px;height:5px;border-radius:50%;background:currentColor;flex:none}
.ob-bridge-state.is-on{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge-state.is-on > i{box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 18%,transparent);animation:ob-bridge-pulse 2.2s ease-in-out infinite}
.ob-bridge-state.is-ready{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 30%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-bridge-state.is-warn{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-state.is-checking > i{background:var(--ob-mint);animation:ob-bridge-pulse 1.2s ease-in-out infinite}
.ob-bridge-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-panel-2);color:var(--ob-ink-3);transition:border-color .16s ease,color .16s ease,background .16s ease}
.ob-bridge-iconbtn:hover:not(:disabled){border-color:var(--ob-border-strong);color:var(--ob-ink);background:var(--ob-panel-3)}
.ob-bridge-iconbtn:disabled{opacity:.5}

.ob-bridge-placeholder{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;flex:1;min-height:340px;padding:36px 18px;text-align:center;border:1px dashed var(--ob-border-2);border-radius:16px;background:color-mix(in srgb,var(--ob-panel-2) 45%,transparent)}
.ob-bridge-placeholder__icon{display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;margin-bottom:4px;border-radius:18px;border:1px solid color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:linear-gradient(150deg,var(--ob-mint-soft),var(--ob-cyan-soft));color:var(--ob-mint);box-shadow:0 14px 30px -22px var(--ob-mint)}
.ob-bridge-placeholder strong{font-size:13.5px;font-weight:680;color:var(--ob-ink);letter-spacing:-.01em}
.ob-bridge-placeholder p{max-width:400px;font-size:11px;line-height:1.7;color:var(--ob-ink-3)}
.ob-bridge-placeholder .ob-btn{margin-top:6px}

.ob-bridge-callout{display:flex;align-items:flex-start;gap:10px;padding:13px 13px;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel-2);min-width:0}
.ob-bridge-callout.is-error{border-color:color-mix(in srgb,var(--ob-rose) 32%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose-soft) 72%,var(--ob-panel-2))}
.ob-bridge-callout--compact{padding:11px 12px}
.ob-bridge-callout__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:30px;height:30px;border-radius:10px;background:var(--ob-rose-soft);color:var(--ob-rose);border:1px solid color-mix(in srgb,var(--ob-rose) 24%,transparent)}
.ob-bridge-callout > div{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}
.ob-bridge-callout strong{font-size:12px;font-weight:680;color:var(--ob-ink);line-height:1.4}
.ob-bridge-callout p{font-size:11px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-callout__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:5px}
.ob-bridge-errcode{display:inline-flex;align-self:flex-start;padding:2px 6px;border-radius:6px;background:var(--ob-panel-3);color:var(--ob-ink-3);font:600 9px/1.5 var(--ob-mono);overflow-wrap:anywhere}

.ob-bridge-skeleton{display:flex;flex-direction:column;gap:11px;flex:1;min-height:340px}
.ob-bridge-skel{border-radius:12px;background:linear-gradient(100deg,var(--ob-panel-2) 20%,var(--ob-panel-3) 40%,var(--ob-panel-2) 60%);background-size:220% 100%;animation:ob-bridge-shimmer 1.5s ease-in-out infinite}
.ob-bridge-skel--title{height:52px;width:64%}
.ob-bridge-skel--graph{flex:1;min-height:210px}
.ob-bridge-skel--row{height:58px;width:100%}

.ob-bridge-result{display:flex;flex-direction:column;gap:13px;min-width:0;transition:opacity .2s ease}
.ob-bridge-result.is-refreshing{opacity:.55}
.ob-bridge-flowhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;min-width:0}
.ob-bridge-flowhead__text{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 260px}
.ob-bridge-flowhead__kicker{display:inline-flex;align-items:center;gap:6px;font:700 8.8px/1.4 var(--ob-mono);letter-spacing:.13em;color:var(--ob-cyan);text-transform:uppercase}
.ob-bridge-flowhead h3{font-size:16.5px;font-weight:720;letter-spacing:-.022em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-bridge-flowhead p{font-size:10.8px;line-height:1.65;color:var(--ob-ink-3);max-width:560px}
.ob-bridge-flowid{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none;max-width:100%}
.ob-bridge-flowid > span{font-size:8.5px;font-weight:650;letter-spacing:.14em;text-transform:uppercase;color:var(--ob-ink-4)}
.ob-bridge-id{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 8px;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-panel-2);color:var(--ob-ink-2);transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-id:hover{border-color:color-mix(in srgb,var(--ob-mint) 40%,var(--ob-border));background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-bridge-id code{font:600 9.5px/1.4 var(--ob-mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ob-bridge-id svg{flex:none}

.ob-bridge-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0}
@container ob (min-width:1320px){
  .ob-bridge-facts{grid-template-columns:repeat(4,minmax(0,1fr))}
}
.ob-bridge-facts > div{display:flex;flex-direction:column;gap:3px;min-width:0;padding:9px 10px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-panel-2)}
.ob-bridge-facts dt{font-size:8.6px;font-weight:650;letter-spacing:.1em;text-transform:uppercase;color:var(--ob-ink-4);line-height:1.4}
.ob-bridge-facts dd{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;margin:0;line-height:1.2;color:var(--ob-ink)}
.ob-bridge-facts dd strong{font:720 15px/1.2 var(--ob-mono);letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--ob-ink)}
.ob-bridge-facts dd > span{font-size:9.5px;color:var(--ob-ink-3);line-height:1.4}
.ob-bridge-facts dd.ob-bridge-facts__budget{flex-wrap:wrap;row-gap:5px}
.ob-bridge-facts__budget > span{margin-right:auto}
.ob-bridge-minibar{display:block;flex:0 0 100%;height:4px;border-radius:99px;background:var(--ob-track);overflow:hidden}
.ob-bridge-minibar b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));transition:width .35s cubic-bezier(.2,.8,.2,1)}

/* graph */
.ob-bridge-graph{position:relative;overflow:hidden;padding:10px 10px 6px;border:1px solid var(--ob-border);border-radius:16px;background:
  radial-gradient(420px 180px at 18% 0%,color-mix(in srgb,var(--ob-mint) 8%,transparent),transparent 70%),
  radial-gradient(380px 160px at 88% 100%,color-mix(in srgb,var(--ob-cyan) 7%,transparent),transparent 72%),
  linear-gradient(var(--ob-grid-line) 1px,transparent 1px),
  linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px),
  color-mix(in srgb,var(--ob-sidebar) 70%,var(--ob-panel-2));
  background-size:auto,auto,22px 22px,22px 22px,auto;box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-bridge-graph__head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:1px 4px 5px;font:650 8.4px/1.4 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4)}
.ob-bridge-graph__head > span:first-child{display:inline-flex;align-items:center;gap:5px;color:var(--ob-ink-3)}
.ob-bridge-graph__pulse{width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 16%,transparent);animation:ob-bridge-pulse 2.2s ease-in-out infinite}
.ob-bridge-graph__svg{display:block;width:100%;height:auto;overflow:visible}
.ob-bridge-edge{fill:none;stroke:color-mix(in srgb,var(--ob-cyan) 58%,var(--ob-border-strong));stroke-width:1.5;stroke-linecap:round;vector-effect:non-scaling-stroke}
.ob-bridge-edge.is-true{stroke:var(--ob-mint-2)}
.ob-bridge-edge.is-false{stroke:var(--ob-amber-2)}
.ob-bridge-edge.is-feedback{stroke:var(--ob-violet-2);stroke-dasharray:5 4;stroke-width:1.5}
.ob-bridge-arrowhead{fill:var(--ob-ink-3)}
.ob-bridge-edge-label{font-family:var(--ob-mono);font-size:8.6px;font-weight:650;letter-spacing:.02em;fill:var(--ob-ink-3)}
.ob-bridge-edge-label.is-true{fill:var(--ob-mint)}
.ob-bridge-edge-label.is-false{fill:var(--ob-amber)}
.ob-bridge-edge-label.is-feedback{fill:var(--ob-violet)}
.ob-bridge-node{--tone:var(--ob-cyan)}
.ob-bridge-node.is-cyan{--tone:var(--ob-cyan)}
.ob-bridge-node.is-mint{--tone:var(--ob-mint)}
.ob-bridge-node.is-amber{--tone:var(--ob-amber)}
.ob-bridge-node.is-violet{--tone:var(--ob-violet)}
.ob-bridge-node.is-rose{--tone:var(--ob-rose)}
.ob-bridge-node__box{fill:var(--ob-panel-solid);stroke:color-mix(in srgb,var(--tone) 42%,var(--ob-border));stroke-width:1;filter:drop-shadow(0 8px 10px rgba(4,12,22,.18))}
.ob-bridge-node.is-gate .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-violet) 8%,var(--ob-panel-solid))}
.ob-bridge-node.is-verify .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-amber) 6%,var(--ob-panel-solid))}
.ob-bridge-node.is-fix .ob-bridge-node__box{fill:color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-solid))}
.ob-bridge-node__dot{fill:var(--tone)}
.ob-bridge-node__code{fill:var(--tone);font:650 7.4px var(--ob-mono);letter-spacing:.055em}
.ob-bridge-node__title{fill:var(--ob-ink);font:650 10.3px var(--ob-font);letter-spacing:-.01em}
.ob-bridge-steps{display:none;flex-direction:column;gap:7px;margin:0;padding:0;list-style:none}
.ob-bridge-step{--tone:var(--ob-cyan);display:flex;align-items:flex-start;gap:9px;padding:9px 11px;border:1px solid var(--ob-border);border-left:2px solid var(--tone);border-radius:11px;background:var(--ob-panel-2)}
.ob-bridge-step.is-mint{--tone:var(--ob-mint)}
.ob-bridge-step.is-amber{--tone:var(--ob-amber)}
.ob-bridge-step.is-violet{--tone:var(--ob-violet)}
.ob-bridge-step.is-rose{--tone:var(--ob-rose)}
.ob-bridge-step__num{flex:none;font:700 9px/1.7 var(--ob-mono);letter-spacing:.04em;color:var(--tone)}
.ob-bridge-step__body{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-bridge-step__body strong{font-size:11.5px;font-weight:660;color:var(--ob-ink);line-height:1.4}
.ob-bridge-step__body span{font-size:10.3px;line-height:1.6;color:var(--ob-ink-3)}

.ob-bridge-warnings{display:flex;flex-direction:column;gap:5px;margin:0;padding:0;list-style:none}
.ob-bridge-warnings li{display:flex;align-items:flex-start;gap:6px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--ob-amber) 26%,var(--ob-border));border-radius:10px;background:var(--ob-amber-soft);font-size:10.2px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-warnings svg{flex:none;margin-top:2px;color:var(--ob-amber)}

/* generated content disclosure */
.ob-bridge-inspect{border:1px solid var(--ob-border);border-radius:14px;background:color-mix(in srgb,var(--ob-panel-2) 64%,transparent);overflow:hidden}
.ob-bridge-inspect > summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;cursor:pointer;list-style:none;user-select:none;color:var(--ob-ink-2);font-size:11px;font-weight:650}
.ob-bridge-inspect > summary::-webkit-details-marker{display:none}
.ob-bridge-inspect > summary > span:first-child{display:inline-flex;align-items:center;gap:6px;color:var(--ob-ink)}
.ob-bridge-inspect > summary > span:first-child svg{color:var(--ob-cyan)}
.ob-bridge-inspect:hover{border-color:var(--ob-border-strong)}
.ob-bridge-inspect__meta{flex:1 1 180px;font-size:9.5px;font-weight:500;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-inspect__chev{flex:none;margin-left:auto;color:var(--ob-ink-3);transition:transform .2s ease}
.ob-bridge-inspect[open] .ob-bridge-inspect__chev{transform:rotate(180deg)}
.ob-bridge-inspect__body{display:flex;flex-direction:column;gap:8px;padding:0 12px 12px;border-top:1px solid var(--ob-border);padding-top:10px}
.ob-bridge-inspect__tabs{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-tab{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border:1px solid var(--ob-border);border-radius:8px;background:transparent;color:var(--ob-ink-3);font-size:10px;font-weight:600;line-height:1.4;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-tab:hover{color:var(--ob-ink);border-color:var(--ob-border-strong)}
.ob-bridge-tab.is-active{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-bridge-inspect__spacer{flex:1}
.ob-bridge-insight{display:inline-flex;align-items:center;gap:4px;font-size:9px;line-height:1.5;color:var(--ob-ink-3)}
.ob-bridge-insight svg{color:var(--ob-mint);flex:none}
.ob-bridge-inspect__sub{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-bridge-nodechip{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border:1px solid var(--ob-border);border-radius:8px;background:transparent;color:var(--ob-ink-2);font-size:10px;font-weight:600;line-height:1.4;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-bridge-nodechip code{font:500 8.5px/1.4 var(--ob-mono);color:var(--ob-ink-4)}
.ob-bridge-nodechip:hover{border-color:var(--ob-border-strong);color:var(--ob-ink)}
.ob-bridge-nodechip.is-active{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 38%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-bridge-nodechip.is-active code{color:var(--ob-cyan)}
.ob-bridge-inspect__count{margin-left:auto;font:600 9px/1.4 var(--ob-mono);color:var(--ob-ink-3)}
.ob-bridge-pre{max-height:258px;margin:0;padding:11px 12px;overflow:auto;border:1px solid var(--ob-border);border-radius:10px;background:var(--ob-input);color:var(--ob-ink-2);font:500 10.3px/1.68 var(--ob-mono);white-space:pre-wrap;overflow-wrap:anywhere;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent;tab-size:2}
.ob-bridge-pre--doc{max-height:238px}
.ob-bridge-inspect__foot{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ob-bridge-inspect__foot > span{display:inline-flex;align-items:center;gap:5px;font-size:9px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-inspect__foot svg{flex:none}

/* status notes + action bar */
.ob-bridge-note{display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border:1px solid var(--ob-border);border-radius:12px;font-size:10.3px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-note svg{flex:none;margin-top:2px}
.ob-bridge-note.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 28%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-bridge-note.is-warn svg{color:var(--ob-amber)}
.ob-bridge-importnote{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2)}
.ob-bridge-importnote.is-success{border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:linear-gradient(150deg,var(--ob-mint-soft),color-mix(in srgb,var(--ob-panel-2) 78%,transparent))}
.ob-bridge-importnote.is-info{border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border));background:linear-gradient(150deg,var(--ob-cyan-soft),color-mix(in srgb,var(--ob-panel-2) 78%,transparent))}
.ob-bridge-importnote__icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;border-radius:9px;background:var(--ob-panel-2);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border))}
.ob-bridge-importnote.is-info .ob-bridge-importnote__icon{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border))}
.ob-bridge-importnote > div{display:flex;flex-direction:column;gap:3px;min-width:0}
.ob-bridge-importnote strong{font-size:11.5px;font-weight:680;color:var(--ob-ink);line-height:1.45}
.ob-bridge-importnote p{font-size:10.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-importnote code{font:600 9.5px/1.5 var(--ob-mono);color:var(--ob-mint);background:var(--ob-panel-2);padding:1px 4px;border-radius:5px}

.ob-bridge-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:1px}
.ob-bridge-actions .ob-btn{flex:0 0 auto}
.ob-bridge-actions__primary{flex:1 1 218px!important;min-height:46px;justify-content:center;padding-inline:16px!important}
.ob-bridge-actions__primary .ob-btn__spinner{border-color:rgba(4,35,29,.35);border-top-color:#04231d}
.ob-bridge-actionhint{display:flex;align-items:flex-start;gap:5px;font-size:9.8px;line-height:1.65;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-bridge-actionhint svg{flex:none;margin-top:2px;color:var(--ob-mint)}

.ob-bridge-how{padding-top:10px;border-top:1px dashed var(--ob-border)}
.ob-bridge-how > summary{display:inline-flex;align-items:center;gap:6px;cursor:pointer;list-style:none;user-select:none;font-size:10.8px;font-weight:650;color:var(--ob-ink-2);transition:color .16s ease}
.ob-bridge-how > summary::-webkit-details-marker{display:none}
.ob-bridge-how > summary:hover{color:var(--ob-mint)}
.ob-bridge-how > summary svg{color:var(--ob-mint);flex:none}
.ob-bridge-how__body{display:flex;flex-direction:column;gap:6px;padding-top:8px}
.ob-bridge-how__body p{font-size:10.3px;line-height:1.65;color:var(--ob-ink-3)}
.ob-bridge-how__body ol{display:flex;flex-direction:column;gap:5px;margin:0;padding-left:17px}
.ob-bridge-how__body li{font-size:10.3px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-bridge-how__body code{font:600 9.5px/1.5 var(--ob-mono);color:var(--ob-mint);background:var(--ob-panel-2);padding:1px 4px;border-radius:5px}

.ob-bridge .ob-btn:focus-visible,.ob-bridge .ob-bridge-iconbtn:focus-visible,.ob-bridge .ob-bridge-link:focus-visible,.ob-bridge .ob-bridge-mode:focus-visible,.ob-bridge .ob-bridge-stepper__btn:focus-visible,.ob-bridge .ob-bridge-tab:focus-visible,.ob-bridge .ob-bridge-nodechip:focus-visible,.ob-bridge .ob-bridge-id:focus-visible,.ob-bridge .ob-bridge-inspect > summary:focus-visible,.ob-bridge .ob-bridge-how > summary:focus-visible,.ob-bridge .ob-bridge-pre:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 80%,transparent);outline-offset:2px}

/* ---------- narrow containers ---------- */
@container ob (max-width:760px){
  .ob-bridge__headside{justify-content:flex-start}
  .ob-bridge-preview{min-height:0}
  .ob-bridge-picks{max-height:320px}
}
@container ob (max-width:560px){
  .ob-bridge-graph__svg{display:none}
  .ob-bridge-steps{display:flex}
  .ob-bridge-graph{padding-bottom:10px}
  .ob-bridge-config,.ob-bridge-preview{padding:15px 14px;border-radius:17px}
  .ob-bridge-actions{flex-direction:column;align-items:stretch}
  .ob-bridge-actions .ob-btn{width:100%;flex:0 0 auto!important}
  .ob-bridge-actions__primary{flex:0 0 auto!important;width:100%}
  .ob-bridge-flowhead{flex-direction:column;gap:8px}
  .ob-bridge-flowhead__text{flex:1 1 auto}
  .ob-bridge-flowid{align-items:flex-start}
  .ob-bridge-iters{align-items:flex-start;flex-direction:column}
  .ob-bridge-stepper{align-self:flex-start}
  .ob-bridge-facts{gap:6px}
  .ob-bridge-facts > div{padding:8px 9px}
  .ob-bridge-previewhead__status{justify-content:flex-start}
}
@container ob (max-width:400px){
  .ob-bridge-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-bridge-facts dd strong{font-size:14px}
  .ob-bridge-flowhead h3{font-size:15px}
  .ob-bridge-inspect__meta{display:none}
  .ob-bridge-inspect__spacer{display:none}
  .ob-bridge-insight{flex:0 0 100%;order:3}
  .ob-bridge-pick{padding:9px 9px}
  .ob-bridge-mode{padding:9px 9px}
}

@keyframes ob-bridge-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes ob-bridge-shimmer{0%{background-position:130% 0}100%{background-position:-90% 0}}

@media (prefers-reduced-motion:reduce){
  .ob-bridge *,.ob-bridge *::before,.ob-bridge *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
`;
