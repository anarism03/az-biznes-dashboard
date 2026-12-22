import * as THREE from "three";
import { fold } from "./fold";
import { disc, flame, paint, solid, world, type Frame, type Look, type View } from "./kit";

type Triple = [number, number, number];
type Model = { build: (tools: Tools) => ((time: number) => void) | void; top: number };
type Tools = ReturnType<typeof toolbox>;

const SQUARE = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const UP = new THREE.Vector3(0, 1, 0);

function span(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  mesh.position.copy(a).lerp(b, 0.5);
  mesh.scale.y = a.distanceTo(b);
  mesh.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
}

function toolbox(style: Look, root: THREE.Group) {
  const mats = {
    steel: paint(style.steel, { metalness: 0.35, roughness: 0.45 }),
    stone: paint(style.stone, { roughness: 0.95, side: THREE.DoubleSide }),
    blue: paint(style.blue, { roughness: 0.5 }),
    red: paint("#d8503a"),
    white: paint(style.white),
    dark: paint(style.dark ? "#0f1a2b" : "#33435c"),
    glass: paint(style.dark ? "#ffd48a" : "#9cc6f5", { roughness: 0.2, emissive: "#ffb347", emissiveIntensity: style.dark ? 0.5 : 0 }),
    green: paint("#2f9e63"),
    leaf: paint("#46b877"),
    gold: paint("#e0a100", { metalness: 0.4, roughness: 0.35 }),
    wood: paint("#8d6240"),
    water: paint(style.water, { roughness: 0.25 }),
    soil: paint(style.dark ? "#4c3b2c" : "#b78a5c"),
  };
  type Name = keyof typeof mats;
  const add = (geometry: THREE.BufferGeometry, name: Name, at: Triple, into: THREE.Object3D = root) => {
    const mesh = solid(geometry, mats[name], ...at);
    into.add(mesh);
    return mesh;
  };
  const box = (size: Triple, at: Triple, name: Name, into?: THREE.Object3D) => add(new THREE.BoxGeometry(...size), name, at, into);
  const tube = (r0: number, r1: number, h: number, at: Triple, name: Name, into?: THREE.Object3D) =>
    add(new THREE.CylinderGeometry(r0, r1, h, 36), name, at, into);
  const ball = (r: number, at: Triple, name: Name, into?: THREE.Object3D) => add(new THREE.SphereGeometry(r, 28, 18), name, at, into);
  const rod = (a: Triple, b: Triple, r: number, name: Name, into?: THREE.Object3D) => {
    const mesh = add(new THREE.CylinderGeometry(r, r, 1, 8), name, [0, 0, 0], into);
    span(mesh, new THREE.Vector3(...a), new THREE.Vector3(...b));
    return mesh;
  };
  const wheel = (r: number, at: Triple, into?: THREE.Object3D) => {
    const mesh = tube(r, r, 1.6, at, "dark", into);
    mesh.rotation.x = Math.PI / 2;
    const hub = tube(r * 0.45, r * 0.45, 1.8, at, "steel", into);
    hub.rotation.x = Math.PI / 2;
  };
  const roof = (width: number, height: number, depth: number, at: Triple, name: Name) => {
    const shape = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, height)]);
    return add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2), name, at);
  };
  const tree = (x: number, z: number, size: number) => {
    tube(0.5 * size, 0.7 * size, 4 * size, [x, 2 * size + 3, z], "wood");
    ball(3 * size, [x, 6 * size + 3, z], "leaf");
    ball(2.2 * size, [x + 1.4 * size, 8 * size + 3, z + size * 0.4], "green");
  };
  const windows = (cols: number, rows: number, gap: Triple, at: Triple) => {
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) box([gap[0] * 0.55, gap[1] * 0.55, 0.5], [at[0] + (c - (cols - 1) / 2) * gap[0], at[1] + r * gap[1], at[2]], "glass");
  };
  return { root, style, add, box, tube, ball, rod, wheel, roof, tree, windows };
}

