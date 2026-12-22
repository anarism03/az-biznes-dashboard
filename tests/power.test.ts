import { describe, it, expect } from "vitest";
import plants from "../src/data/power.json";
import border from "../src/data/border.json";
import { makeBorder } from "../src/map/street/border";
import { projectX, projectY } from "../src/map/geo";
import { capacity, fuelNames, markers } from "../src/map/power";
import en from "../src/i18n/data.en.json";
import ru from "../src/i18n/data.ru.json";

describe("installed capacity layer", () => {
  const country = makeBorder(border);
  it("has unique and sourced records with every location in Azerbaijan", () => {
    expect(new Set(plants.map((p) => p.id)).size).toBe(plants.length);
    expect(plants.length).toBeGreaterThan(14);
    for (const p of plants) {
      expect(p.name && p.district).toBeTruthy();
      expect(p.mw).toBeGreaterThan(0);
      expect(
        Number.isInteger(p.year) &&
          p.year >= 1900 &&
          p.year <= Number(p.sourceDate.slice(0, 4)),
      ).toBe(true);
      expect(["Rəsmi", "Media"]).toContain(p.sourceType);
      expect(["gas", "hydro", "solar", "wind", "other"]).toContain(p.type);
      for (const dict of [en, ru]) expect(fuelNames[p.type] in dict).toBe(true);
      for (const url of [p.source, p.yearSource])
        expect(new URL(url).protocol).toBe("https:");
      for (const site of [p, ...(p.secondSite ? [p.secondSite] : [])]) {
        expect(new URL(site.locationSource).protocol).toBe("https:");
        expect(
          country.contains(projectX(site.lon), projectY(site.lat)),
          p.name,
        ).toBe(true);
      }
    }
  });
  it("counts the two wind sites once and keeps reassigned thermal units separate", () => {
    expect(capacity(plants.filter((p) => p.type === "wind"))).toBe(290);
    expect(
      capacity(
        plants.filter((p) => p.district === "Mingəçevir" && p.type === "gas"),
      ),
    ).toBe(3680);
    expect(capacity(plants)).toBe(8567.559);
    expect(plants.map((p) => p.mw)).toEqual(
      plants.map((p) => p.mw).sort((a, b) => b - a),
    );
  });
  it("separates overlapping pins while retaining anchors and screen radii", () => {
    const base = markers(plants, 1);
    for (const s of [1, 0.2, 0.01]) {
      const pins = markers(plants, s);
      expect(pins.length).toBe(plants.length + 1);
      pins.forEach((a, i) => {
        expect(a.x * s).toBeCloseTo(base[i].x);
        expect(a.y * s).toBeCloseTo(base[i].y);
        expect(a.r).toBe(base[i].r);
        for (const b of pins.slice(i + 1))
          expect(Math.hypot(a.cx - b.cx, a.cy - b.cy)).toBeGreaterThan(
            a.r + b.r,
          );
      });
    }
  });
});
