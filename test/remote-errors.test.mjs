import test from "node:test";
import assert from "node:assert/strict";
import {
  DRAFT_CONFLICT_CODE,
  DRAFT_CONFLICT_FALLBACK_MESSAGE,
  DRAFT_CONFLICT_REMOTE_CODE,
  clientErrorCodeFor
} from "../src/shared/remote-errors.js";

test("draft conflicts use a namespaced RemoteError code on the wire", () => {
  assert.equal(DRAFT_CONFLICT_REMOTE_CODE, "onsync/draft-conflict");
  assert.equal(DRAFT_CONFLICT_CODE, "draft-conflict");
  assert.notEqual(DRAFT_CONFLICT_REMOTE_CODE, DRAFT_CONFLICT_CODE);
  assert.ok(DRAFT_CONFLICT_FALLBACK_MESSAGE.includes("另一个窗口"));
});

test("client maps the wire conflict code to the local UI code", () => {
  assert.equal(clientErrorCodeFor(DRAFT_CONFLICT_REMOTE_CODE), "draft-conflict");
  assert.equal(clientErrorCodeFor("gateway/internal"), "gateway/internal");
  assert.equal(clientErrorCodeFor("gateway/bad-request"), "gateway/bad-request");
  assert.equal(clientErrorCodeFor(undefined), undefined);
});

test("ordinary errors never collapse into a draft conflict", () => {
  for (const code of ["gateway/internal", "gateway/cancelled", "gateway/bad-request", "onsync/other", ""]) {
    assert.notEqual(clientErrorCodeFor(code), "draft-conflict");
  }
});
