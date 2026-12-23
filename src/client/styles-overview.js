// 同频 Onboard Sync — Overview: hero, stats and the budget / activity cards.

export const overview = String.raw`
/* ---------- hero ---------- */
.ob-hero{position:relative;isolation:isolate;overflow:hidden;padding:28px 32px 26px;border-radius:24px;border:1px solid rgba(140,214,224,.18);color:var(--ob-hero-ink);background:radial-gradient(620px 320px at 88% 20%,rgba(62,222,196,.16),transparent 64%),radial-gradient(420px 280px at 4% 112%,rgba(85,150,255,.14),transparent 65%),linear-gradient(118deg,#061019 0%,#091827 46%,#0b2230 100%);box-shadow:0 28px 70px -44px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.08)}
.ob-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(360px 220px at 12% 0%,rgba(146,255,222,.12),transparent 65%);pointer-events:none}
.ob-hero::after{content:"";position:absolute;right:-84px;top:-136px;width:340px;height:340px;border-radius:50%;border:1px solid rgba(138,236,232,.1);box-shadow:0 0 0 48px rgba(138,236,232,.025),0 0 0 104px rgba(138,236,232,.018);pointer-events:none;z-index:-1}
.ob-hero__texture{position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,rgba(210,240,255,.12) 1px,transparent 1.3px);background-size:22px 22px;mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);-webkit-mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);opacity:.55}
.ob-hero__copy{position:relative;z-index:2;min-width:0;max-width:720px}
.ob-hero h1{margin:10px 0 10px;font-size:clamp(30px,3.2vw,42px);line-height:1.14;font-weight:760;letter-spacing:-.042em;color:var(--ob-hero-ink);text-wrap:balance;text-shadow:0 10px 40px rgba(0,0,0,.35)}
.ob-hero__grad{background:linear-gradient(98deg,#b6ffd4 0%,#6ff2d2 42%,#6fdfff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;position:relative}
.ob-hero__lead{max-width:600px;font-size:12.5px;line-height:1.86;color:var(--ob-hero-ink-2);letter-spacing:.005em}
.ob-hero__actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:18px}
.ob-hero__meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px;font-size:10px;color:var(--ob-hero-ink-3)}
.ob-hero__repo{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 8px;border-radius:8px;border:1px solid rgba(180,225,245,.14);background:rgba(6,18,28,.5);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;transition:border-color .15s ease,background .15s ease,color .15s ease}
.ob-hero__repo:hover{border-color:rgba(150,240,225,.36);color:var(--ob-hero-ink);background:rgba(10,30,40,.7)}
.ob-hero__repo .ob-icon{color:#8ff8df}
.ob-hero__branch{font:10px/1 var(--ob-mono);padding:3px 5px;border-radius:5px;background:rgba(111,242,210,.12);color:#9ff8e5;letter-spacing:.01em}
.ob-hero__rev{font-family:var(--ob-mono);letter-spacing:.01em;color:var(--ob-hero-ink-3)}
.ob-hero__meta-sep{width:3px;height:3px;border-radius:50%;background:rgba(200,230,250,.28)}
.ob-hero__status{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px dashed rgba(180,225,245,.14);font-size:10.5px;line-height:1.6;color:var(--ob-hero-ink-3)}
.ob-hero__status .ob-status-dot.is-mint{background:#7ff7da;box-shadow:0 0 9px rgba(111,242,210,.85)}
.ob-hero__status .ob-status-dot.is-cyan{background:#7fe3ff;box-shadow:0 0 9px rgba(127,227,255,.85)}
.ob-hero__status .ob-status-dot.is-amber{background:#ffd166;box-shadow:0 0 9px rgba(255,209,102,.8)}
.ob-hero__status .ob-status-dot.is-rose,.ob-hero__status .ob-status-dot.is-red{background:#ff8f9c;box-shadow:0 0 9px rgba(255,143,156,.75)}
.ob-hero__status .ob-status-dot.is-violet{background:#c4b2ff;box-shadow:0 0 9px rgba(196,178,255,.7)}
.ob-hero__synclink{display:inline-flex;align-items:center;gap:5px;height:24px;margin-left:2px;padding:0 8px;border-radius:7px;border:1px solid rgba(180,225,245,.16);background:rgba(6,18,28,.45);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;cursor:pointer;transition:border-color .15s ease,background .15s ease,color .15s ease}
.ob-hero__synclink:hover:not(:disabled){border-color:rgba(150,240,225,.38);background:rgba(10,30,40,.72);color:var(--ob-hero-ink)}
.ob-hero__synclink:disabled{opacity:.55;cursor:default}

/* ---------- stats strip ---------- */
.ob-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.ob-stat{--tone:var(--ob-ink-2);--tone-soft:var(--ob-panel-2);position:relative;overflow:hidden;min-width:0;padding:14px 15px 12px;border-radius:17px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 66%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);backdrop-filter:blur(14px);transition:transform .18s ease,border-color .18s ease}
.ob-stat:hover{transform:translateY(-2px);border-color:var(--ob-border-2)}
.ob-stat[data-tone="mint"]{--tone:var(--ob-mint);--tone-soft:var(--ob-mint-soft)}
.ob-stat[data-tone="cyan"]{--tone:var(--ob-cyan);--tone-soft:var(--ob-cyan-soft)}
.ob-stat[data-tone="amber"]{--tone:var(--ob-amber);--tone-soft:var(--ob-amber-soft)}
.ob-stat::after{content:"";position:absolute;right:-30px;top:-42px;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--tone) 16%,transparent),transparent);pointer-events:none}
.ob-stat__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.ob-stat__label{display:inline-flex;align-items:baseline;gap:6px;min-width:0;font-size:10.5px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-stat__label em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.14em;color:var(--ob-ink-4)}
.ob-root[data-lang="en"] .ob-stat__label em{display:none}
.ob-stat__icon{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 16%,transparent);flex:none}
.ob-stat__value{display:flex;align-items:baseline;gap:4px;font-size:31px;font-weight:760;letter-spacing:-.045em;line-height:1.1;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-stat__value small{font-size:10px;font-weight:550;color:var(--ob-ink-3);letter-spacing:0;margin-left:1px}
.ob-stat__side{margin-left:auto;font-size:10px;font-weight:550;letter-spacing:0;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.ob-root[data-lang="en"] .ob-stat__side{white-space:normal;overflow:visible;text-overflow:clip;max-width:96px;line-height:1.35;text-align:right}
.ob-stat__foot{display:flex;align-items:center;gap:4px 6px;flex-wrap:wrap;margin-top:7px;font-size:10px;line-height:1.5;color:var(--ob-ink-3);white-space:normal;overflow:visible}
.ob-stat__foot>span{min-width:0;overflow-wrap:anywhere}
.ob-stat__foot i{width:2.5px;height:2.5px;border-radius:50%;background:var(--ob-ink-4);flex:none}
.ob-stat__accent{color:var(--ob-violet)}

/* ---------- overview grid ---------- */
.ob-ov-grid{display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,.84fr);gap:14px;align-items:stretch}
.ob-ov-grid>.ob-card{animation:ob-rise .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 45ms + 60ms)}
.ob-overview{min-width:0}

/* ---------- context budget ---------- */
.ob-budget{padding:20px 22px 18px}
.ob-budget__meters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.ob-budget__dist{margin-top:16px;padding-top:14px;border-top:1px dashed var(--ob-border)}
.ob-budget__dist-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px;font-size:10px;color:var(--ob-ink-3);font-weight:600;letter-spacing:.02em}
.ob-distbar{display:flex;gap:3px;height:10px;border-radius:99px;overflow:hidden;background:var(--ob-track);box-shadow:inset 0 1px 2px rgba(0,0,0,.16)}
.ob-distbar__seg{display:block;height:100%;min-width:6px;border-radius:99px;transition:flex .4s ease}
.ob-distbar__seg--mint{background:linear-gradient(90deg,#7bf5d8,#45d6c0);box-shadow:0 0 12px rgba(92,235,210,.36)}
.ob-distbar__seg--cyan{background:linear-gradient(90deg,#5fd8ff,#7ea7ff)}
.ob-distbar__seg--amber{background:linear-gradient(90deg,#ffd166,#ffb26b)}
.ob-distbar__empty{flex:1;display:grid;place-items:center;font-size:10px;color:var(--ob-ink-4)}
.ob-budget__hint{display:flex;align-items:flex-start;gap:6px;margin-top:11px;font-size:10px;line-height:1.6;color:var(--ob-ink-3)}
.ob-budget__hint .ob-icon{margin-top:2px;color:var(--ob-ink-4);flex:none}

/* ---------- recent activity ---------- */
.ob-recent{padding:20px 20px 14px}
.ob-recent__list{display:flex;flex-direction:column;gap:1px;margin:0 -4px}
.ob-recent__item{display:flex;align-items:flex-start;gap:9px;padding:8px 5px;border-radius:11px;transition:background .15s ease}
.ob-recent__item:hover{background:var(--ob-hover)}
.ob-recent__item+.ob-recent__item{border-top:1px dashed var(--ob-border)}
.ob-recent__icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2);margin-top:1px}
.ob-recent__icon.is-mint{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);color:var(--ob-mint)}
.ob-recent__icon.is-cyan{background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent);color:var(--ob-cyan)}
.ob-recent__icon.is-amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);color:var(--ob-amber)}
.ob-recent__icon.is-rose,.ob-recent__icon.is-red{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);color:var(--ob-rose)}
.ob-recent__icon.is-violet{background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent);color:var(--ob-violet)}
.ob-recent__body{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.ob-recent__body strong{font-size:11.5px;font-weight:600;line-height:1.55;color:var(--ob-ink);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-recent__body p{font-size:10px;color:var(--ob-ink-3);line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-recent__item time{flex:none;font-size:10px;color:var(--ob-ink-4);white-space:nowrap;padding-top:3px;font-variant-numeric:tabular-nums}
.ob-recent__foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px;padding:11px 4px 0;border-top:1px dashed var(--ob-border);font-size:10px;color:var(--ob-ink-3)}
.ob-live-dot.is-error{background:var(--ob-rose);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-recent__sep{width:1px;height:10px;background:var(--ob-border-2);margin:0 2px}
.ob-recent__foot .ob-textbtn{display:inline-flex;align-items:center;gap:3px;font-size:10px;padding:1px 3px;margin-left:auto}
@container ob (max-width:1080px){
  .ob-ov-grid{grid-template-columns:1fr}
  .ob-hero{padding:24px 24px 22px}
}
/* Four columns only when a card really has room for its label and footer. At
   1080px the sidebar switches to 214px, so the 4-col floor is 1060px root. */
@container ob (max-width:1060px){
  .ob-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:480px){
  .ob-hero{padding:20px 18px 18px;border-radius:20px}
  .ob-hero h1{font-size:clamp(26px,7vw,34px)}
  .ob-stat{padding:12px 12px 11px}
  .ob-stat__label em{display:none}
  .ob-stat__icon{width:27px;height:27px;border-radius:8px}
}
@container ob (max-width:640px){
  .ob-budget__meters{grid-template-columns:1fr;gap:15px}
}
`;
