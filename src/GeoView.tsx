import { t, td, place } from "./i18n";
import { useReportFeed } from "./feeds";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ZoomIn, ZoomOut, Download, Plus, Minus, Maximize2, Expand, Shrink } from "lucide-react";
import { useMapCamera } from "./shared/useMapCamera";
import { fmt, download } from "./model";
import { useSheet, label } from "./feeds";
import economic from "./data/economic.json";
import data from "./data/map.json";
import { cluster, projectX, projectY } from "./map/geo";
import { StreetGround } from "./map/street/StreetGround";
import type { Obstacle } from "./map/street/labels";
import { StreetLabels } from "./map/street/StreetLabels";
import { useStreet } from "./map/street/useStreet";
import { usePersistedState } from "./shared/storage";
import { ErrorBoundary } from "./shared/ErrorBoundary";
import { CityStage, ReliefStage } from "./three/lazy";
import { canRender3D, CITIES, levels, PIN, type City, type Pin, type StageHandle } from "./three/support";

type Area = { members: string[]; values: Record<number, number> };
type Zone = {
  name: string;
  paths: string[];
  value: number;
};
type Point = { x: number; y: number; label: string; name?: string };
/** Regional vehicle breakdown: DSK publishes economic-region totals from 2014. */
export const REGIONAL_FIRST = 2014;
export const REGIONAL_LAST = Math.max(
  ...Object.keys(
    (Object.values(economic[0])[0] as { values: Record<string, number> }).values,
  ).map(Number),
);
const regionalYears = Array.from(
  { length: REGIONAL_LAST - REGIONAL_FIRST + 1 },
  (_, i) => REGIONAL_LAST - i,
);
const colors = [
  "#d2e6ff",
  "#a6ccff",
  "#70a9fb",
  "#397fe6",
  "#1654b8",
  "#103981",
];
const cities = [
  ["Gəncə", 119.5, 124.1],
  ["Şəki", 178.6, 74.9],
  ["Naxçıvan", 50.9, 261.6],
  ["Lənkəran", 299.1, 305.1],
  ["Şuşa", 147.7, 210.3],
  ["Quba", 274.6, 60],
] as const;
function extent(zone: Zone) {
  const coords = zone.paths
    .join("")
    .match(/[\d.]+,[\d.]+/g);
  if (!coords) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, sx = 0, sy = 0;
  for (const c of coords) {
    const [x, y] = c.split(",").map(Number);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    sx += x; sy += y;
  }
  // Label at the mean of the outline, pulled towards the box centre for odd shapes.
  return {
    size: Math.max(x1 - x0, y1 - y0),
    x: (sx / coords.length + (x0 + x1) / 2) / 2,
    y: (sy / coords.length + (y0 + y1) / 2) / 2,
  };
}
const BASE_VIEW = "-10 -2 442 357";
const STREET_ZOOM = 5;
function bounds(zone: Zone) {
  const coords = zone.paths
    .join("")
    .match(/[\d.]+,[\d.]+/g)!
    .map((p) => p.split(",").map(Number));
  const xs = coords.map((c) => c[0]),
    ys = coords.map((c) => c[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const size = Math.max(w, h * 1.25, 22) * 1.35;
  return [x + w / 2 - size / 2, y + h / 2 - size * 0.4, size, size * 0.8].join(
    " ",
  );
}
export function GeoView({
  zones,
  selected,
  pick,
  vehicle,
  full,
  thematic,
  points,
  onPoint,
  current,
  target,
  overlay,
  overlayObstacles,
  readout,
  pins,
  pinned = "",
  pinNote,
  onPin,
  thresholds: scale,
  unit: unitName,
}: {
  overlay?: (scale: number, zoom: number, camera: ReturnType<typeof useMapCamera>, close: () => void) => React.ReactNode;
  overlayObstacles?: (step: number, scale: number) => Obstacle[];
  readout?: React.ReactNode | ((solid: boolean) => React.ReactNode);
  pins?: Pin[];
  pinned?: string;
  pinNote?: string;
  onPin?: (id: string) => void;
  points?: Point[];
  onPoint?: (i: number) => void;
  current?: number;
  target?: { x: number; y: number; width?: number } | null;
  thresholds?: number[];
  unit?: string;
  thematic?: {
    total: number;
    thresholds: number[];
    unit: string;
    caption: string;
    compact?: boolean;
    name?: string;
  };
  zones: Zone[];
  selected: string;
  pick: (v: string) => void;
  vehicle: boolean;
  full: boolean;
}) {
  const [expanded, expand] = useState(false);
  const [mode, setMode] = usePersistedState<"2d" | "3d">("map3d", "2d", (v): v is "2d" | "3d" => v === "2d" || v === "3d");
  const solid = mode === "3d" && canRender3D();
  const [city, setCity] = useState<City | null>(null);
  const stage = useRef<StageHandle>(null);
  const [hover, setHover] = useState(""),
    [zoom, setZoom] = useState(false);
  const active = zones.find((r) => r.name === selected),
    focus = zones.find((r) => r.name === hover) || active;
  const zoomed = !!(zoom && active);
  const cam = useMapCamera(BASE_VIEW);
  const street = useStreet(cam.svg, cam.box, cam.zoom >= STREET_ZOOM);
  useEffect(() => {
    if (!expanded) return;
    const close = (e:KeyboardEvent) => { if (e.key === "Escape") expand(false); };
    window.addEventListener("keydown",close);
    return () => window.removeEventListener("keydown",close);
  },[expanded]);
  const unit = cam.box.w / 440;
  // Labels keep the same size on screen whatever the zoom.
  const s = cam.box.w / 442;
  useEffect(() => {
    if (zoomed) cam.fly(bounds(active));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomed, active?.name]);
  const labels = useMemo(
    () => zones.map((z) => ({ name: z.name, ...extent(z)! })).filter((l) => l.size),
    [zones],
  );
  const projected = useMemo(
    () => (points ?? []).map((p) => ({ x: projectX(p.x), y: projectY(p.y) })),
    [points],
  );
  const showPoints = !!points && cam.zoom >= 2.5;
  const groups = showPoints ? cluster(projected, cam.box, 34 * s) : [];
  useEffect(() => {
    if (!target) return;
    const w = target.width ?? Math.min(cam.box.w, 442 / 9);
    cam.fly([projectX(target.x) - w / 2, projectY(target.y) - w * 0.4, w, w * 0.8].join(" "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const total = thematic?.total ?? zones.reduce((s, r) => s + r.value, 0);
  const thresholds =
    thematic?.thresholds ??
    scale ??
    (vehicle ? [50000, 75000, 100000, 125000, 200000] : [1, 5, 15, 35, 75]);
  const compact = vehicle || thematic?.compact;
  const color = (value: number) =>
    colors[thresholds.filter((t) => value >= t).length];
  const tintKey = zones.map((z) => (Number.isFinite(z.value) ? color(z.value) : "#aab4c1")).join();
  const tints = useMemo(
    () => zones.flatMap((z, i) => z.paths.map((path) => ({ path, color: tintKey.split(",")[i] }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tintKey],
  );
  const obstacles = useMemo(() => {
    if (!street) return [];
    const step = street.box.w / 442;
    if (overlayObstacles) return overlayObstacles(step, street.scale);
    if (!points) return [];
    return cluster(projected, street.box, 34 * step).map((g) => ({
      x: g.x,
      y: g.y,
      r: (g.items.length > 1 ? 14 : 8) * step * street.scale,
      text: g.items.length > 1 ? undefined : points[g.items[0]].name,
    }));
  }, [street, points, projected, overlayObstacles]);
  const heights = levels(zones.map((z) => z.value));
  const amount = (value: number) =>
    Number.isFinite(value) ? fmt(value) + " " + (thematic?.unit || (vehicle ? t("avtomobil") : unitName ?? t("obyekt"))) : t("Ayrıca göstərilmir");
  const reliefZones = solid
    ? zones.map((z, i) => ({
        name: z.name,
        paths: z.paths,
        level: pins ? 0 : heights.of[i],
        color: overlay ? "--overlay-land" : Number.isFinite(z.value) ? color(z.value) : "#aab4c1",
        title: place(z.name),
        text: overlay ? "" : amount(z.value),
      }))
    : [];
  const cityPins = useMemo<Pin[]>(
    () =>
      pins ??
      (points ?? []).map((p, i) => ({
        id: String(i),
        x: projected[i].x,
        y: projected[i].y,
        color: "--blue",
        shape: "ball",
        size: 1,
        title: p.name || p.label,
        text: p.label,
      })),
    [pins, points, projected],
  );
  const toggle = () => {
    if (solid) return setMode("2d");
    if (cam.zoom >= STREET_ZOOM)
      setCity({
        name: t("Xəritədəki yer"),
        lon: (cam.box.x + cam.box.w / 2) / 72 + 44.7,
        lat: 42 - (cam.box.y + cam.box.h / 2) / 94,
      });
    else setCity(null);
    setHover("");
    setMode("3d");
  };
  const pickPin = (id: string) => {
    expand(false);
    if (pins) onPin?.(id.slice(PIN.length));
    else onPoint?.(+id.slice(PIN.length));
  };
  const choose = (name: string) => {
    pick(name === selected ? "" : name);
    setHover("");
    if (zoom) {
      setZoom(false);
      cam.reset();
    }
  };
  return (
    <>
      <div className={expanded ? "carto mapExpanded" : "carto"}>
        {!overlay && !solid && <button
          className="zoom"
          aria-label={zoomed ? t("Bütün ölkəyə qayıt") : t("Seçilən bölgəni böyüt")}
          onClick={() => {
            if (zoomed) {
              setZoom(false);
              cam.reset();
              return;
            }
            if (!active) pick("Bakı");
            setZoom(true);
          }}
        >
          {zoomed ? <ZoomOut /> : <ZoomIn />}
          {zoomed ? t("Geri") : active ? t("Böyüt") : "Bakı"}
        </button>}
        <div className="mapctl" role="group" aria-label={t("Xəritəni idarə et")}>
          <button aria-label={expanded ? t("Tam ekrandan çıx") : t("Tam ekran")} aria-pressed={expanded} onClick={()=>expand(!expanded)}>
            {expanded ? <Shrink/> : <Expand/>}
          </button>
          {canRender3D() && (
            <button className="toggle3d" aria-label={t("3D görünüş")} title={t("3D görünüş")} aria-pressed={solid} onClick={toggle}>
              3D
            </button>
          )}
          <button aria-label={t("Yaxınlaşdır")} title={t("Yaxınlaşdır")} onClick={solid ? () => stage.current?.zoom(0.7) : cam.zoomIn}>
            <Plus />
          </button>
          <button aria-label={t("Uzaqlaşdır")} title={t("Uzaqlaşdır")} onClick={solid ? () => stage.current?.zoom(1.4) : cam.zoomOut} disabled={!solid && !cam.zoomed}>
            <Minus />
          </button>
          <button
            aria-label={t("Bütün ölkə")}
            title={t("Bütün ölkə")}
            onClick={() => {
              if (solid) return stage.current?.reset();
              setZoom(false);
              cam.reset();
            }}
            disabled={!solid && !cam.zoomed}
          >
            <Maximize2 />
          </button>
        </div>
        {!cam.zoomed && !solid && <p className="maphint">{t("Təkərlə yaxınlaşdırın, sürüşdürüb gəzin")}</p>}
        <svg
          ref={cam.svg}
          className={"countryMap" + (cam.zoomed ? " panning" : "") + (solid ? " behind" : "")}
          viewBox={cam.view}
          tabIndex={0}
          role={overlay ? "group" : "img"}
          aria-label={t("Azərbaycan xəritəsi. Yaxınlaşdırmaq üçün + və −, gəzmək üçün ox düymələri")}
          onMouseLeave={() => setHover("")}
          {...cam.handlers}
          onPointerDown={(e) => {
            setHover("");
            cam.handlers.onPointerDown(e);
          }}
        >
          {street && <StreetGround tiles={street.tiles} border={street.border} zones={tints} scale={street.pixels / cam.box.w} />}
          {zones.map((z) => (
            <g
              key={z.name}
              pointerEvents={overlay ? "none" : undefined}
              onMouseEnter={() => {
                if (!zoomed && !street) setHover(z.name);
              }}
              opacity={zoomed && z !== active && !street ? 0.32 : 1}
              fillOpacity={street ? 0 : 1}
              strokeOpacity={street ? 0 : 1}
              onClick={() => {
                if (!street) choose(z.name);
              }}
              fill={overlay ? "var(--overlay-land)" :
                z === focus
                  ? "#04966e"
                  : Number.isFinite(z.value)
                    ? color(z.value)
                    : "#aab4c1"
              }
              stroke={overlay ? "var(--card)" : "#ffffff"}
              strokeWidth={vehicle ? ".55" : "1.05"}
              strokeLinejoin="round"
            >
              {!street && (
                <title>
                  {place(z.name)} ·{" "}
                  {Number.isFinite(z.value)
                    ? fmt(z.value) + " " + (thematic?.unit || "")
                    : t("Ayrıca göstərilmir")}
                </title>
              )}
              {z.paths.map((p, i) => (
                <path
                  key={i}
                  d={p}
                  fillRule="evenodd"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          ))}
          {cam.zoom >= 1.8 && !street && (
            <g className="arealabels" pointerEvents="none">
              {labels
                .filter((l) => l.size * cam.zoom > 34 && !(zoomed && selected === "Bakı" && l.name === "Bakı"))
                .map((l) => (
                  <text
                    key={l.name}
                    x={l.x}
                    y={l.y}
                    fontSize={10.5 * s}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    stroke="white"
                    strokeWidth={3 * s}
                    paintOrder="stroke"
                    fill="#12305b"
                    fontWeight="650"
                  >
                    {place(l.name).replace(/ (rayonu|District|р-н)$/, "")}
                  </text>
                ))}
            </g>
          )}
          {zoomed && selected === "Bakı" && !street && (
            <g pointerEvents="none">
              {(
                [
                  ["Bakı", 370, 153],
                  ["Mərdəkan", 392.4, 141.6],
                  ["Ələt", 338.9, 192.9],
                  ["Sumqayıt", 357.8, 132],
                ] as const
              ).map(([name, x, y]) => (
                <g
                  key={name}
                  transform={
                    "translate(" + x + "," + y + ") scale(" + unit + ")"
                  }
                >
                  <circle
                    r={name === "Bakı" ? 8 : 4}
                    fill={name === "Bakı" ? "#de244b" : "#133467"}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    y={name === "Bakı" ? 29 : -10}
                    stroke="white"
                    strokeWidth="4"
                    paintOrder="stroke"
                    textAnchor="middle"
                    fontSize={name === "Bakı" ? 22 : 15}
                    fill="#143468"
                    fontWeight="700"
                  >
                    {name}
                  </text>
                </g>
              ))}
              <text
                x="393"
                y="194"
                fill="#6185ae"
                fontSize="5"
                textAnchor="middle"
              >
                {t("Xəzər dənizi")}
              </text>
            </g>
          )}
          {showPoints && (
            <g className="poiPoints">
              {groups.map((g) =>
                g.items.length > 1 ? (
                  <g
                    key={"c" + g.items[0]}
                    className="poiCluster"
                    role="button"
                    tabIndex={0}
                    aria-label={t("{n} obyekt", { n: g.items.length })}
                    transform={"translate(" + g.x + "," + g.y + ") scale(" + s + ")"}
                    onClick={(e) => {
                      e.stopPropagation();
                      const w = Math.max((g.x1 - g.x0) * 1.6, (g.y1 - g.y0) * 2, 3);
                      cam.fly([g.x - w / 2, g.y - w * 0.4, Math.min(w, cam.box.w / 2.5), Math.min(w, cam.box.w / 2.5) * 0.8].join(" "));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        (e.currentTarget as SVGGElement).dispatchEvent(new MouseEvent("click", { bubbles: true }));
                      }
                    }}
                  >
                    <circle r={g.items.length >= 100 ? 13 : g.items.length >= 10 ? 11 : 9} />
                    <text textAnchor="middle" dominantBaseline="central">
                      {g.items.length >= 1000 ? Math.round(g.items.length / 100) / 10 + "k" : g.items.length}
                    </text>
                  </g>
                ) : (
                  <g
                    key={"p" + g.items[0]}
                    className={"poiPoint" + (g.items[0] === current ? " on" : "")}
                    role="button"
                    tabIndex={0}
                    aria-label={points![g.items[0]].label}
                    transform={"translate(" + g.x + "," + g.y + ") scale(" + s + ")"}
                    onClick={(e) => {
                      e.stopPropagation();
                      expand(false); onPoint?.(g.items[0]);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        expand(false); onPoint?.(g.items[0]);
                      }
                    }}
                  >
                    <circle r={g.items[0] === current ? 7 : 5} />
                    <title>{points![g.items[0]].label}</title>
                  </g>
                ),
              )}
            </g>
          )}
          {street && <StreetLabels street={street} points={obstacles} unit={cam.box.w / street.pixels} />}
          {!overlay && !zoomed && !street && (
            <>
              {cities.map(([label, x, y]) => (
                <g
                  key={label}
                  transform={"translate(" + x + "," + y + ") scale(" + s + ")"}
                  pointerEvents="none"
                  opacity={cam.zoom >= 1.8 ? 0 : 1}
                >
                  <circle r="4" fill="#15305a" stroke="white" strokeWidth="2" />
                  <text
                    y="-9"
                    textAnchor="middle"
                    fontWeight="650"
                    fontSize="14"
                    stroke="white"
                    strokeWidth="3.5"
                    paintOrder="stroke"
                    fill="#12305b"
                  >
                    {label}
                  </text>
                </g>
              ))}
              <g
                className="capital"
                transform={"translate(370 153) scale(" + s + ") translate(-370 -153)"}
                role="button"
                tabIndex={0}
                aria-label="Bakı"
                onClick={() => choose("Bakı")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") choose("Bakı");
                }}
                onMouseEnter={() => setHover("Bakı")}
                onMouseLeave={() => setHover("")}
              >
                <path d="M370 153 L395 112" stroke="white" strokeWidth="5" />
                <path d="M370 153 L395 112" stroke="#c92949" strokeWidth="2" />
                <circle
                  cx="370"
                  cy="153"
                  r="17"
                  fill="#ec3150"
                  fillOpacity=".19"
                />
                <circle
                  cx="370"
                  cy="153"
                  r="11"
                  fill="#e22b47"
                  stroke="white"
                  strokeWidth="3"
                />
                <path
                  fill="white"
                  d="M370 146l2 4.5 5 .6-3.8 3.3 1.2 4.9-4.4-2.6-4.4 2.6 1.2-4.9-3.8-3.3 5-.6z"
                />
                <rect
                  x="353"
                  y="79"
                  width="76"
                  height="36"
                  rx="10"
                  fill="#12366c"
                  stroke="white"
                  strokeWidth="2"
                />
                <text
                  x="391"
                  y="103"
                  fontSize="21"
                  textAnchor="middle"
                  fill="white"
                  fontWeight="700"
                >
                  Bakı
                </text>
              </g>
              <text
                x="390"
                y="241"
                transform={"rotate(-72 390 241) translate(390 241) scale(" + s + ") translate(-390 -241)"}
                textAnchor="middle"
                fill="#6481a5"
                fontSize="13"
                letterSpacing="2"
              >
                {t("Xəzər dənizi")}
              </text>
            </>
          )}
          {overlay?.(s, cam.zoom, cam, () => expand(false))}
        </svg>
        {solid && (
          <ErrorBoundary name="map3d">
            <Suspense fallback={<div className="stageWait">{t("3D yüklənir…")}</div>}>
              {city ? (
                <CityStage city={city} pins={cityPins} selected={pinned || String(current ?? "")} pick={pickPin} fail={() => setMode("2d")} handle={stage} />
              ) : (
                <ReliefStage
                  zones={reliefZones}
                  selected={selected || pinned}
                  pins={pins}
                  names={pins ? 0 : 4}
                  label={t("Azərbaycanın 3D xəritəsi. Fırlatmaq üçün sürüşdürün, yaxınlaşdırmaq üçün + və −")}
                  pick={(id) => (id.startsWith(PIN) ? pickPin(id) : overlay ? undefined : pick(id === selected ? "" : id))}
                  fail={() => setMode("2d")}
                  handle={stage}
                />
              )}
            </Suspense>
            <select
              className="cityPick"
              aria-label={t("3D görünüş yeri")}
              value={city?.name ?? ""}
              onChange={(e) => setCity(CITIES.find((c) => c.name === e.target.value) ?? null)}
            >
              <option value="">{t("Bütün ölkə")}</option>
              {city && !CITIES.includes(city) && <option value={city.name}>{city.name}</option>}
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {t("{name} · küçələr", { name: c.name })}
                </option>
              ))}
            </select>
            <p className="stageNote">
              {city
                ? t("Hündürlüyü bilinməyən binalar alçaq göstərilir") + " · © OpenStreetMap · OpenMapTiles"
                : pins
                  ? pinNote ?? t("Məntəqəni seçmək üçün üzərinə toxunun")
                  : heights.root
                    ? t("Hündürlük dəyərin kvadrat kökü ilə artır")
                    : t("Hündürlük dəyərə mütənasibdir")}
            </p>
          </ErrorBoundary>
        )}
        {street && !solid && (
          <a className="tileCredit" href="https://www.openstreetmap.org/copyright">
            © OpenStreetMap · OpenMapTiles
          </a>
        )}
        {(typeof readout === "function" ? readout(solid) : readout) ?? <div className="mapread">
          <small>{focus?.name || thematic?.name || t("Azərbaycan")}</small>
          <strong>
            {focus && !Number.isFinite(focus.value)
              ? t("Ayrıca göstərilmir")
              : fmt(focus?.value ?? total) + " " + (thematic?.unit || "")}
          </strong>
          {!thematic &&
            (focus && total > 0 ? (
              <small>{t("{share}% pay", { share: fmt((focus.value * 100) / total, 1) })}</small>
            ) : (
              <small>{vehicle ? t("avtomobil") : unitName ?? t("obyekt")}</small>
            ))}
        </div>}
      </div>
      {!overlay && <div className="scale">
        {colors.map((c, i) => (
          <span key={i}>
            <i style={{ background: c }} />
            {i
              ? fmt(thresholds[i - 1] / (compact ? 1000 : 1)) +
                (compact ? " " + t("min") : "") +
                "+"
              : "0"}
          </span>
        ))}
      </div>}
      <div className="geofooter">
        <a href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap · Natural Earth
        </a>
        {thematic ? (
          <span>{thematic.caption}</span>
        ) : vehicle ? (
          <span>{t("14 iqtisadi rayon")}</span>
        ) : (
          <span>{data.date}</span>
        )}
      </div>
      {full && (
        <div className="tools geoSelectors">
          <select
            aria-label={t("Xəritə üzrə seçim")}
            value={selected}
            onChange={(e) => {
              pick(e.target.value);
              setZoom(false);
            }}
          >
            <option value="">{t("Bütün bölgələr")}</option>
            {zones.map((z) => (
              <option key={z.name} value={z.name}>{place(z.name)}</option>
            ))}
          </select>
          {selected && (
            <button className="link" onClick={() => choose(selected)}>
              {t("Seçimi sil")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
export function CarMap({
  full,
  layer,
  year,
  setYear,
  region,
  pick,
  open,
}: {
  full: boolean;
  layer: string;
  year: number;
  setYear: (v: number) => void;
  region: string;
  pick: (v: string) => void;
  open: (l: string, r: string) => void;
}) {
  const index = layer === "cars" ? 0 : 1;
  const sheet = useSheet(index ? "transport/030_3" : "transport/030_0");
  const ids = [5, 6, 7, 11, 16, 23, 34, 40, 46, 53, 61, 66, 73, 79];
  const base = economic[index] as Record<string, Area>;
  const updated = sheet.value?.series;
  const usable =
    updated &&
    regionalYears.every(
      (y) => ids.reduce((a, id) => a + updated[id]?.[y], 0) === updated[4]?.[y],
    );
  useReportFeed({
    busy: sheet.busy,
    failed: !usable,
    checked: usable ? sheet.checked : undefined,
  });
  const areas = usable
    ? Object.fromEntries(
        Object.entries(base).map(([name, a], i) => [
          name,
          { ...a, values: updated[ids[i]] },
        ]),
      )
    : base;
  const zones = Object.entries(areas)
    .map(([name, a]) => ({
      name,
      value: a.values[year],
      paths: data.regions
        .filter((r) => a.members.includes(r.name))
        .map((r) => r.path),
    }))
    .sort((a, b) => b.value - a.value);
  const chosen = zones.find((z) => z.name === region);
  const title = index ? td("Minik avtomobilləri") : t("Bütün avtomobillər");
  const values = chosen ? areas[chosen.name].values : undefined;
  const last = zones[0].value;
  const years = regionalYears;
  const rows = years
    .map((y) => [
      y,
      values
        ? values[y]
        : Object.values(areas).reduce((s, r) => s + r.values[y], 0),
    ])
    .reverse();
  const max = Math.max(...rows.map((x) => x[1]));
  return (
    <>
      <GeoView
        vehicle
        full={full}
        zones={zones}
        selected={region}
        pick={pick}
      />
      <small className="sheetStatus">
        {usable
          ? label(sheet, sheet.value?.checked)
          : sheet.busy
            ? t("DSK yoxlanılır…")
            : t("DSK · yerli nüsxə")}
      </small>
      <div className="row mapActions">
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={
            "https://www.stat.gov.az/source/transport/az/030_" +
            (index ? 3 : 0) +
            ".xls"
          }
        >
          DSK · {year} ↗
        </a>
        {!full ? (
          <button className="link" onClick={() => open(layer, region)}>
            {t("Bölgələri müqayisə et")} <ArrowUpRight />
          </button>
        ) : (
          <>
            <select
              aria-label={t("İl")}
              value={year}
              onChange={(e) => setYear(+e.target.value)}
            >
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
            <button
              onClick={() =>
                download([
                  [t("İqtisadi rayon"), t("İl"), title],
                  ...zones.map((z) => [z.name, year, z.value]),
                ])
              }
            >
              <Download />
              CSV
            </button>
          </>
        )}
      </div>
      {full && (
        <div className="grid ranks">
          <div>
            <h2>
              {chosen?.name || t("Azərbaycan")} · {title}
            </h2>
            <div className="snapshot">
              <b>{fmt(rows.find((row) => row[0] === year)![1])}</b>
              <small>{td("ədəd")} · {year}</small>
            </div>
            <div className="history">
              {rows.map(([y, value]) => (
                <button
                  className={year === y ? "now" : ""}
                  title={y + " · " + fmt(value)}
                  key={y}
                  onClick={() => setYear(y)}
                >
                  <span style={{ height: (value / max) * 85 + "%" }} />
                  {String(y).slice(-2)}
                </button>
              ))}
            </div>
            <p>
              {REGIONAL_FIRST}–{REGIONAL_LAST} ·{" "}
              {t("İli seçmək üçün sütuna toxunun. Rəqəmlər ilin sonuna olan avtomobil sayını göstərir. Bakı ayrıca iqtisadi rayon kimi verilir. Sərhədlər təxminidir.")}
            </p>
          </div>
          <div>
            <h2>{year} · {t("İqtisadi rayonlar")}</h2>
            {zones.map((z) => (
              <button
                key={z.name}
                className={"ranking " + (z === chosen ? "now" : "")}
                onClick={() => pick(region === z.name ? "" : z.name)}
              >
                <span>{place(z.name)}</span>
                <b>{fmt(z.value)}</b>
                <i style={{ width: (z.value / last) * 100 + "%" }} />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
