import { useContext, useLayoutEffect, useRef } from "react";
import { Reload } from "../feeds";
import { getLang } from "../i18n";
import { afterIntro, motionAllowed } from "./motion";

type Parsed = { before: string; n: number; dec: number; after: string };

/** Finds the first number in an already formatted string, in the current language's notation. */
export function parseNumber(text: string): Parsed | null {
  const en = getLang() === "en";
  const re = en
    ? /-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/
    : /-?\d{1,3}(?:[ \u00a0]\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/;
  const m = re.exec(text);
  if (!m) return null;
  const raw = m[0];
  const [int, frac = ""] = en ? raw.split(".") : raw.split(",");
  const n = Number(int.replace(/[^\d-]/g, "") + (frac ? "." + frac : ""));
  if (!Number.isFinite(n)) return null;
  return {
    before: text.slice(0, m.index),
    n,
    dec: frac.length,
    after: text.slice(m.index + raw.length),
  };
}

export function formatNumber(n: number, dec: number) {
  const opts = { minimumFractionDigits: dec, maximumFractionDigits: dec };
  if (getLang() === "en") return n.toLocaleString("en-GB", opts);
  return n.toLocaleString("de-DE", opts).replace(/\.(?=\d{3}(?:\D|$))/g, " ");
}

const DURATION = 950;

/**
 * Shows a formatted number that counts up from zero the first time it is seen,
 * from the previous value when it changes, and from zero again after a manual refresh.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);
  const reload = useContext(Reload);
  const lastReload = useRef(reload);

  useLayoutEffect(() => {
    const el = ref.current!;
    const target = parseNumber(value);
    if (!target || !motionAllowed()) {
      el.textContent = value;
      shown.current = target?.n ?? null;
      return;
    }
    const restarted = lastReload.current !== reload;
    lastReload.current = reload;
    const from = restarted ? 0 : (shown.current ?? 0);
    if (from === target.n) {
      el.textContent = value;
      return;
    }
    const paint = (x: number) =>
      (el.textContent =
        target.before + formatNumber(x, target.dec) + target.after);
    paint(from);

    let raf = 0;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / DURATION));
        const x = from + (target.n - from) * (1 - Math.pow(1 - p, 4));
        shown.current = x;
        if (p < 1) {
          paint(x);
          raf = requestAnimationFrame(step);
        } else {
          shown.current = target.n;
          el.textContent = value;
        }
      };
      raf = requestAnimationFrame(step);
    };

    // The first count waits until the number is on screen.
    let io: IntersectionObserver | undefined;
    if (shown.current == null && "IntersectionObserver" in window) {
      io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io!.disconnect();
        afterIntro(run);
      });
      io.observe(el);
    } else run();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [value, reload]);

  // Text is written by the effect so React never fights the animation over the text node.
  return (
    <>
      <span ref={ref} className="count" />
      <span className="countFinal">{value}</span>
    </>
  );
}
