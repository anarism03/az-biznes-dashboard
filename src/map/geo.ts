import type { Box } from "../shared/useMapCamera";

export const projectX = (lon: number) => (lon - 44.7) * 72;
export const projectY = (lat: number) => (42 - lat) * 94;

export type Cluster = { x: number; y: number; items: number[]; x0: number; y0: number; x1: number; y1: number };

export function cluster(points: { x: number; y: number }[], view: Box, cell: number): Cluster[] {
  const cells = new Map<string, Cluster>();
  const mx = view.w * 0.05,
    my = view.h * 0.05;
  points.forEach((p, i) => {
    if (p.x < view.x - mx || p.x > view.x + view.w + mx || p.y < view.y - my || p.y > view.y + view.h + my) return;
    const key = Math.floor(p.x / cell) + ":" + Math.floor(p.y / cell);
    const c = cells.get(key);
    if (!c) cells.set(key, { x: p.x, y: p.y, items: [i], x0: p.x, y0: p.y, x1: p.x, y1: p.y });
    else {
      const n = c.items.push(i);
      c.x += (p.x - c.x) / n;
      c.y += (p.y - c.y) / n;
      c.x0 = Math.min(c.x0, p.x);
      c.y0 = Math.min(c.y0, p.y);
      c.x1 = Math.max(c.x1, p.x);
      c.y1 = Math.max(c.y1, p.y);
    }
  });
  return [...cells.values()];
}

const nice = (v: number) => {
  if (v <= 0) return 0;
  const p = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.ceil(v / p) * p;
};

export function breaks(values: number[], steps = 5): number[] {
  const sorted = values.filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  if (!sorted.length) return [1, 2, 3, 4, 5];
  const out: number[] = [];
  for (let i = 1; i <= steps; i++) {
    const q = sorted[Math.min(sorted.length - 1, Math.floor((sorted.length * i) / (steps + 1)))];
    const prev = out[out.length - 1] ?? 0;
    const step = nice(q) > prev ? nice(q) : nice(prev * 1.2 || 1);
    out.push(step);
  }
  return out;
}

export function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r,
    dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export type Tile = { key: string; href: string; x: number; y: number; w: number; h: number };

const TILE_MIN = 9;
const TILE_MAX = 19;
const tileX = (lon: number, z: number) => ((lon + 180) / 360) * 2 ** z;
const tileY = (lat: number, z: number) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** z;
const tileLat = (y: number, z: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI;

export function tileLevel(pixelsPerUnit: number) {
  const z = Math.round(Math.log2((360 * 72 * pixelsPerUnit) / 256));
  return Math.min(TILE_MAX, Math.max(TILE_MIN, z));
}

export function tilesIn(view: Box, z: number): Tile[] {
  const x0 = Math.floor(tileX(view.x / 72 + 44.7, z)),
    x1 = Math.floor(tileX((view.x + view.w) / 72 + 44.7, z)),
    y0 = Math.floor(tileY(42 - view.y / 94, z)),
    y1 = Math.floor(tileY(42 - (view.y + view.h) / 94, z));
  const out: Tile[] = [];
  for (let ty = y0; ty <= y1; ty++) {
    const top = projectY(tileLat(ty, z)),
      bottom = projectY(tileLat(ty + 1, z));
    for (let tx = x0; tx <= x1; tx++) {
      const key = z + "/" + tx + "/" + ty;
      out.push({
        key,
        href: "https://tile.openstreetmap.org/" + key + ".png",
        x: projectX((tx / 2 ** z) * 360 - 180),
        y: top,
        w: (360 / 2 ** z) * 72,
        h: bottom - top,
      });
    }
  }
  return out;
}
