// Context Recipes (v10) — 场景配方。样式只作用于 .ob-rec-* / .ob-rec-dialog。
const css = `
/* ---------- shell / head ---------- */
.ob-rec{--rec-mint:#70f2d2;--rec-cyan:#7fd8ff;--rec-violet:#a48bff;--rec-amber:#ffc56e;--rec-rose:#ff8fa8;--rec-sky:#73b6ff;gap:16px}
.ob-rec-headchips{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.ob-rec-chip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 74%,transparent);color:var(--ob-ink-2);font-size:11.5px;white-space:nowrap}
.ob-rec-chip .ob-icon{color:var(--ob-mint)}
.ob-rec-alert{display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,var(--ob-border));background:var(--ob-rose-soft);color:var(--ob-ink);font-size:12px;line-height:1.6}
.ob-rec-alert>span{flex:1;min-width:0;overflow-wrap:anywhere}
.ob-rec-warn{display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-amber) 38%,var(--ob-border));background:color-mix(in srgb,var(--ob-amber) 9%,var(--ob-panel));color:var(--ob-ink);font-size:12px;line-height:1.6}
.ob-rec-warn>span{flex:1;min-width:0;overflow-wrap:anywhere}
.ob-rec-warn>.ob-icon{flex:none;color:var(--ob-amber)}
.ob-rec-loading{display:flex;flex-direction:column;gap:16px}
.ob-rec-sk{display:block;border-radius:22px;background:linear-gradient(100deg,var(--ob-panel-2),var(--ob-panel-3),var(--ob-panel-2));background-size:220% 100%;animation:ob-rec-shimmer 1.45s linear infinite;border:1px solid var(--ob-border)}
.ob-rec-sk--hero{height:250px}
.ob-rec-sk--panel{height:148px}
.ob-rec-sk-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ob-rec-sk--card{height:128px}
@keyframes ob-rec-shimmer{to{background-position:-220% 0}}

/* ---------- hero ---------- */
.ob-rec-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.24fr) minmax(290px,.76fr);gap:28px;align-items:center;padding:34px 36px 32px;border-radius:28px;border:1px solid rgba(128,234,220,.2);background:linear-gradient(118deg,#03131b 0%,#06212e 45%,#111a3b 100%);color:#e9f8f8;box-shadow:0 30px 80px -46px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.09)}
.ob-rec-hero::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(160,240,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(160,240,255,.05) 1px,transparent 1px);background-size:38px 38px;-webkit-mask-image:radial-gradient(90% 120% at 78% 20%,#000 10%,transparent 72%);mask-image:radial-gradient(90% 120% at 78% 20%,#000 10%,transparent 72%)}
.ob-rec-hero__bg{position:absolute;inset:0;z-index:-2;pointer-events:none;overflow:hidden}
.ob-rec-hero__bg i{position:absolute;border-radius:50%;filter:blur(4px);opacity:.9}
.ob-rec-hero__bg i:nth-child(1){width:430px;height:430px;right:-120px;top:-190px;background:radial-gradient(circle at 36% 40%,rgba(111,242,210,.5),rgba(105,142,255,.2) 46%,transparent 70%)}
.ob-rec-hero__bg i:nth-child(2){width:360px;height:360px;right:110px;bottom:-250px;background:radial-gradient(circle at 50% 40%,rgba(156,124,255,.42),transparent 68%)}
.ob-rec-hero__bg i:nth-child(3){width:220px;height:220px;left:-120px;top:-130px;background:radial-gradient(circle,rgba(112,205,255,.18),transparent 68%)}
.ob-rec-hero__copy{min-width:0;position:relative;z-index:1}
.ob-rec-kicker{display:inline-flex;align-items:center;gap:8px;font-family:var(--ob-mono);font-size:10.5px;letter-spacing:.15em;color:#8ee9da;text-transform:uppercase}
.ob-rec-kicker i{width:6px;height:6px;border-radius:50%;background:#8ee9da;box-shadow:0 0 0 4px rgba(142,233,218,.14),0 0 14px rgba(142,233,218,.8);animation:ob-rec-ping 2.6s ease-in-out infinite}
@keyframes ob-rec-ping{0%,100%{box-shadow:0 0 0 3px rgba(142,233,218,.1),0 0 10px rgba(142,233,218,.6)}50%{box-shadow:0 0 0 7px rgba(142,233,218,.04),0 0 20px rgba(142,233,218,.9)}}
.ob-rec-hero h2{font-size:clamp(25px,2.9cqw,39px);line-height:1.16;letter-spacing:-.035em;font-weight:760;margin:12px 0 11px;color:#f2fdfc;max-width:660px;text-wrap:balance}
.ob-rec-hero h2 em{font-style:normal;background:linear-gradient(96deg,#7df3d7 8%,#8ed5ff 52%,#c0a8ff 96%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ob-rec-hero p{font-size:12.8px;line-height:1.78;color:#b7d5da;margin:0;max-width:650px;overflow-wrap:anywhere}
.ob-rec-hero__meta{display:flex;flex-wrap:wrap;gap:7px 13px;margin-top:15px;font-size:11.5px;color:#a8cbd0}
.ob-rec-hero__meta span{display:inline-flex;align-items:center;gap:5px;min-width:0}
.ob-rec-hero__meta .ob-icon{color:#8ee9da;flex:none}
.ob-rec-hero__actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:19px}
.ob-rec-act{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:37px;padding:0 15px;border-radius:11px;font:inherit;font-size:12px;font-weight:650;letter-spacing:-.005em;cursor:pointer;border:1px solid transparent;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease;white-space:nowrap}
.ob-rec-act:disabled{opacity:.55;cursor:not-allowed}
.ob-rec-act:focus-visible{outline:2px solid #9df6e5;outline-offset:2px}
.ob-rec-act--primary{background:linear-gradient(135deg,#9af7e3,#61e5c8);color:#03221f;box-shadow:0 12px 26px -14px rgba(90,240,210,.8),inset 0 1px 0 rgba(255,255,255,.4)}
.ob-rec-act--primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 16px 30px -14px rgba(90,240,210,.9)}
.ob-rec-act--ghost{background:rgba(255,255,255,.055);border-color:rgba(170,235,245,.24);color:#dff5f6;backdrop-filter:blur(6px)}
.ob-rec-act--ghost:hover:not(:disabled){background:rgba(255,255,255,.1);border-color:rgba(170,235,245,.42)}
.ob-rec-hero__viz{display:flex;flex-direction:column;align-items:center;gap:12px;min-width:0;position:relative;z-index:1}
.ob-rec-dial{position:relative;width:222px;height:222px;flex:none;display:grid;place-items:center}
.ob-rec-dial::before{content:"";position:absolute;inset:20px;border-radius:50%;background:radial-gradient(circle at 42% 36%,rgba(100,245,220,.14),rgba(8,24,38,.45) 62%,transparent 72%);box-shadow:inset 0 0 30px rgba(3,15,24,.6),0 0 50px -16px rgba(96,235,220,.32)}
.ob-rec-dial svg{position:relative;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 9px rgba(110,240,220,.28))}
.ob-rec-dial circle{stroke-linecap:round}
.ob-rec-dial__center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;pointer-events:none;padding:0 36px}
.ob-rec-dial__center strong{font-family:var(--ob-mono);font-size:43px;line-height:1;letter-spacing:-.06em;color:#f3fffd;font-weight:650;text-shadow:0 2px 20px rgba(120,245,230,.28)}
.ob-rec-dial__center strong small{font-size:12px;font-weight:500;letter-spacing:0;color:#9ed6d6;margin-left:3px}
.ob-rec-dial__center span{font-size:11.5px;color:#b6d8dd;margin-top:4px}
.ob-rec-dial__center em{font-style:normal;font-family:var(--ob-mono);font-size:10px;letter-spacing:.02em;color:#7fe2d3;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:3px}
.ob-rec-legend{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;width:min(100%,290px)}
.ob-rec-legend li{display:flex;align-items:center;gap:6px;font-size:11px;color:#b3d2d8;min-width:0}
.ob-rec-legend li>i{width:7px;height:7px;border-radius:50%;flex:none;box-shadow:0 0 8px currentColor}
.ob-rec-legend li>span{flex:1;white-space:nowrap}
.ob-rec-legend li>b{font-family:var(--ob-mono);font-weight:550;color:#ecfbfb;font-size:10.5px;white-space:nowrap}
.ob-rec-legend .is-mint{background:var(--rec-mint);color:var(--rec-mint)}
.ob-rec-legend .is-cyan{background:var(--rec-cyan);color:var(--rec-cyan)}
.ob-rec-legend .is-violet{background:var(--rec-violet);color:var(--rec-violet)}
.ob-rec-legend .is-amber{background:var(--rec-amber);color:var(--rec-amber)}

/* ---------- stats ---------- */
.ob-rec-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.ob-rec-stat{position:relative;min-width:0;padding:14px 15px 13px;border-radius:16px;border:1px solid var(--ob-border);background:var(--ob-panel);backdrop-filter:blur(14px);display:flex;flex-direction:column;gap:5px;overflow:hidden}
.ob-rec-stat--now{border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel)),var(--ob-panel) 72%)}
.ob-rec-stat__label{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;letter-spacing:.04em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-rec-stat__label .ob-icon{color:var(--ob-mint)}
.ob-rec-stat strong{font-size:19px;line-height:1.22;letter-spacing:-.02em;font-weight:700;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-rec-stat--now strong{font-size:16px;line-height:1.35}
.ob-rec-stat strong small{font-size:11.5px;font-weight:500;color:var(--ob-ink-3);letter-spacing:0}
.ob-rec-stat>small{font-size:11px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- now card ---------- */
.ob-rec-now{padding:20px 22px 18px;display:flex;flex-direction:column;gap:12px;position:relative;overflow:hidden}
.ob-rec-now::before{content:"";position:absolute;left:0;top:22px;bottom:22px;width:2px;border-radius:2px;background:linear-gradient(var(--ob-mint),transparent);opacity:.7}
.ob-rec-now__head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}
.ob-rec-now__head>div:first-child{flex:1;min-width:220px}
.ob-rec-now__head h3{font-size:20px;line-height:1.3;letter-spacing:-.025em;font-weight:720;margin:5px 0 5px;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-rec-now__head p{font-size:12px;line-height:1.7;color:var(--ob-ink-2);margin:0;max-width:680px;overflow-wrap:anywhere}
.ob-rec-now__actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-rec-now__facts{display:flex;flex-wrap:wrap;gap:7px}
.ob-rec-now__facts span{display:inline-flex;align-items:center;gap:5px;height:27px;padding:0 9px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:11px;color:var(--ob-ink-2);white-space:nowrap}
.ob-rec-now__facts b{color:var(--ob-ink);font-weight:650}
.ob-rec-now__facts .ob-icon{color:var(--ob-mint);flex:none}
.ob-rec-now__standards{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.ob-rec-pick{display:inline-flex;align-items:center;gap:6px;min-height:27px;padding:4px 9px 4px 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink-2);font-size:11px;line-height:1.35;max-width:100%;overflow-wrap:anywhere}
.ob-rec-pick>i{width:6px;height:6px;border-radius:50%;flex:none;background:var(--ob-mint)}
.ob-rec-pick.is-always>i{background:var(--ob-mint)}
.ob-rec-pick.is-matching>i{background:var(--ob-cyan)}
.ob-rec-pick.is-manual>i{background:var(--ob-violet)}
.ob-rec-pick.is-missing{border-style:dashed;border-color:color-mix(in srgb,var(--ob-rose) 45%,var(--ob-border));color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-rec-pick.is-missing>i{background:var(--ob-rose)}
.ob-rec-pick em{font-style:normal;font-size:9.5px;font-weight:650;letter-spacing:.02em;padding:1px 5px;border-radius:4px;background:color-mix(in srgb,var(--ob-mint) 14%,transparent);color:var(--ob-mint);white-space:nowrap}
.ob-rec-now__standards .ob-rec-more,.ob-rec-more{font-size:11.5px;color:var(--ob-ink-3);padding:0 4px;white-space:nowrap}
.ob-rec-now__note{display:flex;align-items:flex-start;gap:6px;margin:0;font-size:11px;line-height:1.65;color:var(--ob-ink-3)}
.ob-rec-now__note .ob-icon{flex:none;margin-top:2px;color:var(--ob-cyan)}

/* ---------- sections ---------- */
.ob-rec-section{display:flex;flex-direction:column;gap:12px;margin-top:2px}
.ob-rec-sectionhead{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:0 2px}
.ob-rec-sectionhead>div{min-width:0;flex:1 1 300px}
.ob-rec-sectionhead h3{font-size:19px;line-height:1.32;letter-spacing:-.022em;font-weight:720;margin:5px 0 4px;color:var(--ob-ink)}
.ob-rec-sectionhead p{font-size:11.5px;line-height:1.68;color:var(--ob-ink-2);margin:0;max-width:700px;overflow-wrap:anywhere}
.ob-rec-countchip{display:inline-flex;align-items:center;height:27px;padding:0 10px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-family:var(--ob-mono);font-size:10px;letter-spacing:.03em;color:var(--ob-ink-2);white-space:nowrap}

/* ---------- presets ---------- */
.ob-rec-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ob-rec-preset{--tone:var(--rec-violet);--tone-soft:rgba(164,139,255,.12);position:relative;overflow:hidden;display:flex;flex-direction:column;gap:9px;min-width:0;padding:16px 16px 14px;border-radius:20px;border:1px solid color-mix(in srgb,var(--tone) 26%,var(--ob-border));background:linear-gradient(158deg,color-mix(in srgb,var(--tone) 9%,var(--ob-panel-solid)) 0%,var(--ob-panel) 58%,var(--ob-panel-2) 100%);box-shadow:0 16px 34px -30px color-mix(in srgb,var(--tone) 70%,#000);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.ob-rec-preset:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--tone) 48%,var(--ob-border));box-shadow:0 22px 40px -28px color-mix(in srgb,var(--tone) 66%,#000)}
.ob-rec-preset.is-violet,.ob-rec-card.is-violet{--tone:var(--rec-violet);--tone-soft:rgba(164,139,255,.13)}
.ob-rec-preset.is-teal,.ob-rec-card.is-teal{--tone:var(--rec-mint);--tone-soft:rgba(111,242,210,.12)}
.ob-rec-preset.is-amber,.ob-rec-card.is-amber{--tone:var(--rec-amber);--tone-soft:rgba(255,197,110,.13)}
.ob-rec-preset.is-rose,.ob-rec-card.is-rose{--tone:var(--rec-rose);--tone-soft:rgba(255,143,168,.13)}
.ob-rec-preset.is-sky,.ob-rec-card.is-sky{--tone:var(--rec-sky);--tone-soft:rgba(115,182,255,.13)}
.ob-rec-preset::before{content:"";position:absolute;right:-38px;top:-58px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tone) 22%,transparent),transparent 68%);pointer-events:none}
.ob-rec-preset__top{display:flex;align-items:flex-start;gap:9px;position:relative}
.ob-rec-preset__glyph{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 28%,transparent)}
.ob-rec-preset__top>div{min-width:0;flex:1}
.ob-rec-preset__top h4{font-size:14px;font-weight:680;letter-spacing:-.012em;line-height:1.35;margin:0 0 2px;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-rec-preset__top div>span{font-family:var(--ob-mono);font-size:9.5px;letter-spacing:.03em;color:var(--ob-ink-3)}
.ob-rec-preset__watermark{position:absolute;right:0;top:2px;color:var(--tone);opacity:.16;pointer-events:none}
.ob-rec-preset>p{font-size:11.5px;line-height:1.68;color:var(--ob-ink-2);margin:0;overflow-wrap:anywhere;min-height:38px}
.ob-rec-preset__meta{display:flex;flex-wrap:wrap;gap:4px 9px;font-size:10px;color:var(--ob-ink-3);font-family:var(--ob-mono);letter-spacing:.01em}
.ob-rec-preset__meta span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.ob-rec-preset__meta .ob-icon{color:var(--tone);opacity:.85}
.ob-rec-preset__actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:3px}
.ob-rec-preset__actions .ob-btn{min-height:31px;padding-inline:10px;font-size:11px}

/* ---------- recipe cards ---------- */
.ob-rec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ob-rec-card{--tone:var(--rec-violet);--tone-soft:rgba(164,139,255,.13);position:relative;display:flex;flex-direction:column;gap:8px;min-width:0;padding:16px 17px 13px;border-radius:20px;border:1px solid color-mix(in srgb,var(--tone) 22%,var(--ob-border));background:linear-gradient(152deg,color-mix(in srgb,var(--tone) 7%,var(--ob-panel-solid)),var(--ob-panel) 62%,var(--ob-panel-2));overflow:hidden;transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease}
.ob-rec-card:hover{border-color:color-mix(in srgb,var(--tone) 42%,var(--ob-border));transform:translateY(-1px)}
.ob-rec-card.is-active{border-color:color-mix(in srgb,var(--tone) 58%,var(--ob-border));box-shadow:0 0 0 1px color-mix(in srgb,var(--tone) 26%,transparent),0 22px 46px -32px color-mix(in srgb,var(--tone) 70%,#000)}
.ob-rec-card.is-active::before{content:"";position:absolute;inset:0 auto 0 0;width:2px;background:linear-gradient(var(--tone),transparent 78%)}
.ob-rec-card.is-active::after{content:"";position:absolute;right:-50px;top:-70px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tone) 18%,transparent),transparent 68%);pointer-events:none}
.ob-rec-card__top{display:flex;align-items:flex-start;gap:9px;position:relative;z-index:1}
.ob-rec-card__glyph{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 26%,transparent)}
.ob-rec-card__title{min-width:0;flex:1}
.ob-rec-card__title h4{font-size:14.5px;line-height:1.32;font-weight:680;letter-spacing:-.012em;margin:0 0 2px;color:var(--ob-ink);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-rec-card__title>span{font-family:var(--ob-mono);font-size:9.5px;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-rec-activepill,.ob-rec-idlepill{display:inline-flex;align-items:center;gap:5px;flex:none;height:23px;padding:0 8px;border-radius:999px;font-size:10px;font-weight:650;white-space:nowrap;letter-spacing:.01em}
.ob-rec-activepill{background:var(--tone-soft);color:var(--tone);border:1px solid color-mix(in srgb,var(--tone) 36%,transparent)}
.ob-rec-activepill i{width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 7px currentColor;animation:ob-rec-blink 2.2s ease-in-out infinite}
@keyframes ob-rec-blink{0%,100%{opacity:1}50%{opacity:.35}}
.ob-rec-idlepill{background:var(--ob-panel-3);color:var(--ob-ink-3);border:1px solid var(--ob-border)}
.ob-rec-card__desc{font-size:11.5px;line-height:1.64;color:var(--ob-ink-2);margin:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:19px}
.ob-rec-card__meta{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:10px;color:var(--ob-ink-3);font-family:var(--ob-mono);letter-spacing:.01em}
.ob-rec-card__meta span{display:inline-flex;align-items:center;gap:4px}
.ob-rec-card__meta .ob-icon{color:var(--tone);opacity:.8}
.ob-rec-card__picks{display:flex;flex-wrap:wrap;gap:5px}
.ob-rec-card__picks span,.ob-rec-card__picks em{display:inline-flex;align-items:center;min-height:22px;padding:2px 8px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);font-size:10px;line-height:1.35;color:var(--ob-ink-2);font-style:normal;max-width:100%;overflow-wrap:anywhere}
.ob-rec-card__picks em{font-family:var(--ob-mono);color:var(--ob-ink-3)}
.ob-rec-card__warn{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10.5px;line-height:1.55;color:var(--ob-amber)}
.ob-rec-card__warn .ob-icon{flex:none;margin-top:1px}
.ob-rec-card__actions{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin-top:auto;padding-top:9px;border-top:1px dashed var(--ob-border);position:relative;z-index:1}
.ob-rec-card__actions .ob-btn{min-height:30px;padding-inline:9px;font-size:11px}
.ob-rec-del{margin-left:auto;width:30px;height:30px;color:var(--ob-ink-3)}
.ob-rec-del:hover{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-rec-empty{padding:8px 0}

/* ---------- explain ---------- */
.ob-rec-explain{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:2px;padding:14px 16px;border-radius:18px;border:1px solid var(--ob-border);background:var(--ob-panel);backdrop-filter:blur(12px)}
.ob-rec-explain__item{display:flex;align-items:flex-start;gap:9px;min-width:0}
.ob-rec-explain__item>span{display:inline-grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-mint) 22%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 9%,transparent);color:var(--ob-mint)}
.ob-rec-explain__item strong{display:block;font-size:11.5px;font-weight:650;color:var(--ob-ink);line-height:1.45;margin-bottom:1px}
.ob-rec-explain__item p{font-size:10.5px;line-height:1.62;color:var(--ob-ink-3);margin:0;overflow-wrap:anywhere}

/* ---------- editor modal ---------- */
.ob-rec-modal{z-index:170;padding:20px}
.ob-rec-dialog{width:min(1160px,100%);max-height:calc(100dvh - 40px);height:auto;display:flex;flex-direction:column;padding:0;overflow:hidden;border-radius:24px;border:1px solid color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:linear-gradient(160deg,color-mix(in srgb,var(--ob-mint) 4%,var(--ob-panel-solid)),var(--ob-panel-solid) 42%,color-mix(in srgb,var(--ob-violet) 4%,var(--ob-panel-solid)));box-shadow:0 40px 110px -30px rgba(0,0,0,.85),0 0 0 1px rgba(0,0,0,.16),inset 0 1px 0 var(--ob-sheen)}
.ob-rec-editor__head{display:flex;align-items:flex-start;gap:12px;padding:18px 22px 14px;border-bottom:1px solid var(--ob-border);flex:none}
.ob-rec-editor__heading{display:flex;align-items:flex-start;gap:11px;min-width:0;flex:1}
.ob-rec-editor__glyph{display:inline-grid;place-items:center;width:42px;height:42px;flex:none;border-radius:13px;background:linear-gradient(145deg,rgba(111,242,210,.2),rgba(164,139,255,.16));color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent)}
.ob-rec-editor__heading>div{min-width:0}
.ob-rec-editor__heading h3{font-size:19px;line-height:1.32;font-weight:720;letter-spacing:-.02em;margin:3px 0 3px;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-rec-editor__heading p{font-size:11.5px;line-height:1.62;color:var(--ob-ink-2);margin:0;overflow-wrap:anywhere}
.ob-rec-editor__head>.ob-iconbtn{flex:none;margin-left:auto}
.ob-rec-editor__live{display:flex;align-items:center;gap:6px;flex:none;padding:7px 22px;font-size:11px;line-height:1.5;color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint) 7%,transparent);border-bottom:1px solid color-mix(in srgb,var(--ob-mint) 18%,var(--ob-border))}
.ob-rec-editor__body{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);flex:1;min-height:0;overflow:hidden}
.ob-rec-editor__form{min-width:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 22px 20px;display:flex;flex-direction:column;gap:18px;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong,var(--ob-border)) transparent}
.ob-rec-editor__section{display:flex;flex-direction:column;gap:7px;min-width:0}
.ob-rec-editor__section+.ob-rec-editor__section{padding-top:16px;border-top:1px dashed var(--ob-border)}
.ob-rec-editor__labelrow{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11.5px;font-weight:600;color:var(--ob-ink-2);margin-top:2px}
.ob-rec-editor__labelrow>span:last-child{font-family:var(--ob-mono);font-size:9.5px;font-weight:500;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-rec-input{width:100%;height:38px;padding:8px 11px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink);font:inherit;font-size:12.5px;line-height:1.5;outline:none;transition:border-color .15s ease,box-shadow .15s ease}
.ob-rec-input::placeholder{color:var(--ob-ink-3);opacity:.75}
.ob-rec-input:hover{border-color:var(--ob-border-strong,var(--ob-ink-3))}
.ob-rec-input:focus{border-color:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 16%,transparent)}
.ob-rec-textarea{height:auto;min-height:64px;resize:vertical;line-height:1.65}
.ob-rec-tones{display:flex;flex-wrap:wrap;gap:6px}
.ob-rec-tonebtn{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 10px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink-2);font:inherit;font-size:11px;cursor:pointer;transition:all .15s ease}
.ob-rec-tonebtn>i{width:8px;height:8px;border-radius:50%;background:var(--tone);box-shadow:0 0 8px color-mix(in srgb,var(--tone) 55%,transparent)}
.ob-rec-tonebtn.is-violet{--tone:var(--rec-violet)}.ob-rec-tonebtn.is-teal{--tone:var(--rec-mint)}.ob-rec-tonebtn.is-amber{--tone:var(--rec-amber)}.ob-rec-tonebtn.is-rose{--tone:var(--rec-rose)}.ob-rec-tonebtn.is-sky{--tone:var(--rec-sky)}
.ob-rec-tonebtn:hover{border-color:color-mix(in srgb,var(--tone) 40%,var(--ob-border))}
.ob-rec-tonebtn.is-active{border-color:color-mix(in srgb,var(--tone) 62%,var(--ob-border));background:color-mix(in srgb,var(--tone) 10%,var(--ob-panel-solid));color:var(--ob-ink);font-weight:600;box-shadow:0 0 0 1px color-mix(in srgb,var(--tone) 24%,transparent)}
.ob-rec-tonebtn:focus-visible,.ob-rec-select:focus-visible,.ob-rec-std input:focus-visible+.ob-rec-std__box{outline:2px solid var(--ob-mint);outline-offset:2px}
.ob-rec-editor__sectionhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-rec-editor__sectionhead>div:first-child{flex:1 1 240px;min-width:0}
.ob-rec-editor__sectionhead h4{font-size:13px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink);margin:0 0 2px;display:flex;align-items:center;gap:7px}
.ob-rec-editor__sectionhead h4 small{font-family:var(--ob-mono);font-weight:500;font-size:9.5px;color:var(--ob-ink-3);padding:1px 6px;border-radius:5px;background:var(--ob-panel-3)}
.ob-rec-editor__sectionhead p{font-size:11px;line-height:1.62;color:var(--ob-ink-3);margin:0;overflow-wrap:anywhere}
.ob-rec-editor__pickall{display:flex;align-items:center;gap:9px;flex:none}
.ob-rec-budgetrow{display:grid;grid-template-columns:minmax(96px,auto) minmax(70px,1fr) 78px auto;align-items:center;gap:9px;padding:7px 9px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-rec-budgetrow__label{display:flex;flex-direction:column;min-width:0}
.ob-rec-budgetrow__label label{font-size:11.5px;font-weight:600;color:var(--ob-ink)}
.ob-rec-budgetrow__label span{font-size:9.5px;color:var(--ob-ink-3);line-height:1.4}
.ob-rec-budgetrow input[type=range]{width:100%;accent-color:var(--ob-mint);height:20px;cursor:pointer;min-width:0}
.ob-rec-num{width:74px;height:31px;padding:4px 7px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink);font-family:var(--ob-mono);font-size:11px;text-align:right;outline:none}
.ob-rec-num:focus{border-color:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 15%,transparent)}
.ob-rec-budgetrow>em{font-style:normal;font-size:10px;color:var(--ob-ink-3)}
.ob-rec-layerpreview{display:flex;align-items:center;flex-wrap:wrap;gap:5px 11px;padding:2px 3px 0;font-size:10.5px;color:var(--ob-ink-3)}
.ob-rec-layerpreview span{display:inline-flex;align-items:center;gap:4px}
.ob-rec-layerpreview i{width:6px;height:6px;border-radius:50%;display:inline-block}
.ob-rec-layerpreview i.is-mint{background:var(--rec-mint)}.ob-rec-layerpreview i.is-cyan{background:var(--rec-cyan)}.ob-rec-layerpreview i.is-violet{background:var(--rec-violet)}
.ob-rec-layerpreview em{font-style:normal;color:var(--ob-amber);margin-left:auto;font-size:10px}
.ob-rec-pickbar{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ob-rec-search{display:flex;align-items:center;gap:6px;flex:1 1 180px;min-width:0;height:34px;padding:0 10px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink-3)}
.ob-rec-search:focus-within{border-color:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 14%,transparent)}
.ob-rec-search .ob-icon{flex:none}
.ob-rec-search input{flex:1;min-width:0;border:0;background:transparent;outline:none;font:inherit;font-size:11.5px;color:var(--ob-ink)}
.ob-rec-search input::placeholder{color:var(--ob-ink-3);opacity:.8}
.ob-rec-pickallcount{font-family:var(--ob-mono);font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;margin-left:auto}
.ob-rec-standards{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;max-height:290px;overflow-y:auto;overscroll-behavior:contain;padding-right:4px;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong,var(--ob-border)) transparent}
.ob-rec-std{display:grid;grid-template-columns:minmax(0,1fr) auto 104px;align-items:center;gap:8px;padding:7px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);transition:border-color .14s ease,background .14s ease}
.ob-rec-std:hover{border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border))}
.ob-rec-std.is-picked{border-color:color-mix(in srgb,var(--ob-mint) 38%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-solid))}
.ob-rec-std.is-disabled{opacity:.68}
.ob-rec-std__check{display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;position:relative}
.ob-rec-std__check input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}
.ob-rec-std__box{display:inline-grid;place-items:center;width:17px;height:17px;flex:none;border-radius:5px;border:1.5px solid var(--ob-border-strong,var(--ob-ink-3));background:var(--ob-panel-solid);color:transparent;transition:all .14s ease}
.ob-rec-std__check input:checked+.ob-rec-std__box{background:var(--ob-mint);border-color:var(--ob-mint);color:#04221f}
.ob-rec-std__copy{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-rec-std__copy strong{font-size:11.5px;font-weight:600;color:var(--ob-ink);line-height:1.45;overflow-wrap:anywhere}
.ob-rec-std__copy code{font-family:var(--ob-mono);font-size:9.5px;color:var(--ob-ink-3);line-height:1.4;overflow-wrap:anywhere}
.ob-rec-std__default{font-family:var(--ob-mono);font-size:9px;color:var(--ob-ink-3);white-space:nowrap}
.ob-rec-select{height:29px;width:104px;padding:3px 6px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink);font:inherit;font-size:10.5px;outline:none;cursor:pointer}
.ob-rec-select:disabled{opacity:.45;cursor:not-allowed}
.ob-rec-select:focus{border-color:var(--ob-mint)}
.ob-rec-editor__empty{padding:18px 12px;text-align:center;font-size:11.5px;color:var(--ob-ink-3);border:1px dashed var(--ob-border);border-radius:11px;margin:0}
.ob-rec-editor__error,.ob-rec-editor__saveerror{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:11px;line-height:1.55;color:var(--ob-rose);overflow-wrap:anywhere}
.ob-rec-editor__error .ob-icon,.ob-rec-editor__saveerror .ob-icon{flex:none;margin-top:1px}

/* ---------- editor preview ---------- */
.ob-rec-editor__preview{min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 20px 20px;border-left:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2)),var(--ob-panel-2) 48%,color-mix(in srgb,var(--ob-violet) 5%,var(--ob-panel-2)));display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}
.ob-rec-editor__previewhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ob-rec-editor__previewhead>div{min-width:0}
.ob-rec-editor__previewhead h4{font-size:14px;font-weight:700;letter-spacing:-.015em;margin:4px 0 3px;color:var(--ob-ink)}
.ob-rec-editor__previewhead p{font-size:10.5px;line-height:1.6;color:var(--ob-ink-3);margin:0;overflow-wrap:anywhere}
.ob-rec-pvpill{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:color-mix(in srgb,var(--ob-mint) 10%,transparent);color:var(--ob-mint);font-size:10px;font-weight:600;white-space:nowrap;flex:none}
.ob-rec-pvpill.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 38%,transparent);background:color-mix(in srgb,var(--ob-amber) 10%,transparent);color:var(--ob-amber)}
.ob-rec-preview__cwd{display:flex;flex-direction:column;gap:4px}
.ob-rec-preview__cwd label{font-size:10px;font-weight:600;letter-spacing:.03em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-rec-preview__cwd input{width:100%;height:33px;padding:6px 9px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink);font-family:var(--ob-mono);font-size:10.5px;outline:none}
.ob-rec-preview__cwd input:focus{border-color:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 14%,transparent)}
.ob-rec-preview__metrics{display:flex;flex-wrap:wrap;gap:5px}
.ob-rec-preview__metrics span{display:inline-flex;align-items:baseline;gap:3px;padding:4px 8px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);font-family:var(--ob-mono);font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap}
.ob-rec-preview__metrics b{font-weight:600;color:var(--ob-ink)}
.ob-rec-preview__metrics span.is-warn b{color:var(--ob-amber)}
.ob-rec-editor__warn{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10.5px;line-height:1.55;color:var(--ob-amber);overflow-wrap:anywhere}
.ob-rec-editor__warn .ob-icon{flex:none;margin-top:1px}
.ob-rec-preview__text{margin:0;padding:13px 13px 14px;border-radius:13px;border:1px solid rgba(130,225,225,.18);background:linear-gradient(165deg,#04151d,#061a25 58%,#0b1628);color:#d3eef0;font-family:var(--ob-mono);font-size:10.5px;line-height:1.72;white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto;overscroll-behavior:contain;flex:1 1 auto;min-height:110px;scrollbar-width:thin;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 16px 30px -24px rgba(0,0,0,.7)}
.ob-rec-preview__text::selection{background:rgba(116,238,213,.28)}
.ob-rec-preview__foot{display:flex;align-items:flex-start;gap:5px;margin:0;font-size:10px;line-height:1.58;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-rec-preview__foot .ob-icon{flex:none;margin-top:1px;color:var(--ob-cyan)}
.ob-rec-preview__empty{flex:1;min-height:190px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:24px 16px;border-radius:13px;border:1px dashed var(--ob-border);color:var(--ob-ink-3)}
.ob-rec-preview__empty .ob-icon{color:var(--ob-mint);opacity:.85}
.ob-rec-preview__empty strong{font-size:12px;font-weight:600;color:var(--ob-ink-2)}
.ob-rec-preview__empty span{font-size:10.5px;line-height:1.6;max-width:260px}
.ob-rec-preview__empty.is-error strong{color:var(--ob-rose)}
.ob-rec-preview__empty.is-error .ob-icon{color:var(--ob-rose)}
.ob-rec-editor__foot{display:flex;align-items:center;justify-content:space-between;gap:10px 14px;flex-wrap:wrap;padding:12px 22px 13px;border-top:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 84%,transparent);flex:none}
.ob-rec-editor__footnote{display:inline-flex;align-items:center;gap:5px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-rec-editor__footnote .ob-icon{color:var(--ob-mint)}
.ob-rec-editor__actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-left:auto}
.ob-rec-editor__actions .ob-btn{min-height:34px;font-size:11.5px}
.ob-rec-editor__saveerror{flex:1 1 200px;order:3}

/* ---------- delete confirm ---------- */
.ob-rec-confirm{width:min(480px,100%);border-radius:22px;border-color:color-mix(in srgb,var(--ob-rose) 28%,var(--ob-border));background:linear-gradient(158deg,color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-solid)),var(--ob-panel-solid) 54%,color-mix(in srgb,var(--ob-amber) 4%,var(--ob-panel-solid)))}
.ob-rec-confirm .ob-amodal__desc strong{color:var(--ob-ink);font-weight:650}
.ob-rec-confirm .ob-rec-del-confirmfacts{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.ob-rec-confirm .ob-rec-del-confirmfacts span{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 8px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-family:var(--ob-mono);font-size:10px;color:var(--ob-ink-2)}

/* ---------- active recipe pill in the workspace bar ---------- */
.ob-main__recipepill{display:inline-flex;align-items:center;gap:5px;height:24px;max-width:250px;padding:0 9px 0 7px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ob-mint) 38%,transparent);background:color-mix(in srgb,var(--ob-mint) 11%,transparent);color:var(--ob-mint);font:inherit;font-size:10px;line-height:1;cursor:pointer;white-space:nowrap;transition:border-color .15s ease,background .15s ease;flex:none}
.ob-main__recipepill>.ob-icon{flex:none}
.ob-main__recipepill>span{font-family:var(--ob-mono);font-size:8.5px;letter-spacing:.06em;color:var(--ob-mint);opacity:.82}
.ob-main__recipepill>strong{font-weight:620;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-main__recipepill:hover{border-color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint) 16%,transparent)}
.ob-main__recipepill:focus-visible{outline:2px solid var(--ob-mint);outline-offset:2px}

/* Readability floor: labels stay legible instead of shrinking to fit the
   dashboard aesthetic. Later responsive rules may increase these sizes. */
.ob-rec .ob-eyebrow,.ob-rec-kicker,.ob-rec-dial__center em,.ob-rec-legend li>b,.ob-rec-stat__label,
.ob-rec-pick em,.ob-rec-more,.ob-rec-countchip,.ob-rec-preset__top div>span,
.ob-rec-preset__meta,.ob-rec-card__title>span,.ob-rec-activepill,.ob-rec-idlepill,
.ob-rec-card__meta,.ob-rec-card__picks span,.ob-rec-card__picks em,.ob-rec-card__warn,
.ob-rec-explain__item p,.ob-rec-editor__labelrow>span:last-child,
.ob-rec-editor__sectionhead h4 small,.ob-rec-budgetrow__label span,.ob-rec-budgetrow>em,
.ob-rec-layerpreview,.ob-rec-layerpreview em,.ob-rec-pickallcount,.ob-rec-std__copy code,
.ob-rec-std__default,.ob-rec-editor__previewhead p,.ob-rec-pvpill,
.ob-rec-preview__cwd label,.ob-rec-preview__metrics span,.ob-rec-editor__warn,
.ob-rec-preview__foot,.ob-rec-preview__empty span,.ob-rec-editor__footnote,
.ob-rec-confirm .ob-rec-del-confirmfacts span,.ob-main__recipepill,.ob-main__recipepill>span{font-size:11px}

/* ---------- responsive (container = .ob-root) ---------- */
@container ob (max-width: 1180px){
  .ob-rec-hero{padding:28px 28px 26px;gap:20px;grid-template-columns:minmax(0,1.2fr) minmax(250px,.8fr)}
  .ob-rec-dial{width:200px;height:200px}
  .ob-rec-dial__center strong{font-size:38px}
  .ob-rec-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-rec-presets{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-rec-preset:last-child:nth-child(odd){grid-column:1 / -1}
}
@container ob (max-width: 980px){
  .ob-rec-hero{grid-template-columns:minmax(0,1fr);padding:26px 24px 22px}
  .ob-rec-hero h2{font-size:clamp(24px,5.4cqw,36px)}
  .ob-rec-hero__viz{flex-direction:row;justify-content:center;gap:20px;flex-wrap:wrap}
  .ob-rec-dial{width:182px;height:182px}
  .ob-rec-dial__center strong{font-size:35px}
  .ob-rec-legend{width:auto;min-width:210px;grid-template-columns:1fr;gap:7px}
  .ob-rec-grid{grid-template-columns:minmax(0,1fr)}
  .ob-rec-explain{grid-template-columns:minmax(0,1fr);gap:11px}
  .ob-rec-editor__body{grid-template-columns:minmax(0,1fr);overflow-y:auto;display:flex;flex-direction:column}
  .ob-rec-editor__form{overflow:visible;padding:14px 18px 16px}
  .ob-rec-editor__preview{border-left:0;border-top:1px solid var(--ob-border);overflow:visible;padding:14px 18px 18px}
  .ob-rec-preview__text{max-height:260px}
  .ob-rec-standards{max-height:260px}
  .ob-rec-dialog{height:calc(100dvh - 28px);max-height:calc(100dvh - 28px);width:100%}
  .ob-rec-modal{padding:14px}
  .ob-rec-editor__head{padding:14px 18px 11px}
}
@container ob (max-width: 700px){
  .ob-rec-headchips{justify-content:flex-start}
  .ob-rec-presets{grid-template-columns:minmax(0,1fr)}
  .ob-rec-preset:last-child:nth-child(odd){grid-column:auto}
  .ob-rec-headactions .ob-btn,.ob-rec-preset__actions .ob-btn,.ob-rec-card__actions .ob-btn{min-height:36px}
  .ob-rec-del{width:36px;height:36px}
  .ob-rec-stats{gap:8px}
  .ob-rec-stat{padding:12px 12px 11px}
  .ob-rec-stat strong{font-size:17px}
  .ob-rec-now{padding:16px 15px 14px}
  .ob-rec-now__head h3{font-size:18px}
  .ob-rec-card__actions .ob-btn{flex:0 1 auto}
  .ob-rec-dialog{height:calc(100dvh - 12px);max-height:calc(100dvh - 12px);border-radius:18px}
  .ob-rec-modal{padding:6px}
  .ob-rec-editor__head{padding:13px 14px 10px;gap:8px}
  .ob-rec-editor__glyph{width:36px;height:36px;border-radius:11px}
  .ob-rec-editor__heading h3{font-size:16px}
  .ob-rec-editor__form{padding:12px 14px 14px;gap:15px}
  .ob-rec-editor__preview{padding:13px 14px 16px}
  .ob-rec-editor__foot{padding:10px 14px 11px}
  .ob-rec-editor__footnote{display:none}
  .ob-rec-editor__actions{width:100%;margin-left:0}
  .ob-rec-editor__actions .ob-btn{flex:1 1 auto;justify-content:center}
}
@container ob (max-width: 480px){
  .ob-rec .ob-btn{min-height:36px}
  .ob-rec-hero{padding:20px 16px 18px;border-radius:22px}
  .ob-rec-hero h2{font-size:24px}
  .ob-rec-hero p{font-size:12px}
  .ob-rec-hero__actions .ob-rec-act{flex:1 1 auto}
  .ob-rec-hero__viz{gap:8px}
  .ob-rec-dial{width:160px;height:160px}
  .ob-rec-dial__center strong{font-size:31px}
  .ob-rec-dial__center span{font-size:10.5px}
  .ob-rec-legend{min-width:0;width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 9px}
  .ob-rec-stats{grid-template-columns:minmax(0,1fr)}
  .ob-rec-stat--now strong{font-size:15px}
  .ob-rec-now__head h3{font-size:17px}
  .ob-rec-now__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-rec-budgetrow{grid-template-columns:minmax(0,1fr) 70px auto;gap:4px 8px}
  .ob-rec-budgetrow__label{grid-column:1 / -1}
  .ob-rec-budgetrow input[type=range]{grid-column:1 / 2}
  .ob-rec-num{width:66px;grid-column:2 / 3}
  .ob-rec-std{grid-template-columns:minmax(0,1fr) 96px;gap:5px 8px}
  .ob-rec-std__default{display:none}
  .ob-rec-select{width:96px}
  .ob-rec-layerpreview em{margin-left:0;flex-basis:100%}
  .ob-rec-chip{height:28px;font-size:11px}
  .ob-rec-card__actions .ob-btn{min-height:36px}
}
/* Shared recipe-takeover notices and locked global controls */
.ob-inline-note--mint{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);color:color-mix(in srgb,var(--ob-mint) 84%,var(--ob-ink))}
.ob-inj-recipe{margin:10px 0 12px}
.ob-inj-recipe .ob-textbtn{white-space:nowrap}
.ob-injection .ob-range:disabled{opacity:.5;cursor:not-allowed}
.ob-injection .ob-preset:disabled{opacity:.45;cursor:not-allowed}

/* ---------- phones: state first, no repeated summaries ---------- */
@container ob (max-width: 560px){
  .ob-rec .ob-pagehead{flex-wrap:nowrap;align-items:center;gap:8px;margin-bottom:0;padding:0 2px}
  .ob-rec .ob-pagehead>div:first-child{flex:1 1 auto;min-width:0}
  .ob-rec .ob-pagehead .ob-eyebrow,.ob-rec .ob-pagehead p{display:none}
  .ob-rec .ob-pagehead h1{font-size:20px;line-height:1.2;margin:0;letter-spacing:-.025em}
  .ob-rec-headchips{flex-wrap:nowrap;gap:6px}
  .ob-rec-headchips .ob-rec-chip{display:none}
  .ob-rec-headchips .ob-btn{min-height:36px;height:36px;padding:0 11px;font-size:11.5px}
  .ob-rec-hero{display:block;padding:18px 16px 16px;border-radius:22px;gap:0}
  .ob-rec-kicker,.ob-rec-hero p,.ob-rec-hero__meta,.ob-rec-hero__viz{display:none}
  .ob-rec-dial__center span{font-size:11px}
  .ob-rec-hero h2{font-size:24px;line-height:1.2;margin:0 0 14px}
  .ob-rec-hero__actions{gap:7px;margin-top:0}
  .ob-rec-hero__actions .ob-rec-act{flex:1 1 auto;min-height:40px}
  .ob-rec-stats{display:none}
  .ob-rec-now{padding:16px 15px 14px;border-radius:18px}
  .ob-rec-now__head{gap:10px}
  .ob-rec-now__head h3{font-size:18px}
  .ob-rec-now__head p{font-size:12.5px;line-height:1.62}
  .ob-rec-now__facts{gap:6px}
  .ob-rec-now__facts span{height:30px;font-size:11.5px}
  .ob-rec-pick{min-height:30px;font-size:11.5px}
  .ob-rec-pick em{font-size:11px;padding:1px 5px}
  .ob-rec-now__standards .ob-rec-more,.ob-rec-more{font-size:11.5px}
  .ob-rec-now__note{font-size:12px;line-height:1.62}
  .ob-rec .ob-eyebrow{font-size:11px;letter-spacing:.1em}
  .ob-rec-sectionhead h3{font-size:18px}
  .ob-rec-sectionhead p{font-size:12px;line-height:1.65}
  .ob-rec-countchip{height:28px;font-size:11px;padding:0 9px}
  .ob-rec-activepill,.ob-rec-idlepill{font-size:11px;height:25px}
  .ob-rec-preset__top div>span{font-size:11px}
  .ob-rec-preset>p{font-size:12px;line-height:1.65}
  .ob-rec-preset__meta{font-size:11px}
  .ob-rec-preset__actions .ob-btn,.ob-rec-card__actions .ob-btn{font-size:11.5px;min-height:36px}
  .ob-rec-card__title>span{font-size:11px}
  .ob-rec-card__desc{font-size:12px;line-height:1.62}
  .ob-rec-card__meta{font-size:11px}
  .ob-rec-card__picks span,.ob-rec-card__picks em{font-size:11px}
  .ob-rec-card__warn{font-size:11.5px}
  .ob-rec-explain__item strong{font-size:12.5px}
  .ob-rec-explain__item p{font-size:11.5px;line-height:1.6}
}
`;
export default css;
