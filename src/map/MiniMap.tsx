import data from "../data/map.json";
import { t, place } from "../i18n";

function box(paths: string[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of paths.join(" ").match(/-?[\d.]+,-?[\d.]+/g) ?? []) {
    const [x, y] = c.split(",").map(Number);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const size = Math.max(x1 - x0, (y1 - y0) * 1.25, 12) * 1.6;
  return [(x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size * 0.4, size, size * 0.8];
}

export function MiniMap({ zones }: { zones: string[] }) {
  const own = data.regions.filter((r) => zones.includes(r.name));
  const view = box(own.map((r) => r.path));
  return (
    <svg className="miniMap" viewBox={view.join(" ")} role="img" aria-label={t("{name} xəritədə", { name: place(zones[0] ?? "") })}>
      {[...data.regions.filter((r) => !zones.includes(r.name)), ...own].map((r) => (
        <path
          key={r.name}
          d={r.path}
          fillRule={zones.includes(r.name) ? "nonzero" : "evenodd"}
          vectorEffect="non-scaling-stroke"
          className={zones.includes(r.name) ? "own" : ""}
        />
      ))}
    </svg>
  );
}
