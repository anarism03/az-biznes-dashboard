import { VectorTile, type VectorTileFeature } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";
import { getLang } from "../i18n";
import { projectX, projectY, tilesIn, type Tile } from "../map/geo";
import { loadBorder, type Border } from "../map/street/border";
import { fetchTileBytes } from "../map/street/source";
import { EXTENT } from "../map/street/tile";
import type { City } from "./support";

export const RADIUS = 1650;
const LEVEL = 14;
const LAT_M = 111030;

export type Building = { height: number; base: number; ring: number[] };
export type Road = { width: number; line: number[] };
export type Spot = { name: string; rank: number; x: number; z: number };
export type CityData = { buildings: Building[]; roads: Road[]; water: number[][]; parks: number[][]; spots: Spot[] };
export type Local = { toMeters: (x: number, y: number) => [number, number] };

const ROAD_WIDTH: Record<string, number> = { motorway: 8, trunk: 8, primary: 8, secondary: 5, tertiary: 5, minor: 2.6 };
const PLACE_RANK: Record<string, number> = { city: 0, town: 1, suburb: 2, village: 3, quarter: 4, neighbourhood: 5 };

export function localTo(city: Pick<City, "lon" | "lat">): Local {
  const cx = projectX(city.lon),
    cy = projectY(city.lat),
    kx = (LAT_M * Math.cos((city.lat * Math.PI) / 180)) / 72,
    ky = LAT_M / 94;
  return { toMeters: (x, y) => [(x - cx) * kx, (y - cy) * ky] };
}

const breathe = () => new Promise((resolve) => setTimeout(resolve));
type Pixel = { x: number; y: number };
const signed = (ring: Pixel[]) =>
  ring.reduce((sum, p, i) => {
    const next = ring[(i + 1) % ring.length];
    return sum + p.x * next.y - next.x * p.y;
  }, 0);
const average = (ring: Pixel[]) => ring.reduce((sum, p) => ({ x: sum.x + p.x / ring.length, y: sum.y + p.y / ring.length }), { x: 0, y: 0 });

export function decodeCity(tile: Tile, bytes: ArrayBuffer, border: Border, local: Local, out: CityData) {
  const { layers } = new VectorTile(new PbfReader(new Uint8Array(bytes)));
  const lang = getLang();
  const mapX = (x: number) => tile.x + (x / EXTENT) * tile.w,
    mapY = (y: number) => tile.y + (y / EXTENT) * tile.h;
  const flat = (ring: Pixel[]) => ring.flatMap((p) => local.toMeters(mapX(p.x), mapY(p.y)));
  const near = (points: number[]) => {
    for (let i = 0; i < points.length; i += 2) if (Math.hypot(points[i], points[i + 1]) < RADIUS) return true;
    return false;
  };
  const whole = [0, 0.5, 1].every((a) => [0, 0.5, 1].every((b) => border.contains(tile.x + tile.w * a, tile.y + tile.h * b)));
  const home = (p: Pixel) => whole || border.contains(mapX(p.x), mapY(p.y));
  const own = (p: Pixel) => p.x >= 0 && p.y >= 0 && p.x < EXTENT && p.y < EXTENT && home(p);
  const each = (name: string, visit: (feature: VectorTileFeature) => void) => {
    const layer = layers[name];
    for (let i = 0; layer && i < layer.length; i++) visit(layer.feature(i));
  };

  each("building", (f) => {
    if (f.properties.hide_3d) return;
    const height = Number(f.properties.render_height) || 5,
      base = Number(f.properties.render_min_height) || 0;
    for (const ring of f.loadGeometry()) {
      if (signed(ring) <= 0 || !own(average(ring))) continue;
      const points = flat(ring.slice(0, -1));
      if (points.length >= 6 && Math.hypot(points[0], points[1]) < RADIUS) out.buildings.push({ height, base, ring: points });
    }
  });
  each("transportation", (f) => {
    const width = ROAD_WIDTH[String(f.properties.class)];
    if (!width || f.type !== 2) return;
    for (const line of f.loadGeometry()) {
      const points = flat(line);
      if (near(points) && home(line[line.length >> 1])) out.roads.push({ width, line: points });
    }
  });
  each("water", (f) => f.type === 3 && f.loadGeometry().forEach((ring) => signed(ring) > 0 && out.water.push(flat(ring))));
  const green = (f: VectorTileFeature) =>
    f.type === 3 && f.loadGeometry().forEach((ring) => signed(ring) > 0 && home(average(ring)) && out.parks.push(flat(ring)));
  each("park", green);
  each("landcover", (f) => ["grass", "wood"].includes(String(f.properties.class)) && green(f));
  each("place", (f) => {
    const rank = PLACE_RANK[String(f.properties.class)];
    const name = String(f.properties["name:" + lang] ?? f.properties.name ?? "");
    const p = f.loadGeometry()[0][0];
    if (rank === undefined || !name || !own(p)) return;
    const [x, z] = local.toMeters(mapX(p.x), mapY(p.y));
    if (Math.hypot(x, z) < RADIUS) out.spots.push({ name, rank, x, z });
  });
}

export async function loadCity(city: Pick<City, "lon" | "lat">): Promise<CityData> {
  const local = localTo(city),
    x = projectX(city.lon),
    y = projectY(city.lat),
    [mx, my] = local.toMeters(x + 1, y + 1),
    rx = RADIUS / mx,
    ry = RADIUS / my;
  const border = await loadBorder();
  const tiles = tilesIn({ x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, LEVEL);
  const results = await Promise.allSettled(tiles.map(fetchTileBytes));
  if (results.every((r) => r.status === "rejected")) throw new Error("city tiles unavailable");
  const out: CityData = { buildings: [], roads: [], water: [], parks: [], spots: [] };
  for (const [i, r] of results.entries()) {
    if (r.status === "fulfilled") decodeCity(tiles[i], r.value, border, local, out);
    await breathe();
  }
  out.spots.sort((a, b) => a.rank - b.rank);
  return out;
}
