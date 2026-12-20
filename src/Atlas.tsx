import { useState, useEffect } from "react";
import { ArrowUpRight, Navigation, LocateFixed, MapPin } from "lucide-react";
import data from "./data/map.json";
export const layers: Record<string, string> = {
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
const palette = [
  "#e1ebff",
  "#c0d6ff",
  "#8cb5ff",
  "#508cff",
  "#225cdc",
  "#173d9e",
];
export function Atlas({
  full,
  open,
  initial,
  start,
}: {
  full: boolean;
  open: (l: string, r: string) => void;
  initial: string;
  start: string;
}) {
  const [layer, setLayer] = useState(
      Object.hasOwn(layers, initial) ? initial : "school",
    ),
    [region, setRegion] = useState(
      data.regions.some((r) => r.name === start) ? start : "",
    ),
    [hover, setHover] = useState(""),
    [q, setQ] = useState(""),
    [limit, more] = useState(12),
    [pos, locate] = useState<number[]>(),
    [msg, status] = useState("");
  useEffect(() => {
    if (!full) return;
    const url = new URL(location.href);
    url.searchParams.set("l", layer);
    if (region) url.searchParams.set("r", region);
    else url.searchParams.delete("r");
    history.replaceState(null, "", url);
  }, [layer, region, full]);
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
  const active = regions.find((r) => r.name === (hover || region));
  return (
    <section className="panel atlas">
      <div className="row">
        <h2>{full ? "İnfrastruktur xəritəsi" : "Regionlar üzrə"}</h2>
        <select
          aria-label="Obyekt"
          value={layer}
          onChange={(e) => {
            setLayer(e.target.value);
            setRegion("");
            setQ("");
          }}
        >
          {Object.entries(layers).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="map">
        <svg
          viewBox="0 0 430 344"
          aria-label="Azərbaycan rayonları"
          onMouseLeave={() => setHover("")}
        >
          {regions.map((r) => (
            <path
              key={r.name}
              d={r.path}
              fillRule="evenodd"
              stroke="var(--card)"
              strokeWidth="1.1"
              fill={
                r === active
                  ? "#f29538"
                  : palette[
                      [1, 5, 15, 35, 75].filter((n) => r.items.length >= n)
                        .length
                    ]
              }
              onMouseEnter={() => setHover(r.name)}
              onClick={() => {
                setRegion(region === r.name ? "" : r.name);
                setHover("");
              }}
            >
              <title>
                {r.name} · {r.items.length}
              </title>
            </path>
          ))}
          {[
            ["Bakı", 369, 151],
            ["Gəncə", 119, 125],
            ["Naxçıvan", 49, 265],
            ["Lənkəran", 294, 309],
            ["Şəki", 181, 78],
          ].map(([label, x, y]) => (
            <g
              key={label}
              transform={"translate(" + x + "," + y + ")"}
              pointerEvents="none"
            >
              <circle r="4" fill="#142c55" stroke="white" strokeWidth="2" />
              <text
                y="-9"
                textAnchor="middle"
                fontWeight="650"
                fontSize="13"
                stroke="white"
                strokeWidth="3"
                paintOrder="stroke"
                fill="#142c55"
              >
                {label}
              </text>
            </g>
          ))}
        </svg>
        <a className="credit" href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap · {data.date}
        </a>
        <div className="mapkey">
          0{" "}
          {palette.map((c, i) => (
            <i key={i} style={{ background: c }} />
          ))}{" "}
          75+
        </div>
      </div>
      <div className="row">
        <span>
          {active?.name || "Azərbaycan"} ·{" "}
          <b>{active?.items.length ?? all.length}</b> obyekt
        </span>
        {!full && (
          <button className="link" onClick={() => open(layer, region)}>
            Xəritəni aç <ArrowUpRight />
          </button>
        )}
      </div>
      {full && (
        <>
          <p>
            ©{" "}
            <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap iştirakçıları
            </a>{" "}
            · {data.date} · ODbL. Yalnız xəritəyə daxil edilmiş nöqtələr və
            qapalı konturlar. Təkrar və çatışmayan qeydlər mümkündür. İş rejimi
            və mövcudluq yoxlanılmır.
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
    </section>
  );
}
