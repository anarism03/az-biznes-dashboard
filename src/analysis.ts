import type { Metric } from "./model";

export function paired(
  x: Metric,
  y: Metric,
  start: number,
  end: number,
  changes = false,
) {
  return Object.keys(x.values)
    .map(Number)
    .filter(
      (t) =>
        t >= start &&
        t <= end &&
        Number.isFinite(y.values[t]) &&
        (!changes ||
          (t > start &&
            Number.isFinite(x.values[t - 1]) &&
            Number.isFinite(y.values[t - 1]))),
    )
    .map((year) => ({
      year,
      x: x.values[year] - (changes ? x.values[year - 1] : 0),
      y: y.values[year] - (changes ? y.values[year - 1] : 0),
    }));
}
export function pearson(pairs: { x: number; y: number }[]) {
  if (pairs.length < 3) return null;
  const n = pairs.length;
  const mx = pairs.reduce((s, p) => s + p.x, 0) / n,
    my = pairs.reduce((s, p) => s + p.y, 0) / n;
  let xx = 0,
    yy = 0,
    xy = 0;
  for (const { x, y } of pairs) {
    xx += (x - mx) ** 2;
    yy += (y - my) ** 2;
    xy += (x - mx) * (y - my);
  }
  if (xx === 0 || yy === 0) return null;
  return Math.min(1, Math.max(-1, xy / Math.sqrt(xx * yy)));
}
export function growth(a: number, b: number, years: number) {
  return a > 0 && b > 0 && years > 0
    ? 100 * ((b / a) ** (1 / years) - 1)
    : null;
}