const MODELS: Record<string, Model> = {
  towers: {
    top: 63,
    build: ({ root, tube, style }) => {
      tube(19, 20, 2, [0, 4, 0], "white");
      [58, 52, 50].forEach((height, i) => {
        const angle = (i / 3) * Math.PI * 2 + 0.5,
          mesh = flame(height, 6.8, 6.5, angle, style);
        mesh.position.set(Math.cos(angle) * 10.5, 4, Math.sin(angle) * 10.5);
        root.add(mesh);
      });
    },
  },
  maiden: {
    top: 47,
    build: ({ root, add, box, tube }) => {
      const profile: THREE.Vector2[] = [];
      for (let i = 0; i <= 84; i++) {
        const t = i / 84;
        profile.push(new THREE.Vector2(11.4 - t + (t > 0.34 ? (i % 2 ? 0.45 : 0) : i % 6 ? 0 : -0.18), 3 + t * 42));
      }
      profile.push(new THREE.Vector2(9.2, 45), new THREE.Vector2(9.2, 43.4), new THREE.Vector2(0.01, 43.4));
      add(new THREE.LatheGeometry(profile, 72), "stone", [0, 0, 0]);
      box([13, 39, 6.2], [15.5, 22.5, 0], "stone");
      tube(3.1, 3.1, 39, [22, 22.5, 0], "stone");
      for (const [y, angle] of [
        [14, 0.9],
        [22, 1.25],
        [30, 1.6],
        [37, 1.1],
      ])
        box([1.5, 3, 1.4], [Math.cos(angle) * 10.8, y, Math.sin(angle) * 10.8], "dark").rotation.y = Math.PI / 2 - angle;
      root.rotation.y = -0.35;
    },
  },
  platform: {
    top: 58,
    build: ({ box, tube, rod, add }) => {
      tube(24, 24, 1.6, [0, 3.8, 0], "water");
      const legs = SQUARE.map(([x, z]) => [x * 11, z * 8]);
      const at = (x: number, z: number, y: number): Triple => {
        const k = 1.2 - ((y - 3) / 19) * 0.2;
        return [x * k, y, z * k];
      };
      legs.forEach(([x, z], i) => {
        const [nx, nz] = legs[(i + 1) % 4];
        rod(at(x, z, 3), at(x, z, 22), 0.9, "red");
        rod([x, 23, z], [x, 29, z], 0.6, "steel");
        for (const [low, high] of [
          [4.6, 13],
          [13, 22],
        ]) {
          rod(at(x, z, low), at(nx, nz, high), 0.35, "red");
          rod(at(x, z, high), at(nx, nz, high), 0.4, "red");
        }
      });
      box([29, 1.6, 22], [0, 22.8, 0], "steel");
      box([29, 1, 22], [0, 29, 0], "steel");
      box([9, 5, 7], [-8.5, 26.2, -5], "white");
      box([7, 4.4, 6], [8, 26, 5], "blue");
      box([8, 5.5, 8], [-9.5, 32.2, 5.5], "white");
      tube(5, 5, 0.7, [-9.5, 35.4, 5.5], "blue");
      for (let l = 0; l < 6; l++) {
        const r0 = 4.6 - l * 0.62,
          r1 = r0 - 0.62,
          y0 = 29.5 + l * 4.6,
          y1 = y0 + 4.6;
        SQUARE.forEach(([x, z], i) => {
          const [nx, nz] = SQUARE[(i + 1) % 4];
          rod([2 + x * r0, y0, z * r0], [2 + x * r1, y1, z * r1], 0.28, "steel");
          rod([2 + x * r0, y0, z * r0], [2 + nx * r1, y1, nz * r1], 0.16, "steel");
          rod([2 + x * r1, y1, z * r1], [2 + nx * r1, y1, nz * r1], 0.16, "steel");
        });
      }
      rod([13, 29, 9], [21, 41, 15], 0.45, "steel");
      const fire = add(new THREE.ConeGeometry(1.5, 6, 16), "red", [21.4, 44, 15.3]);
      fire.material = new THREE.MeshBasicMaterial({ color: "#ff8a2b" });
      return (time) => fire.scale.set(1 + Math.sin(time * 9) * 0.1, 1 + Math.sin(time * 13) * 0.18, 1);
    },
  },
  pump: {
    top: 36,
    build: ({ root, add, box, rod }) => {
      box([38, 1.6, 9], [0, 3.8, 0], "steel");
      box([8, 7, 5], [13, 8, 0], "white");
      for (const z of [-2.6, 2.6]) {
        rod([-7, 4, z * 1.4], [0, 26, z * 0.4], 0.7, "blue");
        rod([7, 4, z * 1.4], [0, 26, z * 0.4], 0.7, "blue");
      }
      const beam = new THREE.Group();
      beam.position.y = 27;
      root.add(beam);
      box([29, 2.4, 2], [0.5, 0, 0], "blue", beam);
      const head = new THREE.Shape();
      head.absarc(0, 0, 19.5, Math.PI - 0.32, Math.PI + 0.32, false);
      head.absarc(0, 0, 14, Math.PI + 0.2, Math.PI - 0.2, true);
      add(new THREE.ExtrudeGeometry(head, { depth: 2.6, bevelEnabled: false }).translate(0, 0, -1.3), "blue", [0, 0, 0], beam);
      const crank = new THREE.Group();
      crank.position.set(13, 11, 0);
      root.add(crank);
      for (const z of [-3.6, 3.6]) box([3.4, 9, 1.2], [0, -2, z], "red", crank);
      const links = [-3, 3].map((z) => ({ z, mesh: rod([0, 0, 0], [0, 1, 0], 0.35, "steel") }));
      rod([-19.6, 8, 0], [-19.6, 27, 0], 0.22, "steel");
      rod([-19.6, 3, 0], [-19.6, 9, 0], 0.9, "red");
      return (time) => {
        const turn = 1.5 + time * 1.5,
          tilt = Math.sin(turn) * 0.2;
        crank.rotation.z = turn + Math.PI / 2;
        beam.rotation.z = tilt;
        for (const { z, mesh } of links)
          span(
            mesh,
            new THREE.Vector3(13 + Math.cos(turn) * 3.2, 11 + Math.sin(turn) * 3.2, z * 1.45),
            new THREE.Vector3(14 * Math.cos(tilt), 27 + 14 * Math.sin(tilt), z * 0.5),
          );
      };
    },
  },
  health: {
    top: 36,
    build: ({ box, windows, tree }) => {
      box([20, 28, 14], [0, 17, -2], "white");
      box([38, 14, 12], [0, 10, 0], "white");
      box([21, 1.4, 15], [0, 31.4, -2], "blue");
      windows(5, 2, [7, 5.5, 1], [0, 8.5, 6.1]);
      box([9, 3, 1], [0, 25, 5.4], "green");
      box([3, 9, 1], [0, 25, 5.5], "green");
      box([8, 6, 1], [0, 6, 6.3], "blue");
      tree(-20, 11, 0.7);
      tree(20, 11, 0.7);
    },
  },
  school: {
    top: 38,
    build: ({ root, box, roof, tube, windows, tree }) => {
      box([42, 15, 13], [0, 10.5, -2], "white");
      box([14, 20, 15], [0, 13, -1], "stone");
      roof(17, 7, 16.5, [0, 23, -1], "blue");
      windows(2, 2, [5.6, 6, 1], [-14, 8, 4.7]);
      windows(2, 2, [5.6, 6, 1], [14, 8, 4.7]);
      box([5, 7, 1], [0, 6.5, 6.7], "wood");
      tube(2.6, 2.6, 0.6, [0, 17, 6.8], "gold").rotation.x = Math.PI / 2;
      tube(0.35, 0.35, 12, [0, 33, -1], "steel");
      const flag = box([8, 4.6, 0.3], [4.2, 36, -1], "red");
      tree(-19, 12, 0.6);
      tree(19, 12, 0.6);
      return (time) => {
        flag.rotation.y = Math.sin(time * 2) * 0.12;
        root.updateMatrix();
      };
    },
  },
  transport: {
    top: 27,
    build: ({ root, box, wheel, rod }) => {
      box([48, 1, 16], [0, 3.5, 0], "soil");
      for (const z of [-4, 4]) rod([-24, 4.6, z], [24, 4.6, z], 0.5, "steel");
      for (let i = -5; i <= 5; i++) box([1.6, 0.5, 12], [i * 4.4, 4.2, 0], "wood");
      const train = new THREE.Group();
      root.add(train);
      box([38, 13, 10], [0, 15, 0], "white", train);
      box([38.2, 3, 10.2], [0, 10.4, 0], "red", train);
      box([36, 1.2, 8.4], [0, 22, 0], "steel", train);
      box([0.6, 6, 7.4], [19.1, 17, 0], "glass", train);
      for (const x of [-13.5, -4.5, 4.5, 13.5]) for (const z of [-5.1, 5.1]) box([6, 4.6, 0.4], [x, 17, z], "glass", train);
      for (const x of [-9, 9]) for (const z of [-5.2, 5.2]) box([2.6, 9.4, 0.4], [x, 14.4, z], "blue", train);
      for (const x of [-14, -9, 9, 14]) for (const z of [-4, 4]) wheel(2.2, [x, 7, z], train);
      return (time) => {
        train.position.x = Math.sin(time * 0.7) * 2.6;
      };
    },
  },
  farm: {
    top: 32,
    build: ({ box, tube, wheel, roof, add }) => {
      box([48, 1, 34], [0, 3.4, 0], "soil");
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) add(new THREE.ConeGeometry(1.1, 4 + ((r + c) % 3), 8), "gold", [-20 + c * 3.4, 6, 4.5 + r * 3.4]);
      tube(5, 5, 20, [16, 14, -9], "steel");
      add(new THREE.ConeGeometry(5.4, 5, 36), "red", [16, 26.5, -9]);
      box([15, 10, 11], [-13, 9, -9], "red");
      roof(18, 7, 13, [-13, 14, -9], "white");
      box([5, 6, 0.6], [-13, 7, -3.3], "white");
      box([11, 5, 5.6], [15, 10, 9], "blue");
      box([6, 7, 6], [10.5, 15, 9], "glass");
      box([7, 0.9, 7], [10.5, 19, 9], "blue");
      tube(0.5, 0.5, 6, [18, 15, 9], "dark");
      for (const z of [5.4, 12.6]) {
        wheel(4.6, [10, 8.4, z]);
        wheel(2.8, [19, 6.6, z]);
      }
    },
  },
  factory: {
    top: 40,
    build: ({ root, box, tube, windows, add, ball }) => {
      box([38, 13, 20], [0, 9.5, 0], "white");
      for (let i = 0; i < 4; i++) {
        const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(9.5, 0), new THREE.Vector2(0, 6)]);
        add(new THREE.ExtrudeGeometry(shape, { depth: 20, bevelEnabled: false }).translate(0, 0, -10), "blue", [-19 + i * 9.5, 16, 0]);
      }
      windows(6, 1, [6, 8, 1], [0, 10, 10.1]);
      for (const [x, h] of [
        [-12, 26],
        [-3, 30],
      ]) {
        tube(2, 2.8, h, [x, 3 + h / 2, -15], "stone");
        tube(2.25, 2.35, 3, [x, h - 1, -15], "red");
      }
      tube(5, 5, 10, [15, 8, -16], "steel");
      const puffs = [0, 1, 2, 3, 4, 5].map((i) => ({ i, mesh: ball(2, [0, 0, 0], "white", root) }));
      return (time) => {
        for (const { i, mesh } of puffs) {
          const t = (time * 0.25 + i / 6) % 1,
            tall = i % 2 === 0;
          mesh.position.set((tall ? -3 : -12) + t * 5, (tall ? 34 : 30) + t * 8, -15);
          mesh.scale.setScalar(Math.sin(t * Math.PI) * 1.1 + 0.05);
        }
      };
    },
  },
  ship: {
    top: 34,
    build: ({ root, box, tube, add }) => {
      tube(25, 25, 1.6, [0, 3.8, 0], "water");
      const ship = new THREE.Group();
      root.add(ship);
      const hull = new THREE.Shape([
        new THREE.Vector2(-20, -5),
        new THREE.Vector2(13, -5),
        new THREE.Vector2(22, 0),
        new THREE.Vector2(13, 5),
        new THREE.Vector2(-20, 5),
      ]);
      const body = new THREE.ExtrudeGeometry(hull, { depth: 7, bevelEnabled: false }).rotateX(-Math.PI / 2);
      add(body, "red", [0, 4, 0], ship);
      add(new THREE.ExtrudeGeometry(hull, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2), "white", [0, 11, 0], ship);
      box([8, 13, 9], [-14, 18, 0], "white", ship);
      box([8.3, 2.4, 9.3], [-14, 21.4, 0], "glass", ship);
      tube(1.6, 1.9, 6, [-15, 27.5, 0], "blue", ship);
      const colors = ["blue", "gold", "green", "red"] as const;
      for (let x = 0; x < 4; x++) for (let y = 0; y < 2 + (x % 2); y++) for (const z of [-2.3, 2.3]) box([5.4, 4, 4.2], [-6 + x * 5.8, 14 + y * 4.1, z], colors[(x + y + (z > 0 ? 1 : 0)) % 4], ship);
      return (time) => {
        ship.position.y = Math.sin(time * 1.4) * 0.5;
        ship.rotation.z = Math.sin(time * 1.1) * 0.015;
      };
    },
  },
  nature: {
    top: 48,
    build: ({ root, tube, ball, box, tree }) => {
      tube(23, 23, 1.6, [0, 3.6, 0], "green");
      const rotors = [
        [-7, 34, -8, 1],
        [12, 26, -4, 0.75],
      ].map(([x, h, z, k]) => {
        tube(0.6 * k, 1.2 * k, h, [x, 4 + h / 2, z], "white");
        const rotor = new THREE.Group();
        rotor.position.set(x, 4 + h, z + 1.8 * k);
        root.add(rotor);
        ball(1.4 * k, [0, 0, 0], "steel", rotor);
        for (let i = 0; i < 3; i++) {
          const arm = new THREE.Group();
          arm.rotation.z = (i / 3) * Math.PI * 2;
          rotor.add(arm);
          box([1.6 * k, 13 * k, 0.4], [0, 7 * k, 0], "white", arm);
        }
        return rotor;
      });
      tree(-13, 8, 0.9);
      tree(-4, 13, 0.65);
      tree(16, 9, 0.75);
      const panel = box([13, 0.6, 7], [6, 8, 13], "blue");
      panel.rotation.x = 0.5;
      tube(0.5, 0.5, 4, [6, 6, 12.6], "steel");
      return (time) => rotors.forEach((r, i) => (r.rotation.z = -time * (1.2 + i * 0.5)));
    },
  },
  economy: {
    top: 34,
    build: ({ box, tube, roof, add }) => {
      box([36, 2, 22], [0, 4, 0], "stone");
      box([32, 2, 18], [0, 6, 0], "stone");
      box([25, 14, 11], [0, 14, -1], "white");
      for (let i = 0; i < 6; i++) tube(1.2, 1.4, 14, [-12.5 + i * 5, 14, 6.4], "white");
      box([31, 2.4, 17], [0, 22, 0], "stone");
      roof(31, 7.5, 16, [0, 23.2, 0], "blue");
      const coin = add(new THREE.CylinderGeometry(2.6, 2.6, 0.7, 36), "gold", [0, 26, 8.4]);
      coin.rotation.x = Math.PI / 2;
      for (const [x, z, n] of [
        [-17, 13, 5],
        [-11, 15, 3],
        [16, 14, 7],
      ])
        for (let i = 0; i < n; i++) tube(2.8, 2.8, 1, [x, 3.6 + i * 1.15, z], "gold");
    },
  },
};

