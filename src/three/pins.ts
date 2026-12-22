import * as THREE from "three";
import { paint } from "./kit";
import { PIN, type Pin } from "./support";
import type { Hit } from "./kit";

export type PinSpot = { pin: Pin; x: number; y: number; z: number; scale: [number, number, number] };

export class PinField {
  readonly group = new THREE.Group();
  private spots = new Map<THREE.Object3D, PinSpot[]>();

  clear() {
    for (const mesh of this.spots.keys()) {
      this.group.remove(mesh);
      const field = mesh as THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>;
      field.geometry.dispose();
      field.material.dispose();
      field.dispose();
    }
    this.spots.clear();
  }

  add(geometry: THREE.BufferGeometry, spots: PinSpot[], resolve: (color: string) => string) {
    if (!spots.length) return geometry.dispose();
    const mesh = new THREE.InstancedMesh(geometry, paint("#ffffff", { roughness: 0.4 }), spots.length);
    const matrix = new THREE.Matrix4(),
      color = new THREE.Color();
    spots.forEach(({ pin, x, y, z, scale }, i) => {
      mesh.setMatrixAt(i, matrix.makeScale(...scale).setPosition(x, y, z));
      mesh.setColorAt(i, color.set(resolve(pin.color)));
    });
    mesh.castShadow = true;
    mesh.computeBoundingSphere();
    this.spots.set(mesh, spots);
    this.group.add(mesh);
  }

  find(id: string) {
    for (const spots of this.spots.values()) for (const spot of spots) if (spot.pin.id === id) return spot;
  }

  hit(ray: THREE.Raycaster): (Hit & { distance: number }) | null {
    const found = ray.intersectObjects(this.group.children, false)[0];
    if (!found || found.instanceId === undefined) return null;
    const { pin } = this.spots.get(found.object)![found.instanceId];
    return { id: PIN + pin.id, title: pin.title, text: pin.text, distance: found.distance };
  }
}
