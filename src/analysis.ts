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
        Number.isFinite(x.values[t]) &&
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

export type XY = { x: number; y: number };
/** Least squares with intercept. Calculate predictions around the mean to avoid cancellation. */
export function regression(rows: XY[]) {
  const n = rows.length;
  if (n < 3 || rows.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y)))
    return null;
  const mx = rows.reduce((v, p) => v + p.x, 0) / n;
  const my = rows.reduce((v, p) => v + p.y, 0) / n;
  const xx = rows.reduce((v, p) => v + (p.x - mx) ** 2, 0);
  if (!xx) return null;
  const slope = rows.reduce((v, p) => v + (p.x - mx) * (p.y - my), 0) / xx;
  const predict = (x: number) => my + slope * (x - mx);
  const residual = rows.reduce((v, p) => v + (p.y - predict(p.x)) ** 2, 0);
  const error = Math.sqrt(residual / (n - 2));
  const r = pearson(rows);
  return {
    n,
    slope,
    intercept: predict(0),
    r2: r === null ? null : r * r,
    predict,
    se: (x: number) => error * Math.sqrt(1 + 1 / n + (x - mx) ** 2 / xx),
  };
}

// Two-sided 95% Student quantiles, 3–30 residual degrees of freedom.
// Use the conservative 30 df value for longer series.
const t95 = [
  3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16,
  2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064,
  2.06, 2.056, 2.052, 2.048, 2.045, 2.042,
];

export function projection(rows: XY[], horizon: number) {
  const model = regression(rows);
  if (!model || rows.length < 5 || horizon < 1) return [];
  const last = Math.max(...rows.map((p) => p.x));
  return Array.from({ length: horizon }, (_, i) => {
    const year = last + i + 1,
      value = model.predict(year);
    const width = t95[Math.min(model.n - 5, t95.length - 1)] * model.se(year);
    return { year, value, low: value - width, high: value + width };
  });
}

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  return (s[Math.floor(s.length / 2)] + s[Math.floor((s.length - 1) / 2)]) / 2;
}

/** Flag unusual one-year differences. Never treat a gap as a single year. */
export function outliers(rows: XY[]) {
  const diffs = rows.flatMap((p, i) =>
    i && p.x === rows[i - 1].x + 1
      ? [{ year: p.x, delta: p.y - rows[i - 1].y }]
      : [],
  );
  if (diffs.length < 5) return null;
  const center = median(diffs.map((p) => p.delta));
  const mad = median(diffs.map((p) => Math.abs(p.delta - center)));
  if (!mad) return null;
  return diffs.filter(
    (p) => Math.abs((0.67449 * (p.delta - center)) / mad) > 3.5,
  );
}

/** Deterministic farthest-first seeds followed by Lloyd iterations on z-scores. */
export function clusterProfiles(rows: number[][], k: number) {
  if (!rows.length || k < 1 || k > rows.length) return [];
  const mean = (points: number[][]) =>
    points[0].map(
      (_, j) => points.reduce((v, p) => v + p[j], 0) / points.length,
    );
  const m = mean(rows);
  const sd = mean(rows.map((p) => p.map((v, j) => (v - m[j]) ** 2))).map(
    (v) => Math.sqrt(v) || 1,
  );
  const z = rows.map((p) => p.map((v, j) => (v - m[j]) / sd[j]));
  const dist = (a: number[], b: number[]) =>
    a.reduce((v, x, i) => v + (x - b[i]) ** 2, 0);
  let centers = [z[0]];
  while (centers.length < k) {
    const d = z.map((row) => Math.min(...centers.map((c) => dist(row, c))));
    if (Math.max(...d) === 0) break;
    centers.push(z[d.indexOf(Math.max(...d))]);
  }
  let ids: number[] = [];
  for (let step = 0; step < 100; step++) {
    const next = z.map((p) => {
      const ds = centers.map((c) => dist(c, p));
      return ds.indexOf(Math.min(...ds));
    });
    if (next.every((v, i) => v === ids[i])) break;
    ids = next;
    centers = centers.map((c, i) => {
      const group = z.filter((_, j) => ids[j] === i);
      return group.length ? mean(group) : c;
    });
  }
  return ids;
}
