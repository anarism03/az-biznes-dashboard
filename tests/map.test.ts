import { describe, expect, it } from "vitest";
import { breaks, cluster, km, projectX, projectY, tileLevel, tilesIn } from "../src/map/geo";
import { GROUPS, LAYERS, isLayer } from "../src/map/layers";
import index from "../public/poi/index.json";

describe("map layers", () => {
  it("keeps the old ?l= ids", () => {
    for (const id of ["population", "resources", "cars", "passenger", "school", "charging_station", "hospital", "pharmacy", "university", "fuel", "bank", "post_office", "library", "theatre", "cinema", "police", "fire_station"])
      expect(isLayer(id)).toBe(true);
    expect(isLayer("power")).toBe(true);
    expect(isLayer("nope")).toBe(false);
  });
  it("has a file for every OSM layer and a group for every layer", () => {
    const files = LAYERS.filter((l) => l.file).map((l) => l.file).sort();
    expect(files).toEqual(Object.keys(index.layers).sort());
    expect(LAYERS.every((l) => GROUPS.some((g) => g.id === l.group))).toBe(true);
  });
});

describe("cluster", () => {
  const view = { x: 0, y: 0, w: 100, h: 80 };
  it("groups points in the same cell and drops points outside the view", () => {
    const groups = cluster([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 50, y: 50 }, { x: 500, y: 500 }], view, 10);
    expect(groups.map((g) => g.items)).toEqual([[0, 1], [2]]);
    expect(groups[0]).toMatchObject({ x: 1.5, y: 1.5, x0: 1, y0: 1, x1: 2, y1: 2 });
  });
});

describe("breaks", () => {
  it("returns increasing thresholds", () => {
    const b = breaks([1, 1, 1, 2, 3, 50, 400, 2000]);
    expect(b).toHaveLength(5);
    for (let i = 1; i < b.length; i++) expect(b[i]).toBeGreaterThan(b[i - 1]);
  });
  it("handles empty data", () => expect(breaks([])).toEqual([1, 2, 3, 4, 5]));
});

describe("km", () => {
  it("measures Baku to Ganja", () => {
    expect(km({ lat: 40.4093, lon: 49.8671 }, { lat: 40.6828, lon: 46.3606 })).toBeCloseTo(297, -1);
  });
  it("is zero for the same point", () => expect(km({ lat: 40, lon: 49 }, { lat: 40, lon: 49 })).toBe(0));
});

describe("rates", async () => {
  const { rates, national, people, PER } = await import("../src/map/ratio");
  const join = (n: string) => (["Şəki", "Yevlax", "Lənkəran"].includes(n) ? n + " rayonu" : n);
  it("joins cities with their district and divides by population", () => {
    const list = rates({ Şəki: 3, "Şəki rayonu": 7, Bakı: 10 }, join);
    const sheki = list.find((r) => r.unit === "Şəki rayonu")!;
    expect(sheki.zones.sort()).toEqual(["Şəki", "Şəki rayonu"]);
    expect(sheki.count).toBe(10);
    expect(sheki.rate).toBeCloseTo((10 * PER) / people("Şəki rayonu"));
    expect(list.find((r) => r.unit === "Xankəndi")!.small).toBe(true);
    expect(list.every((r) => r.people > 0)).toBe(true);
  });
  it("computes the national rate", () => {
    expect(national({ a: 1, b: 2 })).toBeCloseTo((3 * PER) / people("Azərbaycan"));
  });
});

describe("street tiles", () => {
  it("covers a place in central Baku with one correctly placed tile", () => {
    const x = projectX(49.8486),
      y = projectY(40.3799);
    const [tile, ...rest] = tilesIn({ x, y, w: 0, h: 0 }, 15);
    expect(rest).toEqual([]);
    expect(tile.key).toBe("15/20921/12360");
    expect(tile.x <= x && x <= tile.x + tile.w && tile.y <= y && y <= tile.y + tile.h).toBe(true);
  });
  it("keeps the tile level within what the server offers", () => {
    expect(tileLevel(0.1)).toBe(9);
    expect(tileLevel(1e6)).toBe(19);
  });
});
