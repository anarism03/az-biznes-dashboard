import plants from "../data/power.json";
import { projectX, projectY } from "./geo";

export type Plant = (typeof plants)[number];
export const fuelNames: Record<string, string> = {
  gas: "Təbii qaz",
  hydro: "Su",
  solar: "Günəş",
  wind: "Külək",
  other: "Digər",
};
export const fuels = Object.keys(fuelNames).filter((type) =>
  plants.some((p) => p.type === type),
);
export const capacity = (rows: Plant[]) =>
  rows.reduce((sum, p) => sum + Math.round(p.mw * 1000), 0) / 1000;

// Separate nearby dots in screen space, keeping their geographic anchors for
// leader lines. A multi-site plant has two dots but only one capacity record.
export function markers(rows: Plant[], s: number) {
  const pins = rows.flatMap((plant) =>
    [plant, ...(plant.secondSite ? [plant.secondSite] : [])].map((site, i) => {
      const x = projectX(site.lon) / s,
        y = projectY(site.lat) / s;
      return {
        plant,
        key: plant.id + i,
        x,
        y,
        cx: x,
        cy: y,
        r: 5 + Math.sqrt(plant.mw) * 0.21,
      };
    }),
  );
  for (let k = 0; k < 24; k++) {
    let moved = false;
    for (let i = 0; i < pins.length; i++)
      for (let j = 0; j < i; j++) {
        const a = pins[i],
          b = pins[j];
        const dx = a.cx - b.cx,
          dy = a.cy - b.cy,
          d = Math.hypot(dx, dy);
        const shift = (a.r + b.r + 4 - d) / 2;
        if (shift < 0.01) continue;
        const sx = d ? (shift * dx) / d : shift,
          sy = d ? (shift * dy) / d : 0;
        a.cx += sx;
        b.cx -= sx;
        a.cy += sy;
        b.cy -= sy;
        moved = true;
      }
    if (!moved) break;
  }
  return pins;
}
