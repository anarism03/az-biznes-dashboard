import { useEffect, useState, type RefObject } from "react";
import { getLang } from "../../i18n";
import type { Box } from "../../shared/useMapCamera";
import { tileLevel, tilesIn } from "../geo";
import { loadBorder, type Border } from "./border";
import type { StreetTile } from "./tile";
import { loadTile } from "./source";

const SETTLE_MS = 140;
const MARGIN = 0.12;

export type Street = { tiles: StreetTile[]; border: Border; view: Box; box: Box; scale: number; pixels: number };

export function useStreet(svg: RefObject<SVGSVGElement | null>, box: Box, on: boolean): Street | null {
  const [street, setStreet] = useState<Street | null>(null);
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
      setStreet(null);
      return;
    }
    let live = true;
    const timer = setTimeout(async () => {
      const el = svg.current;
      const ctm = el?.getScreenCTM();
      if (!el || !ctm) return;
      const rect = el.getBoundingClientRect();
      const scale = ctm.a;
      const view = { x: (rect.left - ctm.e) / scale, y: (rect.top - ctm.f) / scale, w: rect.width / scale, h: rect.height / scale };
      const wide = { x: view.x - view.w * MARGIN, y: view.y - view.h * MARGIN, w: view.w * (1 + 2 * MARGIN), h: view.h * (1 + 2 * MARGIN) };
      const wanted = tilesIn(wide, tileLevel(scale));
      const [border, results] = await Promise.all([
        loadBorder().catch(() => null),
        Promise.allSettled(wanted.map((tile) => loadTile(tile, getLang()))),
      ]);
      const tiles = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      if (live && border && tiles.length) setStreet({ tiles, border, view, box, scale, pixels: scale * box.w });
    }, SETTLE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [svg, on, size, box.x, box.y, box.w, box.h]);

  return on ? street : null;
}
