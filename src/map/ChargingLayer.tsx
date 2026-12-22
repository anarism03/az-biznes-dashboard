import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Heart,
  Navigation,
  Phone,
  Search,
  X,
  Zap,
  SlidersHorizontal,
  MapPin,
} from "lucide-react";
import { GeoView } from "../GeoView";
import { t, place } from "../i18n";
import { fmt } from "../model";
import { CountUp } from "../shared/CountUp";
import { replaceFilters } from "../shared/address";
import data from "../data/map.json";
import stations from "../data/charging.json";
import {
  groupStations,
  matches,
  maxPower,
  networks,
  operational,
  plugs,
  regions,
  type Station,
} from "./charging";
import { km, projectX, projectY } from "./geo";
import type { Pin } from "../three/support";
import "../styles/charging.css";

export const availableCount = operational.length;
const zones = data.regions.map((r) => ({
  name: r.name,
  paths: [r.path],
  value: 0,
}));
const cities = [
  ["Bakı", 382, 179],
  ["Quba", 254, 36],
  ["Şəki", 174, 45],
  ["Gəncə", 79, 126],
  ["Naxçıvan", 48, 314],
  ["Lənkəran", 332, 332],
] as const;
const country = { x: 47.63, y: 40.12, width: 442 };
const savedKey = "azerdash.ev.favorites";
const source = "https://github.com/openchargemap/ocm-export/tree/main/data/AZ";
const powers = [22, 50, 60, 100, 120, 150, 200, 300];
const power = (n: number) => fmt(n, 1) + " " + t("kVt");
const route = (i: Station) =>
  "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=" +
  i.lat +
  "," +
  i.lon;
const statusName = (n: number) =>
  n === 50
    ? t("İşlək kimi qeyd edilib")
    : n === 100
      ? t("Fəaliyyətsiz")
      : n === 150
        ? t("Planlaşdırılır")
        : t("Bütün statuslar");
const access = (n: number) =>
  n === 4
    ? t("Qeydiyyat tələb olunur")
    : n === 5
      ? t("Yerində ödəniş")
      : n === 6
        ? t("İşçi və müştərilər üçün")
        : n === 3
          ? t("Öncədən razılaşma ilə")
          : n === 2
            ? t("Məhdud giriş")
            : t("İctimai");
