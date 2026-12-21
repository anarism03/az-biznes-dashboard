import type { Box } from "../../shared/useMapCamera";
import type { StreetTile } from "./tile";

export type Label = {
  key: string;
  kind: "city" | "place" | "water" | "street" | "metro" | "object" | "point";
  text: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  angle: number;
  icon: boolean;
  layer?: string;
};
export type Spot = { x: number; y: number; text: string };
export type Obstacle = { x: number; y: number; r: number; text?: string };
type Input = {
  tiles: Pick<StreetTile, "places" | "waters" | "streets" | "objects">[];
  metro: Spot[];
  points: Obstacle[];
  view: Box;
  scale: number;
};

const EDGE = 4;
const MAX_TEXT = 26;
const METRO_SCALE = 30;
const METRO_NAME_SCALE = 65;
const VILLAGE_SCALE = 14;
const STREET_SCALE = 180;
const OBJECT_SCALE = 330;
const MAX_OBJECTS = 70;
const REPEAT = 260;
const CONTROLS = { w: 56, h: 154 };
const CREDIT = { w: 186, h: 20 };

const shorten = (text: string) => (text.length > MAX_TEXT ? text.slice(0, MAX_TEXT - 1).trimEnd() + "…" : text);

export function placeLabels({ tiles, metro, points, view, scale }: Input): Label[] {
  const width = view.w * scale,
    height = view.h * scale;
  const taken: number[][] = [
    [width - CONTROLS.w, height - CONTROLS.h, width, height],
    [0, height - CREDIT.h, CREDIT.w, height],
  ];
  const out: Label[] = [];
  const claim = (x: number, y: number, w: number, h: number) => {
    const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if (box[0] < EDGE || box[1] < EDGE || box[2] > width - EDGE || box[3] > height - EDGE) return false;
    if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return false;
    taken.push(box);
    return true;
  };
  const screen = (p: { x: number; y: number }) => [(p.x - view.x) * scale, (p.y - view.y) * scale];
  const add = (kind: Label["kind"], p: Spot, extra: Partial<Label> = {}) =>
    out.push({ key: kind + p.text + p.x.toFixed(4) + p.y.toFixed(4), kind, text: p.text, x: p.x, y: p.y, angle: 0, icon: false, ...extra, dx: extra.dx ?? 0, dy: extra.dy ?? 0 });
  const beside = (p: Spot, size: number, gap: number) => {
    const [x, y] = screen(p);
    const w = p.text.length * size * 0.6 + 4;
    return [
      [0, gap],
      [0, -gap],
      [w / 2 + gap - 4, 0],
      [-w / 2 - gap + 4, 0],
    ].find(([dx, dy]) => claim(x + dx, y + dy, w, size + 3));
  };

  for (const p of points) {
    const [x, y] = screen(p);
    taken.push([x - p.r, y - p.r, x + p.r, y + p.r]);
  }

  const stations: Spot[] = [];
  if (scale >= METRO_SCALE)
    for (const station of metro) {
      const [x, y] = screen(station);
      const crowded = stations.some((other) => {
        const [ox, oy] = screen(other);
        return Math.hypot(x - ox, y - oy) < 19;
      });
      if (crowded || x < 0 || y < 0 || x > width || y > height) continue;
      stations.push(station);
      taken.push([x - 9, y - 9, x + 9, y + 9]);
    }
  for (const station of stations) {
    const spot = scale >= METRO_NAME_SCALE ? beside(station, 11.5, 17) : undefined;
    add("metro", { ...station, text: spot ? station.text : "" }, { icon: true, dx: spot?.[0], dy: spot?.[1], key: "metro" + station.text });
  }

  const places = tiles.flatMap((t) => t.places).sort((a, b) => a.rank - b.rank);
  const named = new Set<string>();
  for (const p of places) {
    if (p.rank > 2 && scale < VILLAGE_SCALE) continue;
    if (scale >= OBJECT_SCALE && p.rank < 2) continue;
    const [x, y] = screen(p);
    const size = p.rank < 2 ? 15 : 11.5;
    if (named.has(p.text) || x < 0 || y < 0 || x > width || y > height) continue;
    const free = claim(x, y, p.text.length * size * 0.62, size + 6);
    const side = free ? [0, 0] : p.rank < 2 ? beside(p, size, 24) : undefined;
    if (!side && p.rank > 0) continue;
    named.add(p.text);
    add(p.rank < 2 ? "city" : "place", p, { dx: side?.[0], dy: side?.[1] });
  }
  for (const p of tiles.flatMap((t) => t.waters)) {
    const [x, y] = screen(p);
    if (named.has(p.text) || !claim(x, y, p.text.length * 7, 18)) continue;
    named.add(p.text);
    add("water", p);
  }

  if (scale >= STREET_SCALE) {
    const shown = new Map<string, number[][]>();
    for (const p of tiles.flatMap((t) => t.streets).sort((a, b) => b.length - a.length)) {
      const w = p.text.length * 6;
      if (p.length * scale < w * 0.85) continue;
      const [x, y] = screen(p);
      const same = shown.get(p.text) ?? [];
      if (same.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < REPEAT)) continue;
      const turn = (Math.abs(p.angle) * Math.PI) / 180;
      if (!claim(x, y, w * Math.cos(turn) + 12 * Math.sin(turn), w * Math.sin(turn) + 12 * Math.cos(turn))) continue;
      shown.set(p.text, [...same, [x, y]]);
      add("street", p, { angle: p.angle });
    }
  }

  if (scale >= OBJECT_SCALE) {
    for (const p of points) {
      if (!p.text) continue;
      const spot = { x: p.x, y: p.y, text: shorten(p.text) };
      const side = beside(spot, 10.5, p.r + 9);
      if (side) add("point", spot, { dx: side[0], dy: side[1] });
    }
    let count = 0;
    for (const p of tiles.flatMap((t) => t.objects).sort((a, b) => a.rank - b.rank)) {
      if (count >= MAX_OBJECTS) break;
      const [x, y] = screen(p);
      if (!claim(x, y, 21, 21)) continue;
      count++;
      const spot = { ...p, text: shorten(p.text) };
      const side = beside(spot, 10, 17);
      add("object", { ...spot, text: side ? spot.text : "" }, { icon: true, layer: p.layer, dx: side?.[0], dy: side?.[1], key: "object" + p.text + p.x + p.y });
    }
  }
  return out;
}
