import { describe, expect, it } from "vitest";
import * as THREE from "three";
import map from "../src/data/map.json";
import outline from "../src/data/border.json";
import { projectX, projectY } from "../src/map/geo";
import { makeBorder } from "../src/map/street/border";
import { localTo } from "../src/three/cityData";
import { dispose, look } from "../src/three/kit";
import { middle } from "../src/three/middle";
import { modelView } from "../src/three/models";
import { relief, type Ground, type ReliefData } from "../src/three/relief";
import { CITIES, levels, PIN, spiral } from "../src/three/support";

const models = ["towers", "maiden", "platform", "pump", "health", "school", "transport", "farm", "factory", "ship", "nature", "economy"];
const ground: Ground = { center: [205, 172], scale: 1, peak: 90, width: 440, height: 330, radius: 330 };

describe("3D heights", () => {
  it("keeps similar values proportional", () => {
    expect(levels([25, 50, 100])).toEqual({ root: false, of: [0.25, 0.5, 1] });
  });
  it("uses a square root when one value dominates and keeps gaps empty", () => {
    const { root, of } = levels([1, 1, 100, NaN]);
    expect(root).toBe(true);
    expect(of).toEqual([0.1, 0.1, 1, null]);
  });
  it("survives an empty map", () => expect(levels([0, 0]).of).toEqual([0, 0]));
});

describe("3D geography", () => {
  it("offers only cities inside Azerbaijan", () => {
    const border = makeBorder(outline);
    expect(CITIES.filter((c) => !border.contains(projectX(c.lon), projectY(c.lat)))).toEqual([]);
  });
  it("measures the city in metres", () => {
    const [x, z] = localTo({ lon: 49.8375, lat: 40.3655 }).toMeters(projectX(49.8375), projectY(40.3655 - 0.01));
    expect(x).toBeCloseTo(0, 3);
    expect(z).toBeCloseTo(1110.3, 0);
  });
  it("finds the middle of a square whatever its direction", () => {
    expect(middle(["M0,0 10,0 10,10 0,10Z"])).toEqual([5, 5]);
    expect(middle(["M0,0 0,10 10,10 10,0Z"])).toEqual([5, 5]);
  });
  it("spreads stacked shapes apart", () => {
    const spots = Array.from({ length: 25 }, (_, i) => spiral(i, 4.6));
    const gaps = spots.flatMap((a, i) => spots.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])));
    expect(Math.min(...gaps)).toBeGreaterThan(4);
  });
});

describe("3D scenes", () => {
  it("raises regions to their level and reports what was clicked", () => {
    const zones = map.regions.map((r, i) => ({ name: r.name, paths: [r.path], level: i ? null : 1, color: "#155bd9", title: r.name, text: "1" }));
    const pin = { id: "7", x: 100, y: 100, color: "#ff0000", shape: "column" as const, size: 0.5, title: "Stansiya", text: "10 MW" };
    const data: ReliefData = { zones, selected: "", pins: [pin], names: 1 };
    const view = relief(ground, look(false), (c) => c, data);
    view.update(data);
    view.tick(1);
    const hits = view.hits();
    expect(hits).toHaveLength(map.regions.length + 1);
    expect(view.describe(hits[0]).id).toBe(PIN + "7");
    expect(view.describe(hits[1]).id).toBe(map.regions[0].name);
    expect(hits[0].scale.y).toBe(45);
    expect(hits[1].scale.y).toBe(90);
    expect(hits[2].scale.y).toBeLessThan(2);
    expect(view.labels().map((l) => l.text)).toEqual([map.regions[0].name]);
    dispose(view.scene);
  });
  it.each(models)("builds the %s model inside its stand", (name) => {
    const view = modelView([name], {}, look(true));
    view.tick(0.5);
    const box = new THREE.Box3().setFromObject(view.scene);
    expect(box.isEmpty()).toBe(false);
    expect(Math.max(box.max.x, -box.min.x)).toBeLessThan(32);
    expect(Object.values(box.max).every(Number.isFinite)).toBe(true);
  });
});
