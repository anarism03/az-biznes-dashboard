import { describe, expect, it } from "vitest";
import { amount, diff, fmt, metrics, type Metric } from "../src/model";
import { growth, paired, pearson } from "../src/analysis";
import { annuity, inflate } from "../src/pages/Tools";
import { currency } from "../src/currency";

const metric = (unit: string, values: Record<number, number>): Metric => ({
  code: "t", name: "t", group: "t", unit, values, updated: "2026-01-01",
});

describe("formatting", () => {
  it("uses spaces for thousands and a comma for decimals", () => {
    expect(fmt(10262351)).toBe("10 262 351");
    expect(fmt(5.456)).toBe("5,46");
    expect(amount(75.94e9, "$")).toBe("75,94 mlrd $");
  });
});

describe("diff", () => {
  it("reports percentage points for % units", () => {
    expect(diff(metric("%", { 2024: 5.65, 2025: 5.46 }), 2025, 2024)).toBe("-0,19 bənd");
  });
  it("reports relative change otherwise and refuses bad bases", () => {
    expect(diff(metric("nəfər", { 2024: 100, 2025: 110 }), 2025, 2024)).toBe("+10%");
    expect(diff(metric("nəfər", { 2024: 0, 2025: 110 }), 2025, 2024)).toBe("—");
    expect(diff(metric("nəfər", { 2025: 110 }), 2025, 2024)).toBe("—");
  });
  it("gives no percentage when the value crosses zero", () => {
    expect(diff(metric("$", { 2020: 507, 2021: -1708 }), 2021, 2020)).toBe("—");
    expect(diff(metric("$", { 2021: -1708, 2022: -4474 }), 2022, 2021)).toBe("—");
    expect(diff(metric("%", { 2020: 1, 2021: -4 }), 2021, 2020)).toBe("-5 bənd");
  });
});

describe("analysis", () => {
  it("computes correlation and growth", () => {
    expect(pearson([{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }])).toBe(1);
    expect(pearson([{ x: 1, y: 2 }, { x: 2, y: 4 }])).toBeNull();
    expect(growth(100, 121, 2)).toBeCloseTo(10);
    const a = metric("x", { 2020: 1, 2021: 2, 2022: 4 }),
      b = metric("x", { 2020: 3, 2022: 5 });
    expect(paired(a, b, 2020, 2022).map((p) => p.year)).toEqual([2020, 2022]);
  });
});

describe("calculators", () => {
  it("compounds annual inflation and refuses gaps", () => {
    const cpi = { 2021: 10, 2022: 10 };
    expect(inflate(cpi, 100, 2020, 2022)).toBeCloseTo(121);
    expect(inflate(cpi, 121, 2022, 2020)).toBeCloseTo(100);
    expect(inflate(cpi, 100, 2019, 2022)).toBeNull(); // needs the 2020 rate
    expect(inflate({ 2022: 10 }, 100, 2020, 2022)).toBeNull();
  });
  it("matches the standard annuity formula", () => {
    const r = annuity(10000, 12, 12)!;
    expect(r.payment).toBeCloseTo(888.49, 2);
    expect(annuity(1200, 0, 12)!.payment).toBe(100);
    expect(annuity(-1, 10, 12)).toBeNull();
  });
});

describe("data", () => {
  it("has unique codes and finite values", () => {
    expect(new Set(metrics.map((m) => m.code)).size).toBe(metrics.length);
    for (const m of metrics)
      for (const v of Object.values(m.values)) expect(Number.isFinite(v)).toBe(true);
  });
  it("names currencies in Azerbaijani", () => {
    expect(currency("GEL").label).toContain("Gürcüstan");
  });
});
