// Onboard Sync — "Forest Studio" refresh layer.
// Loaded after the original stylesheets. The earlier "less chrome" pass
// (styles-simplify.js) stripped too much of the product's character: pages
// lost their heroes, descriptions disappeared and the English copy lost its
// breathing room. This layer keeps the calmer information architecture and
// the full English coverage, but restores craft: a warm porcelain canvas,
// evergreen ink, one crafted dark hero per top-level page, and pill-shaped
// chrome that makes the state readable at a glance.

export const refresh = String.raw`
/* ==========================================================================
   1. Palette — porcelain light theme (dark theme keeps the original tokens
      unless a rule below is theme-neutral).
   ========================================================================== */
.ob-root[data-theme="light"]{
  --ob-bg:#edf2ed;
  --ob-panel:rgba(255,255,255,.78);
  --ob-panel-solid:#ffffff;
  --ob-panel-2:rgba(240,246,242,.92);
  --ob-panel-3:rgba(229,238,233,.92);
  --ob-sidebar:rgba(250,252,249,.78);
  --ob-glass:rgba(250,252,249,.86);
  --ob-input:rgba(255,255,255,.92);
  --ob-border:rgba(11,48,38,.09);
  --ob-border-2:rgba(11,48,38,.15);
  --ob-border-strong:rgba(11,48,38,.28);
  --ob-ink:#0c2923;
  --ob-ink-2:#334f47;
  --ob-ink-3:#4e6961;
  --ob-ink-4:#536e65;
  --ob-mint:#087560;
  --ob-mint-2:#065f4f;
  --ob-mint-soft:rgba(12,145,118,.11);
  --ob-cyan:#0b7590;
  --ob-cyan-2:#08627b;
  --ob-cyan-soft:rgba(12,134,164,.1);
  --ob-amber:#8b5d06;
  --ob-amber-2:#744b00;
  --ob-amber-soft:rgba(190,128,12,.11);
  --ob-rose:#b1374b;
  --ob-rose-2:#992b3d;
  --ob-rose-soft:rgba(214,70,95,.1);
  --ob-violet:#5a49b8;
  --ob-violet-2:#4837a1;
  --ob-violet-soft:rgba(106,80,216,.1);
  --ob-track:rgba(11,48,38,.09);
  --ob-hover:rgba(11,48,38,.045);
  --ob-sheen:rgba(255,255,255,.8);
  --ob-card-shadow:0 22px 48px -36px rgba(17,48,39,.4);
  --ob-float-shadow:0 34px 80px -28px rgba(17,48,39,.36);
  --ob-grid-line:rgba(14,70,55,.055);
  background:
    radial-gradient(1050px 640px at 90% -16%,rgba(46,196,156,.15),transparent 62%),
    radial-gradient(900px 620px at -6% 106%,rgba(72,158,205,.14),transparent 64%),
    linear-gradient(180deg,#eff4f0 0%,#ebf1ee 54%,#e8efec 100%);
}
.ob-root[data-theme="light"] .ob-aurora{opacity:.34}
.ob-root[data-theme="light"] .ob-aurora i:nth-child(1){background:radial-gradient(closest-side,rgba(76,224,180,.34),transparent)}
.ob-root[data-theme="light"] .ob-aurora i:nth-child(2){background:radial-gradient(closest-side,rgba(76,170,230,.24),transparent)}
.ob-root[data-theme="light"] .ob-aurora i:nth-child(3){background:radial-gradient(closest-side,rgba(210,190,120,.22),transparent)}

/* Visually hidden, still announced. (The old simplify layer owned this
   utility; keep it here so removing that layer never exposes sr-only copy.) */
.ob-root .ob-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;border:0!important}

/* ==========================================================================
   2. Shell — slimmer top bar, calmer sidebar, more room for the page.
   ========================================================================== */
.ob-root .ob-topbar{
  height:60px;gap:14px;padding:0 18px 0 16px;
  border-bottom:1px solid var(--ob-border);
  background:color-mix(in srgb,var(--ob-panel-solid) 80%,transparent);
  backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25);
}
.ob-root[data-theme="light"] .ob-topbar{background:rgba(250,252,249,.82)}
.ob-root .ob-topbar__brand{width:216px;gap:10px}
.ob-root .ob-brandmark{border-radius:12px;filter:drop-shadow(0 10px 20px rgba(26,121,98,.26))}
.ob-root .ob-topbar__name{font-size:15.5px;font-weight:780;letter-spacing:-.022em;color:var(--ob-ink)}
.ob-root .ob-topbar__name span{font-size:10px;letter-spacing:.08em;color:var(--ob-ink-3)}
.ob-root .ob-topbar__tagline{margin-top:2px;font-size:9.5px;letter-spacing:.2em;color:var(--ob-ink-3);opacity:.9}
.ob-root .ob-topbar__right{gap:9px}
.ob-root .ob-topbar__countdown{
  height:38px;padding:0 12px 0 5px;gap:8px;border-radius:999px;
  border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 72%,transparent);
  box-shadow:inset 0 1px 0 var(--ob-sheen);
}
.ob-root .ob-topbar__countcopy span{font-size:9.5px;letter-spacing:.015em;color:var(--ob-ink-3);line-height:1.25}
.ob-root .ob-topbar__countcopy strong{font-size:12px;letter-spacing:-.01em;color:var(--ob-ink)}
.ob-root .ob-topbar__syncbtn{
  height:38px;padding:0 14px;border-radius:999px;font-size:11.5px;font-weight:700;
  background:linear-gradient(100deg,#b9f8c9 0%,#72efcf 54%,#69dcf4 100%);
  color:#052a21;border:1px solid rgba(7,92,74,.18);
  box-shadow:0 12px 26px -16px rgba(9,135,112,.7),inset 0 1px 0 rgba(255,255,255,.55);
}
.ob-root .ob-topbar__syncbtn:hover:not(:disabled){filter:brightness(1.035);transform:translateY(-1px)}
.ob-root .ob-topbar__search{
  height:38px;width:178px;padding:0 8px 0 12px;border-radius:999px;
  border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 68%,transparent);
  color:var(--ob-ink-3);font-size:11px;
}
.ob-root .ob-topbar__search:hover{border-color:var(--ob-border-2);color:var(--ob-ink-2);background:var(--ob-panel-solid)}
.ob-root .ob-iconbtn{width:34px;height:34px;border-radius:11px}
.ob-root .ob-topbar__menu{display:none}

.ob-root .ob-sidebar{
  width:232px;padding:14px 10px 9px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--ob-sidebar) 94%,transparent),color-mix(in srgb,var(--ob-sidebar) 82%,transparent));
  border-right:1px solid var(--ob-border);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
}
.ob-root .ob-sidebar__scroll{padding-top:2px}
.ob-root .ob-nav__label{padding:2px 10px 4px;font-size:9.5px;font-weight:750;letter-spacing:.15em;color:var(--ob-ink-3)}
.ob-root[data-lang="en"] .ob-nav__label{letter-spacing:.065em}
.ob-root .ob-nav__group{margin-bottom:4px}
.ob-root .ob-nav__items{gap:2px;margin-top:3px}
.ob-root .ob-nav__item{
  min-height:36px;padding:4px 7px;gap:9px;border-radius:12px;border:1px solid transparent;
  color:var(--ob-ink-2);
}
.ob-root .ob-nav__item--sub{min-height:32px}
.ob-root .ob-nav__item:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-root .ob-nav__item.is-active{
  background:linear-gradient(116deg,#0a2a23 0%,#0d3a2e 58%,#0b4638 100%);
  border-color:rgba(137,240,196,.22);color:#f2fff9;
  box-shadow:0 12px 24px -16px rgba(5,46,35,.7),inset 0 1px 0 rgba(255,255,255,.09);
}
.ob-root .ob-nav__item.is-active::before{display:none}
.ob-root .ob-nav__item.is-active .ob-nav__icon{
  background:linear-gradient(140deg,rgba(158,245,188,.26),rgba(107,224,212,.16));
  color:#b7f8d1;border-color:rgba(160,245,205,.3);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12);
}
.ob-root .ob-nav__item.is-active .ob-nav__copy strong{color:#f4fff9;font-weight:680}
.ob-root .ob-nav__item.is-active .ob-nav__copy small{color:rgba(220,244,233,.68)}
.ob-root .ob-nav__icon{width:28px;height:28px;border-radius:9px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-root .ob-nav__item--sub .ob-nav__icon{width:25px;height:25px;border-radius:8px}
.ob-root .ob-nav__copy strong{font-size:12.5px;font-weight:650;letter-spacing:.002em;color:var(--ob-ink-2)}
.ob-root .ob-nav__copy small{font-size:10px;color:var(--ob-ink-3);margin-top:1px}
.ob-root .ob-nav__toggle{padding-top:6px;color:var(--ob-ink-3)}
.ob-root .ob-nav__toggle:hover{color:var(--ob-ink)}
.ob-root .ob-nav--foot{margin-top:6px;padding-top:8px;border-top:1px solid var(--ob-border)}
.ob-root .ob-sidefoot{padding:10px 5px 2px;margin-top:4px}
.ob-root .ob-sidefoot__repo{padding:9px 9px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 58%,transparent)}
.ob-root .ob-sidefoot__repo:hover{border-color:var(--ob-border-2);background:var(--ob-panel-solid)}
.ob-root .ob-sidefoot__repoicon{width:28px;height:28px;border-radius:9px;background:linear-gradient(140deg,#0d3329,#0c4a3a);color:#c9ff7a}
.ob-root .ob-sidefoot__repocopy strong{font-size:11.5px;letter-spacing:-.01em}
.ob-root .ob-sidefoot__repocopy small{font-size:9.5px}
.ob-root .ob-sidefoot__meta{font-size:9.5px;color:var(--ob-ink-3)}

.ob-root .ob-main__bar{height:38px;padding:0 26px;gap:12px;background:color-mix(in srgb,var(--ob-bg) 52%,transparent);border-bottom-color:color-mix(in srgb,var(--ob-border) 72%,transparent)}
.ob-root .ob-main__crumb{gap:6px;font-size:10.5px;color:var(--ob-ink-3)}
.ob-root .ob-main__crumbroot{font-weight:600;color:var(--ob-ink-2)}
.ob-root .ob-main__crumb strong{font-weight:650;color:var(--ob-ink)}
.ob-root .ob-main__crumbhint{font-size:10px;color:var(--ob-ink-3);opacity:.82}
.ob-root .ob-main__recipepill{height:26px;border-radius:999px;background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);color:var(--ob-mint)}
.ob-root .ob-main__inner{max-width:1340px;padding:20px 26px 60px}
.ob-root .ob-offlinebar{margin:0;font-size:11px}

/* ==========================================================================
   3. Typographic rhythm — page heads return, but stay scannable.
   ========================================================================== */
.ob-root .ob-pagehead{
  display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;
  gap:14px 24px;margin:2px 0 18px;padding:2px 2px 0;min-height:0;
}
.ob-root .ob-pagehead>div:first-child{flex:1 1 420px;min-width:0}
.ob-root .ob-pagehead__title,
.ob-root .ob-pagehead h1,
.ob-root .ob-pagehead h2{
  margin:7px 0 7px!important;font-size:clamp(27px,2.9vw,36px)!important;line-height:1.12!important;
  font-weight:780!important;letter-spacing:-.042em!important;color:var(--ob-ink)!important;text-wrap:balance;
}
.ob-root .ob-pagehead__desc,
.ob-root .ob-pagehead p{
  display:block!important;max-width:720px;margin:0!important;overflow:visible;
  font-size:13px!important;line-height:1.68!important;color:var(--ob-ink-2)!important;
  -webkit-line-clamp:unset;
}
.ob-root .ob-pagehead__side{gap:10px;padding-bottom:2px;align-items:center}
.ob-root .ob-pagehead__count strong{font-size:20px;letter-spacing:-.04em;color:var(--ob-ink)}
.ob-root .ob-pagehead__count span{font-size:10px;color:var(--ob-ink-3)}
.ob-root .ob-pagehead__count-sub{font-size:10px;color:var(--ob-ink-3)}
.ob-root .ob-eyebrow{
  display:inline-flex;align-items:center;gap:6px;margin:0;
  font-size:10.5px;font-weight:750;letter-spacing:.13em;text-transform:uppercase;color:var(--ob-mint);
}
.ob-root .ob-eyebrow__dot{width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-root .ob-eyebrow__slash{opacity:.4}
.ob-root[data-lang="en"] .ob-eyebrow__zh{display:none}
.ob-root .ob-pagehead .ob-btn--outline,
.ob-root .ob-rec-chip,
.ob-root .ob-del-chip{
  height:32px;border-radius:999px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 64%,transparent);
  color:var(--ob-ink-2);font-size:10.5px;
}
.ob-root .ob-rec-headchips,.ob-root .ob-del-headchips{gap:7px}
.ob-root .ob-rec-chip,.ob-root .ob-del-chip{padding:0 11px;display:inline-flex;align-items:center;gap:5px}

/* Shared surfaces */
.ob-root .ob-card{
  border-radius:20px;border-color:var(--ob-border);
  box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen);
}
.ob-root .ob-btn{border-radius:11px;font-weight:680;letter-spacing:-.005em}
.ob-root .ob-btn--sm{height:32px;padding:0 11px;font-size:11px}
.ob-root .ob-btn--outline{border-color:var(--ob-border-2);background:color-mix(in srgb,var(--ob-panel-solid) 62%,transparent);color:var(--ob-ink-2)}
.ob-root .ob-btn--outline:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border));color:var(--ob-ink);background:var(--ob-panel-solid)}
.ob-root .ob-alert{border-radius:13px;font-size:11px}
.ob-root .ob-inline-note{border-radius:12px;font-size:10.5px;padding:9px 12px}
.ob-root .ob-inline-note--mint{
  background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);
  color:color-mix(in srgb,var(--ob-mint) 68%,var(--ob-ink));
}

/* ==========================================================================
   4. Overview — one crafted hero, then the facts.
   ========================================================================== */
.ob-root .ob-overview{display:flex;flex-direction:column;gap:12px}
.ob-root .ob-ovhero{
  position:relative;isolation:isolate;overflow:hidden;
  display:grid;grid-template-columns:minmax(0,1.24fr) minmax(226px,.76fr);align-items:center;gap:20px;
  padding:22px 30px 22px 32px;border-radius:28px;
  border:1px solid rgba(170,240,212,.16);color:#f1fff9;
  background:
    radial-gradient(460px 320px at 94% 6%,rgba(126,244,181,.26),transparent 66%),
    radial-gradient(420px 320px at 2% 112%,rgba(78,214,196,.2),transparent 68%),
    linear-gradient(122deg,#041613 0%,#07241d 48%,#0c3428 100%);
  box-shadow:0 30px 66px -38px rgba(4,38,29,.82),inset 0 1px 0 rgba(255,255,255,.09);
  animation:ob-rise .42s cubic-bezier(.2,.8,.2,1) both;
}
.ob-root .ob-ovhero::before{
  content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;
  background-image:radial-gradient(circle at 1px 1px,rgba(214,248,232,.16) 1px,transparent 1.35px);
  background-size:21px 21px;
  mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.5) 46%,transparent 78%);
  -webkit-mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.5) 46%,transparent 78%);
  opacity:.6;
}
.ob-root .ob-ovhero::after{
  content:"";position:absolute;z-index:-1;right:-72px;top:-106px;width:330px;height:330px;border-radius:50%;
  border:1px solid rgba(168,246,210,.12);
  box-shadow:0 0 0 40px rgba(158,246,204,.04),0 0 0 88px rgba(158,246,204,.024);
  pointer-events:none;
}
.ob-root .ob-ovhero__copy{position:relative;z-index:1;min-width:0}
.ob-root .ob-ovhero__kicker{
  display:inline-flex;align-items:center;gap:8px;
  font-size:10px;font-weight:750;letter-spacing:.16em;text-transform:uppercase;color:#b9f6d0;
}
.ob-root .ob-ovhero__live{width:6px;height:6px;border-radius:50%;background:#a4f6bf;box-shadow:0 0 0 4px rgba(164,246,191,.15),0 0 12px rgba(164,246,191,.8)}
.ob-root .ob-ovhero__kicker em{font-style:normal;opacity:.42;margin:0 1px}
.ob-root .ob-ovhero h1{
  margin:9px 0 8px;max-width:560px;
  font-size:clamp(30px,3.2vw,42px);line-height:1.06;font-weight:790;letter-spacing:-.047em;
  color:#f5fff9;text-wrap:balance;
  background:linear-gradient(102deg,#ffffff 0%,#ecfff4 38%,#c6ffe1 72%,#9cf1e3 100%);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 10px 26px rgba(0,0,0,.3));
}
.ob-root .ob-ovhero__lead{
  max-width:480px;font-size:13px;line-height:1.68;letter-spacing:.004em;
  color:rgba(225,247,236,.82);
}
.ob-root .ob-ovhero__actions{display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin-top:14px}
.ob-root .ob-ovhero__primary{
  display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px 0 15px;border-radius:12px;
  border:1px solid rgba(7,72,57,.28);background:linear-gradient(100deg,#c4fbd0 0%,#8bf5d0 48%,#79ebee 100%);
  color:#052b23;font-size:12px;font-weight:740;letter-spacing:-.005em;
  box-shadow:0 16px 30px -18px rgba(91,236,196,.75),inset 0 1px 0 rgba(255,255,255,.6);
  transition:transform .16s ease,filter .16s ease;
}
.ob-root .ob-ovhero__primary:hover{transform:translateY(-1px);filter:brightness(1.04)}
.ob-root .ob-ovhero__count{
  display:inline-grid;place-items:center;min-width:22px;height:20px;padding:0 6px;margin-left:1px;
  border-radius:999px;background:rgba(4,43,35,.86);color:#d8ffe8;font:700 10px/1 var(--ob-mono);
}
.ob-root .ob-ovhero__ghost{
  display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:12px;
  border:1px solid rgba(210,255,235,.18);background:rgba(255,255,255,.055);color:#e9fff4;
  font-size:12px;font-weight:620;letter-spacing:.002em;backdrop-filter:blur(10px);
  transition:border-color .16s ease,background .16s ease;
}
.ob-root .ob-ovhero__ghost:hover{border-color:rgba(190,255,225,.4);background:rgba(255,255,255,.1)}
.ob-root .ob-ovhero__side{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:11px;min-width:0;padding-right:2px}
.ob-root .ob-ovhero__ring{
  position:relative;display:grid;place-items:center;width:146px;height:146px;padding:10px;border-radius:50%;
  box-shadow:0 26px 52px -24px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.08);
}
.ob-root .ob-ovhero__ring::before{
  content:"";position:absolute;inset:-8px;border-radius:50%;
  border:1px solid rgba(190,255,225,.11);pointer-events:none;
}
.ob-root .ob-ovhero__ring::after{
  content:"";position:absolute;inset:-20px;border-radius:50%;
  border:1px dashed rgba(190,255,225,.09);pointer-events:none;
}
.ob-root .ob-ovhero__ringcore{
  width:100%;height:100%;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;
  background:radial-gradient(circle at 50% 30%,#164638 0%,#0a251f 72%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.11),inset 0 -18px 30px -18px rgba(0,0,0,.6);
}
.ob-root .ob-ovhero__ringcore strong{
  font-size:34px;line-height:1;font-weight:790;letter-spacing:-.045em;color:#f5fff9;
  font-variant-numeric:tabular-nums;filter:drop-shadow(0 4px 14px rgba(0,0,0,.3));
}
.ob-root .ob-ovhero__ringcore span{
  margin-top:4px;padding-left:.1em;font-size:9.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;
  color:rgba(212,246,230,.68);
}
.ob-root .ob-ovhero__legend{
  display:flex;flex-wrap:wrap;justify-content:center;gap:5px 12px;margin:0;padding:0;list-style:none;
  font-size:10.5px;color:rgba(226,247,236,.8);
}
.ob-root .ob-ovhero__legend li{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-root .ob-ovhero__legend i{width:6px;height:6px;border-radius:50%;flex:none}
.ob-root .ob-ovhero__legend i.is-a{background:#b1f7c9;box-shadow:0 0 9px rgba(177,247,201,.7)}
.ob-root .ob-ovhero__legend i.is-b{background:#78e3ee;box-shadow:0 0 9px rgba(120,227,238,.65)}
.ob-root .ob-ovhero__legend i.is-c{background:#ffd27d;box-shadow:0 0 9px rgba(255,210,125,.6)}
.ob-root .ob-ovhero__legend b{margin-left:2px;font:700 10.5px var(--ob-mono);color:#f4fff9}
.ob-root .ob-ovhero__legend .is-zero{opacity:.52}

/* sync strip */
.ob-root .ob-syncbar{
  display:flex;align-items:center;justify-content:space-between;gap:12px 16px;
  padding:11px 12px 11px 15px;border-radius:16px;border:1px solid var(--ob-border);
  background:color-mix(in srgb,var(--ob-panel-solid) 82%,transparent);
  box-shadow:0 16px 36px -30px rgba(10,48,39,.35),inset 0 1px 0 var(--ob-sheen);
  backdrop-filter:blur(14px);
}
.ob-root .ob-syncbar__main{display:flex;align-items:center;gap:11px;min-width:0}
.ob-root .ob-syncbar__dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--ob-mint);box-shadow:0 0 0 4px var(--ob-mint-soft)}
.ob-root .ob-syncbar__dot.is-err{background:var(--ob-rose);box-shadow:0 0 0 4px var(--ob-rose-soft)}
.ob-root .ob-syncbar__dot.is-warn{background:var(--ob-amber);box-shadow:0 0 0 4px var(--ob-amber-soft)}
.ob-root .ob-syncbar__dot.is-idle{background:var(--ob-ink-4);box-shadow:0 0 0 4px var(--ob-hover)}
.ob-root .ob-syncbar__text{min-width:0;display:flex;flex-direction:column;gap:2px}
.ob-root .ob-syncbar__line{display:flex;align-items:baseline;flex-wrap:wrap;gap:3px 9px;font-size:12px;font-weight:650;color:var(--ob-ink);line-height:1.4}
.ob-root .ob-syncbar__line small{font-size:10.5px;font-weight:500;color:var(--ob-ink-3)}
.ob-root .ob-syncbar__meta{display:flex;align-items:center;flex-wrap:wrap;gap:3px 9px;font-size:10.5px;line-height:1.4;color:var(--ob-ink-3)}
.ob-root .ob-syncbar__repo{display:inline-flex;align-items:center;gap:4px;color:var(--ob-ink-2);font-weight:600}
.ob-root .ob-syncbar__repo:hover{color:var(--ob-mint)}
.ob-root .ob-syncbar__repo span{font-weight:500;color:var(--ob-ink-3)}
.ob-root .ob-syncbar__meta code{font-size:10px;padding:1px 5px;border-radius:5px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-root .ob-syncbar__actions{display:flex;align-items:center;gap:6px;flex:none}
.ob-root .ob-overview .ob-inline-note{margin-bottom:0}
.ob-root .ob-overview .ob-alert{margin-bottom:0}

/* stats */
.ob-root .ob-stats{gap:11px}
.ob-root .ob-stat{
  border-radius:19px;padding:15px 15px 13px;
  background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 90%,transparent),color-mix(in srgb,var(--ob-panel) 70%,transparent));
  border-color:var(--ob-border);
  box-shadow:0 20px 42px -34px rgba(12,49,39,.36),inset 0 1px 0 var(--ob-sheen);
}
.ob-root .ob-stat:hover{transform:translateY(-2px);border-color:var(--ob-border-2)}
.ob-root .ob-stat::after{opacity:.82}
.ob-root .ob-stat__head{margin-bottom:7px}
.ob-root .ob-stat__label{font-size:11px;font-weight:650;letter-spacing:.005em;color:var(--ob-ink-2)}
.ob-root .ob-stat__label em{font-size:9px;font-weight:750;letter-spacing:.13em;color:var(--ob-ink-4)}
.ob-root .ob-stat__icon{width:31px;height:31px;border-radius:10px}
.ob-root .ob-stat__value{font-size:33px;letter-spacing:-.05em;font-weight:780}
.ob-root .ob-stat__value small{font-size:10px;font-weight:550;color:var(--ob-ink-3);margin-left:0}
.ob-root .ob-stat__side{font-size:10.5px;color:var(--ob-ink-3)}
.ob-root .ob-stat__foot{margin-top:7px;font-size:10.5px;line-height:1.45;color:var(--ob-ink-3)}

/* budget + recent */
.ob-root .ob-budget{padding:20px 22px 18px}
.ob-root .ob-recent{padding:20px 20px 14px}
.ob-root .ob-card__head{margin-bottom:13px}
.ob-root .ob-card__title{font-size:13.5px;letter-spacing:-.015em}
.ob-root .ob-card__sub{font-size:11px;line-height:1.55}
.ob-root .ob-budget__meters{gap:22px}
.ob-root .ob-budget__dist{margin-top:15px;padding-top:13px}
.ob-root .ob-budget__dist-head{font-size:10.5px;color:var(--ob-ink-3)}
.ob-root .ob-distbar{height:9px;background:var(--ob-track);box-shadow:inset 0 1px 2px rgba(8,52,42,.1)}
.ob-root .ob-recent__item{padding:8px 5px}
.ob-root .ob-recent__body strong{font-size:12px;color:var(--ob-ink)}
.ob-root .ob-recent__body p{font-size:11px}
.ob-root .ob-recent__foot{font-size:10px;color:var(--ob-ink-3)}

/* ==========================================================================
   5. Hero pages — original heroes restored, re-lit in forest tones.
   ========================================================================== */
.ob-root .ob-rec-hero,
.ob-root .ob-ins-hero,
.ob-root .ob-del-hero,
.ob-root .ob-doc-hero{
  border-color:rgba(170,238,210,.15);
  box-shadow:0 28px 62px -38px rgba(4,36,28,.7),inset 0 1px 0 rgba(255,255,255,.08);
}
.ob-root .ob-rec-hero{
  background:
    radial-gradient(520px 320px at 88% 16%,rgba(126,244,179,.2),transparent 64%),
    radial-gradient(400px 280px at 4% 114%,rgba(86,214,196,.16),transparent 66%),
    linear-gradient(122deg,#041713 0%,#07241d 48%,#0c3228 100%);
}
.ob-root .ob-ins-hero{
  background:
    radial-gradient(520px 320px at 86% 12%,rgba(108,226,214,.2),transparent 64%),
    radial-gradient(400px 280px at 2% 112%,rgba(122,196,240,.14),transparent 66%),
    linear-gradient(122deg,#041719 0%,#07272a 48%,#0b3735 100%);
}
.ob-root .ob-del-hero{
  background:
    radial-gradient(500px 320px at 86% 18%,rgba(255,210,120,.16),transparent 64%),
    radial-gradient(420px 280px at 0% 114%,rgba(105,224,190,.14),transparent 66%),
    linear-gradient(122deg,#051612 0%,#08251f 50%,#0c3430 100%);
}
.ob-root .ob-doc-hero{
  background:
    radial-gradient(520px 320px at 86% 14%,rgba(112,225,208,.18),transparent 64%),
    radial-gradient(400px 280px at 2% 114%,rgba(172,224,130,.12),transparent 66%),
    linear-gradient(122deg,#051613 0%,#08261f 50%,#0c342c 100%);
}
.ob-root .ob-rec-hero h1,.ob-root .ob-rec-hero h2,.ob-root .ob-ins-hero h1,.ob-root .ob-ins-hero h2,
.ob-root .ob-del-hero h1,.ob-root .ob-del-hero h2,.ob-root .ob-doc-hero h1,.ob-root .ob-doc-hero h2{
  color:#f5fff9;letter-spacing:-.04em;
}
/* The hero already carries the description, so the page head keeps only its
   title and side chips. That removes a duplicated intro and lets the first
   real content peek above the fold while the crafted hero stays intact. */
.ob-root .ob-rec .ob-pagehead .ob-eyebrow,
.ob-root .ob-ins .ob-pagehead .ob-eyebrow,
.ob-root .ob-del .ob-pagehead .ob-eyebrow,
.ob-root .ob-doc .ob-pagehead .ob-eyebrow,
.ob-root .ob-rec .ob-pagehead p,
.ob-root .ob-ins .ob-pagehead p,
.ob-root .ob-del .ob-pagehead p,
.ob-root .ob-doc .ob-pagehead p{display:none!important}
.ob-root .ob-rec .ob-pagehead,
.ob-root .ob-ins .ob-pagehead,
.ob-root .ob-del .ob-pagehead,
.ob-root .ob-doc .ob-pagehead{margin-bottom:12px;align-items:center}
.ob-root .ob-rec .ob-pagehead__title,
.ob-root .ob-ins .ob-pagehead__title,
.ob-root .ob-del .ob-pagehead__title,
.ob-root .ob-doc .ob-pagehead__title{margin:0 0 6px!important}
.ob-root .ob-rec-hero,
.ob-root .ob-ins-hero,
.ob-root .ob-del-hero,
.ob-root .ob-doc-hero{padding:24px 28px 24px}
.ob-root .ob-rec-hero h1,.ob-root .ob-rec-hero h2,.ob-root .ob-ins-hero h1,.ob-root .ob-ins-hero h2,
.ob-root .ob-del-hero h1,.ob-root .ob-del-hero h2,.ob-root .ob-doc-hero h1,.ob-root .ob-doc-hero h2{
  margin-top:9px!important;margin-bottom:8px!important;
  font-size:clamp(26px,2.8cqw,36px)!important;line-height:1.15!important;
}
.ob-root .ob-rec-hero p,
.ob-root .ob-ins-hero__copy>p,
.ob-root .ob-del-hero p,
.ob-root .ob-doc-hero__desc{font-size:13px!important;line-height:1.68!important}
.ob-root .ob-rec-hero__meta{margin-top:11px}
.ob-root .ob-rec-hero__actions{margin-top:12px}
.ob-root .ob-del-hero__meta{margin-top:11px}
.ob-root .ob-del-hero__actions{margin-top:12px}

/* ==========================================================================
   6. Standards grid — two columns at the default workbench width so a card
      has room for its title, summary and proof notes without clipping.
   ========================================================================== */
@container ob (max-width:1240px){
  .ob-root .ob-stdgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
}
@container ob (max-width:720px){
  .ob-root .ob-stdgrid{grid-template-columns:1fr}
}

/* ==========================================================================
   7. Focused responsive tuning (the shell breakpoints live in overlays).
   ========================================================================== */
@container ob (max-width:1180px){
  .ob-root .ob-ovhero{grid-template-columns:minmax(0,1.16fr) minmax(208px,.84fr);padding:26px 28px}
}
@container ob (max-width:1020px){
  .ob-root .ob-ov-grid{grid-template-columns:1fr}
  .ob-root .ob-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container ob (min-width:1081px){
  .ob-root .ob-topbar__search{width:190px;padding:0 8px 0 12px;justify-content:flex-start;gap:7px}
  .ob-root .ob-topbar__search>span{display:inline}
  .ob-root .ob-topbar__search .ob-kbd{display:inline-flex}
}
@container ob (max-width:1080px) and (min-width:901px){
  .ob-root .ob-topbar{padding:0 16px;gap:10px}
  .ob-root .ob-topbar__brand{width:190px}
  .ob-root .ob-sidebar{width:214px}
  .ob-root .ob-main__bar{padding:0 18px}
  .ob-root .ob-main__inner{padding:18px 18px 36px}
}
@container ob (max-width:950px){
  .ob-root .ob-main__inner{padding:17px 18px 52px}
  .ob-root .ob-main__bar{padding:0 18px}
  .ob-root .ob-pagehead{margin-bottom:15px}
  .ob-root .ob-pagehead__title,.ob-root .ob-pagehead h1,.ob-root .ob-pagehead h2{font-size:28px!important}
}
@container ob (max-width:760px){
  .ob-root .ob-ovhero{grid-template-columns:1fr;gap:18px;padding:24px 22px 22px}
  .ob-root .ob-rec-hero,.ob-root .ob-ins-hero,.ob-root .ob-del-hero,.ob-root .ob-doc-hero{padding:22px 22px 22px}
  .ob-root .ob-rec-hero h1,.ob-root .ob-rec-hero h2,.ob-root .ob-ins-hero h1,.ob-root .ob-ins-hero h2,
  .ob-root .ob-del-hero h1,.ob-root .ob-del-hero h2,.ob-root .ob-doc-hero h1,.ob-root .ob-doc-hero h2{font-size:28px!important}
  .ob-root .ob-rec-hero p,.ob-root .ob-ins-hero__copy>p,.ob-root .ob-del-hero p,.ob-root .ob-doc-hero__desc{font-size:12.5px!important}
  .ob-root .ob-ovhero__side{flex-direction:row;justify-content:flex-start;gap:18px;padding:0}
  .ob-root .ob-ovhero__ring{width:118px;height:118px;padding:8px;flex:none}
  .ob-root .ob-ovhero__ringcore strong{font-size:28px}
  .ob-root .ob-ovhero__ringcore span{font-size:8px}
  .ob-root .ob-ovhero__legend{flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;flex-wrap:nowrap}
  .ob-root .ob-ovhero__lead{font-size:12px;line-height:1.75}
  .ob-root .ob-syncbar{align-items:flex-start;flex-wrap:wrap}
  .ob-root .ob-syncbar__actions{width:100%;justify-content:flex-end}
  .ob-root .ob-main__crumbhint{display:none}
}
@container ob (max-width:640px){
  .ob-root .ob-main__inner{padding:14px 14px 48px}
  .ob-root .ob-main__bar{padding:0 14px}
  .ob-root .ob-pagehead{gap:10px 14px;margin-bottom:14px}
  .ob-root .ob-pagehead__title,.ob-root .ob-pagehead h1,.ob-root .ob-pagehead h2{font-size:25px!important}
  .ob-root .ob-pagehead__desc,.ob-root .ob-pagehead p{font-size:12px!important;line-height:1.65!important;-webkit-line-clamp:unset}
  .ob-root .ob-pagehead .ob-eyebrow{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9.5px;letter-spacing:.08em}
  .ob-root .ob-rec-hero,.ob-root .ob-ins-hero,.ob-root .ob-del-hero,.ob-root .ob-doc-hero{padding:20px 18px 20px}
  .ob-root .ob-rec-hero h1,.ob-root .ob-rec-hero h2,.ob-root .ob-ins-hero h1,.ob-root .ob-ins-hero h2,
  .ob-root .ob-del-hero h1,.ob-root .ob-del-hero h2,.ob-root .ob-doc-hero h1,.ob-root .ob-doc-hero h2{font-size:25px!important}
  .ob-root .ob-rec-hero p,.ob-root .ob-ins-hero__copy>p,.ob-root .ob-del-hero p,.ob-root .ob-doc-hero__desc{font-size:12px!important;line-height:1.68!important}
  .ob-root .ob-ovhero{border-radius:22px;padding:22px 18px 20px}
  .ob-root .ob-ovhero h1{font-size:30px;margin:10px 0 8px}
  .ob-root .ob-ovhero__actions{margin-top:15px}
  .ob-root .ob-ovhero__primary,.ob-root .ob-ovhero__ghost{height:40px;padding:0 12px;font-size:11.5px}
  .ob-root .ob-ovhero__side{gap:14px}
  .ob-root .ob-ovhero__ring{width:104px;height:104px}
  .ob-root .ob-ovhero__ring::after{display:none}
  .ob-root .ob-ovhero__legend{font-size:9.5px;gap:4px}
  .ob-root .ob-syncbar{border-radius:15px;padding:10px 10px 10px 12px;gap:8px}
  .ob-root .ob-syncbar__line{font-size:11px}
  .ob-root .ob-syncbar__meta{font-size:9.5px}
  .ob-root .ob-stats{gap:9px}
  .ob-root .ob-stat{padding:13px 12px 11px;border-radius:17px}
  .ob-root .ob-stat__value{font-size:29px}
  .ob-root .ob-stat__icon{width:28px;height:28px;border-radius:9px}
  .ob-root .ob-budget{padding:17px 16px 15px}
  .ob-root .ob-recent{padding:17px 15px 12px}
}
@container ob (max-width:430px){
  .ob-root .ob-ovhero h1{font-size:27px;letter-spacing:-.035em}
  .ob-root .ob-ovhero__kicker{font-size:8.5px;letter-spacing:.12em}
  .ob-root .ob-ovhero__side{gap:12px}
  .ob-root .ob-ovhero__ring{width:94px;height:94px}
  .ob-root .ob-ovhero__ringcore strong{font-size:25px}
  .ob-root .ob-ovhero__ringcore span{letter-spacing:.04em;font-size:7.5px}
  .ob-root .ob-ovhero__legend b{margin-left:0}
  .ob-root .ob-ovhero__primary{padding:0 11px}
  .ob-root .ob-ovhero__ghost{padding:0 10px}
  .ob-root .ob-rec-hero,.ob-root .ob-ins-hero,.ob-root .ob-del-hero,.ob-root .ob-doc-hero{padding:18px 15px 18px}
  .ob-root .ob-rec-hero h1,.ob-root .ob-rec-hero h2,.ob-root .ob-ins-hero h1,.ob-root .ob-ins-hero h2,
  .ob-root .ob-del-hero h1,.ob-root .ob-del-hero h2,.ob-root .ob-doc-hero h1,.ob-root .ob-doc-hero h2{font-size:23px!important}
  .ob-root .ob-rec-hero p,.ob-root .ob-ins-hero__copy>p,.ob-root .ob-del-hero p,.ob-root .ob-doc-hero__desc{font-size:11.5px!important}
}

/* The shell's original mobile drawer/topbar rules use single-class
   selectors; re-assert them after the desktop sizing above so a phone keeps
   its 280px drawer, 44px navigation rows and icon-only sync button. */
@container ob (max-width:900px){
  .ob-root .ob-topbar{height:58px;padding:0 12px;gap:8px}
  .ob-root .ob-topbar__brand{width:auto;flex:1;gap:8px}
  .ob-root .ob-topbar__menu{display:inline-grid}
  .ob-root .ob-topbar__search{display:none}
  .ob-root .ob-topbar__syncbtn{padding:0 9px}
  .ob-root .ob-topbar__countdown{height:auto;padding:0;border:0;background:transparent;box-shadow:none}
  .ob-root .ob-topbar__countcopy span{display:none}
  .ob-root .ob-topbar__countcopy strong{font-size:10.5px}
  .ob-root .ob-sidebar{width:min(280px,86vw);padding:14px 11px 10px}
  .ob-root .ob-nav__item{min-height:44px;padding:6px 9px}
  .ob-root .ob-nav__item--sub{min-height:44px}
  .ob-root .ob-main__bar{height:42px;padding:0 13px}
  .ob-root .ob-main__inner{padding:14px 12px 34px}
}
@container ob (max-width:640px){
  .ob-root .ob-topbar{gap:6px;padding:0 9px}
  .ob-root .ob-topbar__right{gap:5px}
  .ob-root .ob-topbar__countdown{display:none}
  .ob-root .ob-topbar__syncbtn{padding:0 8px;height:32px}
  .ob-root .ob-topbar__syncbtn span{display:none}
  .ob-root .ob-main__inner{padding:14px 12px 42px}
  /* Page-head actions get their own full-width row on phones; chips wrap
     instead of running past the card edge (the 390px recipes header). */
  .ob-root .ob-pagehead>div:first-child{flex:1 1 100%}
  .ob-root .ob-pagehead__side{max-width:100%;flex-wrap:wrap;justify-content:flex-start}
  .ob-root .ob-rec-headchips{width:100%;max-width:100%;flex-wrap:wrap;justify-content:flex-start}
  .ob-root .ob-del-headchips{max-width:100%;flex-wrap:wrap;justify-content:flex-start}
  .ob-root .ob-rec-chip,.ob-root .ob-del-chip{height:30px;padding:0 8px;font-size:10px;gap:4px}
  .ob-root .ob-rec-headchips .ob-btn--sm{height:34px}
}

/* ==========================================================================
   8. Activity tiles, language-aware micro-copy, and small-screen polish.
   ========================================================================== */
.ob-root .ob-activity-stats{gap:10px}
.ob-root .ob-activity-stat{
  flex-direction:row;align-items:center;gap:11px;min-width:140px;padding:12px 15px;
  border-radius:17px;
}
.ob-root .ob-activity-stat>div:not(.ob-activity-stat__repo){display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-root .ob-activity-stat>div:not(.ob-activity-stat__repo)>strong{font-size:23px;font-weight:750;letter-spacing:-.04em;line-height:1.12;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-root .ob-activity-stat>div:not(.ob-activity-stat__repo)>span{font-size:11px;color:var(--ob-ink-3);letter-spacing:.02em;white-space:nowrap}
.ob-root .ob-activity-stat--grow{flex-direction:row;align-items:center;gap:11px;flex:1 1 300px;min-width:260px}
.ob-root .ob-activity-stat__repo{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;flex:1;margin-top:0}
.ob-root .ob-activity-stat__repo strong{font-size:13px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink);white-space:normal;overflow-wrap:anywhere;overflow:visible;text-overflow:clip;line-height:1.35}
.ob-root .ob-activity-stat__repo span{font:500 10.5px var(--ob-mono);color:var(--ob-ink-3);white-space:normal;display:block;line-height:1.5}
.ob-root .ob-activity-stat--grow>.ob-btn{flex:none;margin-left:4px}
.ob-root .ob-activity-stat__icon{width:31px;height:31px;border-radius:10px}

/* Chinese UI: section kickers are translated by t() (which drops the English
   technical prefix from bilingual keys); only the remaining decorative Latin
   micro-labels are hidden. */
.ob-root[data-lang="zh"] .ob-stat__label em,
.ob-root[data-lang="zh"] #ob-nav-group-daily i,
.ob-root[data-lang="zh"] .ob-pagehead .ob-eyebrow{display:none!important}

@container ob (max-width:640px){
  .ob-root .ob-activity-stat{flex:1 1 calc(50% - 5px);min-width:0;padding:11px 12px;gap:9px}
  .ob-root .ob-activity-stat--grow{flex-basis:100%;flex-wrap:wrap}
  .ob-root .ob-activity-stat--grow>.ob-btn{margin-left:auto}
  .ob-root .ob-activity-stat__repo{flex:1 1 150px}
}

/* Last pass on secondary labels that were below 10px on the data pages. */
.ob-root .ob-ins-stat__index{font-size:10px}
.ob-root .ob-ins-stat__sub{font-size:10.5px}
.ob-root .ob-ins-works__meta{font-size:10px}
.ob-root .ob-ins-col--last{font-size:10px}
.ob-root .ob-ins-activation{font-size:10px}
.ob-root .ob-ins-privacy__limit{font-size:9.5px}
.ob-root .ob-doc-ring__center small{font-size:9.5px}
@container ob (max-width:640px){
  .ob-root .ob-ins-stat__index{font-size:8.5px}
  .ob-root .ob-ins-stat__sub{font-size:9.5px}
  .ob-root .ob-doc-ring__center small{font-size:8.5px}
}
/* Phones: the doctor's status is already in the title, meta and buttons; drop
   the decorative gauge so the report starts within the first screens. */
@container ob (max-width:600px){
  .ob-root .ob-doc-hero{gap:12px}
  .ob-root .ob-doc-hero__side{display:block}
  .ob-root .ob-doc-ring{display:none}
  .ob-root .ob-doc-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
}

/* ==========================================================================
   9. Review follow-up: readable phone labels, a short first screen, and the
      doctor hand-off on the delivery page.
   ========================================================================== */
/* Kickers are small caps in both locales (Chinese characters are unaffected). */
.ob-root .ob-card__kicker,.ob-root .ob-layer__kicker{text-transform:uppercase}
/* Recipe dial caption: wrap long preset names instead of clipping mid-word. */
.ob-root .ob-rec-dial__center em{
  max-width:152px;white-space:normal;line-height:1.35;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
  overflow:hidden;text-overflow:clip;
}
/* Text-only reset control mirrors the other insight actions. */
.ob-root .ob-ins-reset{color:#ffd3d8;border-color:rgba(255,155,166,.28);background:rgba(255,155,166,.09)}
.ob-root .ob-ins-reset:hover:not(:disabled){color:#fff;border-color:rgba(255,155,166,.48);background:rgba(255,155,166,.16)}

/* Phone typography floor: labels that carry meaning stay near 10px, while
   purely decorative micro-copy above them remains untouched. */
.ob-root .ob-ins-stat__index{font-size:10px}
.ob-root .ob-ins-stat__sub{font-size:10.5px}
.ob-root .ob-ins-stat__label{font-size:10.5px}
.ob-root .ob-ins-kicker{font-size:10px}
.ob-root .ob-ins-hero__meta>span{font-size:10px}
.ob-root .ob-ins-donut__center span{font-size:9.5px}
.ob-root .ob-ins-donut__center em{font-size:8.5px}
.ob-root .ob-ins-legend li{font-size:9.5px}
.ob-root .ob-ins-legend li>b{font-size:10px}
.ob-root .ob-doc-stats .ob-doc-stat span{font-size:10px;line-height:1.2}
.ob-root .ob-doc-hero__meta>span{font-size:10px}
.ob-root .ob-ovhero__kicker{font-size:9.5px}
.ob-root .ob-ovhero__ringcore span{font-size:8.5px}

/* The overall doctor verdict: hidden on desktop where the ring is visible,
   shown on phones in place of the gauge. */
.ob-root .ob-doc-verdict{display:none}

@container ob (max-width:640px){
  /* The hero copy already carries the message; drop repeated body copy and
     secondary meta on phones so the report/actions arrive sooner. */
  .ob-root .ob-ins-hero__copy>p{display:none!important}
  .ob-root .ob-doc-hero__desc{display:none!important}
  .ob-root .ob-doc-hero__meta>span:not(.is-restored){display:none!important}
  .ob-root .ob-doc-hero .ob-eyebrow{
    display:block;max-width:100%;white-space:normal;overflow:visible;text-overflow:clip;
    line-height:1.7;letter-spacing:.08em;font-size:9.5px;
  }
  .ob-root .ob-doc-hero .ob-eyebrow .ob-eyebrow__dot{display:inline-block;margin-right:6px;vertical-align:middle}
  .ob-root .ob-doc-hero .ob-eyebrow__slash{margin:0 5px}
  .ob-root .ob-ins-act{height:38px;padding:0 12px;font-size:11px}
  .ob-root .ob-ins-hero__actions{gap:6px}
}

@container ob (max-width:600px){
  .ob-root .ob-doc-verdict{
    display:inline-flex;align-items:center;flex-wrap:wrap;gap:5px 8px;
    align-self:flex-start;margin-top:12px;padding:7px 12px;border-radius:999px;
    border:1px solid rgba(255,255,255,.16);background:rgba(4,18,17,.36);
    color:#e9fff8;font-size:11px;line-height:1.2;
  }
  .ob-root .ob-doc-verdict__dot{width:7px;height:7px;border-radius:50%;background:#77e6d2;box-shadow:0 0 0 4px rgba(119,230,210,.14)}
  .ob-root .ob-doc-verdict__label{font-weight:720;letter-spacing:.01em}
  .ob-root .ob-doc-verdict strong{font-family:var(--ob-mono);font-size:13px;color:#fff}
  .ob-root .ob-doc-verdict small{font-size:10px;color:rgba(224,255,246,.72)}
  .ob-root .ob-doc-verdict[data-doc-verdict-tone="mint"] .ob-doc-verdict__dot{background:#8df0c4;box-shadow:0 0 0 4px rgba(141,240,196,.14)}
  .ob-root .ob-doc-verdict[data-doc-verdict-tone="amber"] .ob-doc-verdict__dot{background:#ffd27d;box-shadow:0 0 0 4px rgba(255,210,125,.15)}
  .ob-root .ob-doc-verdict[data-doc-verdict-tone="rose"] .ob-doc-verdict__dot{background:#ff9ba6;box-shadow:0 0 0 4px rgba(255,155,166,.16)}
}

@container ob (max-width:560px){
  /* Keep the only doctor entry point on phones. */
  .ob-root .ob-del-hero__sealcap{
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:2px;width:100%;margin-top:5px;
  }
  .ob-root .ob-del-hero__sealcap>span{display:none!important}
  .ob-root .ob-del-hero__sealcap .ob-textbtn{font-size:11.5px;padding:4px 6px}
  /* The verdict is already stamped above; avoid repeating it as a card. */
  .ob-root .ob-del-stats .ob-del-stat:first-child{display:none}
}

@container ob (max-width:430px){
  .ob-root .ob-ovhero__actions{gap:6px;margin-top:13px}
  .ob-root .ob-ovhero__primary,.ob-root .ob-ovhero__ghost{
    height:38px;padding:0 8px;font-size:10.5px;gap:5px;white-space:nowrap;
  }
  .ob-root .ob-ovhero__primary>svg:last-child{display:none}
  .ob-root .ob-ovhero__count{min-width:18px;height:18px;padding:0 4px;font-size:9px;margin-left:0}
  .ob-root .ob-ovhero__kicker{font-size:9.5px;letter-spacing:.1em}
  .ob-root .ob-ovhero__ringcore span{font-size:8.5px}
  .ob-root .ob-ins-act{height:36px;padding:0 10px;font-size:10.5px}
}

/* ==========================================================================
   10. Chinese label floor: 8px mono micro-labels read as Latin capitals;
       short Chinese labels need a little more body to stay legible.
   ========================================================================== */
.ob-root[data-lang="zh"] .ob-step__eyebrow,
.ob-root[data-lang="zh"] .ob-template__kicker{font-size:10px;letter-spacing:.06em}
.ob-root[data-lang="zh"] .ob-del-step__kicker{font-size:10.5px;letter-spacing:.06em}
.ob-root[data-lang="zh"] .ob-bridge-graph__head{font-size:9px;letter-spacing:.04em;gap:6px}
.ob-root[data-lang="zh"] .ob-bridge-node__code{font-size:9px;letter-spacing:.01em}

/* Standard Flow: keep the micro-labels readable and let Chinese labels carry the node. */
.ob-root .ob-node__kind{text-transform:uppercase;letter-spacing:.06em}
.ob-root[data-lang="zh"] .ob-flow-colhead small{display:none}
.ob-root[data-lang="zh"] .ob-slider__head label em{display:none}
`;
