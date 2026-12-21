import { VectorTile, type VectorTileFeature } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";
import type { Tile } from "../geo";
import type { Border } from "./border";
import { poiLayer } from "./objects";
import { EXTENT, SHAPES, type Shape, type StreetTile } from "./tile";

type Props = VectorTileFeature["properties"];
type Pixel = { x: number; y: number };

const PLACE_RANK: Record<string, number> = { city: 0, town: 1, suburb: 2, village: 3, quarter: 4, neighbourhood: 4 };

const roadShape = (kind: string): Shape | undefined => {
  if (kind === "motorway" || kind === "trunk") return "motorway";
  if (kind === "primary") return "primary";
  if (kind === "secondary" || kind === "tertiary") return "secondary";
  if (kind === "minor" || kind === "service") return "minor";
  if (kind === "rail") return "rail";
  if (kind === "path") return "path";
};

const linePath = (lines: Pixel[][], closed: boolean) =>
  lines.map((line) => "M" + line.map((p) => p.x + " " + p.y).join("L") + (closed ? "Z" : "")).join("");

const nameOf = (props: Props, lang: string) => String(props["name:" + lang] ?? props.name ?? "");

function longestSegment(line: Pixel[]) {
  let length = 0,
    a = line[0],
    b = line[0];
  for (let i = 1; i < line.length; i++) {
    const next = Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
    if (next > length) {
      length = next;
      a = line[i - 1];
      b = line[i];
    }
  }
  let angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  return { length, angle, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function decodeTile(tile: Tile, bytes: ArrayBuffer, border: Border, lang: string): StreetTile {
  const { layers } = new VectorTile(new PbfReader(new Uint8Array(bytes)));
  const parts: Partial<Record<Shape, string[]>> = {};
  const out: StreetTile = { ...tile, shapes: {}, places: [], waters: [], streets: [], objects: [] };
  const each = (name: string, visit: (props: Props, feature: VectorTileFeature) => void) => {
    const layer = layers[name];
    for (let i = 0; layer && i < layer.length; i++) {
      const feature = layer.feature(i);
      visit(feature.properties, feature);
    }
  };
  const draw = (shape: Shape, feature: VectorTileFeature) =>
    (parts[shape] ??= []).push(linePath(feature.loadGeometry(), feature.type === 3));
  const at = (p: Pixel) => {
    const x = tile.x + (p.x / EXTENT) * tile.w,
      y = tile.y + (p.y / EXTENT) * tile.h;
    const own = p.x >= 0 && p.y >= 0 && p.x < EXTENT && p.y < EXTENT;
    return own && border.contains(x, y) ? { x, y } : null;
  };

  each("water", (_, f) => draw("water", f));
  each("park", (_, f) => f.type === 3 && draw("park", f));
  each("landcover", (p, f) => (p.class === "grass" || p.class === "wood") && draw("park", f));
  each("building", (_, f) => draw("building", f));
  each("boundary", (p, f) => {
    const level = Number(p.admin_level);
    if (level > 4 && level < 7 && !p.maritime) draw("admin", f);
  });
  each("transportation", (p, f) => {
    const shape = f.type === 2 && roadShape(String(p.class));
    if (shape) draw(shape, f);
  });
  each("place", (p, f) => {
    const rank = PLACE_RANK[String(p.class)];
    const text = nameOf(p, lang);
    const spot = rank !== undefined && text && at(f.loadGeometry()[0][0]);
    if (spot) out.places.push({ text, rank, ...spot });
  });
  each("water_name", (p, f) => {
    const text = nameOf(p, lang);
    const spot = f.type === 1 && text && at(f.loadGeometry()[0][0]);
    if (spot) out.waters.push({ text, ...spot });
  });
  each("transportation_name", (p, f) => {
    const text = nameOf(p, lang);
    if (!text || f.type !== 2) return;
    for (const line of f.loadGeometry()) {
      const { length, angle, ...middle } = longestSegment(line);
      const spot = at(middle);
      if (spot) out.streets.push({ text, angle, length: (length / EXTENT) * tile.w, ...spot });
    }
  });
  each("poi", (p, f) => {
    const layer = poiLayer(String(p.class), String(p.subclass));
    const text = nameOf(p, lang);
    const spot = layer && text && at(f.loadGeometry()[0][0]);
    if (spot) out.objects.push({ text, layer, rank: Number(p.rank) || 99, ...spot });
  });
  for (const shape of SHAPES) if (parts[shape]) out.shapes[shape] = parts[shape].join("");
  return out;
}
