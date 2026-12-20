// 同频 Onboard Sync — Authoring Studio (v5).
// Draft shelf, composer, release inspector and PR hand-off, all scoped under .ob-authoring.

export const authoring = String.raw`
/* ---------- page head ---------- */
.ob-authoring{min-width:0}
.ob-authoring__head{align-items:flex-end}
.ob-authoring__headcopy{min-width:0}
.ob-authoring__stats{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:3px}
.ob-authoring__pipeline{position:relative;overflow:hidden;border:1px solid var(--ob-border);border-radius:var(--ob-radius);padding:14px 15px 11px;background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel)) 58%,var(--ob-panel-solid));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-authoring__pipeline::before{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--ob-grid-line) 1px,transparent 1px),linear-gradient(90deg,var(--ob-grid-line) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);pointer-events:none}
.ob-authoring__flow{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-step{position:relative;display:flex;align-items:flex-start;gap:9px;min-width:0;padding:10px 10px 9px;border-radius:14px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 82%,transparent);transition:border-color .2s ease,background .2s ease,transform .2s ease,box-shadow .2s ease}
.ob-step:not(:last-child)::after{content:"";position:absolute;right:-8px;top:50%;width:6px;height:6px;border-top:1.5px solid var(--ob-border-strong);border-right:1.5px solid var(--ob-border-strong);transform:translateY(-50%) rotate(45deg);z-index:2;pointer-events:none}
.ob-step__num{position:absolute;top:8px;right:9px;font:700 9px/1 var(--ob-mono);color:var(--ob-ink-4);letter-spacing:.08em}
.ob-step__icon{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);transition:all .2s ease}
.ob-step__copy{display:flex;flex-direction:column;min-width:0;gap:1px;padding-right:10px}
.ob-step__eyebrow{font-size:8px;font-weight:750;letter-spacing:.16em;color:var(--ob-ink-4);line-height:1.4}
.ob-step__title{font-size:12px;font-weight:700;letter-spacing:-.005em;line-height:1.35;color:var(--ob-ink-2)}
.ob-step__desc{font-size:10px;line-height:1.45;color:var(--ob-ink-3);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ob-step__now{position:absolute;top:7px;right:7px;display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:6px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,transparent);color:var(--ob-mint);font-size:8.5px;font-weight:700;letter-spacing:.04em;white-space:nowrap}
.ob-step.is-done{border-color:color-mix(in srgb,var(--ob-mint) 18%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2))}
.ob-step.is-done .ob-step__icon{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:var(--ob-mint-soft)}
.ob-step.is-done .ob-step__title{color:var(--ob-ink)}
.ob-step.is-current{border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);background:linear-gradient(145deg,color-mix(in srgb,var(--ob-mint) 14%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 7%,var(--ob-panel-2)));box-shadow:0 14px 34px -22px color-mix(in srgb,var(--ob-mint) 70%,transparent),inset 0 1px 0 var(--ob-sheen);transform:translateY(-1px)}
.ob-step.is-current .ob-step__icon{color:#04231d;border-color:transparent;background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);box-shadow:0 8px 18px -10px color-mix(in srgb,var(--ob-mint) 75%,transparent)}
.ob-step.is-current .ob-step__title{color:var(--ob-ink)}
.ob-step.is-current .ob-step__eyebrow{color:var(--ob-mint)}
.ob-step.is-upcoming{opacity:.74}
.ob-authoring__flowfoot{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 3px 1px;font-size:10px;color:var(--ob-ink-3)}
.ob-authoring__flowfoot>span{display:inline-flex;align-items:center;gap:5px;min-width:0}
.ob-authoring__flowfoot .ob-icon{color:var(--ob-mint);opacity:.85}
.ob-authoring__flowfoot code{font-size:10px;color:var(--ob-ink-2);letter-spacing:-.01em}

/* ---------- draft shelf ---------- */
.ob-draftshelf{padding:17px 18px 14px;background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-solid) 92%,transparent),color-mix(in srgb,var(--ob-panel) 76%,transparent))}
.ob-draftshelf__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-draftshelf__head>div:first-child{min-width:0;flex:1 1 320px}
.ob-draftshelf__title{font-size:16px;font-weight:720;letter-spacing:-.018em;line-height:1.3}
.ob-draftshelf__desc{font-size:11px;line-height:1.6;color:var(--ob-ink-3);margin-top:3px;max-width:560px}
.ob-draftshelf__actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ob-draftshelf__filters{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:11px}
.ob-chip--draft{height:29px;padding:0 9px;font-size:10.5px}
.ob-draftshelf__limit{display:inline-flex;align-items:center;gap:4px;margin-left:4px;font-size:10px;color:var(--ob-amber)}
.ob-draftshelf__rail{display:flex;align-items:stretch;gap:9px;overflow-x:auto;overflow-y:hidden;padding:3px 2px 8px;scroll-snap-type:x proximity;scrollbar-width:thin}
.ob-draftcard{position:relative;flex:1 0 248px;max-width:340px;min-width:0;display:flex;flex-direction:column;text-align:left;gap:4px;padding:11px 12px 9px;border-radius:14px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 74%,transparent);color:var(--ob-ink);scroll-snap-align:start;transition:transform .18s ease,border-color .18s ease,background .18s ease,box-shadow .18s ease;overflow:hidden}
.ob-draftcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:transparent;transition:background .18s ease}
.ob-draftcard:hover:not(:disabled){border-color:var(--ob-border-strong);background:var(--ob-panel-3);transform:translateY(-1px)}
.ob-draftcard.is-active{border-color:color-mix(in srgb,var(--ob-mint) 38%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 11%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 6%,var(--ob-panel-2)));box-shadow:0 16px 32px -24px color-mix(in srgb,var(--ob-mint) 70%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-draftcard.is-active::before{background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan))}
.ob-draftcard:disabled{opacity:.62}
.ob-draftcard__top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.ob-draftcard__time{font-size:9.5px;color:var(--ob-ink-4);white-space:nowrap}
.ob-draftstate{display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 7px;border-radius:6px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9.5px;font-weight:650;letter-spacing:.01em;color:var(--ob-ink-2);white-space:nowrap;line-height:1}
.ob-draftstate__dot{width:5px;height:5px;border-radius:50%;background:currentColor;flex:none;box-shadow:0 0 6px color-mix(in srgb,currentColor 55%,transparent)}
.ob-draftstate.is-cyan{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 24%,transparent);background:var(--ob-cyan-soft)}
.ob-draftstate.is-amber{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent);background:var(--ob-amber-soft)}
.ob-draftstate.is-mint{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft)}
.ob-draftstate.is-rose{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:var(--ob-rose-soft)}
.ob-draftcard__title{font-size:13px;font-weight:650;line-height:1.4;letter-spacing:-.008em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.ob-draftcard__meta{display:flex;align-items:center;gap:5px;min-width:0;font-size:10px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-draftcard__meta code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 4px;border-radius:5px;overflow:hidden;text-overflow:ellipsis;max-width:60%}
.ob-draftcard__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;padding-top:7px;border-top:1px dashed var(--ob-border);min-width:0}
.ob-draftcard__signal{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-draftcard__sigdot{width:5px;height:5px;border-radius:50%;flex:none;background:var(--ob-ink-3)}
.ob-draftcard__sigdot.is-cyan{background:var(--ob-cyan);box-shadow:0 0 6px color-mix(in srgb,var(--ob-cyan) 60%,transparent)}
.ob-draftcard__sigdot.is-amber{background:var(--ob-amber);box-shadow:0 0 6px color-mix(in srgb,var(--ob-amber) 55%,transparent)}
.ob-draftcard__sigdot.is-mint{background:var(--ob-mint);box-shadow:0 0 6px color-mix(in srgb,var(--ob-mint) 60%,transparent)}
.ob-draftcard__sigdot.is-rose{background:var(--ob-rose);box-shadow:0 0 6px color-mix(in srgb,var(--ob-rose) 55%,transparent)}
.ob-draftcard.has-dirty .ob-draftcard__signal{color:var(--ob-amber)}
.ob-draftcard__arrow{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;border-radius:7px;color:var(--ob-ink-3);transition:all .16s ease}
.ob-draftcard:hover .ob-draftcard__arrow{background:var(--ob-panel-2);color:var(--ob-ink)}
.ob-draftcard.is-active .ob-draftcard__arrow{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-draftshelf__empty{display:flex;align-items:center;gap:12px;padding:14px;border:1px dashed var(--ob-border-2);border-radius:14px;background:color-mix(in srgb,var(--ob-panel-2) 50%,transparent)}
.ob-draftshelf__emptyicon{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 20%,transparent);color:var(--ob-mint)}
.ob-draftshelf__empty strong{display:block;font-size:12px;font-weight:650;margin-bottom:2px}
.ob-draftshelf__empty p{font-size:10.5px;line-height:1.6;color:var(--ob-ink-3);max-width:640px}
.ob-draftshelf__filterempty{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 13px;border:1px dashed var(--ob-border);border-radius:12px;font-size:11px;color:var(--ob-ink-3)}
.ob-draftshelf__note{display:flex;align-items:center;gap:5px;margin-top:8px;font-size:10px;color:var(--ob-ink-3)}

/* ---------- composer ---------- */
.ob-composer{padding:19px 20px 14px;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--ob-violet) 6%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel)) 60%,var(--ob-panel-solid))}
.ob-composer::before{content:"";position:absolute;right:-80px;top:-110px;width:260px;height:260px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--ob-cyan) 16%,transparent),transparent);pointer-events:none}
.ob-composer__head{position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}
.ob-composer__head>div:first-child{min-width:0;flex:1 1 340px}
.ob-composer__title{font-size:18px;font-weight:730;letter-spacing:-.02em;line-height:1.3}
.ob-composer__desc{font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);margin-top:4px;max-width:650px}
.ob-composer__tabs{position:relative;z-index:1;display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap;padding:3px;border:1px solid var(--ob-border);border-radius:11px;background:var(--ob-input);margin-bottom:12px}
.ob-composer__tab{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--ob-ink-2);font-size:11px;font-weight:600;transition:all .16s ease;white-space:nowrap}
.ob-composer__tab:hover:not(:disabled){color:var(--ob-ink);background:var(--ob-hover)}
.ob-composer__tab.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:0 4px 12px -8px rgba(0,0,0,.5),inset 0 1px 0 var(--ob-sheen)}
.ob-composer__tab.is-active .ob-icon{color:var(--ob-mint)}
.ob-composer__tab>span{font-size:9.5px;font-weight:500;color:var(--ob-ink-4);margin-left:1px}
.ob-composer__tab:disabled{opacity:.55}
.ob-templates{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.ob-template{position:relative;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:9px;min-width:0;min-height:178px;padding:13px 13px 11px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(160deg,color-mix(in srgb,var(--tone) 8%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel-2) 86%,transparent));color:var(--ob-ink);overflow:hidden;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
.ob-template.is-mint{--tone:var(--ob-mint);--tone-soft:var(--ob-mint-soft)}
.ob-template.is-cyan{--tone:var(--ob-cyan);--tone-soft:var(--ob-cyan-soft)}
.ob-template.is-amber{--tone:var(--ob-amber);--tone-soft:var(--ob-amber-soft)}
.ob-template.is-violet{--tone:var(--ob-violet);--tone-soft:var(--ob-violet-soft)}
.ob-template::after{content:"";position:absolute;right:-36px;bottom:-44px;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--tone) 17%,transparent),transparent);pointer-events:none;transition:transform .25s ease}
.ob-template:hover:not(:disabled){transform:translateY(-2px);border-color:color-mix(in srgb,var(--tone) 42%,transparent);box-shadow:0 18px 34px -24px color-mix(in srgb,var(--tone) 65%,transparent)}
.ob-template:hover:not(:disabled)::after{transform:scale(1.22)}
.ob-template:disabled{opacity:.55}
.ob-template__icon{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid color-mix(in srgb,var(--tone) 25%,transparent);background:var(--tone-soft);color:var(--tone)}
.ob-template__copy{display:flex;flex-direction:column;gap:2px;min-width:0}
.ob-template__kicker{font-size:8px;font-weight:750;letter-spacing:.15em;color:var(--tone);opacity:.9;line-height:1.4}
.ob-template__copy strong{font-size:13.5px;font-weight:680;letter-spacing:-.01em;line-height:1.35}
.ob-template__desc{font-size:10.5px;line-height:1.55;color:var(--ob-ink-3);margin-top:2px}
.ob-template__foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:8px;border-top:1px dashed var(--ob-border)}
.ob-template__badge{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:6px;border:1px solid color-mix(in srgb,var(--tone) 22%,transparent);background:var(--tone-soft);color:var(--tone);font-size:9px;font-weight:650;letter-spacing:.02em}
.ob-template__go{display:inline-grid;place-items:center;width:25px;height:25px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2);transition:all .18s ease}
.ob-template:hover:not(:disabled) .ob-template__go{background:var(--tone);border-color:transparent;color:var(--ob-on-mint,var(--ob-bg));transform:translateX(2px)}
.ob-composer__note{position:relative;z-index:1;display:flex;align-items:flex-start;gap:6px;margin-top:11px;padding-top:10px;border-top:1px dashed var(--ob-border);font-size:10px;line-height:1.55;color:var(--ob-ink-3)}
.ob-composer__note .ob-icon{color:var(--ob-mint);margin-top:2px;flex:none}

/* ---------- revise existing ---------- */
.ob-revise{position:relative;z-index:1;display:flex;flex-direction:column;gap:9px}
.ob-revise__searchrow{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.ob-revise__searchbox{flex:1 1 280px;height:37px}
.ob-revise__hint{font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-revise__list{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow-y:auto;padding-right:2px}
.ob-revise__row{display:flex;align-items:center;gap:9px;padding:8px 9px;border-radius:12px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 72%,transparent);transition:border-color .16s ease,background .16s ease}
.ob-revise__row:hover{border-color:var(--ob-border-2);background:var(--ob-panel-2)}
.ob-revise__glyph{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-revise__glyph.is-mint{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 22%,transparent)}
.ob-revise__glyph.is-cyan{color:var(--ob-cyan);background:var(--ob-cyan-soft);border-color:color-mix(in srgb,var(--ob-cyan) 22%,transparent)}
.ob-revise__glyph.is-amber{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 22%,transparent)}
.ob-revise__info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ob-revise__info strong{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-revise__info>span{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:9.5px;color:var(--ob-ink-3);min-width:0}
.ob-revise__info code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:0 4px;border-radius:4px}
.ob-revise__actions{display:flex;align-items:center;gap:5px;flex:none}
.ob-revise__none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;padding:26px 14px;border:1px dashed var(--ob-border-2);border-radius:14px;color:var(--ob-ink-3);background:color-mix(in srgb,var(--ob-panel-2) 45%,transparent)}
.ob-revise__noneicon{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:13px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);margin-bottom:4px}
.ob-revise__none strong{font-size:12px;font-weight:650;color:var(--ob-ink-2)}
.ob-revise__none p{font-size:10.5px;line-height:1.6;max-width:400px}

/* ---------- studio shell ---------- */
.ob-studio{padding:0;border-color:var(--ob-border-2);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 94%,transparent),color-mix(in srgb,var(--ob-panel) 82%,transparent));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-studio__bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:10px 15px;border-bottom:1px solid var(--ob-border);border-radius:var(--ob-radius) var(--ob-radius) 0 0;background:color-mix(in srgb,var(--ob-panel-solid) 92%,transparent);backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25);box-shadow:0 12px 28px -26px rgba(0,0,0,.8)}
.ob-studio__lead{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ob-studio__saved{display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--ob-ink-3);white-space:nowrap}
.ob-studio__saved .ob-icon{color:var(--ob-mint);opacity:.85}
.ob-studiodirty{display:inline-flex;align-items:center;gap:4px;height:21px;padding:0 6px;border-radius:6px;background:var(--ob-amber-soft);border:1px solid color-mix(in srgb,var(--ob-amber) 24%,transparent);color:var(--ob-amber);font-size:9.5px;font-weight:650;white-space:nowrap}
.ob-studiodirty__dot{width:5px;height:5px;border-radius:50%;background:var(--ob-amber);animation:ob-glow 1.8s ease-in-out infinite}
.ob-studio__modes{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-studio__mode{display:inline-flex;align-items:center;gap:5px;height:27px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--ob-ink-3);font-size:10.5px;font-weight:600;transition:all .16s ease}
.ob-studio__mode:hover:not(:disabled){color:var(--ob-ink);background:var(--ob-hover)}
.ob-studio__mode.is-active{background:var(--ob-panel-3);color:var(--ob-ink);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-studio__mode.is-active .ob-icon{color:var(--ob-mint)}
.ob-studio__actions{margin-left:auto;display:flex;align-items:center;justify-content:flex-end;gap:5px;flex-wrap:wrap}
.ob-studio__delete{width:31px;height:31px;border-radius:9px}
.ob-studio__delete:hover:not(:disabled){background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 22%,transparent)}
.ob-studio__loading{display:flex;align-items:center;justify-content:center;gap:9px;padding:48px 20px;color:var(--ob-ink-3);font-size:12px}
.ob-studio__loading .ob-btn__spinner{color:var(--ob-mint)}
.ob-studio--loading{min-height:280px}
.ob-studio__confirm{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 11px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 30%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel-2))}
.ob-studio__confirmicon{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-studio__confirmcopy{flex:1 1 220px;min-width:0}
.ob-studio__confirmcopy strong{font-size:11.5px;font-weight:650}
.ob-studio__confirmcopy p{font-size:10.5px;color:var(--ob-ink-2);line-height:1.55;margin-top:2px}
.ob-studio__confirmactions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}
.ob-studio__errors{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-rose) 32%,transparent);background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel-2))}
.ob-studio__errorsglyph{display:inline-grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-studio__errorscopy{flex:1 1 260px;min-width:0}
.ob-studio__errorscopy strong{display:block;font-size:11.5px;font-weight:650;color:var(--ob-rose);margin-bottom:3px}
.ob-studio__errorscopy ul{display:flex;flex-direction:column;gap:3px}
.ob-studio__errorscopy li{font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}
.ob-studio__errorscopy li>span{flex:none;font-size:9px;font-weight:650;color:var(--ob-rose);background:var(--ob-rose-soft);border:1px solid color-mix(in srgb,var(--ob-rose) 22%,transparent);border-radius:5px;padding:0 4px}
.ob-studio__errors .ob-btn{flex:none}

/* ---------- proposal state banner ---------- */
.ob-proposalbar{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;margin:11px 15px 0;padding:11px 12px;border-radius:14px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-proposalbar__glyph{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:10px;background:var(--ob-panel-3);color:var(--ob-ink-2)}
.ob-proposalbar.is-open{border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:color-mix(in srgb,var(--ob-amber) 6%,var(--ob-panel-2))}
.ob-proposalbar.is-open .ob-proposalbar__glyph{background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-proposalbar.is-merged{border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent);background:color-mix(in srgb,var(--ob-mint) 6%,var(--ob-panel-2))}
.ob-proposalbar.is-merged .ob-proposalbar__glyph{background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-proposalbar.is-closed{border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-panel-2))}
.ob-proposalbar.is-closed .ob-proposalbar__glyph{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-proposalbar__copy{flex:1 1 300px;min-width:0}
.ob-proposalbar__title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.ob-proposalbar__title strong{font-size:12.5px;font-weight:680;letter-spacing:-.005em}
.ob-proposalbar__copy p{font-size:11px;line-height:1.6;color:var(--ob-ink-2);margin-top:3px}
.ob-proposalbar__meta{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:5px;font-size:9.5px;color:var(--ob-ink-3)}
.ob-proposalbar__meta code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);border-radius:4px;padding:0 4px}
.ob-proposalbar__meta .ob-icon{color:var(--ob-ink-3)}
.ob-proposalbar__actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex:none}
.ob-proposalbar__actions .ob-btn{height:29px;font-size:10.5px}
.ob-proposalbar.is-open .ob-live-dot{background:var(--ob-amber);box-shadow:0 0 0 3px var(--ob-amber-soft)}

/* ---------- form primitives ---------- */
.ob-formfieldset{border:0;margin:0;padding:0;min-width:0}
.ob-formfieldset:disabled{opacity:.72}
.ob-studio__canvas{display:flex;flex-direction:column;gap:11px;padding:14px 15px}
.ob-formgrid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:11px;align-items:start}
.ob-formcard{position:relative;display:flex;flex-direction:column;gap:12px;min-width:0;padding:15px 15px 14px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 80%,transparent),color-mix(in srgb,var(--ob-panel) 66%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-formcard--identity{border-left:2px solid color-mix(in srgb,var(--ob-mint) 46%,transparent)}
.ob-formcard--activation{border-left:2px solid color-mix(in srgb,var(--ob-cyan) 46%,transparent)}
.ob-formcard--body{border-left:2px solid color-mix(in srgb,var(--ob-violet) 42%,transparent)}
.ob-formcard--checks{border-left:2px solid color-mix(in srgb,var(--ob-amber) 42%,transparent)}
.ob-formcard__head{display:flex;align-items:flex-start;gap:9px;min-width:0}
.ob-formcard__icon{display:inline-grid;place-items:center;width:32px;height:32px;flex:none;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-mint)}
.ob-formcard--activation .ob-formcard__icon{color:var(--ob-cyan)}
.ob-formcard--body .ob-formcard__icon{color:var(--ob-violet)}
.ob-formcard--checks .ob-formcard__icon{color:var(--ob-amber)}
.ob-formcard__head>div{min-width:0;flex:1}
.ob-formcard__head h3{font-size:13px;font-weight:680;letter-spacing:-.012em;line-height:1.35}
.ob-formcard__head p{font-size:10px;line-height:1.55;color:var(--ob-ink-3);margin-top:2px}
.ob-formcard__tag{flex:none;margin-left:auto;font-size:9px;font-weight:650;letter-spacing:.03em;color:var(--ob-mint);background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);padding:2px 5px;border-radius:5px;white-space:nowrap}
.ob-bodycount{flex:none;margin-left:auto;font:600 9.5px/1.4 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap;padding-top:3px}
.ob-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.ob-field__label{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:650;line-height:1.4;color:var(--ob-ink);letter-spacing:.002em}
.ob-field__label>span{font-size:9.5px;font-weight:500;color:var(--ob-ink-3);letter-spacing:0}
.ob-field__help{font-size:9.5px;line-height:1.55;color:var(--ob-ink-3)}
.ob-field__help code{font-size:9.5px;padding:1px 4px;border-radius:4px;background:var(--ob-panel-2);border:1px solid var(--ob-border);color:var(--ob-mint)}
.ob-field__meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:9.5px;color:var(--ob-ink-4);margin-top:-1px}
.ob-fieldrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.ob-authoring .ob-input{width:100%;height:37px;padding:0 10px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);color:var(--ob-ink);font:500 12px/1.5 var(--ob-font);box-shadow:inset 0 1px 0 var(--ob-sheen);outline:none;transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}
.ob-authoring .ob-input::placeholder{color:var(--ob-ink-4);opacity:.9}
.ob-authoring .ob-input:hover:not(:disabled){border-color:var(--ob-border-2)}
.ob-authoring .ob-input:focus{border-color:color-mix(in srgb,var(--ob-mint) 58%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft),inset 0 1px 0 var(--ob-sheen);background:var(--ob-input)}
.ob-authoring .ob-input[aria-invalid="true"],.ob-authoring .ob-input.is-invalid{border-color:color-mix(in srgb,var(--ob-rose) 62%,transparent);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-authoring .ob-input:disabled{opacity:.7;cursor:not-allowed}
.ob-authoring .ob-textarea{height:auto;min-height:68px;padding:8px 10px;line-height:1.65;resize:vertical}
.ob-authoring .ob-inputwrap{display:flex;align-items:center;min-width:0;height:37px;border-radius:10px;border:1px solid var(--ob-border);background:var(--ob-input);box-shadow:inset 0 1px 0 var(--ob-sheen);overflow:hidden;transition:border-color .16s ease,box-shadow .16s ease}
.ob-authoring .ob-inputwrap:hover{border-color:var(--ob-border-2)}
.ob-authoring .ob-inputwrap:focus-within{border-color:color-mix(in srgb,var(--ob-mint) 58%,transparent);box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-authoring .ob-inputwrap.is-invalid{border-color:color-mix(in srgb,var(--ob-rose) 62%,transparent);box-shadow:0 0 0 3px var(--ob-rose-soft)}
.ob-inputwrap__prefix,.ob-inputwrap__suffix{flex:none;font:600 10.5px/1 var(--ob-mono);color:var(--ob-ink-3);padding:0 9px;white-space:nowrap}
.ob-inputwrap__prefix{padding-right:0}
.ob-inputwrap__suffix{padding-left:0;color:var(--ob-ink-4)}
.ob-inputwrap__input{flex:1;min-width:0;height:100%;padding:0 3px;border:0;outline:0;background:transparent;color:var(--ob-ink);font:600 12px/1.5 var(--ob-mono);letter-spacing:-.01em}
.ob-inputwrap__input::placeholder{color:var(--ob-ink-4);font-weight:500}
.ob-inputwrap--id .ob-inputwrap__input{font-size:11.5px;letter-spacing:-.005em}
.ob-tagpreview{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-height:23px}
.ob-fieldmessages{display:flex;flex-direction:column;gap:3px}
.ob-fieldmessage{display:flex;align-items:flex-start;gap:5px;font-size:10px;line-height:1.5;color:var(--ob-ink-2);margin:0}
.ob-fieldmessage .ob-icon{flex:none;margin-top:2px}
.ob-fieldmessage.is-error{color:var(--ob-rose)}
.ob-fieldmessage.is-warn{color:var(--ob-amber)}
.ob-field.is-soft .ob-field__label{color:var(--ob-ink-2)}
.ob-inline-note--soft{margin-bottom:0;background:var(--ob-input);border-color:var(--ob-border)}
.ob-softlist{display:flex;align-items:center;gap:5px;font-size:9.5px;color:var(--ob-ink-3);padding:6px 8px;border-radius:8px;background:var(--ob-input);border:1px dashed var(--ob-border)}
.ob-softlist span{display:inline-flex;align-items:center;gap:5px}

/* list editor */
.ob-listeditor{display:flex;flex-direction:column;gap:6px;min-width:0}
.ob-listeditor__empty{margin:0;padding:8px 10px;border:1px dashed var(--ob-border-2);border-radius:10px;font-size:10px;line-height:1.55;color:var(--ob-ink-3);background:color-mix(in srgb,var(--ob-input) 65%,transparent)}
.ob-listeditor__rows{display:flex;flex-direction:column;gap:5px}
.ob-listeditor__row{display:flex;align-items:center;gap:5px;min-width:0}
.ob-listeditor__num{flex:none;width:18px;text-align:right;font:600 9.5px/1 var(--ob-mono);color:var(--ob-ink-4)}
.ob-listeditor__input{flex:1;height:34px !important;font-size:11.5px !important}
.ob-listeditor__remove{width:29px;height:29px;border-radius:8px;color:var(--ob-ink-3);flex:none}
.ob-listeditor__remove:hover{background:var(--ob-rose-soft) !important;color:var(--ob-rose) !important;border-color:color-mix(in srgb,var(--ob-rose) 24%,transparent) !important}
.ob-listeditor__foot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ob-listeditor__add{color:var(--ob-mint) !important}
.ob-listeditor__add:hover:not(:disabled){background:var(--ob-mint-soft) !important}
.ob-listeditor__count{font:600 9.5px/1 var(--ob-mono);color:var(--ob-ink-4);white-space:nowrap}

/* activation + priority pickers */
.ob-actopts{display:flex;flex-direction:column;gap:5px}
.ob-actopt{position:relative;display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px 9px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 68%,transparent);color:var(--ob-ink);transition:border-color .16s ease,background .16s ease,box-shadow .16s ease}
.ob-actopt.is-mint{--tone:var(--ob-mint)}
.ob-actopt.is-cyan{--tone:var(--ob-cyan)}
.ob-actopt.is-amber{--tone:var(--ob-amber)}
.ob-actopt:hover{border-color:var(--ob-border-strong);background:var(--ob-panel-2)}
.ob-actopt.is-active{border-color:color-mix(in srgb,var(--tone) 44%,transparent);background:color-mix(in srgb,var(--tone) 9%,var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 10px 22px -20px color-mix(in srgb,var(--tone) 70%,transparent)}
.ob-actopt__radio{display:inline-grid;place-items:center;width:15px;height:15px;flex:none;border-radius:50%;border:1.5px solid var(--ob-border-strong);background:var(--ob-input);transition:all .16s ease}
.ob-actopt__radio i{display:block;width:7px;height:7px;border-radius:50%;background:var(--tone);opacity:0;transform:scale(.4);transition:all .16s ease}
.ob-actopt.is-active .ob-actopt__radio{border-color:var(--tone)}
.ob-actopt.is-active .ob-actopt__radio i{opacity:1;transform:scale(1)}
.ob-actopt__icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:none;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-3);transition:all .16s ease}
.ob-actopt.is-active .ob-actopt__icon{color:var(--tone);background:color-mix(in srgb,var(--tone) 13%,transparent);border-color:color-mix(in srgb,var(--tone) 26%,transparent)}
.ob-actopt__copy{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.ob-actopt__copy strong{font-size:11.5px;font-weight:650;line-height:1.35}
.ob-actopt__copy span{font-size:9.5px;line-height:1.45;color:var(--ob-ink-3)}
.ob-actopt.is-active .ob-actopt__copy strong{color:var(--tone)}
.ob-actopt__en{flex:none;font:650 8px/1 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4);white-space:nowrap}
.ob-priorityopts{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-priorityopt{display:inline-flex;align-items:center;gap:5px;height:29px;padding:0 9px;border-radius:9px;border:1px solid var(--ob-border);background:transparent;color:var(--ob-ink-2);font-size:10.5px;font-weight:600;transition:all .15s ease;white-space:nowrap}
.ob-priorityopt:hover{border-color:var(--ob-border-strong);background:var(--ob-hover);color:var(--ob-ink)}
.ob-priorityopt.is-active{background:var(--ob-panel-3);color:var(--ob-ink);border-color:var(--ob-border-strong);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-priorityopt.is-rose.is-active{border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);background:var(--ob-rose-soft)}
.ob-priorityopt.is-cyan.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 38%,transparent);background:var(--ob-cyan-soft)}
.ob-ruleinput.has-warn{border-color:color-mix(in srgb,var(--ob-amber) 48%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-amber) 10%,transparent)}
.ob-rulemeta{display:flex;align-items:center;gap:8px;margin-top:1px}
.ob-rulemeter{position:relative;flex:1;height:4px;border-radius:99px;background:var(--ob-track)}
.ob-rulemeter__fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));transition:width .25s ease,background .2s ease}
.ob-rulemeter__fill.is-warn{background:linear-gradient(90deg,var(--ob-amber),#ff9d7a)}
.ob-rulemeter__mark{position:absolute;top:-3px;bottom:-3px;width:1px;background:var(--ob-border-strong);border-radius:1px;pointer-events:none}
.ob-rulemeta__count{flex:none;font:600 9px/1.2 var(--ob-mono);color:var(--ob-ink-3);white-space:nowrap}
.ob-rulemeta__count em{font-style:normal;font-weight:500;color:var(--ob-ink-4);margin-left:5px}
.ob-rulemeta__count.is-warn{color:var(--ob-amber)}
.ob-rulemeta__count.is-warn em{color:var(--ob-amber);opacity:.8}

/* markdown editor split */
.ob-bodysplit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px;align-items:stretch}
.ob-bodyedit,.ob-bodypreview{display:flex;flex-direction:column;min-width:0;border:1px solid var(--ob-border);border-radius:12px;overflow:hidden;background:var(--ob-input)}
.ob-bodyedit__bar,.ob-bodypreview__bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-bottom:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 84%,transparent);font-size:10px;font-weight:600;color:var(--ob-ink-2);white-space:nowrap}
.ob-bodyedit__bar>span:first-child,.ob-bodypreview__bar>span:first-child{display:inline-flex;align-items:center;gap:5px}
.ob-bodyedit__bar .ob-icon,.ob-bodypreview__bar .ob-icon{color:var(--ob-mint)}
.ob-bodyedit__hint{font-size:9px;font-weight:500;color:var(--ob-ink-4);overflow:hidden;text-overflow:ellipsis}
.ob-bodypreview__badge{font:650 8px/1 var(--ob-mono);letter-spacing:.12em;color:var(--ob-ink-4);border:1px solid var(--ob-border);border-radius:4px;padding:2px 4px}
.ob-authoring .ob-bodyedit__area{flex:1;min-height:330px;border:0;border-radius:0;background:transparent;box-shadow:none;padding:11px 12px;font:500 11.5px/1.75 var(--ob-mono);color:var(--ob-ink);resize:vertical}
.ob-authoring .ob-bodyedit__area:focus{box-shadow:none;border:0;background:transparent}
.ob-bodypreview__scroll{flex:1;min-height:200px;height:360px;overflow-y:auto;padding:11px 12px;overscroll-behavior:contain}
.ob-bodypreview__scroll .ob-md{font-size:11.5px;line-height:1.72}
.ob-bodypreview__scroll .ob-md__h--1{font-size:16px}
.ob-bodypreview__empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px;height:100%;min-height:220px;color:var(--ob-ink-3);padding:20px}
.ob-bodypreview__empty>span{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;border:1px dashed var(--ob-border-2);background:var(--ob-panel-2);margin-bottom:4px}
.ob-bodypreview__empty strong{font-size:11px;font-weight:650;color:var(--ob-ink-2)}
.ob-bodypreview__empty p{font-size:10px;line-height:1.55;max-width:220px}

/* ---------- document preview mode ---------- */
.ob-docpreview{display:flex;flex-direction:column;gap:12px;margin:14px 15px 0;padding:18px;border-radius:18px;border:1px solid var(--ob-border);background:linear-gradient(170deg,color-mix(in srgb,var(--ob-panel-solid) 86%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-docpreview__top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}
.ob-docpreview__intro{flex:1 1 360px;min-width:0}
.ob-docpreview__title{font-size:25px;font-weight:760;letter-spacing:-.032em;line-height:1.18;margin:5px 0 6px;text-wrap:balance}
.ob-docpreview__summary{font-size:12px;line-height:1.7;color:var(--ob-ink-2);max-width:640px}
.ob-docpreview__badges{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:9px}
.ob-docpreview__metarow{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:9px;font-size:10px;color:var(--ob-ink-3)}
.ob-docpreview__metarow>span{display:inline-flex;align-items:center;gap:4px}
.ob-docpreview__metarow code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 5px;border-radius:5px}
.ob-docpreview__file{display:flex;flex-direction:column;gap:3px;flex:0 1 240px;min-width:0;padding:10px 11px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-docpreview__file span{font-size:8.5px;font-weight:700;letter-spacing:.14em;color:var(--ob-ink-4)}
.ob-docpreview__file code{font-size:10px;color:var(--ob-mint);overflow-wrap:anywhere;line-height:1.5}
.ob-docpreview__file em{font-style:normal;font-size:9.5px;color:var(--ob-ink-3)}
.ob-docpreview__rule{padding:11px 12px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);background:color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-2))}
.ob-docpreview__rulehead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;font-weight:650;color:var(--ob-ink-2)}
.ob-docpreview__rulehead span{display:inline-flex;align-items:center;gap:5px}
.ob-docpreview__rulehead .ob-icon{color:var(--ob-mint)}
.ob-docpreview__rulehead em{font:600 9px/1 var(--ob-mono);font-style:normal;color:var(--ob-ink-3)}
.ob-docpreview__rule blockquote{margin:6px 0 0;padding-left:9px;border-left:2px solid var(--ob-mint);font-size:12px;line-height:1.65;color:var(--ob-ink)}
.ob-docpreview__grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:10px}
.ob-docpreview__checks,.ob-docpreview__meta{padding:11px 12px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 64%,transparent);min-width:0}
.ob-docpreview__checks h4,.ob-docpreview__meta h4{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:680;color:var(--ob-ink);margin-bottom:6px}
.ob-docpreview__checks h4 .ob-icon{color:var(--ob-mint)}
.ob-docpreview__meta h4 .ob-icon{color:var(--ob-cyan)}
.ob-docpreview__checks h4 span{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:5px;background:var(--ob-mint-soft);color:var(--ob-mint);font:650 9px var(--ob-mono)}
.ob-docpreview__checks ol{counter-reset:obook;display:flex;flex-direction:column;gap:5px;padding-left:0;margin:0}
.ob-docpreview__checks li{position:relative;padding-left:23px;font-size:11px;line-height:1.6;color:var(--ob-ink-2);counter-increment:obook}
.ob-docpreview__checks li::before{content:counter(obook);position:absolute;left:0;top:1px;display:inline-grid;place-items:center;width:17px;height:17px;border-radius:5px;background:var(--ob-input);border:1px solid var(--ob-border);font:600 8.5px/1 var(--ob-mono);color:var(--ob-mint)}
.ob-docpreview__muted{font-size:10.5px;color:var(--ob-ink-3);line-height:1.55}
.ob-docpreview__meta dl{display:flex;flex-direction:column;gap:5px}
.ob-docpreview__meta dl>div{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:10.5px;line-height:1.5}
.ob-docpreview__meta dt{color:var(--ob-ink-4);flex:none}
.ob-docpreview__meta dd{color:var(--ob-ink-2);text-align:right;min-width:0;overflow-wrap:anywhere}
.ob-docpreview__meta dd code{font-size:10px;color:var(--ob-mint)}
.ob-docpreview__body{padding:12px 13px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 78%,transparent)}
.ob-docpreview__bodyhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:7px;margin-bottom:9px;border-bottom:1px dashed var(--ob-border);font-size:10px;font-weight:600;color:var(--ob-ink-2)}
.ob-docpreview__bodyhead span{display:inline-flex;align-items:center;gap:5px}
.ob-docpreview__bodyhead .ob-icon{color:var(--ob-violet)}
.ob-docpreview__bodyhead em{font-style:normal;font-size:9px;color:var(--ob-ink-4)}
.ob-docpreview__body .ob-md{max-width:780px}

/* ---------- release inspector ---------- */
.ob-inspector{display:flex;flex-direction:column;gap:10px;margin:13px 15px 14px;padding:13px 14px;border-radius:16px;border:1px solid var(--ob-border);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-panel-2) 82%,transparent),color-mix(in srgb,var(--ob-panel) 68%,transparent));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-inspector.is-pass{border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel) 72%,transparent))}
.ob-inspector.is-fail{border-color:color-mix(in srgb,var(--ob-rose) 32%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--ob-rose) 6%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-panel) 72%,transparent))}
.ob-inspector__head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ob-inspector__lead{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1 1 320px}
.ob-inspector__glyph{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2);color:var(--ob-ink-2)}
.ob-inspector.is-pass .ob-inspector__glyph{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-inspector.is-fail .ob-inspector__glyph{color:var(--ob-rose);background:var(--ob-rose-soft);border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent)}
.ob-inspector__lead>div{min-width:0}
.ob-inspector__title{font-size:13.5px;font-weight:700;letter-spacing:-.01em;line-height:1.35}
.ob-inspector__desc{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);margin-top:2px;max-width:650px}
.ob-inspector__summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:1px}
.ob-inspector__stat{display:inline-flex;align-items:baseline;gap:4px;height:28px;padding:0 9px;border-radius:8px;border:1px solid var(--ob-border);background:var(--ob-input);white-space:nowrap}
.ob-inspector__stat strong{font:700 14px/1 var(--ob-mono);letter-spacing:-.02em}
.ob-inspector__stat span{font-size:9.5px;color:var(--ob-ink-3)}
.ob-inspector__stat.is-ok strong{color:var(--ob-mint)}
.ob-inspector__stat.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:var(--ob-rose-soft)}
.ob-inspector__stat.is-bad strong{color:var(--ob-rose)}
.ob-inspector__stat.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:var(--ob-amber-soft)}
.ob-inspector__stat.is-warn strong{color:var(--ob-amber)}
.ob-inspector__target{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto;font-size:10px;color:var(--ob-ink-3);min-width:0}
.ob-inspector__target code{font-size:10px;color:var(--ob-ink-2);background:var(--ob-input);border:1px solid var(--ob-border);border-radius:5px;padding:2px 5px;overflow-wrap:anywhere}
.ob-inspector__target em{font-style:normal;font-size:9.5px;color:var(--ob-cyan);white-space:nowrap}
.ob-inspector__clear{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-inspector__clear strong{display:block;font-size:11px;font-weight:650;color:var(--ob-ink)}
.ob-inspector__clear p{font-size:10px;line-height:1.5;color:var(--ob-ink-2);margin-top:1px}
.ob-inspector__budget{display:flex;flex-direction:column;gap:7px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-inspector__budget.is-ok{border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent);background:color-mix(in srgb,var(--ob-mint) 4%,var(--ob-input))}
.ob-inspector__budget.is-bad{border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-input))}
.ob-inspector__budgethead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10px;color:var(--ob-ink-2)}
.ob-inspector__budgethead>span{display:inline-flex;align-items:center;gap:5px;font-weight:650}
.ob-inspector__budget.is-ok .ob-inspector__budgethead>span .ob-icon{color:var(--ob-mint)}
.ob-inspector__budget.is-bad .ob-inspector__budgethead>span .ob-icon{color:var(--ob-rose)}
.ob-inspector__budgethead em{font-style:normal;font-size:9.5px;font-weight:600;color:var(--ob-mint);white-space:nowrap}
.ob-inspector__budget.is-bad .ob-inspector__budgethead em{color:var(--ob-rose)}
.ob-inspector__budgetnums{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;line-height:1.5;color:var(--ob-ink-2)}
.ob-inspector__budgetnum{display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap}
.ob-inspector__budgetnum strong{font:700 12.5px/1 var(--ob-mono);letter-spacing:-.02em;color:var(--ob-ink)}
.ob-inspector__budgetcap{color:var(--ob-ink-3);font-family:var(--ob-mono);font-size:9.5px}
.ob-inspector__budgetarrow{color:var(--ob-ink-3);font-family:var(--ob-mono);font-size:11px}
.ob-inspector__budgetpill{margin-left:auto;padding:2px 7px;border-radius:999px;border:1px solid var(--ob-border);background:var(--ob-panel-2);font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap}
.ob-inspector__budget p{font-size:10px;line-height:1.55;color:var(--ob-rose);overflow-wrap:anywhere}
.ob-inspector__block{padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-inspector__block.is-error{border-color:color-mix(in srgb,var(--ob-rose) 28%,transparent);background:color-mix(in srgb,var(--ob-rose) 5%,var(--ob-input))}
.ob-inspector__block.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent);background:color-mix(in srgb,var(--ob-amber) 5%,var(--ob-input))}
.ob-inspector__block h4{display:flex;align-items:center;gap:5px;font-size:10px;font-weight:650;color:var(--ob-ink-2);margin-bottom:5px}
.ob-inspector__block.is-error h4{color:var(--ob-rose)}
.ob-inspector__block.is-warn h4{color:var(--ob-amber)}
.ob-inspector__block h4 span{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:5px;background:var(--ob-panel-3);font:650 8.5px var(--ob-mono);color:inherit}
.ob-inspector__block ul{display:flex;flex-direction:column;gap:4px}
.ob-inspector__block li{display:flex;align-items:baseline;gap:6px;font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);flex-wrap:wrap}
.ob-inspector__fieldtag{flex:none;font-size:8.5px;font-weight:650;letter-spacing:.02em;color:var(--ob-ink-3);background:var(--ob-panel-2);border:1px solid var(--ob-border);border-radius:4px;padding:1px 4px;white-space:nowrap}
.ob-inspector__idle{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ob-inspector__idle>div:first-child{min-width:0;flex:1 1 320px}
.ob-inspector__idle strong{display:block;font-size:11px;font-weight:650;color:var(--ob-ink-2);margin-bottom:2px}
.ob-inspector__idle p{font-size:10px;line-height:1.6;color:var(--ob-ink-3);max-width:640px}
.ob-inspector__idlefacts{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ob-inspector__idlefacts span{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;color:var(--ob-ink-3);padding:3px 6px;border:1px solid var(--ob-border);border-radius:6px;background:var(--ob-input);white-space:nowrap}
.ob-inspector__idlefacts .ob-icon{color:var(--ob-mint);opacity:.85}

/* ---------- submit PR composer ---------- */
.ob-submitbox{margin:0 15px 15px;padding:14px 15px 13px;border-radius:16px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-2)) 60%,var(--ob-panel-2));box-shadow:0 20px 44px -30px color-mix(in srgb,var(--ob-mint) 50%,transparent),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .28s cubic-bezier(.2,.8,.2,1) both}
.ob-submitbox__head{display:flex;align-items:flex-start;gap:9px;margin-bottom:11px}
.ob-submitbox__glyph{display:inline-grid;place-items:center;width:36px;height:36px;flex:none;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-mint) 32%,transparent);background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);color:#04231d;box-shadow:0 10px 22px -14px color-mix(in srgb,var(--ob-mint) 70%,transparent)}
.ob-submitbox__copy{flex:1;min-width:0}
.ob-submitbox__copy h3{font-size:14px;font-weight:700;letter-spacing:-.012em;line-height:1.35}
.ob-submitbox__copy p{font-size:10.5px;line-height:1.6;color:var(--ob-ink-2);margin-top:2px}
.ob-submitbox__copy code{font-size:10px;color:var(--ob-mint);background:var(--ob-input);border:1px solid var(--ob-border);padding:1px 4px;border-radius:4px}
.ob-submitbox__head>.ob-iconbtn{width:29px;height:29px;flex:none;margin-top:-2px}
.ob-submitbox__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:9px;margin-bottom:9px}
.ob-submitbox__receipt{display:flex;flex-direction:column;gap:5px;padding:9px 10px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-input) 78%,transparent);margin-bottom:11px}
.ob-submitbox__receipt>div{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:9.5px;line-height:1.5;color:var(--ob-ink-3);min-width:0}
.ob-submitbox__receipt .ob-icon{color:var(--ob-mint);flex:none}
.ob-submitbox__receipt code{font-size:9.5px;color:var(--ob-ink-2);background:var(--ob-panel-2);border:1px solid var(--ob-border);border-radius:4px;padding:1px 4px;overflow-wrap:anywhere}
.ob-submitbox__receipt em{font-style:normal;font-size:9px;color:var(--ob-cyan);margin-left:2px}
.ob-submitbox__actions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}

/* ---------- focus / motion / responsive ---------- */
.ob-authoring .ob-draftcard:focus-visible,.ob-authoring .ob-template:focus-visible,.ob-authoring .ob-actopt:focus-visible,.ob-authoring .ob-priorityopt:focus-visible{outline-offset:2px}
.ob-authoring .ob-btn:focus-visible,.ob-authoring .ob-chip:focus-visible{outline-offset:2px}
.ob-authoring .ob-input:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px}

@container ob (max-width:1180px){
  .ob-templates{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-template{min-height:152px}
}
@container ob (max-width:1080px){
  .ob-authoring__flow{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-step:not(:last-child)::after{display:none}
  .ob-formgrid{grid-template-columns:minmax(0,1fr)}
  .ob-formcard{padding:14px}
}
@container ob (max-width:900px){
  .ob-bodypreview__scroll{height:300px}
  .ob-docpreview__grid{grid-template-columns:minmax(0,1fr)}
  .ob-inspector__target{margin-left:0}
}
@container ob (max-width:760px){
  .ob-authoring__stats{width:100%;justify-content:flex-start;padding-top:2px}
  .ob-draftshelf__rail{scroll-snap-type:x mandatory}
  .ob-draftcard{flex:0 0 252px;max-width:280px}
  .ob-docpreview__title{font-size:22px}
  .ob-docpreview__file{flex:1 1 100%}
  .ob-submitbox__grid{grid-template-columns:minmax(0,1fr)}
  .ob-studio__confirmcopy{flex:1 1 200px}
  .ob-bodysplit{grid-template-columns:minmax(0,1fr)}
  .ob-bodypreview__scroll{height:260px}
  .ob-authoring .ob-bodyedit__area{min-height:240px}
}
@container ob (max-width:640px){
  .ob-authoring{gap:14px}
  .ob-authoring__head{gap:8px}
  .ob-authoring__pipeline{padding:10px 10px 8px;border-radius:17px}
  .ob-authoring__flow{gap:6px}
  .ob-step{padding:8px 8px 7px;gap:7px;border-radius:12px}
  .ob-step__icon{width:28px;height:28px;border-radius:8px}
  .ob-step__icon .ob-icon{width:15px;height:15px}
  .ob-step__num{top:7px;right:6px;font-size:8px}
  .ob-step__eyebrow{font-size:7.5px;letter-spacing:.11em}
  .ob-step__title{font-size:11.5px}
  .ob-step__desc{display:none}
  .ob-step__now{top:6px;right:5px;height:15px;padding:0 4px;font-size:8px;letter-spacing:0}
  .ob-authoring__flowfoot{padding-top:8px;gap:5px;font-size:9.5px}
  .ob-authoring__flowfoot code{font-size:9.5px}
  .ob-draftshelf{padding:13px 12px 11px;border-radius:17px}
  .ob-draftshelf__title{font-size:15px}
  .ob-draftshelf__actions{width:100%}
  .ob-draftshelf__actions .ob-btn{flex:1 1 auto}
  .ob-draftshelf__filters{gap:5px;flex-wrap:wrap;overflow:visible;padding-bottom:0}
  .ob-chip--draft{height:28px;flex:none}
  .ob-draftcard{flex:0 0 230px;max-width:250px;padding:10px 10px 8px}
  .ob-draftshelf__empty{padding:12px 11px;align-items:flex-start}
  .ob-composer{padding:14px 12px 12px;border-radius:17px}
  .ob-composer__title{font-size:16px}
  .ob-composer__tabs{width:100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
  .ob-composer__tab{flex:1 0 auto;justify-content:center;padding:0 8px;font-size:10.5px}
  .ob-composer__tab>span{display:none}
  .ob-templates{grid-template-columns:minmax(0,1fr);gap:7px}
  .ob-template{min-height:0;padding:11px 11px 9px;gap:7px;border-radius:14px}
  .ob-template__icon{width:32px;height:32px;border-radius:9px}
  .ob-template__desc{font-size:10px}
  .ob-revise__searchrow{gap:6px}
  .ob-revise__hint{display:none}
  .ob-revise__row{flex-wrap:wrap;padding:8px}
  .ob-revise__info{flex:1 1 160px}
  .ob-revise__actions{margin-left:auto}
  .ob-studio{border-radius:17px}
  .ob-studio__bar{position:static;padding:9px 10px;gap:7px;border-radius:17px 17px 0 0}
  .ob-studio__lead{width:100%;gap:6px}
  .ob-studio__modes{order:3}
  .ob-studio__actions{order:4;margin-left:0;width:100%;justify-content:flex-start;gap:5px}
  .ob-studio__actions .ob-btn--sm{height:30px;padding:0 9px;font-size:10.5px}
  .ob-studio__delete{margin-left:auto}
  .ob-studio__confirm,.ob-studio__errors,.ob-proposalbar,.ob-inspector,.ob-submitbox{margin-left:9px;margin-right:9px}
  .ob-studio__confirm{padding:9px;gap:7px}
  .ob-studio__confirmactions{width:100%;margin-left:34px}
  .ob-studio__errors{padding:9px;gap:7px}
  .ob-studio__errors .ob-btn{margin-left:38px}
  .ob-proposalbar{padding:9px;gap:7px;border-radius:12px}
  .ob-proposalbar__glyph{width:29px;height:29px;border-radius:9px}
  .ob-proposalbar__actions{width:100%;margin-left:36px}
  .ob-proposalbar__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-studio__canvas{padding:10px 9px;gap:9px}
  .ob-formcard{padding:12px 11px;border-radius:14px;gap:10px}
  .ob-formcard__icon{width:28px;height:28px;border-radius:8px}
  .ob-formcard__head h3{font-size:12.5px}
  .ob-formcard__tag{display:none}
  .ob-fieldrow{grid-template-columns:minmax(0,1fr);gap:8px}
  .ob-bodysplit{gap:7px}
  .ob-bodyedit__hint{display:none}
  .ob-docpreview{margin:10px 9px 0;padding:12px 11px;border-radius:15px;gap:10px}
  .ob-docpreview__title{font-size:20px}
  .ob-docpreview__file{padding:8px 9px}
  .ob-docpreview__rule{padding:9px 10px}
  .ob-docpreview__checks,.ob-docpreview__meta{padding:9px 10px}
  .ob-docpreview__body{padding:10px}
  .ob-inspector{margin-top:9px;padding:10px;gap:8px;border-radius:14px}
  .ob-inspector__glyph{width:30px;height:30px;border-radius:9px}
  .ob-inspector__head>.ob-btn{width:100%;justify-content:center}
  .ob-inspector__idle{gap:8px}
  .ob-inspector__idlefacts{gap:4px}
  .ob-inspector__target{width:100%}
  .ob-inspector__budget{padding:8px 9px;gap:6px}
  .ob-inspector__budgethead em{white-space:normal}
  .ob-inspector__budgetpill{margin-left:0}
  .ob-submitbox{margin-top:0;margin-bottom:10px;padding:11px 10px;border-radius:14px}
  .ob-submitbox__head{gap:7px}
  .ob-submitbox__glyph{width:31px;height:31px;border-radius:9px}
  .ob-submitbox__actions{gap:5px}
  .ob-submitbox__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-submitbox__actions .ob-btn--mint{flex-basis:100%;height:37px}
  .ob-composer__note{margin-top:9px;padding-top:8px}
}
@container ob (max-width:400px){
  .ob-step{padding:7px 7px 6px;gap:6px}
  .ob-step__icon{width:25px;height:25px;border-radius:7px}
  .ob-step__title{font-size:11px}
  .ob-draftcard{flex:0 0 215px}
  .ob-proposalbar__actions{margin-left:0}
  .ob-studio__errors .ob-btn{margin-left:0}
  .ob-studio__confirmactions{margin-left:0}
  .ob-inspector__head>.ob-btn{width:auto;margin-left:39px}
  .ob-docpreview__bodyhead em{display:none}
  .ob-actopt__en{display:none}
}
@media (prefers-reduced-motion:reduce){
  .ob-authoring *,.ob-authoring *::before,.ob-authoring *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}
}

/* ---------- v5 review: local conflict banner ---------- */
.ob-authoring .ob-conflict{display:flex;align-items:flex-start;gap:9px;flex-wrap:wrap;margin:11px 15px 0;padding:10px 11px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ob-amber) 34%,transparent);background:color-mix(in srgb,var(--ob-amber) 9%,var(--ob-panel-2));animation:ob-fade .2s ease both}
.ob-authoring .ob-conflict.is-error{border-color:color-mix(in srgb,var(--ob-rose) 40%,transparent);background:color-mix(in srgb,var(--ob-rose) 9%,var(--ob-panel-2))}
.ob-conflict__glyph{display:inline-grid;place-items:center;width:29px;height:29px;flex:none;border-radius:9px;background:var(--ob-amber-soft);color:var(--ob-amber)}
.ob-conflict.is-error .ob-conflict__glyph{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-conflict__copy{flex:1 1 240px;min-width:0}
.ob-conflict__copy strong{display:block;font-size:11.5px;font-weight:650;color:var(--ob-ink)}
.ob-conflict__copy p{font-size:10.5px;line-height:1.55;color:var(--ob-ink-2);margin-top:2px;overflow-wrap:anywhere}
.ob-conflict__actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}

/* ---------- v5 review: true modal dialogs (portaled to .ob-root) ---------- */
.ob-amodal{position:fixed;inset:0;z-index:150;display:flex;align-items:center;justify-content:center;padding:24px;isolation:isolate}
.ob-amodal__scrim{position:absolute;inset:0;background:rgba(3,8,18,.7);backdrop-filter:blur(6px) saturate(.9);-webkit-backdrop-filter:blur(6px) saturate(.9);animation:ob-fade .18s ease both}
.ob-amodal__dialog{position:relative;z-index:1;width:min(560px,100%);max-height:calc(100vh - 48px);overflow:auto;overscroll-behavior:contain;padding:20px;border-radius:20px;border:1px solid color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:var(--ob-panel-solid);color:var(--ob-ink);box-shadow:0 36px 90px -24px rgba(0,0,0,.78),0 0 0 1px rgba(0,0,0,.18),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .26s cubic-bezier(.2,.8,.2,1) both}
.ob-amodal__dialog:focus{outline:none}
.ob-amodal__dialog.ob-submitbox{width:min(760px,100%);margin:0;padding:18px 20px 17px;border-radius:20px;border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--ob-mint) 8%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-solid)) 60%,var(--ob-panel-solid));box-shadow:0 36px 90px -24px rgba(0,0,0,.78),0 0 0 1px rgba(0,0,0,.18),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .26s cubic-bezier(.2,.8,.2,1) both}
.ob-amodal__head{display:flex;align-items:flex-start;gap:11px;margin-bottom:12px}
.ob-amodal__glyph{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;background:var(--ob-mint-soft);color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 28%,transparent)}
.ob-amodal__glyph.is-danger{background:var(--ob-rose-soft);color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 34%,transparent)}
.ob-amodal__title{flex:1;min-width:0}
.ob-amodal__title h3{font-size:17px;font-weight:720;letter-spacing:-.015em;line-height:1.3;margin-top:3px}
.ob-amodal__head>.ob-iconbtn{width:31px;height:31px;flex:none;margin-left:auto}
.ob-amodal__desc{font-size:12px;line-height:1.7;color:var(--ob-ink-2);margin:0 0 16px;overflow-wrap:anywhere}
.ob-amodal__actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.ob-amodal__actions .ob-btn{min-height:36px}
.ob-amodal__dialog--confirm{width:min(500px,100%)}
.ob-amodal .ob-iconbtn:focus-visible,.ob-amodal .ob-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 80%,transparent);outline-offset:2px}

@container ob (max-width:700px){
  .ob-amodal{padding:12px;align-items:flex-end}
  .ob-amodal__dialog,.ob-amodal__dialog.ob-submitbox{width:100%;max-height:calc(100dvh - 24px);border-radius:18px;padding:14px}
  .ob-amodal__head{gap:9px}
  .ob-amodal__glyph{width:34px;height:34px;border-radius:10px}
  .ob-amodal__title h3{font-size:15px}
  .ob-amodal__actions{gap:6px}
  .ob-amodal__actions .ob-btn{flex:1 1 auto;justify-content:center}
  .ob-authoring .ob-conflict{margin-left:9px;margin-right:9px;padding:9px}
  .ob-conflict__actions{width:100%;margin-left:38px}
}
@media (prefers-reduced-motion:reduce){
  .ob-amodal *,.ob-amodal *::before,.ob-amodal *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important}
}
`;
