import { Suspense } from "react";
import data from "../data/map.json";
import { t, place } from "../i18n";
import { usePersistedState } from "../shared/storage";
import { ErrorBoundary } from "../shared/ErrorBoundary";
import { ReliefStage } from "../three/lazy";
import { canRender3D } from "../three/support";

type Mode = "2d" | "3d";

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
  const [saved, setMode] = usePersistedState<Mode>("mini3d", "2d", (v): v is Mode => v === "2d" || v === "3d");
  const solid = saved === "3d" && canRender3D();
  const [x, y, width, height] = view;
  const label = t("{name} xəritədə", { name: place(zones[0] ?? "") });
  return (
    <div className="flat3d small3d">
      {canRender3D() && (
        <span className="modes" role="group" aria-label={t("Göstərmə rejimi")}>
          {(["2d", "3d"] as const).map((m) => (
            <button key={m} aria-pressed={(m === "3d") === solid} onClick={() => setMode(m)}>
              {m.toUpperCase()}
            </button>
          ))}
        </span>
      )}
      {solid ? (
        <ErrorBoundary name="mini3d">
          <Suspense fallback={<div className="stageWait">{t("3D yüklənir…")}</div>}>
            <ReliefStage
              zones={data.regions.map((r) => ({
                name: r.name,
                paths: [r.path],
                level: zones.includes(r.name) ? 1 : 0,
                color: zones.includes(r.name) ? "--blue" : "--card",
                title: place(r.name),
                text: "",
              }))}
              selected=""
              names={1}
              ground={{ center: [x + width / 2, y + height / 2], scale: 1, peak: width / 9, width: width * 1.05, height: height * 0.95, radius: Math.max(60, width) }}
              label={label}
              fail={() => setMode("2d")}
            />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <svg className="miniMap" viewBox={view.join(" ")} role="img" aria-label={label}>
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
      )}
    </div>
  );
}
