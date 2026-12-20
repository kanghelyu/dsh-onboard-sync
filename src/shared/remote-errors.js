// Draft revision conflicts cross the DSH RPC boundary as an explicit
// `RemoteError` code (DSH's documented merge-extensible failure vocabulary).
// `RemoteError` survives the gateway unchanged; plain Errors collapse to
// `gateway/internal` and lose their code. The client maps the wire code back to
// its local `draft-conflict` code so the UI can offer "load latest" instead of a
// generic failure toast.
export const DRAFT_CONFLICT_REMOTE_CODE = "onsync/draft-conflict";
export const DRAFT_CONFLICT_CODE = "draft-conflict";
export const DRAFT_CONFLICT_FALLBACK_MESSAGE = "这篇草稿已在另一个窗口被更新，请载入最新版本后再继续。";

/** Translate a wire error code into the code used by the client's error UI. */
export function clientErrorCodeFor(remoteCode) {
  return remoteCode === DRAFT_CONFLICT_REMOTE_CODE ? DRAFT_CONFLICT_CODE : remoteCode;
}
