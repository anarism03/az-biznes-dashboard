import { useCallback, useEffect, useRef, useState } from "react";
import { motionAllowed } from "./motion";

export type Box = { x: number; y: number; w: number; h: number };

const MAX_ZOOM = 1000;
const parse = (v: string): Box => {
  const [x, y, w, h] = v.split(/[\s,]+/).map(Number);
  return { x, y, w, h };
};
export const boxString = (b: Box) => [b.x, b.y, b.w, b.h].map((n) => +n.toFixed(6)).join(" ");

/**
 * Pan and zoom for an SVG map through its viewBox: mouse wheel and pinch zoom
 * around the pointer, drag to pan, double click to zoom in, keyboard + − 0 and arrows.
 * Strokes stay crisp because paths use non-scaling-stroke.
 */
export function useMapCamera(baseView: string) {
  const base = useRef(parse(baseView));
  base.current = parse(baseView);
  const [box, setBox] = useState<Box>(base.current);
  const boxRef = useRef(box);
  boxRef.current = box;
  const svg = useRef<SVGSVGElement>(null);
  const anim = useRef(0);
  const moved = useRef(false);

  const clamp = useCallback((b: Box): Box => {
    const B = base.current;
    const w = Math.min(B.w, Math.max(B.w / MAX_ZOOM, b.w));
    const h = (w * B.h) / B.w;
    // Keep at least a third of the view over the map.
    const x = Math.min(B.x + B.w - w / 3, Math.max(B.x - (w * 2) / 3, b.x));
    const y = Math.min(B.y + B.h - h / 3, Math.max(B.y - (h * 2) / 3, b.y));
    return w >= B.w ? { ...B } : { x, y, w, h };
  }, []);

  const set = useCallback((b: Box) => {
    cancelAnimationFrame(anim.current);
    setBox(clamp(b));
  }, [clamp]);

  /** Animated move, used by buttons, double click and "fly to region". */
  const fly = useCallback(
    (target: Box) => {
      cancelAnimationFrame(anim.current);
      const to = clamp(target);
      if (!motionAllowed()) return setBox(to);
      const from = boxRef.current;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / 420);
        const e = 1 - Math.pow(1 - p, 3);
        setBox({
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          w: from.w + (to.w - from.w) * e,
          h: from.h + (to.h - from.h) * e,
        });
        if (p < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [clamp],
  );

  /** Screen point → map coordinates. */
  const toMap = (clientX: number, clientY: number) => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y, scale: ctm.a };
  };

  const zoomAround = useCallback(
    (factor: number, px?: number, py?: number, animate = false) => {
      const b = boxRef.current;
      const cx = px ?? b.x + b.w / 2,
        cy = py ?? b.y + b.h / 2;
      const next = {
        x: cx - (cx - b.x) / factor,
        y: cy - (cy - b.y) / factor,
        w: b.w / factor,
        h: b.h / factor,
      };
      (animate ? fly : set)(next);
    },
    [fly, set],
  );

  // Wheel needs a non-passive listener so the page does not scroll while zooming.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const b = boxRef.current,
        B = base.current;
      const zoomingOut = e.deltaY > 0;
      // At full extent, scrolling down moves the page as usual.
      if (zoomingOut && b.w >= B.w - 0.01) return;
      if (!zoomingOut && b.w <= (B.w / MAX_ZOOM) * 1.001) return;
      e.preventDefault();
      const p = toMap(e.clientX, e.clientY);
      const delta = Math.max(-60, Math.min(60, e.deltaMode ? e.deltaY * 16 : e.deltaY));
      zoomAround(Math.exp(-delta * 0.0045), p?.x, p?.y);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAround]);

  // Drag to pan, two fingers to pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; startX: number; startY: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = false;
    gesture.current = { dist: 0, startX: e.clientX, startY: e.clientY };
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current.dist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !gesture.current) return;
    const g = gesture.current;
    if (!moved.current && Math.hypot(e.clientX - g.startX, e.clientY - g.startY) < 5 && pointers.current.size === 1) return;
    if (!moved.current) {
      moved.current = true;
      svg.current?.setPointerCapture(e.pointerId);
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ctm = svg.current?.getScreenCTM();
    if (!ctm) return;
    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.dist) {
        const mid = toMap((a.x + b.x) / 2, (a.y + b.y) / 2);
        zoomAround(dist / g.dist, mid?.x, mid?.y);
      }
      g.dist = dist;
      return;
    }
    const b = boxRef.current;
    if (b.w >= base.current.w - 0.01) return; // nothing to pan at full extent
    set({ ...b, x: b.x - (e.clientX - prev.x) / ctm.a, y: b.y - (e.clientY - prev.y) / ctm.d });
  };
  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2 && gesture.current) gesture.current.dist = 0;
  };
  /** A click that ended a drag must not select a region. */
  const onClickCapture = (e: React.MouseEvent) => {
    if (moved.current) {
      e.stopPropagation();
      e.preventDefault();
      moved.current = false;
    }
  };
  const onDoubleClick = (e: React.MouseEvent) => {
    const p = toMap(e.clientX, e.clientY);
    zoomAround(e.shiftKey ? 0.5 : 2, p?.x, p?.y, true);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const b = boxRef.current;
    const step = b.w * 0.12;
    const keys: Record<string, () => void> = {
      "+": () => zoomAround(1.5, undefined, undefined, true),
      "=": () => zoomAround(1.5, undefined, undefined, true),
      "-": () => zoomAround(1 / 1.5, undefined, undefined, true),
      "0": () => fly(base.current),
      ArrowLeft: () => set({ ...b, x: b.x - step }),
      ArrowRight: () => set({ ...b, x: b.x + step }),
      ArrowUp: () => set({ ...b, y: b.y - step }),
      ArrowDown: () => set({ ...b, y: b.y + step }),
    };
    const run = keys[e.key];
    if (!run || (e.key.startsWith("Arrow") && b.w >= base.current.w - 0.01)) return;
    e.preventDefault();
    run();
  };

  const zoom = base.current.w / box.w;
  return {
    view: boxString(box),
    box,
    zoom,
    zoomed: zoom > 1.02,
    svg,
    fly: (view: string) => fly(parse(view)),
    reset: () => fly(base.current),
    zoomIn: () => zoomAround(1.6, undefined, undefined, true),
    zoomOut: () => zoomAround(1 / 1.6, undefined, undefined, true),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
      onDoubleClick,
      onKeyDown,
    },
  };
}
