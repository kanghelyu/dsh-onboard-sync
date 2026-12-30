// Shared fill geometry for our custom range sliders.
//
// A native range input moves its thumb by itself, but the painted track fill is
// CSS. Every slider must derive both from the same displayed value: the thumb's
// percentage is `(value - min) / (max - min)`. Keeping the rule here avoids the
// stale fallback fills that appeared when one view forgot to pass `--fill`.

export function rangeFillPercent(value, min, max) {
  const lo = Number(min);
  const hi = Number(max);
  const current = Number(value);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || !Number.isFinite(current) || hi <= lo) return 0;
  return Math.max(0, Math.min(1, (current - lo) / (hi - lo))) * 100;
}

export function rangeFillStyle(value, min, max) {
  const percent = Number(rangeFillPercent(value, min, max).toFixed(3));
  return { "--fill": `${percent}%` };
}
