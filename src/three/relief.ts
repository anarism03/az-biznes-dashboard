import * as THREE from "three";
import { middle, ringsOf, signed, type Ring } from "./middle";
import { disc, ease, paint, solid, world, type Hit, type Label, type Look, type View } from "./kit";
import { PinField, type PinSpot } from "./pins";
import { PrismBuilder } from "./prisms";
import type { Pin, PinShape, ReliefZone } from "./support";

export type Ground = { center: [number, number]; scale: number; peak: number; width: number; height: number; radius: number };
export type ReliefData = { zones: ReliefZone[]; selected: string; pins: Pin[]; names: number };

const FLAT = 1.4;
const GROW_SECONDS = 0.8;

const holds = (ring: Ring, [x, y]: [number, number]) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i],
      [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};

function partsOf(path: string) {
  const rings = ringsOf(path).sort((a, b) => Math.abs(signed(b)) - Math.abs(signed(a)));
  const parts: { outer: Ring; holes: Ring[] }[] = [];
  for (const ring of rings) {
    const host = parts.find((part) => holds(part.outer, ring[0]));
    if (host) host.holes.push(ring);
    else parts.push({ outer: ring, holes: [] });
  }
  return parts;
}

const pinShapes: Record<PinShape, () => THREE.BufferGeometry> = {
  column: () => new THREE.CylinderGeometry(1.7, 1.7, 1, 14).translate(0, 0.5, 0),
  gem: () => new THREE.OctahedronGeometry(2.4).translate(0, 2.6, 0),
  cube: () => new THREE.BoxGeometry(3, 3, 3).translate(0, 1.5, 0),
  ball: () => new THREE.SphereGeometry(1.9, 14, 10).translate(0, 1.9, 0),
  cone: () => new THREE.ConeGeometry(2.1, 4.2, 14).translate(0, 2.1, 0),
  barrel: () => new THREE.CylinderGeometry(1.6, 1.6, 3.6, 14).translate(0, 1.8, 0),
};

type Zone = {
  zone: ReliefZone;
  from: number;
  now: number;
  to: number;
  center: [number, number];
  box: THREE.Box3;
  points: [number, number];
  faces: [number, number];
  rim: [number, number];
};

