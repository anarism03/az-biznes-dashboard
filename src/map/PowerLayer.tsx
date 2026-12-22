import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Flame, Waves, Sun, Wind, Zap, X } from "lucide-react";
import { GeoView } from "../GeoView";
import { place, t, td, tk } from "../i18n";
import { fmt } from "../model";
import { CountUp } from "../shared/CountUp";
import { replaceFilters } from "../shared/address";
import plants from "../data/power.json";
import map from "../data/map.json";
import { capacity, fuelNames, fuels, markers, type Plant } from "./power";
import type { Pin } from "../three/support";
import "../styles/power.css";

const PIN_STEP = 0.45;

const zones = map.regions.map((r) => ({
  name: r.name,
  paths: [r.path],
  value: 0,
}));
const icons: Record<string, typeof Zap> = {
  gas: Flame,
  hydro: Waves,
  solar: Sun,
  wind: Wind,
  other: Zap,
};
const events: Record<string, string> = {
  commissioned: tk("İstismara verilib"),
  first: tk("İlk blok"),
  completion: tk("Tikinti başa çatıb"),
  reopened: tk("Bərpadan sonra açılıb"),
};
const power = (n: number) => fmt(n, 3) + " MW";
const sourceDate = plants[0].sourceDate;
const label = (p: Plant) =>
  [
    p.name,
    power(p.mw),
    t(events[p.event]) + " · " + p.year,
    t("Energetika Nazirliyi"),
  ].join(" · ");
const color = (fuel: string) => "var(--" + fuel + ")";
const groups = fuels.map((type) => {
  const rows = plants.filter((p) => p.type === type);
  return { type, count: rows.length, mw: capacity(rows) };
});
const total = capacity(plants);
// Ministry national total on the same 2026-04-02 sheet as the station ratings.
const nationalMW = 9973.1;