type Position = { lat: number; lon: number };
const pin = (i: Station) => ({ x: i.lon, y: i.lat, width: 2.2 });
function loadSaved(): number[] {
  try {
    const list = JSON.parse(localStorage.getItem(savedKey) || "[]");
    return Array.isArray(list) ? list.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}

export function ChargingLayer({
  full,
  q,
  setQ,
  region,
  setRegion,
  open,
  locate,
}: {
  full: boolean;
  q: string;
  setQ: (s: string) => void;
  region: string;
  setRegion: (s: string) => void;
  open: () => void;
  locate: (found: (p: Position) => void) => ReactNode;
}) {
  const params = new URLSearchParams(full ? location.search : "");
  const initial = stations.find((i) => i.id === Number(params.get("station")));
  const [network, setNetwork] = useState(
    networks.find((n) => n === params.get("network")) || "",
  );
  const [plug, setPlug] = useState(
    plugs.find((n) => n === params.get("plug")) || "",
  );
  const [kw, setKw] = useState(
    powers.find((n) => String(n) === params.get("kw")) || 0,
  );
  const [status, setStatus] = useState(
    [0, 50, 100, 150].find((n) => String(n) === params.get("status")) ??
      initial?.status ??
      50,
  );
  const [saved, save] = useState(loadSaved);
  const [favorites, toggle] = useState(false);
  const [pos, locateAt] = useState<Position>();
  const [selected, select] = useState(initial);
  const [target, fly] = useState(initial ? pin(initial) : undefined);
  const [filters, show] = useState(
    !!(network || plug || kw || region || status !== 50),
  );
  const [limit, more] = useState(15);
  const map = useRef<HTMLDivElement>(null);
  const results = useMemo(
    () =>
      stations
        .filter(
          (i) =>
            matches(i, { q, network, plug, kw, region, status }) &&
            (!favorites || saved.includes(i.id)),
        )
        .sort((a, b) =>
          pos
            ? km(a, pos) - km(b, pos)
            : maxPower(b, plug) - maxPower(a, plug) ||
              a.name.localeCompare(b.name, "az"),
        ),
    [q, network, plug, kw, region, status, pos, favorites, saved],
  );
  const active = selected && results.includes(selected) ? selected : undefined;
  const pins3d = useMemo<Pin[]>(() => {
    const most = Math.max(...stations.map((i) => maxPower(i)));
    return results.map((i) => ({
      id: String(i.id),
      x: projectX(i.lon),
      y: projectY(i.lat),
      color: i.status !== 50 ? "#58657a" : maxPower(i, plug) >= 50 ? "--fast" : "--slow",
      shape: "column",
      size: (maxPower(i, plug) / most) * 0.6,
      title: i.name,
      text: [i.network, power(maxPower(i, plug))].filter(Boolean).join(" · "),
    }));
  }, [results, plug]);
  const fast = results.filter((i) => maxPower(i, plug) >= 50).length;
  useEffect(() => {
    if (!full) return;
    const url = new URL(location.href);
    for (const [k, v] of Object.entries({
      network,
      plug,
      kw: kw || "",
      status: status === 50 ? "" : status,
      station: active?.id || "",
    })) {
      if (v === "") url.searchParams.delete(k);
      else url.searchParams.set(k, String(v));
    }
    replaceFilters(url);
  }, [full, network, plug, kw, status, active]);
  useEffect(() => {
    more(15);
    if (selected && !results.includes(selected)) select(undefined);
    if ((selected && results.includes(selected)) || pos) return;
    if (
      !results.length ||
      (!q && !region && !favorites && !network && !plug && !kw && status === 50)
    ) {
      fly({ ...country });
      return;
    }
    const lats = results.map((i) => i.lat),
      lons = results.map((i) => i.lon);
    const west = Math.min(...lons),
      east = Math.max(...lons),
      north = Math.max(...lats),
      south = Math.min(...lats);
    fly({
      x: (west + east) / 2,
      y: (north + south) / 2,
      width: Math.max(8, (east - west) * 95, (north - south) * 155),
    });
  }, [results]);
  function choose(i: Station) {
    select(i);
    fly(pin(i));
    map.current?.scrollIntoView({ block: "center" });
  }
  function reset() {
    setRegion("");
    setQ("");
    setNetwork("");
    setPlug("");
    setKw(0);
    setStatus(50);
    toggle(false);
    locateAt(undefined);
    select(undefined);
    fly({ ...country });
  }
  function heart(i: Station) {
    const on = saved.includes(i.id);
    return (
      <button
        className="evHeart"
        aria-label={t("Sevimlilər") + " · " + i.name}
        aria-pressed={on}
        onClick={() => {
          const next = on ? saved.filter((n) => n !== i.id) : [...saved, i.id];
          save(next);
          try {
            localStorage.setItem(savedKey, JSON.stringify(next));
          } catch {
            /* Session only. */
          }
        }}
      >
        <Heart fill={on ? "currentColor" : "none"} />
      </button>
    );
  }
  const googleSearch =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      ["EV charging station", q || network, region, "Azərbaycan"]
        .filter(Boolean)
        .join(" "),
    );
  const count = [network, kw, region, plug, status !== 50].filter(
    Boolean,
  ).length;
  return (
    <div className={"evLayer" + (full ? "" : " evMini")}>
      {full && (
        <>
          <div className="evTools">
            <label>
              <Search />
              <input
                type="search"
                aria-label={t("Ad, ünvan və ya operator")}
                placeholder={t("Ad, ünvan və ya operator")}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <button aria-expanded={filters} onClick={() => show(!filters)}>
              <SlidersHorizontal />
              {t("Filtrlər")}
              {count > 0 && " · " + count}
            </button>
            <button
              aria-pressed={favorites}
              aria-label={t("Sevimlilər")}
              onClick={() => toggle(!favorites)}
            >
              <Heart />
              {saved.length}
            </button>
            {locate((p) => {
              locateAt(p);
              fly({ x: p.lon, y: p.lat, width: 22 });
            })}
          </div>
          {filters && (
            <div className="evFilters">
              {(
                [
                  [t("Bütün bölgələr"), region, regions, setRegion],
                  [t("Bütün operatorlar"), network, networks, setNetwork],
                  [t("Bütün konnektorlar"), plug, plugs, setPlug],
                ] as const
              ).map(([label, value, items, set]) => (
                <select
                  key={label}
                  value={value}
                  aria-label={label}
                  onChange={(e) => set(e.target.value)}
                >
                  <option value="">{label}</option>
                  {items.map((n) => (
                    <option value={n} key={n}>
                      {place(n)}
                    </option>
                  ))}
                </select>
              ))}
              <select
                aria-label={t("Minimum güc")}
                value={kw}
                onChange={(e) => setKw(+e.target.value)}
              >
                <option value="0">{t("Minimum güc")}</option>
                {powers.map((n) => (
                  <option key={n} value={n}>
                    ≥ {power(n)}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("Mənbədəki status")}
                value={status}
                onChange={(e) => setStatus(+e.target.value)}
              >
                {[50, 100, 150, 0].map((n) => (
                  <option key={n} value={n}>
                    {statusName(n)}
                  </option>
                ))}
              </select>
              <button className="link" onClick={reset}>
                {t("Sıfırla")}
              </button>
            </div>
          )}
        </>
      )}
      <div className={full ? "evGrid" : ""}>
        <div ref={map} className="evMap">
          <GeoView
            zones={zones}
            vehicle={false}
            full={false}
            selected=""
            pick={() => {}}
            target={target}
            pins={pins3d}
            pinned={active && String(active.id)}
            onPin={(id) => {
              const station = results.find((i) => String(i.id) === id);
              if (!station) return;
              if (full) choose(station);
              else open();
            }}
            pinNote={t("Sütunun hündürlüyü maksimum gücü göstərir")}
            readout={
              <div className="evRead">
                <b>
                  <Zap />
                  {t("{n} məntəqə", { n: results.length })}
                </b>
                <span>
                  ≥ {power(50)} · {fast}
                </span>
              </div>
            }
            overlayObstacles={(step, scale) =>
              results.map((i) => ({
                x: projectX(i.lon),
                y: projectY(i.lat),
                r: 16 * step * scale,
                text: i.name,
              }))
            }
            overlay={(s, zoom, cam, close) => {
              const groups = groupStations(results, cam.box, s);
              return (
                <>
                  {zoom < 1.8 &&
                    cities.map(([name, x, y]) =>
                      groups.some(
                        (g) =>
                          Math.abs(x - g.x) < (name.length * 4 + 14) * s &&
                          Math.abs(y - g.y) < 21 * s,
                      ) ? null : (
                        <text
                          key={name}
                          className="evCity"
                          transform={`translate(${x} ${y}) scale(${s})`}
                        >
                          {place(name)}
                        </text>
                      ),
                    )}
                  {pos && (
                    <circle
                      cx={projectX(pos.lon)}
                      cy={projectY(pos.lat)}
                      r={7 * s}
                      fill="#1765fe"
                      stroke="white"
                      strokeWidth={2 * s}
                    />
                  )}
                  {groups.map((g) => {
                    const i = results[g.items[0]],
                      n = g.items.length,
                      multi = n > 1;
                    const label = multi
                      ? t("{n} məntəqə", { n })
                      : [
                          i.name,
                          i.network,
                          power(maxPower(i, plug)),
                          statusName(i.status),
                        ]
                          .filter(Boolean)
                          .join(" · ");
                    const focused = g.items.some((j) => results[j] === active);
                    const click = () => {
                      if (!multi || zoom >= 999) {
                        close();
                        if (full) choose(i);
                        else open();
                        return;
                      }
                      const w = Math.max(
                        0.442,
                        Math.min(
                          cam.box.w / 2.5,
                          Math.max((g.x1 - g.x0) * 1.65, (g.y1 - g.y0) * 2),
                        ),
                      );
                      cam.fly(
                        [
                          (g.x1 + g.x0 - w) / 2,
                          (g.y1 + g.y0 - w * 0.8) / 2,
                          w,
                          w * 0.8,
                        ].join(" "),
                      );
                    };
                    return (
                      <g
                        key={i.id}
                        className={
                          "evPin " +
                          (multi
                            ? "evGroup"
                            : i.status !== 50
                              ? "evOff"
                              : maxPower(i, plug) >= 50
                                ? "evFast"
                                : "evSlow") +
                          (focused ? " evSelected" : "")
                        }
                        role="button"
                        tabIndex={0}
                        aria-label={label}
                        transform={`translate(${g.x} ${g.y}) scale(${s})`}
                        onClick={click}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            click();
                          }
                        }}
                      >
                        <title>{label}</title>
                        <circle className="evHit" r={15} />
                        <circle r={multi ? (n >= 100 ? 16 : 13) : 11} />
                        {multi ? (
                          <text textAnchor="middle" dominantBaseline="central">
                            {n}
                          </text>
                        ) : (
                          <path fill="white" d="M2 -8L-6 1H-1L-2 8L6 -1H1Z" />
                        )}
                      </g>
                    );
                  })}
                </>
              );
            }}
          />
          <div className="evLegend">
            <span>
              <i />
              {t("Qrup")}
            </span>
            <span>
              <i />≥ {power(50)}
            </span>
            <span>
              <i />
              &lt; {power(50)}
            </span>
            {status !== 50 && (
              <span>
                <i />
                {t("Digər status")}
              </span>
            )}
          </div>
          {active && (
            <div className="evDetail">
              <div className="evHead">
                <strong>{active.name}</strong>
                {heart(active)}
                <button
                  aria-label={t("Bağla")}
                  onClick={() => select(undefined)}
                >
                  <X />
                </button>
              </div>
              <small>
                {[active.network, place(active.region), active.street]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
              <div className="evChips">
                {active.plugs.map((c) => (
                  <span key={c.type}>
                    {[c.type, c.kw ? power(c.kw) : ""]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                ))}
              </div>
              <small>
                {t("{n} şarj nöqtəsi", { n: active.points })} ·{" "}
                {access(active.access)}
              </small>
              <small>
                {statusName(active.status)} ·{" "}
                <a
                  href={
                    "https://openchargemap.org/site/poi/details/" + active.id
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  OCM · {active.date} ↗
                </a>
                {active.source && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={active.source} target="_blank" rel="noreferrer">
                      Charge.az ↗
                    </a>
                  </>
                )}
              </small>
              <div className="evActions">
                {active.status === 50 && (
                  <a href={route(active)} target="_blank" rel="noreferrer">
                    <Navigation />
                    Google Maps
                  </a>
                )}
                {active.phone && (
                  <a href={"tel:" + active.phone.replaceAll(" ", "")}>
                    <Phone />
                    {active.phone}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
        {full && (
          <div className="evSide">
            <div className="evStats">
              {[
                [results.length, t("Məntəqə")],
                [new Set(results.map((i) => i.region)).size, t("Bölgə")],
                [results.reduce((n, i) => n + i.points, 0), t("Şarj nöqtəsi")],
              ].map(([n, title]) => (
                <div key={title}>
                  <strong>
                    <CountUp value={fmt(+n)} />
                  </strong>
                  <small>{title}</small>
                </div>
              ))}
            </div>
            <div className="evSort">
              <b>{pos ? t("Yaxınımda") : t("Gücə görə")}</b>
              {(pos || count > 0 || q || favorites) && (
                <button onClick={reset}>{t("Sıfırla")}</button>
              )}
            </div>
            <div className="poiList evList">
              {!results.length && (
                <p role="status">{t("Uyğun məntəqə tapılmadı.")}</p>
              )}
              {results.slice(0, limit).map((i) => (
                <div key={i.id} className="entry" data-selected={active === i}>
                  <button className="evItem" onClick={() => choose(i)}>
                    <b>{i.name}</b>
                    <small>
                      {[
                        i.network,
                        place(i.region),
                        pos ? fmt(km(pos, i), 1) + " km" : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                    <span>
                      {maxPower(i, plug) > 0 && (
                        <em>{power(maxPower(i, plug))}</em>
                      )}
                      {i.plugs
                        .map((p) => p.type)
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    {i.status !== 50 && <small>{statusName(i.status)}</small>}
                  </button>
                  {heart(i)}
                  {i.status===50 && (
                    <a href={route(i)} className="evRoute" aria-label={t("Marşrut")+" · "+i.name} title={t("Marşrut")} target="_blank" rel="noreferrer">
                      <Navigation />
                    </a>
                  )}
                </div>
              ))}
              {limit < results.length && (
                <button className="link" onClick={() => more(limit + 30)}>
                  {t("Daha çox")}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="evFoot">
        <small>
          <a href={source} target="_blank" rel="noreferrer">
            © Open Charge Map Contributors
          </a>{" "}
          · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{" "}
          · <a href="https://charge.az/stations/xankendi">Charge.az</a>
          <br />
          {t("Status mənbə tarixinə aiddir. Boş yerlər canlı göstərilmir.")}
        </small>
        {full ? (
          <a href={googleSearch} target="_blank" rel="noreferrer">
            <MapPin />
            {t("Google Maps-də axtar")} ↗
          </a>
        ) : (
          <button className="link" onClick={open}>
            {t("Xəritəni aç")}
            <ArrowUpRight />
          </button>
        )}
      </div>
    </div>
  );
}
