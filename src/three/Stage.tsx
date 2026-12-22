import { useEffect, useRef, type Ref, useImperativeHandle } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { motionAllowed } from "../shared/motion";
import { dispose, ease, look, type Look, type View } from "./kit";
import type { StageHandle } from "./support";
import "./three.css";

const FOV = 32;
const CLICK_PX = 6;
const SHARP = 1.75;
const SOFTEST = 0.75;
const SLOW_MS = 24;
const SAMPLE = 24;
const SHADOW_MS = 60;

type Engine<Data> = { zoom: (factor: number) => void; reset: () => void; update: (data: Data) => void };

export function Stage<Data>({
  id,
  create,
  data,
  label,
  pick,
  fail,
  still = false,
  handle,
}: {
  id: string;
  create: (style: Look, resolve: (color: string) => string) => View<Data>;
  data: Data;
  label: string;
  pick?: (id: string) => void;
  fail?: () => void;
  still?: boolean;
  handle?: Ref<StageHandle>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine<Data> | null>(null);
  const latest = useRef({ create, data, pick, fail });
  latest.current = { create, data, pick, fail };

  useImperativeHandle(handle, () => ({
    zoom: (factor) => engine.current?.zoom(factor),
    reset: () => engine.current?.reset(),
  }));

  useEffect(() => {
    const el = host.current!;
    const canvas = el.querySelector("canvas")!;
    const names = el.querySelector<HTMLElement>(".stageNames")!;
    const tip = el.querySelector<HTMLElement>(".stageTip")!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      latest.current.fail?.();
      return;
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const moving = motionAllowed();
    const app = el.closest(".app") ?? document.documentElement;
    const isDark = () => app.classList.contains("dark");
    const resolve = (color: string) => (color.startsWith("--") ? getComputedStyle(el).getPropertyValue(color).trim() : color);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1000);
    const orbit = new OrbitControls(camera, canvas);
    orbit.enableDamping = moving;
    orbit.dampingFactor = 0.08;
    orbit.maxPolarAngle = 1.45;
    orbit.autoRotateSpeed = 0.8;
    canvas.style.touchAction = "pan-y";

    let view: View<Data>;
    let dark = isDark();
    let frame = 0,
      last = 0,
      visible = false,
      dirty = true,
      drawing = false,
      looking = false,
      stale = false,
      shaded = 0,
      ratio = Math.min(devicePixelRatio, SHARP),
      spent = 0,
      frames = 0;
    let width = 0,
      height = 0;
    const sizesOf = new WeakMap<HTMLElement, { text: string; w: number; h: number }>();
    let flight: { from: THREE.Vector3; to: THREE.Vector3; aim: THREE.Vector3; end: THREE.Vector3; t: number } | null = null;
    let pointer: { x: number; y: number } | null = null;
    let pressed: { x: number; y: number } | null = null;
    const ray = new THREE.Raycaster();
    const spot = new THREE.Vector3();

    const wake = () => {
      dirty = true;
      if (!frame && !drawing && visible) {
        last = performance.now();
        spent = frames = 0;
        frame = requestAnimationFrame(draw);
      }
    };
    const home = () => {
      const { target, width: wide, height: tall, from } = view.frame;
      const half = Math.tan((FOV * Math.PI) / 360);
      const distance = Math.max(wide / 2 / (half * camera.aspect), tall / 2 / half);
      const aim = new THREE.Vector3(...target);
      return { aim, position: new THREE.Vector3(...from).normalize().multiplyScalar(distance).add(aim), distance };
    };
    const goHome = (jump: boolean) => {
      const { aim, position, distance } = home();
      camera.near = distance / 60;
      camera.far = distance * 8;
      camera.updateProjectionMatrix();
      orbit.minDistance = distance * 0.12;
      orbit.maxDistance = distance * 1.8;
      if (jump || !moving) {
        camera.position.copy(position);
        orbit.target.copy(aim);
        orbit.update();
      } else flight = { from: camera.position.clone(), to: position, aim: orbit.target.clone(), end: aim, t: 0 };
      wake();
    };
    const zoom = (factor: number) => {
      const offset = camera.position.clone().sub(orbit.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance));
      const to = offset.add(orbit.target);
      if (moving) flight = { from: camera.position.clone(), to, aim: orbit.target.clone(), end: orbit.target.clone(), t: 0 };
      else camera.position.copy(to);
      wake();
    };
    const under = (at: { x: number; y: number }) => {
      ray.setFromCamera(new THREE.Vector2((at.x / width) * 2 - 1, 1 - (at.y / height) * 2), camera);
      return view.pick(ray);
    };
    const hover = () => {
      looking = false;
      const hit = pointer && !pressed ? under(pointer) : null;
      tip.hidden = !hit;
      canvas.classList.toggle("pointing", !!hit && !!latest.current.pick);
      if (!hit || !pointer) return;
      tip.children[0].textContent = hit.title;
      tip.children[1].textContent = hit.text;
      const x = Math.min(pointer.x + 14, width - tip.offsetWidth - 8),
        y = Math.max(8, pointer.y - tip.offsetHeight - 12);
      tip.style.transform = `translate(${x}px,${y}px)`;
    };
    const writeNames = () => {
      const list = view.labels();
      const taken: { x: number; y: number; w: number }[] = [];
      while (names.children.length < list.length) names.append(document.createElement("span"));
      while (names.children.length > list.length) names.lastElementChild!.remove();
      list.forEach(({ at, text }, i) => {
        const node = names.children[i] as HTMLElement;
        let size = sizesOf.get(node);
        if (size?.text !== text) {
          node.textContent = text;
          size = { text, w: node.offsetWidth / 2 + 3, h: node.offsetHeight + 3 };
          sizesOf.set(node, size);
        }
        const { w, h } = size!;
        spot.copy(at).project(camera);
        const x = (spot.x * 0.5 + 0.5) * width,
          y = (0.5 - spot.y * 0.5) * height;
        const hidden =
          spot.z > 1 ||
          x < w ||
          x > width - w ||
          y < h ||
          y > height ||
          taken.some((o) => Math.abs(o.x - x) < o.w + w && Math.abs(o.y - y) < h);
        node.style.visibility = hidden ? "hidden" : "visible";
        if (!hidden) taken.push({ x, y, w });
        node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`;
      });
    };
    const soften = (gap: number) => {
      spent += Math.min(gap, SLOW_MS * 4);
      if (++frames < SAMPLE) return;
      const slow = spent / frames > SLOW_MS;
      spent = frames = 0;
      if (!slow || ratio <= SOFTEST) return;
      ratio = Math.max(SOFTEST, ratio * 0.75);
      renderer.setPixelRatio(ratio);
    };
    function draw(now: number) {
      frame = 0;
      drawing = true;
      const gap = now - last;
      soften(gap);
      const seconds = Math.min(0.05, Math.max(0, gap / 1000));
      last = now;
      if (flight) {
        flight.t = Math.min(1, flight.t + seconds / 0.7);
        camera.position.lerpVectors(flight.from, flight.to, ease(flight.t));
        orbit.target.lerpVectors(flight.aim, flight.end, ease(flight.t));
        if (flight.t === 1) flight = null;
        dirty = true;
      }
      if (orbit.update(seconds)) dirty = true;
      if (view.tick(moving ? seconds : 1)) dirty = stale = true;
      if (stale && now - shaded > SHADOW_MS) {
        stale = false;
        shaded = now;
        dirty = renderer.shadowMap.needsUpdate = true;
      }
      const rendered = dirty;
      if (dirty) {
        dirty = false;
        renderer.render(view.scene, camera);
        writeNames();
        if (looking) hover();
      }
      if ((rendered || stale) && visible) frame = requestAnimationFrame(draw);
      drawing = false;
    }
    const build = () => {
      if (view) dispose(view.scene);
      view = latest.current.create(look(dark), resolve);
      view.update(latest.current.data);
      renderer.shadowMap.needsUpdate = true;
      orbit.autoRotate = moving && !!view.spin;
      wake();
    };
    const resize = () => {
      const first = !width;
      width = el.clientWidth;
      height = el.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (first) goHome(true);
      wake();
    };
    const place = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const move = (e: PointerEvent) => {
      pointer = e.pointerType === "touch" ? null : place(e);
      looking = !pressed;
      wake();
    };
    const leave = () => {
      pointer = null;
      looking = true;
      wake();
    };
    const down = (e: PointerEvent) => {
      pressed = place(e);
      tip.hidden = true;
      orbit.autoRotate = false;
      flight = null;
    };
    const up = (e: PointerEvent) => {
      const at = place(e);
      if (pressed && Math.hypot(at.x - pressed.x, at.y - pressed.y) < CLICK_PX) {
        const hit = under(at);
        if (hit) latest.current.pick?.(hit.id);
      }
      pressed = null;
      wake();
    };
    const cancel = () => (pressed = null);
    const turn = (angle: number) => {
      const offset = camera.position.clone().sub(orbit.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      camera.position.copy(orbit.target).add(offset);
      wake();
    };
    const key = (e: KeyboardEvent) => {
      const act: Record<string, () => void> = {
        ArrowLeft: () => turn(-0.2),
        ArrowRight: () => turn(0.2),
        "+": () => zoom(0.75),
        "=": () => zoom(0.75),
        "-": () => zoom(1.33),
        "0": () => goHome(false),
      };
      if (!act[e.key]) return;
      e.preventDefault();
      orbit.autoRotate = false;
      act[e.key]();
    };

    build();
    engine.current = {
      zoom,
      reset: () => goHome(false),
      update: (next) => {
        const { frame: before } = view;
        view.update(next);
        renderer.shadowMap.needsUpdate = true;
        if (view.frame !== before) {
          orbit.autoRotate = false;
          goHome(false);
        }
        wake();
      },
    };
    orbit.addEventListener("change", wake);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("keydown", key);
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(el);
    const theme = new MutationObserver(() => {
      if (dark === isDark()) return;
      dark = isDark();
      build();
    });
    theme.observe(app, { attributes: true, attributeFilter: ["class"] });
    resize();

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      theme.disconnect();
      orbit.dispose();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("keydown", key);
      dispose(view.scene);
      renderer.dispose();
      engine.current = null;
    };
  }, [id]);

  useEffect(() => {
    engine.current?.update(data);
  }, [data]);

  return (
    <div ref={host} className={still ? "stage3d still" : "stage3d"} key={id}>
      <canvas tabIndex={still ? -1 : 0} role="img" aria-label={label} />
      <div className="stageNames" aria-hidden />
      <div className="stageTip" hidden>
        <b />
        <span />
      </div>
    </div>
  );
}
