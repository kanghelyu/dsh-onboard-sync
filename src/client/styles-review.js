// 同频 Onboard Sync — Review Room (v7).
// Every selector lives under .ob-review / .ob-review-modal so it cannot leak.
// Widths react to the .ob-root container; both dark and light themes use tokens.

export const review = String.raw`
.ob-review{gap:16px;min-width:0}
.ob-review__headside{gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-review .ob-bridge-source{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review .ob-eyebrow--muted{color:var(--ob-ink-3)}

/* ---------- two-pane shell ---------- */
.ob-review-grid{display:grid;grid-template-columns:minmax(280px,326px) minmax(0,1fr);gap:16px;align-items:start;min-width:0}
.ob-review-queue{display:flex;flex-direction:column;gap:11px;min-width:0;padding:16px 13px 9px;overflow:visible;background:linear-gradient(172deg,color-mix(in srgb,var(--ob-panel-solid) 96%,transparent),color-mix(in srgb,var(--ob-cyan) 3.5%,var(--ob-panel)) 62%,var(--ob-panel))}
.ob-review-queue__head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:0 3px}
.ob-review-queue__head h2{margin:4px 0 0;font-size:16px;font-weight:720;letter-spacing:-.018em;line-height:1.25;color:var(--ob-ink)}
.ob-review-queue__head .ob-iconbtn{width:30px;height:30px;margin-top:-2px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-review-queue__head .ob-iconbtn:hover{border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border));color:var(--ob-mint)}
.ob-review-queue__head .ob-iconbtn:disabled{opacity:.45;cursor:not-allowed}
.ob-review-queue__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 4px 2px;border-top:1px dashed var(--ob-border);font:500 9.5px/1.45 var(--ob-mono);letter-spacing:.01em;color:var(--ob-ink-3)}
.ob-review-queue__foot>span{display:inline-flex;align-items:center;gap:4px;min-width:0}
.ob-review-queue__foot svg{flex:none;color:var(--ob-mint);opacity:.85}
.ob-review-queue__empty{min-height:220px;display:flex;align-items:center;justify-content:center}
.ob-review-queue__empty .ob-empty{padding:26px 12px}

/* ---------- filters ---------- */
.ob-review-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;padding:3px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-input)}
.ob-review-filter{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:29px;min-width:0;padding:0 3px;border:0;border-radius:8px;background:transparent;color:var(--ob-ink-3);font:600 10.5px/1 var(--ob-font);white-space:nowrap;cursor:pointer;transition:background .15s ease,color .15s ease,box-shadow .15s ease}
.ob-review-filter i{font:600 8.5px/1 var(--ob-mono);font-style:normal;padding:2px 4px;border-radius:5px;background:color-mix(in srgb,var(--ob-ink) 8%,transparent);color:var(--ob-ink-3);font-variant-numeric:tabular-nums}
.ob-review-filter:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-review-filter.is-active{background:var(--ob-panel-solid);color:var(--ob-ink);box-shadow:0 5px 12px -8px rgba(0,0,0,.45),inset 0 0 0 1px var(--ob-border)}
.ob-review-filter.is-active i{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-review-filter:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- queue list ---------- */
.ob-review-list{display:flex;flex-direction:column;gap:7px;max-height:640px;overflow-y:auto;overscroll-behavior:contain;padding:2px 4px 4px 1px;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-review-list::-webkit-scrollbar{width:6px}
.ob-review-list::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-review-card{position:relative;display:flex;flex-direction:column;gap:5px;width:100%;min-width:0;flex:none;padding:11px 11px 10px 14px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);color:var(--ob-ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease}
.ob-review-card::before{content:"";position:absolute;left:-1px;top:13px;bottom:13px;width:2px;border-radius:99px;background:transparent;transition:background .16s ease}
.ob-review-card:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-review-card.is-selected{border-color:color-mix(in srgb,var(--ob-mint) 44%,var(--ob-border));background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-solid)),var(--ob-panel-solid) 72%);box-shadow:0 14px 30px -24px color-mix(in srgb,var(--ob-mint) 60%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-review-card.is-selected::before{background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan))}
.ob-review-card:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}
.ob-review-card__top{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
.ob-review-card__num{font:700 10.5px/1 var(--ob-mono);letter-spacing:.02em;color:var(--ob-mint)}
.ob-review-card__title{font-size:12px;font-weight:650;line-height:1.45;letter-spacing:-.005em;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.ob-review-card__meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10px;line-height:1.4;color:var(--ob-ink-3)}
.ob-review-card__meta>span{display:inline-flex;align-items:center;gap:3px;min-width:0}
.ob-review-card__bottom{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:1px}
.ob-review-card__stats{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto;font:500 9px/1.3 var(--ob-mono);color:var(--ob-ink-3);font-variant-numeric:tabular-nums}
.ob-review-card__changes{display:inline-flex;gap:4px}
.ob-review-dotsep{color:var(--ob-ink-4);flex:none}
.ob-review-checkdots{display:inline-flex;gap:2.5px;align-items:center}
.ob-review-checkdots i{width:5px;height:5px;border-radius:50%;background:var(--ob-track)}
.ob-review-checkdots i.is-ok{background:var(--ob-mint)}
.ob-review-checkdots i.is-bad{background:var(--ob-rose)}

/* ---------- pills / tones ---------- */
.ob-review-state{display:inline-flex;align-items:center;gap:4px;flex:none;padding:3px 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);font:700 8.5px/1.2 var(--ob-mono);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.ob-review-state.is-open{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 34%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-review-state.is-merged{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-state.is-closed{color:var(--ob-ink-3);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-review-flag{display:inline-flex;align-items:center;padding:3px 6px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-flag.is-warn{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-review-signal{display:inline-flex;align-items:center;gap:4px;min-width:0;font-size:9.5px;font-weight:650;line-height:1.35;letter-spacing:.005em;color:var(--ob-ink-3)}
.ob-review-signal svg{flex:none}
.ob-review-signal.is-ok{color:var(--ob-mint)}
.ob-review-signal.is-warn{color:var(--ob-amber)}
.ob-review-signal.is-blocked{color:var(--ob-rose)}
.ob-review-signal.is-checking{color:var(--ob-cyan)}
.ob-review-signal.is-muted{color:var(--ob-ink-3)}
.ob-review .is-add{color:var(--ob-mint)}
.ob-review .is-del{color:var(--ob-rose)}

/* ---------- stale / links ---------- */
.ob-review-stale{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;border:1px solid color-mix(in srgb,var(--ob-amber) 38%,transparent);border-radius:11px;background:var(--ob-amber-soft);color:var(--ob-ink-2);font-size:10.5px;line-height:1.55}
.ob-review-stale>svg{flex:none;color:var(--ob-amber)}
.ob-review-stale.is-detail{margin-top:0}
.ob-review-link{display:inline-flex;align-items:center;gap:3px;padding:2px 3px;border:0;border-radius:5px;background:transparent;color:var(--ob-mint);font:650 10px/1.5 var(--ob-font);cursor:pointer;text-decoration:none;white-space:nowrap;transition:color .15s ease,background .15s ease}
.ob-review-link:hover{color:var(--ob-ink);background:var(--ob-hover)}
.ob-review-link:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- skeletons ---------- */
.ob-review-skelwrap{display:flex;flex-direction:column;gap:7px;min-height:220px}
.ob-review-skelcard{display:flex;flex-direction:column;gap:8px;padding:13px 12px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2)}
.ob-review-skel{height:12px;border-radius:6px}
.ob-review-skel--line1{width:62%}
.ob-review-skel--line2{width:88%}
.ob-review-skelrow{display:flex;gap:6px;margin-top:3px}
.ob-review-skel--pill{width:64px;height:18px;border-radius:99px}
.ob-review-detail-skel{display:flex;flex-direction:column;gap:12px;min-height:430px;padding:18px}
.ob-review-detail-skel__head{display:flex;flex-direction:column;gap:8px}
.ob-review-skel--kicker{width:120px;height:10px}
.ob-review-skel--title{width:58%;height:24px}
.ob-review-skel--meta{width:40%;height:11px}
.ob-review-skel--hero{width:100%;height:148px;border-radius:16px}
.ob-review-detail-skel__metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ob-review-skel--metric{height:74px;border-radius:13px}
.ob-review-skel--block{width:100%;height:108px;border-radius:14px}
.ob-review-skel--tall{height:210px}

/* ---------- detail column ---------- */
.ob-review-detailcol{min-width:0;display:flex;flex-direction:column;gap:12px}
.ob-review-detail{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-review-detail[aria-busy="true"]{opacity:.72;transition:opacity .15s ease}

/* ---------- hero ---------- */
.ob-review-hero{--rev-accent:var(--ob-amber);--rev-soft:var(--ob-amber-soft);position:relative;overflow:hidden;isolation:isolate;border:1px solid color-mix(in srgb,var(--rev-accent) 30%,var(--ob-border));border-radius:22px;padding:20px 20px 15px;background:linear-gradient(148deg,color-mix(in srgb,var(--rev-accent) 10%,var(--ob-panel-solid)),var(--ob-panel-solid) 46%,color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-solid)));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-review-hero.is-ready,.ob-review-verdict.is-ready{--rev-accent:var(--ob-mint);--rev-soft:var(--ob-mint-soft)}
.ob-review-hero.is-blocked,.ob-review-verdict.is-blocked{--rev-accent:var(--ob-rose);--rev-soft:var(--ob-rose-soft)}
.ob-review-hero.is-merged,.ob-review-verdict.is-merged{--rev-accent:var(--ob-cyan);--rev-soft:var(--ob-cyan-soft)}
.ob-review-hero.is-closed,.ob-review-verdict.is-closed{--rev-accent:var(--ob-ink-3);--rev-soft:var(--ob-panel-2)}
.ob-review-hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(120deg,#000,transparent 68%);pointer-events:none}
.ob-review-hero__glow{position:absolute;z-index:-1;right:-90px;top:-150px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--rev-accent) 26%,transparent),transparent 66%);filter:blur(8px);opacity:.9;pointer-events:none}
.ob-review-hero__top{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-review-hero__ident{flex:1 1 300px;min-width:0}
.ob-review-hero__kicker{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;font:700 9px/1.4 var(--ob-mono);letter-spacing:.15em;color:var(--rev-accent);text-transform:uppercase}
.ob-review-hero__kicker>span{color:var(--ob-ink-4);margin:0 1px}
.ob-review-hero__title{margin:7px 0 8px;font-size:clamp(20px,2vw,25px);font-weight:760;line-height:1.24;letter-spacing:-.028em;color:var(--ob-ink);overflow-wrap:anywhere;text-wrap:balance}
.ob-review-hero__meta{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;font-size:10.5px;line-height:1.5;color:var(--ob-ink-2)}
.ob-review-hero__meta>span{display:inline-flex;align-items:center;gap:4px;min-width:0;flex-wrap:wrap}
.ob-review-hero__meta svg{flex:none;color:var(--ob-ink-3)}
.ob-review-hero__meta code{font:500 9.5px/1.4 var(--ob-mono);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-hero__branch{gap:4px!important}
.ob-review-hero__tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-review-hero__tools .ob-btn--outline{background:var(--ob-panel-2)}
.ob-review-hero__actions{position:relative;display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:12px}
.ob-review-hero__spacer{flex:1 1 8px}
.ob-review-hero__archived{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border:1px dashed var(--ob-border-2);border-radius:9px;color:var(--ob-ink-3);font-size:10.5px;font-weight:600}
.ob-review-hero__actions .ob-btn:disabled{cursor:not-allowed}
.ob-review-closebtn:hover{border-color:color-mix(in srgb,var(--ob-rose) 48%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-review-hero__actions .ob-btn:focus-visible,.ob-review-queue__head .ob-iconbtn:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* ---------- verdict card ---------- */
.ob-review-verdict{position:relative;display:flex;align-items:center;gap:13px;margin-top:15px;padding:12px 13px;border:1px solid color-mix(in srgb,var(--rev-accent) 24%,var(--ob-border));border-radius:15px;background:color-mix(in srgb,var(--rev-accent) 6%,var(--ob-panel-solid));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-review-verdict__glyph{position:relative;display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:14px;color:var(--rev-accent);background:var(--rev-soft);border:1px solid color-mix(in srgb,var(--rev-accent) 30%,transparent)}
.ob-review-verdict__ring{position:absolute;inset:-1px;border-radius:inherit;border:1px solid var(--rev-accent);opacity:.4;animation:ob-review-ping 2.8s cubic-bezier(.2,.8,.2,1) infinite;pointer-events:none}
@keyframes ob-review-ping{0%{transform:scale(.9);opacity:.5}65%{transform:scale(1.22);opacity:0}100%{transform:scale(1.22);opacity:0}}
.ob-review-verdict__copy{min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-review-verdict__kicker{font:700 8.5px/1.4 var(--ob-mono);letter-spacing:.14em;color:var(--rev-accent);text-transform:uppercase}
.ob-review-verdict__copy strong{font-size:14.5px;font-weight:730;letter-spacing:-.015em;line-height:1.35;color:var(--ob-ink)}
.ob-review-verdict__copy p{margin:0;font-size:11px;line-height:1.65;color:var(--ob-ink-2)}

/* ---------- blockers / warnings ---------- */
.ob-review-issues{position:relative;margin-top:9px;padding:9px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-review-issues.is-blockers{border-color:color-mix(in srgb,var(--ob-rose) 36%,transparent);background:color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-solid))}
.ob-review-issues.is-warnings{border-color:color-mix(in srgb,var(--ob-amber) 36%,transparent);background:color-mix(in srgb,var(--ob-amber) 7%,var(--ob-panel-solid))}
.ob-review-issues.is-ready-notes{border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-solid))}
.ob-review-issues__head{display:flex;align-items:center;gap:5px;font-size:11px;line-height:1.4;color:var(--ob-ink)}
.ob-review-issues__head svg{flex:none}
.ob-review-issues.is-blockers .ob-review-issues__head{color:var(--ob-rose)}
.ob-review-issues.is-warnings .ob-review-issues__head{color:var(--ob-amber)}
.ob-review-issues.is-ready-notes .ob-review-issues__head{color:var(--ob-mint)}
.ob-review-issues__head span{margin-left:auto;padding:2px 6px;border-radius:99px;background:color-mix(in srgb,currentColor 12%,transparent);font:700 9px/1.25 var(--ob-mono)}
.ob-review-issues ul{display:flex;flex-direction:column;gap:3px;margin:6px 0 0;padding-left:17px;font-size:10.8px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-issues li::marker{color:currentColor}

/* ---------- metrics ---------- */
.ob-review-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-review-metric{display:flex;flex-direction:column;gap:4px;min-width:0;padding:11px 12px;border:1px solid var(--ob-border);border-radius:15px;background:linear-gradient(164deg,var(--ob-panel-2),var(--ob-panel-solid) 78%);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-review-metric__label{display:inline-flex;align-items:center;gap:5px;font:600 9px/1.35 var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3)}
.ob-review-metric__label svg{flex:none;color:var(--ob-mint)}
.ob-review-metric__num{font-size:22px;font-weight:750;line-height:1.1;letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-review-metric__num small{margin-left:3px;font-size:10px;font-weight:600;letter-spacing:0;color:var(--ob-ink-3)}
.ob-review-metric__num--lines{display:inline-flex;align-items:baseline;gap:7px;font-size:18px}
.ob-review-metric__num--mode{font-size:17px;line-height:1.35}
.ob-review-metric__sub{font-size:10px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- sections ---------- */
.ob-review-section{display:flex;flex-direction:column;gap:11px;padding:15px 16px;border-radius:18px}
.ob-review-sechead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-review-sechead>div:first-child{min-width:0}
.ob-review-sechead h3{margin:4px 0 0;font-size:15px;font-weight:720;letter-spacing:-.018em;line-height:1.3;color:var(--ob-ink)}
.ob-review-gatecount{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:700 9.5px/1.2 var(--ob-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.ob-review-gatecount.is-ok{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 30%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-gatecount.is-bad{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 32%,var(--ob-border));background:var(--ob-rose-soft)}

/* ---------- gates ---------- */
.ob-review-gates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.ob-review-gate{display:flex;align-items:flex-start;gap:7px;min-width:0;padding:9px 10px;border:1px solid var(--ob-border);border-radius:12px;background:var(--ob-panel-2)}
.ob-review-gate.is-ok{border-color:color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2)),var(--ob-panel-2))}
.ob-review-gate.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 34%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-2))}
.ob-review-gate__num{flex:none;padding-top:2px;font:600 8.5px/1.3 var(--ob-mono);letter-spacing:.03em;color:var(--ob-ink-4)}
.ob-review-gate__icon{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:8px;background:var(--ob-panel-solid);border:1px solid var(--ob-border)}
.ob-review-gate.is-ok .ob-review-gate__icon{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 26%,transparent)}
.ob-review-gate.is-bad .ob-review-gate__icon{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent)}
.ob-review-gate__copy{min-width:0;flex:1}
.ob-review-gate__copy strong{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11.5px;font-weight:660;line-height:1.4;color:var(--ob-ink)}
.ob-review-gate__badge{display:inline-flex;align-items:center;padding:2px 5px;border-radius:5px;background:var(--ob-rose-soft);color:var(--ob-rose);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-gate__copy p{margin:2px 0 0;font-size:10.3px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- manifest ---------- */
.ob-review-manifest,.ob-review-changes{scroll-margin-top:12px}
.ob-review-mtag{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font:600 9px/1.2 var(--ob-mono);letter-spacing:.02em;white-space:nowrap}
.ob-review-mtag.is-explicit{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-review-mtag.is-auto{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border));background:var(--ob-cyan-soft)}
.ob-review-mtag.is-unknown{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 30%,var(--ob-border));background:var(--ob-amber-soft)}
.ob-review-manifest__row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ob-review-manifest__note{font-size:10.8px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-manifest__chips{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-review-mchip{padding:2px 6px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-mchip.is-added{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-review-mchip.is-removed{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-review-metarows{display:flex;flex-direction:column;border-top:1px dashed var(--ob-border);padding-top:3px}
.ob-review-metarow{display:flex;align-items:flex-start;gap:9px;padding:6px 0;border-bottom:1px dashed var(--ob-border);min-width:0}
.ob-review-metarow:last-child{border-bottom:0}
.ob-review-metarow__label{flex:none;width:92px;font:600 9.5px/1.6 var(--ob-mono);letter-spacing:.02em;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-metarow__values{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;flex:1;font:500 10px/1.55 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-metarow__values svg{flex:none;color:var(--ob-ink-4)}
.ob-review-metarow__before{padding:1px 5px;border-radius:5px;background:var(--ob-rose-soft);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-metarow__after{padding:1px 5px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-ink);overflow-wrap:anywhere;max-width:100%}
.ob-review-manifest__error{display:flex;align-items:flex-start;gap:6px;padding:7px 9px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft);font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-manifest__error svg{flex:none;margin-top:2px;color:var(--ob-rose)}

/* ---------- changes ---------- */
.ob-review-changes__tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ob-review-changes__count{font:600 9.5px/1.4 var(--ob-mono);color:var(--ob-ink-3);letter-spacing:.02em}
.ob-review-changes__list{display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-review-change{min-width:0;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel-2);overflow:hidden;transition:border-color .16s ease,background .16s ease}
.ob-review-change.is-open{border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:var(--ob-panel-solid)}
.ob-review-change__head{display:flex;align-items:center;gap:8px;width:100%;min-width:0;padding:10px 11px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .15s ease}
.ob-review-change__head:hover{background:var(--ob-hover)}
.ob-review-change__head:focus-visible{outline:2px solid var(--ob-mint);outline-offset:-2px}
.ob-review-change__chev{display:inline-flex;flex:none;color:var(--ob-ink-3);transition:transform .18s ease}
.ob-review-change.is-open .ob-review-change__chev{transform:rotate(90deg);color:var(--ob-mint)}
.ob-review-change__kind{display:inline-flex;align-items:center;gap:3px;flex:none;padding:3px 6px;border-radius:6px;border:1px solid var(--ob-border);font:700 8.5px/1.25 var(--ob-mono);letter-spacing:.03em}
.ob-review-change__kind.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-review-change__kind.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent)}
.ob-review-change__kind.is-rose{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent)}
.ob-review-change__kind.is-muted{color:var(--ob-ink-3);background:var(--ob-panel-2)}
.ob-review-change__id{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ob-review-change__id strong{font-size:11.5px;font-weight:650;line-height:1.4;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review-change__id code{font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-review-change__stat{display:inline-flex;align-items:baseline;gap:5px;flex:none;margin-left:auto;padding:3px 6px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-input);font:600 9px/1.3 var(--ob-mono);font-variant-numeric:tabular-nums}
.ob-review-change__body{display:flex;flex-direction:column;gap:9px;min-width:0;padding:10px 11px 11px;border-top:1px dashed var(--ob-border);animation:ob-fade .2s ease both}
.ob-review-change__hint{display:flex;align-items:flex-start;gap:6px;margin:0;font-size:10.5px;line-height:1.6;color:var(--ob-ink-2)}
.ob-review-change__hint svg{flex:none;margin-top:2px;color:var(--ob-mint)}
.ob-review-change__hint.is-warn svg{color:var(--ob-amber)}
.ob-review-change__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:7px;border-top:1px dashed var(--ob-border)}
.ob-review-change__filemeta{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0;font:500 9px/1.5 var(--ob-mono);color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-change__filemeta code{font:500 9px/1.4 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-issue{display:flex;align-items:flex-start;gap:7px;padding:8px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-issue>svg{flex:none;margin-top:2px}
.ob-review-issue.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent);background:var(--ob-rose-soft)}
.ob-review-issue.is-bad>svg{color:var(--ob-rose)}
.ob-review-issue.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 30%,transparent);background:var(--ob-amber-soft)}
.ob-review-issue.is-warn>svg{color:var(--ob-amber)}
.ob-review-issue strong{display:block;font-size:10.5px;color:var(--ob-ink)}
.ob-review-issue p{margin:1px 0 0;font-size:10px;color:var(--ob-ink-2)}

/* ---------- field diff ---------- */
.ob-review-fields{display:flex;flex-direction:column;gap:6px}
.ob-review-field{padding:8px 9px 9px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-panel-2);min-width:0}
.ob-review-field.is-changed{border-color:color-mix(in srgb,var(--ob-cyan) 24%,var(--ob-border))}
.ob-review-field.is-important{border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:linear-gradient(140deg,color-mix(in srgb,var(--ob-amber) 5%,var(--ob-panel-2)),var(--ob-panel-2))}
.ob-review-field__label{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:10.5px;font-weight:650;color:var(--ob-ink)}
.ob-review-field__imp{padding:2px 5px;border-radius:5px;background:var(--ob-amber-soft);color:var(--ob-amber);font:700 8px/1.2 var(--ob-mono);letter-spacing:.03em}
.ob-review-field__status{margin-left:auto;font:600 8.5px/1.2 var(--ob-mono);color:var(--ob-ink-3)}
.ob-review-field.is-added .ob-review-field__status{color:var(--ob-mint)}
.ob-review-field.is-removed .ob-review-field__status{color:var(--ob-rose)}
.ob-review-field.is-changed .ob-review-field__status{color:var(--ob-cyan)}
.ob-review-field__values{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;margin-top:6px;align-items:start}
.ob-review-field.is-changed .ob-review-field__values{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}
.ob-review-field__col{min-width:0;display:flex;flex-direction:column;gap:3px}
.ob-review-field__tag{font:600 8px/1.3 var(--ob-mono);letter-spacing:.07em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-review-field__val{padding:6px 8px;border:1px solid var(--ob-border);border-radius:8px;background:var(--ob-input);font-size:10.8px;line-height:1.62;color:var(--ob-ink-2);overflow-wrap:anywhere;white-space:pre-wrap}
.ob-review-field__col.is-after .ob-review-field__val{color:var(--ob-ink);border-color:color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 4%,var(--ob-input))}
.ob-review-field__col.is-before .ob-review-field__val{border-color:color-mix(in srgb,var(--ob-rose) 18%,var(--ob-border))}
.ob-review-field__arrow{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-ink-4);padding-top:20px}

/* ---------- line diff ---------- */
.ob-review-diff{display:flex;flex-direction:column;min-width:0;border:1px solid var(--ob-border);border-radius:12px;overflow:hidden;background:var(--ob-input)}
.ob-review-diff__bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;border-bottom:1px solid var(--ob-border);background:var(--ob-panel-2);font:600 8.5px/1.35 var(--ob-mono);letter-spacing:.07em;color:var(--ob-ink-3)}
.ob-review-diff__name{display:inline-flex;align-items:center;gap:4px;color:var(--ob-ink-2)}
.ob-review-diff__meta{letter-spacing:.02em}
.ob-review-hunk{min-width:0}
.ob-review-hunk+.ob-review-hunk{border-top:1px solid var(--ob-border)}
.ob-review-hunk__head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 10px;background:color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-2));font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3)}
.ob-review-hunk__path{color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-hunk__head code{font:500 9px/1.45 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap}
.ob-review-hunk__body{overflow-x:auto;overscroll-behavior-x:contain;padding:4px 0;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-review-hunk__body::-webkit-scrollbar{height:7px}
.ob-review-hunk__body::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-review-line{display:flex;align-items:flex-start;width:max-content;min-width:100%;padding:0 12px 0 4px;font:500 10.5px/1.7 var(--ob-mono);color:var(--ob-ink-2)}
.ob-review-line__no{flex:none;width:30px;padding-right:7px;text-align:right;color:var(--ob-ink-4);font-variant-numeric:tabular-nums;user-select:none}
.ob-review-line__sign{flex:none;width:16px;text-align:center;color:var(--ob-ink-3);user-select:none}
.ob-review-line__code{white-space:pre;color:inherit}
.ob-review-line.is-add{background:color-mix(in srgb,var(--ob-mint) 10%,transparent)}
.ob-review-line.is-add .ob-review-line__sign,.ob-review-line.is-add .ob-review-line__code{color:var(--ob-mint)}
.ob-review-line.is-add .ob-review-line__code{color:var(--ob-ink)}
.ob-review-line.is-del{background:color-mix(in srgb,var(--ob-rose) 9%,transparent)}
.ob-review-line.is-del .ob-review-line__sign{color:var(--ob-rose)}
.ob-review-line.is-del .ob-review-line__sign{font-weight:700}
.ob-review-line.is-del .ob-review-line__code{color:var(--ob-ink-2)}
.ob-review-nodiff,.ob-review-truncate{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-review-nodiff svg,.ob-review-truncate svg{flex:none;margin-top:2px}
.ob-review-truncate{padding:7px 10px;border-top:1px dashed var(--ob-border);background:var(--ob-panel-2)}
.ob-review-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* ---------- footnote ---------- */
.ob-review-footnote{display:flex;align-items:flex-start;gap:7px;padding:1px 4px 3px;font-size:10.3px;line-height:1.65;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-review-footnote svg{flex:none;margin-top:2px;color:var(--ob-mint);opacity:.85}

/* ---------- void / empty states ---------- */
.ob-review-void{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:360px;padding:36px 24px;text-align:center;border-style:dashed;background:linear-gradient(160deg,var(--ob-panel-2),var(--ob-panel-solid));animation:ob-rise .3s cubic-bezier(.2,.8,.2,1) both}
.ob-review-void--error{border-color:color-mix(in srgb,var(--ob-rose) 30%,var(--ob-border));background:linear-gradient(160deg,color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-2)),var(--ob-panel-solid))}
.ob-review-void__glyph{display:inline-grid;place-items:center;width:54px;height:54px;flex:none;margin-bottom:5px;border-radius:17px;border:1px dashed color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border-2));background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-review-void__glyph.is-danger{border-color:color-mix(in srgb,var(--ob-rose) 36%,var(--ob-border-2));background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-review-void h2{margin:0;font-size:18px;font-weight:730;letter-spacing:-.02em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-void p{max-width:480px;margin:0 0 6px;font-size:11.5px;line-height:1.72;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-void>.ob-btn{margin-top:4px}
.ob-review-void__actions{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;margin-top:3px}
.ob-review-void__points{display:flex;align-items:center;justify-content:center;gap:6px 13px;flex-wrap:wrap;margin-top:8px;padding-top:11px;border-top:1px dashed var(--ob-border);width:min(480px,100%);font-size:9.5px;color:var(--ob-ink-3)}
.ob-review-void__points span{display:inline-flex;align-items:center;gap:4px}
.ob-review-void__points svg{color:var(--ob-mint)}

/* ---------- confirm modal ---------- */
.ob-review-modal{z-index:160}
.ob-review-confirm{width:min(600px,100%);padding:20px;border-color:color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(158deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 4%,var(--ob-panel-solid)) 58%,var(--ob-panel-solid))}
.ob-review-confirm.is-close{border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent);background:linear-gradient(158deg,color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-solid)),var(--ob-panel-solid) 62%)}
.ob-review-confirm .ob-amodal__title h3{font-size:16.5px;overflow-wrap:anywhere}
.ob-review-confirm .ob-amodal__title h3#ob-review-confirm-title{display:block}
.ob-review-confirm__summary{display:flex;flex-direction:column;gap:9px;padding:11px 12px;border:1px solid var(--ob-border);border-radius:13px;background:var(--ob-panel-2);margin-bottom:10px}
.ob-review-confirm__pr{display:flex;flex-direction:column;gap:4px;min-width:0}
.ob-review-confirm__pr strong{font-size:12px;font-weight:660;line-height:1.45;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-confirm__pr>span{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0;color:var(--ob-ink-3)}
.ob-review-confirm__pr code{font:500 9.5px/1.4 var(--ob-mono);padding:2px 5px;border-radius:5px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink-2);overflow-wrap:anywhere;max-width:100%}
.ob-review-confirm__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0}
.ob-review-confirm__grid>div{min-width:0;padding:7px 9px;border:1px solid var(--ob-border);border-radius:9px;background:var(--ob-input)}
.ob-review-confirm__grid dt{font:600 8px/1.35 var(--ob-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ob-ink-3);margin-bottom:2px}
.ob-review-confirm__grid dd{margin:0;font-size:10.5px;line-height:1.55;font-weight:600;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-review-confirm__grid dd code{font:600 9.5px/1.4 var(--ob-mono)}
.ob-review-confirm__warns{display:flex;flex-direction:column;gap:4px;margin:0 0 11px;padding:8px 10px 8px 26px;border:1px solid color-mix(in srgb,var(--ob-amber) 30%,transparent);border-radius:10px;background:var(--ob-amber-soft);font-size:10px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-review-confirm__warns li::marker{color:var(--ob-amber)}
.ob-review-modalerror{display:flex;align-items:flex-start;gap:7px;margin:0 0 11px;padding:9px 10px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,transparent);border-radius:11px;background:var(--ob-rose-soft);color:var(--ob-ink-2);font-size:10.5px;line-height:1.6;overflow-wrap:anywhere}
.ob-review-modalerror>svg{flex:none;margin-top:2px;color:var(--ob-rose)}
.ob-review-modalerror strong{display:block;font-size:11px;color:var(--ob-ink)}
.ob-review-modalerror p{margin:1px 0 0;font-size:10.5px;color:var(--ob-ink-2)}
.ob-review-confirm .ob-amodal__actions{margin-top:2px}
.ob-review-confirm .ob-amodal__actions .ob-btn{min-height:36px}
.ob-review-modal .ob-amodal__glyph.is-danger{color:var(--ob-rose)}

/* ---------- container responsive ---------- */
@container ob (max-width:1180px){
  .ob-review-grid{grid-template-columns:minmax(256px,288px) minmax(0,1fr);gap:13px}
  .ob-review-hero{padding:17px 17px 13px}
  .ob-review-metrics{gap:7px}
  .ob-review-metric{padding:10px 11px}
  .ob-review-section{padding:14px 14px}
}
@container ob (max-width:1080px){
  .ob-review-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-review-gates{grid-template-columns:minmax(0,1fr)}
  .ob-review-detail-skel__metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-review-queue{padding:14px 11px 8px}
  .ob-review-list{max-height:560px}
}
@container ob (max-width:900px){
  .ob-review-grid{grid-template-columns:minmax(0,1fr)}
  .ob-review-queue{padding:14px 12px 8px}
  .ob-review-list{max-height:330px}
  .ob-review-queue__empty{min-height:170px}
  .ob-review-void{min-height:280px}
  .ob-review-detailcol{min-width:0}
}
@container ob (max-width:760px){
  .ob-review-hero{padding:16px 14px 13px;border-radius:19px}
  .ob-review-hero__title{font-size:21px}
  .ob-review-verdict{padding:11px 11px;gap:10px}
  .ob-review-verdict__glyph{width:42px;height:42px;border-radius:13px}
  .ob-review-verdict__copy strong{font-size:13.5px}
  .ob-review-section{border-radius:16px;padding:13px 12px}
  .ob-review-metrics{gap:7px}
  .ob-review-metric{padding:10px 10px}
  .ob-review-metric__num{font-size:20px}
  .ob-review-metric__num--mode{font-size:15.5px}
}
@container ob (max-width:640px){
  .ob-review{gap:13px}
  .ob-review__headside{justify-content:flex-start;gap:6px}
  .ob-review-grid{gap:11px}
  .ob-review-queue{padding:12px 10px 7px;border-radius:17px}
  .ob-review-queue__head h2{font-size:15px}
  .ob-review-list{max-height:305px}
  .ob-review-card{padding:10px 9px 9px 12px}
  .ob-review-filters{gap:2px;padding:2px}
  .ob-review-filter{height:28px;font-size:9.5px;gap:2px}
  .ob-review-filter i{padding:2px 3px;font-size:8px}
  .ob-review-hero{border-radius:18px;padding:14px 12px 12px}
  .ob-review-hero__title{font-size:19px;margin:6px 0 7px}
  .ob-review-hero__meta{gap:5px 9px;font-size:10px}
  .ob-review-hero__tools{width:100%;justify-content:flex-start}
  .ob-review-hero__actions{gap:6px}
  .ob-review-hero__spacer{display:none}
  .ob-review-hero__actions .ob-btn--ghost{margin-right:auto}
  .ob-review-hero__actions .ob-btn--mint,.ob-review-hero__actions .ob-review-closebtn{flex:1 1 auto;min-height:34px}
  .ob-review-verdict{align-items:flex-start;padding:10px 10px;border-radius:13px;gap:9px}
  .ob-review-verdict__glyph{width:38px;height:38px;border-radius:11px}
  .ob-review-verdict__glyph svg{width:18px;height:18px}
  .ob-review-verdict__copy strong{font-size:12.8px}
  .ob-review-verdict__copy p{font-size:10.5px;line-height:1.6}
  .ob-review-issues{padding:8px 9px;border-radius:10px}
  .ob-review-issues ul{font-size:10.3px;padding-left:15px}
  .ob-review-metrics{gap:6px}
  .ob-review-metric{padding:9px;border-radius:12px;gap:3px}
  .ob-review-metric__label{font-size:8px;letter-spacing:.05em;gap:3px}
  .ob-review-metric__num{font-size:19px}
  .ob-review-metric__num--lines{font-size:15px;gap:5px}
  .ob-review-metric__num--mode{font-size:14px}
  .ob-review-metric__sub{font-size:9.3px;line-height:1.45}
  .ob-review-section{padding:12px 10px;border-radius:15px;gap:9px}
  .ob-review-sechead h3{font-size:14px}
  .ob-review-gate{padding:8px 9px;gap:6px}
  .ob-review-gate__copy p{font-size:9.8px}
  .ob-review-change__head{padding:9px 9px;gap:6px;flex-wrap:wrap}
  .ob-review-change__id{flex:1 1 150px}
  .ob-review-change__stat{margin-left:20px}
  .ob-review-change__body{padding:9px 9px 10px}
  .ob-review-field{padding:8px}
  .ob-review-field__values{gap:4px}
  .ob-review-field__val{font-size:10.3px;padding:5px 7px}
  .ob-review-diff__bar{padding:6px 8px}
  .ob-review-hunk__head{padding:5px 8px}
  .ob-review-line{font-size:10px;line-height:1.65;padding-right:10px}
  .ob-review-line__no{width:24px;padding-right:5px}
  .ob-review-line__sign{width:13px}
  .ob-review-metarow{flex-direction:column;gap:3px}
  .ob-review-metarow__label{width:auto}
  .ob-review-void{padding:26px 14px;min-height:250px;gap:5px}
  .ob-review-void h2{font-size:16px}
  .ob-review-void p{font-size:10.8px}
  .ob-review-void__glyph{width:46px;height:46px;border-radius:14px}
  .ob-review-void__actions .ob-btn{min-height:34px}
  .ob-review-footnote{font-size:9.8px;padding:0 2px 2px}
  .ob-review-confirm{padding:15px 13px;max-height:calc(100dvh - 24px);border-radius:17px}
  .ob-review-confirm .ob-amodal__head{gap:9px;margin-bottom:10px}
  .ob-review-confirm .ob-amodal__glyph{width:36px;height:36px}
  .ob-review-confirm .ob-amodal__title h3{font-size:15px}
  .ob-review-confirm .ob-amodal__desc{font-size:11px;margin-bottom:12px}
  .ob-review-confirm__summary{padding:9px;gap:7px}
  .ob-review-confirm__grid{gap:5px}
  .ob-review-confirm__grid>div{padding:6px 7px}
  .ob-review-confirm__grid dd{font-size:10px}
  .ob-review-confirm .ob-amodal__actions{gap:6px}
  .ob-review-confirm .ob-amodal__actions .ob-btn{flex:1 1 auto;min-height:36px}
  .ob-review-skel--hero{height:130px}
  .ob-review-detail-skel{padding:13px;min-height:380px}
}
@container ob (max-width:480px){
  .ob-review-field.is-changed .ob-review-field__values{grid-template-columns:minmax(0,1fr)}
  .ob-review-field__arrow{transform:rotate(90deg);justify-self:start;padding-top:0}
  .ob-review-card__bottom{align-items:flex-start}
  .ob-review-card__stats{margin-left:0}
  .ob-review-confirm__grid{grid-template-columns:minmax(0,1fr)}
  .ob-review-void__points{gap:5px 9px}
}
@media (prefers-reduced-motion: reduce){
  .ob-review-verdict__ring{animation:none;opacity:0}
  .ob-review-card,.ob-review-change,.ob-review-change__chev,.ob-review-filter,.ob-review-link{transition:none}
  .ob-review-void,.ob-review-change__body{animation:none}
}
`;
