// 同频 Onboard Sync — Overview: hero, orbital art, stats and cards.

export const overview = String.raw`
/* ---------- hero ---------- */
.ob-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(280px,.82fr);align-items:center;gap:12px;min-height:326px;padding:32px 34px 30px;border-radius:26px;border:1px solid rgba(140,214,224,.18);color:var(--ob-hero-ink);background:radial-gradient(680px 340px at 82% 46%,rgba(62,222,196,.18),transparent 62%),radial-gradient(420px 300px at 6% 110%,rgba(85,150,255,.16),transparent 65%),linear-gradient(118deg,#061019 0%,#091827 44%,#0b2230 100%);box-shadow:0 32px 80px -42px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.08)}
.ob-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(360px 220px at 12% 0%,rgba(146,255,222,.12),transparent 65%);pointer-events:none}
.ob-hero::after{content:"";position:absolute;right:-90px;top:-120px;width:360px;height:360px;border-radius:50%;border:1px solid rgba(138,236,232,.1);box-shadow:0 0 0 52px rgba(138,236,232,.025),0 0 0 112px rgba(138,236,232,.018);pointer-events:none;z-index:-1}
.ob-hero__texture{position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,rgba(210,240,255,.12) 1px,transparent 1.3px);background-size:22px 22px;mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);-webkit-mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.55) 40%,transparent 74%);opacity:.55}
.ob-hero__copy{position:relative;z-index:2;min-width:0}
.ob-hero h1{margin:11px 0 12px;font-size:clamp(33px,3.45vw,46px);line-height:1.12;font-weight:760;letter-spacing:-.042em;color:var(--ob-hero-ink);text-wrap:balance;text-shadow:0 10px 40px rgba(0,0,0,.35)}
.ob-hero__grad{background:linear-gradient(98deg,#b6ffd4 0%,#6ff2d2 42%,#6fdfff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;position:relative}
.ob-hero__lead{max-width:490px;font-size:12.5px;line-height:1.86;color:var(--ob-hero-ink-2);letter-spacing:.005em}
.ob-hero__actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:20px}
.ob-hero__meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:20px;font-size:10px;color:var(--ob-hero-ink-3)}
.ob-hero__repo{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 8px;border-radius:8px;border:1px solid rgba(180,225,245,.14);background:rgba(6,18,28,.5);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;transition:border-color .15s ease,background .15s ease,color .15s ease}
.ob-hero__repo:hover{border-color:rgba(150,240,225,.36);color:var(--ob-hero-ink);background:rgba(10,30,40,.7)}
.ob-hero__repo .ob-icon{color:#8ff8df}
.ob-hero__branch{font:10px/1 var(--ob-mono);padding:3px 5px;border-radius:5px;background:rgba(111,242,210,.12);color:#9ff8e5;letter-spacing:.01em}
.ob-hero__rev{font-family:var(--ob-mono);letter-spacing:.01em;color:var(--ob-hero-ink-3)}
.ob-hero__meta-sep{width:3px;height:3px;border-radius:50%;background:rgba(200,230,250,.28)}
.ob-hero__art{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
.ob-hero__art-foot{margin-top:-6px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:10px;line-height:1.5;color:var(--ob-hero-ink-3);text-align:center;max-width:300px}
.ob-hero__art-foot .ob-status-dot.is-mint{background:#7ff7da;box-shadow:0 0 9px rgba(111,242,210,.85)}
.ob-hero__art-foot .ob-status-dot.is-amber{background:#ffd166;box-shadow:0 0 9px rgba(255,209,102,.8)}

/* ---------- orbital art ---------- */
.ob-orbit{position:relative;width:330px;height:286px;max-width:100%;display:grid;place-items:center;flex:none}
.ob-orbit__grid{position:absolute;inset:12px 6px;z-index:0;border-radius:40%;background-image:linear-gradient(rgba(130,220,230,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(130,220,230,.055) 1px,transparent 1px);background-size:28px 28px;mask-image:radial-gradient(ellipse at center,#000 0,transparent 72%);-webkit-mask-image:radial-gradient(ellipse at center,#000 0,transparent 72%);transform:perspective(420px) rotateX(56deg) scale(1.15);pointer-events:none}
.ob-orbit__halo{position:absolute;left:50%;top:50%;width:260px;height:260px;translate:-50% -50%;border-radius:50%;background:radial-gradient(closest-side,rgba(74,230,202,.24),rgba(64,174,255,.1) 54%,transparent 76%);filter:blur(6px);pointer-events:none;animation:ob-glow 5s ease-in-out infinite}
.ob-orbit__ring{position:absolute;left:50%;top:50%;translate:-50% -50%;border-radius:50%;pointer-events:none;will-change:transform}
.ob-orbit__ring--a{width:204px;height:204px;border:1px dashed rgba(119,242,216,.4);animation:ob-orbit 22s linear infinite}
.ob-orbit__ring--b{width:274px;height:274px;border:1px solid rgba(120,214,255,.19);animation:ob-orbit-rev 38s linear infinite}
.ob-orbit__ring--b::before{content:"";position:absolute;inset:14px;border-radius:50%;border:1px dashed rgba(120,214,255,.11)}
.ob-orbit__ring--c{width:138px;height:138px;border:1px dashed rgba(255,209,102,.33);animation:ob-orbit 15s linear infinite}
.ob-orbit__sat{position:absolute;display:block;width:7px;height:7px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 12px currentColor,0 0 0 3px color-mix(in srgb,currentColor 16%,transparent)}
.ob-orbit__ring--a .ob-orbit__sat:nth-child(1){top:-3.5px;left:50%;margin-left:-3.5px;color:#8ff8df;background:#8ff8df}
.ob-orbit__ring--a .ob-orbit__sat:nth-child(2){bottom:-3px;left:16%;color:#7fe3ff;background:#7fe3ff}
.ob-orbit__ring--b .ob-orbit__sat{width:6px;height:6px;top:50%;right:-3px;margin-top:-3px;color:#ffd166;background:#ffd166}
.ob-orbit__ring--c .ob-orbit__sat{width:5px;height:5px;bottom:-2.5px;left:50%;margin-left:-2.5px;color:#c4b2ff;background:#c4b2ff}
.ob-orbit.is-syncing .ob-orbit__halo{animation-duration:1.8s}
.ob-orbit.is-syncing .ob-orbit__ring--a{animation-duration:5s}
.ob-orbit.is-syncing .ob-orbit__ring--b{animation-duration:9s}
.ob-orbit.is-paused .ob-orbit__ring,.ob-orbit.is-paused .ob-orbit__sat{animation-play-state:paused}
.ob-orbit.is-paused .ob-orbit__halo{animation:none;opacity:.42}
.ob-orbit__core{position:relative;z-index:3;width:126px;height:126px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 34% 26%,rgba(142,255,225,.24),rgba(8,24,36,.94) 64%);border:1px solid rgba(156,240,225,.36);box-shadow:0 0 0 9px rgba(111,242,210,.045),0 0 66px rgba(67,220,198,.3),inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 24px rgba(60,200,190,.12);backdrop-filter:blur(10px)}
.ob-orbit__core-kicker{font-size:10px;font-weight:750;letter-spacing:.24em;color:#8ff8df;text-indent:.24em}
.ob-orbit__core strong{font-size:40px;font-weight:760;letter-spacing:-.055em;line-height:1.08;color:#f6fffd;font-variant-numeric:tabular-nums;text-shadow:0 0 26px rgba(111,242,210,.45)}
.ob-orbit__core-label{font-size:10px;color:var(--ob-hero-ink-3);letter-spacing:.08em}
.ob-orbit__core-pulse{position:absolute;inset:-15px;border-radius:50%;border:1px solid rgba(132,245,223,.28);animation:ob-glow 3s ease-in-out infinite;pointer-events:none}
.ob-orbit.is-paused .ob-orbit__core-pulse{animation:none;opacity:.3}
.ob-orbit__float{position:absolute;z-index:4;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:10px;border:1px solid rgba(170,225,240,.18);background:rgba(7,20,32,.82);backdrop-filter:blur(12px);color:var(--ob-hero-ink-2);font-size:10px;font-weight:550;white-space:nowrap;box-shadow:0 14px 28px -14px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.06);animation:ob-float 5.4s ease-in-out infinite}
.ob-orbit__float b{font-size:11px;font-weight:700;color:#f2fffb;font-variant-numeric:tabular-nums;margin-left:1px}
.ob-orbit__float--a{top:30px;right:4px;animation-delay:-1.2s}
.ob-orbit__float--b{left:-2px;bottom:52px;animation-delay:-2.8s}
.ob-orbit__float--c{right:10px;bottom:22px;animation-delay:-3.9s}
.ob-orbit__float .ob-dot--mint{background:#8ff8df}
.ob-orbit__float .ob-dot--cyan{background:#7fe3ff}
.ob-orbit__float .ob-dot--amber{background:#ffd166}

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
.ob-stat__icon{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 16%,transparent);flex:none}
.ob-stat__value{display:flex;align-items:baseline;gap:4px;font-size:31px;font-weight:760;letter-spacing:-.045em;line-height:1.1;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-stat__value small{font-size:10px;font-weight:550;color:var(--ob-ink-3);letter-spacing:0;margin-left:1px}
.ob-stat__side{margin-left:auto;font-size:10px;font-weight:550;letter-spacing:0;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.ob-stat__foot{display:flex;align-items:center;gap:4px 6px;flex-wrap:wrap;margin-top:7px;font-size:10px;line-height:1.5;color:var(--ob-ink-3);white-space:normal;overflow:visible}
.ob-stat__foot>span{min-width:0;overflow-wrap:anywhere}
.ob-stat__foot i{width:2.5px;height:2.5px;border-radius:50%;background:var(--ob-ink-4);flex:none}
.ob-stat__accent{color:var(--ob-violet)}

/* ---------- overview grid ---------- */
.ob-ov-grid{display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,.84fr);gap:14px;align-items:stretch}
.ob-ov-grid--lower{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)}
.ob-ov-grid>.ob-card{animation:ob-rise .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 45ms + 60ms)}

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

/* ---------- overview sync pulse (scoped overrides of the shared sidebar card) ---------- */
.ob-card.ob-pulse{display:flex;flex-direction:column;padding:20px 22px 18px;background:radial-gradient(360px 220px at 100% 0%,color-mix(in srgb,var(--ob-mint) 10%,transparent),transparent 70%),linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 90%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent))}
.ob-card.ob-pulse::after{display:none}
.ob-overview .ob-card.ob-pulse .ob-pulse__body{display:flex;align-items:center;gap:24px;flex:1;margin:2px 0 14px;min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px 18px;flex:1;min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts>div{min-width:0}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts dt{font-size:10px;font-weight:650;letter-spacing:.08em;color:var(--ob-ink-3);text-transform:uppercase;margin-bottom:3px}
.ob-overview .ob-card.ob-pulse .ob-pulse__facts dd{font-size:11.5px;font-weight:600;color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-overview .ob-card.ob-pulse .ob-pulse__foot{display:flex;gap:8px;margin-top:auto;padding-top:14px;border-top:1px dashed var(--ob-border);font-size:inherit}
.ob-overview .ob-card.ob-pulse .ob-pulse__foot .ob-btn{flex:1}
.ob-ring__time{font-size:25px;font-weight:760;letter-spacing:-.035em;line-height:1.1;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-ring__caption{font-size:10px;color:var(--ob-ink-3);letter-spacing:.03em}
.ob-overview .ob-card.ob-pulse .ob-ring{--ring-gap:0}

/* ---------- quick standards ---------- */
.ob-quick{padding:20px 18px 14px 20px}
.ob-quick .ob-card__head{padding-right:4px}
.ob-quick__list{display:flex;flex-direction:column;gap:1px;margin:0 -6px}
.ob-quick-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:11px;padding:9px 8px;border-radius:12px;cursor:pointer;transition:background .15s ease,transform .15s ease;position:relative}
.ob-quick-row:hover{background:var(--ob-hover);transform:translateX(2px)}
.ob-quick-row.is-disabled{opacity:.55}
.ob-quick-row__index{font:10px/1 var(--ob-mono);color:var(--ob-ink-4);letter-spacing:.03em;text-align:center;padding-top:1px}
.ob-quick-row__body{display:flex;flex-direction:column;min-width:0;gap:2px}
.ob-quick-row__meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:1px}
.ob-quick-row__cat{font-size:10px;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-quick-row__title{font-size:12.5px;font-weight:650;color:var(--ob-ink);letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-quick-row__rule{font-size:10.5px;color:var(--ob-ink-2);line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-quick-row__side{display:flex;align-items:center;gap:7px;flex:none;padding-left:4px}
.ob-quick__foot{display:flex;align-items:flex-start;gap:6px;margin-top:10px;padding:11px 6px 0;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-quick__foot .ob-icon{margin-top:2px;flex:none;color:var(--ob-ink-4)}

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
  .ob-ov-grid,.ob-ov-grid--lower{grid-template-columns:1fr}
  .ob-hero{grid-template-columns:1fr;padding:26px 24px 24px;min-height:0}
  .ob-hero__art{order:-1;margin-bottom:-10px}
}
/* Four columns only when a card really has room for its label and footer. At
   1080px the sidebar switches to 214px, so the 4-col floor is 1060px root. */
@container ob (max-width:1060px){
  .ob-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:480px){
  .ob-stat{padding:12px 12px 11px}
  .ob-stat__label em{display:none}
  .ob-stat__icon{width:27px;height:27px;border-radius:8px}
}
@container ob (max-width:640px){
  .ob-budget__meters{grid-template-columns:1fr;gap:15px}
}
`;
