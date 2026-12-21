import { useState, useEffect } from "react";
import { ArrowUpRight, Navigation, LocateFixed, MapPin } from "lucide-react";
import { Regional, districts, sea } from "./Regional";
import data from "./data/map.json";
import { GeoView, CarMap, REGIONAL_FIRST, REGIONAL_LAST } from "./GeoView";
import economic from "./data/economic.json";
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
  const regions = data.regions.map((r) => ({
    ...r,
    items: r.items.filter((p) => p[0] === layer),
  }));
  const all = regions.flatMap((r) =>
    r.items.map(([, name, x, y]) => ({
      region: r.name,
      name: String(name),
      x: +x,
      y: +y,
      d: pos
        ? 111 * Math.hypot(pos[0] - Number(y), 0.76 * (pos[1] - Number(x)))
        : 0,
    })),
  );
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
        <h2>{full ? "Azərbaycan xəritəsi" : "Bölgələr üzrə"}</h2>
        <select
          aria-label="Obyekt"
          value={layer}
          onChange={(e) => {
            switchLayer(e.target.value);
          }}
        >
          {Object.entries(layers).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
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
                ? "Əhali"
                : k === "cars"
                  ? "Avtomobillər"
                  : layers[k]}
            </button>
          ))}
        </div>
      )}
      {vehicle && end < 2014 && !full && (
        <small>Regional müqayisə 2014-cü ildən mövcuddur.</small>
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
                Xəritəni aç <ArrowUpRight />
              </button>
            </div>
          )}
          {full && (
            <>
              <p>
                ©{" "}
                <a href="https://www.openstreetmap.org/copyright">
                  OpenStreetMap iştirakçıları
                </a>{" "}
                · {data.date} · ODbL. Yalnız xəritəyə daxil edilmiş nöqtələr və
                qapalı konturlar. Təkrar və çatışmayan qeydlər mümkündür. İş
                rejimi və mövcudluq yoxlanılmır.
              </p>
              <div className="tools">
                <select
                  aria-label="Rayon"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="">Bütün bölgələr</option>
                  {regions.map((r) => (
                    <option value={r.name} key={r.name}>
                      {r.name} ({r.items.length})
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Ad və ya rayon axtar"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                <button
                  onClick={() => {
                    status("Məkan axtarılır…");
                    navigator.geolocation.getCurrentPosition(
                      ({ coords: c }) => {
                        locate([c.latitude, c.longitude]);
                        status("Təxmini düz xətt məsafəsi");
                      },
                      () => status("Məkan alınmadı"),
                      { timeout: 10000 },
                    );
                  }}
                >
                  <LocateFixed />
                  Yaxınımda
                </button>
                <a
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(
                      layers[layer] + " " + (region || "Azərbaycan"),
                    )
                  }
                  target="_blank"
                >
                  Google Maps ↗
                </a>
              </div>
              <p>
                {list.length} nəticə · {msg}
              </p>
              {list.slice(0, limit).map((i, j) => (
                <div key={j} className="entry">
                  <MapPin />
                  <div>
                    {i.name || layers[layer]}
                    <small>
                      {i.region} · {i.y}, {i.x}{" "}
                      {pos && " · " + i.d.toFixed(1) + " km"}
                    </small>
                  </div>
                  <a
                    target="_blank"
                    href={
                      "https://www.google.com/maps/dir/?api=1&destination=" +
                      i.y +
                      "," +
                      i.x
                    }
                  >
                    <Navigation /> Marşrut
                  </a>
                </div>
              ))}
              {list.length > limit && (
                <button onClick={() => more(limit + 24)}>Daha çox</button>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
