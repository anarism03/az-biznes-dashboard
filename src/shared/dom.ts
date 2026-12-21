/** Brings the main chart into view after a selection (one place instead of four). */
export function focusTrend() {
  const el = document.getElementById("trend");
  if (!el) return;
  el.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });
  el.focus({ preventScroll: true });
}