const GAP = 62;

export function modelView(names: string[], labels: Record<string, string>, style: Look): View<string> {
  const many = names.length > 1;
  const scene = world(many ? 150 : 48, style, 1024);
  const motions: ((time: number) => void)[] = [];
  const spots = names.map((name, i) => {
    const x = (i - (names.length - 1) / 2) * GAP;
    const stand = new THREE.Group();
    stand.position.x = x;
    scene.add(stand);
    stand.add(solid(new THREE.CylinderGeometry(26, 27, 3, 72), paint(style.plinth), 0, 1.5, 0));
    const root = new THREE.Group();
    stand.add(root);
    const move = MODELS[name].build(toolbox(style, root));
    fold(root, move ?? undefined);
    if (move) motions.push(move);
    return { name, x, top: MODELS[name].top };
  });
  if (many) scene.add(disc(500, 0, style.ground));
  const whole: Frame = many
    ? { target: [0, 24, 0], width: names.length * GAP * 1.12, height: 92, from: [0.16, 0.24, 1] }
    : { target: [0, spots[0].top * 0.44, 0], width: 62, height: spots[0].top * 1.16 + 15, from: [0.55, 0.42, 1] };
  const titles = many ? spots.map((s) => ({ at: new THREE.Vector3(s.x, s.top + 3, 0), text: labels[s.name] })) : [];
  const view: View<string> = {
    scene,
    frame: whole,
    spin: true,
    pick: () => null,
    labels: () => titles,
    update: (focus) => {
      const spot = many && spots.find((s) => s.name === focus);
      view.frame = spot ? { target: [spot.x, 26, 0], width: 70, height: 72, from: [0.2, 0.26, 1] } : whole;
    },
    tick: (() => {
      let time = 0;
      return (seconds: number) => {
        time += seconds;
        if (seconds < 1) motions.forEach((move) => move(time));
        return seconds < 1 && motions.length > 0;
      };
    })(),
  };
  return view;
}
