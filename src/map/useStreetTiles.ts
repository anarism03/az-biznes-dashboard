import { useEffect, useState, type RefObject } from "react";
import type { Box } from "../shared/useMapCamera";
import { tileLevel, tilesIn, type Tile } from "./geo";

const SETTLE_MS = 160;

export function useStreetTiles(svg: RefObject<SVGSVGElement | null>, box: Box, on: boolean): Tile[] {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [size, setSize] = useState("");

  useEffect(() => {
    const el = svg.current;
    if (!el || !on) return;
    const observer = new ResizeObserver(() => setSize(el.clientWidth + "x" + el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [svg, on]);

  useEffect(() => {
    if (!on) {
      setTiles([]);
      return;
    }
    const timer = setTimeout(() => {
      const el = svg.current;
      const ctm = el?.getScreenCTM();
      if (!el || !ctm) return;
      const rect = el.getBoundingClientRect();
      const view = {
        x: (rect.left - ctm.e) / ctm.a,
        y: (rect.top - ctm.f) / ctm.d,
        w: rect.width / ctm.a,
        h: rect.height / ctm.d,
      };
      const z = tileLevel(ctm.a);
      setTiles([...tilesIn(view, z - 2), ...tilesIn(view, z)]);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [svg, on, size, box.x, box.y, box.w, box.h]);

  return tiles;
}
