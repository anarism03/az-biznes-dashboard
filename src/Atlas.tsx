import { replaceFilters } from "./shared/address";
import { t } from "./i18n";
import { useState, useEffect, useMemo, useRef } from "react";
import { ArrowUpRight, LocateFixed } from "lucide-react";
import { Regional, districts, sea, join } from "./Regional";
import data from "./data/map.json";
import { GeoView, CarMap, REGIONAL_FIRST, REGIONAL_LAST } from "./GeoView";
import economic from "./data/economic.json";
import { usePoi, usePoiIndex, type Poi } from "./map/poi";
import { isLayer, layerById } from "./map/layers";
import { PowerLayer } from "./map/PowerLayer";
import plants from "./data/power.json";
import { LayerTabs } from "./map/LayerTabs";
import { PoiCard } from "./map/PoiCard";
import { ChargingLayer, availableCount } from "./map/ChargingLayer";
import { PoiList } from "./map/PoiList";
import { bakuNow, isOpen } from "./map/hours";

const NEAREST = 20;
import { breaks, km } from "./map/geo";
import { motionAllowed } from "./shared/motion";
import { rates, national, POP_YEAR } from "./map/ratio";
import { RateRanking } from "./map/RateRanking";

export function Atlas({
  end,
  full,
  open,
  initial,
  start,
}: {
  end: number;
  full: boolean;
  open: (l: string, r: string) => void;
  initial: string;
  start: string;
}) {
  const [layer, setLayer] = useState(isLayer(initial) ? initial : "population"),
    [region, setRegion] = useState(
      (
        initial === "cars" || initial === "passenger"
          ? Object.hasOwn(economic[0], start)
          : initial === "resources" || initial === "population" || !isLayer(initial)
            ? districts.includes(start) ||
              (initial === "resources" && start === sea)
            : data.regions.some((r) => r.name === start)
      )
        ? start
        : "",
    ),
    [year, setYear] = useState(Math.max(REGIONAL_FIRST, Math.min(end, REGIONAL_LAST))),
    [pos, locate] = useState<{ lat: number; lon: number }>(),
    [sel, setSel] = useState<Poi | null>(null),
    [target, setTarget] = useState<{ x: number; y: number } | null>(null),
    [q, setQ] = useState(() => full ? new URLSearchParams(location.search).get("q") ?? "" : ""),
    [per, setPer] = useState(() => full && new URLSearchParams(location.search).get("per") === "1");
  const [openNow, setOpenNow] = useState(() => full && new URLSearchParams(location.search).get("open") === "1");
  const map = useRef<HTMLDivElement>(null);
  const meta = layerById.get(layer)!;
  const [osmCharging, setOsmCharging] = useState(() => full && initial === "charging_station" && new URLSearchParams(location.search).get("evsrc") === "osm");
  const charging = layer === "charging_station" && !osmCharging;
  const regional = layer === "resources" || layer === "population";
  const vehicle = layer === "cars" || layer === "passenger";
  function switchLayer(next: string, place?: string) {
    setRegion(
      place ??
        (regional &&
        ["resources", "population"].includes(next) &&
        region !== sea
          ? region
          : ""),
    );
    setLayer(next);
    setOsmCharging(false);
    setQ("");
    setOpenNow(false);
    setSel(null);
    setTarget(null);
  }
  useEffect(() => setYear(Math.max(REGIONAL_FIRST, Math.min(end, REGIONAL_LAST))), [end]);
  useEffect(() => {
    if (!full) return;
    const url = new URL(location.href);
    url.searchParams.set("l", layer);
    if (vehicle) url.searchParams.set("il", String(year));
    if (layer !== "population" && !vehicle) url.searchParams.delete("il");
    if (!regional)
      for (const key of ["res", "field", "find", "deposits", "vs"])
        url.searchParams.delete(key);
    if (layer !== "power") {
      url.searchParams.delete("fuel");
      url.searchParams.delete("plant");
    }
    if (region && layer !== "power") url.searchParams.set("r", region);
    else url.searchParams.delete("r");
    if (per && meta.file && !charging) url.searchParams.set("per", "1");
    else url.searchParams.delete("per");
    if (meta.file && q) url.searchParams.set("q",q);
    else url.searchParams.delete("q");
    if (meta.file && openNow && !charging) url.searchParams.set("open","1");
    else url.searchParams.delete("open");
    if (layer === "charging_station" && osmCharging) url.searchParams.set("evsrc","osm");
    else url.searchParams.delete("evsrc");
    if (!charging) for (const k of ["plug","kw","network","station","status"]) url.searchParams.delete(k);
    replaceFilters(url);
  }, [layer, region, full, year, vehicle, per, meta.file, q, openNow, charging]);
  const index = usePoiIndex();
  const counts = useMemo(
    () =>
      index.data &&
      {
        ...Object.fromEntries(Object.entries(index.data.layers).map(([k, v]) => [k, v.total])),
        power_osm: index.data.layers.power.total,
        power: plants.length,
      },
    [index.data],
  );
  const poi = usePoi(charging ? null : meta.file ?? null);
  const all = useMemo(
    () =>
      (poi.data ?? [])
        .map((p) => ({ ...p, d: pos ? km(pos, p) : 0 }))
        .sort((a, b) => a.d - b.d || +!a.name - +!b.name),
    [poi.data, pos],
  );
  const [minute, tick] = useState(0);
  useEffect(() => {
    if (!meta.file) return;
    const id = setInterval(() => tick(v=>v+1), 60000);
    return () => clearInterval(id);
  }, [meta.file]);
  const list = useMemo(() => {
    const needle = q.toLocaleLowerCase("az");
    const now = bakuNow();
    const found = all.filter(
      (i) =>
        (!region || region === i.region) &&
        (!openNow || isOpen(i.hours, now) === true) &&
        (!needle || (i.name + " " + i.region + " " + i.street).toLocaleLowerCase("az").includes(needle)),
    );
    return pos ? found.slice(0, NEAREST) : found;
  }, [all, region, q, openNow, pos, minute]);
  const byRegion = index.data?.layers[meta.file ?? layer]?.regions ?? {};
  const scale = useMemo(() => breaks(Object.values(byRegion)), [byRegion]);
  const rateList = useMemo(() => rates(byRegion, join), [byRegion]);
  const rateOf = useMemo(() => new Map(rateList.flatMap((r) => r.zones.map((z) => [z, r.rate] as const))), [rateList]);
  const rateScale = useMemo(() => breaks(rateList.map((r) => r.rate)), [rateList]);
  const points = useMemo(
    () => list.map((p) => ({ x: p.lon, y: p.lat, label: p.name || t(meta.name), name: p.name })),
    [list, meta.name],
  );
  const date = index.data?.date ?? data.date;
  function choose(p: Poi, fly: boolean) {
    setSel(p);
    if (fly) {
      setTarget({ x: p.lon, y: p.lat });
      map.current?.scrollIntoView({ block: "center", behavior: motionAllowed() ? "smooth" : "auto" });
    }
  }
  return (
    <section className="panel atlas">
      <div className="row">
        <h2>{full ? t("Azərbaycan xəritəsi") : t("Bölgələr üzrə")}</h2>
      </div>
      <LayerTabs layer={layer} change={switchLayer} counts={osmCharging ? counts : {...counts, charging_station: availableCount}} />
      {layer === "charging_station" && full && <div className="modeSwitch" role="group" aria-label={t("Mənbə")}>
        {["Open Charge Map", "OpenStreetMap"].map((name, i) =>
          <button key={name} aria-pressed={osmCharging === !!i} onClick={() => {
            if (osmCharging === !!i) return;
            setOsmCharging(!!i); setSel(null); setRegion(""); setQ(""); setTarget(null); setOpenNow(false);
          }}>{name}</button>)}
      </div>}
      {vehicle && end < 2014 && !full && (
        <small>{t("Bölgələr üzrə müqayisə 2014-cü ildən mövcuddur.")}</small>
      )}
      {charging ? (
        <ChargingLayer full={full} region={region} setRegion={setRegion} q={q} setQ={setQ}
          open={() => open(layer, region)} locate={(found) => <LocateButton found={found} />} />
      ) : layer === "power" ? (
        <PowerLayer full={full} open={() => open(layer, "")} />
      ) : regional ? (
        <Regional
          key={layer}
          mode={layer}
          full={full}
          selected={region}
          pick={setRegion}
          change={switchLayer}
          end={end}
          open={open}
        />
      ) : vehicle ? (
        <CarMap
          full={full}
          layer={layer}
          year={year}
          setYear={setYear}
          region={region}
          pick={setRegion}
          open={open}
        />
      ) : (
        <>
          {full && (
            <div className="modeSwitch" role="group" aria-label={t("Göstərmə rejimi")}>
              <button aria-pressed={!per} onClick={() => setPer(false)}>
                {t("Say")}
              </button>
              <button aria-pressed={per} onClick={() => setPer(true)}>
                {t("10 min nəfərə")}
              </button>
            </div>
          )}
          <div ref={map}>
            <GeoView
              full={false}
              vehicle={false}
              zones={data.regions.map((r) => ({
                name: r.name,
                paths: [r.path],
                value: per ? (rateOf.get(r.name) ?? NaN) : (byRegion[r.name] ?? 0),
              }))}
              thresholds={scale}
              thematic={
                per
                  ? {
                      total: national(byRegion),
                      thresholds: rateScale,
                      unit: t("10 min nəfərə"),
                      caption: t("Əhali: DSK, 1 yanvar {year}", { year: POP_YEAR }),
                      name: t("Azərbaycan"),
                    }
                  : undefined
              }
              points={full ? points : undefined}
              current={sel ? list.findIndex((p) => p.lat === sel.lat && p.lon === sel.lon && p.name === sel.name) : -1}
              onPoint={(i) => choose(list[i], false)}
              target={target}
              selected={region}
              pick={setRegion}
            />
          </div>
          {poi.error && <p role="alert">{t("Məlumat yüklənmədi. Bir az sonra yenidən cəhd edin.")}</p>}
          {sel && full && (
            <PoiCard
              poi={sel}
              layer={meta}
              close={() => setSel(null)}
              extra={pos ? km(pos, sel).toFixed(1) + " km" : ""}
            />
          )}
          {full && per && <RateRanking list={rateList} pick={setRegion} />}
          {!full && (
            <div className="row mapActions">
              <span>OSM · {date}</span>
              <button className="link" onClick={() => open(layer, region)}>
                {t("Xəritəni aç")} <ArrowUpRight />
              </button>
            </div>
          )}
          {full && (
            <>
              <p className="osmNote">
                ©{" "}
                <a href="https://www.openstreetmap.org/copyright">
                  {t("OpenStreetMap iştirakçıları")}
                </a>{" "}
                · {date} · ODbL.{" "}
                {t("Yalnız OpenStreetMap-də qeyd olunmuş obyektlər göstərilir. Təkrar və çatışmayan qeydlər ola bilər. İş saatları və obyektin hazırda fəaliyyət göstərib-göstərmədiyi yoxlanılmır.")}
              </p>
              <PoiList
                key={layer}
                list={list}
                q={q}
                setQ={setQ}
                layer={meta}
                loading={!poi.data && !poi.error}
                region={region}
                setRegion={setRegion}
                counts={byRegion}
                distance={!!pos}
                open={openNow}
                setOpen={setOpenNow}
                choose={(p) => choose(p, true)}
                locate={
                  <LocateButton
                    found={(p) => locate(p)}
                  />
                }
              />
            </>
          )}
        </>
      )}
    </section>
  );
}

function LocateButton({ found }: { found: (p: { lat: number; lon: number }) => void }) {
  const [msg, status] = useState("");
  return (
    <>
      <button
        onClick={() => {
          status(t("Yeriniz müəyyən edilir…"));
          if(!navigator.geolocation) {
            status(t("Yerinizi müəyyən etmək mümkün olmadı"));
            return;
          }
          navigator.geolocation.getCurrentPosition(
            ({ coords: c }) => {
              found({ lat: c.latitude, lon: c.longitude });
              status(t("Məsafə düz xətlə, təxmini hesablanır"));
            },
            () => status(t("Yerinizi müəyyən etmək mümkün olmadı")),
            { timeout: 10000 },
          );
        }}
      >
        <LocateFixed />
        {t("Yaxınımda")}
      </button>
      {msg && <small className="locateMsg" role="status">{msg}</small>}
    </>
  );
}
