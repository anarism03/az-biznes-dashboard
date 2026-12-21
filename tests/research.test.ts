import { describe, it, expect } from "vitest";
import {
  projection,
  regression,
  clusterProfiles,
  outliers,
} from "../src/analysis";
import { decimal } from "../src/shared/decimal";
import { annuity, inflate } from "../src/pages/Tools";
import { artIndex } from "../src/app/TopicArt";
import { metrics } from "../src/model";

describe("financial input", () => {
  it("keeps locale separators distinct", () => {
    expect(decimal("10,000.50", "en")).toBe(10000.5);
    expect(decimal("10 000,50", "az")).toBe(10000.5);
    expect(decimal("10\u00a0000,50", "ru")).toBe(10000.5);
    expect(decimal("0", "az")).toBe(0);
    for (const v of [
      "",
      "   ",
      "1e3",
      "12,34.5",
      "1 2",
      "0x10",
      "Infinity",
      "--3",
    ])
      expect(decimal(v, "en")).toBeNaN();
  });
  it("does not turn missing rates or fractional months into loans", () => {
    expect(annuity(10000, decimal(""), 36)).toBeNull();
    expect(annuity(10000, 18, 0.6)).toBeNull();
    expect(annuity(10000, 18, 36)?.payment).toBeCloseTo(361.52, 2);
    expect(inflate({}, NaN, 2025, 2025)).toBeNull();
    expect(annuity(100, Infinity, 3)).toBeNull();
  });
});

describe("research methods", () => {
  const rows = [1, 2, 3, 4, 5].map((x) => ({ x, y: 2 * x + 1 }));
  it("fits the known relationship and predicts future years only", () => {
    expect(regression(rows)).toMatchObject({ slope: 2, intercept: 1, r2: 1 });
    expect(projection(rows, 1)).toEqual([
      { year: 6, value: 13, low: 13, high: 13 },
    ]);
    expect(projection(rows.slice(1), 2)).toEqual([]);
    expect(regression(rows.map((p) => ({ ...p, x: 1 })))).toBeNull();
  });
  it("uses a prediction interval including residual variance", () => {
    const f = projection(
      [1, 2, 3, 4, 6].map((y, x) => ({ x, y })),
      2,
    );
    expect(f[0].value).toBeCloseTo(6.8);
    expect(f[0].high - f[0].value).toBeCloseTo(
      3.182 * Math.sqrt((0.4 / 3) * 2.1),
    );
    expect(f[1].high - f[1].low).toBeGreaterThan(f[0].high - f[0].low);
  });
  it("flags spikes, ignores gaps, and handles constant changes", () => {
    expect(outliers(rows)).toBeNull();
    const series = [0, 1, 3, 4, 7, 9, 130].map((y, x) => ({ x, y }));
    expect(outliers(series)).toEqual([{ year: 6, delta: 121 }]);
    series[6].x = 8;
    expect(outliers(series)).toEqual([]);
  });
  it("separates distinct groups reproducibly and treats constant inputs safely", () => {
    expect(
      clusterProfiles(
        [
          [0, 3],
          [1, 3],
          [99, 3],
          [100, 3],
        ],
        2,
      ),
    ).toEqual([0, 0, 1, 1]);
    expect(clusterProfiles([[2], [2]], 3)).toEqual([]);
    expect(clusterProfiles([[2], [2]], 2)).toEqual([0, 0]);
  });
  it("uses all nine generated sector illustrations", () => {
    expect(
      new Set(metrics.map((m) => artIndex(m.group)).filter((i) => i >= 0)).size,
    ).toBe(9);
  });
});
