import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ease, flame, paint, solid, world, type Label, type Look, type View } from "./kit";
import { localTo, RADIUS, type Building, type CityData } from "./cityData";
import { projectX, projectY } from "../map/geo";
import { PIN, type City, type Pin } from "./support";

export type CityPins = { pins: Pin[]; selected: string };
const TOWERS = { lon: 49.82666, lat: 40.3601, reach: 170 };
const PIN_LIMIT = 200;

const outline = (points: number[]) => {
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < points.length; i += 2) out.push(new THREE.Vector2(points[i], -points[i + 1]));
  return out;
};

export function cityView(
  city: City,
  data: CityData,
  words: { tower: string; tv: string; maiden: string },
  style: Look,
  resolve: (color: string) => string,
): View<CityPins> {
  const scene = world(1500, style);
  const base = solid(new THREE.CylinderGeometry(RADIUS + 60, RADIUS + 60, 40, 96), paint(style.ground), 0, -20.5, 0);
  base.castShadow = false;
  scene.add(base);
  const clippingPlanes = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2;
    return new THREE.Plane(new THREE.Vector3(-Math.cos(angle), 0, -Math.sin(angle)), RADIUS + 40);
  });
  const sheet = (rings: number[][], color: string, y: number) => {
    const parts = rings.filter((ring) => ring.length > 6).map((ring) => new THREE.ShapeGeometry(new THREE.Shape(outline(ring))));
    if (!parts.length) return;
    const mesh = new THREE.Mesh(mergeGeometries(parts), paint(color, { clippingPlanes }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    mesh.receiveShadow = true;
    scene.add(mesh);
  };
  sheet(data.parks, style.park, 1);
  sheet(data.water, style.water, 2.2);

  const corners: number[] = [];
  for (const { width, line } of data.roads)
    for (let i = 0; i + 3 < line.length; i += 2) {
      const [ax, az, bx, bz] = line.slice(i, i + 4);
      if (Math.hypot(ax, az) > RADIUS || Math.hypot(bx, bz) > RADIUS) continue;
      const length = Math.hypot(bx - ax, bz - az) || 1,
        nx = (-(bz - az) / length) * width,
        nz = ((bx - ax) / length) * width;
      corners.push(ax + nx, 3.4, az + nz, bx + nx, 3.4, bz + nz, ax - nx, 3.4, az - nz);
      corners.push(ax - nx, 3.4, az - nz, bx + nx, 3.4, bz + nz, bx - nx, 3.4, bz - nz);
    }
  if (corners.length) {
    const roads = new THREE.BufferGeometry();
    roads.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
    roads.setAttribute("normal", new THREE.Float32BufferAttribute(corners.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const mesh = new THREE.Mesh(roads, paint(style.road, { roughness: 0.9, side: THREE.DoubleSide }));
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const local = localTo(city),
    place = (lon: number, lat: number) => local.toMeters(projectX(lon), projectY(lat));
  const [tx, tz] = place(TOWERS.lon, TOWERS.lat);
  const middle = ({ ring }: Building) => {
    let x = 0,
      z = 0;
    for (let i = 0; i < ring.length; i += 2) {
      x += (2 * ring[i]) / ring.length;
      z += (2 * ring[i + 1]) / ring.length;
    }
    return [x, z];
  };
  const isTower = (b: Building) => {
    const [x, z] = middle(b);
    return b.base === 0 && b.height > 155 && b.height < 190 && Math.hypot(x - tx, z - tz) < TOWERS.reach;
  };
  const towers = data.buildings.filter(isTower);
  const low = new THREE.Color(style.build),
    high = new THREE.Color(style.tall);
  const blocks = data.buildings
    .filter((b) => !towers.includes(b))
    .map((b) => {
      const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(outline(b.ring)), { depth: Math.max(1, b.height - b.base), bevelEnabled: false });
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, b.base, 0);
      geometry.deleteAttribute("uv");
      const color = low.clone().lerp(high, THREE.MathUtils.clamp((b.height - 12) / 90, 0, 1));
      const count = geometry.attributes.position.count,
        colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      return geometry;
    });
  const built = new THREE.Group();
  if (blocks.length) built.add(solid(mergeGeometries(blocks), paint("#ffffff", { vertexColors: true, roughness: 0.6 })));
  blocks.forEach((g) => g.dispose());
  towers.forEach((b, i) => {
    const mesh = flame(b.height, 30, 30, (i * Math.PI * 2) / 3 + 0.5, style);
    const [x, z] = middle(b);
    mesh.position.set(x, 0, z);
    built.add(mesh);
  });
  built.scale.y = 0.01;
  scene.add(built);

  const names: Label[] = data.spots.slice(0, 14).map((s) => ({ at: new THREE.Vector3(s.x, 40, s.z), text: s.name }));
  if (towers.length) {
    const landmark = (text: string, lon: number, lat: number, y: number) => {
      const [x, z] = place(lon, lat);
      names.unshift({ at: new THREE.Vector3(x, y, z), text });
    };
    landmark(words.maiden, 49.8372, 40.3661, 45);
    landmark(words.tv, 49.82335, 40.35151, 330);
    names.unshift({ at: new THREE.Vector3(tx, 210, tz), text: words.tower });
  }
  const pinOf = new Map<THREE.Object3D, Pin>();
  let pinGroup = new THREE.Group(),
    shown: Pin[] | null = null,
    chosen = "",
    grown = 0;
  scene.add(pinGroup);
  const placePins = (list: Pin[]) => {
    scene.remove(pinGroup);
    for (const mesh of pinGroup.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    pinOf.clear();
    pinGroup = new THREE.Group();
    scene.add(pinGroup);
    shown = list;
    list
      .map((pin) => ({ pin, at: local.toMeters(pin.x, pin.y) }))
      .filter(({ at }) => Math.hypot(...at) < RADIUS)
      .sort((a, b) => Math.hypot(...a.at) - Math.hypot(...b.at))
      .slice(0, PIN_LIMIT)
      .forEach(({ pin, at: [x, z] }) => {
        const color = resolve(pin.color);
        const material = () => paint(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.25 });
        const pole = solid(new THREE.CylinderGeometry(2.4, 2.4, 60, 8), material(), x, 30, z);
        const head = solid(new THREE.SphereGeometry(13, 20, 14), material(), x, 68, z);
        pinOf.set(pole, pin);
        pinOf.set(head, pin);
        pinGroup.add(pole, head);
      });
  };

  return {
    scene,
    frame: { target: [0, 20, 80], width: 2500, height: 1700, from: [0.34, 0.52, 0.8] },
    spin: true,
    hits: () => pinGroup.children,
    describe: (hit) => {
      const pin = pinOf.get(hit)!;
      return { ...pin, id: PIN + pin.id };
    },
    labels: () => {
      const mesh = pinGroup.children.find((m) => pinOf.get(m)!.id === chosen);
      return mesh ? [{ at: new THREE.Vector3(mesh.position.x, 90, mesh.position.z), text: pinOf.get(mesh)!.title }, ...names] : names;
    },
    update: ({ pins, selected }) => {
      chosen = selected;
      if (pins !== shown) placePins(pins);
    },
    tick: (seconds) => {
      if (grown >= 1) return false;
      grown = Math.min(1, grown + seconds / 1.2);
      built.scale.y = Math.max(0.01, ease(grown));
      return true;
    },
  };
}
