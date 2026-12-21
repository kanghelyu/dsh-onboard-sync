// 同频 Onboard Sync — Doctor & Time Machine (v8).
// Every selector lives under .ob-doc / .ob-doc-modal so it cannot leak.
// The hero is always a deep-sea dashboard; every other surface follows the host tokens.

export const doctor = String.raw`
.ob-doc{gap:16px}
.ob-doc__headside{gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:100%}
.ob-doc .ob-bridge-source{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---------- hero ---------- */
.ob-doc-hero{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,auto);align-items:center;gap:26px;padding:26px 28px;border-radius:24px;border:1px solid rgba(142,230,232,.2);background:linear-gradient(126deg,#05131c 0%,#08202f 40%,#0d1830 100%);box-shadow:0 32px 72px -38px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.06);color:#eaf6ff;--doc-accent:#6ff2d2;--doc-accent-2:#77ddff}
.ob-doc-hero.is-warn{--doc-accent:#ffd166;--doc-accent-2:#ffb86b;border-color:rgba(255,209,102,.26)}
.ob-doc-hero.is-fail{--doc-accent:#ff8a9d;--doc-accent-2:#ff9f6b;border-color:rgba(255,138,157,.3)}
.ob-doc-hero.is-idle{--doc-accent:#77ddff;--doc-accent-2:#c0adff}
.ob-doc-hero__bg{position:absolute;inset:0;z-index:-1;overflow:hidden;background-image:linear-gradient(rgba(150,220,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(150,220,255,.045) 1px,transparent 1px);background-size:34px 34px;mask-image:radial-gradient(120% 100% at 78% 0%,#000 20%,transparent 78%);-webkit-mask-image:radial-gradient(120% 100% at 78% 0%,#000 20%,transparent 78%)}
.ob-doc-hero__bg i{position:absolute;display:block;border-radius:50%;filter:blur(46px);opacity:.7;animation:ob-doc-drift 14s ease-in-out infinite alternate}
.ob-doc-hero__bg i:nth-child(1){width:340px;height:340px;right:-80px;top:-160px;background:radial-gradient(circle,color-mix(in srgb,var(--doc-accent) 60%,transparent),transparent 68%)}
.ob-doc-hero__bg i:nth-child(2){width:300px;height:300px;left:24%;bottom:-230px;background:radial-gradient(circle,rgba(86,150,255,.55),transparent 68%);animation-delay:-5s}
.ob-doc-hero__bg i:nth-child(3){width:220px;height:220px;right:16%;bottom:-170px;background:radial-gradient(circle,color-mix(in srgb,var(--doc-accent-2) 48%,transparent),transparent 68%);animation-delay:-9s}
.ob-doc-hero__main{position:relative;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.ob-doc-hero__main .ob-eyebrow{font-size:10px;letter-spacing:.11em}
.ob-doc-hero h2{margin:2px 0 0;max-width:700px;font-size:clamp(26px,2.7vw,38px);line-height:1.17;font-weight:780;letter-spacing:-.035em;text-wrap:balance;color:#f4faff}
.ob-doc-hero h2 em{font-style:normal;background:linear-gradient(116deg,var(--doc-accent) 0%,var(--doc-accent-2) 58%,#c7b8ff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ob-doc-hero__desc{margin:0;max-width:630px;font-size:12.5px;line-height:1.78;color:rgba(222,240,255,.76);text-wrap:pretty}
.ob-doc-hero__meta{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap;margin-top:2px}
.ob-doc-hero__meta>span{display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:100%;padding:5px 9px;border-radius:9px;border:1px solid rgba(173,220,255,.12);background:rgba(7,20,34,.48);font:500 10px/1.35 var(--ob-font);letter-spacing:.01em;color:rgba(222,240,255,.78);overflow-wrap:anywhere}
.ob-doc-hero__meta>span svg{flex:none;color:var(--doc-accent);opacity:.95}
.ob-doc-hero__meta>span.is-restored{border-color:rgba(255,209,102,.34);background:rgba(255,209,102,.1);color:#ffe2a6}
.ob-doc-hero__meta>span.is-restored svg{color:#ffd166}
.ob-doc-hero__actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}
.ob-doc-hero__actions .ob-btn{height:37px;border-radius:11px;padding:0 14px;font-size:12px}
.ob-doc-hero__cta{box-shadow:0 14px 34px -14px color-mix(in srgb,var(--doc-accent) 75%,transparent),inset 0 1px 0 rgba(255,255,255,.45)}
.ob-doc-hero__actions .ob-btn:disabled{opacity:.6;cursor:not-allowed}
.ob-doc-hero__side{position:relative;display:flex;flex-direction:column;align-items:center;gap:13px;min-width:0;width:100%;justify-self:end}
.ob-doc-ring{position:relative;width:178px;height:178px;flex:none;display:grid;place-items:center;--ring-tone:var(--doc-accent,#77ddff)}
.ob-doc-ring.is-warn{--ring-tone:#ffd166}
.ob-doc-ring.is-fail{--ring-tone:#ff8a9d}
.ob-doc-ring.is-idle{--ring-tone:#77ddff}
.ob-doc-ring__svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ob-doc-ring__track{fill:none;stroke:rgba(190,225,255,.13);stroke-width:8}
.ob-doc-ring__progress{fill:none;stroke:var(--ring-tone);stroke-width:8;transition:stroke-dasharray .7s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 0 7px color-mix(in srgb,var(--ring-tone) 65%,transparent))}
.ob-doc-ring__inner{fill:rgba(5,15,27,.58);stroke:rgba(255,255,255,.06);stroke-width:1}
.ob-doc-ring__center{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;padding:0 14px}
.ob-doc-ring__center strong{font-size:34px;line-height:1;font-weight:780;letter-spacing:-.045em;color:#f6fbff;font-variant-numeric:tabular-nums}
.ob-doc-ring__center span{font-size:10.5px;font-weight:650;letter-spacing:.02em;color:rgba(225,241,255,.86)}
.ob-doc-ring__center small{font:500 8.5px/1.4 var(--ob-mono);letter-spacing:.02em;color:rgba(205,228,248,.56);margin-top:2px}
.ob-doc-ring.is-checking .ob-doc-ring__progress{animation:ob-doc-pulse 1.5s ease-in-out infinite}
.ob-doc-ring.is-checking .ob-doc-ring__center strong{color:var(--ring-tone)}
.ob-doc-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;width:100%;max-width:296px}
.ob-doc-stat{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;border:1px solid rgba(173,220,255,.1);background:rgba(8,22,37,.5);min-width:0}
.ob-doc-stat span{display:inline-flex;align-items:center;gap:5px;font-size:9.5px;font-weight:550;letter-spacing:.02em;color:rgba(213,233,250,.7);white-space:nowrap}
.ob-doc-stat i{width:5px;height:5px;border-radius:50%;background:#6ff2d2;box-shadow:0 0 8px rgba(111,242,210,.7);flex:none}
.ob-doc-stat strong{font:700 15px/1 var(--ob-mono);letter-spacing:-.02em;color:#f4faff;font-variant-numeric:tabular-nums}
.ob-doc-stat.is-warn i{background:#ffd166;box-shadow:0 0 8px rgba(255,209,102,.7)}
.ob-doc-stat.is-fail i{background:#ff8a9d;box-shadow:0 0 8px rgba(255,138,157,.7)}
.ob-doc-stat.is-skip i{background:#8fa5be;box-shadow:none}

/* ---------- tabs ---------- */
.ob-doc-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:6px;border-radius:18px;border:1px solid var(--ob-border);background:var(--ob-panel);box-shadow:var(--ob-card-shadow);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.ob-doc-tab{position:relative;display:flex;align-items:center;gap:10px;min-width:0;padding:9px 11px;border-radius:13px;border:1px solid transparent;background:transparent;color:var(--ob-ink-2);text-align:left;cursor:pointer;transition:background .18s ease,border-color .18s ease,color .18s ease,box-shadow .18s ease}
.ob-doc-tab:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-doc-tab:focus-visible{outline:2px solid var(--ob-cyan);outline-offset:2px}
.ob-doc-tab.is-active{border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border));background:linear-gradient(132deg,color-mix(in srgb,var(--ob-mint) 12%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 7%,var(--ob-panel-solid)));color:var(--ob-ink);box-shadow:0 12px 28px -20px rgba(45,212,191,.7),inset 0 1px 0 var(--ob-sheen)}
.ob-doc-tab__icon{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);transition:color .18s ease,border-color .18s ease,background .18s ease}
.ob-doc-tab.is-active .ob-doc-tab__icon{border-color:color-mix(in srgb,var(--ob-mint) 36%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-doc-tab__text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ob-doc-tab__text strong{font-size:13px;font-weight:680;letter-spacing:-.01em;line-height:1.3;color:inherit}
.ob-doc-tab__text small{font-size:10px;line-height:1.45;color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-doc-tab__badge{display:inline-flex;align-items:center;gap:4px;flex:none;padding:4px 8px;border-radius:99px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:650 9.5px/1.2 var(--ob-mono);letter-spacing:.02em;color:var(--ob-ink-2);white-space:nowrap}
.ob-doc-tab__badge.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 36%,transparent);background:var(--ob-mint-soft)}
.ob-doc-tab__badge.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 36%,transparent);background:var(--ob-amber-soft)}
.ob-doc-tab__badge.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 36%,transparent);background:var(--ob-rose-soft)}
.ob-doc-tab__badge.is-muted{color:var(--ob-ink-3)}

/* ---------- report shell ---------- */
.ob-doc-report{padding:0;overflow:hidden}
.ob-doc-report[hidden],.ob-doc-time[hidden]{display:none}
.ob-doc-report__head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:20px 22px 16px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,color-mix(in srgb,var(--ob-cyan) 3.5%,transparent),transparent)}
.ob-doc-report__lead{min-width:0;flex:1 1 360px}
.ob-doc-report__lead h3{margin:5px 0 5px;font-size:20px;line-height:1.2;font-weight:740;letter-spacing:-.026em;color:var(--ob-ink)}
.ob-doc-report__lead p{margin:0;font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);max-width:640px}
.ob-doc-report__tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}
.ob-doc-report__body{display:flex;flex-direction:column;gap:16px;padding:18px 22px 20px;min-width:0}
.ob-doc-report__foot{display:flex;align-items:flex-start;gap:6px;padding-top:12px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.65;color:var(--ob-ink-3)}
.ob-doc-report__foot svg{flex:none;margin-top:2px;color:var(--ob-mint);opacity:.8}

/* ---------- diff bar / banners ---------- */
.ob-doc-diffbar{display:flex;align-items:flex-start;gap:10px;padding:11px 13px;border-radius:14px;border:1px solid var(--ob-border);background:var(--ob-panel-2);min-width:0}
.ob-doc-diffbar.is-changed{border-color:color-mix(in srgb,var(--ob-amber) 32%,var(--ob-border));background:linear-gradient(120deg,var(--ob-amber-soft),color-mix(in srgb,var(--ob-amber) 3%,var(--ob-panel-2)) 62%)}
.ob-doc-diffbar__glyph{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:9px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-doc-diffbar.is-changed .ob-doc-diffbar__glyph{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent)}
.ob-doc-diffbar__text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ob-doc-diffbar__text strong{font-size:12px;font-weight:680;letter-spacing:-.005em;color:var(--ob-ink)}
.ob-doc-diffbar__text span{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-doc-diffbar__chips{display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex:none}
.ob-doc-diffbar__chips span{display:inline-flex;align-items:center;gap:3px;padding:4px 7px;border-radius:99px;font:650 9.5px/1.2 var(--ob-mono);white-space:nowrap}
.ob-doc-diffbar__chips .is-fixed{color:var(--ob-mint);background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 26%,transparent)}
.ob-doc-diffbar__chips .is-regressed{color:var(--ob-rose);background:var(--ob-rose-soft);border:1px solid color-mix(in srgb,var(--ob-rose) 26%,transparent)}
.ob-doc-error{display:flex;align-items:flex-start;gap:9px;padding:11px 13px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose);font-size:11.5px;line-height:1.55}
.ob-doc-error>svg{flex:none;margin-top:1px}
.ob-doc-error>div{flex:1;min-width:0}
.ob-doc-error strong{display:block;font-size:11.5px;font-weight:680;color:var(--ob-ink)}
.ob-doc-error p{margin:2px 0 0;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-doc-error .ob-btn{flex:none}
.ob-doc-refreshing{display:flex;align-items:center;gap:6px;font-size:10.5px;line-height:1.5;color:var(--ob-ink-3);padding:2px 2px 0}
.ob-doc-refreshing svg{flex:none;color:var(--ob-mint)}

/* ---------- loading ---------- */
.ob-doc-loading{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:38px 20px 34px}
.ob-doc-loading__ring{display:grid;place-items:center;width:52px;height:52px;margin-bottom:6px;border-radius:50%;border:1px solid color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint);box-shadow:0 0 0 7px color-mix(in srgb,var(--ob-mint) 5%,transparent)}
.ob-doc-loading>strong{font-size:14px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink)}
.ob-doc-loading>span:not(.ob-doc-loading__ring){font-size:11px;line-height:1.65;color:var(--ob-ink-2);max-width:430px}
.ob-doc-loading__skels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;max-width:560px;margin-top:14px}
.ob-doc-skel{display:block;width:100%;height:44px;border-radius:12px}
.ob-doc .ob-empty{padding:32px 16px}

/* ---------- overall + metrics ---------- */
.ob-doc-overallrow{display:flex;align-items:center;gap:8px 11px;flex-wrap:wrap}
.ob-doc-overallpill{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:99px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:11px;font-weight:670;line-height:1.2;color:var(--ob-ink-2);white-space:nowrap}
.ob-doc-overallpill.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 36%,transparent);background:var(--ob-mint-soft)}
.ob-doc-overallpill.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 36%,transparent);background:var(--ob-amber-soft)}
.ob-doc-overallpill.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 36%,transparent);background:var(--ob-rose-soft)}
.ob-doc-overallrow__hint{font-size:11px;line-height:1.6;color:var(--ob-ink-2);min-width:0;flex:1 1 280px}
.ob-doc-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ob-doc-metric{display:flex;align-items:center;gap:9px;min-width:0;padding:9px 11px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-doc-metric__icon{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent)}
.ob-doc-metric>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.ob-doc-metric strong{font:720 19px/1.05 var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-doc-metric span:last-child{font-size:9.5px;font-weight:550;letter-spacing:.02em;color:var(--ob-ink-3)}
.ob-doc-metric.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 26%,var(--ob-border));background:linear-gradient(135deg,var(--ob-amber-soft),var(--ob-panel-2) 72%)}
.ob-doc-metric.is-warn .ob-doc-metric__icon{background:var(--ob-amber-soft);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-doc-metric.is-fail{border-color:color-mix(in srgb,var(--ob-rose) 28%,var(--ob-border));background:linear-gradient(135deg,var(--ob-rose-soft),var(--ob-panel-2) 72%)}
.ob-doc-metric.is-fail .ob-doc-metric__icon{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 26%,transparent)}
.ob-doc-metric.is-skip .ob-doc-metric__icon{background:var(--ob-panel-3);color:var(--ob-ink-3);border-color:var(--ob-border)}

/* ---------- check sections (masonry) ---------- */
.ob-doc-sections{columns:2;column-gap:11px}
.ob-doc-section{display:inline-block;width:100%;break-inside:avoid;vertical-align:top;margin:0 0 11px;padding:13px 14px 8px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(168deg,color-mix(in srgb,var(--ob-panel-solid) 94%,transparent),var(--ob-panel-2));box-shadow:0 16px 36px -32px rgba(0,0,0,.7)}
.ob-doc-section.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 24%,var(--ob-border))}
.ob-doc-section.is-fail{border-color:color-mix(in srgb,var(--ob-rose) 30%,var(--ob-border))}
.ob-doc-section__head{display:flex;align-items:flex-start;gap:9px;padding-bottom:9px}
.ob-doc-section__glyph{display:inline-grid;place-items:center;width:33px;height:33px;flex:none;border-radius:10px;background:var(--ob-panel-3);border:1px solid var(--ob-border);color:var(--ob-ink-2)}
.ob-doc-section.is-pass .ob-doc-section__glyph{background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);color:var(--ob-mint)}
.ob-doc-section.is-warn .ob-doc-section__glyph{background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);color:var(--ob-amber)}
.ob-doc-section.is-fail .ob-doc-section__glyph{background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 26%,transparent);color:var(--ob-rose)}
.ob-doc-section__title{flex:1;min-width:0}
.ob-doc-section__title h4{margin:1px 0 0;font-size:13.5px;font-weight:690;letter-spacing:-.012em;line-height:1.35;color:var(--ob-ink)}
.ob-doc-section__title p{margin:3px 0 0;font-size:10px;line-height:1.55;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-doc-section__count{display:inline-flex;align-items:center;flex:none;padding:4px 7px;border-radius:99px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:600 9.5px/1.2 var(--ob-mono);letter-spacing:.01em;color:var(--ob-ink-2);white-space:nowrap}
.ob-doc-section__count.is-pass{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 26%,transparent);background:var(--ob-mint-soft)}
.ob-doc-section__count.is-warn{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent);background:var(--ob-amber-soft)}
.ob-doc-section__count.is-fail{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 26%,transparent);background:var(--ob-rose-soft)}
.ob-doc-checks{list-style:none;margin:0;padding:0}
.ob-doc-check{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px dashed var(--ob-border);min-width:0}
.ob-doc-check__icon{display:inline-grid;place-items:center;width:20px;height:20px;flex:none;margin-top:1px;border-radius:7px;background:var(--ob-panel-3);color:var(--ob-ink-3)}
.ob-doc-check.is-pass .ob-doc-check__icon{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-doc-check.is-warn .ob-doc-check__icon{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-doc-check.is-fail .ob-doc-check__icon{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-doc-check__main{flex:1;min-width:0}
.ob-doc-check__row{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}
.ob-doc-check__row strong{font-size:11.5px;font-weight:620;line-height:1.45;letter-spacing:-.005em;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-doc-check__tag{display:inline-flex;align-items:center;flex:none;padding:3px 6px;border-radius:6px;font-size:9px;font-weight:650;line-height:1.15;white-space:nowrap;background:var(--ob-panel-3);color:var(--ob-ink-3)}
.ob-doc-check__tag.is-mint{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-doc-check__tag.is-amber{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-doc-check__tag.is-rose{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-doc-check__detail{margin:3px 0 0;font-size:10.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere;text-wrap:pretty}
.ob-doc-check__hint{display:flex;align-items:flex-start;gap:4px;margin:4px 0 0;font-size:10px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-doc-check__hint svg{flex:none;margin-top:2px;color:var(--ob-cyan);opacity:.85}

/* ---------- time machine shell ---------- */
.ob-doc-time{min-width:0}
.ob-doc-time__grid{display:grid;grid-template-columns:minmax(290px,344px) minmax(0,1fr);gap:14px;align-items:start;min-width:0}
.ob-doc-timeline,.ob-doc-compare{padding:17px 17px 15px;min-width:0;overflow:hidden}
.ob-doc-timeline{display:flex;flex-direction:column;gap:11px}
.ob-doc-timeline__head,.ob-doc-compare__head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-doc-timeline__head h3,.ob-doc-compare__head h3{margin:4px 0 0;font-size:17px;font-weight:730;letter-spacing:-.02em;line-height:1.25;color:var(--ob-ink)}
.ob-doc-timeline__count{display:inline-flex;align-items:baseline;gap:2px;flex:none;padding:5px 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font:600 10px/1.2 var(--ob-mono);color:var(--ob-ink-3)}
.ob-doc-timeline__count strong{font-size:13px;color:var(--ob-mint);font-weight:700}
.ob-doc-timeline__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-doc-timeline__actions .ob-btn{height:32px}
.ob-doc-hint{display:flex;align-items:flex-start;gap:7px;padding:9px 10px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-cyan) 24%,var(--ob-border));background:var(--ob-cyan-soft);font-size:10.5px;line-height:1.6;color:var(--ob-ink-2)}
.ob-doc-hint>svg{flex:none;margin-top:2px;color:var(--ob-cyan)}
.ob-doc-hint>div{display:flex;flex-direction:column;gap:3px;align-items:flex-start}
.ob-doc-link{display:inline-flex;align-items:center;gap:4px;padding:0;border:none;background:transparent;color:var(--ob-mint);font:650 10.5px/1.4 var(--ob-font);cursor:pointer}
.ob-doc-link:hover{text-decoration:underline}
.ob-doc-link:disabled{opacity:.55;cursor:not-allowed}
.ob-doc-sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
.ob-doc-snaps{list-style:none;margin:0;padding:0 2px 1px 0;display:flex;flex-direction:column;gap:7px;max-height:640px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--ob-border-2) transparent}
.ob-doc-snaps::-webkit-scrollbar{width:5px}
.ob-doc-snaps::-webkit-scrollbar-thumb{background:var(--ob-border-2);border-radius:99px}
.ob-doc-snap{position:relative;display:flex;align-items:stretch;gap:2px;min-width:0;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-panel-2);transition:border-color .16s ease,background .16s ease,transform .16s ease}
.ob-doc-snap:hover{border-color:var(--ob-border-2);background:var(--ob-panel-3)}
.ob-doc-snap.is-before{border-color:color-mix(in srgb,var(--ob-mint) 44%,transparent);background:linear-gradient(130deg,var(--ob-mint-soft),var(--ob-panel-2) 72%);box-shadow:0 10px 24px -22px rgba(45,212,191,.9)}
.ob-doc-snap.is-before::before{content:"";position:absolute;left:-1px;top:11px;bottom:11px;width:2px;border-radius:2px;background:var(--ob-mint);box-shadow:0 0 9px rgba(111,242,210,.65)}
.ob-doc-snap__pick{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:9px 8px 9px 11px;border:none;border-radius:12px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.ob-doc-snap__pick:focus-visible{outline:2px solid var(--ob-cyan);outline-offset:-2px}
.ob-doc-snap__top{display:flex;align-items:center;gap:5px 6px;flex-wrap:wrap;width:100%;min-width:0}
.ob-doc-snap__top strong{font-size:11.5px;font-weight:640;line-height:1.45;letter-spacing:-.005em;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;flex:1 1 90px;min-width:0}
.ob-doc-kind{display:inline-flex;align-items:center;gap:3px;flex:none;padding:3px 5px;border-radius:6px;font-size:8.5px;font-weight:660;line-height:1.1;letter-spacing:.01em;white-space:nowrap;background:var(--ob-panel-3);color:var(--ob-ink-2);border:1px solid var(--ob-border)}
.ob-doc-kind.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-doc-kind.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-doc-kind.is-amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-doc-kind.is-violet{color:var(--ob-violet);background:var(--ob-violet-soft);border-color:color-mix(in srgb,var(--ob-violet) 22%,transparent)}
.ob-doc-snap__flag,.ob-doc-now{display:inline-flex;align-items:center;gap:3px;flex:none;font-size:8.5px;font-weight:650;line-height:1.2;padding:2px 5px;border-radius:5px;white-space:nowrap}
.ob-doc-snap__flag{color:var(--ob-mint);background:var(--ob-mint-soft)}
.ob-doc-now{color:var(--ob-cyan);background:var(--ob-cyan-soft)}
.ob-doc-now i{width:4px;height:4px;border-radius:50%;background:var(--ob-cyan);box-shadow:0 0 6px var(--ob-cyan)}
.ob-doc-snap__meta{display:flex;align-items:center;gap:3px 8px;flex-wrap:wrap;font-size:9px;line-height:1.45;color:var(--ob-ink-3);min-width:0}
.ob-doc-snap__meta>span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.ob-doc-snap__meta svg{flex:none;opacity:.75}
.ob-doc-snap__meta code{font:500 8.5px/1.2 var(--ob-mono);color:var(--ob-ink-2)}
.ob-doc-snap__actions{display:flex;flex-direction:column;justify-content:center;gap:1px;padding:4px 4px 4px 0;flex:none}
.ob-doc-snap__actions .ob-iconbtn{width:26px;height:24px;border-radius:7px}
.ob-doc-snap__actions .ob-iconbtn:hover{color:var(--ob-cyan);background:var(--ob-hover)}
.ob-doc-snap__actions .ob-iconbtn.ob-doc-snap__trash:hover{color:var(--ob-rose);background:var(--ob-rose-soft)}
.ob-doc-snap__actions .ob-iconbtn:disabled{opacity:.38;cursor:not-allowed}
.ob-doc-timeline__foot{display:flex;align-items:flex-start;gap:5px;padding-top:9px;border-top:1px dashed var(--ob-border);font-size:9.5px;line-height:1.6;color:var(--ob-ink-3)}
.ob-doc-timeline__foot svg{flex:none;margin-top:1px;opacity:.8}

/* ---------- compare ---------- */
.ob-doc-compare{display:flex;flex-direction:column;gap:11px;background:linear-gradient(178deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),var(--ob-panel))}
.ob-doc-compare__badge{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 8px;border-radius:99px;border:1px solid var(--ob-border);font:650 9.5px/1.2 var(--ob-mono);white-space:nowrap}
.ob-doc-compare__badge.is-same{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 26%,transparent)}
.ob-doc-compare__badge.is-changed{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent)}
.ob-doc-pickers{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;min-width:0}
.ob-doc-field{display:flex;flex-direction:column;gap:4px;flex:1 1 150px;min-width:0}
.ob-doc-field>span{font-size:9px;font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--ob-ink-3)}
.ob-doc-field select{width:100%;height:34px;padding:0 26px 0 9px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink);font:550 11px/1.4 var(--ob-font);cursor:pointer;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--ob-ink-3) 50%),linear-gradient(135deg,var(--ob-ink-3) 50%,transparent 50%);background-position:calc(100% - 13px) 14px,calc(100% - 9px) 14px;background-size:4px 4px,4px 4px;background-repeat:no-repeat}
.ob-doc-field select:hover{border-color:var(--ob-border-2)}
.ob-doc-field select:focus-visible{outline:none;border-color:color-mix(in srgb,var(--ob-mint) 55%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-doc-field select:disabled{opacity:.6;cursor:not-allowed}
.ob-doc-pickers__arrow{display:inline-grid;place-items:center;height:34px;flex:none;color:var(--ob-ink-3);padding:0 1px}
.ob-doc-pickers__retry{width:31px;height:34px;flex:none;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-doc-pickers__retry:hover{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 32%,transparent)}
.ob-doc-pair{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:7px;min-width:0}
.ob-doc-pair__side{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-doc-pair__side>span{font-size:8.5px;font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--ob-ink-3)}
.ob-doc-pair__side strong{font-size:11px;font-weight:640;line-height:1.45;color:var(--ob-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-doc-pair__side code{font:500 8.5px/1.45 var(--ob-mono);color:var(--ob-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ob-doc-pair__side.is-after{border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:linear-gradient(135deg,var(--ob-mint-soft),var(--ob-panel-2) 70%)}
.ob-doc-pair__arrow{display:inline-grid;place-items:center;color:var(--ob-ink-3)}
.ob-doc-compare__loading{display:flex;flex-direction:column;align-items:center;gap:8px;padding:24px 12px;text-align:center;font-size:10.5px;color:var(--ob-ink-3)}
.ob-doc-compare__loading svg{color:var(--ob-mint)}
.ob-doc-compare__loading .ob-doc-skel{height:34px;max-width:520px}
.ob-doc-compare__body{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-doc-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(66px,1fr));gap:6px}
.ob-doc-sum{display:flex;flex-direction:column;gap:2px;padding:8px 9px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2);min-width:0}
.ob-doc-sum span{font-size:9px;font-weight:600;letter-spacing:.04em;color:var(--ob-ink-3)}
.ob-doc-sum strong{font:710 18px/1.05 var(--ob-mono);letter-spacing:-.03em;color:var(--ob-ink);font-variant-numeric:tabular-nums}
.ob-doc-sum.is-added{border-color:color-mix(in srgb,var(--ob-mint) 28%,var(--ob-border));background:linear-gradient(140deg,var(--ob-mint-soft),var(--ob-panel-2) 74%)}
.ob-doc-sum.is-added strong{color:var(--ob-mint)}
.ob-doc-sum.is-updated{border-color:color-mix(in srgb,var(--ob-cyan) 28%,var(--ob-border));background:linear-gradient(140deg,var(--ob-cyan-soft),var(--ob-panel-2) 74%)}
.ob-doc-sum.is-updated strong{color:var(--ob-cyan)}
.ob-doc-sum.is-removed{border-color:color-mix(in srgb,var(--ob-rose) 28%,var(--ob-border));background:linear-gradient(140deg,var(--ob-rose-soft),var(--ob-panel-2) 74%)}
.ob-doc-sum.is-removed strong{color:var(--ob-rose)}
.ob-doc-sum.is-config{border-color:color-mix(in srgb,var(--ob-violet) 28%,var(--ob-border));background:linear-gradient(140deg,var(--ob-violet-soft),var(--ob-panel-2) 74%)}
.ob-doc-sum.is-config strong{color:var(--ob-violet)}
.ob-doc-identical{display:flex;align-items:center;gap:10px;padding:14px;border-radius:13px;border:1px dashed color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:var(--ob-mint-soft)}
.ob-doc-identical__glyph{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:var(--ob-panel-solid);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 30%,transparent)}
.ob-doc-identical strong{display:block;font-size:12px;font-weight:660;color:var(--ob-ink)}
.ob-doc-identical p{margin:2px 0 0;font-size:10.5px;line-height:1.6;color:var(--ob-ink-2)}
.ob-doc-diffgroup{min-width:0}
.ob-doc-diffgroup h4{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:11px;font-weight:670;letter-spacing:.01em;color:var(--ob-ink)}
.ob-doc-diffgroup h4 em{font:500 9px/1.2 var(--ob-mono);font-style:normal;color:var(--ob-ink-3);padding:2px 5px;border-radius:5px;background:var(--ob-panel-3)}
.ob-doc-diffgroup__dot{width:6px;height:6px;border-radius:50%;flex:none;background:var(--ob-ink-3)}
.ob-doc-diffgroup__dot.is-added{background:var(--ob-mint);box-shadow:0 0 7px rgba(111,242,210,.6)}
.ob-doc-diffgroup__dot.is-removed{background:var(--ob-rose);box-shadow:0 0 7px rgba(255,138,157,.55)}
.ob-doc-diffgroup__dot.is-updated{background:var(--ob-cyan);box-shadow:0 0 7px rgba(119,221,255,.55)}
.ob-doc-diffgroup__dot.is-config{background:var(--ob-violet);box-shadow:0 0 7px rgba(192,173,255,.55)}
.ob-doc-configlist{display:flex;flex-direction:column;gap:5px}
.ob-doc-configrow{display:grid;grid-template-columns:minmax(84px,.85fr) minmax(0,1.15fr) 14px minmax(0,1.15fr);align-items:center;gap:6px;padding:7px 9px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:10px;line-height:1.5;min-width:0}
.ob-doc-configrow__label{font-weight:640;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-doc-configrow__before,.ob-doc-configrow__after{padding:3px 6px;border-radius:6px;overflow-wrap:anywhere;min-width:0}
.ob-doc-configrow__before{background:var(--ob-rose-soft);color:var(--ob-ink-2);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ob-rose) 50%,transparent)}
.ob-doc-configrow__after{background:var(--ob-mint-soft);color:var(--ob-ink);font-weight:550}
.ob-doc-configrow>svg{color:var(--ob-ink-3);justify-self:center}
.ob-doc-addedlist{display:flex;flex-direction:column;gap:5px}
.ob-doc-added{display:flex;align-items:flex-start;gap:8px;padding:8px 9px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 22%,var(--ob-border));background:linear-gradient(130deg,var(--ob-mint-soft),var(--ob-panel-2) 75%);min-width:0}
.ob-doc-added.is-removed{border-color:color-mix(in srgb,var(--ob-rose) 24%,var(--ob-border));background:linear-gradient(130deg,var(--ob-rose-soft),var(--ob-panel-2) 75%)}
.ob-doc-added__glyph{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;border-radius:7px;background:var(--ob-panel-solid);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-doc-added.is-removed .ob-doc-added__glyph{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent)}
.ob-doc-added__main{flex:1;min-width:0}
.ob-doc-added__title{display:flex;align-items:center;gap:5px 7px;flex-wrap:wrap;min-width:0}
.ob-doc-added__title strong{font-size:11.5px;font-weight:640;color:var(--ob-ink);line-height:1.4}
.ob-doc-added__title code{font:500 8.5px/1.2 var(--ob-mono);padding:2px 5px;border-radius:5px;background:var(--ob-panel-3);color:var(--ob-ink-2)}
.ob-doc-added__meta{margin-top:3px;font-size:9.5px;line-height:1.55;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-doc-updates{gap:7px}
.ob-doc-update{border-color:var(--ob-border);background:var(--ob-panel-2)}
.ob-doc-update.is-open{border-color:color-mix(in srgb,var(--ob-cyan) 26%,var(--ob-border))}
.ob-doc-update__stat{display:inline-flex;align-items:center;gap:5px;flex:none;font:600 9px/1.2 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap}
.ob-doc-update__stat .is-diff{color:var(--ob-mint)}
.ob-doc-update .ob-review-change__head{padding:8px 9px}
.ob-doc-update .ob-review-change__body{padding:9px}
.ob-doc-compare__note{display:flex;align-items:flex-start;gap:5px;margin:2px 0 0;padding-top:9px;border-top:1px dashed var(--ob-border);font-size:9.5px;line-height:1.6;color:var(--ob-ink-3)}
.ob-doc-compare__note svg{flex:none;margin-top:1px;opacity:.8}

/* ---------- snapshot modal ---------- */
.ob-doc-modal{padding:22px}
.ob-doc-modal .ob-doc-dialog{width:min(540px,100%);padding:20px;border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:var(--ob-panel-solid);box-shadow:0 38px 96px -26px rgba(0,0,0,.78)}
.ob-doc-modal .ob-doc-dialog.is-danger{border-color:color-mix(in srgb,var(--ob-rose) 34%,var(--ob-border))}
.ob-doc-modal .ob-doc-dialog.is-create{border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border))}
.ob-doc-modal .ob-amodal__title h3{font-size:17px;font-weight:730;letter-spacing:-.018em;line-height:1.32;overflow-wrap:anywhere}
.ob-doc-modal .ob-amodal__desc strong{color:var(--ob-ink);font-weight:650}
.ob-doc-dialog__field{display:flex;flex-direction:column;gap:5px;margin:2px 0 12px}
.ob-doc-dialog__field>span{display:flex;align-items:baseline;gap:6px;font-size:11px;font-weight:620;color:var(--ob-ink)}
.ob-doc-dialog__field small{font-weight:450;font-size:9.5px;color:var(--ob-ink-3)}
.ob-doc-dialog__field input{width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink);font:500 12px/1.5 var(--ob-font);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-doc-dialog__field input::placeholder{color:var(--ob-ink-4)}
.ob-doc-dialog__field input:focus{outline:none;border-color:color-mix(in srgb,var(--ob-mint) 58%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-doc-dialog__info{display:flex;align-items:center;gap:5px 8px;flex-wrap:wrap;margin-bottom:14px}
.ob-doc-dialog__info span{display:inline-flex;align-items:center;gap:4px;padding:4px 7px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9.5px;color:var(--ob-ink-2)}
.ob-doc-dialog__info svg{color:var(--ob-mint);opacity:.85}
.ob-doc-dialog__info code{font:550 9px/1.2 var(--ob-mono);color:var(--ob-ink)}
.ob-doc-dialog__summary{display:flex;flex-direction:column;gap:0;margin:2px 0 13px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2);overflow:hidden}
.ob-doc-dialog__row{display:grid;grid-template-columns:94px minmax(0,1fr);gap:8px;align-items:center;padding:8px 11px;border-bottom:1px dashed var(--ob-border);font-size:11px;line-height:1.55}
.ob-doc-dialog__row:last-child{border-bottom:none}
.ob-doc-dialog__row>span:first-child{font-size:9.5px;font-weight:600;letter-spacing:.04em;color:var(--ob-ink-3)}
.ob-doc-dialog__row strong{font-weight:640;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-doc-dialog__row>span:last-child{min-width:0;overflow-wrap:anywhere}
.ob-doc-dialog__row code{font:550 10px/1.3 var(--ob-mono);color:var(--ob-ink)}
.ob-doc-dialog__row .ob-doc-kind{vertical-align:middle}
.ob-doc-dialog__toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 11px;margin-bottom:13px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-doc-dialog__toggletext{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-doc-dialog__toggletext strong{font-size:11px;font-weight:640;color:var(--ob-ink)}
.ob-doc-dialog__toggletext span{font-size:9.5px;line-height:1.55;color:var(--ob-ink-3)}
.ob-doc-dialog__toggle>.ob-switch,.ob-doc-dialog__toggle>button{flex:none}
.ob-doc-modalerror{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;margin-bottom:12px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,transparent);background:var(--ob-rose-soft);color:var(--ob-rose);font-size:10.5px;line-height:1.55}
.ob-doc-modalerror svg{flex:none;margin-top:1px}
.ob-doc-modalerror strong{display:block;font-weight:650;color:var(--ob-ink);font-size:11px}
.ob-doc-modalerror p{margin:1px 0 0;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-doc-modal .ob-amodal__actions{margin-top:4px}

/* ---------- responsive ---------- */
@container ob (max-width:1120px){
  .ob-doc-sections{columns:2}
  .ob-doc-hero{grid-template-columns:minmax(0,1fr) minmax(280px,auto);gap:18px;padding:23px 24px}
  .ob-doc-hero h2{font-size:clamp(24px,2.8vw,32px)}
  .ob-doc-time__grid{grid-template-columns:minmax(280px,320px) minmax(0,1fr)}
}
@container ob (max-width:1020px){
  .ob-doc-sections{columns:1}
  .ob-doc-time__grid{grid-template-columns:minmax(0,1fr)}
  .ob-doc-timeline{position:static}
  .ob-doc-snaps{max-height:330px}
  .ob-doc-timeline__foot{margin-top:0}
}
@container ob (max-width:900px){
  .ob-doc-hero{grid-template-columns:minmax(0,1fr);gap:18px;padding:22px 22px 20px}
  .ob-doc-hero__side{flex-direction:row;align-items:center;justify-content:flex-start;gap:16px;justify-self:stretch}
  .ob-doc-ring{width:146px;height:146px}
  .ob-doc-ring__center strong{font-size:29px}
  .ob-doc-ring__center span{font-size:9.5px}
  .ob-doc-ring__center small{font-size:8px}
  .ob-doc-stats{max-width:none;grid-template-columns:repeat(2,minmax(0,1fr));flex:1}
}
@container ob (max-width:760px){
  .ob-doc-report__head{padding:17px 16px 14px}
  .ob-doc-report__body{padding:15px 16px 17px;gap:14px}
  .ob-doc-report__tools{width:100%}
  .ob-doc-report__tools .ob-btn{flex:1 1 auto}
  .ob-doc-timeline,.ob-doc-compare{padding:14px 13px 13px}
  .ob-doc-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-doc-diffbar{flex-wrap:wrap}
  .ob-doc-diffbar__chips{width:100%;padding-left:38px}
  .ob-doc-hero h2{font-size:clamp(23px,4.3vw,29px)}
  .ob-doc-tab__text small{display:none}
  .ob-doc-tab__badge{padding:3px 6px;font-size:8.5px}
  .ob-doc-tab__icon{width:30px;height:30px;border-radius:9px}
  .ob-doc-tab{padding:8px 9px;gap:8px}
  .ob-doc-tab__text strong{font-size:12px}
}
@container ob (max-width:600px){
  .ob-doc-hero{padding:19px 16px 17px;border-radius:20px;gap:16px}
  .ob-doc-hero__side{flex-direction:column;align-items:stretch;gap:10px}
  .ob-doc-ring{width:138px;height:138px;align-self:center}
  .ob-doc-ring__center strong{font-size:27px}
  .ob-doc-stats{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ob-doc-stat{padding:6px 5px;flex-direction:column;align-items:center;justify-content:center;gap:2px}
  .ob-doc-stat span{font-size:8px;gap:3px}
  .ob-doc-stat strong{font-size:13px}
  .ob-doc-hero__actions{width:100%}
  .ob-doc-hero__actions .ob-btn{flex:1 1 auto;padding:0 11px;font-size:11.5px}
  .ob-doc-hero__meta>span{font-size:9.5px;padding:4px 7px}
  .ob-doc-tabs{gap:5px;padding:5px;border-radius:15px}
  .ob-doc-tab{flex-wrap:wrap;gap:6px;padding:8px}
  .ob-doc-tab__text{flex:1 1 66px}
  .ob-doc-tab__badge{display:none}
  .ob-doc-report__head{padding:15px 13px 12px}
  .ob-doc-report__lead h3{font-size:18px}
  .ob-doc-report__body{padding:13px 13px 15px;gap:13px}
  .ob-doc-section{padding:12px 11px 7px;border-radius:14px}
  .ob-doc-check{gap:7px;padding:7px 0}
  .ob-doc-diffbar__chips{padding-left:0}
  .ob-doc-error{flex-wrap:wrap}
  .ob-doc-error .ob-btn{margin-left:24px}
  .ob-doc-loading__skels{grid-template-columns:minmax(0,1fr)}
  .ob-doc-pickers{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr) 32px;align-items:end;gap:5px}
  .ob-doc-field{grid-column:auto;min-width:0;flex:none}
  .ob-doc-pickers__arrow{padding:0;height:34px}
  .ob-doc-pickers__retry{width:32px}
  .ob-doc-pair{grid-template-columns:minmax(0,1fr);gap:5px}
  .ob-doc-pair__arrow{transform:rotate(90deg);height:16px}
  .ob-doc-summary{grid-template-columns:repeat(3,minmax(0,1fr))}
  .ob-doc-configrow{grid-template-columns:minmax(0,1fr) 13px minmax(0,1fr);gap:5px}
  .ob-doc-configrow__label{grid-column:1 / -1}
  .ob-doc-configrow>svg{transform:rotate(90deg)}
  .ob-doc-timeline__actions .ob-btn{flex:1 1 auto}
}
@container ob (max-width:420px){
  .ob-doc-hero h2{font-size:23px;line-height:1.22}
  .ob-doc-hero__desc{font-size:11.5px;line-height:1.72}
  .ob-doc-hero__actions .ob-btn--ghostlight{flex:1 1 42%}
  .ob-doc-tab__text strong{font-size:11.5px}
  .ob-doc-tab__text small{display:none}
  .ob-doc-metrics{gap:6px}
  .ob-doc-metric{padding:8px 8px;gap:7px}
  .ob-doc-metric strong{font-size:17px}
  .ob-doc-metric__icon{width:26px;height:26px}
  .ob-doc-pickers{grid-template-columns:minmax(0,1fr) 15px minmax(0,1fr);}
  .ob-doc-pickers__retry{grid-column:1 / -1;width:100%;height:30px}
  .ob-doc-summary{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-doc-snap__meta{font-size:8.5px;gap:2px 6px}
  .ob-doc-snaps{max-height:300px}
  .ob-doc-update .ob-review-change__head{padding:7px}
  .ob-doc-added{padding:7px}
}

@container ob (max-width:640px){
  .ob-doc-modal{padding:10px;align-items:flex-end}
  .ob-doc-modal .ob-doc-dialog{width:100%;max-height:calc(100dvh - 20px);padding:15px 14px;border-radius:18px}
  .ob-doc-modal .ob-amodal__glyph{width:35px;height:35px;border-radius:10px}
  .ob-doc-modal .ob-amodal__title h3{font-size:15px}
  .ob-doc-dialog__row{grid-template-columns:84px minmax(0,1fr);padding:7px 9px;font-size:10.5px}
  .ob-doc-dialog__toggle{padding:9px;gap:9px}
  .ob-doc-dialog__toggletext span{font-size:9px}
  .ob-doc-modal .ob-amodal__actions .ob-btn{flex:1 1 auto}
}
@media (prefers-reduced-motion: reduce){
  .ob-doc-hero__bg i{animation:none}
  .ob-doc-ring.is-checking .ob-doc-ring__progress{animation:none}
  .ob-doc-tab,.ob-doc-snap,.ob-doc-ring__progress{transition:none}
}
@keyframes ob-doc-drift{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-22px,18px,0) scale(1.1)}}
@keyframes ob-doc-pulse{0%,100%{opacity:.55}50%{opacity:1}}
`;
