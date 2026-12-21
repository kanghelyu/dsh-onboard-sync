// 同频 Onboard Sync — 详情抽屉、命令面板、Toast 与响应式外壳.

export const overlays = String.raw`
/* ============================================================
   DETAIL DRAWER
   ============================================================ */
.ob-drawer-layer{position:absolute;inset:0;z-index:120;display:flex;justify-content:flex-end;background:rgba(2,7,14,.58);backdrop-filter:blur(6px);animation:ob-fade .18s ease both}
.ob-root[data-theme="light"] .ob-drawer-layer{background:rgba(18,36,54,.34)}
.ob-drawer{position:relative;width:min(560px,100%);height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,var(--ob-panel-solid),color-mix(in srgb,var(--ob-panel-solid) 94%,var(--ob-bg-2)));border-left:1px solid var(--ob-border-2);box-shadow:-36px 0 90px -30px rgba(0,0,0,.8);animation:ob-slide-in .3s cubic-bezier(.2,.8,.2,1) both;overflow:hidden}
.ob-drawer__hero{position:relative;flex:none;padding:18px 20px 15px;border-bottom:1px solid var(--ob-border);background:radial-gradient(440px 200px at 88% -20%,var(--ob-cyan-soft),transparent 70%),radial-gradient(320px 180px at 0% 110%,var(--ob-mint-soft),transparent 75%);overflow:hidden}
.ob-drawer__hero::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,var(--ob-grid-line) 1px,transparent 1.2px);background-size:18px 18px;mask-image:linear-gradient(120deg,#000,transparent 72%);-webkit-mask-image:linear-gradient(120deg,#000,transparent 72%);z-index:0}
.ob-drawer__hero>*{position:relative;z-index:1}
.ob-drawer__topline{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:9px}
.ob-drawer__badges{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
.ob-drawer__close{flex:none;background:var(--ob-input);border:1px solid var(--ob-border)}
.ob-drawer__title{margin:0 0 5px;font-size:21px;font-weight:760;letter-spacing:-.03em;line-height:1.3;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-drawer__summary{margin:0 0 11px;font-size:11px;line-height:1.75;color:var(--ob-ink-2);max-width:480px}
.ob-drawer__rule{position:relative;padding:10px 12px 10px 13px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent);background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint-soft) 70%,transparent),color-mix(in srgb,var(--ob-input) 72%,transparent));margin-bottom:11px}
.ob-drawer__rulelabel{display:inline-flex;align-items:center;gap:4px;font:650 10px var(--ob-mono);letter-spacing:.1em;color:var(--ob-mint);margin-bottom:4px;text-transform:uppercase}
.ob-drawer__rule p{margin:0;font-size:12px;line-height:1.75;font-weight:550;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-drawer__meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;margin:0}
.ob-drawer__meta>div{min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-drawer__meta dt{font-size:10px;letter-spacing:.04em;color:var(--ob-ink-4);text-transform:uppercase;font-weight:600}
.ob-drawer__meta dd{margin:0;font-size:10px;line-height:1.5;color:var(--ob-ink-2);font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-drawer__body{flex:1;min-height:0;overflow-y:auto;padding:15px 20px 22px;display:flex;flex-direction:column;gap:14px;scrollbar-width:thin}
.ob-drawer__controls{padding:12px 13px 11px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-input);display:flex;flex-direction:column;gap:10px}
.ob-drawer__ctrlrow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ob-drawer__ctrlcopy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.ob-drawer__ctrlcopy strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.5;display:flex;align-items:center;gap:4px}
.ob-drawer__ctrlcopy span{font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:350px}
.ob-drawer__ctrlrow .ob-toggle,.ob-drawer__ctrlrow .ob-seg{flex:none}
.ob-drawer__ctrlfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:9px;border-top:1px dashed var(--ob-border)}
.ob-drawer__ctrlnote{display:inline-flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.6;color:var(--ob-ink-3);flex:1 1 220px}
.ob-drawer__ctrlnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-ink-4)}
.ob-drawer__section{display:flex;flex-direction:column;gap:8px;min-width:0}
.ob-drawer__section>h4{display:flex;align-items:center;gap:5px;margin:0;font-size:10px;font-weight:650;letter-spacing:.01em;color:var(--ob-ink);line-height:1.5}
.ob-drawer__section>h4 .ob-icon{color:var(--ob-ink-3)}
.ob-drawer__tags{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-drawer__tags--row{padding-top:2px}
.ob-wscode{font:500 10px/1.55 var(--ob-mono);color:var(--ob-cyan);background:var(--ob-cyan-soft);border:1px solid color-mix(in srgb,var(--ob-cyan) 22%,transparent);border-radius:6px;padding:3px 6px;overflow-wrap:anywhere}
.ob-drawer__checks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.ob-drawer__checks li{display:flex;align-items:flex-start;gap:7px;padding:7px 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-drawer__checks li>span{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-mint);font:650 10px var(--ob-mono);flex:none;margin-top:1px}
.ob-drawer__checks li>p{margin:0;font-size:10px;line-height:1.72;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-drawer__md{padding:13px 14px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-input);min-width:0}
.ob-drawer__md .ob-md__p,.ob-drawer__md .ob-md__list,.ob-drawer__md .ob-md__quote{font-size:11px;line-height:1.85;color:var(--ob-ink-2)}
.ob-drawer__md .ob-md__h{color:var(--ob-ink)}
.ob-drawer__md .ob-md__pre{background:var(--ob-panel-2);border:1px solid var(--ob-border)}
.ob-drawer__empty{margin:0;font-size:10px;line-height:1.7;color:var(--ob-ink-3)}
.ob-drawer__source{display:flex;flex-direction:column;gap:9px;padding-top:12px;border-top:1px dashed var(--ob-border)}
.ob-drawer__sourceinfo{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-3)}
.ob-drawer__sourcelabel{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;color:var(--ob-ink-3)}
.ob-drawer__sourceinfo code{font:500 10px var(--ob-mono);color:var(--ob-ink-2);background:var(--ob-panel-2);border:1px solid var(--ob-border);padding:2px 5px;border-radius:5px;overflow-wrap:anywhere}
.ob-drawer__fingerprint{font:500 10px var(--ob-mono);color:var(--ob-ink-4);margin-left:auto;white-space:nowrap}
.ob-drawer__sourceactions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}

/* ============================================================
   COMMAND PALETTE
   ============================================================ */
.ob-cmd-layer{position:absolute;inset:0;z-index:140;display:flex;align-items:flex-start;justify-content:center;padding:9vh 16px 24px;background:rgba(2,7,14,.62);backdrop-filter:blur(8px);animation:ob-fade .15s ease both}
.ob-root[data-theme="light"] .ob-cmd-layer{background:rgba(18,36,54,.32)}
.ob-cmd{width:min(620px,100%);max-height:min(560px,78vh);display:flex;flex-direction:column;border-radius:18px;border:1px solid var(--ob-border-2);background:var(--ob-panel-solid);box-shadow:0 40px 100px -26px rgba(0,0,0,.9),0 0 0 1px rgba(0,0,0,.2),inset 0 1px 0 var(--ob-sheen);overflow:hidden;animation:ob-pop-in .22s cubic-bezier(.2,.85,.3,1) both}
.ob-cmd__search{display:flex;align-items:center;gap:9px;padding:11px 13px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,var(--ob-hover),transparent);flex:none}
.ob-cmd__searchicon{display:inline-flex;color:var(--ob-mint);flex:none}
.ob-cmd__input{flex:1;min-width:0;height:34px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:550 14px var(--ob-font);letter-spacing:-.01em}
.ob-cmd__input::placeholder{color:var(--ob-ink-4);font-weight:450;font-size:12.5px}
.ob-cmd__list{flex:1;min-height:0;overflow-y:auto;padding:7px 7px 5px;scrollbar-width:thin}
.ob-cmd__group{display:flex;align-items:center;gap:7px;padding:8px 8px 5px;font:650 10px var(--ob-mono);letter-spacing:.11em;color:var(--ob-ink-4);text-transform:uppercase}
.ob-cmd__group i{flex:1;height:1px;background:linear-gradient(90deg,var(--ob-border),transparent)}
.ob-cmd__item{position:relative;display:flex;align-items:center;gap:9px;width:100%;padding:7px 8px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ob-ink);text-align:left;cursor:pointer;min-width:0;transition:background .1s ease,border-color .1s ease}
.ob-cmd__item.is-active{background:var(--ob-panel-3);border-color:var(--ob-border-2);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-cmd__item.is-mint.is-active{background:color-mix(in srgb,var(--ob-mint-soft) 62%,var(--ob-panel-2))}
.ob-cmd__item.is-cyan.is-active{background:color-mix(in srgb,var(--ob-cyan-soft) 62%,var(--ob-panel-2))}
.ob-cmd__item.is-amber.is-active{background:color-mix(in srgb,var(--ob-amber-soft) 62%,var(--ob-panel-2))}
.ob-cmd__itemicon{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-2);flex:none}
.ob-cmd__itemicon--mint{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-cmd__itemicon--cyan{background:var(--ob-cyan-soft);color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-cmd__itemicon--amber{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-cmd__itemcopy{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-cmd__itemcopy strong{font-size:11.5px;font-weight:650;color:var(--ob-ink);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-cmd__itemcopy>span{font-size:10px;line-height:1.55;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-cmd__itemmeta{font-size:10px;color:var(--ob-ink-3);flex:none;white-space:nowrap;border:1px solid var(--ob-border);background:var(--ob-input);padding:2px 5px;border-radius:5px;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.ob-cmd__enter{display:inline-flex;color:var(--ob-ink-4);flex:none;opacity:0;transition:opacity .1s ease}
.ob-cmd__item.is-active .ob-cmd__enter{opacity:1;color:var(--ob-ink-2)}
.ob-cmd__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:38px 18px;gap:4px}
.ob-cmd__empty>span{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3);margin-bottom:4px}
.ob-cmd__empty strong{font-size:12px;font-weight:650;color:var(--ob-ink)}
.ob-cmd__empty p{margin:0;font-size:10px;line-height:1.65;color:var(--ob-ink-3);max-width:320px}
.ob-cmd__foot{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:9px 13px;border-top:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 55%,transparent);font-size:10px;color:var(--ob-ink-3);flex:none}
.ob-cmd__foot>span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.ob-cmd__footbrand{margin-left:auto;color:var(--ob-ink-3)}
.ob-cmd__footbrand .ob-icon{color:var(--ob-mint)}

/* ============================================================
   TOASTS
   ============================================================ */
.ob-toasts{position:absolute;right:16px;bottom:16px;z-index:160;display:flex;flex-direction:column;gap:7px;align-items:flex-end;pointer-events:none;max-width:min(380px,calc(100% - 24px))}
.ob-toasts[hidden]{display:none}
.ob-toast{pointer-events:auto;display:flex;align-items:flex-start;gap:8px;width:100%;padding:10px 10px 10px 11px;border-radius:12px;border:1px solid var(--ob-border-2);background:var(--ob-panel-solid);box-shadow:0 22px 50px -18px rgba(0,0,0,.82),inset 0 1px 0 var(--ob-sheen);animation:ob-toast-in .28s cubic-bezier(.2,.85,.3,1) both}
.ob-toast--success{border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border-2))}
.ob-toast--error{border-color:color-mix(in srgb,var(--ob-rose) 40%,var(--ob-border-2))}
.ob-toast--info{border-color:color-mix(in srgb,var(--ob-cyan) 32%,var(--ob-border-2))}
.ob-toast__icon{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;flex:none;background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-toast--success .ob-toast__icon{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-toast--error .ob-toast__icon{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-toast--info .ob-toast__icon{background:var(--ob-cyan-soft);color:var(--ob-cyan)}
.ob-toast__body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;padding-top:1px}
.ob-toast__body strong{font-size:10.5px;font-weight:650;color:var(--ob-ink);line-height:1.45;overflow-wrap:anywhere}
.ob-toast__body p{margin:0;font-size:10px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-toast__close{display:inline-grid;place-items:center;width:22px;height:22px;border:0;border-radius:6px;background:transparent;color:var(--ob-ink-3);cursor:pointer;flex:none}
.ob-toast__close:hover{background:var(--ob-hover);color:var(--ob-ink)}

/* ============================================================
   RESPONSIVE SHELL
   ============================================================ */
@container ob (max-width:1180px){
  .ob-topbar__search{width:34px;padding:0;justify-content:center;gap:0}
  .ob-topbar__search>span,.ob-topbar__search .ob-kbd{display:none}
  .ob-repochip__copy strong{max-width:200px}
}
@container ob (max-width:1080px){
  .ob-sidebar{width:214px}
  .ob-topbar{gap:10px;padding:0 16px}
  .ob-topbar__brand{width:190px}
  .ob-repochip .ob-statuspill{display:none}
  .ob-repochip__copy strong{max-width:180px}
  .ob-main__bar{padding:0 18px}
  .ob-main__inner{padding:18px 18px 30px;gap:13px}
}
@container ob (max-width:900px){
  .ob-topbar{height:58px;padding:0 12px;gap:8px}
  .ob-topbar__menu{display:inline-grid}
  .ob-topbar__brand{width:auto;flex:1;gap:8px}
  .ob-topbar__brandtext{display:none}
  .ob-topbar__context{display:none}
  .ob-topbar__search{display:none}
  .ob-topbar__syncbtn{padding:0 9px}
  .ob-topbar__countdown{padding:0}
  .ob-topbar__countcopy span{display:none}
  .ob-topbar__countcopy strong{font-size:10.5px}
  .ob-sidebar{position:absolute;left:0;top:0;bottom:0;z-index:100;width:min(280px,86vw);transform:translateX(-102%);transition:transform .26s cubic-bezier(.2,.8,.2,1);box-shadow:30px 0 70px -30px rgba(0,0,0,.85);background:var(--ob-panel-solid)}
  .ob-sidebar.is-open{transform:translateX(0)}
  .ob-sidebar__mobilehead{display:flex}
  .ob-nav{gap:9px}
  .ob-nav__item{min-height:46px;padding:7px 9px}
  .ob-nav__copy strong{font-size:13px}
  .ob-nav__copy small{font-size:11px}
  .ob-nav__group{gap:2px}
  .ob-scrim{display:block;position:absolute;inset:0;z-index:90;background:rgba(2,7,14,.56);backdrop-filter:blur(4px);animation:ob-fade .18s ease both}
  .ob-root[data-theme="light"] .ob-scrim{background:rgba(18,36,54,.3)}
  .ob-main__bar{padding:0 13px;height:42px}
  .ob-main__crumbing{min-width:0}
  .ob-main__inner{padding:14px 12px 26px;gap:12px}
  .ob-hero{grid-template-columns:1fr;padding:22px 18px 20px;min-height:0;border-radius:20px;gap:4px}
  .ob-hero__art{order:-1;margin-bottom:-8px}
  .ob-orbit{transform:scale(.82);transform-origin:center;margin:-18px 0}
  .ob-hero h1{font-size:clamp(28px,7vw,38px)}
  .ob-ov-grid,.ob-ov-grid--lower{grid-template-columns:1fr}
  .ob-flow-summary{grid-template-columns:1fr}
  .ob-drawer{width:min(520px,100%)}
  .ob-drawer__meta{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-toasts{right:10px;bottom:10px;left:10px;max-width:none;align-items:stretch}
}
@container ob (max-width:640px){
  .ob-topbar{gap:6px;padding:0 9px}
  .ob-topbar__right{gap:5px}
  .ob-topbar__countdown{display:none}
  .ob-topbar__syncbtn{padding:0 8px;height:32px}
  .ob-topbar__syncbtn span{display:none}
  .ob-toolbar{gap:7px}
  .ob-search{flex-basis:100%}
  .ob-pagehead{margin-bottom:2px}
  .ob-pagehead h1{font-size:23px}
  .ob-pagehead__count strong{font-size:32px}
  .ob-cmd-layer{padding:6vh 8px 16px}
  .ob-cmd{max-height:84vh;border-radius:16px}
  .ob-cmd__itemmeta{display:none}
  .ob-cmd__footbrand{display:none}
  .ob-drawer__body{padding:12px 14px 20px}
  .ob-drawer__hero{padding:15px 14px 13px}
  .ob-drawer__title{font-size:18px}
  .ob-drawer__meta{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-layer__head{gap:7px}
  .ob-layer__counter{padding:4px 7px}
  .ob-flow .ob-toolbelt{grid-template-columns:1fr 1fr}
  .ob-demandrow__meta code{display:none}
  .ob-activity-card{padding:12px 11px}
}
@media (prefers-reduced-motion:reduce){
  .ob-root *,.ob-root *::before,.ob-root *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
`;
