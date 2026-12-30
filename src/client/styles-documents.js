// Use the workspace palette and measure the actual card, not the window.
export const documents = String.raw`
.ob-root .ob-syncbar__repo{max-width:100%;flex-wrap:wrap;overflow-wrap:anywhere}
.ob-root .ob-docs{gap:14px;overflow-wrap:anywhere}
.ob-root .ob-docs .ob-pagehead{margin-bottom:0}
.ob-root .ob-docs__summary,.ob-root .ob-docs__source,.ob-root .ob-docs__add,.ob-root .ob-docs__empty{container:documents / inline-size;min-width:0;padding:16px 18px;overflow-wrap:anywhere}
.ob-root .ob-docs__summary{border-radius:16px;padding:11px 16px}
.ob-root .ob-docs__row,.ob-root .ob-docs__line,.ob-root .ob-docs__actions,.ob-root .ob-docs__meta,.ob-root .ob-docs__notice,.ob-root .ob-docs__filter{
  display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;
}
.ob-root .ob-docs__row{justify-content:space-between;gap:10px 16px}
.ob-root .ob-docs__row .ob-card__title{display:flex;align-items:center;gap:7px}
.ob-root .ob-docs__row .ob-card__title .ob-icon{color:var(--ob-mint)}
.ob-root .ob-docs__row .ob-linkbtn{margin:0;min-height:30px;color:var(--ob-mint);font-size:12px}
.ob-root .ob-docs__summary ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:9px 18px;margin-top:6px}
.ob-root .ob-docs__summary li{min-width:0;padding-top:9px;border-top:1px solid var(--ob-border)}
.ob-root .ob-docs__info{min-width:0;flex:1 1 240px}
.ob-root .ob-docs__line{gap:5px 9px}
.ob-root .ob-docs__line strong{font-size:14px;line-height:1.4;min-width:0}
.ob-root .ob-docs__summary strong{font-size:12.5px}
.ob-root .ob-docs__meta{margin-top:4px;font-size:11.5px;color:var(--ob-ink-2);gap:4px 10px;font-variant-numeric:tabular-nums}
.ob-root .ob-docs__meta bdi{font-family:var(--ob-mono);min-width:0}
.ob-root .ob-docs__meta code{padding:1px 5px;border-radius:6px;background:var(--ob-panel-2);border:1px solid var(--ob-border);font-size:11px}
.ob-root .ob-docs__note{margin-top:6px;color:var(--ob-ink-2);font-size:12px;line-height:1.65}
.ob-root .ob-docs__empty .ob-docs__note{max-width:78ch}
.ob-root .ob-docs__notice{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--ob-amber-soft);color:var(--ob-amber);font-size:12px}
.ob-root .ob-docs__notice[role="alert"]{background:var(--ob-rose-soft);color:var(--ob-rose)}
.ob-root .ob-docs__notice span{flex:1 1 220px}
.ob-root .ob-docs__add form{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:12px;align-items:end;margin-top:14px}
.ob-root .ob-docs__add label{display:grid;gap:5px;min-width:0;font-size:12px;font-weight:650}
.ob-root .ob-docs input{min-width:0;width:100%;height:36px;padding:6px 10px;border-radius:10px;border:1px solid var(--ob-border-2);background:var(--ob-input);color:var(--ob-ink);font:12px/1.5 var(--ob-mono)}
.ob-root .ob-docs input::placeholder{color:var(--ob-ink-3)}
.ob-root .ob-docs input:disabled{opacity:.7}
.ob-root .ob-docs .ob-btn--primary{color:var(--ob-on-mint);background:var(--ob-mint);box-shadow:none}
.ob-root .ob-docs .ob-btn--primary:hover:not(:disabled){background:var(--ob-mint-2)}
.ob-root .ob-docs .ob-btn--danger{color:var(--ob-rose)}
.ob-root .ob-docs__progress{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12px;color:var(--ob-ink-2)}
.ob-root .ob-docs__progress progress{min-width:0;height:6px;flex:1;accent-color:var(--ob-mint)}
.ob-root .ob-docs__browser{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:16px;border-top:1px solid var(--ob-border);margin-top:14px;padding-top:14px}
.ob-root .ob-docs__filter{font-size:11px;color:var(--ob-ink-2);font-variant-numeric:tabular-nums}
.ob-root .ob-docs__filter input{flex:1 1 120px}
.ob-root .ob-docs__files{display:grid;gap:3px;overflow:auto;max-height:min(52vh,540px);padding:4px;margin-top:6px}
.ob-root .ob-docs__files button{display:flex;align-items:center;gap:8px;text-align:left;width:100%;min-height:36px;padding:8px;border:1px solid transparent;background:transparent;border-radius:9px;font:12px/1.55 var(--ob-mono);color:var(--ob-ink-2)}
.ob-root .ob-docs__files bdi{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
.ob-root .ob-docs__files small{margin-left:auto;flex:none;font-size:10.5px;color:var(--ob-ink-3)}
.ob-root .ob-docs__files button:hover{background:var(--ob-hover);color:var(--ob-ink)}
.ob-root .ob-docs__files button[aria-current]{background:var(--ob-mint-soft);color:var(--ob-mint);border-color:var(--ob-border-2)}
.ob-root .ob-docs__reader,.ob-root .ob-docs__placeholder{min-width:0;padding:12px 14px;border-radius:12px;border:1px solid var(--ob-border);background:var(--ob-input)}
.ob-root .ob-docs__placeholder{display:grid;place-items:center;min-height:120px;text-align:center;color:var(--ob-ink-2);font-size:12px}
.ob-root .ob-docs__reader h3{min-width:0;flex:1;font:600 12.5px/1.55 var(--ob-mono);white-space:pre-wrap}
.ob-root .ob-docs__reader pre{margin:8px 0 0;padding:10px 6px 6px 0;border-top:1px solid var(--ob-border);overflow:auto;max-height:min(55vh,680px);white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext;tab-size:4;font:13px/1.75 var(--ob-mono);color:var(--ob-ink);user-select:text}
@container documents (max-width:680px){
  .ob-root .ob-docs__browser{grid-template-columns:minmax(0,1fr)}
  .ob-root .ob-docs__files{max-height:min(30vh,240px)}
  .ob-root .ob-docs__placeholder{min-height:0}
  .ob-root .ob-docs__source .ob-btn{min-height:38px;font-size:12px}
}
@container documents (max-width:490px){
  .ob-root .ob-docs__add form{grid-template-columns:minmax(0,1fr)}
  .ob-root .ob-docs input,.ob-root .ob-docs__add button{height:40px}
  .ob-root .ob-docs__actions{gap:6px}
  .ob-root .ob-docs__reader{padding:9px}
  .ob-root .ob-docs__files button{min-height:42px}
}
`;
