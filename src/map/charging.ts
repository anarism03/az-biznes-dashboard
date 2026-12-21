import stations from "../data/charging.json";
import { cluster, projectX, projectY } from "./geo";
import type { Box } from "../shared/useMapCamera";

export type Station = (typeof stations)[number];
export const operational = stations.filter((i) => i.status === 50);
export const networks = [
  ...new Set(stations.map((i) => i.network).filter(Boolean)),
].sort();
export const plugs = [
  ...new Set(
    stations.flatMap((i) => i.plugs.map((p) => p.type)).filter(Boolean),
  ),
].sort();
export const regions = [...new Set(stations.map((i) => i.region))].sort(
  (a, b) => a.localeCompare(b, "az"),
);
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ə/g, "e")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
export const maxPower = (i: Station, plug = "") =>
  Math.max(
    0,
    ...i.plugs.filter((c) => !plug || c.type === plug).map((c) => c.kw || 0),
  );

export function matches(
  i: Station,
  f: {
    q: string;
    region: string;
    network: string;
    plug: string;
    kw: number;
    status: number;
  },
) {
  return (
    (!f.status || f.status === i.status) &&
    (!f.region || f.region === i.region) &&
    (!f.network || f.network === i.network) &&
    i.plugs.some(
      (c) => (!f.plug || f.plug === c.type) && (c.kw ?? 0) >= f.kw,
    ) &&
    norm(f.q)
      .trim()
      .split(/\s+/)
      .every((w) =>
        norm([i.name, i.network, i.region, i.street].join(" ")).includes(w),
      )
  );
}

// Merge neighbours across grid boundaries so that pins remain independently tappable.
export function groupStations(list: Station[], view: Box, s: number) {
  const groups = cluster(
    list.map((i) => ({ x: projectX(i.lon), y: projectY(i.lat) })),
    view,
    32 * s,
  );
  for (let a = 0; a < groups.length; a++) {
    const g = groups[a];
    for (let b = a + 1; b < groups.length; b++) {
      const h = groups[b];
      if (Math.hypot(g.x - h.x, g.y - h.y) > 30 * s) continue;
      const ratio = h.items.length / (h.items.length + g.items.length);
      g.x += (h.x - g.x) * ratio;
      g.y += (h.y - g.y) * ratio;
      g.items.push(...h.items);
      g.x0 = Math.min(g.x0, h.x0);
      g.y0 = Math.min(g.y0, h.y0);
      g.x1 = Math.max(g.x1, h.x1);
      g.y1 = Math.max(g.y1, h.y1);
      groups.splice(b, 1);
      b--;
    }
  }
  return groups;
}
