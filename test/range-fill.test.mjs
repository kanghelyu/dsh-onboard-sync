import test from "node:test";
import assert from "node:assert/strict";
import { rangeFillPercent, rangeFillStyle } from "../src/client/range-fill.js";

test("rangeFillPercent maps the thumb travel linearly onto 0–100%", () => {
  assert.equal(rangeFillPercent(0, 0, 100), 0);
  assert.equal(rangeFillPercent(50, 0, 100), 50);
  assert.equal(rangeFillPercent(100, 0, 100), 100);
  assert.ok(Math.abs(rangeFillPercent(725, 100, 1600) - 41.6666666667) < 1e-9);
});

test("rangeFillPercent respects a non-zero minimum and clamps out-of-range values", () => {
  assert.equal(rangeFillPercent(10, 15, 3600), 0);
  assert.equal(rangeFillPercent(5000, 15, 3600), 100);
  assert.ok(Math.abs(rangeFillPercent(3020, 15, 3600) - 83.8214783821) < 1e-9);
  assert.equal(rangeFillPercent(1807.5, 15, 3600), 50);
});

test("rangeFillPercent returns a safe 0 for invalid or empty ranges", () => {
  assert.equal(rangeFillPercent(50, 100, 100), 0);
  assert.equal(rangeFillPercent(50, 100, 0), 0);
  assert.equal(rangeFillPercent("not-a-number", 0, 100), 0);
  assert.equal(rangeFillPercent(20, Number.NaN, 100), 0);
});

test("rangeFillStyle exposes a stable --fill percentage for the custom track", () => {
  assert.deepEqual(rangeFillStyle(3020, 15, 3600), { "--fill": "83.821%" });
  assert.deepEqual(rangeFillStyle(1600, 160, 8000), { "--fill": "18.367%" });
  assert.deepEqual(rangeFillStyle(15, 15, 3600), { "--fill": "0%" });
  assert.deepEqual(rangeFillStyle(3600, 15, 3600), { "--fill": "100%" });
});
