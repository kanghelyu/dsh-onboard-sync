// 同频 Onboard Sync — v11.1 clarity pass ("signals, not slogans").
// Loaded last on purpose: it overrides editorial heroes and verbose chrome from
// the per-view stylesheets without rewriting their layout primitives.
//
// Three rules drive every override below:
//   1. One quiet noun title per page, one clear primary action.
//   2. No second slogan, kicker or preamble above the data. Facts first.
//   3. Smaller, lighter chrome so the first screen belongs to the work.

export const simplify = `
/* ---------- shared ---------- */
.ob-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;border:0!important}

.ob-topbar{height:54px!important;padding:0 18px!important}
.ob-topbar__tagline{display:none!important}
.ob-topbar__brand{width:auto!important;min-width:150px!important}
.ob-topbar__countdown{display:none!important}
.ob-topbar__syncbtn{height:34px!important;padding:0 12px!important;font-size:12px!important;border-radius:9px!important}
.ob-topbar__search{width:160px!important;height:34px!important}
.ob-main__inner{padding:16px 24px 44px!important}
.ob-page{gap:12px!important}

/* page header: noun title + status/action side. Slogans, eyebrows and
   descriptive preambles stay in the DOM (tests/a11y references keep working)
   but stop competing with the content. */
.ob-pagehead{align-items:center!important;gap:8px 16px!important;min-height:32px}
.ob-pagehead>div:first-child{flex:1 1 220px!important;min-width:0}
.ob-pagehead h1,.ob-pagehead__title,.ob-pagehead h2{margin:0!important;font-size:23px!important;line-height:1.25!important;font-weight:740!important;letter-spacing:-.026em!important;color:var(--ob-ink)!important}
.ob-pagehead p,.ob-pagehead__desc{display:none!important}
.ob-pagehead__side{gap:8px!important;padding-bottom:0!important;flex-wrap:wrap}
.ob-pagehead__count{gap:5px!important}
.ob-pagehead__count strong{font-size:22px!important;letter-spacing:-.03em!important;background:none!important;-webkit-text-fill-color:currentColor!important;color:var(--ob-ink)!important}
.ob-pagehead__count span{font-size:11.5px!important;color:var(--ob-ink-3)!important}
.ob-pagehead__count-sub{display:none!important}
.ob-pagehead .ob-chip,.ob-pagehead .ob-rec-chip,.ob-pagehead .ob-ins-chip,.ob-pagehead .ob-del-headchip{display:none!important}

/* decorative labels everywhere: the heading underneath already says it */
.ob-eyebrow{display:none!important}
.ob-card__kicker{display:none!important}
.ob-card__title{font-size:15px!important;font-weight:680!important;letter-spacing:-.012em!important}
.ob-card__head{margin-bottom:10px!important}

/* ---------- overview: title + one compact sync strip ---------- */
.ob-syncbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px 16px;border:1px solid var(--ob-border);border-radius:16px;background:var(--ob-panel);box-shadow:0 16px 36px -32px rgba(8,40,48,.45)}
.ob-syncbar__main{display:flex;align-items:center;gap:11px;min-width:0;flex:1 1 420px}
.ob-syncbar__dot{flex:none;width:9px;height:9px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 5px color-mix(in srgb,var(--ob-mint) 16%,transparent)}
.ob-syncbar__dot.is-warn{background:#e7a23a;box-shadow:0 0 0 5px rgba(231,162,58,.16)}
.ob-syncbar__dot.is-err{background:#d95050;box-shadow:0 0 0 5px rgba(217,80,80,.16)}
.ob-syncbar__dot.is-idle{background:#5bb8d6;box-shadow:0 0 0 5px rgba(91,184,214,.16)}
.ob-syncbar__text{min-width:0;flex:1}
.ob-syncbar__line{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;font-size:13.5px;font-weight:680;color:var(--ob-ink);line-height:1.35}
.ob-syncbar__line small{font-size:11px;font-weight:500;color:var(--ob-ink-3)}
.ob-syncbar__meta{display:flex;align-items:center;gap:4px 10px;flex-wrap:wrap;margin-top:4px;font-size:11px;color:var(--ob-ink-3);line-height:1.5}
.ob-syncbar__repo{display:inline-flex;align-items:center;gap:5px;color:var(--ob-ink-2);text-decoration:none;font-weight:600;min-width:0}
.ob-syncbar__repo:hover{color:var(--ob-ink);text-decoration:underline}
.ob-syncbar__repo span{color:var(--ob-ink-3);font-weight:500}
.ob-syncbar__meta code{font:600 10.5px/1.3 var(--ob-mono);color:var(--ob-ink-2);background:color-mix(in srgb,var(--ob-ink) 4%,transparent);border:1px solid var(--ob-border);border-radius:6px;padding:1px 5px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;vertical-align:middle}
.ob-syncbar__actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-syncbar__actions .ob-btn{height:34px!important;padding:0 12px!important;font-size:12px!important;border-radius:9px!important}
.ob-syncbar__actions .ob-btn--primary{font-weight:700}
.ob-hero{display:none!important}
.ob-stat__label em{display:none}
.ob-budget__hint{display:none!important}
.ob-recent__foot{font-size:11px}

/* ---------- insights: coverage strip, not a poster ---------- */
.ob-ins-hero{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:12px 24px!important;padding:15px 18px!important;border:1px solid var(--ob-border)!important;border-radius:18px!important;background:var(--ob-panel)!important;box-shadow:0 16px 36px -32px rgba(8,40,48,.45)!important;overflow:visible!important;isolation:auto!important;min-height:0!important}
.ob-ins-hero__bg,.ob-ins-kicker{display:none!important}
.ob-ins-hero__copy{gap:7px!important}
.ob-ins-hero__copy>p{display:none!important}
.ob-ins-hero__meta{gap:4px 10px!important;margin:0!important}
.ob-ins-hero__meta>span{padding:0!important;border:0!important;background:transparent!important;color:var(--ob-ink-3)!important;font-size:11px!important}
.ob-ins-hero__meta>span svg{color:var(--ob-ink-3)!important}
.ob-ins-hero__actions{gap:7px!important;margin-top:2px!important}
.ob-ins-hero .ob-ins-act{height:34px!important;padding:0 12px!important;border-radius:9px!important;font-size:12px!important;background:var(--ob-panel-2)!important;border:1px solid var(--ob-border-2)!important;color:var(--ob-ink-2)!important;box-shadow:none!important}
.ob-ins-hero .ob-ins-act--primary{background:linear-gradient(135deg,#a7f7c8,#6ff2d2)!important;color:#04231d!important;border-color:transparent!important;font-weight:700!important}
.ob-ins-hero .ob-ins-act--icon{width:34px!important;padding:0!important}
.ob-ins-hero .ob-ins-copy.ob-copy{height:34px!important;padding:0 12px!important;border-radius:9px!important;font-size:12px!important;background:var(--ob-panel-2)!important;border:1px solid var(--ob-border-2)!important;color:var(--ob-ink-2)!important}
.ob-ins-hero .ob-ins-copy.ob-copy.is-copied{color:#0b6b58!important;border-color:rgba(20,150,125,.3)!important;background:var(--ob-mint-soft)!important}
.ob-ins-hero__viz{flex-direction:row!important;align-items:center!important;justify-content:flex-end!important;gap:16px!important;width:auto!important}
.ob-ins-donut{width:100px!important;height:100px!important;filter:none!important}
.ob-ins-donut__center{gap:1px!important}
.ob-ins-donut__center strong{font-size:23px!important;color:var(--ob-ink)!important;text-shadow:none!important;letter-spacing:-.04em!important}
.ob-ins-donut__center strong small{font-size:10.5px!important;vertical-align:1px!important;color:var(--ob-ink-3)!important}
.ob-ins-donut__center span{display:none!important}
.ob-ins-donut__center em{font-size:9.5px!important;color:var(--ob-ink-3)!important;margin-top:1px!important}
.ob-ins-legend{gap:3px 16px!important;max-width:248px!important}
.ob-ins-legend li{font-size:11px!important;color:var(--ob-ink-3)!important;gap:5px!important}
.ob-ins-legend li>b{color:var(--ob-ink-2)!important;font-size:11.5px!important}
.ob-ins-cover__foot{display:none!important}
.ob-ins-first{padding:10px 13px!important;border-radius:14px!important}
.ob-ins-panel__head p,.ob-ins-cover__foot,.ob-ins-section p.ob-ins-section__lead{display:none!important}

/* ---------- delivery health: verdict strip first, report below ---------- */
.ob-del-hero{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:10px 22px!important;padding:14px 18px!important;border:1px solid var(--ob-border)!important;border-radius:18px!important;background:var(--ob-panel)!important;box-shadow:0 16px 36px -32px rgba(8,40,48,.45)!important;overflow:visible!important;isolation:auto!important}
.ob-del-hero__bg,.ob-del-hero__sealcap{display:none!important}
.ob-del-hero__copy{gap:5px!important;min-width:0}
.ob-del-hero h2{font-size:clamp(19px,2.5vw,25px)!important;line-height:1.22!important;font-weight:770!important;letter-spacing:-.028em!important;color:var(--ob-ink)!important;max-width:680px!important}
.ob-del-hero__copy>p{font-size:12.5px!important;line-height:1.6!important;color:var(--ob-ink-2)!important;max-width:700px;margin:0!important}
.ob-del-hero__meta{gap:3px 12px!important;margin-top:2px!important;font-size:11px!important;color:var(--ob-ink-3)!important}
.ob-del-hero__meta>span{color:var(--ob-ink-3)!important;font-size:11px!important;gap:4px!important}
.ob-del-hero__meta>span svg{color:var(--ob-ink-3)!important}
.ob-del-hero__actions{margin-top:6px!important;gap:7px!important}
.ob-del-hero .ob-del-btn{height:34px!important;padding:0 12px!important;border-radius:9px!important;font-size:12px!important;border:1px solid var(--ob-border-2)!important;background:var(--ob-panel-2)!important;color:var(--ob-ink-2)!important;box-shadow:none!important}
.ob-del-hero .ob-del-btn--primary{background:linear-gradient(135deg,#a7f7c8,#6ff2d2)!important;color:#04231d!important;border-color:transparent!important;font-weight:700!important}
.ob-del-hero__seal{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important}
.ob-del-seal{width:112px!important;height:112px!important}
.ob-del-seal::before,.ob-del-seal::after,.ob-del-seal__halo,.ob-del-seal__ring,.ob-del-seal__spark,.ob-del-seal__kicker,.ob-del-seal__sub{display:none!important}
.ob-del-seal__core{width:112px!important;height:112px!important;padding:0 8px!important;border-radius:50%!important;background:var(--ob-panel-2)!important;border:1px solid var(--ob-border)!important;box-shadow:none!important}
.ob-del-seal__core strong{font-size:13.5px!important;line-height:1.25!important;color:var(--ob-ink)!important}
.ob-del-seal__icon{width:24px!important;height:24px!important;margin-bottom:2px!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--ob-ink-2)!important}
.ob-del-seal__icon svg{width:17px;height:17px}
.ob-del-seal__core em{font-size:9px!important;color:var(--ob-ink-3)!important;border-top:0!important;margin-top:1px!important;padding-top:0!important}
.ob-del-reasons__head p,.ob-del-guide__hint,.ob-del-footnote,.ob-del-privacy{display:none!important}
.ob-del-guide{padding:16px 18px!important}
.ob-del-sectionhead p{display:none!important}

/* ---------- doctor: ring + counts in one light strip ---------- */
.ob-doc-hero{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:10px 22px!important;padding:14px 18px!important;border:1px solid var(--ob-border)!important;border-radius:18px!important;background:var(--ob-panel)!important;overflow:visible!important;isolation:auto!important}
.ob-doc-hero__bg,.ob-doc-hero__desc{display:none!important}
.ob-doc-hero__main{gap:6px!important}
.ob-doc-hero h2{font-size:21px!important;line-height:1.22!important;font-weight:760!important;letter-spacing:-.028em!important;color:var(--ob-ink)!important;max-width:none!important}
.ob-doc-hero__meta{gap:3px 10px!important;margin-top:0!important}
.ob-doc-hero__meta>span{padding:0!important;border:0!important;background:transparent!important;color:var(--ob-ink-3)!important;font-size:11px!important;gap:4px!important}
.ob-doc-hero__meta>span svg{color:var(--ob-ink-3)!important}
.ob-doc-hero__meta>span.is-restored{background:rgba(231,162,58,.12)!important;color:#8a5a0b!important;padding:2px 7px!important;border-radius:6px!important}
.ob-doc-hero__actions{gap:7px!important;margin-top:5px!important}
.ob-doc-hero__actions .ob-btn{height:34px!important;border-radius:9px!important;padding:0 12px!important;font-size:12px!important;background:var(--ob-panel-2)!important;border:1px solid var(--ob-border-2)!important;color:var(--ob-ink-2)!important;box-shadow:none!important}
.ob-doc-hero__actions .ob-btn--mint{background:linear-gradient(135deg,#a7f7c8,#6ff2d2)!important;color:#04231d!important;border-color:transparent!important;font-weight:700!important}
.ob-doc-hero__side{flex-direction:row!important;align-items:center!important;gap:12px!important;width:auto!important;justify-self:end!important}
.ob-doc-ring{width:82px!important;height:82px!important}
.ob-doc-ring__center{padding:0 5px!important;gap:0!important}
.ob-doc-ring__center strong{font-size:17px!important;color:var(--ob-ink)!important}
.ob-doc-ring__center span{font-size:8.5px!important;color:var(--ob-ink-2)!important}
.ob-doc-ring__center small{display:none!important}
.ob-doc-ring__track{stroke:color-mix(in srgb,var(--ob-ink) 10%,transparent)!important}
.ob-doc-ring__inner{fill:var(--ob-panel-2)!important;stroke:var(--ob-border)!important}
.ob-doc-ring__progress{filter:none!important}
.ob-doc-stats{max-width:232px!important;gap:5px!important}
.ob-doc-stat{background:var(--ob-panel-2)!important;border:1px solid var(--ob-border)!important;padding:5px 8px!important;border-radius:8px!important}
.ob-doc-stat span{color:var(--ob-ink-3)!important;font-size:10.5px!important}
.ob-doc-stat strong{color:var(--ob-ink)!important;font-size:13.5px!important}
.ob-doc-tab__text small{display:none!important}

/* ---------- recipes: status + presets; no second hero, no duplicate stats ---------- */
.ob-rec-now{padding:16px 18px!important}
.ob-rec-now__head p,.ob-rec-now__note{display:none!important}
.ob-rec-sectionhead p,.ob-rec-sectionhead .ob-eyebrow,.ob-rec-countchip{display:none!important}
.ob-rec-sectionhead{margin-bottom:10px!important}
.ob-rec-section{gap:10px!important}
.ob-rec-preset{padding:16px 17px!important}
.ob-rec-preset p{font-size:12.5px!important;line-height:1.65!important}
.ob-rec-hero{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:10px 22px!important;padding:12px 16px!important;border:1px solid var(--ob-border)!important;border-radius:16px!important;background:var(--ob-panel)!important;overflow:visible!important;isolation:auto!important;box-shadow:0 16px 36px -32px rgba(8,40,48,.45)!important}
.ob-rec-hero::after,.ob-rec-hero__bg{display:none!important}
.ob-rec-hero__copy{gap:8px!important}
.ob-rec-hero__actions{margin-top:0!important;gap:7px!important}
.ob-rec-hero__meta{margin-top:8px!important;gap:4px 12px!important;font-size:11px!important;color:var(--ob-ink-3)!important}
.ob-rec-hero__meta span{gap:4px!important}
.ob-rec-hero__meta .ob-icon{color:var(--ob-ink-3)!important}
.ob-rec-act{height:34px!important;border-radius:9px!important;font-size:12px!important;padding:0 12px!important;gap:6px!important}
.ob-rec-act--primary{background:linear-gradient(135deg,#a7f7c8,#6ff2d2)!important;color:#04231d!important;box-shadow:none!important;border-color:transparent!important}
.ob-rec-act--primary:hover:not(:disabled){transform:none!important;box-shadow:none!important}
.ob-rec-act--ghost{background:var(--ob-panel-2)!important;border-color:var(--ob-border-2)!important;color:var(--ob-ink-2)!important;backdrop-filter:none!important}
.ob-rec-act--ghost:hover:not(:disabled){background:var(--ob-panel-2)!important;border-color:var(--ob-border-2)!important}
.ob-rec-hero__viz{flex-direction:row!important;align-items:center!important;justify-content:flex-end!important;gap:14px!important}
.ob-rec-dial{width:84px!important;height:84px!important}
.ob-rec-dial::before{inset:9px!important;background:var(--ob-panel-2)!important;box-shadow:none!important}
.ob-rec-dial svg{filter:none!important}
.ob-rec-dial svg circle:first-child{stroke:color-mix(in srgb,var(--ob-ink) 10%,transparent)!important}
.ob-rec-dial__center{padding:0 8px!important;gap:0!important}
.ob-rec-dial__center strong{font-size:23px!important;color:var(--ob-ink)!important;text-shadow:none!important}
.ob-rec-dial__center strong small{font-size:9.5px!important;color:var(--ob-ink-3)!important;margin-left:1px!important}
.ob-rec-dial__center span{font-size:9.5px!important;color:var(--ob-ink-3)!important;margin-top:0!important;line-height:1.2}
.ob-rec-dial__center em{display:none!important}
.ob-rec-legend{width:auto!important;grid-template-columns:repeat(2,auto)!important;gap:2px 12px!important}
.ob-rec-legend li{font-size:11px!important;color:var(--ob-ink-3)!important;gap:4px!important}
.ob-rec-legend li>b{color:var(--ob-ink-2)!important;font-size:11.5px!important}
.ob-rec-legend li>i{box-shadow:none!important;width:6px!important;height:6px!important}
.ob-rec-explain{display:none!important}
.ob-rec-stats{display:none!important}

/* ---------- responsive ---------- */
@container ob (max-width:860px){
  .ob-ins-hero{grid-template-columns:minmax(0,1fr) auto!important}
  .ob-del-hero{grid-template-columns:minmax(0,1fr) auto!important}
  .ob-rec-hero{grid-template-columns:minmax(0,1fr) auto!important}
  .ob-doc-hero{grid-template-columns:minmax(0,1fr)!important}
  .ob-doc-hero__side{justify-self:start!important}
}
@container ob (max-width:680px){
  .ob-main__inner{padding:12px 14px 36px!important}
  .ob-pagehead h1,.ob-pagehead__title,.ob-pagehead h2{font-size:21px!important}
  .ob-topbar__syncbtn,.ob-syncbar__actions .ob-btn,.ob-del-hero .ob-del-btn,.ob-doc-hero__actions .ob-btn,.ob-rec-act{height:40px!important;min-width:40px}
  .ob-ins-hero .ob-ins-act,.ob-ins-hero .ob-ins-copy.ob-copy{height:44px!important;min-width:44px}
  .ob-ins-hero .ob-ins-act--icon{width:44px!important}
  .ob-ins-hero,.ob-del-hero,.ob-rec-hero{grid-template-columns:minmax(0,1fr)!important}
  .ob-ins-hero__viz,.ob-rec-hero__viz{justify-content:flex-start!important;flex-wrap:wrap!important;width:100%!important}
  .ob-ins-legend,.ob-rec-legend{width:100%!important;max-width:none!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px 12px!important}
  .ob-del-hero__seal{display:none!important}
  .ob-doc-hero__side{flex-wrap:wrap!important}
  .ob-topbar__search{width:38px!important}
  .ob-topbar__search span,.ob-topbar__search kbd{display:none!important}
}
`;