export function relief(ground: Ground, style: Look, resolve: (color: string) => string, first: ReliefData): View<ReliefData> {
  const scene = world(ground.radius, style);
  scene.add(disc(ground.radius * 3, -0.4, style.ground));
  const at = ([x, y]: [number, number]): [number, number] => [(x - ground.center[0]) * ground.scale, (y - ground.center[1]) * ground.scale];
  const builder = new PrismBuilder(),
    rims: number[] = [],
    gray = new THREE.Color(style.side);
  const zones: Zone[] = first.zones.map((zone) => {
    const points = builder.positions.length / 3,
      faces = builder.index.length,
      rim = rims.length / 3;
    const box = new THREE.Box3();
    for (const { outer, holes } of zone.paths.flatMap(partsOf)) {
      const flat = [outer, ...holes].map((ring) => ring.flatMap(at));
      builder.add(flat[0], flat.slice(1), 0, 1, gray);
      for (const ring of flat)
        for (let i = 0; i < ring.length; i += 2) {
          const j = (i + 2) % ring.length;
          rims.push(ring[i], 1, ring[i + 1], ring[j], 1, ring[j + 1]);
          box.expandByPoint(new THREE.Vector3(ring[i], 0, ring[i + 1]));
        }
    }
    return {
      zone,
      from: FLAT,
      now: FLAT,
      to: FLAT,
      center: at(middle(zone.paths)),
      box,
      points: [points, builder.positions.length / 3],
      faces: [faces, builder.index.length],
      rim: [rim, rims.length / 3],
    };
  });
  const geometry = builder.geometry();
  const reach = new THREE.Sphere(new THREE.Vector3(), ground.radius * 2);
  geometry.boundingSphere = reach;
  const land = solid(geometry, paint("#ffffff", { vertexColors: true }));
  const edges = new THREE.BufferGeometry();
  edges.setAttribute("position", new THREE.Float32BufferAttribute(rims, 3));
  edges.boundingSphere = reach;
  scene.add(land, new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: style.edge, transparent: true, opacity: style.dark ? 0.6 : 0.75 })));

  const spots = geometry.getAttribute("position") as THREE.BufferAttribute,
    normals = geometry.getAttribute("normal") as THREE.BufferAttribute,
    colors = geometry.getAttribute("color") as THREE.BufferAttribute,
    lines = edges.getAttribute("position") as THREE.BufferAttribute;
  const raised = Array.from({ length: spots.count }, (_, i) => spots.getY(i) > 0);
  const lift = (z: Zone) => {
    for (let i = z.points[0]; i < z.points[1]; i++) if (raised[i]) spots.setY(i, z.now);
    for (let i = z.rim[0]; i < z.rim[1]; i++) lines.setY(i, z.now + 0.05);
    z.box.max.y = z.now;
  };
  zones.forEach(lift);

  let progress = 1,
    chosen = "",
    pins: Pin[] | null = null,
    labels: Label[] = [];
  const field = new PinField();
  scene.add(field.group);
  const placePins = (list: Pin[]) => {
    field.clear();
    pins = list;
    const shapes = new Map<PinShape, PinSpot[]>();
    for (const pin of list) {
      const [x, z] = at([pin.x, pin.y]);
      const scale: PinSpot["scale"] = pin.shape === "column" ? [1, Math.max(2, pin.size * ground.peak), 1] : [pin.size, pin.size, pin.size];
      const same = shapes.get(pin.shape) ?? [];
      same.push({ pin, x, y: FLAT, z, scale });
      shapes.set(pin.shape, same);
    }
    for (const [shape, same] of shapes) field.add(pinShapes[shape](), same, resolve);
  };
  const landHit = (ray: THREE.Raycaster): (Hit & { distance: number }) | null => {
    let best: (Hit & { distance: number }) | null = null;
    for (const { zone, box, faces } of zones) {
      if (!ray.ray.intersectsBox(box)) continue;
      geometry.setDrawRange(faces[0], faces[1] - faces[0]);
      const hit = ray.intersectObject(land, false)[0];
      if (hit && (!best || hit.distance < best.distance)) best = { id: zone.name, title: zone.title, text: zone.text, distance: hit.distance };
    }
    geometry.setDrawRange(0, Infinity);
    return best;
  };
  const above = (z: Zone): Label => ({ at: new THREE.Vector3(z.center[0], z.now + 1.5, z.center[1]), text: z.zone.title });
  let labelled: Zone[] = [];

  return {
    scene,
    frame: { target: [0, 0, ground.radius * 0.03], width: ground.width, height: ground.height, from: [-0.04, 0.66, 0.78] },
    pick: (ray) => {
      const pin = field.hit(ray),
        zone = landHit(ray);
      return pin && zone ? (pin.distance <= zone.distance ? pin : zone) : (pin ?? zone);
    },
    labels: () => labels,
    update: (data) => {
      chosen = data.selected;
      if (data.pins !== pins) placePins(data.pins);
      data.zones.forEach((zone, i) => {
        const z = zones[i];
        z.zone = zone;
        z.from = z.now;
        z.to = Math.max(FLAT, (zone.level ?? 0) * ground.peak);
        const top = new THREE.Color(zone.name === chosen ? "#04966e" : resolve(zone.color)),
          side = top.clone().multiplyScalar(style.dark ? 0.62 : 0.8);
        for (let k = z.points[0]; k < z.points[1]; k++) {
          const c = normals.getY(k) > 0.5 ? top : side;
          colors.setXYZ(k, c.r, c.g, c.b);
        }
      });
      colors.needsUpdate = true;
      const tallest = zones
        .filter((z) => (z.zone.level ?? 0) > 0)
        .sort((a, b) => b.to - a.to)
        .slice(0, data.names);
      labelled = [...new Set([...zones.filter((z) => z.zone.name === chosen), ...tallest])];
      const pin = field.find(chosen);
      labels = labelled.map(above);
      if (pin) labels.unshift({ at: new THREE.Vector3(pin.x, (pin.pin.shape === "column" ? pin.scale[1] : 5) + 3, pin.z), text: pin.pin.title });
      progress = zones.some((z) => z.to !== z.now) ? 0 : 1;
    },
    tick: (seconds) => {
      if (progress >= 1) return false;
      progress = Math.min(1, progress + seconds / GROW_SECONDS);
      for (const z of zones) {
        if (z.from === z.to) continue;
        z.now = z.from + (z.to - z.from) * ease(progress);
        lift(z);
      }
      spots.needsUpdate = lines.needsUpdate = true;
      const skip = labels.length - labelled.length;
      labelled.forEach((z, i) => (labels[skip + i].at.y = z.now + 1.5));
      return true;
    },
  };
}