function PlantInfo({ plant: p, close }: { plant: Plant; close: () => void }) {
  return (
    <div className="plantInfo" aria-live="polite">
      <div className="row">
        <strong>
          {p.name} · {power(p.mw)}
        </strong>
        <button aria-label={t("Bağla")} onClick={close}>
          <X />
        </button>
      </div>
      <div>
        {place(p.district)} · {td(fuelNames[p.type])} ·{" "}
        <a href={p.yearSource} target="_blank" rel="noreferrer">
          {t(events[p.event])} · {p.year} ↗
        </a>
      </div>
      {p.secondSite && (
        <small>
          {t(
            "İki layihə nöqtəsi bir stansiyaya aiddir. Güc bir dəfə hesablanır.",
          )}
        </small>
      )}
      {p.district === "Mingəçevir" && p.type === "gas" && (
        <small>
          {t(
            "Ortaq ərazi. 7-ci və 8-ci bloklar yalnız 8 Noyabr İES-in gücünə daxildir.",
          )}
        </small>
      )}
      <div className="plantLinks">
        <a href={p.source} target="_blank" rel="noreferrer">
          {t("Rəsmi mənbə")} · {t("Energetika Nazirliyi")} ↗
        </a>
        {[p, ...(p.secondSite ? [p.secondSite] : [])].map((site) => (
          <a
            key={site.locationSource}
            href={site.locationSource}
            target="_blank"
            rel="noreferrer"
          >
            {p.secondSite ? "ACWA" : "OSM"} · {site.lat}, {site.lon} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

export function PowerLayer({
  full,
  open,
}: {
  full: boolean;
  open: () => void;
}) {
  const params = new URLSearchParams(full ? location.search : "");
  const initial = params.get("fuel") ?? "";
  const [fuel, setFuel] = useState(fuels.includes(initial) ? initial : "");
  const rows = useMemo(
    () => plants.filter((p) => !fuel || p.type === fuel),
    [fuel],
  );
  const obstacles = useCallback(
    (step: number, scale: number) =>
      markers(rows, step).map(({ cx, cy, r, plant }) => ({
        x: cx * step,
        y: cy * step,
        r: (r + 2) * step * scale,
        text: plant.name,
      })),
    [rows],
  );
  const pins3d = useMemo<Pin[]>(() => {
    const most = Math.max(...plants.map((p) => p.mw));
    return markers(rows, PIN_STEP).map(({ plant, cx, cy }) => ({
      id: plant.id,
      x: cx * PIN_STEP,
      y: cy * PIN_STEP,
      color: "--" + plant.type,
      shape: "column",
      size: plant.mw / most,
      title: plant.name,
      text: power(plant.mw) + " · " + td(fuelNames[plant.type]),
    }));
  }, [rows]);
  const [selected, select] = useState(() =>
    rows.find((p) => p.id === params.get("plant")),
  );
  const [hover, highlight] = useState<Plant>();
  const [target, fly] = useState<{ x: number; y: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const active = hover ?? selected;
  useEffect(() => {
    if (!full) return;
    const url = new URL(location.href);
    if (fuel) url.searchParams.set("fuel", fuel);
    else url.searchParams.delete("fuel");
    if (selected) url.searchParams.set("plant", selected.id);
    else url.searchParams.delete("plant");
    replaceFilters(url);
  }, [fuel, selected, full]);
  function choose(p?: Plant) {
    highlight(undefined);
    select(p);
    if (p) {
      fly({ x: p.lon, y: p.lat });
      mapRef.current?.scrollIntoView({ block: "nearest" });
    }
  }
  const title = t("Quraşdırılmış güc");
  const shownMW = capacity(rows);
  return (
    <div className={"powerLayer" + (full ? " fullPower" : "")}>
      <div
        className="plantFilters"
        role="group"
        aria-label={t("Stansiya növü")}
      >
        {["", ...fuels].map((type) => {
          const Icon = icons[type] ?? Zap;
          return (
            <button
              key={type}
              data-fuel={type}
              aria-pressed={fuel === type}
              onClick={() => {
                setFuel(type);
                select(undefined);
                highlight(undefined);
                fly(null);
              }}
            >
              <Icon style={{ color: type ? color(type) : "var(--blue)" }} />
              <span>{type ? td(fuelNames[type]) : t("Hamısı")}</span>
              <small>
                {type
                  ? groups.find((g) => g.type === type)?.count
                  : plants.length}
              </small>
            </button>
          );
        })}
      </div>
      <div className="powerGrid">
        <div ref={mapRef}>
          <GeoView
            key={fuel}
            vehicle={false}
            zones={zones}
            selected=""
            pick={() => {}}
            full={false}
            target={target}
            thematic={{
              total: shownMW,
              name: title,
              thresholds: [],
              unit: "MW",
              caption: t("Mənbə tarixi") + " · " + sourceDate,
            }}
            pins={pins3d}
            pinned={selected?.id}
            onPin={(id) => choose(rows.find((p) => p.id === id))}
            readout={(solid) => (
              <div className="powerTip" role="status">
                {active ? (
                  <>
                    <strong>
                      {active.name} · {power(active.mw)}
                    </strong>
                    <small>
                      {t(events[active.event])} · {active.year} ·{" "}
                      {t("Energetika Nazirliyi")}
                    </small>
                  </>
                ) : (
                  <>
                    <strong>
                      {title} · {power(shownMW)}
                    </strong>
                    <small>{solid ? t("Sütunun hündürlüyü gücü göstərir") : t("Dairənin ölçüsü gücü göstərir")}</small>
                  </>
                )}
              </div>
            )}
            overlayObstacles={obstacles}
            overlay={(s, zoom) => {
              const pins = markers(rows, s);
              return (
                <>
                  {zoom < 1.8 && (
                    <g className="plantCities" pointerEvents="none">
                      {[
                        ["Bakı", 381, 181],
                        ["Gəncə", 118, 137],
                        ["Şəki", 178, 65],
                        ["Mingəçevir", 164, 90],
                        ["Naxçıvan", 61, 287],
                        ["Lənkəran", 283, 305],
                        ["Xəzər dənizi", 354, 239],
                      ].map(([name, x, y]) => (
                        <text
                          key={name}
                          x={x}
                          y={y}
                          fontSize={12 * s}
                          textAnchor="middle"
                        >
                          {name === "Xəzər dənizi"
                            ? t("Xəzər dənizi")
                            : place(String(name))}
                        </text>
                      ))}
                    </g>
                  )}
                  <g transform={"scale(" + s + ")"}>
                    {pins.map(({ key, x, y, cx, cy, r }) =>
                      Math.hypot(cx - x, cy - y) > r ? (
                        <g key={key} pointerEvents="none">
                          <line
                            x1={x}
                            x2={cx}
                            y1={y}
                            y2={cy}
                            stroke="var(--map-text)"
                          />
                          <circle
                            cx={x}
                            cy={y}
                            r="1.8"
                            fill="var(--map-text)"
                          />
                        </g>
                      ) : null,
                    )}
                    {pins.map(({ plant: p, key, cx, cy, r }) => (
                      <g
                        key={key}
                        transform={"translate(" + cx + " " + cy + ")"}
                        role="button"
                        tabIndex={0}
                        className={"plantPin" + (active === p ? " active" : "")}
                        data-id={p.id}
                        aria-label={label(p)}
                        aria-pressed={selected === p}
                        onMouseEnter={() => highlight(p)}
                        onMouseLeave={() => highlight(undefined)}
                        onFocus={() => highlight(p)}
                        onBlur={() => highlight(undefined)}
                        onClick={() => select(p)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            select(p);
                          }
                        }}
                      >
                        <circle
                          r={r + 2}
                          fill="transparent"
                          stroke={active === p ? "var(--map-text)" : "none"}
                          strokeWidth="1.4"
                        />
                        <circle
                          className="plantDot"
                          r={r}
                          fill={color(p.type)}
                          stroke="white"
                          strokeWidth="1.6"
                        />
                        {p.secondSite && (
                          <circle r={r / 2} fill="var(--card)" />
                        )}
                      </g>
                    ))}
                  </g>
                </>
              );
            }}
          />
          <select
            aria-label={t("Stansiya seçin")}
            value={selected?.id ?? ""}
            onChange={(e) => choose(rows.find((p) => p.id === e.target.value))}
          >
            <option value="">{t("Stansiya seçin")}</option>
            {rows.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {power(p.mw)}
              </option>
            ))}
          </select>
          {selected && <PlantInfo plant={selected} close={() => choose()} />}
          {!full && (
            <button className="link" onClick={open}>
              {t("Xəritəni aç")}
              <ArrowUpRight />
            </button>
          )}
        </div>
        {full && (
          <div className="plantPanel">
            <div className="plantTotal">
              <span>
                {t("Xəritədəki stansiyalar")} · {rows.length}
              </span>
              <strong>
                <CountUp value={power(shownMW)} />
              </strong>
              <small>
                {title} · {sourceDate}
              </small>
              <small>
                {t("Ölkə üzrə {total} gücün {share}%-i", {
                  total: power(nationalMW),
                  share: fmt((shownMW * 100) / nationalMW, 1),
                })}
              </small>
            </div>
            <h3>{t("Xəritədəki ümumi gücdə pay")}</h3>
            <div className="plantBar">
              {groups.map((g) => (
                <i
                  key={g.type}
                  style={{
                    background: color(g.type),
                    width: (g.mw / total) * 100 + "%",
                  }}
                />
              ))}
            </div>
            <div className="plantShares">
              {groups.map((g) => (
                <div key={g.type}>
                  <i style={{ background: color(g.type) }} />
                  <span>{td(fuelNames[g.type])}</span>
                  <CountUp value={power(g.mw)} />
                  <b>
                    <CountUp value={fmt((g.mw * 100) / total, 1) + "%"} />
                  </b>
                </div>
              ))}
            </div>
            <h3>{t("Gücə görə sıralama")}</h3>
            <div className="plantRanks">
              {rows.slice(0, 10).map((p, i) => (
                <button
                  key={p.id}
                  aria-pressed={selected === p}
                  onClick={() => choose(p)}
                >
                  <small>{i + 1}</small>
                  <i style={{ background: color(p.type) }} />
                  {p.name}
                  <b>
                    <CountUp value={power(p.mw)} />
                  </b>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="osmNote">
        {t(
          "Yalnız xəritədəki stansiyalar hesablanır. Anlıq istehsal məlumatı yoxdur.",
        )}{" "}
        <a href={plants[0].source} target="_blank" rel="noreferrer">
          {t("Energetika Nazirliyi")} ↗
        </a>{" "}
        ·{" "}
        <a
          href="https://datasets.wri.org/dataset/globalpowerplantdatabase"
          target="_blank"
          rel="noreferrer"
        >
          WRI ↗
        </a>
      </p>
    </div>
  );
}
