// Repository workspace switcher. Scoped to the plugin root and driven only by
// container queries so it follows the panel width DSH gives the plugin.
export const repos = `
.ob-root .ob-reposwitch{position:relative;flex:none;z-index:46}
.ob-root .ob-reposwitch__trigger{
  display:flex;align-items:center;gap:8px;height:40px;min-width:204px;max-width:292px;
  padding:0 9px 0 5px;border-radius:999px;border:1px solid var(--ob-border);
  background:color-mix(in srgb,var(--ob-panel-solid) 72%,transparent);
  box-shadow:inset 0 1px 0 var(--ob-sheen);color:var(--ob-ink);text-align:left;
  transition:border-color .16s ease,background .16s ease,box-shadow .16s ease;
}
.ob-root .ob-reposwitch__trigger:hover:not(:disabled){border-color:var(--ob-border-2);background:var(--ob-panel-solid)}
.ob-root .ob-reposwitch__trigger:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 70%,transparent);outline-offset:2px}
.ob-root .ob-reposwitch__trigger:disabled{opacity:.72;cursor:progress}
.ob-root .ob-reposwitch.is-open .ob-reposwitch__trigger{
  border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border));
  background:var(--ob-panel-solid);box-shadow:0 0 0 3px var(--ob-mint-soft),inset 0 1px 0 var(--ob-sheen);
}
.ob-root .ob-reposwitch__icon{
  display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:9px;
  color:var(--ob-mint);background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 18%,transparent);
}
.ob-root .ob-reposwitch__copy{display:flex;flex-direction:column;justify-content:center;min-width:0;flex:1;line-height:1.2;gap:1px}
.ob-root .ob-reposwitch__copy small{font-size:8px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ob-ink-3);white-space:nowrap}
.ob-root .ob-reposwitch__copy strong{display:block;max-width:164px;font-size:11.5px;font-weight:690;letter-spacing:-.012em;color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-root .ob-reposwitch__kind{
  flex:none;display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:999px;
  font-size:8.5px;font-weight:750;letter-spacing:.05em;color:var(--ob-mint);
  background:var(--ob-mint-soft);border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);
}
.ob-root .ob-reposwitch__kind.is-doc{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 24%,transparent)}
.ob-root .ob-reposwitch__chev{flex:none;color:var(--ob-ink-3);transition:transform .18s ease}
.ob-root .ob-reposwitch__chev.is-open{transform:rotate(180deg);color:var(--ob-ink)}

.ob-root .ob-reposwitch__menu{
  position:absolute;left:0;top:calc(100% + 9px);z-index:130;width:380px;max-width:calc(100cqw - 20px);
  padding:12px;border-radius:20px;border:1px solid var(--ob-border-strong);
  background:var(--ob-panel-solid);box-shadow:var(--ob-float-shadow);color:var(--ob-ink);
  animation:ob-pop .16s cubic-bezier(.2,.8,.2,1) both;transform-origin:18px top;
}
.ob-root .ob-reposwitch__head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 4px 9px}
.ob-root .ob-reposwitch__headtitle{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:720;letter-spacing:.015em;color:var(--ob-ink)}
.ob-root .ob-reposwitch__headtitle .ob-icon{color:var(--ob-mint)}
.ob-root .ob-reposwitch__head small{font-size:9.5px;color:var(--ob-ink-3);text-align:right;line-height:1.4}
.ob-root .ob-reposwitch__list{display:flex;flex-direction:column;gap:4px;max-height:268px;overflow-y:auto;padding:2px;scrollbar-width:thin;scrollbar-color:var(--ob-border-strong) transparent}
.ob-root .ob-reposwitch__item{
  display:flex;align-items:center;gap:9px;width:100%;padding:8px 8px;border-radius:12px;
  border:1px solid transparent;background:transparent;color:var(--ob-ink);text-align:left;
  transition:background .14s ease,border-color .14s ease;cursor:pointer;
}
.ob-root .ob-reposwitch__item:hover:not(:disabled){background:var(--ob-hover);border-color:var(--ob-border)}
.ob-root .ob-reposwitch__item:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 64%,transparent);outline-offset:1px}
.ob-root .ob-reposwitch__item.is-active{
  background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));
  box-shadow:inset 0 1px 0 var(--ob-sheen);
}
.ob-root .ob-reposwitch__item:disabled{opacity:.65;cursor:progress}
.ob-root .ob-reposwitch__itemicon{
  display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:9px;
  color:var(--ob-ink-2);background:var(--ob-panel-2);border:1px solid var(--ob-border);
}
.ob-root .ob-reposwitch__item.is-active .ob-reposwitch__itemicon{color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint-soft) 80%,var(--ob-panel-2));border-color:color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-root .ob-reposwitch__itemcopy{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1;line-height:1.35}
.ob-root .ob-reposwitch__itemcopy strong{font-size:11.5px;font-weight:660;color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-root .ob-reposwitch__itemcopy small{font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-root .ob-reposwitch__mark{display:grid;place-items:center;flex:none;width:20px;height:20px;color:var(--ob-ink-4)}
.ob-root .ob-reposwitch__item.is-active .ob-reposwitch__mark{color:var(--ob-mint)}

.ob-root .ob-reposwitch__browse{display:flex;align-items:center;gap:9px;width:calc(100% - 4px);margin:0 2px 9px;padding:9px 9px 9px 10px;border-radius:13px;border:1px solid color-mix(in srgb,var(--ob-mint) 30%,var(--ob-border));background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 13%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 8%,var(--ob-panel-2)));color:var(--ob-ink);text-align:left;box-shadow:inset 0 1px 0 var(--ob-sheen),0 10px 24px -22px color-mix(in srgb,var(--ob-mint) 80%,transparent);transition:border-color .15s ease,background .15s ease,transform .15s ease,box-shadow .15s ease;cursor:pointer}
.ob-root .ob-reposwitch__browse:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-mint) 52%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 19%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 11%,var(--ob-panel-2)));transform:translateY(-1px);box-shadow:inset 0 1px 0 var(--ob-sheen),0 14px 26px -20px color-mix(in srgb,var(--ob-mint) 80%,transparent)}
.ob-root .ob-reposwitch__browse:active:not(:disabled){transform:translateY(0) scale(.995)}
.ob-root .ob-reposwitch__browse:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 66%,transparent);outline-offset:2px}
.ob-root .ob-reposwitch__browse:disabled{opacity:.62;cursor:progress}
.ob-root .ob-reposwitch__browseicon{display:grid;place-items:center;flex:none;width:31px;height:31px;border-radius:10px;color:#04231d;background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);box-shadow:0 8px 18px -10px rgba(86,225,205,.65),inset 0 1px 0 rgba(255,255,255,.45)}
.ob-root .ob-reposwitch__browsecopy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;line-height:1.35}
.ob-root .ob-reposwitch__browsecopy strong{font-size:11.5px;font-weight:700;letter-spacing:-.005em;color:var(--ob-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-root .ob-reposwitch__browsecopy small{font-size:9px;line-height:1.45;color:var(--ob-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ob-root .ob-reposwitch__browsearrow{display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:7px;color:var(--ob-mint);background:color-mix(in srgb,var(--ob-panel-solid) 46%,transparent);border:1px solid color-mix(in srgb,var(--ob-mint) 22%,transparent);transition:transform .16s ease,background .16s ease}
.ob-root .ob-reposwitch__browse:hover:not(:disabled) .ob-reposwitch__browsearrow{transform:translateX(2px);background:var(--ob-mint-soft)}

.ob-root .ob-reposwitch__add{display:flex;flex-direction:column;gap:7px;margin-top:10px;padding-top:10px;border-top:1px solid var(--ob-border)}
.ob-root .ob-reposwitch__addlabel{display:flex;align-items:center;gap:5px;font-size:9.5px;font-weight:720;letter-spacing:.06em;color:var(--ob-ink-3)}
.ob-root .ob-reposwitch__kinds{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px;border-radius:11px;border:1px solid var(--ob-border);background:var(--ob-panel-2)}
.ob-root .ob-reposwitch__kindbtn{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:28px;padding:0 8px;
  border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ob-ink-3);
  font:650 10.5px/1 var(--ob-font);letter-spacing:.01em;cursor:pointer;
  transition:color .14s ease,background .14s ease,border-color .14s ease;
}
.ob-root .ob-reposwitch__kindbtn:hover:not(:disabled){color:var(--ob-ink)}
.ob-root .ob-reposwitch__kindbtn:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 64%,transparent);outline-offset:1px}
.ob-root .ob-reposwitch__kindbtn:disabled{opacity:.65;cursor:progress}
.ob-root .ob-reposwitch__kindbtn.is-active{color:var(--ob-ink);background:var(--ob-panel-solid);border-color:var(--ob-border);box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-reposwitch__kindbtn.is-doc.is-active{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 26%,transparent)}
.ob-root .ob-reposwitch__addrow{display:flex;align-items:center;gap:6px}
.ob-root .ob-reposwitch__input{
  flex:1;min-width:0;height:36px;padding:0 10px;border-radius:10px;border:1px solid var(--ob-border);
  background:var(--ob-input);color:var(--ob-ink);font-family:var(--ob-mono);font-size:11px;outline:none;
  transition:border-color .14s ease,box-shadow .14s ease;
}
.ob-root .ob-reposwitch__input::placeholder{color:var(--ob-ink-4);opacity:.9}
.ob-root .ob-reposwitch__input:focus{border-color:color-mix(in srgb,var(--ob-mint) 62%,var(--ob-border));box-shadow:0 0 0 3px var(--ob-mint-soft)}
.ob-root .ob-reposwitch__addbtn{flex:none;height:36px;padding:0 11px;border-radius:10px;font-size:10.5px;font-weight:700;gap:5px;white-space:nowrap}
.ob-root .ob-reposwitch__hint{display:block;font-size:9.5px;line-height:1.55;color:var(--ob-ink-4)}
.ob-root .ob-reposwitch__foot{display:flex;align-items:flex-start;gap:6px;margin-top:10px;padding:9px 6px 0;border-top:1px solid var(--ob-border);font-size:9.5px;line-height:1.55;color:var(--ob-ink-3)}
.ob-root .ob-reposwitch__foot .ob-icon{flex:none;margin-top:2px;color:var(--ob-mint)}

@container ob (max-width:1080px) and (min-width:901px){
  .ob-root .ob-reposwitch__trigger{min-width:0;max-width:214px;padding-right:7px;gap:6px}
  .ob-root .ob-reposwitch__copy strong{max-width:112px}
  .ob-root .ob-reposwitch__kind{display:none}
}
@container ob (max-width:900px){
  .ob-root .ob-reposwitch__trigger{height:36px;min-width:0;max-width:188px;padding:0 8px 0 4px;gap:6px}
  .ob-root .ob-reposwitch__icon{width:26px;height:26px;border-radius:8px}
  .ob-root .ob-reposwitch__copy small{display:none}
  .ob-root .ob-reposwitch__copy strong{max-width:108px;font-size:10.5px}
  .ob-root .ob-reposwitch__kind{display:none}
}
@container ob (max-width:760px){
  .ob-root .ob-reposwitch{position:static}
  .ob-root .ob-reposwitch__menu{left:10px;right:10px;top:calc(100% + 6px);width:auto;max-width:none}
}
@container ob (max-width:640px){
  .ob-root .ob-reposwitch__trigger{height:34px;max-width:154px;padding:0 6px 0 4px;gap:5px}
  .ob-root .ob-reposwitch__icon{width:24px;height:24px}
  .ob-root .ob-reposwitch__copy strong{max-width:88px}
  .ob-root .ob-reposwitch__chev{width:12px;height:12px}
  .ob-root .ob-reposwitch__list{max-height:230px}
  .ob-root .ob-reposwitch__menu{padding:10px;border-radius:18px}
}
@container ob (max-width:430px){
  .ob-root .ob-reposwitch__trigger{max-width:138px}
  .ob-root .ob-reposwitch__copy strong{max-width:76px;font-size:10px}
  .ob-root .ob-reposwitch__head{flex-direction:column;align-items:flex-start;gap:3px}
  .ob-root .ob-reposwitch__head small{text-align:left}
  .ob-root .ob-reposwitch__addrow{flex-wrap:wrap}
  .ob-root .ob-reposwitch__addbtn{width:100%;justify-content:center}
}
.ob-root .ob-doc-settings__key{font:500 10px var(--ob-mono);color:var(--ob-ink-2);padding:2px 6px;border:1px solid var(--ob-border);border-radius:6px;background:var(--ob-panel-2);overflow-wrap:anywhere}

/* ---------- v6 repository browser modal (Onboard Sync) ---------- */
.ob-root.ob-portal-root{position:fixed;inset:0;width:auto;height:auto;min-height:0;background:transparent;overflow:visible;z-index:2147483000}
.ob-root .ob-repobrowser{padding:clamp(10px,2.2vmin,24px);z-index:160;align-items:center}
.ob-root .ob-repobrowser .ob-amodal__scrim{background:radial-gradient(900px 520px at 50% 18%,rgba(47,120,128,.24),transparent 70%),rgba(3,8,18,.76);backdrop-filter:blur(8px) saturate(.9);-webkit-backdrop-filter:blur(8px) saturate(.9)}
.ob-root[data-theme="light"] .ob-repobrowser .ob-amodal__scrim{background:radial-gradient(900px 520px at 50% 18%,rgba(20,120,140,.14),transparent 70%),rgba(18,36,54,.42)}
.ob-root .ob-repobrowser__dialog{position:relative;z-index:1;display:flex;flex-direction:column;width:min(1040px,100%);height:min(780px,100%);max-height:100%;min-height:0;border-radius:24px;overflow:hidden;border:1px solid color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border-2));background:radial-gradient(760px 380px at 92% -14%,color-mix(in srgb,var(--ob-cyan) 11%,transparent),transparent 70%),radial-gradient(560px 320px at -8% 112%,color-mix(in srgb,var(--ob-mint) 10%,transparent),transparent 72%),var(--ob-panel-solid);color:var(--ob-ink);box-shadow:0 48px 120px -36px rgba(0,0,0,.9),0 0 0 1px rgba(0,0,0,.22),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .28s cubic-bezier(.2,.8,.2,1) both;outline:none}
.ob-root[data-theme="light"] .ob-repobrowser__dialog{box-shadow:0 42px 100px -38px rgba(18,42,66,.55),0 0 0 1px rgba(15,40,64,.06),inset 0 1px 0 var(--ob-sheen)}

/* header */
.ob-root .ob-repobrowser__head{position:relative;flex:none;display:flex;align-items:flex-start;gap:14px;padding:20px 22px 17px;border-bottom:1px solid var(--ob-border);background:linear-gradient(180deg,color-mix(in srgb,var(--ob-mint) 4%,transparent),transparent)}
.ob-root .ob-repobrowser__glyph{display:inline-grid;place-items:center;width:44px;height:44px;flex:none;border-radius:14px;color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 30%,transparent);background:linear-gradient(145deg,color-mix(in srgb,var(--ob-mint) 18%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 12%,var(--ob-panel-2)));box-shadow:inset 0 1px 0 var(--ob-sheen),0 12px 26px -18px color-mix(in srgb,var(--ob-mint) 70%,transparent)}
.ob-root .ob-repobrowser__heading{flex:1;min-width:0}
.ob-root .ob-repobrowser__kicker{display:inline-flex;align-items:center;gap:7px;flex-wrap:wrap;font:600 9px/1.4 var(--ob-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ob-mint)}
.ob-root .ob-repobrowser__kicker i{width:14px;height:1px;background:color-mix(in srgb,var(--ob-ink-3) 60%,transparent)}
.ob-root .ob-repobrowser__kicker span:last-child{color:var(--ob-ink-3);letter-spacing:.1em}
.ob-root .ob-repobrowser__heading h3{margin:5px 0 0;font-size:21px;font-weight:760;letter-spacing:-.03em;line-height:1.25;color:var(--ob-ink)}
.ob-root .ob-repobrowser__heading p{margin:5px 0 0;max-width:660px;font-size:12.5px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__headactions{display:inline-flex;align-items:center;gap:6px;flex:none;margin-left:auto}
.ob-root .ob-repobrowser__iconbtn{width:34px;height:34px;border-radius:10px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 70%,transparent);color:var(--ob-ink-2);transition:border-color .15s ease,background .15s ease,color .15s ease,transform .15s ease}
.ob-root .ob-repobrowser__iconbtn:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-mint) 45%,var(--ob-border-2));background:var(--ob-mint-soft);color:var(--ob-mint);transform:translateY(-1px)}
.ob-root .ob-repobrowser__iconbtn:disabled{opacity:.42;cursor:not-allowed}
.ob-root .ob-repobrowser__closebtn:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-rose) 46%,var(--ob-border-2));background:var(--ob-rose-soft);color:var(--ob-rose)}

/* two-pane body */
.ob-root .ob-repobrowser__body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(286px,340px) minmax(0,1fr)}
.ob-root .ob-repobrowser__listpane{display:flex;flex-direction:column;min-width:0;min-height:0;border-right:1px solid var(--ob-border);background:linear-gradient(180deg,color-mix(in srgb,var(--ob-panel-2) 62%,transparent),color-mix(in srgb,var(--ob-bg-2) 30%,transparent))}

/* search + summary */
.ob-root .ob-repobrowser__searchrow{flex:none;padding:14px 14px 9px}
.ob-root .ob-repobrowser__searchbox{display:flex;align-items:center;gap:8px;height:40px;padding:0 8px 0 12px;border-radius:12px;border:1px solid var(--ob-border-2);background:var(--ob-input);transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}
.ob-root .ob-repobrowser__searchbox:focus-within{border-color:color-mix(in srgb,var(--ob-mint) 56%,transparent);background:color-mix(in srgb,var(--ob-panel-solid) 82%,var(--ob-input));box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 13%,transparent)}
.ob-root .ob-repobrowser__searchicon{flex:none;color:var(--ob-ink-3);transition:color .16s ease}
.ob-root .ob-repobrowser__searchbox:focus-within .ob-repobrowser__searchicon{color:var(--ob-mint)}
.ob-root .ob-repobrowser__search{flex:1;min-width:0;height:100%;border:0;outline:none;background:transparent;color:var(--ob-ink);font:500 13px/1.4 var(--ob-font);letter-spacing:.005em}
.ob-root .ob-repobrowser__search::placeholder{color:var(--ob-ink-4);font-weight:450}
.ob-root .ob-repobrowser__search:focus-visible{outline:none}
.ob-root .ob-repobrowser__searchclear{display:inline-grid;place-items:center;width:24px;height:24px;flex:none;padding:0;border:0;border-radius:8px;background:var(--ob-panel-3);color:var(--ob-ink-2);transition:background .15s ease,color .15s ease}
.ob-root .ob-repobrowser__searchclear:hover{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-root .ob-repobrowser__summary{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:0 14px 10px;font-size:10px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__summaryitem{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:7px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 55%,transparent);font-size:9.5px;font-weight:600;line-height:1;color:var(--ob-ink-2);white-space:nowrap}
.ob-root .ob-repobrowser__summaryitem.is-filter{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 32%,transparent);background:var(--ob-mint-soft)}
.ob-root .ob-repobrowser__summaryitem.is-enrolled{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 28%,transparent);background:var(--ob-cyan-soft)}
.ob-root .ob-repobrowser__banner{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:5px 7px;margin:0 12px 9px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-rose) 34%,transparent);background:var(--ob-rose-soft);color:var(--ob-ink);font-size:10px;line-height:1.55}
.ob-root .ob-repobrowser__banner>svg{flex:none;color:var(--ob-rose)}
.ob-root .ob-repobrowser__banner>span{flex:1 1 140px;min-width:0;overflow-wrap:anywhere;font-weight:550}
.ob-root .ob-repobrowser__banner small{flex:none;color:var(--ob-ink-3);font-size:9.5px}

/* repo list */
.ob-root .ob-repobrowser__list{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:4px;padding:2px 10px 12px}
.ob-root .ob-repobrowser__item{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:4px;width:100%;min-width:0;flex:none;padding:10px 11px 9px 12px;border-radius:12px;border:1px solid transparent;background:transparent;color:var(--ob-ink);text-align:left;font:inherit;transition:background .15s ease,border-color .15s ease,box-shadow .15s ease}
.ob-root .ob-repobrowser__item::before{content:"";position:absolute;left:-1px;top:12px;bottom:12px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(180deg,var(--ob-mint),var(--ob-cyan));opacity:0;transition:opacity .15s ease}
.ob-root .ob-repobrowser__item:hover:not(:disabled){background:var(--ob-hover);border-color:var(--ob-border)}
.ob-root .ob-repobrowser__item:focus-visible{outline:2px solid color-mix(in srgb,var(--ob-mint) 78%,transparent);outline-offset:2px;border-color:color-mix(in srgb,var(--ob-mint) 54%,transparent);background:var(--ob-hover);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 18%,transparent)}
.ob-root .ob-repobrowser__item.is-selected{background:linear-gradient(135deg,color-mix(in srgb,var(--ob-mint) 12%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 7%,var(--ob-panel-2)));border-color:color-mix(in srgb,var(--ob-mint) 38%,transparent);box-shadow:0 10px 26px -22px color-mix(in srgb,var(--ob-mint) 80%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__item.is-selected::before{opacity:1}
.ob-root .ob-repobrowser__item:disabled{opacity:.6;cursor:not-allowed}
.ob-root .ob-repobrowser__itemtop{display:flex;align-items:center;gap:6px;min-width:0}
.ob-root .ob-repobrowser__itemname{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:650;letter-spacing:-.01em;color:var(--ob-ink)}
.ob-root .ob-repobrowser__item.is-selected .ob-repobrowser__itemname{color:color-mix(in srgb,var(--ob-mint) 42%,var(--ob-ink))}
.ob-root .ob-repobrowser__itemdesc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11.5px;line-height:1.5;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__itemmeta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;margin-top:1px;min-width:0;font-size:9.5px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__metaitem,.ob-root .ob-repobrowser__repometaitem{display:inline-flex;align-items:center;gap:4px;min-width:0;font-size:9.5px;color:var(--ob-ink-3);white-space:nowrap}
.ob-root .ob-repobrowser__metaitem>svg,.ob-root .ob-repobrowser__repometaitem>svg{flex:none}
.ob-root .ob-repobrowser__repometaitem{font-size:10px}
.ob-root .ob-repobrowser__badge{display:inline-flex;align-items:center;gap:3px;flex:none;height:19px;padding:0 6px;border-radius:6px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 72%,transparent);font-size:9px;font-weight:600;line-height:1;color:var(--ob-ink-2);white-space:nowrap}
.ob-root .ob-repobrowser__badge>svg{flex:none}
.ob-root .ob-repobrowser__badge.is-public{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 26%,transparent);background:var(--ob-cyan-soft)}
.ob-root .ob-repobrowser__badge.is-private{color:var(--ob-amber);border-color:color-mix(in srgb,var(--ob-amber) 28%,transparent);background:var(--ob-amber-soft)}
.ob-root .ob-repobrowser__badge.is-internal{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 30%,transparent);background:var(--ob-violet-soft)}
.ob-root .ob-repobrowser__badge.is-archived{color:var(--ob-ink-3);border-color:var(--ob-border-2);background:var(--ob-panel-3)}
.ob-root .ob-repobrowser__badge.is-fork{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 26%,transparent);background:var(--ob-violet-soft)}
.ob-root .ob-repobrowser__badge.is-disabled{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 30%,transparent);background:var(--ob-rose-soft)}
.ob-root .ob-repobrowser__langdot{display:inline-block;flex:none;width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,var(--ob-amber),var(--ob-cyan));box-shadow:0 0 6px color-mix(in srgb,var(--ob-amber) 40%,transparent)}
.ob-root .ob-repobrowser__enrollpill{display:inline-flex;align-items:center;gap:3px;flex:none;height:19px;padding:0 6px;border-radius:6px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-3) 80%,transparent);font-size:9px;font-weight:650;line-height:1;color:var(--ob-ink-2);white-space:nowrap}
.ob-root .ob-repobrowser__enrollpill>svg{flex:none}
.ob-root .ob-repobrowser__enrollpill.is-active{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent);background:var(--ob-mint-soft)}
.ob-root .ob-repobrowser__enrollpill.is-doc{color:var(--ob-violet);border-color:color-mix(in srgb,var(--ob-violet) 32%,transparent);background:var(--ob-violet-soft)}
.ob-root .ob-repobrowser__enrollpill.is-standards{color:var(--ob-cyan);border-color:color-mix(in srgb,var(--ob-cyan) 30%,transparent);background:var(--ob-cyan-soft)}

/* list states: skeletons / loading / empty / catalog error */
.ob-root .ob-repobrowser__skeletons{position:relative;flex:1;min-height:0;overflow:hidden;padding:2px 12px 12px;display:flex;flex-direction:column;gap:7px}
.ob-root .ob-repobrowser__skeleton{display:flex;flex-direction:column;gap:7px;flex:none;padding:12px 12px 11px;border-radius:13px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 55%,transparent)}
.ob-root .ob-repobrowser__skeleton .ob-skeleton{height:9px;border-radius:6px}
.ob-root .ob-repobrowser__skeleton .ob-repobrowser__skeleton-name{width:58%;height:11px}
.ob-root .ob-repobrowser__skeleton .ob-repobrowser__skeleton-desc{width:92%}
.ob-root .ob-repobrowser__skeleton .ob-repobrowser__skeleton-meta{width:40%}
.ob-root .ob-repobrowser__skeletonlabel{order:-1;display:inline-flex;align-items:center;gap:6px;flex:none;margin:0 2px 3px;font-size:9.5px;font-weight:600;letter-spacing:.06em;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__skeletonlabel::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 8px var(--ob-mint);animation:ob-repobrowser-pulse 1.3s ease-in-out infinite}
@keyframes ob-repobrowser-pulse{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1)}}
.ob-root .ob-repobrowser__liststate{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;padding:2px 12px 14px}
.ob-root .ob-repobrowser__liststate .ob-repobrowser__failure{width:100%}
.ob-root .ob-repobrowser__empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:26px 16px;text-align:center}
.ob-root .ob-repobrowser__emptyglyph{display:inline-grid;place-items:center;width:48px;height:48px;margin-bottom:4px;border-radius:15px;border:1px solid var(--ob-border-2);background:color-mix(in srgb,var(--ob-panel-2) 65%,transparent);color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__empty>strong{font-size:13px;font-weight:680;letter-spacing:-.01em;color:var(--ob-ink)}
.ob-root .ob-repobrowser__empty>p{margin:0;max-width:270px;font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__empty .ob-btn{margin-top:5px}

/* detail pane + repo identity */
.ob-root .ob-repobrowser__detail{display:flex;flex-direction:column;gap:14px;min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 22px}
.ob-root .ob-repobrowser__repohead{display:flex;align-items:flex-start;gap:12px;flex:none;min-width:0;padding-bottom:14px;border-bottom:1px dashed var(--ob-border)}
.ob-root .ob-repobrowser__repoicon{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:12px;color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 26%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 15%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 10%,var(--ob-panel-2)));box-shadow:inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__repotitle{flex:1;min-width:0}
.ob-root .ob-repobrowser__repotitlerow{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-width:0}
.ob-root .ob-repobrowser__repotitlerow h4{margin:0;min-width:0;font-size:16px;font-weight:720;letter-spacing:-.02em;line-height:1.35;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__repodesc{margin:5px 0 0;font-size:11px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__repometa{display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px;margin-top:8px;min-width:0;font-size:10px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__ghlink{display:inline-flex;align-items:center;gap:4px;height:22px;margin-left:auto;padding:0 7px;border-radius:6px;border:1px solid var(--ob-border-2);background:color-mix(in srgb,var(--ob-panel-2) 70%,transparent);font-size:9.5px;font-weight:600;color:var(--ob-ink-2);text-decoration:none;white-space:nowrap;transition:border-color .15s ease,color .15s ease,background .15s ease}
.ob-root .ob-repobrowser__ghlink:hover{border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint)}
.ob-root .ob-repobrowser__topics{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.ob-root .ob-repobrowser__topic{display:inline-flex;align-items:center;height:21px;max-width:180px;padding:0 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ob-cyan) 22%,var(--ob-border));background:color-mix(in srgb,var(--ob-cyan) 8%,var(--ob-panel-2));font:500 9px/1 var(--ob-mono);letter-spacing:.01em;color:var(--ob-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* placeholder + inspecting */
.ob-root .ob-repobrowser__placeholder{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;max-width:430px;margin:0 auto;padding:22px 10px 26px;text-align:center}
.ob-root .ob-repobrowser__placeholderglyph{display:inline-grid;place-items:center;width:58px;height:58px;margin-bottom:6px;border-radius:18px;color:var(--ob-mint);border:1px solid color-mix(in srgb,var(--ob-mint) 26%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--ob-mint) 14%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-cyan) 9%,var(--ob-panel-2)));box-shadow:inset 0 1px 0 var(--ob-sheen),0 16px 34px -24px color-mix(in srgb,var(--ob-mint) 70%,transparent)}
.ob-root .ob-repobrowser__placeholder>strong{font-size:14.5px;font-weight:700;letter-spacing:-.015em;color:var(--ob-ink)}
.ob-root .ob-repobrowser__placeholder>p{margin:0;max-width:340px;font-size:12px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__legend{list-style:none;margin:16px 0 0;padding:12px 14px;width:100%;display:flex;flex-direction:column;gap:9px;text-align:left;border-radius:14px;border:1px dashed var(--ob-border-2);background:color-mix(in srgb,var(--ob-panel-2) 46%,transparent)}
.ob-root .ob-repobrowser__legend li{display:flex;align-items:flex-start;gap:9px;font-size:11.5px;line-height:1.65;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__legend li>i{flex:none;width:8px;height:8px;margin-top:5px;border-radius:50%}
.ob-root .ob-repobrowser__legend li>i.is-compatible{background:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 16%,transparent)}
.ob-root .ob-repobrowser__legend li>i.is-generate{background:var(--ob-amber);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-amber) 16%,transparent)}
.ob-root .ob-repobrowser__legend li>i.is-invalid{background:var(--ob-rose);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-rose) 16%,transparent)}
.ob-root .ob-repobrowser__legend li strong{color:var(--ob-ink);font-weight:650}
.ob-root .ob-repobrowser__loading{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:24px 16px;text-align:center}
.ob-root .ob-repobrowser__loadingspin{display:inline-grid;place-items:center;width:48px;height:48px;margin-bottom:6px;border-radius:15px;color:var(--ob-mint);background:color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2));border:1px solid color-mix(in srgb,var(--ob-mint) 24%,transparent)}
.ob-root .ob-repobrowser__loading>strong{max-width:100%;font-size:13px;font-weight:650;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__loading>p{margin:0;font-size:11.5px;line-height:1.7;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__skeletonlines{display:flex;flex-direction:column;gap:8px;width:min(300px,100%);margin-top:14px}
.ob-root .ob-repobrowser__skeletonline{height:9px;border-radius:6px;width:100%}
.ob-root .ob-repobrowser__skeletonline.is-short{width:58%;align-self:center}

/* compatible / needs-generation result cards */
.ob-root .ob-repobrowser__result{position:relative;display:flex;flex-direction:column;gap:13px;flex:none;min-width:0;padding:18px 17px 16px;border-radius:18px;border:1px solid var(--ob-border-2);overflow:hidden;outline:none;background:var(--ob-panel-2);box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__result::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));opacity:.9}
.ob-root .ob-repobrowser__result.is-compatible{border-color:color-mix(in srgb,var(--ob-mint) 34%,var(--ob-border-2));background:radial-gradient(420px 240px at 100% 0%,color-mix(in srgb,var(--ob-cyan) 9%,transparent),transparent 70%),linear-gradient(158deg,color-mix(in srgb,var(--ob-mint) 9%,var(--ob-panel-2)),var(--ob-panel-2) 58%,color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-2)))}
.ob-root .ob-repobrowser__result.is-generate{border-color:color-mix(in srgb,var(--ob-amber) 34%,var(--ob-border-2));background:radial-gradient(420px 240px at 100% 0%,color-mix(in srgb,var(--ob-mint) 8%,transparent),transparent 70%),linear-gradient(158deg,color-mix(in srgb,var(--ob-amber) 9%,var(--ob-panel-2)),var(--ob-panel-2) 58%,color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2)))}
.ob-root .ob-repobrowser__result.is-generate::before{background:linear-gradient(90deg,var(--ob-amber),var(--ob-mint))}
.ob-root .ob-repobrowser__resulthead{display:flex;flex-direction:column;align-items:flex-start;gap:7px}
.ob-root .ob-repobrowser__resulthead h4{margin:0;font-size:19px;font-weight:750;letter-spacing:-.025em;line-height:1.35;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__resulthead p{margin:0;font-size:12.5px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__statebadge{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:999px;border:1px solid transparent;font-size:9.5px;font-weight:700;line-height:1;letter-spacing:.02em;white-space:nowrap}
.ob-root .ob-repobrowser__statebadge.is-ok{color:var(--ob-mint);background:var(--ob-mint-soft);border-color:color-mix(in srgb,var(--ob-mint) 34%,transparent)}
.ob-root .ob-repobrowser__statebadge.is-generate{color:var(--ob-amber);background:var(--ob-amber-soft);border-color:color-mix(in srgb,var(--ob-amber) 34%,transparent)}
.ob-root .ob-repobrowser__notice{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;padding:9px 11px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 46%,transparent);font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__notice>svg{flex:none;margin-top:2px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__notice>span{flex:1 1 180px;min-width:0}
.ob-root .ob-repobrowser__notice>div{flex:1 1 180px;min-width:0}
.ob-root .ob-repobrowser__notice>div>strong{display:block;margin-bottom:2px;font-size:12px;font-weight:650;color:var(--ob-ink)}
.ob-root .ob-repobrowser__notice.is-warn{border-color:color-mix(in srgb,var(--ob-amber) 30%,var(--ob-border));background:color-mix(in srgb,var(--ob-amber) 8%,var(--ob-panel-2))}
.ob-root .ob-repobrowser__notice.is-warn>svg{color:var(--ob-amber)}
.ob-root .ob-repobrowser__notice.is-doc{border-color:color-mix(in srgb,var(--ob-violet) 30%,var(--ob-border));background:color-mix(in srgb,var(--ob-violet) 8%,var(--ob-panel-2))}
.ob-root .ob-repobrowser__notice.is-doc>svg{color:var(--ob-violet)}
.ob-root .ob-repobrowser__notice.is-plan{border-color:color-mix(in srgb,var(--ob-mint) 26%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 6%,var(--ob-panel-2))}
.ob-root .ob-repobrowser__notice.is-plan>svg{color:var(--ob-mint)}
.ob-root .ob-repobrowser__notice>.ob-btn{flex:none;align-self:center;margin-left:auto}
.ob-root .ob-repobrowser__warnlist{margin:3px 0 0;padding:0 0 0 15px;display:flex;flex-direction:column;gap:2px;font-size:11.5px;line-height:1.65;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__warnlist li{overflow-wrap:anywhere}
.ob-root .ob-repobrowser__warnlist li::marker{color:var(--ob-amber)}
.ob-root .ob-repobrowser__facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:0;padding:0}
.ob-root .ob-repobrowser__facts>div{display:flex;flex-direction:column;gap:3px;min-width:0;padding:9px 11px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 48%,transparent)}
.ob-root .ob-repobrowser__facts dt{font-size:10.5px;font-weight:600;letter-spacing:.03em;line-height:1.4;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__facts dd{margin:0;font-size:12.5px;font-weight:650;line-height:1.45;color:var(--ob-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.ob-root .ob-repobrowser__titles{display:flex;flex-direction:column;gap:6px;min-width:0}
.ob-root .ob-repobrowser__sectionlabel{display:inline-flex;align-items:center;gap:6px;font:600 9px/1.4 var(--ob-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__sectionlabel::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--ob-mint);box-shadow:0 0 0 3px color-mix(in srgb,var(--ob-mint) 12%,transparent)}
.ob-root .ob-repobrowser__titlelist{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.ob-root .ob-repobrowser__titlelist li{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 8px;border-radius:7px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 68%,transparent);font-size:11px;line-height:1.5;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__titlelist li>svg{flex:none;color:var(--ob-mint)}
.ob-root .ob-repobrowser__actions{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding-top:3px}
.ob-root .ob-repobrowser__actions .ob-btn{height:38px;padding:0 15px;border-radius:11px;font-size:12px}
.ob-root .ob-repobrowser__actions .ob-btn--sm{height:34px;padding:0 11px;border-radius:10px;font-size:11px}

/* prominent failure panels */
.ob-root .ob-repobrowser__failure{position:relative;display:flex;flex-direction:column;gap:12px;flex:none;min-width:0;padding:16px 16px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--ob-rose) 36%,var(--ob-border-2));overflow:hidden;outline:none;background:linear-gradient(155deg,color-mix(in srgb,var(--ob-rose) 9%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-rose) 3%,var(--ob-panel-2)) 58%,var(--ob-panel-2));box-shadow:inset 0 1px 0 var(--ob-sheen),0 16px 36px -30px color-mix(in srgb,var(--ob-rose) 60%,transparent)}
.ob-root .ob-repobrowser__failure::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ob-rose),color-mix(in srgb,var(--ob-rose) 24%,transparent))}
.ob-root .ob-repobrowser__failure.is-invalid{border-color:color-mix(in srgb,var(--ob-rose) 54%,var(--ob-border-2));background:radial-gradient(420px 200px at 100% 0%,color-mix(in srgb,var(--ob-rose) 12%,transparent),transparent 72%),linear-gradient(155deg,color-mix(in srgb,var(--ob-rose) 17%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-2)) 58%,var(--ob-panel-2));box-shadow:0 22px 48px -32px color-mix(in srgb,var(--ob-rose) 70%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__failurehead{display:flex;align-items:flex-start;gap:11px;min-width:0}
.ob-root .ob-repobrowser__failureglyph{display:inline-grid;place-items:center;width:42px;height:42px;flex:none;border-radius:13px;color:var(--ob-rose);border:1px solid color-mix(in srgb,var(--ob-rose) 38%,transparent);background:color-mix(in srgb,var(--ob-rose) 15%,var(--ob-panel-2));box-shadow:0 10px 22px -16px color-mix(in srgb,var(--ob-rose) 80%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__failure.is-invalid .ob-repobrowser__failureglyph{width:46px;height:46px;border-radius:14px;background:linear-gradient(150deg,color-mix(in srgb,var(--ob-rose) 26%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-rose) 12%,var(--ob-panel-2)));box-shadow:0 14px 26px -14px color-mix(in srgb,var(--ob-rose) 80%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__failurecopy{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.ob-root .ob-repobrowser__failurekicker{display:inline-flex;align-items:center;gap:5px;font:600 9px/1.4 var(--ob-mono);letter-spacing:.12em;text-transform:uppercase;color:color-mix(in srgb,var(--ob-rose) 84%,var(--ob-ink))}
.ob-root .ob-repobrowser__failurecopy h4{margin:0;font-size:16px;font-weight:740;letter-spacing:-.02em;line-height:1.4;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__failure.is-invalid .ob-repobrowser__failurecopy h4{font-size:20px;line-height:1.35;letter-spacing:-.025em;color:color-mix(in srgb,var(--ob-rose) 88%,var(--ob-ink))}
.ob-root .ob-repobrowser__failurecopy p{margin:2px 0 0;font-size:12.5px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__failure.is-catalog{padding:14px 13px 13px;gap:10px}
.ob-root .ob-repobrowser__failure.is-catalog .ob-repobrowser__failurecopy h4{font-size:14px}
.ob-root .ob-repobrowser__failure.is-catalog .ob-repobrowser__failureglyph{width:36px;height:36px;border-radius:11px}
.ob-root .ob-repobrowser__failurehint{margin:0;font-size:11.5px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__reasons{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.ob-root .ob-repobrowser__reasons li{display:flex;align-items:flex-start;gap:7px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-rose) 24%,var(--ob-border));background:color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-solid));font-size:12px;line-height:1.65;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__reasons li>svg{flex:none;margin-top:3px;color:var(--ob-rose)}
.ob-root .ob-repobrowser__reasons li>span{flex:1;min-width:0}
.ob-root .ob-repobrowser__failurefoot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px 12px;padding-top:10px;margin-top:1px;border-top:1px dashed color-mix(in srgb,var(--ob-rose) 26%,var(--ob-border))}
.ob-root .ob-repobrowser__failurenote{display:inline-flex;align-items:flex-start;gap:5px;flex:1 1 190px;min-width:0;font-size:11px;line-height:1.6;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__failurenote>svg{flex:none;margin-top:1px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__failureactions{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:7px;margin-left:auto}
.ob-root .ob-repobrowser__failureactions .ob-btn{height:34px;padding:0 11px;border-radius:10px;font-size:11px}

/* running job */
.ob-root .ob-repobrowser__job{position:relative;display:flex;flex-direction:column;gap:13px;flex:none;min-width:0;padding:18px 17px 15px;border-radius:18px;border:1px solid color-mix(in srgb,var(--ob-cyan) 32%,var(--ob-border-2));overflow:hidden;outline:none;background:radial-gradient(420px 220px at 100% 0%,color-mix(in srgb,var(--ob-cyan) 10%,transparent),transparent 70%),linear-gradient(155deg,color-mix(in srgb,var(--ob-cyan) 8%,var(--ob-panel-2)),var(--ob-panel-2) 56%,color-mix(in srgb,var(--ob-mint) 5%,var(--ob-panel-2)));box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__job::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ob-cyan),var(--ob-mint))}
.ob-root .ob-repobrowser__jobhead{display:flex;align-items:flex-start;gap:11px;min-width:0}
.ob-root .ob-repobrowser__jobglyph{display:inline-grid;place-items:center;width:42px;height:42px;flex:none;border-radius:13px;color:var(--ob-cyan);border:1px solid color-mix(in srgb,var(--ob-cyan) 34%,transparent);background:color-mix(in srgb,var(--ob-cyan) 13%,var(--ob-panel-2));box-shadow:0 0 0 4px color-mix(in srgb,var(--ob-cyan) 7%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__jobcopy{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.ob-root .ob-repobrowser__jobkicker{display:inline-flex;align-items:center;gap:5px;font:600 9px/1.4 var(--ob-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--ob-cyan)}
.ob-root .ob-repobrowser__jobcopy h4{margin:0;font-size:15.5px;font-weight:720;letter-spacing:-.015em;line-height:1.4;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__jobcopy p{margin:0;font-size:12px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__jobcopy .ob-repobrowser__jobdetail{margin:3px 0 0;padding:7px 9px;border-radius:8px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 55%,transparent);font:500 10.5px/1.6 var(--ob-mono);color:var(--ob-ink-2);overflow-wrap:anywhere;max-height:92px;overflow-y:auto;white-space:pre-wrap}
.ob-root .ob-repobrowser__jobbar{position:relative;flex:none;height:4px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--ob-panel-3) 86%,transparent);border:1px solid color-mix(in srgb,var(--ob-cyan) 12%,transparent)}
.ob-root .ob-repobrowser__jobbar span{position:absolute;top:0;bottom:0;left:0;width:36%;border-radius:99px;background:linear-gradient(90deg,var(--ob-mint),var(--ob-cyan));box-shadow:0 0 12px color-mix(in srgb,var(--ob-cyan) 60%,transparent);animation:ob-repobrowser-scan 1.4s cubic-bezier(.45,.05,.55,.95) infinite}
@keyframes ob-repobrowser-scan{0%{transform:translateX(-120%)}100%{transform:translateX(300%)}}
.ob-root .ob-repobrowser__stepswrap{display:flex;flex-direction:column;gap:7px;min-width:0}
.ob-root .ob-repobrowser__steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;min-width:0}
.ob-root .ob-repobrowser__step{display:flex;align-items:flex-start;gap:8px;min-width:0;padding:7px 9px;border-radius:10px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 36%,transparent);transition:border-color .2s ease,background .2s ease,opacity .2s ease}
.ob-root .ob-repobrowser__stepmarker{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;margin-top:1px;border-radius:7px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 80%,transparent);color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__stepcopy{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.ob-root .ob-repobrowser__stepcopy strong{font-size:12px;font-weight:600;line-height:1.5;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__stepcopy span{font-size:11px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__step.is-pending{opacity:.74}
.ob-root .ob-repobrowser__step.is-done{border-color:color-mix(in srgb,var(--ob-mint) 24%,var(--ob-border));background:color-mix(in srgb,var(--ob-mint) 5%,transparent)}
.ob-root .ob-repobrowser__step.is-done .ob-repobrowser__stepmarker{color:var(--ob-mint);border-color:color-mix(in srgb,var(--ob-mint) 36%,transparent);background:var(--ob-mint-soft)}
.ob-root .ob-repobrowser__step.is-done .ob-repobrowser__stepcopy strong{color:var(--ob-ink)}
.ob-root .ob-repobrowser__step.is-active{border-color:color-mix(in srgb,var(--ob-cyan) 46%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--ob-cyan) 10%,var(--ob-panel-2)),color-mix(in srgb,var(--ob-mint) 6%,var(--ob-panel-2)));box-shadow:0 10px 24px -20px color-mix(in srgb,var(--ob-cyan) 70%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__step.is-active .ob-repobrowser__stepmarker{color:#04231d;border-color:transparent;background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff)}
.ob-root .ob-repobrowser__step.is-active .ob-repobrowser__stepcopy strong{color:var(--ob-ink)}
.ob-root .ob-repobrowser__step.is-failed{border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);background:color-mix(in srgb,var(--ob-rose) 7%,var(--ob-panel-2))}
.ob-root .ob-repobrowser__step.is-failed .ob-repobrowser__stepmarker{color:var(--ob-rose);border-color:color-mix(in srgb,var(--ob-rose) 38%,transparent);background:var(--ob-rose-soft)}
.ob-root .ob-repobrowser__step.is-failed .ob-repobrowser__stepcopy strong{color:var(--ob-ink)}
.ob-root .ob-repobrowser__step.is-skipped{opacity:.58;border-style:dashed}
.ob-root .ob-repobrowser__inlinewarn,.ob-root .ob-repobrowser__inlineerror{display:flex;align-items:flex-start;flex-wrap:wrap;gap:7px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ob-amber) 32%,transparent);background:var(--ob-amber-soft);font-size:11.5px;line-height:1.6;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__inlinewarn>svg,.ob-root .ob-repobrowser__inlineerror>svg{flex:none;margin-top:2px}
.ob-root .ob-repobrowser__inlinewarn>svg{color:var(--ob-amber)}
.ob-root .ob-repobrowser__inlinewarn>span,.ob-root .ob-repobrowser__inlineerror>span{flex:1 1 160px;min-width:0}
.ob-root .ob-repobrowser__inlineerror{border-color:color-mix(in srgb,var(--ob-rose) 36%,transparent);background:var(--ob-rose-soft)}
.ob-root .ob-repobrowser__inlineerror>svg{color:var(--ob-rose)}
.ob-root .ob-repobrowser__textbtn{flex:none;padding:0 2px;border:0;background:transparent;color:var(--ob-rose);font:650 11.5px/1.6 var(--ob-font);text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
.ob-root .ob-repobrowser__textbtn:hover{color:color-mix(in srgb,var(--ob-rose) 80%,var(--ob-ink))}
.ob-root .ob-repobrowser__jobfoot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px 12px;padding-top:10px;margin-top:1px;border-top:1px dashed var(--ob-border)}
.ob-root .ob-repobrowser__jobnote{display:inline-flex;align-items:flex-start;gap:5px;flex:1 1 220px;min-width:0;font-size:11px;line-height:1.62;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__jobnote>svg{flex:none;margin-top:1px;color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__cancel{flex:none;height:34px;padding:0 12px;border-radius:10px;border-color:color-mix(in srgb,var(--ob-rose) 38%,var(--ob-border-2));background:color-mix(in srgb,var(--ob-rose) 8%,var(--ob-panel-2));color:var(--ob-rose);font-weight:650;font-size:11px}
.ob-root .ob-repobrowser__cancel:hover:not(:disabled){border-color:color-mix(in srgb,var(--ob-rose) 58%,transparent);background:color-mix(in srgb,var(--ob-rose) 15%,var(--ob-panel-2));color:var(--ob-rose)}
.ob-root .ob-repobrowser__cancel:disabled{opacity:.6}

/* completed / cancelled */
.ob-root .ob-repobrowser__success,.ob-root .ob-repobrowser__cancelled{position:relative;display:flex;flex-direction:column;gap:13px;flex:none;min-width:0;padding:18px 17px 16px;border-radius:18px;border:1px solid var(--ob-border-2);overflow:hidden;outline:none;background:var(--ob-panel-2);box-shadow:var(--ob-card-shadow),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__success{border-color:color-mix(in srgb,var(--ob-mint) 36%,var(--ob-border-2));background:radial-gradient(420px 220px at 100% 0%,color-mix(in srgb,var(--ob-cyan) 10%,transparent),transparent 70%),linear-gradient(155deg,color-mix(in srgb,var(--ob-mint) 12%,var(--ob-panel-2)),var(--ob-panel-2) 58%,color-mix(in srgb,var(--ob-cyan) 6%,var(--ob-panel-2)))}
.ob-root .ob-repobrowser__cancelled{border-color:var(--ob-border-2);background:linear-gradient(155deg,color-mix(in srgb,var(--ob-panel-3) 40%,var(--ob-panel-2)),var(--ob-panel-2) 60%)}
.ob-root .ob-repobrowser__successhead{display:flex;align-items:flex-start;gap:11px;min-width:0}
.ob-root .ob-repobrowser__successglyph{display:inline-grid;place-items:center;width:46px;height:46px;flex:none;border-radius:14px;color:#04231d;background:linear-gradient(140deg,#a7f7c8,#6ff2d2 52%,#55d9ff);box-shadow:0 14px 28px -14px rgba(86,225,205,.72),inset 0 1px 0 rgba(255,255,255,.5)}
.ob-root .ob-repobrowser__cancelglyph{display:inline-grid;place-items:center;width:42px;height:42px;flex:none;border-radius:13px;color:var(--ob-ink-2);border:1px solid var(--ob-border-2);background:color-mix(in srgb,var(--ob-panel-3) 70%,transparent)}
.ob-root .ob-repobrowser__successcopy{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
.ob-root .ob-repobrowser__successcopy h4{margin:0;font-size:17px;font-weight:740;letter-spacing:-.02em;line-height:1.4;color:var(--ob-ink);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__successcopy p{margin:0;font-size:12px;line-height:1.7;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__cancelled .ob-repobrowser__reasons li{border-color:var(--ob-border);background:color-mix(in srgb,var(--ob-panel-2) 55%,transparent);color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__cancelled .ob-repobrowser__reasons li>svg{color:var(--ob-ink-3)}

/* consent before a Subagent run */
.ob-root .ob-repobrowser__ask{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;overscroll-behavior:contain;background:radial-gradient(760px 480px at 82% 4%,color-mix(in srgb,var(--ob-cyan) 11%,transparent),transparent 70%),rgba(3,8,15,.74);backdrop-filter:blur(7px) saturate(.92);-webkit-backdrop-filter:blur(7px) saturate(.92);animation:ob-fade .18s ease both}
.ob-root .ob-repobrowser__askdialog{position:relative;z-index:1;display:flex;flex-direction:column;width:min(640px,100%);max-height:100%;min-height:0;overflow:hidden;padding:22px 24px 20px;border-radius:24px;border:1px solid color-mix(in srgb,var(--ob-mint) 30%,var(--ob-border-2));background:radial-gradient(540px 280px at 94% 0%,color-mix(in srgb,var(--ob-mint) 10%,transparent),transparent 72%),linear-gradient(158deg,color-mix(in srgb,var(--ob-mint) 7%,var(--ob-panel-solid)),var(--ob-panel-solid) 56%,color-mix(in srgb,var(--ob-cyan) 5%,var(--ob-panel-solid)));color:var(--ob-ink);box-shadow:0 40px 96px -28px rgba(0,0,0,.84),0 0 0 1px rgba(0,0,0,.14),inset 0 1px 0 var(--ob-sheen);animation:ob-pop .28s cubic-bezier(.2,.8,.2,1) both}
.ob-root .ob-repobrowser__askdialog:focus{outline:none}
.ob-root .ob-repobrowser__askscroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:2px}
.ob-root .ob-repobrowser__askdialog .ob-amodal__head{margin-bottom:10px;gap:11px}
.ob-root .ob-repobrowser__askdialog .ob-amodal__title h3{font-size:18px;margin-top:4px;overflow-wrap:anywhere}
.ob-root .ob-repobrowser__askglyph{background:linear-gradient(140deg,color-mix(in srgb,var(--ob-mint) 24%,var(--ob-panel-solid)),color-mix(in srgb,var(--ob-cyan) 16%,var(--ob-panel-solid)));border-color:color-mix(in srgb,var(--ob-mint) 42%,transparent);color:var(--ob-mint);box-shadow:0 12px 26px -16px color-mix(in srgb,var(--ob-mint) 72%,transparent),inset 0 1px 0 var(--ob-sheen)}
.ob-root .ob-repobrowser__askdialog .ob-repobrowser__kicker{margin-bottom:1px}
.ob-root .ob-repobrowser__askclose{width:32px;height:32px;flex:none;margin-left:auto}
.ob-root .ob-repobrowser__askdialog .ob-amodal__desc{margin-bottom:13px;font-size:13.5px;line-height:1.7}
.ob-root .ob-repobrowser__askfacts{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:12px}
.ob-root .ob-repobrowser__askfacts>div{padding:8px 11px}
.ob-root .ob-repobrowser__askfacts .is-wide{grid-column:1/-1}
.ob-root .ob-repobrowser__askbranch{display:inline-block;padding:2px 6px;border-radius:5px;background:color-mix(in srgb,var(--ob-panel-3) 80%,transparent);font:500 11px/1.55 var(--ob-mono);color:var(--ob-ink-2);overflow-wrap:anywhere;word-break:break-word}
.ob-root .ob-repobrowser__askpromo{display:flex;align-items:flex-start;gap:8px;margin-bottom:10px;padding:8px 11px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-violet) 30%,var(--ob-border));background:var(--ob-violet-soft);font-size:12px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__askpromo>svg{flex:none;margin-top:2px;color:var(--ob-violet)}
.ob-root .ob-repobrowser__askpromo>span{flex:1;min-width:0}
.ob-root .ob-repobrowser__askbounds{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.ob-root .ob-repobrowser__askbounds li{display:flex;align-items:flex-start;gap:10px;padding:9px 11px;border-radius:11px;border:1px solid var(--ob-border);background:color-mix(in srgb,var(--ob-panel-solid) 42%,transparent)}
.ob-root .ob-repobrowser__asknum{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;margin-top:1px;border-radius:50%;border:1px solid color-mix(in srgb,var(--ob-mint) 36%,transparent);background:var(--ob-mint-soft);color:var(--ob-mint);font:700 11px/1 var(--ob-mono)}
.ob-root .ob-repobrowser__asknum.is-quiet{border-color:var(--ob-border);background:color-mix(in srgb,var(--ob-panel-3) 55%,transparent);color:var(--ob-ink-3)}
.ob-root .ob-repobrowser__askbounds li>div{flex:1;min-width:0}
.ob-root .ob-repobrowser__askbounds strong{display:block;margin-bottom:1px;font-size:13px;font-weight:660;line-height:1.55;color:var(--ob-ink)}
.ob-root .ob-repobrowser__askbounds p{margin:0;font-size:12px;line-height:1.68;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__askwarn{display:flex;align-items:flex-start;gap:8px;margin-top:10px;padding:8px 11px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ob-amber) 32%,var(--ob-border));background:var(--ob-amber-soft);font-size:12px;line-height:1.65;color:var(--ob-ink-2);overflow-wrap:anywhere}
.ob-root .ob-repobrowser__askwarn>svg{flex:none;margin-top:2px;color:var(--ob-amber)}
.ob-root .ob-repobrowser__askwarn>span{flex:1;min-width:0}
.ob-root .ob-repobrowser__askactions{flex:none;margin-top:13px;padding-top:13px;border-top:1px dashed var(--ob-border);gap:8px}
.ob-root .ob-repobrowser__askhint{flex:1 1 180px;min-width:0;font-size:11.5px;line-height:1.6;color:var(--ob-ink-2)}
.ob-root .ob-repobrowser__askactions .ob-btn{height:38px;min-height:38px;padding:0 14px;border-radius:11px;font-size:12px;font-weight:650;gap:6px}
.ob-root .ob-repobrowser__askactions .ob-btn--mint{min-width:136px;justify-content:center}

/* responsive: stacked panes, then full-bleed sheet */
@container ob (max-width:860px){
  .ob-root .ob-repobrowser{padding:12px;align-items:center}
  .ob-root .ob-repobrowser__dialog{width:100%;height:100%;border-radius:20px}
  .ob-root .ob-repobrowser__body{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(140px,36%) minmax(0,1fr)}
  .ob-root .ob-repobrowser__listpane{border-right:0;border-bottom:1px solid var(--ob-border)}
  .ob-root .ob-repobrowser__head{gap:11px;padding:15px 16px 13px}
  .ob-root .ob-repobrowser__glyph{width:38px;height:38px;border-radius:12px}
  .ob-root .ob-repobrowser__heading h3{font-size:18px}
  .ob-root .ob-repobrowser__heading p{font-size:11.5px;line-height:1.6}
  .ob-root .ob-repobrowser__searchrow{padding:10px 12px 7px}
  .ob-root .ob-repobrowser__summary{padding:0 12px 8px}
  .ob-root .ob-repobrowser__list{padding:0 8px 8px}
  .ob-root .ob-repobrowser__liststate{padding:2px 10px 10px}
  .ob-root .ob-repobrowser__skeletons{padding:2px 10px 8px}
  .ob-root .ob-repobrowser__detail{padding:13px 16px 18px;gap:12px}
  .ob-root .ob-repobrowser__placeholder{justify-content:flex-start;padding:14px 8px 10px;gap:5px}
  .ob-root .ob-repobrowser__placeholderglyph{width:44px;height:44px;border-radius:14px;margin-bottom:2px}
  .ob-root .ob-repobrowser__placeholder>strong{font-size:12.5px}
  .ob-root .ob-repobrowser__legend{margin-top:8px;padding:9px 11px;gap:6px}
  .ob-root .ob-repobrowser__loading{justify-content:flex-start;padding:16px 12px}
  .ob-root .ob-repobrowser__loadingspin{width:42px;height:42px;border-radius:13px;margin-bottom:3px}
  .ob-root .ob-repobrowser__skeletonlines{display:none}
}
@container ob (max-width:560px){
  .ob-root .ob-repobrowser{padding:0;align-items:stretch}
  .ob-root .ob-repobrowser__dialog{width:100%;height:100%;border-radius:0;border-left:0;border-right:0;border-top:0;border-bottom:0}
  .ob-root .ob-repobrowser__head{padding:12px 12px 10px;gap:9px}
  .ob-root .ob-repobrowser__glyph{width:34px;height:34px;border-radius:10px}
  .ob-root .ob-repobrowser__heading h3{font-size:16px;margin-top:3px}
  .ob-root .ob-repobrowser__heading p{font-size:11.5px;line-height:1.55}
  .ob-root .ob-repobrowser__iconbtn{width:32px;height:32px}
  .ob-root .ob-repobrowser__body{grid-template-rows:minmax(128px,34%) minmax(0,1fr)}
  .ob-root .ob-repobrowser__detail{padding:12px 12px 16px;gap:11px}
  .ob-root .ob-repobrowser__result,.ob-root .ob-repobrowser__job,.ob-root .ob-repobrowser__failure,.ob-root .ob-repobrowser__success,.ob-root .ob-repobrowser__cancelled{padding:13px 12px 12px;border-radius:14px}
  .ob-root .ob-repobrowser__resulthead h4{font-size:16px}
  .ob-root .ob-repobrowser__failurecopy h4{font-size:14.5px}
  .ob-root .ob-repobrowser__failure.is-invalid .ob-repobrowser__failurecopy h4{font-size:17.5px}
  .ob-root .ob-repobrowser__failureglyph{width:36px;height:36px;border-radius:11px}
  .ob-root .ob-repobrowser__failure.is-invalid .ob-repobrowser__failureglyph{width:40px;height:40px;border-radius:12px}
  .ob-root .ob-repobrowser__repohead{gap:9px;padding-bottom:11px}
  .ob-root .ob-repobrowser__repoicon{width:34px;height:34px;border-radius:10px}
  .ob-root .ob-repobrowser__repotitlerow h4{font-size:14px}
  .ob-root .ob-repobrowser__facts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ob-root .ob-repobrowser__actions{gap:6px}
  .ob-root .ob-repobrowser__actions .ob-btn{flex:1 1 140px;justify-content:center}
  .ob-root .ob-repobrowser__failureactions{width:100%;margin-left:0;justify-content:flex-end}
  .ob-root .ob-repobrowser__failurefoot{gap:8px}
  .ob-root .ob-repobrowser__jobfoot{gap:8px}
  .ob-root .ob-repobrowser__cancel{width:100%;justify-content:center;height:36px}
  .ob-root .ob-repobrowser__ghlink{margin-left:0}
  .ob-root .ob-repobrowser__ask{padding:12px;align-items:flex-end}
  .ob-root .ob-repobrowser__askdialog{width:100%;max-height:calc(100dvh - 24px);padding:16px 15px 14px;border-radius:18px}
  .ob-root .ob-repobrowser__askdialog .ob-amodal__head{gap:9px}
  .ob-root .ob-repobrowser__askdialog .ob-amodal__title h3{font-size:17px}
  .ob-root .ob-repobrowser__askglyph{width:36px;height:36px;border-radius:11px}
  .ob-root .ob-repobrowser__askfacts{grid-template-columns:1fr}
  .ob-root .ob-repobrowser__askfacts .is-wide{grid-column:auto}
  .ob-root .ob-repobrowser__askbounds li{gap:8px;padding:8px 9px}
  .ob-root .ob-repobrowser__askactions{gap:7px}
  .ob-root .ob-repobrowser__askhint{flex-basis:100%}
  .ob-root .ob-repobrowser__askactions .ob-btn{flex:1 1 140px;justify-content:center;height:42px}
}
@media (max-height:640px){
  .ob-root .ob-repobrowser__head{padding-top:13px;padding-bottom:11px}
  .ob-root .ob-repobrowser__heading p{display:none}
  .ob-root .ob-repobrowser__heading h3{margin-top:3px}
}
@media (prefers-reduced-motion: reduce){
  .ob-root .ob-repobrowser__dialog{animation:none}
  .ob-root .ob-repobrowser__jobbar span{animation:none;width:100%;opacity:.55}
  .ob-root .ob-repobrowser__skeletonlabel::before{animation:none}
  .ob-root .ob-repobrowser .ob-spin{animation:none}
  .ob-root .ob-repobrowser__item,.ob-root .ob-repobrowser__iconbtn{transition:none}
  .ob-root .ob-repobrowser__ask,.ob-root .ob-repobrowser__askdialog{animation:none}
}
`;
