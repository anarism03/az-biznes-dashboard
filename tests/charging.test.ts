import { describe, it, expect } from "vitest";
import stations from "../src/data/charging.json";
import borders from "../src/data/border.json";
import map from "../src/data/map.json";
import { makeBorder } from "../src/map/street/border";
import { projectX, projectY } from "../src/map/geo";
import { groupStations, matches, operational } from "../src/map/charging";
const filter = { q: "", region: "", network: "", kw: 0, plug: "", status: 50 };
describe("EV charging", () => {
  it("validates the published AZ records and coordinate projection", () => {
    const border = makeBorder(borders);
    expect(stations.length).toBeGreaterThan(250);
    expect(new Set(stations.map((s) => s.id)).size).toBe(stations.length);
    for (const i of stations) {
      expect(border.contains(projectX(i.lon), projectY(i.lat)), i.name).toBe(
        true,
      );
      expect(map.regions.some((r) => r.name === i.region)).toBe(true);
      expect(i.name.trim()).toBeTruthy();
      expect(i.id).toBeGreaterThan(0);
      expect(i.points).toBeGreaterThan(0);
      expect(i.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect([50, 100, 150]).toContain(i.status);
      expect(i.plugs.length).toBeGreaterThan(0);
      for (const c of i.plugs)
        if (c.kw !== null) expect(c.kw).toBeGreaterThan(0);
      if (i.source) expect(new URL(i.source).protocol).toBe("https:");
    }
  });
  it("only counts power on the selected connector", () => {
    const site = stations.find((i) => i.id === 470900)!;
    expect(matches(site, { ...filter, plug: "GB/T DC", kw: 200 })).toBe(false);
    expect(matches(site, { ...filter, plug: "CCS2", kw: 200 })).toBe(true);
  });
  it("finds the operator-confirmed site and excludes planned and inactive stations by default", () => {
    expect(stations.filter((i) => matches(i, filter))).toEqual(operational);
    expect(
      stations.find((i) => matches(i, { ...filter, q: "charge.az XANKENDI" })),
    ).toMatchObject({
      id: 474535,
      plugs: [{ type: "GB/T AC", kw: 7 }],
      region: "Xankəndi",
      source: "https://charge.az/stations/xankendi",
    });
  });
  it("groups the complete national view without losing or duplicating stations", () => {
    const groups = groupStations(
      operational,
      { x: -10, y: -2, w: 442, h: 357 },
      1,
    );
    expect(groups.length).toBeLessThan(operational.length);
    expect(groups.flatMap((g) => g.items).sort((a, b) => a - b)).toEqual(
      operational.map((_, i) => i),
    );
  });
});
