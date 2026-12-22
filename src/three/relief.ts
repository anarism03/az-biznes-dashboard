import * as THREE from "three";
import { middle, ringsOf, signed, type Ring } from "./middle";
import { disc, ease, paint, solid, world, type Label, type Look, type View } from "./kit";
import { PIN, type Pin, type PinShape, type ReliefZone } from "./support";

export type Ground = { center: [number, number]; scale: number; peak: number; width: number; height: number; radius: number };
export type ReliefData = { zones: ReliefZone[]; selected: string; pins: Pin[]; names: number };

const FLAT = 1.4;

const holds = (ring: Ring, [x, y]: [number, number]) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i],
      [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};

export function shapesOf(path: string, ground: Pick<Ground, "center" | "scale">) {
  const rings = ringsOf(path).sort((a, b) => Math.abs(signed(b)) - Math.abs(signed(a)));
  const outer: { ring: Ring; shape: THREE.Shape }[] = [];
  for (const ring of rings) {
    const points = ring.map(([x, y]) => new THREE.Vector2((x - ground.center[0]) * ground.scale, (ground.center[1] - y) * ground.scale));
    const host = outer.find((o) => holds(o.ring, ring[0]));
    if (host) host.shape.holes.push(new THREE.Path(points));
    else outer.push({ ring, shape: new THREE.Shape(points) });
  }
  return outer.map((o) => o.shape);
}

const pinShapes: Record<PinShape, () => THREE.BufferGeometry> = {
  column: () => new THREE.CylinderGeometry(1.7, 1.7, 1, 20).translate(0, 0.5, 0),
  gem: () => new THREE.OctahedronGeometry(2.4).translate(0, 2.6, 0),
  cube: () => new THREE.BoxGeometry(3, 3, 3).translate(0, 1.5, 0),
  ball: () => new THREE.SphereGeometry(1.9, 20, 14).translate(0, 1.9, 0),
  cone: () => new THREE.ConeGeometry(2.1, 4.2, 20).translate(0, 2.1, 0),
  barrel: () => new THREE.CylinderGeometry(1.6, 1.6, 3.6, 20).translate(0, 1.8, 0),
};

type ZoneState = { zone: ReliefZone; from: number; to: number; center: [number, number] };
type ZoneMesh = THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial[]>;

export function relief(ground: Ground, style: Look, resolve: (color: string) => string, first: ReliefData): View<ReliefData> {
  const scene = world(ground.radius, style);
  scene.add(disc(ground.radius * 3, -0.4, style.ground));
  const at = ([x, y]: [number, number]): [number, number] => [(x - ground.center[0]) * ground.scale, (y - ground.center[1]) * ground.scale];
  const states = new Map<THREE.Object3D, ZoneState>();
  const meshes = first.zones.map((zone) => {
    const geometry = new THREE.ExtrudeGeometry(zone.paths.flatMap((path) => shapesOf(path, ground)), { depth: 1, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const mesh: ZoneMesh = new THREE.Mesh(geometry, [paint(style.side), paint(style.side)]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.scale.y = FLAT;
    mesh.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry, 40),
        new THREE.LineBasicMaterial({ color: style.edge, transparent: true, opacity: style.dark ? 0.6 : 0.75 }),
      ),
    );
    scene.add(mesh);
    states.set(mesh, { zone, from: FLAT, to: FLAT, center: at(middle(zone.paths)) });
    return mesh;
  });
  let progress = 1,
    chosen = "",
    shown = 0,
    pins: Pin[] | null = null;
  let pinGroup = new THREE.Group();
  const pinOf = new Map<THREE.Object3D, Pin>();
  scene.add(pinGroup);

  const clearPins = () => {
    scene.remove(pinGroup);
    const geometries = new Set<THREE.BufferGeometry>(),
      materials = new Set<THREE.Material>();
    for (const mesh of pinGroup.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]) {
      geometries.add(mesh.geometry);
      materials.add(mesh.material);
    }
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    pinOf.clear();
    pinGroup = new THREE.Group();
    scene.add(pinGroup);
  };
  const placePins = (list: Pin[]) => {
    clearPins();
    pins = list;
    const geometries = new Map<PinShape, THREE.BufferGeometry>(),
      materials = new Map<string, THREE.Material>();
    for (const pin of list) {
      const geometry = geometries.get(pin.shape) ?? pinShapes[pin.shape]();
      geometries.set(pin.shape, geometry);
      const color = resolve(pin.color);
      const material = materials.get(color) ?? paint(color, { roughness: 0.4, emissive: color, emissiveIntensity: style.dark ? 0.25 : 0 });
      materials.set(color, material);
      const [x, z] = at([pin.x, pin.y]);
      const mesh = solid(geometry, material, x, FLAT, z);
      if (pin.shape === "column") mesh.scale.y = Math.max(2, pin.size * ground.peak);
      else mesh.scale.setScalar(pin.size);
      pinOf.set(mesh, pin);
      pinGroup.add(mesh);
    }
  };

  return {
    scene,
    frame: { target: [0, 0, ground.radius * 0.03], width: ground.width, height: ground.height, from: [-0.04, 0.66, 0.78] },
    hits: () => [...pinGroup.children, ...meshes],
    describe: (hit) => {
      const pin = pinOf.get(hit);
      if (pin) return { ...pin, id: PIN + pin.id };
      const { zone } = states.get(hit)!;
      return { id: zone.name, title: zone.title, text: zone.text };
    },
    labels: () => {
      const spot = (mesh: ZoneMesh): Label => {
        const { zone, center } = states.get(mesh)!;
        return { at: new THREE.Vector3(center[0], mesh.scale.y + 1.5, center[1]), text: zone.title };
      };
      const named = meshes.filter((mesh) => states.get(mesh)!.zone.name === chosen);
      const tallest = [...meshes]
        .filter((mesh) => (states.get(mesh)!.zone.level ?? 0) > 0)
        .sort((a, b) => states.get(b)!.to - states.get(a)!.to)
        .slice(0, shown);
      const picked = pinGroup.children.flatMap((mesh): Label[] => {
        const pin = pinOf.get(mesh)!;
        return pin.id === chosen ? [{ at: new THREE.Vector3(mesh.position.x, (pin.shape === "column" ? mesh.scale.y : 5) + 3, mesh.position.z), text: pin.title }] : [];
      });
      return [...picked, ...[...new Set([...named, ...tallest])].map(spot)];
    },
    update: (data) => {
      chosen = data.selected;
      shown = data.names;
      data.zones.forEach((zone, i) => {
        const mesh = meshes[i],
          state = states.get(mesh)!;
        state.zone = zone;
        state.from = mesh.scale.y;
        state.to = Math.max(FLAT, (zone.level ?? 0) * ground.peak);
        const color = new THREE.Color(zone.name === chosen ? "#04966e" : resolve(zone.color));
        mesh.material[0].color.copy(color);
        mesh.material[1].color.copy(color).multiplyScalar(style.dark ? 0.62 : 0.8);
      });
      progress = 0;
      if (data.pins !== pins) placePins(data.pins);
    },
    tick: (seconds) => {
      if (progress >= 1) return false;
      progress = Math.min(1, progress + seconds / 0.8);
      for (const mesh of meshes) {
        const { from, to } = states.get(mesh)!;
        mesh.scale.y = from + (to - from) * ease(progress);
      }
      return true;
    },
  };
}
