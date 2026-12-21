import { useState } from "react";
import outlines from "../data/baku.json";
import { t, place } from "../i18n";
import { fmt } from "../model";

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
  return (
    <div className="bakuPane">
      <div>
        <div className="row">
          <b>
            {names.includes(active)
              ? place(active) + " · " + fmt(values[active])
              : t("Əhali")}
          </b>
          <button className="chip" onClick={() => zoom(!center)}>
            {center ? t("Bütün rayonlar") : t("Şəhər mərkəzi")}
          </button>
        </div>
        <svg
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
        </svg>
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
