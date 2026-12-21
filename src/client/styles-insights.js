// Team Insights — visual language: an observability cockpit that stays in the
// same mint/cyan/violet family as Doctor & Time Machine. The hero is always a
// dark glass stage (both themes); everything below uses the shared --ob-* tokens.
export const insightsStyles = String.raw`
/* ---------- head ---------- */
.ob-ins{gap:16px}
.ob-ins-head__side{gap:7px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-ins-chip{display:inline-flex;align-items:center;gap:6px;height:28px;max-width:100%;padding:0 10px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-size:10.5px;font-weight:560;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-ins-chip svg{flex:none;color:var(--ob-ink-3)}
.ob-ins-chip--privacy{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 25%,transparent);background:var(--ob-mint-soft)}
.ob-ins-chip--privacy svg{color:var(--ob-mint)}

/* ---------- hero ---------- */
.ob-ins-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.32fr) minmax(300px,.68fr);align-items:center;gap:26px;padding:28px 30px;border-radius:26px;border:1px solid rgba(142,230,232,.2);background:linear-gradient(124deg,#04131a 0%,#07212c 42%,#0c1936 100%);box-shadow:0 32px 72px -38px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.06);color:#eaf6ff;--ins-accent:#6ff2d2;--ins-accent-2:#83d7ff;--ins-accent-3:#b6a2ff}
.ob-ins-hero__bg{position:absolute;inset:0;z-index:-1;overflow:hidden;background-image:linear-gradient(rgba(150,220,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(150,220,255,.045) 1px,transparent 1px);background-size:34px 34px;mask-image:radial-gradient(120% 100% at 78% 0%,#000 18%,transparent 78%);-webkit-mask-image:radial-gradient(120% 100% at 78% 0%,#000 18%,transparent 78%)}
.ob-ins-hero__bg i{position:absolute;display:block;border-radius:50%;filter:blur(48px);opacity:.68;animation:ob-ins-drift 15s ease-in-out infinite alternate}
.ob-ins-hero__bg i:nth-child(1){width:360px;height:360px;right:-90px;top:-180px;background:radial-gradient(circle,rgba(111,242,210,.62),transparent 68%)}
.ob-ins-hero__bg i:nth-child(2){width:320px;height:320px;left:20%;bottom:-250px;background:radial-gradient(circle,rgba(95,140,255,.52),transparent 68%);animation-delay:-5s}
.ob-ins-hero__bg i:nth-child(3){width:250px;height:250px;right:18%;bottom:-190px;background:radial-gradient(circle,rgba(169,138,255,.5),transparent 68%);animation-delay:-9s}
.ob-ins-hero__copy{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:10px;min-width:0}
.ob-ins-kicker{display:inline-flex;align-items:center;gap:7px;font-size:9.5px;font-weight:760;letter-spacing:.22em;color:rgba(180,244,233,.86);text-transform:uppercase}
.ob-ins-kicker i{width:5px;height:5px;border-radius:50%;background:var(--ins-accent);box-shadow:0 0 0 4px rgba(111,242,210,.15)}
.ob-ins-hero h2{margin:1px 0 0;max-width:680px;font-size:clamp(28px,2.9vw,40px);line-height:1.16;font-weight:790;letter-spacing:-.038em;text-wrap:balance;color:#f4faff}
.ob-ins-hero h2 em{font-style:normal;background:linear-gradient(112deg,var(--ins-accent) 0%,var(--ins-accent-2) 48%,var(--ins-accent-3) 96%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ob-ins-hero__copy>p{margin:0;max-width:620px;font-size:12.5px;line-height:1.8;color:rgba(222,240,255,.77);text-wrap:pretty}
.ob-ins-hero__meta{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap;margin-top:1px}
.ob-ins-hero__meta>span{display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:100%;padding:5px 9px;border-radius:9px;border:1px solid rgba(173,220,255,.12);background:rgba(7,20,34,.48);font:500 10px/1.35 var(--ob-font);letter-spacing:.01em;color:rgba(222,240,255,.78);overflow-wrap:anywhere}
.ob-ins-hero__meta>span svg{flex:none;color:var(--ins-accent);opacity:.95}
.ob-ins-hero__actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}
.ob-ins-act{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 13px;border-radius:11px;border:1px solid transparent;font-size:11.5px;font-weight:640;line-height:1;white-space:nowrap;letter-spacing:.005em;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease,color .16s ease;user-select:none}
.ob-ins-act svg{flex:none}
.ob-ins-act--primary{background:linear-gradient(135deg,#82f7dc 0%,#6cd6ff 100%);color:#04232a;border-color:rgba(255,255,255,.22);box-shadow:0 14px 30px -14px rgba(108,222,240,.85),inset 0 1px 0 rgba(255,255,255,.45)}
.ob-ins-act--primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 18px 36px -14px rgba(108,222,240,.95),inset 0 1px 0 rgba(255,255,255,.55);filter:brightness(1.04)}
.ob-ins-act--ghost{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16);color:#eaf6ff}
.ob-ins-act--ghost:hover:not(:disabled){background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.28);color:#fff}
.ob-ins-act--icon{width:36px;padding:0;flex:none;background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.12);color:rgba(230,244,255,.72)}
.ob-ins-act--icon:hover:not(:disabled){color:#ffb6c2;border-color:rgba(255,138,157,.36);background:rgba(255,138,157,.1)}
.ob-ins-act:disabled{opacity:.55;cursor:not-allowed}
.ob-ins-hero .ob-ins-copy.ob-copy{height:36px;padding:0 13px;border-radius:11px;font-size:11.5px;font-weight:640;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16);color:#eaf6ff;gap:6px}
.ob-ins-hero .ob-ins-copy.ob-copy:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.28);color:#fff}
.ob-ins-hero .ob-ins-copy.ob-copy.is-copied{color:#8ff8df;border-color:rgba(111,242,210,.4);background:rgba(111,242,210,.12)}
.ob-ins-hero__viz{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-width:0;width:100%}
.ob-ins-donut{position:relative;width:228px;height:228px;flex:none;filter:drop-shadow(0 16px 34px rgba(0,0,0,.35))}
.ob-ins-donut svg{display:block;width:100%;height:100%;overflow:visible}
.ob-ins-donut circle{transition:stroke-dasharray .6s cubic-bezier(.2,.8,.2,1)}
.ob-ins-donut__center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;pointer-events:none}
.ob-ins-donut__center strong{font-size:48px;line-height:1;font-weight:790;letter-spacing:-.055em;color:#f4faff;font-variant-numeric:tabular-nums;text-shadow:0 2px 20px rgba(111,242,210,.3)}
.ob-ins-donut__center strong small{font-size:18px;font-weight:650;letter-spacing:0;margin-left:1px;color:var(--ins-accent);vertical-align:3px}
.ob-ins-donut__center span{font-size:10px;font-weight:650;letter-spacing:.1em;color:rgba(224,242,255,.78);margin-top:1px}
.ob-ins-donut__center em{font-style:normal;font-size:9px;color:rgba(180,214,230,.58);margin-top:3px}
.ob-ins-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;width:100%;max-width:250px;padding:0}
.ob-ins-legend li{display:flex;align-items:center;gap:6px;min-width:0;font-size:9.5px;line-height:1.4;color:rgba(215,236,250,.7)}
.ob-ins-legend li>i{width:6px;height:6px;border-radius:50%;flex:none;box-shadow:0 0 0 3px rgba(255,255,255,.05)}
.ob-ins-legend li>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-ins-legend li>b{font-size:10.5px;font-weight:680;color:#f0f8ff;font-variant-numeric:tabular-nums}

/* ---------- first-run note ---------- */
.ob-ins-first{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border));background:linear-gradient(118deg,var(--ob-mint-soft),color-mix(in srgb,var(--ob-violet-soft) 55%,transparent));min-width:0}
.ob-ins-first__glyph{display:inline-grid;place-items:center;width:38px;height:38px;flex:none;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:color-mix(in srgb,var(--ob-mint) 14%,transparent);color:var(--ob-mint)}
.ob-ins-first__copy{flex:1;min-width:160px}
.ob-ins-first__copy strong{display:block;font-size:11.5px;font-weight:680;color:var(--ob-ink);line-height:1.45}
.ob-ins-first__copy p{font-size:10px;line-height:1.6;color:var(--ob-ink-2);margin-top:2px;max-width:720px}
.ob-ins-first__actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;flex:none}
.ob-ins-first__actions .ob-btn{height:32px;font-size:11px;padding:0 11px;border-radius:9px}

/* ---------- alert / skeleton ---------- */
.ob-ins-alert{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 30%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose-2);font-size:11px;line-height:1.5}
.ob-ins-alert>svg{flex:none}
.ob-ins-alert>span{flex:1;min-width:0;overflow-wrap:anywhere}
.ob-ins-alert__retry{flex:none;border:0;background:transparent;color:inherit;font-size:10.5px;font-weight:680;text-decoration:underline;text-underline-offset:2px;padding:2px 4px}
.ob-ins-error{padding:8px 8px}
.ob-ins-hero--loading{min-height:290px}
.ob-ins-sk--kicker{width:190px;height:12px}
.ob-ins-sk--title{width:min(440px,88%);height:46px;margin-top:4px;border-radius:12px}
.ob-ins-sk--line{width:min(520px,94%);height:12px}
.ob-ins-sk--short{width:min(380px,72%)}
.ob-ins-sk--btn{width:104px;height:36px;border-radius:11px}
.ob-ins-sk--donut{width:210px;height:210px;border-radius:50%}
.ob-ins-sk--stat{height:138px;border-radius:18px}
.ob-ins-sk--panel{height:300px;border-radius:20px}

/* ---------- stats ---------- */
.ob-ins-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.ob-ins-stat{position:relative;min-width:0;display:flex;flex-direction:column;gap:4px;padding:14px 15px 13px;border-radius:18px;border:1px solid var(--ob-border);background:linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 88%,transparent),color-mix(in srgb,var(--ob-panel) 70%,transparent));backdrop-filter:blur(16px);box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);transition:transform .18s ease,border-color .18s ease}
.ob-ins-stat:hover{transform:translateY(-2px);border-color:var(--ob-border-2)}
.ob-ins-stat.has-signal{border-color:color-mix(in srgb,var(--ob-amber) 25%,var(--ob-border))}
.ob-ins-stat__top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.ob-ins-stat__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;border:1px solid transparent}
.ob-ins-stat__icon.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 20%,transparent)}
.ob-ins-stat__icon.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 20%,transparent)}
.ob-ins-stat__icon.is-violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 20%,transparent)}
.ob-ins-stat__icon.is-amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 20%,transparent)}
.ob-ins-stat__index{font-size:8.5px;font-weight:700;letter-spacing:.13em;color:var(--ob-ink-4);white-space:nowrap}
.ob-ins-stat__value{font-size:29px;font-weight:770;letter-spacing:-.045em;line-height:1.08;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-ins-stat__value small{font-size:11px;font-weight:600;letter-spacing:0;color:var(--ob-ink-3);margin-left:3px}
.ob-ins-stat__label{font-size:10.5px;font-weight:650;color:var(--ob-ink-2);margin-top:1px}
.ob-ins-stat__sub{font-size:9.5px;line-height:1.55;color:var(--ob-ink-3);margin:0;overflow-wrap:anywhere}

/* ---------- panels ---------- */
.ob-ins-grid{display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);gap:14px;align-items:stretch}
.ob-ins-grid--many{grid-template-columns:minmax(0,1fr)}
.ob-ins-grid--many .ob-ins-works{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 22px}
.ob-ins-grid--lower{grid-template-columns:minmax(0,1fr) minmax(0,1.06fr)}
.ob-ins-panel{padding:18px 20px 17px;border-radius:20px;display:flex;flex-direction:column;min-width:0}
.ob-ins-panel__head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 12px;flex-wrap:wrap;margin-bottom:12px}
.ob-ins-panel__head>div:first-child{min-width:0}
.ob-ins-panel__head h3{margin-top:5px;font-size:15.5px;font-weight:720;letter-spacing:-.022em;line-height:1.25;color:var(--ob-ink)}
.ob-ins-panel__count{font-size:21px;font-weight:750;letter-spacing:-.04em;color:var(--ob-ink);line-height:1;font-variant-numeric:tabular-nums;padding-top:3px;white-space:nowrap}
.ob-ins-panel__count small{font-size:9.5px;font-weight:560;color:var(--ob-ink-3);letter-spacing:0;margin-left:2px}
.ob-ins-panel .ob-empty{padding:26px 12px}
.ob-ins-more{font-size:9.5px;line-height:1.6;color:var(--ob-ink-3);margin:9px 0 0}
.ob-ins-key{display:flex;align-items:center;gap:10px;font-size:9.5px;color:var(--ob-ink-3);flex-wrap:wrap;padding-top:4px}
.ob-ins-key span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-ins-key i{display:inline-block;width:7px;height:7px;border-radius:2px}
.ob-ins-key i.is-mint{background:var(--ob-mint)}
.ob-ins-key i.is-cyan{background:var(--ob-cyan)}

/* ---------- chart ---------- */
.ob-ins-chart{display:flex;gap:8px;flex:1;min-width:0;padding-top:2px}
.ob-ins-chart.is-idle{opacity:.82}
.ob-ins-chart__y{display:flex;flex-direction:column;justify-content:space-between;width:24px;flex:none;padding:0 0 22px;text-align:right;font-size:8.5px;color:var(--ob-ink-4);font-variant-numeric:tabular-nums;line-height:1}
.ob-ins-chart__plot{position:relative;flex:1;min-width:0}
.ob-ins-chart__grid{position:absolute;left:0;right:0;top:0;bottom:22px;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.ob-ins-chart__grid i{display:block;height:0;border-top:1px dashed var(--ob-border)}
.ob-ins-chart__bars{position:relative;z-index:1;display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:3px;height:188px;align-items:stretch}
.ob-ins-day{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;min-width:0;height:100%;border-radius:7px;transition:background .14s ease;padding:0}
.ob-ins-day:hover{background:color-mix(in srgb,var(--ob-ink) 4%,transparent)}
.ob-ins-day__bars{display:flex;align-items:flex-end;justify-content:center;gap:2px;flex:1;min-height:0;width:100%}
.ob-ins-bar{display:block;width:min(7px,34%);min-height:2px;border-radius:4px 4px 2px 2px;transition:height .5s cubic-bezier(.2,.8,.2,1),filter .15s ease}
.ob-ins-bar--render{background:linear-gradient(180deg,var(--ob-mint),color-mix(in srgb,var(--ob-mint) 40%,transparent))}
.ob-ins-bar--tool{background:linear-gradient(180deg,var(--ob-cyan),color-mix(in srgb,var(--ob-cyan) 38%,transparent))}
.ob-ins-bar.is-zero{background:var(--ob-border-2);opacity:.6;border-radius:2px}
.ob-ins-day:hover .ob-ins-bar:not(.is-zero){filter:brightness(1.14)}
.ob-ins-day>span{font-size:8.5px;line-height:1.2;color:var(--ob-ink-3);font-variant-numeric:tabular-nums;letter-spacing:0;white-space:nowrap}

/* ---------- workspaces ---------- */
.ob-ins-works{display:flex;flex-direction:column;gap:11px}
.ob-ins-works li{display:flex;flex-direction:column;gap:5px;min-width:0}
.ob-ins-works__top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.ob-ins-works__name{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:11.5px;font-weight:650;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-ins-works__name svg{flex:none;color:var(--ob-ink-3);opacity:.9}
.ob-ins-works__nums{flex:none;font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;font-variant-numeric:tabular-nums}
.ob-ins-works__nums b{color:var(--ob-ink-2);font-weight:680}
.ob-ins-works__track{height:5px;border-radius:99px;background:var(--ob-panel-3);overflow:hidden}
.ob-ins-works__track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--ob-cyan),var(--ob-mint));min-width:6px;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.ob-ins-works__meta{font-size:8.5px;color:var(--ob-ink-4);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---------- coverage table ---------- */
.ob-ins-cover{padding:18px 20px 13px}
.ob-ins-cover__head{align-items:center}
.ob-ins-cover__summary{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;font-size:9.5px;color:var(--ob-ink-3)}
.ob-ins-cover__summary>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-ins-cover__summary i{display:inline-block;width:6px;height:6px;border-radius:50%;flex:none}
.ob-ins-cover__summary i.is-mint{background:var(--ob-mint)}
.ob-ins-cover__summary i.is-cyan{background:var(--ob-cyan)}
.ob-ins-cover__summary i.is-violet{background:var(--ob-violet)}
.ob-ins-cover__summary b{color:var(--ob-ink-2);font-weight:680;font-variant-numeric:tabular-nums}
.ob-ins-cover__summary .ob-ins-cover__reached{margin-left:2px;padding:4px 8px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-weight:640;font-variant-numeric:tabular-nums}
.ob-ins-table{display:flex;flex-direction:column;min-width:0;border-top:1px solid var(--ob-border)}
.ob-ins-table__head,.ob-ins-table__row{display:grid;grid-template-columns:minmax(170px,1.9fr) 82px 104px repeat(4,50px) 82px;align-items:center;gap:8px;padding:8px 8px}
.ob-ins-table__head{font-size:8.5px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--ob-ink-4);border-bottom:1px solid var(--ob-border);padding-top:9px;padding-bottom:7px}
.ob-ins-table__head>span:nth-child(n+4):nth-child(-n+7){text-align:center}
.ob-ins-table__head>span:last-child{text-align:right}
.ob-ins-table__row{border-bottom:1px solid color-mix(in srgb,var(--ob-border) 65%,transparent);transition:background .14s ease;border-radius:10px}
.ob-ins-table__row:hover{background:var(--ob-hover)}
.ob-ins-table__row:last-child{border-bottom:0}
.ob-ins-table__row>.ob-ins-col--num{text-align:center;font-size:10.5px;color:var(--ob-ink-2);font-variant-numeric:tabular-nums}
.ob-ins-table__row>.ob-ins-col--num.is-warn{color:var(--ob-amber);font-weight:700}
.ob-ins-col--last{text-align:right;font-size:9px;color:var(--ob-ink-3);white-space:nowrap;font-variant-numeric:tabular-nums}
.ob-ins-std{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-ins-std__link{display:inline-flex;align-items:center;gap:4px;width:fit-content;max-width:100%;border:0;background:transparent;padding:0;color:var(--ob-ink);font-size:11.5px;font-weight:650;line-height:1.38;text-align:left}
.ob-ins-std__link strong{font-weight:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-ins-std__link svg{flex:none;color:var(--ob-ink-4);transition:transform .15s ease,color .15s ease}
.ob-ins-std__link:hover{color:var(--ob-mint)}
.ob-ins-std__link:hover svg{color:var(--ob-mint);transform:translate(1px,-1px)}
.ob-ins-std>strong{font-size:11.5px;font-weight:650;color:var(--ob-ink);line-height:1.38}
.ob-ins-std code{font-size:8.5px;color:var(--ob-ink-4);letter-spacing:.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-ins-activation{display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap}
.ob-ins-pill{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border-radius:999px;font-size:9.5px;font-weight:650;white-space:nowrap;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-ins-pill i{width:5px;height:5px;border-radius:50%;background:currentColor;flex:none}
.ob-ins-pill.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-ins-pill.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent)}
.ob-ins-pill.is-violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent)}
.ob-ins-pill.is-amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent)}
.ob-ins-pill.is-slate{color:var(--ob-ink-3);background:var(--ob-panel-2);border-color:var(--ob-border)}
.ob-ins-cover__foot{display:flex;align-items:flex-start;gap:6px;margin-top:9px;padding-top:9px;border-top:1px dashed var(--ob-border);font-size:9px;line-height:1.55;color:var(--ob-ink-3)}
.ob-ins-cover__foot svg{flex:none;margin-top:1px;color:var(--ob-ink-4)}

/* ---------- gaps + suggestions ---------- */
.ob-ins-gaps{display:flex;flex-direction:column;gap:0}
.ob-ins-gap{display:flex;align-items:flex-start;gap:9px;padding:9px 0;border-bottom:1px dashed color-mix(in srgb,var(--ob-border) 75%,transparent);min-width:0}
.ob-ins-gap:first-child{padding-top:2px}
.ob-ins-gap:last-child{border-bottom:0;padding-bottom:2px}
.ob-ins-gap__icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-ins-gap.is-warn .ob-ins-gap__icon{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-ins-gap.is-error .ob-ins-gap__icon{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent)}
.ob-ins-gap.is-info .ob-ins-gap__icon{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent)}
.ob-ins-gap>div{min-width:0}
.ob-ins-gap strong{display:block;font-size:11px;font-weight:650;line-height:1.46;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-ins-gap p{margin:1px 0 0;font-size:9.5px;line-height:1.58;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-ins-suggest{display:flex;flex-direction:column;gap:8px}
.ob-ins-suggest__item{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-panel-2);min-width:0}
.ob-ins-suggest__item.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 22%,var(--ob-border));background:color-mix(in srgb,var(--ob-amber) 5%,var(--ob-panel-2))}
.ob-ins-suggest__item.is-error{border-color:color-mix(in srgb,var(--ob-rose) 24%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-2))}
.ob-ins-suggest__item.is-good{border-color:color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2))}
.ob-ins-suggest__glyph{display:inline-grid;place-items:center;width:26px;height:26px;flex:none;border-radius:8px;background:var(--ob-panel-solid);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-ins-suggest__item.is-warn .ob-ins-suggest__glyph{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-ins-suggest__item.is-error .ob-ins-suggest__glyph{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent)}
.ob-ins-suggest__item.is-info .ob-ins-suggest__glyph{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-ins-suggest__item.is-good .ob-ins-suggest__glyph{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-ins-suggest__body{flex:1;min-width:0}
.ob-ins-suggest__body strong{display:block;font-size:11px;font-weight:660;line-height:1.46;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-ins-suggest__body p{margin:2px 0 0;font-size:9.5px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-ins-suggest__go{display:inline-flex;align-items:center;gap:4px;margin-top:7px;height:27px;padding:0 9px;border-radius:8px;border:1px solid var(--ob-border-2);background:var(--ob-panel-solid);color:var(--ob-ink);font-size:9.5px;font-weight:650;transition:background .15s ease,border-color .15s ease,transform .15s ease}
.ob-ins-suggest__go:hover{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 36%,transparent);transform:translateX(1px)}

/* ---------- recent timeline ---------- */
.ob-ins-recent{padding-bottom:12px}
.ob-ins-timeline{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}
.ob-ins-event{display:flex;align-items:flex-start;gap:9px;padding:9px 0;border-bottom:1px dashed color-mix(in srgb,var(--ob-border) 75%,transparent);min-width:0}
.ob-ins-event:nth-last-child(-n+2){border-bottom:0}
.ob-ins-event__glyph{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-ins-event.is-injection .ob-ins-event__glyph{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-ins-event.is-tool_get .ob-ins-event__glyph{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-ins-event.is-tool_search .ob-ins-event__glyph{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-ins-event.is-tool_list .ob-ins-event__glyph{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-ins-event__body{flex:1;min-width:0}
.ob-ins-event__top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ob-ins-event__top strong{font-size:11px;font-weight:650;color:var(--ob-ink);line-height:1.4}
.ob-ins-event__top time{flex:none;font-size:8.5px;color:var(--ob-ink-4);white-space:nowrap}
.ob-ins-event__body p{margin:2px 0 3px;font-size:9.5px;line-height:1.55;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-ins-event__where{display:inline-flex;align-items:center;gap:4px;max-width:100%;font-size:8.5px;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-ins-event__where svg{flex:none;opacity:.8}

/* ---------- privacy footer ---------- */
.ob-ins-privacy{display:flex;align-items:flex-start;gap:10px;padding:11px 13px;border-radius:14px;border:1px dashed var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 62%,transparent);color:var(--ob-ink-3);min-width:0}
.ob-ins-privacy__glyph{display:inline-grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-ins-privacy>div{flex:1;min-width:0}
.ob-ins-privacy strong{display:block;font-size:10px;font-weight:650;color:var(--ob-ink-2);line-height:1.5}
.ob-ins-privacy p{margin:1px 0 0;font-size:9px;line-height:1.62;max-width:880px;overflow-wrap:anywhere}
.ob-ins-privacy__limit{flex:none;padding-top:2px;font-size:8.5px;color:var(--ob-ink-4);white-space:nowrap}

/* ---------- reset dialog ---------- */
.ob-ins-modal{padding:20px;align-items:center;z-index:165}
.ob-ins-dialog{width:min(500px,100%);padding:19px 20px 18px;border-radius:20px}
.ob-ins-dialog .ob-amodal__glyph{width:39px;height:39px;border-radius:12px}
.ob-ins-dialog .ob-amodal__desc{margin-bottom:12px}
.ob-ins-dialog__error{display:flex;align-items:flex-start;gap:6px;margin:0 0 11px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-rose) 30%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose-2);font-size:10.5px;line-height:1.55;overflow-wrap:anywhere}
.ob-ins-dialog__error svg{flex:none;margin-top:1px}

/* ---------- responsive ---------- */
@container ob (max-width:1120px){
  .ob-ins-hero{grid-template-columns:minmax(0,1.25fr) minmax(270px,.75fr);gap:18px;padding:24px 24px}
  .ob-ins-hero h2{font-size:clamp(26px,2.8vw,34px)}
  .ob-ins-donut{width:204px;height:204px}
  .ob-ins-donut__center strong{font-size:43px}
  .ob-ins-stats{gap:8px}
  .ob-ins-stat{padding:12px 13px}
  .ob-ins-stat__value{font-size:26px}
  .ob-ins-table__head,.ob-ins-table__row{grid-template-columns:minmax(150px,1.8fr) 78px 98px repeat(4,40px) 74px;gap:6px;padding-left:6px;padding-right:6px}
}
@container ob (max-width:1000px){
  .ob-ins-grid{grid-template-columns:minmax(0,1fr)}
  .ob-ins-stats{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ob-ins-cover__summary{gap:6px 10px}
  .ob-ins-table__head,.ob-ins-table__row{grid-template-columns:minmax(160px,1.9fr) 80px 100px repeat(4,44px);gap:8px;padding-left:8px;padding-right:8px}
  .ob-ins-col--last{display:none}
  .ob-ins-table__head>span:last-child{display:none}
  .ob-ins-timeline{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (max-width:860px){
  .ob-ins-hero{grid-template-columns:minmax(0,1fr);gap:18px;padding:22px 22px 20px}
  .ob-ins-hero__viz{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:14px 24px}
  .ob-ins-legend{grid-template-columns:repeat(3,minmax(0,1fr));max-width:360px;gap:6px 16px}
  .ob-ins-hero__actions{width:100%}
  .ob-ins-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-ins-timeline{grid-template-columns:minmax(0,1fr)}
  .ob-ins-event:nth-last-child(-n+2){border-bottom:1px dashed color-mix(in srgb,var(--ob-border) 75%,transparent)}
  .ob-ins-event:last-child{border-bottom:0}
  .ob-ins-table__head,.ob-ins-table__row{grid-template-columns:minmax(140px,1.7fr) 95px repeat(4,42px);gap:6px}
  .ob-ins-col--act,.ob-ins-table__head>span.ob-ins-col--act{display:none}
  .ob-ins-privacy{flex-wrap:wrap}
  .ob-ins-privacy__limit{margin-left:40px;padding-top:0;white-space:normal}
}
@container ob (max-width:700px){
  .ob-ins{padding-bottom:2px}
  .ob-ins-hero{padding:19px 16px 17px;border-radius:21px;gap:15px}
  .ob-ins-hero h2{font-size:clamp(24px,5.6vw,31px);line-height:1.2}
  .ob-ins-hero__copy>p{font-size:11.5px;line-height:1.74}
  .ob-ins-kicker{font-size:8.5px;letter-spacing:.18em}
  .ob-ins-hero__meta>span{font-size:9px;padding:4px 7px}
  .ob-ins-hero__actions{gap:6px}
  .ob-ins-act,.ob-ins-hero .ob-ins-copy.ob-copy{height:34px;padding:0 11px;font-size:10.5px}
  .ob-ins-act--icon{width:34px}
  .ob-ins-donut{width:168px;height:168px}
  .ob-ins-donut__center strong{font-size:36px}
  .ob-ins-donut__center strong small{font-size:14px}
  .ob-ins-donut__center span{font-size:8.5px}
  .ob-ins-hero__viz{gap:10px}
  .ob-ins-legend{gap:5px 10px;max-width:330px}
  .ob-ins-legend li{font-size:8.5px;gap:4px}
  .ob-ins-legend li>b{font-size:9.5px}
  .ob-ins-stat{padding:11px 11px 10px;border-radius:15px}
  .ob-ins-stat__value{font-size:24px}
  .ob-ins-stat__icon{width:28px;height:28px;border-radius:9px}
  .ob-ins-stat__index{font-size:7.5px;letter-spacing:.08em}
  .ob-ins-stat__sub{font-size:8.5px}
  .ob-ins-panel{padding:15px 13px 13px;border-radius:17px}
  .ob-ins-panel__head h3{font-size:14px}
  .ob-ins-panel__count{font-size:18px}
  .ob-ins-chart__bars{height:158px}
  .ob-ins-day>span{font-size:7.5px}
  .ob-ins-day:nth-child(even)>span{visibility:hidden}
  .ob-ins-chart__y{padding-bottom:20px;font-size:7.5px;width:18px}
  .ob-ins-table__head,.ob-ins-table__row{grid-template-columns:minmax(0,1fr) auto;gap:8px;padding:9px 4px}
  .ob-ins-col--num,.ob-ins-table__head>span.ob-ins-col--num{display:none}
  .ob-ins-table__head{padding-top:8px;padding-bottom:6px}
  .ob-ins-std__link{white-space:normal}
  .ob-ins-std__link strong{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
  .ob-ins-cover__summary{font-size:8.5px;gap:5px 8px}
  .ob-ins-cover__summary .ob-ins-cover__reached{margin-left:0}
  .ob-ins-first{align-items:flex-start;flex-wrap:wrap;gap:9px;padding:11px}
  .ob-ins-first__copy{flex-basis:calc(100% - 52px)}
  .ob-ins-first__actions{width:100%;padding-left:47px}
  .ob-ins-suggest__item{padding:9px}
  .ob-ins-privacy{padding:10px 11px}
  .ob-ins-privacy__limit{margin-left:0}
  .ob-ins-modal{padding:10px;align-items:flex-end}
  .ob-ins-dialog{width:100%;max-height:calc(100dvh - 20px);padding:16px 14px 14px;border-radius:18px}
  .ob-ins-dialog .ob-amodal__title h3{font-size:15px}
  .ob-ins-dialog .ob-amodal__actions .ob-btn{flex:1 1 auto}
}
@container ob (max-width:430px){
  .ob-ins-hero{padding:16px 13px 14px;border-radius:19px;gap:12px}
  .ob-ins-hero h2{font-size:24px;line-height:1.22}
  .ob-ins-hero__copy>p{font-size:11px;line-height:1.7}
  .ob-ins-hero__meta{gap:4px 5px}
  .ob-ins-hero__meta>span{font-size:8.5px;padding:4px 6px;gap:4px}
  .ob-ins-hero__actions{gap:5px}
  .ob-ins-act{padding:0 9px;font-size:10px;height:33px;gap:5px}
  .ob-ins-act--icon{width:33px}
  .ob-ins-hero .ob-ins-copy.ob-copy{height:33px;padding:0 9px;font-size:10px;gap:5px}
  .ob-ins-donut{width:150px;height:150px}
  .ob-ins-donut__center strong{font-size:32px}
  .ob-ins-donut__center span{font-size:8px}
  .ob-ins-donut__center em{font-size:7.5px}
  .ob-ins-legend{gap:4px 8px;max-width:300px}
  .ob-ins-stats{gap:7px}
  .ob-ins-stat{padding:10px 10px 9px;border-radius:14px}
  .ob-ins-stat__value{font-size:22px}
  .ob-ins-stat__label{font-size:9.5px}
  .ob-ins-stat__sub{font-size:8px;line-height:1.5}
  .ob-ins-stat__top{margin-bottom:4px}
  .ob-ins-stat__icon{width:26px;height:26px;border-radius:8px}
  .ob-ins-stat__index{display:none}
  .ob-ins-panel{padding:13px 11px 11px;border-radius:16px}
  .ob-ins-panel__head{margin-bottom:10px}
  .ob-ins-first__actions{padding-left:0}
  .ob-ins-first__actions .ob-btn{flex:1 1 auto}
  .ob-ins-privacy__glyph{width:26px;height:26px;border-radius:8px}
}
@media (prefers-reduced-motion: reduce){
  .ob-ins-hero__bg i{animation:none}
  .ob-ins-bar,.ob-ins-works__track i,.ob-ins-donut circle,.ob-ins-stat{transition:none}
}
/* Semantic hooks: section anchors, heading ids and shared skeleton base. */
.ob-ins-head{gap:18px}
.ob-ins-sk{display:block;max-width:100%}
.ob-ins-trend,.ob-ins-workspaces,.ob-ins-quality,.ob-ins-suggests{min-width:0}
.ob-ins-hero-title,.ob-ins-trend-title,.ob-ins-workspaces-title,.ob-ins-cover-title,.ob-ins-quality-title,.ob-ins-suggests-title,.ob-ins-recent-title,.ob-ins-modal-title{scroll-margin-top:18px}
.ob-ins-modal-title{font-size:17px}
.ob-ins-modal-desc{font-size:12px;line-height:1.7;color:var(--ob-ink-2)}
@keyframes ob-ins-drift{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-24px,18px,0) scale(1.1)}}

/* ---------- mobile readability & touch pass (390px acceptance) ----------
   The compact desktop typography above is intentionally dense for an
   observability cockpit, but at phone width it must stay comfortable: body and
   explanatory copy >= 12px, labels >= 12px, axes >= 10.5px, and every primary
   action reaches a 44px touch target. This block is last in source order so it
   overrides the smaller 700/430 query values while keeping the 390 layout and
   its no-horizontal-overflow contract. */
@container ob (max-width:700px){
  .ob-ins .ob-pagehead__desc{font-size:13px;line-height:1.7}
  .ob-ins-chip{height:32px;font-size:12px;padding:0 11px}
  .ob-ins-hero__copy>p:not(.ob-ins-kicker){font-size:13px;line-height:1.75}
  .ob-ins-kicker{font-size:11px;letter-spacing:.14em}
  .ob-ins-hero__meta>span{font-size:12px;line-height:1.45;padding:6px 9px}
  .ob-ins-hero__actions{gap:8px}
  .ob-ins-act,.ob-ins-hero .ob-ins-copy.ob-copy{height:44px;min-height:44px;padding:0 14px;font-size:12.5px;border-radius:12px;gap:7px}
  .ob-ins-act--icon{width:44px;min-width:44px;height:44px;padding:0}
  .ob-ins-act svg{width:16px;height:16px}
  .ob-ins-donut{width:172px;height:172px}
  .ob-ins-donut__center strong{font-size:38px}
  .ob-ins-donut__center strong small{font-size:15px}
  .ob-ins-donut__center span{font-size:12px;letter-spacing:.05em}
  .ob-ins-donut__center em{font-size:11.5px;color:rgba(200,226,240,.78)}
  .ob-ins-legend{gap:7px 12px;max-width:330px}
  .ob-ins-legend li{font-size:12px;line-height:1.45;gap:6px}
  .ob-ins-legend li>b{font-size:12px}
  .ob-ins-first__copy strong{font-size:13px}
  .ob-ins-first__copy p{font-size:12px;line-height:1.65}
  .ob-ins-first__actions .ob-btn{height:44px;min-height:44px;font-size:12px;padding:0 13px}
  .ob-ins-alert{font-size:12px}
  .ob-ins-alert__retry{font-size:12px;min-height:40px;padding:6px 8px}
  .ob-ins-stat{padding:12px 12px 11px}
  .ob-ins-stat__label{font-size:12px;margin-top:2px}
  .ob-ins-stat__sub{font-size:12px;line-height:1.55}
  .ob-ins-stat__value small{font-size:13px}
  .ob-ins-panel__count small{font-size:12px}
  .ob-ins-more{font-size:12px}
  .ob-ins-key{font-size:12px}
  .ob-ins-chart{gap:6px}
  .ob-ins-chart__y{width:22px;font-size:11px;padding-bottom:28px}
  .ob-ins-chart__bars{height:166px;gap:2px}
  .ob-ins-chart__grid{bottom:28px}
  .ob-ins-day{gap:7px}
  .ob-ins-day>span{font-size:11px;line-height:1.25;visibility:hidden}
  .ob-ins-day:nth-child(3n+2)>span,.ob-ins-day:last-child>span{visibility:visible}
  .ob-ins-works__name{font-size:12.5px}
  .ob-ins-works__nums{font-size:12px}
  .ob-ins-works__meta{font-size:11.5px}
  .ob-ins-grid--many .ob-ins-works{grid-template-columns:minmax(0,1fr)}
  .ob-ins-cover__summary{font-size:12px}
  .ob-ins-cover__foot{font-size:12px;line-height:1.65}
  .ob-ins-table__head{font-size:11.5px;letter-spacing:.08em}
  .ob-ins-std__link,.ob-ins-std>strong{font-size:13px}
  .ob-ins-std code{font-size:11.5px}
  .ob-ins-pill{font-size:11.5px;height:26px;padding:0 9px}
  .ob-ins-gap strong,.ob-ins-suggest__body strong{font-size:12.5px}
  .ob-ins-gap p,.ob-ins-suggest__body p{font-size:12px;line-height:1.62}
  .ob-ins-suggest__go{height:44px;min-height:44px;padding:0 13px;font-size:12px;border-radius:10px}
  .ob-ins-event__top strong{font-size:12.5px}
  .ob-ins-event__top time{font-size:11.5px}
  .ob-ins-event__body p{font-size:12px;line-height:1.6}
  .ob-ins-event__where{font-size:11.5px}
  .ob-ins-privacy strong{font-size:12.5px}
  .ob-ins-privacy p{font-size:12px;line-height:1.65}
  .ob-ins-privacy__limit{font-size:11.5px}
  .ob-ins-dialog .ob-amodal__desc{font-size:12.5px}
  .ob-ins-dialog__error{font-size:12px}
  .ob-ins-dialog .ob-amodal__actions .ob-btn{min-height:44px;font-size:12.5px}
}
`;
