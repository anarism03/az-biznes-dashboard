import { describe, expect, it } from "vitest";
import polygons from "../src/data/border.json";
import { projectX, projectY } from "../src/map/geo";
import { makeBorder } from "../src/map/street/border";
import { placeLabels } from "../src/map/street/labels";
import { poiLayer } from "../src/map/street/objects";

const empty = { places: [], waters: [], streets: [], objects: [] };
const view = { x: 0, y: 0, w: 1, h: 1 };

describe("country border", () => {
  const border = makeBorder(polygons);
  const inside = (lat: number, lon: number) => border.contains(projectX(lon), projectY(lat));
  it("keeps places in Azerbaijan, Naxçıvan included", () => {
    expect(inside(40.38, 49.85)).toBe(true);
    expect(inside(39.21, 45.41)).toBe(true);
    expect(inside(39.82, 46.75)).toBe(true);
    expect(inside(38.75, 48.85)).toBe(true);
  });
  it("leaves out the neighbours", () => {
    for (const [lat, lon] of [[38.25, 48.29], [41.72, 44.79], [42.06, 48.29], [40.18, 44.51]]) expect(inside(lat, lon)).toBe(false);
  });
});

describe("street labels", () => {
  it("names both of two close metro stations only when there is room", () => {
    const metro = [
      { text: "28 May", x: 0.5, y: 0.5 },
      { text: "Cəfər Cabbarlı", x: 0.505, y: 0.5 },
    ];
    const at = (scale: number) => placeLabels({ tiles: [empty], metro, points: [], view, scale }).filter((l) => l.kind === "metro");
    expect(at(1000).map((l) => l.text)).toEqual(["28 May"]);
    expect(at(6000).map((l) => l.text)).toEqual(["28 May", "Cəfər Cabbarlı"]);
  });
  it("does not put an object over a selected point", () => {
    const objects = [
      { text: "Bank", layer: "bank", rank: 1, x: 0.5, y: 0.5 },
      { text: "Kafe", layer: "cafe", rank: 2, x: 0.2, y: 0.2 },
    ];
    const labels = placeLabels({ tiles: [{ ...empty, objects }], metro: [], points: [{ x: 0.5, y: 0.5, r: 8 }], view, scale: 900 });
    expect(labels.map((l) => l.text)).toEqual(["Kafe"]);
  });
  it("shows nothing but places from afar", () => {
    const tile = {
      places: [{ text: "Şəki", rank: 1, x: 5, y: 5 }],
      waters: [],
      streets: [{ text: "Nizami küçəsi", angle: 0, length: 5, x: 3, y: 3 }],
      objects: [{ text: "Bank", layer: "bank", rank: 1, x: 7, y: 7 }],
    };
    const labels = placeLabels({ tiles: [tile], metro: [], points: [], view: { x: 0, y: 0, w: 40, h: 40 }, scale: 20 });
    expect(labels.map((l) => l.text)).toEqual(["Şəki"]);
  });
});

describe("object layers", () => {
  it("maps OSM classes to the project's own layers", () => {
    expect(poiLayer("cafe", "cafe")).toBe("cafe");
    expect(poiLayer("lodging", "hostel")).toBe("hotel");
    expect(poiLayer("railway", "station")).toBe("railway_station");
    expect(poiLayer("railway", "subway_entrance")).toBeUndefined();
    expect(poiLayer("office", "lawyer")).toBeUndefined();
  });
});
