import { t, td, place } from "./i18n";
import { useState, useEffect } from "react";
import { ArrowUpRight, Navigation, LocateFixed, MapPin } from "lucide-react";
import { Regional, districts, sea } from "./Regional";
import data from "./data/map.json";
import { GeoView, CarMap, REGIONAL_FIRST, REGIONAL_LAST } from "./GeoView";
import economic from "./data/economic.json";
import { usePoi } from "./map/poi";
export const layers: Record<string, string> = {
  population: "Əhali və demoqrafiya",
  resources: "Təbii sərvətlər",
  cars: "Avtomobillər",
  passenger: "Minik avtomobilləri",
  school: "Məktəblər",
  charging_station: "Şarj məntəqələri",
  hospital: "Xəstəxanalar",
  pharmacy: "Apteklər",
  university: "Universitetlər",
  fuel: "Yanacaqdoldurma",
  bank: "Banklar",
  post_office: "Poçt şöbələri",
  library: "Kitabxanalar",
  theatre: "Teatrlar",
  cinema: "Kinoteatrlar",
  police: "Polis",
  fire_station: "Yanğınsöndürmə",
};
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
  const [layer, setLayer] = useState(
      Object.hasOwn(layers, initial) ? initial : "population",
    ),
    [region, setRegion] = useState(
      (
        initial === "cars" || initial === "passenger"
          ? Object.hasOwn(economic[0], start)
          : initial === "resources" || initial === "population" || !initial
            ? districts.includes(start) ||
              (initial === "resources" && start === sea)
            : data.regions.some((r) => r.name === start)
      )
        ? start
        : "",
    ),
    [year, setYear] = useState(Math.max(REGIONAL_FIRST, Math.min(end, REGIONAL_LAST))),
    [q, setQ] = useState(""),
    [limit, more] = useState(12),
    [pos, locate] = useState<number[]>(),
    [msg, status] = useState("");
  const regional = layer === "resources" || layer === "population";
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
    setQ("");
    more(12);
  }
  const vehicle = layer === "cars" || layer === "passenger";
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
    if (region) url.searchParams.set("r", region);
    else url.searchParams.delete("r");
    history.replaceState(null, "", url);
  }, [layer, region, full, year, vehicle]);
  const poi = usePoi(regional || vehicle ? null : layer);
  const all = (poi.data ?? []).map((p) => ({
    region: p.region,
    name: p.name,
    x: p.lon,
    y: p.lat,
    d: pos ? 111 * Math.hypot(pos[0] - p.lat, 0.76 * (pos[1] - p.lon)) : 0,
  }));
  const regions = data.regions.map((r) => ({
    ...r,
    items: all.filter((i) => i.region === r.name),
  }));
  const list = all
    .filter(
      (i) =>
        (!region || region === i.region) &&
        (i.name + i.region)
          .toLocaleLowerCase("az")
          .includes(q.toLocaleLowerCase("az")),
    )
    .sort((a, b) => a.d - b.d);
  return (
    <section className="panel atlas">
      <div className="row">
        <h2>{full ? t("Azərbaycan xəritəsi") : t("Bölgələr üzrə")}</h2>
        <select
          aria-label={t("Xəritə qatı")}
          value={layer}
          onChange={(e) => {
            switchLayer(e.target.value);
          }}
        >
          {Object.entries(layers).map(([v, l]) => (
            <option key={v} value={v}>
              {td(l)}
            </option>
          ))}
        </select>
      </div>
      {(full || regional) && (
        <div className="atlasNav">
          {[
            "population",
            "resources",
            "cars",
            ...(full ? ["charging_station", "school", "hospital"] : []),
          ].map((k) => (
            <button
              className={"chip " + (layer === k ? "on" : "")}
              key={k}
              onClick={() => switchLayer(k)}
            >
              {k === "population"
                ? td("Əhali")
                : k === "cars"
                  ? td("Avtomobillər")
                  : td(layers[k])}
            </button>
          ))}
        </div>
      )}
      {vehicle && end < 2014 && !full && (
        <small>{t("Bölgələr üzrə müqayisə 2014-cü ildən mövcuddur.")}</small>
      )}
      {regional ? (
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
          <GeoView
            full={false}
            vehicle={false}
            zones={regions.map((r) => ({
              name: r.name,
              paths: [r.path],
              value: r.items.length,
              markers: r.name === region ? list : [],
            }))}
            selected={region}
            pick={setRegion}
          />
          {!full && (
            <div className="row mapActions">
              <span>OSM · {data.date}</span>
              <button className="link" onClick={() => open(layer, region)}>
                {t("Xəritəni aç")} <ArrowUpRight />
              </button>
            </div>
          )}
          {full && (
            <>
              <p>
                ©{" "}
                <a href="https://www.openstreetmap.org/copyright">
                  {t("OpenStreetMap iştirakçıları")}
                </a>{" "}
                · {data.date} · ODbL.{" "}
                {t("Yalnız OpenStreetMap-də qeyd olunmuş obyektlər göstərilir. Təkrar və çatışmayan qeydlər ola bilər. İş saatları və obyektin hazırda fəaliyyət göstərib-göstərmədiyi yoxlanılmır.")}
              </p>
              <div className="tools">
                <select
                  aria-label={t("Rayon")}
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="">{t("Bütün bölgələr")}</option>
                  {regions.map((r) => (
                    <option value={r.name} key={r.name}>
                      {place(r.name)} ({r.items.length})
                    </option>
                  ))}
                </select>
                <input
                  placeholder={t("Ad və ya rayon axtarın")}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                <button
                  onClick={() => {
                    status(t("Yeriniz müəyyən edilir…"));
                    navigator.geolocation.getCurrentPosition(
                      ({ coords: c }) => {
                        locate([c.latitude, c.longitude]);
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
                <a
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(
                      td(layers[layer]) + " " + (region || t("Azərbaycan")),
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Maps ↗
                </a>
              </div>
              <p>
                {t("{n} nəticə", { n: list.length })}{msg && " · " + msg}
              </p>
              {list.slice(0, limit).map((i, j) => (
                <div key={j} className="entry">
                  <MapPin />
                  <div>
                    {i.name || td(layers[layer])}
                    <small>
                      {i.region} · {i.y}, {i.x}{" "}
                      {pos && " · " + i.d.toFixed(1) + " km"}
                    </small>
                  </div>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      "https://www.google.com/maps/dir/?api=1&destination=" +
                      i.y +
                      "," +
                      i.x
                    }
                  >
                    <Navigation /> {t("Marşrut")}
                  </a>
                </div>
              ))}
              {list.length > limit && (
                <button onClick={() => more(limit + 24)}>{t("Daha çox")}</button>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
