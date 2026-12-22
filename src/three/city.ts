import * as THREE from "three";
import { ease, flame, paint, solid, world, type Label, type Look, type View } from "./kit";
import { localTo, RADIUS, type Building, type CityData } from "./cityData";
import { projectX, projectY } from "../map/geo";
import { PinField } from "./pins";
import { PrismBuilder } from "./prisms";
import type { City, Pin } from "./support";

export type CityPins = { pins: Pin[]; selected: string };
const TOWERS = { lon: 49.82666, lat: 40.3601, reach: 170 };
const PIN_LIMIT = 200;
const EDGE = RADIUS + 40;

function round(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec2 ground;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nground = position.xz;");
    shader.fragmentShader =
      "varying vec2 ground;\n" +
      shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\nif (dot(ground, ground) > ${(EDGE * EDGE).toFixed(1)}) discard;`);
  };
  return material;
}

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

  const flat = new PrismBuilder();
  const sheet = (rings: number[][], name: string, y: number) => {
    const color = new THREE.Color(name);
    for (const ring of rings) if (ring.length > 6) flat.top(ring, [], y, color);
  };
  sheet(data.parks, style.park, 1);
  sheet(data.water, style.water, 2.2);
  const road = new THREE.Color(style.road);
  for (const { width, line } of data.roads)
    for (let i = 0; i + 3 < line.length; i += 2) {
      const ax = line[i],
        az = line[i + 1],
        bx = line[i + 2],
        bz = line[i + 3];
      if (Math.hypot(ax, az) > RADIUS || Math.hypot(bx, bz) > RADIUS) continue;
      const length = Math.hypot(bx - ax, bz - az);
      if (!length) continue;
      const nx = (-(bz - az) / length) * width,
        nz = ((bx - ax) / length) * width,
        start = flat.positions.length / 3;
      flat.positions.push(ax + nx, 3.4, az + nz, bx + nx, 3.4, bz + nz, ax - nx, 3.4, az - nz, bx - nx, 3.4, bz - nz);
      for (let k = 0; k < 4; k++) {
        flat.normals.push(0, 1, 0);
        flat.colors.push(road.r, road.g, road.b);
      }
      flat.index.push(start, start + 1, start + 2, start + 2, start + 1, start + 3);
    }
  if (flat.index.length) {
    const mesh = solid(flat.geometry(), round(paint("#ffffff", { vertexColors: true, roughness: 0.9 })));
    mesh.castShadow = false;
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
    if (b.base !== 0 || b.height <= 155 || b.height >= 190) return false;
    const [x, z] = middle(b);
    return Math.hypot(x - tx, z - tz) < TOWERS.reach;
  };
  const towers = data.buildings.filter(isTower);
  const low = new THREE.Color(style.build),
    high = new THREE.Color(style.tall),
    tint = new THREE.Color(),
    blocks = new PrismBuilder();
  for (const b of data.buildings) {
    if (towers.includes(b)) continue;
    tint.copy(low).lerp(high, THREE.MathUtils.clamp((b.height - 12) / 90, 0, 1));
    blocks.add(b.ring, [], b.base, Math.max(b.base + 1, b.height), tint);
  }
  const built = new THREE.Group();
  if (blocks.index.length) built.add(solid(blocks.geometry(), paint("#ffffff", { vertexColors: true, roughness: 0.6 })));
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
  const field = new PinField();
  scene.add(field.group);
  let shown: Pin[] | null = null,
    labels = names,
    grown = 0;
  const placePins = (list: Pin[]) => {
    field.clear();
    shown = list;
    const near = list
      .map((pin) => ({ pin, at: local.toMeters(pin.x, pin.y) }))
      .filter(({ at }) => Math.hypot(...at) < RADIUS)
      .sort((a, b) => Math.hypot(...a.at) - Math.hypot(...b.at))
      .slice(0, PIN_LIMIT);
    const spots = near.map(({ pin, at: [x, z] }) => ({ pin, x, y: 0, z, scale: [1, 1, 1] as [number, number, number] }));
    field.add(new THREE.CylinderGeometry(2.4, 2.4, 60, 8).translate(0, 30, 0), spots, resolve);
    field.add(new THREE.SphereGeometry(13, 16, 12).translate(0, 68, 0), spots, resolve);
  };

  return {
    scene,
    frame: { target: [0, 20, 80], width: 2500, height: 1700, from: [0.34, 0.52, 0.8] },
    spin: true,
    pick: (ray) => field.hit(ray),
    labels: () => labels,
    update: ({ pins, selected }) => {
      if (pins !== shown) placePins(pins);
      const spot = field.find(selected);
      labels = spot ? [{ at: new THREE.Vector3(spot.x, 90, spot.z), text: spot.pin.title }, ...names] : names;
    },
    tick: (seconds) => {
      if (grown >= 1) return false;
      grown = Math.min(1, grown + seconds / 1.2);
      built.scale.y = Math.max(0.01, ease(grown));
      return true;
    },
  };
}
