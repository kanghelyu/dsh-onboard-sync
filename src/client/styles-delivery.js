// Delivery Health (v10) — 交付健康。样式只作用于 .ob-del-*。
const css = `
.ob-del{--del-ok:#70f2d2;--del-warn:#ffc56e;--del-error:#ff8fa8;--del-vd:var(--del-ok);gap:16px}
.ob-del-headchips{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.ob-del-headchip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 74%,transparent);color:var(--ob-ink-2);font-size:11.5px;white-space:nowrap}
.ob-del-headchip .ob-icon{color:var(--ob-mint)}
.ob-del-alert{display:flex;align-items:center;gap:9px;padding:10px 13px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,var(--ob-border));background:var(--ob-rose-soft);color:var(--ob-ink);font-size:12px;line-height:1.6}
.ob-del-alert>span{flex:1;min-width:0;overflow-wrap:anywhere}
.ob-del-loading{display:flex;flex-direction:column;gap:14px}
.ob-del-sk{display:block;border-radius:22px;background:linear-gradient(100deg,var(--ob-panel-2),var(--ob-panel-3),var(--ob-panel-2));background-size:220% 100%;animation:ob-del-shimmer 1.45s linear infinite;border:1px solid var(--ob-border)}
.ob-del-sk--hero{height:330px}
.ob-del-sk--steps{height:300px}
.ob-del-sk-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ob-del-sk--panel{height:250px}
@keyframes ob-del-shimmer{to{background-position:-220% 0}}
.ob-del-empty{padding:10px 0}
.ob-del-muted{font-size:11.5px;color:var(--ob-ink-3);margin:0}

/* ---------- hero ---------- */
.ob-del-hero{--del-vd:var(--del-ok);position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.22fr) minmax(290px,.78fr);align-items:center;gap:24px;padding:32px 34px 28px;border-radius:28px;border:1px solid color-mix(in srgb,var(--del-vd) 26%,rgba(255,255,255,.08));background:linear-gradient(118deg,#03131b 0%,#07212d 46%,#111a3a 100%);color:#eaf8f8;box-shadow:0 30px 80px -46px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.09)}
.ob-del-hero.is-ok{--del-vd:var(--del-ok)}
.ob-del-hero.is-warn{--del-vd:var(--del-warn)}
.ob-del-hero.is-error{--del-vd:var(--del-error)}
.ob-del-hero::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(160,240,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(160,240,255,.045) 1px,transparent 1px);background-size:38px 38px;-webkit-mask-image:radial-gradient(95% 130% at 78% 18%,#000 12%,transparent 74%);mask-image:radial-gradient(95% 130% at 78% 18%,#000 12%,transparent 74%)}
.ob-del-hero__bg{position:absolute;inset:0;z-index:-2;pointer-events:none;overflow:hidden}
.ob-del-hero__bg i{position:absolute;border-radius:50%;filter:blur(4px)}
.ob-del-hero__bg i:nth-child(1){width:440px;height:440px;right:-110px;top:-180px;background:radial-gradient(circle at 40% 42%,color-mix(in srgb,var(--del-vd) 42%,transparent),rgba(110,150,255,.16) 45%,transparent 70%)}
.ob-del-hero__bg i:nth-child(2){width:360px;height:360px;right:90px;bottom:-250px;background:radial-gradient(circle,rgba(150,126,255,.36),transparent 68%)}
.ob-del-hero__bg i:nth-child(3){width:230px;height:230px;left:-120px;top:-140px;background:radial-gradient(circle,rgba(110,220,255,.15),transparent 68%)}
.ob-del-hero__bg i:nth-child(4){width:110px;height:110px;right:36%;bottom:-70px;background:radial-gradient(circle,color-mix(in srgb,var(--del-vd) 28%,transparent),transparent 70%)}
.ob-del-hero__copy{min-width:0;position:relative;z-index:1}
.ob-del-kicker{display:inline-flex;align-items:center;gap:8px;font-family:var(--ob-mono);font-size:10.5px;letter-spacing:.15em;color:color-mix(in srgb,var(--del-vd) 72%,#fff);text-transform:uppercase}
.ob-del-kicker i{width:6px;height:6px;border-radius:50%;background:var(--del-vd);box-shadow:0 0 0 4px color-mix(in srgb,var(--del-vd) 16%,transparent),0 0 14px color-mix(in srgb,var(--del-vd) 80%,transparent);animation:ob-del-ping 2.8s ease-in-out infinite}
@keyframes ob-del-ping{0%,100%{box-shadow:0 0 0 3px color-mix(in srgb,var(--del-vd) 12%,transparent),0 0 10px color-mix(in srgb,var(--del-vd) 60%,transparent)}50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--del-vd) 5%,transparent),0 0 20px color-mix(in srgb,var(--del-vd) 90%,transparent)}}
.ob-del-hero h2{font-size:clamp(24px,2.8cqw,37px);line-height:1.22;letter-spacing:-.032em;font-weight:750;margin:12px 0 11px;color:#f3fdfc;max-width:640px;text-wrap:balance}
.ob-del-hero h2 em{font-style:normal;background:linear-gradient(96deg,color-mix(in srgb,var(--del-vd) 88%,#fff) 10%,#a8dcff 58%,#c8b3ff 96%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ob-del-hero p{font-size:12.8px;line-height:1.78;color:#b9d5da;margin:0;max-width:620px;overflow-wrap:anywhere}
.ob-del-hero__meta{display:flex;flex-wrap:wrap;gap:7px 13px;margin-top:14px;font-size:11.5px;color:#a8cbd0}
.ob-del-hero__meta span{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow-wrap:anywhere}
.ob-del-hero__meta .ob-icon{flex:none;color:var(--del-vd)}
.ob-del-hero__actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.ob-del-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:37px;padding:0 15px;border-radius:11px;font:inherit;font-size:12px;font-weight:650;letter-spacing:-.005em;cursor:pointer;border:1px solid transparent;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease;white-space:nowrap;text-decoration:none}
.ob-copy.ob-del-btn span{display:inline}
.ob-del-btn:disabled{opacity:.55;cursor:not-allowed}
.ob-del-btn:focus-visible{outline:2px solid #9df6e5;outline-offset:2px}
.ob-del-btn--primary{background:linear-gradient(135deg,#9af7e3,#61e5c8);color:#03221f;box-shadow:0 12px 26px -14px rgba(90,240,210,.8),inset 0 1px 0 rgba(255,255,255,.4)}
.ob-del-btn--primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 16px 30px -14px rgba(90,240,210,.9)}
.ob-del-btn--primary.is-copied{background:#b8ffef}
.ob-del-btn--ghost{background:rgba(255,255,255,.055);border-color:rgba(170,235,245,.24);color:#dff5f6;backdrop-filter:blur(6px)}
.ob-del-btn--ghost:hover:not(:disabled){background:rgba(255,255,255,.1);border-color:rgba(170,235,245,.42)}
.ob-del-btn--small{height:33px;padding:0 11px;border-radius:9px;border:1px solid var(--ob-border);background:var(--ob-panel-solid);color:var(--ob-ink);font-size:11.5px}
.ob-del-btn--small:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-mint) 42%,var(--ob-border));color:var(--ob-mint)}
.ob-del-hero__seal{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;position:relative;z-index:1}
.ob-del-seal{--del-vd:var(--del-ok);position:relative;width:262px;height:262px;display:grid;place-items:center;flex:none}
.ob-del-seal.is-ok{--del-vd:var(--del-ok)}
.ob-del-seal.is-warn{--del-vd:var(--del-warn)}
.ob-del-seal.is-error{--del-vd:var(--del-error)}
.ob-del-seal::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 200deg,transparent 0 7%,color-mix(in srgb,var(--del-vd) 80%,transparent) 17%,transparent 30%,color-mix(in srgb,var(--del-vd) 34%,transparent) 54%,transparent 68%,color-mix(in srgb,var(--del-vd) 68%,transparent) 84%,transparent 95%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1px));mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1px));animation:ob-del-spin 26s linear infinite;opacity:.9}
.ob-del-seal::after{content:"";position:absolute;inset:25px;border-radius:50%;border:1px dashed color-mix(in srgb,var(--del-vd) 30%,transparent);animation:ob-del-spin 60s linear infinite reverse}
@keyframes ob-del-spin{to{transform:rotate(360deg)}}
.ob-del-seal__halo{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--del-vd) 24%,transparent),transparent 68%);filter:blur(8px);animation:ob-del-breathe 5.2s ease-in-out infinite}
@keyframes ob-del-breathe{0%,100%{opacity:.65;transform:scale(.97)}50%{opacity:1;transform:scale(1.03)}}
.ob-del-seal__ring{position:absolute;inset:40px;border-radius:50%;border:1px solid color-mix(in srgb,var(--del-vd) 26%,transparent);box-shadow:inset 0 0 36px rgba(0,0,0,.45),0 0 34px -10px color-mix(in srgb,var(--del-vd) 46%,transparent)}
.ob-del-seal__core{position:relative;z-index:1;width:172px;height:172px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 16px;background:radial-gradient(circle at 42% 28%,#173440 0%,#071a24 56%,#050f1a 100%);border:1px solid color-mix(in srgb,var(--del-vd) 44%,transparent);box-shadow:0 24px 50px -20px rgba(0,0,0,.82),inset 0 1px 0 rgba(255,255,255,.12),0 0 38px -12px color-mix(in srgb,var(--del-vd) 50%,transparent)}
.ob-del-seal__kicker{font-family:var(--ob-mono);font-size:7.5px;letter-spacing:.18em;color:color-mix(in srgb,var(--del-vd) 72%,#cfe);text-transform:uppercase;margin-bottom:5px}
.ob-del-seal__icon{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:13px;background:color-mix(in srgb,var(--del-vd) 12%,transparent);border:1px solid color-mix(in srgb,var(--del-vd) 34%,transparent);color:var(--del-vd);margin-bottom:5px;box-shadow:0 0 22px -8px color-mix(in srgb,var(--del-vd) 60%,transparent)}
.ob-del-seal__core strong{font-size:20px;line-height:1.24;font-weight:740;letter-spacing:-.02em;color:#f4fffd;text-wrap:balance}
.ob-del-seal__sub{font-size:9px;letter-spacing:.08em;color:#94bdc2;margin-top:2px}
.ob-del-seal__core em{font-style:normal;font-family:var(--ob-mono);font-size:8.5px;letter-spacing:.04em;color:var(--del-vd);margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.1);white-space:nowrap}
.ob-del-seal__spark{position:absolute;border-radius:50%;background:var(--del-vd);box-shadow:0 0 10px var(--del-vd);opacity:.75;animation:ob-del-twinkle 3.4s ease-in-out infinite}
.ob-del-seal__spark--a{width:4px;height:4px;top:18%;right:13%}
.ob-del-seal__spark--b{width:3px;height:3px;bottom:21%;left:9%;animation-delay:1.1s}
.ob-del-seal__spark--c{width:2px;height:2px;top:34%;left:6%;animation-delay:2s}
@keyframes ob-del-twinkle{0%,100%{opacity:.2;transform:scale(.8)}50%{opacity:.95;transform:scale(1.25)}}
.ob-del-hero__sealcap{display:flex;align-items:center;justify-content:space-between;gap:9px;width:min(100%,300px);font-size:10.5px;color:#b6d7db;flex-wrap:wrap}
.ob-del-hero__sealcap>span{display:inline-flex;align-items:center;gap:6px;min-width:0}
.ob-del-hero__sealcap .is-dot{width:6px;height:6px;border-radius:50%;flex:none;box-shadow:0 0 8px currentColor}
.ob-del-hero__sealcap .is-dot.is-ok{background:var(--del-ok);color:var(--del-ok)}
.ob-del-hero__sealcap .is-dot.is-warn{background:var(--del-warn);color:var(--del-warn)}
.ob-del-hero__sealcap .is-dot.is-error{background:var(--del-error);color:var(--del-error)}
.ob-del-hero__sealcap .ob-textbtn--light{display:inline-flex;align-items:center;gap:3px;color:#c9ebee;white-space:nowrap;border-bottom:1px solid rgba(201,235,238,.25);padding-bottom:1px}
.ob-del-hero__sealcap .ob-textbtn--light:hover{color:#fff;border-color:#fff}

/* ---------- reasons ---------- */
.ob-del-reasons{--del-vd:var(--del-warn);position:relative;padding:15px 18px 14px;border-radius:18px;border:1px solid color-mix(in srgb,var(--del-vd) 34%,var(--ob-border));background:linear-gradient(135deg,color-mix(in srgb,var(--del-vd) 8%,var(--ob-panel)),var(--ob-panel) 70%);display:flex;flex-direction:column;gap:9px;overflow:hidden}
.ob-del-reasons.is-warn{--del-vd:var(--del-warn)}
.ob-del-reasons.is-error{--del-vd:var(--del-error)}
.ob-del-reasons::before{content:"";position:absolute;left:0;top:16px;bottom:16px;width:2px;border-radius:2px;background:var(--del-vd)}
.ob-del-reasons__head{display:flex;align-items:center;gap:9px}
.ob-del-reasons__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;background:color-mix(in srgb,var(--del-vd) 13%,transparent);border:1px solid color-mix(in srgb,var(--del-vd) 30%,transparent);color:var(--del-vd)}
.ob-del-reasons__head h3{font-size:13.5px;font-weight:700;letter-spacing:-.012em;color:var(--ob-ink);margin:0 0 1px}
.ob-del-reasons__head p{font-size:10.5px;line-height:1.55;color:var(--ob-ink-3);margin:0}
.ob-del-reasons ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.ob-del-reasons li{display:flex;align-items:flex-start;gap:7px;font-size:11.5px;line-height:1.62;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-del-reasons li>span{display:inline-grid;place-items:center;width:16px;height:16px;flex:none;margin-top:2px;border-radius:50%;background:color-mix(in srgb,var(--del-vd) 12%,transparent);color:var(--del-vd);font-family:var(--ob-mono);font-size:8.5px;font-weight:600}
.ob-del-reasons__actions{display:flex;flex-wrap:wrap;gap:6px;padding-top:2px}
.ob-del-reasons__actions .ob-btn{min-height:30px;font-size:11px}

/* ---------- stats ---------- */
.ob-del-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.ob-del-stat{min-width:0;padding:14px 15px 13px;border-radius:16px;border:1px solid var(--ob-border);background:var(--ob-panel);backdrop-filter:blur(14px);display:flex;flex-direction:column;gap:5px;overflow:hidden}
.ob-del-stat.is-ok{border-color:color-mix(in srgb,var(--ob-mint) 32%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel)),var(--ob-panel) 72%)}
.ob-del-stat.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-amber) 8%,var(--ob-panel)),var(--ob-panel) 72%)}
.ob-del-stat.is-error{border-color:color-mix(in srgb,var(--ob-rose) 34%,var(--ob-border));background:linear-gradient(150deg,color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel)),var(--ob-panel) 72%)}
.ob-del-stat__label{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;letter-spacing:.04em;color:var(--ob-ink-3);text-transform:uppercase}
.ob-del-stat__label .ob-icon{color:var(--ob-mint)}
.ob-del-stat.is-warn .ob-del-stat__label .ob-icon{color:var(--ob-amber)}
.ob-del-stat.is-error .ob-del-stat__label .ob-icon{color:var(--ob-rose)}
.ob-del-stat strong{font-size:19px;line-height:1.26;letter-spacing:-.02em;font-weight:700;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-del-stat strong small{font-size:11.5px;font-weight:500;color:var(--ob-ink-3);letter-spacing:0}
.ob-del-stat>small{font-size:11px;line-height:1.5;color:var(--ob-ink-3);overflow-wrap:anywhere}

/* ---------- guide ---------- */
.ob-del-guide{padding:20px 22px 18px;display:flex;flex-direction:column;gap:14px}
.ob-del-sectionhead{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap}
.ob-del-sectionhead>div:first-child{min-width:0;flex:1 1 300px}
.ob-del-sectionhead h3{font-size:19px;line-height:1.32;letter-spacing:-.022em;font-weight:720;margin:5px 0 4px;color:var(--ob-ink)}
.ob-del-sectionhead p{font-size:11.5px;line-height:1.68;color:var(--ob-ink-2);margin:0;max-width:680px;overflow-wrap:anywhere}
.ob-del-sectionhead--tight{align-items:center;margin-bottom:12px}
.ob-del-sectionhead--tight h3{font-size:16px;margin-bottom:0}
.ob-del-progress{display:flex;flex-direction:column;gap:6px;width:170px;flex:none}
.ob-del-progress__num{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.ob-del-progress__num strong{font-family:var(--ob-mono);font-size:23px;line-height:1;font-weight:600;letter-spacing:-.04em;color:var(--ob-ink)}
.ob-del-progress__num strong small{font-size:10px;font-weight:500;color:var(--ob-ink-3);margin-left:1px}
.ob-del-progress__num span{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-del-progress__bar{height:5px;border-radius:99px;background:var(--ob-panel-3);overflow:hidden;border:1px solid var(--ob-border)}
.ob-del-progress__bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 0 10px rgba(110,240,215,.45);transition:width .4s ease}
.ob-del-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ob-del-step{display:grid;grid-template-columns:30px minmax(0,1fr);gap:11px;padding-bottom:11px;min-width:0}
.ob-del-step:last-child{padding-bottom:0}
.ob-del-step__rail{display:flex;flex-direction:column;align-items:center;gap:0}
.ob-del-step__num{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:50%;border:1px solid var(--ob-border);background:var(--ob-panel-solid);font-family:var(--ob-mono);font-size:10.5px;font-weight:600;color:var(--ob-ink-3);transition:all .2s ease}
.ob-del-step__rail>i{flex:1;width:1px;margin:3px 0 0;background:linear-gradient(var(--ob-border),transparent);min-height:14px}
.ob-del-step:last-child .ob-del-step__rail>i{display:none}
.ob-del-step__body{min-width:0;padding:9px 12px 10px;border-radius:13px;border:1px solid transparent;transition:background .18s ease,border-color .18s ease}
.ob-del-step.is-done .ob-del-step__num{background:color-mix(in srgb,var(--ob-mint) 12%,var(--ob-panel-solid));border-color:color-mix(in srgb,var(--ob-mint) 40%,transparent);color:var(--ob-mint)}
.ob-del-step.is-attention .ob-del-step__num{background:color-mix(in srgb,var(--ob-amber) 12%,var(--ob-panel-solid));border-color:color-mix(in srgb,var(--ob-amber) 42%,transparent);color:var(--ob-amber)}
.ob-del-step.is-next .ob-del-step__num{border-color:color-mix(in srgb,var(--ob-mint) 55%,var(--ob-border));color:var(--ob-mint);box-shadow:0 0 0 4px color-mix(in srgb,var(--ob-mint) 10%,transparent)}
.ob-del-step.is-next .ob-del-step__body{background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 6%,var(--ob-panel-2)),var(--ob-panel-2));border-color:color-mix(in srgb,var(--ob-mint) 22%,var(--ob-border))}
.ob-del-step__top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:2px}
.ob-del-step__kicker{font-family:var(--ob-mono);font-size:9px;letter-spacing:.12em;color:var(--ob-ink-3)}
.ob-del-step__state{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;font-size:9.5px;font-weight:600;background:var(--ob-panel-3);color:var(--ob-ink-3);border:1px solid var(--ob-border)}
.ob-del-step__state.is-done{background:color-mix(in srgb,var(--ob-mint) 10%,transparent);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-del-step__state.is-attention{background:color-mix(in srgb,var(--ob-amber) 10%,transparent);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 30%,transparent)}
.ob-del-step__state.is-todo{background:color-mix(in srgb,var(--ob-mint) 8%,transparent);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-del-step__body h4{font-size:13.5px;font-weight:680;letter-spacing:-.012em;line-height:1.4;margin:0 0 2px;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-del-step__body p{font-size:11.5px;line-height:1.66;color:var(--ob-ink-2);margin:0 0 7px;overflow-wrap:anywhere}
.ob-del-step__body .ob-btn{min-height:30px;font-size:11px}
.ob-del-guide__hint{display:flex;align-items:flex-start;gap:5px;margin:0;padding-top:10px;border-top:1px dashed var(--ob-border);font-size:10.5px;line-height:1.6;color:var(--ob-ink-3)}
.ob-del-guide__hint .ob-icon{flex:none;margin-top:1px;color:var(--ob-cyan)}

/* ---------- columns: checklist + facts/boundaries ---------- */
.ob-del-columns{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);gap:12px;align-items:start}
.ob-del-checks{padding:20px 20px 16px;min-width:0}
.ob-del-countchip{display:inline-flex;align-items:center;height:27px;padding:0 10px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-family:var(--ob-mono);font-size:10px;letter-spacing:.03em;color:var(--ob-ink-2);white-space:nowrap}
.ob-del-checklist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ob-del-check{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:9px;align-items:flex-start;padding:10px 2px;border-bottom:1px dashed var(--ob-border)}
.ob-del-check:last-child{border-bottom:0;padding-bottom:2px}
.ob-del-check__icon{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;margin-top:1px;background:var(--ob-panel-3);color:var(--ob-ink-3);border:1px solid var(--ob-border)}
.ob-del-check.is-ok .ob-del-check__icon{background:color-mix(in srgb,var(--ob-mint) 11%,transparent);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-del-check.is-warn .ob-del-check__icon{background:color-mix(in srgb,var(--ob-amber) 11%,transparent);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 30%,transparent)}
.ob-del-check.is-error .ob-del-check__icon{background:color-mix(in srgb,var(--ob-rose) 11%,transparent);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent)}
.ob-del-check__copy{min-width:0}
.ob-del-check__copy strong{display:block;font-size:12px;font-weight:650;line-height:1.45;color:var(--ob-ink);margin-bottom:1px;overflow-wrap:anywhere}
.ob-del-check__copy p{font-size:10.5px;line-height:1.62;color:var(--ob-ink-3);margin:0;overflow-wrap:anywhere}
.ob-del-check__pill{display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:6px;font-size:9.5px;font-weight:600;white-space:nowrap;background:var(--ob-panel-3);color:var(--ob-ink-3);border:1px solid var(--ob-border);margin-top:2px}
.ob-del-check.is-ok .ob-del-check__pill{background:color-mix(in srgb,var(--ob-mint) 10%,transparent);color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 26%,transparent)}
.ob-del-check.is-warn .ob-del-check__pill{background:color-mix(in srgb,var(--ob-amber) 10%,transparent);color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent)}
.ob-del-check.is-error .ob-del-check__pill{background:color-mix(in srgb,var(--ob-rose) 10%,transparent);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent)}
.ob-del-footnote{display:flex;align-items:flex-start;gap:5px;margin:11px 0 0;padding-top:10px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.62;color:var(--ob-ink-3)}
.ob-del-footnote .ob-icon{flex:none;margin-top:1px;color:var(--ob-cyan)}
.ob-del-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.ob-del-panel{padding:18px 18px 16px;min-width:0}
.ob-del-facts{margin:0;display:flex;flex-direction:column}
.ob-del-facts>div{display:grid;grid-template-columns:104px minmax(0,1fr);gap:9px;align-items:start;padding:8px 0;border-bottom:1px dashed var(--ob-border)}
.ob-del-facts>div:first-child{padding-top:0}
.ob-del-facts>div:last-child{border-bottom:0;padding-bottom:0}
.ob-del-facts dt{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;color:var(--ob-ink-3);line-height:1.55;padding-top:1px}
.ob-del-facts dt .ob-icon{flex:none;color:var(--ob-mint)}
.ob-del-facts dd{margin:0;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-del-facts dd strong{font-size:11.5px;font-weight:620;line-height:1.5;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-del-facts dd span{font-size:10.5px;line-height:1.6;color:var(--ob-ink-3);overflow-wrap:anywhere}
.ob-del-boundaries ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
.ob-del-boundaries li{display:flex;align-items:flex-start;gap:7px}
.ob-del-boundaries li>span{display:inline-grid;place-items:center;width:18px;height:18px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--ob-mint) 10%,transparent);border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);color:var(--ob-mint);margin-top:1px}
.ob-del-boundaries li p{font-size:11px;line-height:1.62;color:var(--ob-ink-2);margin:0;overflow-wrap:anywhere}

/* ---------- raw markdown ---------- */
.ob-del-raw{padding:18px 20px 15px;min-width:0}
.ob-del-raw .ob-del-sectionhead p{max-width:620px}
.ob-del-raw__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-del-raw__details{margin-top:2px}
.ob-del-raw__details summary{display:flex;align-items:center;gap:7px;flex-wrap:wrap;list-style:none;cursor:pointer;padding:8px 10px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:11.5px;font-weight:550;color:var(--ob-ink-2);transition:border-color .15s ease,color .15s ease}
.ob-del-raw__details summary::-webkit-details-marker{display:none}
.ob-del-raw__details summary:hover{border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border));color:var(--ob-ink)}
.ob-del-raw__details summary .ob-icon{color:var(--ob-mint);flex:none}
.ob-del-raw__details summary span{margin-left:auto;font-family:var(--ob-mono);font-size:9.5px;color:var(--ob-ink-3);overflow-wrap:anywhere;text-align:right}
.ob-del-raw__details summary::after{content:"展开";font-size:10px;color:var(--ob-ink-3);margin-left:4px}
.ob-del-raw__details[open] summary::after{content:"收起"}
.ob-del-raw__details pre{margin:9px 0 0;padding:14px 14px 15px;border-radius:13px;border:1px solid rgba(130,225,225,.18);background:linear-gradient(165deg,#04151d,#061a25 58%,#0b1628);color:#d3eef0;font-family:var(--ob-mono);font-size:10.5px;line-height:1.72;white-space:pre-wrap;overflow-wrap:anywhere;max-height:400px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.ob-del-privacy{display:flex;align-items:flex-start;justify-content:center;gap:6px;margin:0;padding:0 12px;font-size:10.5px;line-height:1.62;color:var(--ob-ink-3);text-align:center}
.ob-del-privacy .ob-icon{flex:none;margin-top:2px;color:var(--ob-mint)}

/* Readability floor for verdict, guide and report copy. Phone rules below
   replace several of these sizes with their own 11px+ values. */
.ob-del .ob-eyebrow,.ob-del-kicker,.ob-del-seal__kicker,.ob-del-seal__sub,.ob-del-seal__core em,
.ob-del-hero__sealcap,.ob-del-reasons__head p,.ob-del-stat__label,
.ob-del-progress__num strong small,.ob-del-progress__num span,
.ob-del-reasons li>span,.ob-del-step__num,.ob-del-step__kicker,
.ob-del-step__state,.ob-del-guide__hint,.ob-del-countchip,.ob-del-check__copy p,
.ob-del-check__pill,.ob-del-footnote,.ob-del-facts dt,.ob-del-facts dd span,
.ob-del-raw__details summary span,.ob-del-raw__details summary::after,
.ob-del-raw__details pre,.ob-del-privacy{font-size:11px}

/* ---------- responsive ---------- */
@container ob (max-width: 1180px){
  .ob-del-hero{padding:28px 28px 25px;gap:18px;grid-template-columns:minmax(0,1.18fr) minmax(240px,.82fr)}
  .ob-del-seal{width:232px;height:232px}
  .ob-del-seal__core{width:154px;height:154px}
  .ob-del-seal__ring{inset:36px}
  .ob-del-seal::after{inset:22px}
  .ob-del-seal__core strong{font-size:18px}
  .ob-del-seal__icon{width:36px;height:36px;margin-bottom:3px}
  .ob-del-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-del-columns{grid-template-columns:minmax(0,1fr)}
  .ob-del-side{display:grid;grid-template-columns:1fr 1fr;align-items:start}
}
@container ob (max-width: 980px){
  .ob-del-hero{grid-template-columns:minmax(0,1fr);padding:26px 24px 22px}
  .ob-del-hero h2{font-size:clamp(24px,5.2cqw,35px)}
  .ob-del-hero__seal{gap:4px;margin-top:2px}
  .ob-del-seal{width:224px;height:224px}
  .ob-del-seal__core{width:148px;height:148px}
  .ob-del-hero__sealcap{width:min(100%,290px)}
  .ob-del-side{display:flex}
  .ob-del-step__body{padding:8px 10px 9px}
  .ob-del-sk--hero{height:420px}
}
@container ob (max-width: 700px){
  .ob-del-headchips{justify-content:flex-start}
  .ob-del-hero{padding:22px 18px 20px;border-radius:24px}
  .ob-del-hero h2{font-size:26px}
  .ob-del-seal{width:212px;height:212px}
  .ob-del-seal__core{width:142px;height:142px}
  .ob-del-reasons{padding:13px 14px 12px}
  .ob-del-guide,.ob-del-checks,.ob-del-raw,.ob-del-panel{padding-left:15px;padding-right:15px}
  .ob-del-progress{width:100%}
  .ob-del-progress__bar{width:100%}
  .ob-del-check{grid-template-columns:26px minmax(0,1fr);gap:8px}
  .ob-del-check__pill{grid-column:2;justify-self:start;margin-top:-2px}
  .ob-del-raw__actions{width:100%}
}
@container ob (max-width: 480px){
  .ob-del-hero{padding:20px 15px 17px}
  .ob-del-hero h2{font-size:23px}
  .ob-del-hero h2 br{display:none}
  .ob-del-hero p{font-size:12px}
  .ob-del-hero__actions .ob-del-btn{flex:1 1 auto}
  .ob-del-seal{width:196px;height:196px}
  .ob-del-seal__core{width:132px;height:132px;padding:0 12px}
  .ob-del-seal__core strong{font-size:16px}
  .ob-del-seal__kicker{font-size:6.5px;letter-spacing:.13em;margin-bottom:3px}
  .ob-del-seal__icon{width:32px;height:32px;border-radius:10px;margin-bottom:2px}
  .ob-del-seal__ring{inset:30px}
  .ob-del-seal::after{inset:18px}
  .ob-del-seal__core em{font-size:8px;margin-top:4px;padding-top:4px}
  .ob-del-stats{grid-template-columns:minmax(0,1fr)}
  .ob-del-stat{padding:12px 12px 11px}
  .ob-del-stat strong{font-size:17px}
  .ob-del-facts>div{grid-template-columns:minmax(0,1fr);gap:2px}
  .ob-del-raw__details summary span{flex-basis:100%;margin-left:24px;text-align:left}
  .ob-del-raw__details summary::after{margin-left:auto}
  .ob-del-step{grid-template-columns:26px minmax(0,1fr);gap:8px}
  .ob-del-step__num{width:25px;height:25px;font-size:9.5px}
}

/* ---------- phones: verdict + next action before editorial framing ---------- */
@container ob (max-width: 560px){
  .ob-del .ob-pagehead{flex-wrap:nowrap;align-items:center;gap:8px;margin-bottom:0;padding:0 2px}
  .ob-del .ob-pagehead>div:first-child{flex:1 1 auto;min-width:0}
  .ob-del .ob-pagehead .ob-eyebrow,.ob-del .ob-pagehead p{display:none}
  .ob-del .ob-pagehead h1{font-size:20px;line-height:1.2;margin:0;letter-spacing:-.025em}
  .ob-del-headchips{flex-wrap:nowrap;gap:6px}
  .ob-del-headchips .ob-del-headchip{display:none}
  .ob-del-headchips .ob-btn{min-height:36px;height:36px;padding:0 11px;font-size:11.5px}
  .ob-del-hero{display:flex;flex-direction:column;align-items:stretch;gap:11px;padding:16px 15px 15px;border-radius:22px}
  .ob-del-hero__seal{order:-1;gap:0;margin:0 auto}
  .ob-del-hero__sealcap{display:none}
  .ob-del-seal{width:188px;height:188px}
  .ob-del-seal__core{width:132px;height:132px;padding:0 10px}
  .ob-del-seal__kicker{display:none}
  .ob-del-seal__icon{width:30px;height:30px;border-radius:9px;margin-bottom:3px}
  .ob-del-seal__core strong{font-size:19px}
  .ob-del-seal__sub{font-size:11px;margin-top:1px}
  .ob-del-seal__core em{font-size:11px;margin-top:4px;padding-top:4px}
  .ob-del-seal__ring{inset:28px}
  .ob-del-seal::after{inset:17px}
  .ob-del-hero__copy{display:flex;flex-direction:column;gap:11px}
  .ob-del-kicker,.ob-del-hero h2,.ob-del-hero__meta{display:none}
  .ob-del-hero p{font-size:13px;line-height:1.68;margin:0}
  .ob-del-hero__actions{margin-top:0;gap:7px}
  .ob-del-hero__actions .ob-del-btn{flex:1 1 auto;min-height:40px;height:auto;padding:8px 12px;font-size:12px;white-space:normal;line-height:1.3}
  .ob-del .ob-eyebrow{font-size:11px;letter-spacing:.1em}
  .ob-del-muted{font-size:12px}
  .ob-del-reasons{padding:14px 14px 13px}
  .ob-del-reasons__head p{font-size:12px;line-height:1.6}
  .ob-del-reasons li{font-size:12.5px}
  .ob-del-reasons li>span{width:18px;height:18px;font-size:11px}
  .ob-del-reasons__actions .ob-btn{font-size:11.5px;min-height:36px}
  .ob-del-sectionhead p{font-size:12px;line-height:1.65}
  .ob-del-countchip{height:28px;font-size:11px}
  .ob-del-stat__label{font-size:11px}
  .ob-del-stat>small{font-size:11.5px}
  .ob-del-progress__num strong small,.ob-del-progress__num span{font-size:11px}
  .ob-del-step__num{width:28px;height:28px;font-size:11px}
  .ob-del-step__kicker{font-size:11px;letter-spacing:.1em}
  .ob-del-step__state{font-size:11px;height:22px;padding:0 7px}
  .ob-del-step__body p{font-size:12px;line-height:1.62}
  .ob-del-step__body .ob-btn{font-size:11.5px;min-height:36px}
  .ob-del-guide__hint{font-size:12px}
  .ob-del-check__copy p{font-size:11.5px;line-height:1.6}
  .ob-del-check__pill{font-size:11px;height:23px;padding:0 7px}
  .ob-del-footnote{font-size:11.5px}
  .ob-del-facts dt{font-size:11px}
  .ob-del-facts dd span{font-size:11.5px}
  .ob-del-boundaries li p{font-size:12px}
  .ob-del-raw__details summary{font-size:12px}
  .ob-del-raw__details summary span{font-size:11px}
  .ob-del-raw__details summary::after{font-size:11px}
  .ob-del-privacy{font-size:11.5px}
}
`;
export default css;
