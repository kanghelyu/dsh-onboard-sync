// 同频 Onboard Sync — core tokens, chrome and primitives.
// Everything is scoped under .ob-root so it can never leak into DSH's own UI.

export const core = String.raw`
/* ---------- immersive mount ---------- */
[data-conversation-scroll][data-onboard-sync-immersive="true"]{--dsh-composer-height:0px!important;overflow:hidden!important}
[data-conversation-scroll][data-onboard-sync-immersive="true"]>[data-composer-seat]{display:none!important}
[data-conversation-scroll][data-onboard-sync-immersive="true"]>:not([data-composer-seat]){flex:1 1 0;min-height:0;height:100%}
.ob-view-host{width:100%;height:100%;min-height:0;display:flex;overflow:hidden}

/* ---------- tokens ---------- */
.ob-root{
  --ob-bg:#060b12;
  --ob-bg-2:#0a1220;
  --ob-panel:rgba(14,23,38,.76);
  --ob-panel-solid:#0e1828;
  --ob-panel-2:rgba(21,33,52,.72);
  --ob-panel-3:rgba(30,47,72,.62);
  --ob-sidebar:rgba(8,14,24,.9);
  --ob-glass:rgba(8,14,25,.78);
  --ob-input:rgba(7,12,21,.7);
  --ob-border:rgba(158,182,214,.12);
  --ob-border-2:rgba(158,182,214,.2);
  --ob-border-strong:rgba(190,216,244,.36);
  --ob-ink:#eef5ff;
  --ob-ink-2:#a4b6cc;
  --ob-ink-3:#90a4bb;
  --ob-ink-4:#8498b0;
  --ob-mint:#6ff2d2;
  --ob-mint-2:#2dd4bf;
  --ob-mint-soft:rgba(75,231,199,.12);
  --ob-cyan:#77ddff;
  --ob-cyan-2:#38bdf8;
  --ob-cyan-soft:rgba(88,214,255,.12);
  --ob-amber:#ffd166;
  --ob-amber-2:#f5b942;
  --ob-amber-soft:rgba(255,205,100,.12);
  --ob-rose:#ff8a9d;
  --ob-rose-2:#fb7185;
  --ob-rose-soft:rgba(255,125,148,.12);
  --ob-violet:#c0adff;
  --ob-violet-2:#9d84ff;
  --ob-violet-soft:rgba(180,160,255,.12);
  --ob-on-mint:#04241d;
  --ob-on-dark:#061019;
  --ob-track:rgba(158,182,214,.13);
  --ob-hover:rgba(158,182,214,.08);
  --ob-sheen:rgba(255,255,255,.055);
  --ob-card-shadow:0 24px 54px -34px rgba(0,0,0,.86);
  --ob-float-shadow:0 34px 90px -24px rgba(0,0,0,.72);
  --ob-aurora-o:.9;
  --ob-grid-line:rgba(160,200,240,.045);
  --ob-radius:20px;
  --ob-radius-sm:14px;
  --ob-font:"Inter","Segoe UI Variable Display","Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --ob-mono:"JetBrains Mono","Cascadia Code","SFMono-Regular",Consolas,"Liberation Mono",monospace;
  --ob-hero-ink:#f4faff;
  --ob-hero-ink-2:rgba(230,244,255,.86);
  --ob-hero-ink-3:rgba(214,234,252,.76);
  position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;
  container-type:inline-size;container-name:ob;
  background:
    radial-gradient(1100px 600px at 78% -10%,rgba(48,196,180,.09),transparent 62%),
    radial-gradient(900px 600px at 5% 108%,rgba(72,128,255,.1),transparent 64%),
    var(--ob-bg);
  color:var(--ob-ink);font-family:var(--ob-font);font-size:13px;line-height:1.55;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
  isolation:isolate;
}
.ob-root[data-theme="light"]{
  --ob-bg:#f2f6fa;
  --ob-bg-2:#e8eff5;
  --ob-panel:rgba(255,255,255,.8);
  --ob-panel-solid:#ffffff;
  --ob-panel-2:rgba(241,246,250,.92);
  --ob-panel-3:rgba(231,240,247,.92);
  --ob-sidebar:rgba(255,255,255,.82);
  --ob-glass:rgba(255,255,255,.82);
  --ob-input:rgba(255,255,255,.9);
  --ob-border:rgba(15,40,64,.09);
  --ob-border-2:rgba(15,40,64,.14);
  --ob-border-strong:rgba(15,40,64,.26);
  --ob-ink:#102436;
  --ob-ink-2:#40546a;
  --ob-ink-3:#4e6277;
  --ob-ink-4:#5a6e82;
  --ob-mint:#087a6c;
  --ob-mint-2:#076b5f;
  --ob-mint-soft:rgba(13,157,137,.1);
  --ob-cyan:#0a6f9c;
  --ob-cyan-2:#085c82;
  --ob-cyan-soft:rgba(12,136,187,.09);
  --ob-amber:#8a5a00;
  --ob-amber-2:#734a00;
  --ob-amber-soft:rgba(180,122,11,.1);
  --ob-rose:#b62f49;
  --ob-rose-2:#9a243b;
  --ob-rose-soft:rgba(212,67,92,.09);
  --ob-violet:#5c44c7;
  --ob-violet-2:#4933ad;
  --ob-violet-soft:rgba(106,80,216,.09);
  --ob-on-mint:#f2fffb;
  --ob-on-dark:#f4faff;
  --ob-track:rgba(15,40,64,.09);
  --ob-hover:rgba(15,40,64,.045);
  --ob-sheen:rgba(255,255,255,.8);
  --ob-card-shadow:0 22px 48px -34px rgba(23,52,80,.34);
  --ob-float-shadow:0 34px 80px -28px rgba(23,52,80,.36);
  --ob-aurora-o:.55;
  --ob-grid-line:rgba(20,60,90,.05);
  background:
    radial-gradient(1100px 600px at 80% -12%,rgba(19,166,148,.1),transparent 62%),
    radial-gradient(900px 600px at 0% 108%,rgba(56,132,220,.1),transparent 64%),
    var(--ob-bg);
}
.ob-root *,.ob-root *::before,.ob-root *::after{box-sizing:border-box}
.ob-root button,.ob-root input,.ob-root select,.ob-root textarea{font:inherit;color:inherit}
.ob-root button{cursor:pointer}
.ob-root button:disabled{cursor:not-allowed}
.ob-root a{color:inherit;text-decoration:none}
.ob-root h1,.ob-root h2,.ob-root h3,.ob-root h4,.ob-root p,.ob-root dl,.ob-root dd,.ob-root dt,.ob-root ul,.ob-root ol{margin:0}
.ob-root ul,.ob-root ol{padding:0;list-style:none}
.ob-root code,.ob-root pre{font-family:var(--ob-mono)}
.ob-root ::selection{background:color-mix(in srgb,var(--ob-mint) 32%,transparent);color:var(--ob-ink)}
.ob-root :focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px;border-radius:8px}
.ob-root ::-webkit-scrollbar{width:9px;height:9px}
.ob-root ::-webkit-scrollbar-track{background:transparent}
.ob-root ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ob-ink-3) 42%,transparent);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.ob-root ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--ob-ink-2) 60%,transparent);border:2px solid transparent;background-clip:padding-box}
.ob-mono{font-family:var(--ob-mono);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.ob-icon{flex:none;display:block}
.ob-spin{animation:ob-spin 1.05s linear infinite}
.ob-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ob-ink-3);flex:none}
.ob-dot--mint{background:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-dot--cyan{background:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-dot--amber{background:var(--ob-amber);box-shadow:0 0 8px color-mix(in srgb,var(--ob-amber) 65%,transparent)}
.ob-dot--rose,.ob-dot--red{background:var(--ob-rose);box-shadow:0 0 8px color-mix(in srgb,var(--ob-rose) 65%,transparent)}
.ob-dot--violet{background:var(--ob-violet);box-shadow:0 0 8px color-mix(in srgb,var(--ob-violet) 65%,transparent)}
.ob-dot--neutral{background:var(--ob-ink-3)}

/* ---------- animations ---------- */
@keyframes ob-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes ob-spin{to{transform:rotate(360deg)}}
@keyframes ob-pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 color-mix(in srgb,currentColor 55%,transparent)}50%{opacity:.65;box-shadow:0 0 0 4px transparent}}
@keyframes ob-shimmer{0%{background-position:-420px 0}100%{background-position:420px 0}}
@keyframes ob-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes ob-drift-a{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-70px,50px,0) scale(1.12)}}
@keyframes ob-drift-b{0%{transform:translate3d(0,0,0) scale(1.05)}100%{transform:translate3d(60px,-40px,0) scale(.95)}}
@keyframes ob-drift-c{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(30px,60px,0)}}
@keyframes ob-orbit{to{transform:rotate(360deg)}}
@keyframes ob-orbit-rev{to{transform:rotate(-360deg)}}
@keyframes ob-glow{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes ob-scan{0%{transform:translateX(-120%)}100%{transform:translateX(260%)}}
@keyframes ob-toast-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ob-pop{from{opacity:0;transform:translateY(14px) scale(.975)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes ob-drawer-in{from{opacity:0;transform:translateX(42px)}to{opacity:1;transform:translateX(0)}}
@keyframes ob-fade{from{opacity:0}to{opacity:1}}
@keyframes ob-bootbar{0%{transform:translateX(-100%)}55%{transform:translateX(30%)}100%{transform:translateX(115%)}}

/* ---------- aurora backdrop ---------- */
.ob-aurora{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;opacity:var(--ob-aurora-o)}
.ob-aurora i{position:absolute;display:block;border-radius:50%;filter:blur(90px);will-change:transform}
.ob-aurora i:nth-child(1){width:520px;height:380px;left:-140px;top:-150px;background:radial-gradient(closest-side,rgba(48,220,190,.3),transparent);animation:ob-drift-a 22s ease-in-out infinite alternate}
.ob-aurora i:nth-child(2){width:560px;height:420px;right:-160px;top:4%;background:radial-gradient(closest-side,rgba(64,168,255,.24),transparent);animation:ob-drift-b 26s ease-in-out infinite alternate}
.ob-aurora i:nth-child(3){width:460px;height:360px;left:36%;bottom:-220px;background:radial-gradient(closest-side,rgba(150,110,255,.18),transparent);animation:ob-drift-c 30s ease-in-out infinite alternate}
.ob-root[data-theme="light"] .ob-aurora i{filter:blur(110px)}

/* ---------- boot & fatal ---------- */
.ob-root.ob-boot{align-items:center;justify-content:center;padding:28px}
.ob-boot__grid{position:absolute;inset:0;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(circle at 50% 46%,#000 0,transparent 72%);pointer-events:none}
.ob-boot__card{position:relative;z-index:2;width:min(390px,100%);padding:34px 34px 28px;border-radius:26px;border:1px solid var(--ob-border-2);background:var(--ob-glass);backdrop-filter:blur(26px) saturate(1.3);box-shadow:var(--ob-float-shadow),inset 0 1px 0 rgba(255,255,255,.08);text-align:center;animation:ob-pop .5s cubic-bezier(.2,.8,.2,1) both}
.ob-boot__mark{display:inline-flex;margin-bottom:16px;filter:drop-shadow(0 14px 30px rgba(80,220,200,.3));animation:ob-float 4.2s ease-in-out infinite}
.ob-boot__title{font-size:24px;font-weight:760;letter-spacing:-.02em}
.ob-boot__title span{font-size:13px;font-weight:550;color:var(--ob-ink-3);letter-spacing:.08em;margin-left:6px}
.ob-boot__sub{margin-top:7px;color:var(--ob-ink-3);font-size:12px}
.ob-boot__bar{height:3px;border-radius:99px;background:var(--ob-track);overflow:hidden;margin:24px 6px 14px;position:relative}
.ob-boot__bar span{position:absolute;inset:0;width:42%;border-radius:99px;background:linear-gradient(90deg,transparent,var(--ob-mint),var(--ob-cyan),transparent);animation:ob-bootbar 1.6s cubic-bezier(.45,.05,.55,.95) infinite}
.ob-boot__ticks{display:flex;justify-content:center;gap:6px}
.ob-boot__ticks i{width:16px;height:3px;border-radius:99px;background:var(--ob-track)}
.ob-boot__ticks i:nth-child(1),.ob-boot__ticks i:nth-child(3){background:color-mix(in srgb,var(--ob-mint) 45%,transparent)}
.ob-fatal{position:relative;z-index:2;width:min(560px,100%);padding:30px;border-radius:24px;border:1px solid color-mix(in srgb,var(--ob-rose) 26%,var(--ob-border));background:var(--ob-glass);backdrop-filter:blur(24px);box-shadow:var(--ob-float-shadow);text-align:center}
.ob-fatal__icon{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:16px;background:var(--ob-rose-soft);color:var(--ob-rose);border:1px solid color-mix(in srgb,var(--ob-rose) 28%,transparent);margin-bottom:14px}
.ob-fatal h2{font-size:20px;letter-spacing:-.02em}
.ob-fatal p{color:var(--ob-ink-2);margin-top:8px;font-size:12.5px;line-height:1.7}
.ob-fatal__detail{margin-top:16px;display:flex;gap:8px;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:10px;background:var(--ob-input);border:1px solid var(--ob-border);font:11px/1.65 var(--ob-mono);color:var(--ob-ink-2);word-break:break-word}
.ob-fatal__detail .ob-icon{margin-top:3px;color:var(--ob-ink-3)}
.ob-fatal__actions{margin-top:20px;display:flex;justify-content:center;gap:9px;flex-wrap:wrap}

/* ---------- buttons ---------- */
.ob-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:36px;padding:0 14px;border-radius:11px;border:1px solid var(--ob-border-2);background:var(--ob-panel-2);color:var(--ob-ink);font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;letter-spacing:.005em;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease,color .16s ease;user-select:none}
.ob-btn:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-btn:active{transform:translateY(0) scale(.985)}
.ob-btn:disabled{opacity:.46;transform:none;box-shadow:none}
.ob-btn--sm{height:31px;padding:0 11px;border-radius:9px;font-size:11.5px;gap:5px}
.ob-btn--lg{height:46px;padding:0 20px;border-radius:14px;font-size:13px;gap:8px}
.ob-btn--primary,.ob-btn--mint{border-color:transparent;background:linear-gradient(135deg,#a7f7c8 0%,#6ff2d2 42%,#55d9ff 100%);color:#04231d;box-shadow:0 10px 26px -12px rgba(86,225,205,.7),inset 0 1px 0 rgba(255,255,255,.5);font-weight:700}
.ob-btn--primary:hover,.ob-btn--mint:hover{border-color:transparent;background:linear-gradient(135deg,#bcffd8 0%,#86f8dc 42%,#70e3ff 100%);box-shadow:0 14px 30px -12px rgba(86,225,205,.82),inset 0 1px 0 rgba(255,255,255,.55);transform:translateY(-1px)}
.ob-btn--dark{border-color:transparent;background:var(--ob-ink);color:var(--ob-bg);font-weight:700;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}
.ob-btn--dark:hover{background:var(--ob-ink);border-color:transparent;filter:brightness(1.06)}
.ob-root[data-theme="light"] .ob-btn--dark{background:#132b40;color:#f4faff}
.ob-btn--outline{background:transparent;border-color:var(--ob-border-2);color:var(--ob-ink)}
.ob-btn--outline:hover{background:var(--ob-panel-3);border-color:var(--ob-border-strong)}
.ob-btn--ghost{background:transparent;border-color:transparent;color:var(--ob-ink-2)}
.ob-btn--ghost:hover{background:var(--ob-hover);border-color:transparent;color:var(--ob-ink)}
.ob-btn--ghostlight{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16);color:#eaf6ff}
.ob-btn--ghostlight:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.28);color:#fff}
.ob-btn--danger{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);color:var(--ob-rose-2)}
.ob-root[data-theme="light"] .ob-btn--danger{color:var(--ob-rose-2)}
.ob-btn--danger:hover{background:color-mix(in srgb,var(--ob-rose) 22%,transparent);border-color:color-mix(in srgb,var(--ob-rose) 55%,transparent);color:var(--ob-rose-2)}
.ob-btn.is-loading{cursor:progress}
.ob-btn__spinner{width:13px;height:13px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:ob-spin .8s linear infinite}
.ob-iconbtn{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);transition:background .15s ease,color .15s ease,border-color .15s ease}
.ob-iconbtn:hover{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border)}
.ob-linkbtn{display:inline-flex;align-items:center;gap:5px;padding:5px 8px;margin:-5px -8px -5px 0;border:0;border-radius:8px;background:transparent;color:var(--ob-mint);font-size:11.5px;font-weight:650;transition:background .15s ease,color .15s ease,gap .15s ease}
.ob-linkbtn:hover{background:var(--ob-mint-soft);gap:8px}
.ob-textbtn{border:0;background:transparent;padding:3px 4px;border-radius:6px;color:var(--ob-mint);font-size:11.5px;font-weight:600;transition:background .15s ease,color .15s ease}
.ob-textbtn:hover{background:var(--ob-mint-soft)}
.ob-textbtn:disabled{opacity:.45}
.ob-copy{display:inline-flex;align-items:center;gap:5px;flex:none;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);height:28px;padding:0 9px;border-radius:8px;font-size:11px;font-weight:600;transition:all .15s ease}
.ob-copy:hover{color:var(--ob-ink);border-color:var(--ob-border-strong);background:var(--ob-panel-3)}
.ob-copy.is-icon{width:28px;padding:0;justify-content:center}
.ob-copy.is-copied{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);background:var(--ob-mint-soft)}

/* ---------- topbar ---------- */
.ob-topbar{position:relative;z-index:40;flex:none;height:66px;display:flex;align-items:center;gap:16px;padding:0 22px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-bg) 72%,transparent);backdrop-filter:blur(24px) saturate(1.35);-webkit-backdrop-filter:blur(24px) saturate(1.35)}
.ob-topbar__brand{display:flex;align-items:center;gap:11px;flex:none;width:232px;min-width:0}
.ob-brandmark{flex:none;border-radius:12px;filter:drop-shadow(0 8px 18px rgba(64,204,190,.24))}
.ob-topbar__brandtext{min-width:0}
.ob-topbar__name{font-size:16px;font-weight:760;letter-spacing:-.02em;line-height:1.15;white-space:nowrap}
.ob-topbar__name span{font-size:10.5px;font-weight:600;letter-spacing:.07em;color:var(--ob-ink-3);margin-left:4px;text-transform:uppercase}
.ob-topbar__tagline{margin-top:3px;font-size:10px;font-weight:700;letter-spacing:.26em;color:var(--ob-ink-3);opacity:.82}
.ob-topbar__menu{display:none}
.ob-topbar__context{min-width:0;flex:1 1 auto;display:flex;justify-content:flex-start}
.ob-repochip{display:inline-flex;align-items:center;gap:9px;min-width:0;max-width:100%;padding:5px 8px 5px 6px;border:1px solid var(--ob-border);border-radius:14px;background:var(--ob-panel);transition:border-color .16s ease,background .16s ease;text-align:left}
.ob-repochip:hover{border-color:var(--ob-border-2);background:var(--ob-panel-2)}
.ob-repochip__avatar{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:linear-gradient(140deg,#a7f7c8,#55d9ff 58%,#9d84ff);color:#06231f;font-size:12px;font-weight:800;text-transform:uppercase;box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}
.ob-repochip__copy{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.ob-repochip__copy strong{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}
.ob-repochip__copy strong i{color:var(--ob-ink-3);font-style:normal;margin:0 1px;font-weight:500}
.ob-repochip__copy small{display:inline-flex;align-items:center;gap:3px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-repochip .ob-statuspill{margin-left:2px;flex:none}
.ob-topbar__right{margin-left:auto;display:flex;align-items:center;gap:9px;flex:none}
.ob-topbar__countdown{display:flex;align-items:center;gap:8px;padding:0 4px;min-width:0}
.ob-topbar__ringicon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-mint);width:24px;height:24px}
.ob-topbar__countcopy{display:flex;flex-direction:column;line-height:1.25;white-space:nowrap}
.ob-topbar__countcopy span{font-size:10px;letter-spacing:.06em;color:var(--ob-ink-3);font-weight:600;text-transform:uppercase}
.ob-topbar__countcopy strong{font-size:12px;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:.01em}
.ob-topbar__syncbtn{height:34px;padding:0 12px;border-radius:10px}
.ob-topbar__search{display:inline-flex;align-items:center;gap:7px;height:34px;width:170px;padding:0 8px 0 10px;border:1px solid var(--ob-border);border-radius:10px;background:var(--ob-panel);color:var(--ob-ink-3);font-size:11.5px;transition:border-color .16s ease,background .16s ease,color .16s ease}
.ob-topbar__search:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-topbar__search .ob-kbd{margin-left:auto}
.ob-offlinebar{flex:none;position:relative;z-index:35;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 16px;background:color-mix(in srgb,var(--ob-rose) 13%,var(--ob-bg));border-bottom:1px solid color-mix(in srgb,var(--ob-rose) 24%,transparent);color:var(--ob-rose);font-size:11px;font-weight:550}

/* ---------- shell & sidebar ---------- */
.ob-shell{position:relative;z-index:10;flex:1;min-height:0;display:flex;overflow:hidden}
.ob-sidebar{flex:none;width:246px;min-height:0;display:flex;flex-direction:column;padding:14px 11px 10px;background:linear-gradient(180deg,color-mix(in srgb,var(--ob-sidebar) 94%,transparent),var(--ob-sidebar));border-right:1px solid var(--ob-border);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);z-index:25}
.ob-sidebar__scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 4px 10px;display:flex;flex-direction:column;gap:13px;scrollbar-width:thin}
.ob-sidebar__mobilehead{display:none;align-items:center;justify-content:space-between;padding:2px 4px 6px}
.ob-nav{display:flex;flex-direction:column;gap:6px}
.ob-nav__group{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-nav__label{display:flex;align-items:baseline;gap:7px;padding:2px 9px 3px;font-size:10px;font-weight:700;letter-spacing:.16em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-nav__label i{font-style:normal;font-size:10px;letter-spacing:.19em;color:var(--ob-ink-4);font-weight:650}
.ob-nav__item{position:relative;display:flex;align-items:center;gap:9px;width:100%;padding:4px 8px;border-radius:11px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);text-align:left;transition:background .16s ease,color .16s ease,border-color .16s ease,transform .16s ease;min-height:40px}
.ob-nav__item:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-nav__item.is-active{background:linear-gradient(100deg,color-mix(in srgb,var(--ob-mint) 15%,transparent),color-mix(in srgb,var(--ob-cyan) 6%,transparent) 68%,transparent);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent);color:var(--ob-ink);box-shadow:inset 0 1px 0 rgba(255,255,255,.045)}
.ob-nav__item.is-active::before{content:"";position:absolute;left:-1px;top:9px;bottom:9px;width:3px;border-radius:0 4px 4px 0;background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 0 12px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-nav__icon{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:8px;background:var(--ob-panel-2);color:var(--ob-ink-2);border:1px solid var(--ob-border);transition:all .16s ease}
.ob-nav__item.is-active .ob-nav__icon{background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint) 24%,transparent),color-mix(in srgb,var(--ob-cyan) 14%,transparent));color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-nav__copy{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.3}
.ob-nav__copy strong{font-size:12.5px;font-weight:650;letter-spacing:.005em;line-height:1.25}
.ob-nav__copy small{font-size:10.5px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;line-height:1.25}
.ob-nav__item.is-active .ob-nav__copy small{color:var(--ob-ink-2)}
.ob-nav__badge{display:inline-grid;place-items:center;min-width:22px;height:20px;padding:0 6px;border-radius:7px;background:var(--ob-panel-3);border:1px solid var(--ob-border);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ob-ink-2)}
.ob-nav__live{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 34%,transparent);background:var(--ob-mint-soft);padding:2px 5px;border-radius:6px}
.ob-nav__live.is-off{color:var(--ob-ink-3);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-nav__warn{width:7px;height:7px;border-radius:50%;background:var(--ob-rose);box-shadow:0 0 0 3px var(--ob-rose-soft);flex:none}
.ob-pulse{position:relative;flex:none;border:1px solid var(--ob-border);border-radius:16px;padding:11px 12px 10px;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-panel-3) 75%,transparent),var(--ob-panel) 70%);overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.045)}
.ob-pulse::after{content:"";position:absolute;right:-34px;top:-38px;width:100px;height:100px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--ob-mint) 20%,transparent),transparent);pointer-events:none}
.ob-pulse__head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;position:relative;z-index:1}
.ob-pulse__label{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:750;letter-spacing:.15em;color:var(--ob-ink-3)}
.ob-pulse__rev{font:10px/1 var(--ob-mono);color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);padding:3px 5px;border-radius:6px}
.ob-pulse__body{display:flex;align-items:center;gap:10px;position:relative;z-index:1}
.ob-pulse__ringicon{display:inline-flex;align-items:center;justify-content:center;color:var(--ob-mint);width:28px;height:28px}
.ob-pulse__copy{display:flex;flex-direction:column;min-width:0;line-height:1.45}
.ob-pulse__copy strong{font-size:11.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-pulse__copy span{font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-pulse__track{height:3px;border-radius:99px;background:var(--ob-track);overflow:hidden;margin:10px 1px 9px;position:relative;z-index:1}
.ob-pulse__track span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-cyan),var(--ob-mint));transition:width .8s linear;box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 55%,transparent)}
.ob-pulse__foot{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10px;color:var(--ob-ink-3);position:relative;z-index:1}
.ob-pulse__foot>span{display:inline-flex;align-items:center;gap:4px;min-width:0}
.ob-pulse__link{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--ob-mint);font-size:10px;font-weight:650;padding:2px 3px;border-radius:5px;white-space:nowrap}
.ob-pulse__link:hover{background:var(--ob-mint-soft)}
.ob-pulse__link:disabled{opacity:.5}
.ob-sideblock{flex:none;padding:2px 5px 0}
.ob-sideblock__title{display:flex;align-items:baseline;justify-content:space-between;font-size:10px;font-weight:750;letter-spacing:.14em;color:var(--ob-ink-3);margin-bottom:7px}
.ob-sideblock__title i{font-style:normal;font-size:10px;letter-spacing:.16em;color:var(--ob-ink-4)}
.ob-toolbelt{display:flex;flex-wrap:wrap;gap:4px}
.ob-toolbelt__item{display:inline-flex;align-items:center;gap:4px;padding:3px 5px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-size:10px}
.ob-toolbelt__item .ob-icon{color:var(--ob-mint);opacity:.88}
.ob-toolbelt__item code{font-size:10px;letter-spacing:-.02em}
.ob-sideblock__note{margin-top:7px;font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-sidefoot{flex:none;border-top:1px solid var(--ob-border);padding:10px 5px 2px;margin-top:4px}
.ob-sidefoot__repo{display:flex;align-items:center;gap:8px;padding:7px 7px;border-radius:11px;border:1px solid transparent;transition:all .16s ease}
.ob-sidefoot__repo:hover{background:var(--ob-hover);border-color:var(--ob-border)}
.ob-sidefoot__repoicon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-sidefoot__repocopy{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.35}
.ob-sidefoot__repocopy strong{font-size:11px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-sidefoot__repocopy small{display:inline-flex;align-items:center;gap:3px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-sidefoot__repo>.ob-icon:last-child{color:var(--ob-ink-4);flex:none}
.ob-sidefoot__meta{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 7px 0;font-size:10px;color:var(--ob-ink-4);white-space:nowrap;overflow:hidden}
.ob-sidefoot__meta span{overflow:hidden;text-overflow:ellipsis}

/* ---------- main ---------- */
.ob-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;position:relative;z-index:5}
.ob-main__bar{flex:none;height:42px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 26px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-bg) 56%,transparent);backdrop-filter:blur(12px);position:relative;z-index:8}
.ob-main__crumb{display:flex;align-items:center;gap:7px;min-width:0;font-size:11px;white-space:nowrap;overflow:hidden}
.ob-main__crumbroot{display:inline-flex;align-items:center;gap:4px;color:var(--ob-ink-3)}
.ob-main__crumb>.ob-icon{color:var(--ob-ink-4)}
.ob-main__crumb strong{font-weight:650;color:var(--ob-ink)}
.ob-main__crumbhint{color:var(--ob-ink-3);font-size:10.5px;overflow:hidden;text-overflow:ellipsis}
.ob-main__crumbhint::before{content:"/";margin-right:7px;color:var(--ob-ink-4)}
.ob-main__barmeta{display:flex;align-items:center;gap:6px;flex:none}
.ob-main__datapill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:8px;border:1px solid color-mix(in srgb,var(--ob-mint) 20%,var(--ob-border));background:var(--ob-mint-soft);color:var(--ob-ink-2);font-size:10px;font-weight:550;white-space:nowrap}
.ob-main__datapill--muted{background:var(--ob-panel-2);border-color:var(--ob-border)}
.ob-main__stale{display:inline-flex;align-items:center;gap:4px;color:var(--ob-rose);font-size:10px}
.ob-main__scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scroll-behavior:smooth;overscroll-behavior:contain;position:relative}
.ob-main__inner{width:100%;max-width:1380px;margin:0 auto;padding:24px 26px 56px}
.ob-scrim{display:none}

/* ---------- page & common ---------- */
.ob-page{display:flex;flex-direction:column;gap:18px;animation:ob-rise .4s cubic-bezier(.2,.8,.2,1) both;min-width:0}
.ob-pagehead{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap}
.ob-pagehead>div:first-child{min-width:0;flex:1 1 380px}
.ob-eyebrow{display:inline-flex;align-items:center;gap:7px;font-size:10px;font-weight:750;letter-spacing:.19em;color:var(--ob-mint);text-transform:uppercase;line-height:1.4}
.ob-eyebrow__dot{width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 4px color-mix(in srgb,var(--ob-mint) 14%,transparent)}
.ob-eyebrow__slash{color:var(--ob-ink-4);margin:0 1px}
.ob-eyebrow--light{color:#8ff8df}
.ob-eyebrow--light .ob-eyebrow__slash{color:rgba(220,240,255,.35)}
.ob-pagehead h1,.ob-pagehead__title{margin:6px 0 7px;font-size:clamp(25px,2.5vw,32px);line-height:1.12;font-weight:760;letter-spacing:-.032em;color:var(--ob-ink);text-wrap:balance}
.ob-pagehead p,.ob-pagehead__desc{color:var(--ob-ink-2);font-size:12.5px;line-height:1.7;max-width:680px}
.ob-pagehead__side{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:3px}
.ob-pagehead__count{display:flex;align-items:baseline;gap:6px;line-height:1}
.ob-pagehead__count strong{font-size:40px;font-weight:760;letter-spacing:-.05em;background:linear-gradient(150deg,var(--ob-ink) 25%,var(--ob-mint) 120%);-webkit-background-clip:text;background-clip:text;color:transparent;font-variant-numeric:tabular-nums}
.ob-pagehead__count span{font-size:11px;color:var(--ob-ink-3)}
.ob-pagehead__count-sub{display:flex;flex-direction:column;line-height:1.35;font-size:10px;color:var(--ob-ink-3);padding-left:12px;border-left:1px solid var(--ob-border)}
.ob-pagehead__count-sub b{color:var(--ob-ink-2);font-weight:650;font-size:11px}
.ob-card{position:relative;min-width:0;border:1px solid var(--ob-border);border-radius:var(--ob-radius);padding:20px;background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 88%,transparent),color-mix(in srgb,var(--ob-panel) 72%,transparent));backdrop-filter:blur(18px);box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-card__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px}
.ob-card__kicker{font-size:10px;font-weight:750;letter-spacing:.18em;color:var(--ob-ink-3);margin-bottom:3px}
.ob-card__title{font-size:15.5px;font-weight:700;letter-spacing:-.015em;line-height:1.3}
.ob-card__mini{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:600;color:var(--ob-ink-3);letter-spacing:.02em}
.ob-alert{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:14px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:11.5px;line-height:1.55}
.ob-alert--rose{border-color:color-mix(in srgb,var(--ob-rose) 26%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel))}
.ob-alert--amber{border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent);background:color-mix(in srgb,var(--ob-amber) 8%,var(--ob-panel))}
.ob-alert__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;background:var(--ob-panel-3)}
.ob-alert--rose .ob-alert__icon{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-alert--amber .ob-alert__icon{color:var(--ob-amber);background:var(--ob-amber-soft)}
.ob-alert__body{flex:1;min-width:0}
.ob-alert__body strong{display:block;font-weight:650;font-size:11.5px}
.ob-alert__body p{color:var(--ob-ink-2);font-size:10.5px;margin-top:1px;overflow-wrap:anywhere}
.ob-alert .ob-btn{flex:none}
.ob-inline-note{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 10px;border-radius:9px;font-size:10px;line-height:1.5;margin-bottom:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-inline-note--amber{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent);color:color-mix(in srgb,var(--ob-amber) 84%,var(--ob-ink))}
.ob-inline-note--rose{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent);color:var(--ob-rose)}
.ob-inline-error{margin-top:8px;display:flex;gap:5px;align-items:flex-start;color:var(--ob-rose);font-size:10.5px;line-height:1.5}
.ob-inline-note .ob-textbtn{margin-left:auto;font-size:10px}
.ob-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 20px;gap:5px}
.ob-empty__icon{display:inline-grid;place-items:center;width:54px;height:54px;border-radius:17px;border:1px dashed var(--ob-border-2);background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:8px}
.ob-empty strong{font-size:13px;font-weight:650}
.ob-empty p{font-size:11px;color:var(--ob-ink-3);max-width:340px;line-height:1.6}
.ob-empty--compact{padding:26px 16px}
.ob-skeleton{display:block;border-radius:8px;background:linear-gradient(90deg,var(--ob-panel-2) 0,var(--ob-panel-3) 40%,var(--ob-panel-2) 80%);background-size:420px 100%;animation:ob-shimmer 1.5s linear infinite}
.ob-listfoot{margin-top:14px;padding-top:11px;border-top:1px dashed var(--ob-border);display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:10px;color:var(--ob-ink-3)}

/* ---------- badges / tags / kbd / toggles / meter / ring ---------- */
.ob-badge{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);font-size:10px;font-weight:650;letter-spacing:.015em;white-space:nowrap;line-height:1}
.ob-badge.is-compact{height:19px;padding:0 6px;font-size:10px}
.ob-badge--mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-badge--cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent);background:var(--ob-cyan-soft)}
.ob-badge--amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:var(--ob-amber-soft)}
.ob-badge--rose,.ob-badge--red{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-badge--violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 28%,transparent);background:var(--ob-violet-soft)}
.ob-badge--neutral{color:var(--ob-ink-2);border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-badge--priority{background:transparent;border-color:transparent;padding:0 3px;color:var(--ob-ink-2);font-weight:600}
.ob-badge--lane{letter-spacing:.01em}
.ob-tag{display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 7px;border-radius:7px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-ink-3);font-size:10px;font-weight:550;white-space:nowrap}
.ob-tag--mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-tag--cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-tag--amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-tag--rose,.ob-tag--red{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent)}
.ob-tag--violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 4px;border-radius:5px;border:1px solid var(--ob-border-2);background:var(--ob-panel-2);box-shadow:0 1px 0 var(--ob-border-2);font-family:var(--ob-mono);font-size:10px;font-weight:600;color:var(--ob-ink-3);line-height:1;white-space:nowrap}
.ob-toggle{position:relative;display:inline-flex;align-items:center;flex:none;width:40px;height:23px;padding:3px;border-radius:999px;border:1px solid var(--ob-border-2);background:var(--ob-panel-3);transition:background .2s ease,border-color .2s ease,box-shadow .2s ease}
.ob-toggle--sm{width:33px;height:19px;padding:2px}
.ob-toggle--md{width:40px;height:23px;padding:3px}
.ob-toggle__thumb{width:15px;height:15px;border-radius:50%;background:var(--ob-ink-3);transition:transform .22s cubic-bezier(.3,1.3,.5,1),background .2s ease,box-shadow .2s ease;box-shadow:0 2px 5px rgba(0,0,0,.28)}
.ob-toggle--sm .ob-toggle__thumb{width:13px;height:13px}
.ob-toggle.is-on{background:linear-gradient(135deg,var(--ob-mint),var(--ob-cyan));border-color:transparent;box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-toggle.is-on .ob-toggle__thumb{transform:translateX(17px);background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.ob-toggle--sm.is-on .ob-toggle__thumb{transform:translateX(14px)}
.ob-toggle--cyan.is-on{background:linear-gradient(135deg,var(--ob-cyan),#7aa8ff);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-toggle--amber.is-on{background:linear-gradient(135deg,var(--ob-amber),#ffb26b);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-toggle--rose.is-on{background:linear-gradient(135deg,var(--ob-rose),#ff9d8a);box-shadow:0 4px 14px -5px color-mix(in srgb,var(--ob-rose) 55%,transparent)}
.ob-toggle:disabled{opacity:.45}
.ob-toggle.is-busy{opacity:.75}
.ob-toggle:not(.is-on):hover{border-color:var(--ob-border-strong)}
.ob-toggle:not(.is-on):hover .ob-toggle__thumb{background:var(--ob-ink-2)}

.ob-meter{display:flex;flex-direction:column;gap:7px;min-width:0}
.ob-meter__head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px}
.ob-meter__label{display:inline-flex;align-items:center;gap:6px;font-weight:650;color:var(--ob-ink)}
.ob-meter__label::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--ob-ink-3);flex:none}
.ob-meter__head:has(.ob-meter__track--mint) .ob-meter__label::before{background:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 65%,transparent)}
.ob-meter__head:has(.ob-meter__track--cyan) .ob-meter__label::before{background:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 65%,transparent)}
.ob-meter__head:has(.ob-meter__track--amber) .ob-meter__label::before{background:var(--ob-amber)}
.ob-meter__value{font-family:var(--ob-mono);font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-meter__value b{color:var(--ob-ink);font-weight:650}
.ob-meter__track{height:8px;border-radius:99px;background:var(--ob-track);overflow:hidden;position:relative;box-shadow:inset 0 1px 2px rgba(0,0,0,.18)}
.ob-meter__fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7bf5d8,#49cfff);transition:width .55s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 12px color-mix(in srgb,var(--ob-mint) 38%,transparent)}
.ob-meter__track--cyan .ob-meter__fill{background:linear-gradient(90deg,#5fd8ff,#7ea7ff);box-shadow:0 0 12px color-mix(in srgb,var(--ob-cyan) 38%,transparent)}
.ob-meter__track--amber .ob-meter__fill{background:linear-gradient(90deg,#ffd166,#ffb26b)}
.ob-meter__track--rose .ob-meter__fill{background:linear-gradient(90deg,#ff8a9d,#fb7185)}
.ob-meter__track--mint{background:linear-gradient(90deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-track)),var(--ob-track))}
.ob-meter__track--cyan{background:linear-gradient(90deg,color-mix(in srgb,var(--ob-cyan) 9%,var(--ob-track)),var(--ob-track))}
.ob-meter__track.is-full{box-shadow:0 0 0 1px color-mix(in srgb,var(--ob-amber) 45%,transparent),inset 0 1px 2px rgba(0,0,0,.18)}
.ob-meter__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;color:var(--ob-ink-3);line-height:1.5}
.ob-meter__full{display:inline-flex;align-items:center;gap:3px;color:var(--ob-amber);font-weight:600;flex:none}
.ob-meter__badge{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:6px;background:var(--ob-panel-2);border:1px solid var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap}

.ob-ring{position:relative;display:inline-grid;place-items:center;flex:none}
.ob-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.ob-ring__center{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1px}
.ob-ring__progress{transition:stroke-dashoffset .9s linear}
.ob-gradient-stop-a{stop-color:var(--ob-mint)}
.ob-gradient-stop-b{stop-color:var(--ob-cyan)}

/* ---------- markdown ---------- */
.ob-md{color:var(--ob-ink-2);font-size:12.5px;line-height:1.75;min-width:0}
.ob-md>*+*{margin-top:9px}
.ob-root .ob-md__h{color:var(--ob-ink);font-weight:700;letter-spacing:-.015em;line-height:1.4;margin-top:18px}
.ob-root .ob-md__h:first-child{margin-top:0}
.ob-md__h--1{font-size:17px}
.ob-md__h--2{font-size:15.5px}
.ob-md__h--3{font-size:13.5px}
.ob-md__h--4{font-size:12.5px}
.ob-md__p{margin:0}
.ob-md__p code,.ob-drawer__md p code,.ob-md__list code{font-size:11px;padding:1.5px 5px;border-radius:5px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-mint)}
.ob-md__hr{border:0;border-top:1px dashed var(--ob-border-2);margin:14px 0}
.ob-md__quote{margin:10px 0;padding:8px 11px;border-left:2px solid var(--ob-mint);border-radius:0 9px 9px 0;background:var(--ob-mint-soft);color:var(--ob-ink-2);font-size:11.5px}
.ob-root .ob-md__list{display:flex;flex-direction:column;gap:5px;padding-left:17px;margin:7px 0}
.ob-root .ob-md__list li{position:relative;list-style:none;padding-left:2px}
.ob-md__list li::before{content:"";position:absolute;left:-11px;top:.68em;width:4px;height:4px;border-radius:50%;background:var(--ob-mint)}
.ob-md__list--ordered{counter-reset:obmd}
.ob-md__list--ordered li{counter-increment:obmd}
.ob-md__list--ordered li::before{content:counter(obmd);width:auto;height:auto;background:none;top:0;left:-17px;font:600 10px/1.9 var(--ob-mono);color:var(--ob-mint)}
.ob-md__pre{margin:10px 0;padding:11px 12px;border-radius:10px;background:var(--ob-input);border:1px solid var(--ob-border);font-size:11px;line-height:1.65;color:var(--ob-ink-2);overflow-x:auto;white-space:pre-wrap;word-break:break-word}
.ob-md__pre code{padding:0;background:none;border:0;color:inherit;font-size:inherit}

/* ---------- misc ---------- */
.ob-statuspill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:10px;font-weight:650;color:var(--ob-ink-2);white-space:nowrap;line-height:1}
.ob-statuspill.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft)}
.ob-statuspill.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent);background:var(--ob-cyan-soft)}
.ob-statuspill.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:var(--ob-amber-soft)}
.ob-statuspill.is-rose,.ob-statuspill.is-red{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:var(--ob-rose-soft)}
.ob-statuspill.is-violet{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 24%,transparent);background:var(--ob-violet-soft)}
.ob-statuspill.is-neutral{color:var(--ob-ink-2)}
.ob-status-dot{display:inline-block;width:6px;height:6px;border-radius:50%;flex:none;background:var(--ob-ink-3);color:var(--ob-ink-3)}
.ob-status-dot.is-mint{background:var(--ob-mint);color:var(--ob-mint);box-shadow:0 0 8px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-status-dot.is-cyan{background:var(--ob-cyan);color:var(--ob-cyan);box-shadow:0 0 8px color-mix(in srgb,var(--ob-cyan) 60%,transparent)}
.ob-status-dot.is-amber{background:var(--ob-amber);color:var(--ob-amber);box-shadow:0 0 8px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-status-dot.is-rose,.ob-status-dot.is-red{background:var(--ob-rose);color:var(--ob-rose);box-shadow:0 0 8px color-mix(in srgb,var(--ob-rose) 60%,transparent)}
.ob-status-dot.is-violet{background:var(--ob-violet);color:var(--ob-violet);box-shadow:0 0 8px color-mix(in srgb,var(--ob-violet) 60%,transparent)}
.ob-status-dot.is-pulsing{animation:ob-pulse 1.6s ease-in-out infinite}
.ob-live-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px var(--ob-mint-soft);animation:ob-glow 2s ease-in-out infinite;flex:none}
.ob-minitag{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:6px;background:var(--ob-panel-2);border:1px solid var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-3);white-space:nowrap}
.ob-minitag--mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-minitag--amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-minitag--violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-chevron{transition:transform .2s ease;flex:none}
.ob-chevron.is-open{transform:rotate(90deg)}

/* ---------- root aliases & lane legend ---------- */
.ob-activity,.ob-flow,.ob-injection,.ob-settings,.ob-standards{min-width:0}
.ob-lanelegend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-3)}
.ob-lanelegend__item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.ob-lanelegend__item b{font:650 10px var(--ob-mono);color:var(--ob-ink-2)}
.ob-lanelegend.is-compact{gap:7px;font-size:10px}
`;
