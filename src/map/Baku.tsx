import { Suspense, useState } from "react";
import outlines from "../data/baku.json";
import { t, td, place } from "../i18n";
import { fmt } from "../model";
import { usePersistedState } from "../shared/storage";
import { ErrorBoundary } from "../shared/ErrorBoundary";
import { CityStage, ReliefStage } from "../three/lazy";
import { canRender3D, CITIES } from "../three/support";

const MODES = ["2d", "3d", "city"] as const;
type Mode = (typeof MODES)[number];
const GROUND = { center: [400, 430] as [number, number], scale: 0.4, peak: 62, width: 420, height: 330, radius: 230 };

const shade = (level: number) => {
  const mix = (low: number, high: number) => Math.round(low + (high - low) * level);
  return `rgb(${mix(202, 16)}, ${mix(220, 89)}, ${mix(247, 211)})`;
};

export function Baku({
  values,
  active,
  choose,
}: {
  values: Record<string, number>;
  active: string;
  choose: (name: string) => void;
}) {
  const [center, zoom] = useState(false);
  const names = Object.keys(outlines).sort((a, b) => values[b] - values[a]);
  const top = values[names[0]];
  const [saved, setMode] = usePersistedState<Mode>("baku3d", "2d", (v): v is Mode => MODES.some((m) => m === v));
  const mode = canRender3D() ? saved : "2d";
  const titles: Record<Mode, string> = { "2d": "2D", "3d": "3D", city: t("Şəhər 3D") };
  const zones = Object.entries(outlines).map(([name, path]) => ({
    name,
    paths: [path],
    level: values[name] / top,
    color: shade(values[name] / top),
    title: place(name),
    text: fmt(values[name]) + " " + td("nəfər"),
  }));
  return (
    <div className="bakuPane">
      <div className="flat3d">
        <div className="row">
          <b>
            {names.includes(active)
              ? place(active) + " · " + fmt(values[active])
              : t("Əhali")}
          </b>
          {mode === "2d" && (
            <button className="chip" onClick={() => zoom(!center)}>
              {center ? t("Bütün rayonlar") : t("Şəhər mərkəzi")}
            </button>
          )}
          {canRender3D() && (
            <span className="modes" role="group" aria-label={t("Bakının göstərmə rejimi")}>
              {MODES.map((m) => (
                <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>
                  {titles[m]}
                </button>
              ))}
            </span>
          )}
        </div>
        {mode !== "2d" && (
          <ErrorBoundary name="baku3d">
            <Suspense fallback={<div className="stageWait">{t("3D yüklənir…")}</div>}>
              {mode === "city" ? (
                <CityStage city={CITIES[0]} fail={() => setMode("2d")} />
              ) : (
                <ReliefStage zones={zones} selected={active} names={12} ground={GROUND} label={t("Bakının 12 rayonu")} pick={choose} fail={() => setMode("2d")} />
              )}
            </Suspense>
          </ErrorBoundary>
        )}
        {mode === "2d" && <svg
          viewBox={center ? "295 120 215 175" : "0 24 866 782"}
          role="group"
          aria-label={t("Bakının 12 rayonu")}
        >
          {Object.entries(outlines).map(([name, path]) => (
            <path
              key={name}
              d={path}
              fillRule="evenodd"
              fill={active === name ? "#d72f50" : "#1059d3"}
              fillOpacity={
                active === name ? 1 : 0.22 + (0.78 * values[name]) / top
              }
              stroke="white"
              strokeWidth={center ? 1 : 2}
              tabIndex={0}
              role="button"
              aria-pressed={active === name}
              aria-label={place(name) + " · " + fmt(values[name])}
              onClick={() => choose(name)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  choose(name);
                }
              }}
            >
              <title>
                {place(name)} · {fmt(values[name])}
              </title>
            </path>
          ))}
        </svg>}
        <small>© OpenStreetMap · Natural Earth · {t("Mənbə")} DSK</small>
      </div>
      <div className="bakuList">
        {names.map((n) => (
          <button key={n} aria-pressed={active === n} onClick={() => choose(n)}>
            {place(n)}
            <b>{fmt(values[n])}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
