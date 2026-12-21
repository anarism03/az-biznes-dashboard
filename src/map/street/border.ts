type Polygon = number[][];

export type Border = { path: string; contains: (x: number, y: number) => boolean };

const crosses = (ring: number[], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const ax = ring[i],
      ay = ring[i + 1],
      bx = ring[j],
      by = ring[j + 1];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};

const ringPath = (ring: number[]) => {
  let d = "";
  for (let i = 0; i < ring.length; i += 2) d += (i ? "L" : "M") + ring[i] + " " + ring[i + 1];
  return d + "Z";
};

export function makeBorder(polygons: Polygon[]): Border {
  return {
    path: polygons.map((rings) => rings.map(ringPath).join("")).join(""),
    contains: (x, y) => polygons.some(([outer, ...holes]) => crosses(outer, x, y) && !holes.some((hole) => crosses(hole, x, y))),
  };
}

let border: Promise<Border> | undefined;
export const loadBorder = () => (border ??= import("../../data/border.json").then((file) => makeBorder(file.default)));
