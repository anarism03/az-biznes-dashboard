import { read } from "./storage";

/**
 * Motion helpers shared by the intro screen, scroll reveal and counters.
 * Animation is skipped when the visitor asks for reduced motion and in automated
 * browsers, so tests and screenshots always see final values.
 */
export function motionAllowed() {
  if (typeof window === "undefined") return false;
  // Automated browsers opt in with localStorage.motion = "on".
  if (navigator.webdriver && read("motion") !== "on") return false;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let introOver = false;
const waiting: (() => void)[] = [];
/** Runs once the intro screen has gone, so entrance animations are actually seen. */
export function afterIntro(fn: () => void) {
  if (introOver || !document.getElementById("splash")) fn();
  else waiting.push(fn);
}
function endIntro() {
  introOver = true;
  waiting.splice(0).forEach((fn) => fn());
}

const REVEAL =
  "article > .title, article .panel, article > section, article > .cards > *, article .cards > .panel";

/** Fades content up as it scrolls into view. New page content is picked up automatically. */
export function startReveal(root: HTMLElement) {
  if (!motionAllowed() || !("IntersectionObserver" in window)) return;
  let batch = 0;
  let frame = 0;
  const io = new IntersectionObserver(
    (entries) => {
      const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      shown.forEach((el) => io.unobserve(el));
      afterIntro(() => {
        for (const el of shown) {
          el.style.setProperty("--rv-delay", Math.min(batch++, 7) * 70 + "ms");
          el.classList.add("rv-in");
        }
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => (batch = 0));
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0 },
  );
  const scan = () => {
    root.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
      if (el.classList.contains("rv") || el.parentElement?.closest(".rv")) return;
      el.classList.add("rv");
      io.observe(el);
    });
  };
  new MutationObserver((records) => {
    // CountUp writes text on every frame. Only new elements can require a reveal.
    if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===Node.ELEMENT_NODE))) scan();
  }).observe(root, { childList: true, subtree: true });
  scan();
}

/** Removes the HTML intro screen once the app has painted. */
export function finishIntro() {
  const splash = document.getElementById("splash");
  if (!splash) return endIntro();
  let seen = false;
  try {
    seen = sessionStorage.getItem("intro") === "1";
    sessionStorage.setItem("intro", "1");
  } catch {
    /* storage disabled */
  }
  const animate = motionAllowed() && !seen;
  const wait = animate ? Math.max(0, 1100 - performance.now()) : 0;
  setTimeout(() => {
    if (animate) document.body.classList.add("intro");
    splash.classList.add("out");
    // Content starts moving while the intro fades, then the screen is removed.
    setTimeout(endIntro, animate ? 180 : 0);
    setTimeout(() => splash.remove(), animate ? 520 : 200);
    setTimeout(() => document.body.classList.remove("intro"), 1600);
  }, wait);
}
