import * as THREE from "three";

const twiceArea = (ring: number[]) => {
  let sum = 0;
  for (let i = 0, n = ring.length; i < n; i += 2) {
    const j = (i + 2) % n;
    sum += ring[i] * ring[j + 1] - ring[j] * ring[i + 1];
  }
  return sum;
};
const turned = (ring: number[], positive: boolean) => {
  if (twiceArea(ring) > 0 === positive) return ring;
  const out: number[] = [];
  for (let i = ring.length - 2; i >= 0; i -= 2) out.push(ring[i], ring[i + 1]);
  return out;
};
const pairs = (ring: number[]) => {
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < ring.length; i += 2) out.push(new THREE.Vector2(ring[i], ring[i + 1]));
  return out;
};

export class PrismBuilder {
  positions: number[] = [];
  normals: number[] = [];
  colors: number[] = [];
  index: number[] = [];

  private corner(x: number, y: number, z: number, nx: number, ny: number, nz: number, color: THREE.Color) {
    this.positions.push(x, y, z);
    this.normals.push(nx, ny, nz);
    this.colors.push(color.r, color.g, color.b);
    return this.positions.length / 3 - 1;
  }

  top(outer: number[], holes: number[][], y: number, color: THREE.Color) {
    const start = this.positions.length / 3;
    const flat = [outer, ...holes].flat();
    const faces = THREE.ShapeUtils.triangulateShape(pairs(outer), holes.map(pairs));
    for (let i = 0; i < flat.length; i += 2) this.corner(flat[i], y, flat[i + 1], 0, 1, 0, color);
    for (const [a, b, c] of faces) {
      const cross =
        (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) - (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]);
      if (cross > 0) this.index.push(start + a, start + c, start + b);
      else this.index.push(start + a, start + b, start + c);
    }
  }

  walls(ring: number[], solid: boolean, low: number, high: number, color: THREE.Color) {
    const points = turned(ring, solid);
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length,
        [ax, az, bx, bz] = [points[i], points[i + 1], points[j], points[j + 1]],
        length = Math.hypot(bx - ax, bz - az);
      if (!length) continue;
      const nx = (bz - az) / length,
        nz = (ax - bx) / length;
      const a0 = this.corner(ax, low, az, nx, 0, nz, color),
        b0 = this.corner(bx, low, bz, nx, 0, nz, color),
        a1 = this.corner(ax, high, az, nx, 0, nz, color),
        b1 = this.corner(bx, high, bz, nx, 0, nz, color);
      this.index.push(a0, a1, b0, b0, a1, b1);
    }
  }

  add(outer: number[], holes: number[][], low: number, high: number, color: THREE.Color, side = color) {
    this.top(outer, holes, high, color);
    this.walls(outer, true, low, high, side);
    for (const hole of holes) this.walls(hole, false, low, high, side);
  }

  geometry() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.index);
    return geometry;
  }
}
