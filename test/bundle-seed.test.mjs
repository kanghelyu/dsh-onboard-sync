import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OnboardStore } from "../lib/index.js";

test("bundled host loads the committed seed snapshot next to the package", async () => {
  const root = await mkdtemp(join(tmpdir(), "onboard-bundle-seed-"));
  try {
    const store = new OnboardStore(root);
    const seed = await store.loadSeed({ owner: "kanghelyu", repo: "onboard-sync-standards", ref: "main" });
    assert.ok(seed, "bundled host must find its seed snapshot");
    assert.equal(seed.seed, true);
    assert.equal(seed.standards.length, 11);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
