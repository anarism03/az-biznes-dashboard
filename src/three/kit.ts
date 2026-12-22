import * as THREE from "three";

export type Label = { at: THREE.Vector3; text: string };
export type Frame = { target: [number, number, number]; width: number; height: number; from: [number, number, number] };
export type Hit = { id: string; title: string; text: string };
export type View<Data> = {
  scene: THREE.Scene;
  frame: Frame;
  spin?: boolean;
  hits: () => THREE.Object3D[];
  describe: (hit: THREE.Object3D) => Hit;
  labels: () => Label[];
  update: (data: Data) => void;
  tick: (seconds: number) => boolean;
};
export type Look = ReturnType<typeof look>;

export const look = (dark: boolean) =>
  dark
    ? {
        dark,
        ground: "#1b2a40",
        side: "#223049",
        edge: "#0f1725",
        empty: "#3a4a63",
        water: "#1b3a5c",
        road: "#4a5d7c",
        park: "#1f4a45",
        build: "#51637f",
        tall: "#84acff",
        stone: "#b79a72",
        steel: "#9fb0c8",
        glass: "#ffb45e",
        blue: "#84acff",
        white: "#c9d4e6",
        plinth: "#24344e",
        sun: 1.8,
        sky: 1,
      }
    : {
        dark,
        ground: "#dfeafb",
        side: "#c4d0e0",
        edge: "#ffffff",
        empty: "#aab4c1",
        water: "#a9cdf0",
        road: "#ffffff",
        park: "#c6e0cb",
        build: "#f7f9fc",
        tall: "#155bd9",
        stone: "#d9b98a",
        steel: "#6d7f99",
        glass: "#ef8a3c",
        blue: "#155bd9",
        white: "#ffffff",
        plinth: "#ffffff",
        sun: 2.6,
        sky: 1.7,
      };

export const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export const paint = (color: THREE.ColorRepresentation, options: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.02, ...options });

export function solid(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function disc(radius: number, y: number, color: string) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 72), paint(color));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
}

export function world(size: number, style: Look) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", style.dark ? "#1a2740" : "#b9c8dc", style.sky));
  const sun = new THREE.DirectionalLight("#fff4e2", style.sun);
  sun.position.set(-size * 0.7, size * 1.1, size * 0.55);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: size / 100, far: size * 4 });
  sun.shadow.normalBias = size * 0.0015;
  scene.add(sun);
  return scene;
}

export function dispose(root: THREE.Object3D) {
  root.traverse((node) => {
    if (node instanceof THREE.DirectionalLight) node.shadow.dispose();
    if (!(node instanceof THREE.Mesh || node instanceof THREE.LineSegments)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) material.dispose();
  });
}

export function flame(height: number, radius: number, lean: number, turn: number, style: Look) {
  const rows = 40,
    around = 28,
    points: number[] = [],
    index: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const width = radius * (0.86 + 0.42 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.62)) * Math.pow(1 - Math.pow(t, 2.3), 0.72) + 0.01;
    const shift = lean * (Math.sin(t * Math.PI * 0.9) * -0.35 + t * t * 0.75);
    for (let k = 0; k <= around; k++) {
      const angle = (k / around) * Math.PI * 2,
        x = Math.cos(angle) * width + shift,
        z = Math.sin(angle) * width * 0.62;
      points.push(x * Math.cos(turn) - z * Math.sin(turn), t * height, x * Math.sin(turn) + z * Math.cos(turn));
    }
  }
  for (let i = 0; i < rows; i++)
    for (let k = 0; k < around; k++) {
      const a = i * (around + 1) + k,
        b = a + around + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = paint(style.glass, {
    roughness: 0.22,
    metalness: 0.35,
    side: THREE.DoubleSide,
    emissive: "#ff6a1a",
    emissiveIntensity: style.dark ? 0.45 : 0.08,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.top = { value: height };
    shader.vertexShader =
      "varying float level;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlevel = position.y;");
    shader.fragmentShader =
      "varying float level;\nuniform float top;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat floorLine = fract(level / top * 34.0);\ndiffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 0.14, floorLine)) * mix(0.8, 1.12, level / top);",
      );
  };
  return solid(geometry, material);
}
