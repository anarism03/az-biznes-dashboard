import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Part = THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
const SAMPLES = [0.37, 1.1, 2.3];

const pose = (node: THREE.Object3D) => [...node.position.toArray(), ...node.quaternion.toArray(), ...node.scale.toArray()].join();
const plain = (part: Part) => {
  part.updateMatrix();
  const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
  geometry.deleteAttribute("uv");
  return geometry.applyMatrix4(part.matrix);
};

export function fold(root: THREE.Object3D, move?: (time: number) => void) {
  const rest = new Map<THREE.Object3D, string>(),
    moving = new Set<THREE.Object3D>();
  move?.(0);
  root.traverse((node) => rest.set(node, pose(node)));
  for (const time of move ? SAMPLES : []) {
    move!(time);
    for (const [node, before] of rest) if (pose(node) !== before) moving.add(node);
  }
  move?.(0);
  for (const parent of rest.keys()) {
    const groups = new Map<THREE.Material, Part[]>();
    for (const child of parent.children) {
      if (!(child instanceof THREE.Mesh) || moving.has(child) || child.children.length) continue;
      const part = child as Part;
      groups.set(part.material, [...(groups.get(part.material) ?? []), part]);
    }
    for (const [material, parts] of groups) {
      if (parts.length < 2) continue;
      const pieces = parts.map(plain);
      const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
      mesh.castShadow = mesh.receiveShadow = true;
      parts.forEach((part) => part.geometry.dispose());
      parent.remove(...parts);
      parent.add(mesh);
    }
  }
}
