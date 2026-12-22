export type Ring = [number, number][];

export const ringsOf = (path: string): Ring[] =>
  path
    .split("M")
    .map((part) => (part.match(/-?[\d.]+,-?[\d.]+/g) ?? []).map((p) => p.split(",").map(Number) as [number, number]))
    .filter((ring) => ring.length > 2);

export const signed = (ring: Ring) =>
  ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + x * ny - nx * y;
  }, 0) / 2;

export function middle(paths: string[]): [number, number] {
  const ring = paths.flatMap(ringsOf).sort((a, b) => Math.abs(signed(b)) - Math.abs(signed(a)))[0];
  if (!ring) return [0, 0];
  let x = 0,
    y = 0;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length],
      cross = ax * by - bx * ay;
    x += (ax + bx) * cross;
    y += (ay + by) * cross;
  });
  const six = signed(ring) * 6;
  return [x / six, y / six];
}
