import { Baku } from "./map/Baku";
import { Pyramid, type Ages } from "./map/Pyramid";
import { Play, Pause } from "lucide-react";
import { replaceFilters } from "./shared/address";
import { t, td, tk, place } from "./i18n";
import { CountUp } from "./shared/CountUp";
import { Illustration } from "./Illustration";
import { useReportFeed } from "./feeds";
import { useState, useEffect, useMemo } from "react";
import {
  ArrowUpRight,
  Download,
  Gem,
  Mountain,
  Flame,
  Droplets,
  Trees,
  Waves,
  Building2,
  Pickaxe,
  Users,
} from "lucide-react";
import { GeoView } from "./GeoView";
import data from "./data/map.json";
import snapshot from "./data/population.json";
import resources from "./data/resources.json";
import economic from "./data/economic.json";
import { download, fmt } from "./model";
import { label, useFeed } from "./feeds";
import { middle } from "./three/middle";
import { spiral, type Pin, type PinShape } from "./three/support";
import "./regions.css";
import { match } from "./shared/search";
import { yearWithSuffix } from "./shared/time";

export const sea: string = tk("Xəzər dənizi");
const country: string = tk("Azərbaycan");
export const join = (name: string) =>
  ["Şəki", "Yevlax", "Lənkəran"].includes(name) ? name + " rayonu" : name;
export const districts = [
  ...new Set(data.regions.map((r) => join(r.name))),
].sort((a, b) => a.localeCompare(b, "az"));
const paths = districts.map((name) => ({
  name,
  paths: data.regions.filter((r) => join(r.name) === name).map((r) => r.path),
}));
const short = (n: string) => n.replace(/ rayonu$/, "");
const area = (name: string) => (snapshot.areas as Record<string, number>)[name];
const baku = Object.keys(snapshot.areas).filter(
  (n) => n !== country && !districts.includes(n),
);
const zone = (name: string) =>
  Object.entries(economic[0]).find(([, v]) => v.members.includes(name))?.[0];
const names = {
  total: tk("Əhali"),
  urban: tk("Şəhər əhalisi"),
  rural: tk("Kənd əhalisi"),
  male: tk("Kişilər"),
  female: tk("Qadınlar"),
  child: tk("0–14 yaş"),
  adult: tk("15–64 yaş"),
  senior: tk("65+ yaş"),
  urbanRate: tk("Şəhər əhalisinin payı"),
  seniorRate: tk("65 yaş və yuxarı əhalinin payı"),
  density: tk("Əhali sıxlığı"),
  area: tk("Ərazi"),
};
type Field = keyof typeof names;
type Headcount = (typeof snapshot.regions.Bakı)["2026"];
type Regions = Record<string, Record<number, Headcount>>;
const fallback = snapshot.regions as Regions;
const bundledYears = Object.keys(fallback[country]).map(Number).reverse();
/** Latest 1 January headcount in the bundled snapshot; areas (DSK 1.15) refer to this year. */
const LATEST = bundledYears[0];
/** Ağdərə is published as a separate district from this year. */
const AGDERE_FROM = 2025;
const ref = "https://www.stat.gov.az/source/demoqraphy/az/001_";
function current(key: string) {
  return new URLSearchParams(location.search).get(key) || "";
}
function sync(params: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(params))
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  replaceFilters(url);
}
type Props = {
  mode: string;
  selected: string;
  full: boolean;
  pick: (name: string) => void;
  change: (layer: string, place?: string) => void;
  open: (layer: string, place: string) => void;
  end: number;
};
function Compact({ mode, selected, open }: Props) {
  return (
    <div className="row mapActions">
      <span>
        {mode === "population"
          ? t("DSK · 1 yanvar vəziyyətinə")
          : t("Açıq mənbələr üzrə kataloq")}
      </span>
      <button className="link" onClick={() => open(mode, selected)}>
        {t("Xəritəni aç")} <ArrowUpRight />
      </button>
    </div>
  );
}
function selectRegion(props: Props) {
  return (
    <select
      aria-label={t("Xəritə üzrə seçim")}
      value={props.selected}
      onChange={(e) => props.pick(e.target.value)}
    >
      <option value="">{t("Bütün bölgələr")}</option>
      {districts.map((n) => (
        <option key={n} value={n}>
          {place(n)}
        </option>
      ))}
      {props.mode === "resources" && <option value={sea}>{t(sea)}</option>}
    </select>
  );
}
export function Regional(props: Props) {
  return props.mode === "population" ? (
    <People {...props} />
  ) : (
    <Nature {...props} />
  );
}
function People(props: Props) {
  const { selected, full, pick, change, end } = props;
  const feed = useFeed("population", 360, async (signal) => {
    const res = await fetch("/api/series?table=population", {
      cache: "no-store",
      signal,
    });
    if (!res.ok) throw Error();
    const body = await res.json();
    const regions: Regions = body.regions;
    if (
      !Number.isFinite(body.checked) ||
      Math.abs(Date.now() - body.checked) > 7 * 3600000
    )
      throw Error();
    const years = Object.keys(regions[country])
      .map(Number)
      .filter((y) => y >= bundledYears.at(-1)!)
      .sort((a, b) => b - a);
    if (!bundledYears.every((y) => years.includes(y))) throw Error();
    for (const name of Object.keys(fallback))
      for (const y of years) {
        if (y <= LATEST && !fallback[name][y]) continue;
        const record = regions[name]?.[+y];
        if (
          !record ||
          record.male + record.female !== record.total ||
          record.child + record.adult + record.senior !== record.total ||
          record.urban + record.rural !== record.total ||
          !Object.keys(fallback[country][LATEST]).every(
            (k) =>
              Number.isSafeInteger(record[k as keyof Headcount]) &&
              record[k as keyof Headcount] >= 0,
          )
        )
          throw Error();
      }
    for (const y of years)
      if (
        districts.reduce((sum, n) => sum + (regions[n][y]?.total || 0), 0) !==
        regions[country][y].total
      )
        throw Error();
    return {
      regions,
      years,
      ages: body.ages as Ages | undefined,
      checked: body.checked,
    };
  });
  useReportFeed(feed);
  const rows = feed.value?.regions || fallback;
  const years = feed.value?.years ?? bundledYears;
  const [chosen, setYear] = useState<number>();
  const [playing, play] = useState(false);
  const [metric, field] = useState<Field>(
    full && Object.hasOwn(names, current("field"))
      ? (current("field") as Field)
      : "total",
  );
  const [compare, against] = useState(full ? current("vs") : "");
  const [term, search] = useState("");
  const [all, expand] = useState(false);
  const fixed = metric === "density" || metric === "area";
  const year = fixed
    ? LATEST
    : (chosen ?? years.find((y) => y <= end) ?? years.at(-1)!);
  useEffect(() => {
    setYear(undefined);
    play(false);
  }, [end]);
  useEffect(() => {
    if (!playing || fixed) return;
    const timer = setTimeout(() => {
      const next = years[years.indexOf(year) - 1];
      if (next) setYear(next);
      else play(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, [playing, fixed, year, years]);
  useEffect(() => {
    if (full)
      sync({
        il: String(year),
        field: metric,
        vs: compare,
        res: "",
        find: "",
        deposits: "",
      });
  }, [year, metric, full, compare]);
  const region = selected || country;
  const now = rows[region]?.[year];
  const ratio = metric === "urbanRate" || metric === "seniorRate";
  const unit = ratio
    ? "%"
    : metric === "density"
      ? td("nəfər/km²")
      : metric === "area"
        ? "km²"
        : td("nəfər");
  function number(name: string, y: number) {
    const row = rows[name][y];
    if (!row) return NaN;
    if (metric === "area") return area(name);
    if (metric === "density") return row.total / area(name);
    if (metric === "urbanRate" || metric === "seniorRate")
      return (
        (100 * row[metric === "urbanRate" ? "urban" : "senior"]) / row.total
      );
    return row[metric];
  }
  const zones = paths.map((z) => ({ ...z, value: number(z.name, year) }));
  const map = (
    <GeoView
      vehicle={false}
      full={false}
      zones={zones}
      selected={selected}
      pick={pick}
      thematic={{
        total: number(country, year),
        unit,
        caption: t("DSK") + " · " + year,
        compact: !fixed && !ratio,
        thresholds: ratio
          ? [10, 20, 35, 50, 75]
          : metric === "density"
            ? [30, 70, 120, 250, 500]
            : metric === "area"
              ? [200, 600, 1000, 1500, 2000]
              : metric === "total"
                ? [30000, 60000, 100000, 150000, 250000]
                : [5000, 15000, 30000, 60000, 120000],
      }}
    />
  );
  if (!full)
    return (
      <>
        {end < 2020 && (
          <small>{t("Əhali xəritəsi 2020-ci ildən başlayır.")}</small>
        )}
        {map}
        <Compact {...props} />
      </>
    );
  const rankings = zones
    .filter((z) => Number.isFinite(z.value))
    .sort((a, b) => b.value - a.value);
  const matches = rankings.filter((z) =>
    match(z.name + " " + zone(z.name), term),
  );
  const points = years
    .filter((y) => y <= year && rows[region][y])
    .reverse()
    .map((y) => ({ y, value: number(region, y) }));
  const max = Math.max(...points.map((p) => p.value), 1);
  const previous = number(region, year - 1);
  const value = number(region, year);
  const vs =
    compare !== region && Object.hasOwn(rows, compare) && rows[compare]?.[year]
      ? compare
      : "";
  const columns = (Object.keys(names) as Field[]).filter(
    (k) => year === LATEST || !["area", "density"].includes(k),
  );
  const exportRows = () =>
    download([
      [
        t("Bölgə"),
        t("İqtisadi rayon"),
        t("İl"),
        ...Object.values(names)
          .slice(0, 8)
          .map((n) => t(n)),
        t(names[metric]) + " (" + unit + ")",
        t("Mənbə"),
      ],
      ...matches.map(({ name }) => [
        name,
        zone(name) || "",
        year,
        ...Object.keys(names)
          .slice(0, 8)
          .map((k) => rows[name][year][k as keyof Headcount]),
        number(name, year),
        fixed ? ref + "15.xls" : ref + "23.xls",
      ]),
    ]);
  return (
    <>
      <div className="placeFilters">
        <select
          aria-label={t("Demoqrafik göstərici")}
          value={metric}
          onChange={(e) => {
            play(false);
            field(e.target.value as Field);
            if (["area", "density"].includes(e.target.value)) setYear(LATEST);
          }}
        >
          {Object.entries(names).map(([k, v]) => (
            <option key={k} value={k}>
              {t(v)}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Əhali ili")}
          value={year}
          onChange={(e) => {
            play(false);
            setYear(+e.target.value);
            if (fixed) field("total");
          }}
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        {selectRegion(props)}
        {!fixed && (
          <button
            className="chip"
            aria-pressed={playing}
            onClick={() => {
              if (!playing && year === years[0]) setYear(years.at(-1));
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
            {playing ? t("Dayandır") : t("İllər üzrə göstər")}
          </button>
        )}
        <button
          className="link"
          onClick={exportRows}
          disabled={!matches.length}
        >
          <Download /> CSV
        </button>
      </div>
      <div className="regionGrid">
        <div>
          {map}
          <p>
            {t("1 yanvar")} · {t(names[metric])} ({unit}) ·{" "}
            {t("{n} şəhər və rayon.", { n: rankings.length })}{" "}
            {year < AGDERE_FROM &&
              t(
                "Ağdərə boz rənglə göstərilir: onun ayrıca statistikası {year} ildən verilir.",
                {
                  year: yearWithSuffix(AGDERE_FROM),
                },
              )}
          </p>
        </div>
        <div className="regionSummary">
          <small>
            {selected
              ? t("{zone} iqtisadi rayonu", { zone: zone(selected) ?? "" })
              : t("Ölkə üzrə")}{" "}
            · {year}
          </small>
          <h2>{region === country ? t(country) : region}</h2>
          {now ? (
            <>
              <strong>
                <CountUp value={fmt(value)} /> <small>{unit}</small>
              </strong>
              <p>
                {t(names[metric])}{" "}
                {Number.isFinite(previous) && !fixed && (
                  <>
                    · {t("Əvvəlki illə fərq")} {value > previous ? "+" : ""}
                    {fmt(value - previous)} {ratio ? t("faiz bəndi") : unit}
                  </>
                )}
              </p>
              {!fixed && (
                <div className="regionBars">
                  {points.map((p) => (
                    <button
                      key={p.y}
                      className={year === p.y ? "active" : ""}
                      title={p.y + " · " + fmt(p.value) + " " + unit}
                      onClick={() => {
                        play(false);
                        setYear(p.y);
                      }}
                    >
                      <i
                        style={{
                          height: Math.max(2, Math.round((65 * p.value) / max)),
                        }}
                      />
                      {p.y}
                    </button>
                  ))}
                </div>
              )}
              <div className="ageBar">
                {(["child", "adult", "senior"] as const).map((k) => (
                  <span
                    key={k}
                    style={{ width: (now[k] * 100) / now.total + "%" }}
                  />
                ))}
              </div>
              <div className="ageList">
                {(["child", "adult", "senior"] as const).map((k) => (
                  <div key={k}>
                    {t(names[k])}
                    <b>{fmt((now[k] * 100) / now.total, 1)}%</b>
                  </div>
                ))}
              </div>
              <div className="peopleStats">
                {(["male", "female", "urban", "rural"] as const).map((k) => (
                  <button key={k} onClick={() => field(k)}>
                    {t(names[k])}
                    <b>{fmt(now[k])}</b>
                  </button>
                ))}
              </div>
              {selected && (
                <small>
                  {t("Ölkə əhalisində payı")} ·{" "}
                  {fmt((100 * now.total) / rows[country][year].total)}%
                </small>
              )}
            </>
          ) : (
            <p>
              {t("Bu rayonun ayrıca statistikası {year} ildən başlayır.", {
                year: yearWithSuffix(AGDERE_FROM),
              })}{" "}
              <button className="link" onClick={() => setYear(LATEST)}>
                {t("{year} ilə keç", { year: yearWithSuffix(LATEST) })}
              </button>
            </p>
          )}
          <button
            className="link"
            onClick={() => change("resources", selected)}
          >
            <Mountain /> {t("Təbii sərvətlərə bax")} <ArrowUpRight />
          </button>
        </div>
      </div>
      <div className="regionRefs">
        <a href={ref + "23.xls"}>{t("DSK 1.23 · Əhali")} ↗</a>{" "}
        <a href={ref + "15.xls"}>{t("DSK 1.15 · Ərazi")} ↗</a>{" "}
        <span>
          {feed.value
            ? label(feed, feed.value.checked)
            : feed.busy
              ? t("Yoxlanılır…")
              : t("Yerli nüsxə")}
        </span>
      </div>
      <p>
        {t(
          "Sıxlıq {year} ilin əhali sayı və yuvarlaqlaşdırılmış ərazi sahəsi əsasında hesablanır. Şəki, Lənkəran və Yevlaxda şəhər və rayon birlikdə verilir. İnzibati sərhəd dəyişiklikləri illik fərqə təsir edə bilər.",
          { year: yearWithSuffix(LATEST) },
        )}
      </p>
      {region === "Bakı" && (
        <>
          <h2>
            {t("Bakının 12 rayonu")} · {year}
          </h2>
          <Baku
            values={Object.fromEntries(
              baku.map((n) => [n, rows[n][year].total]),
            )}
            active={vs}
            choose={against}
          />
        </>
      )}
      {now && (
        <Pyramid
          region={region}
          year={year}
          counts={now}
          live={feed.value?.ages?.[region]?.[year]}
        />
      )}
      {now && (
        <div className="regionGrid rankingsGrid">
          <div>
            <h2>{t("Rayonların sıralaması")}</h2>
            <input
              type="search"
              aria-label={t("Rayon axtar")}
              placeholder={t("Şəhər, rayon və ya iqtisadi rayon")}
              value={term}
              onChange={(e) => search(e.target.value)}
            />
            {matches.slice(0, all ? undefined : 6).map((z) => (
              <button
                key={z.name}
                className="placeRank"
                onClick={() => pick(z.name)}
              >
                <span>
                  {rankings.indexOf(z) + 1}. {place(z.name)}
                </span>
                <b>
                  {fmt(z.value)} {unit}
                </b>
                <i
                  style={{ width: (100 * z.value) / rankings[0].value + "%" }}
                />
              </button>
            ))}
            {!matches.length && <p>{t("Uyğun rayon tapılmadı.")}</p>}
            {matches.length > 6 && (
              <button className="link" onClick={() => expand(!all)}>
                {all ? t("Yığ") : t("Hamısı") + " · " + matches.length}
              </button>
            )}
          </div>
          <div>
            <h2>{t("Əhali müqayisəsi")}</h2>
            <select
              aria-label={t("Müqayisə bölgəsi")}
              value={vs}
              onChange={(e) => against(e.target.value)}
            >
              <option value="">{t("İkinci şəhər və ya rayon seçin")}</option>
              {[country, ...districts, ...baku]
                .filter((n) => region !== n && rows[n][year])
                .map((n) => (
                  <option key={n} value={n}>
                    {baku.includes(n) ? "Bakı · " : ""}
                    {n === country ? t(country) : n}
                  </option>
                ))}
            </select>
            <table>
              <thead>
                <tr>
                  <th>{year}</th>
                  <th>{region === country ? t(country) : region}</th>
                  {vs && <th>{vs === country ? t(country) : vs}</th>}
                </tr>
              </thead>
              <tbody>
                {columns.map((k) => {
                  const format = (n: string) => {
                    const v = rows[n][year];
                    return k === "density"
                      ? fmt(v.total / area(n))
                      : k === "area"
                        ? fmt(area(n))
                        : k === "urbanRate" || k === "seniorRate"
                          ? fmt(
                              (100 *
                                v[k === "urbanRate" ? "urban" : "senior"]) /
                                v.total,
                            ) + "%"
                          : fmt(v[k]);
                  };
                  return (
                    <tr key={k}>
                      <td>
                        {t(names[k])}
                        {k === "density"
                          ? " (" + td("nəfər/km²") + ")"
                          : k === "area"
                            ? " (km²)"
                            : ""}
                      </td>
                      <td>{format(region)}</td>
                      {vs && <td>{format(vs)}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
/** Fixed order: position i is the i-th picture in src/art/resources.webp. */
const types = [
  "Hamısı",
  "Qızıl",
  "Filiz",
  "Qeyri-filiz",
  "Enerji",
  "Sular",
  "Təbiət",
  "Vulkanlar",
];
/** Looked up by group name so a new group in resources.json cannot break the list. */
const groupIcons: Record<string, typeof Mountain> = {
  Hamısı: Mountain,
  Qızıl: Gem,
  Filiz: Pickaxe,
  "Qeyri-filiz": Building2,
  Enerji: Flame,
  Sular: Droplets,
  Təbiət: Trees,
  Vulkanlar: Waves,
};
const iconFor = (group: string) => groupIcons[group] ?? Mountain;
const groupPins: Record<string, [string, PinShape]> = {
  Qızıl: ["#e0a100", "gem"],
  Filiz: ["#b4532a", "gem"],
  "Qeyri-filiz": ["#8a93a3", "cube"],
  Enerji: ["#4b3fae", "barrel"],
  Sular: ["#1f8fd6", "ball"],
  Təbiət: ["#2f9e63", "cone"],
  Vulkanlar: ["#d23f4f", "cone"],
};
const SEA_SPOT: [number, number] = [388, 235];
const PIN_GAP = 4.6;
const centers = new Map(paths.map((z) => [short(z.name), middle(z.paths)]));
function resourcePins(list: typeof resources): Pin[] {
  const filled = new Map<string, number>();
  return list.flatMap((r, i) =>
    r.places.flatMap((name) => {
      const center = name === sea ? SEA_SPOT : centers.get(name);
      if (!center) return [];
      const index = filled.get(name) ?? 0;
      filled.set(name, index + 1);
      const [dx, dy] = spiral(index, PIN_GAP);
      const [color, shape] = groupPins[r.group] ?? ["#536781", "ball"];
      return [{ id: i + "/" + name, x: center[0] + dx, y: center[1] + dy, color, shape, size: 1, title: r.name, text: [td(r.material), name === sea ? t(sea) : place(name)].join(" · ") }];
    }),
  );
}
// A group added to resources.json without artwork still gets a tab (without a picture).
for (const g of new Set(resources.map((r) => r.group)))
  if (!types.includes(g)) types.push(g);
/** State bodies and the state gold company count as official; other sites are media or reference. */
const OFFICIAL = ["gov.az", "azergold.az"];
const OFFICIAL_SOURCE = tk("Rəsmi mənbə");
export const sourceKind = (url: string) => {
  const host = new URL(url).hostname;
  return OFFICIAL.some((d) => host === d || host.endsWith("." + d))
    ? OFFICIAL_SOURCE
    : tk("Media / arayış");
};
export function resourceMatches(q: string) {
  return resources.filter((r) =>
    match(
      [
        r.group,
        td(r.group),
        r.name,
        r.material,
        td(r.material),
        r.kind,
        td(r.kind),
        ...r.places,
      ].join(" "),
      q,
    ),
  );
}
function Nature(props: Props) {
  const { full, selected, pick, change } = props;
  const [group, choose] = useState(
    full && types.includes(current("res")) ? current("res") : "Hamısı",
  );
  const [q, search] = useState(full ? current("find") : "");
  const [limit, more] = useState(12);
  const [deposits, only] = useState(full && current("deposits") === "1");
  useEffect(() => {
    if (full)
      sync({
        res: group,
        find: q,
        field: "",
        vs: "",
        il: "",
        deposits: deposits ? "1" : "",
      });
  }, [group, q, full, deposits]);
  useEffect(() => more(12), [group, q, selected, deposits]);
  const filtered = resourceMatches(q).filter(
    (r) =>
      (group === "Hamısı" || r.group === group) &&
      (!deposits || r.kind === "Yataq"),
  );
  const list = filtered.filter(
    (r) => !selected || r.places.includes(short(selected)),
  );
  const zones = paths.map((z) => ({
    ...z,
    value: filtered.filter((r) => r.places.includes(short(z.name))).length,
  }));
  const pins = useMemo(() => resourcePins(filtered), [group, q, deposits]);
  const ranked = zones.filter((z) => z.value).sort((a, b) => b.value - a.value);
  const offshore = filtered.filter((r) => r.places.includes(sea)).length;
  const map = (
    <GeoView
      vehicle={false}
      full={false}
      selected={selected === sea ? "" : selected}
      pick={pick}
      zones={zones}
      pins={pins}
      onPin={(id) => {
        const name = id.slice(id.indexOf("/") + 1);
        pick(name === sea ? sea : districts.find((d) => short(d) === name) ?? "");
      }}
      pinNote={t("Fiqurlar rayonun mərkəzindədir, dəqiq yeri göstərmir")}
      thematic={{
        total: selected === sea ? offshore : filtered.length,
        name: selected === sea ? t(sea) : undefined,
        thresholds: [1, 2, 4, 7, 12],
        unit: t("qeyd"),
        caption: t("Rayon üzrə qeyd sayı"),
      }}
    />
  );
  if (!full)
    return (
      <>
        {map}
        <Compact {...props} />
      </>
    );
  const reset = () => {
    pick("");
    choose("Hamısı");
    search("");
    only(false);
  };
  return (
    <>
      <div
        className="resourceTabs illustrated"
        role="group"
        aria-label={t("Sərvət növü")}
      >
        {types.map((g, i) => {
          return (
            <button
              aria-pressed={g === group}
              key={g}
              onClick={() => {
                choose(g);
                search("");
                only(false);
              }}
            >
              {i < 8 && <Illustration index={i} />}
              <span>{g === "Hamısı" ? t("Hamısı") : td(g)}</span>
              <small>
                {g === "Hamısı"
                  ? resources.length
                  : resources.filter((r) => r.group === g).length}
              </small>
            </button>
          );
        })}
      </div>
      <div className="placeFilters">
        <input
          type="search"
          value={q}
          aria-label={t("Sərvət axtar")}
          placeholder={t("Qızıl, Çovdar, mineral su…")}
          onChange={(e) => search(e.target.value)}
        />
        {selectRegion(props)}
        {[
          "Hamısı",
          "Qızıl",
          "Filiz",
          "Qeyri-filiz",
          "Enerji",
          "Sular",
        ].includes(group) && (
          <label>
            <input
              type="checkbox"
              checked={deposits}
              onChange={(e) => only(e.target.checked)}
            />
            {t("Yalnız yataqlar")}
          </label>
        )}
        <button className="link" onClick={reset}>
          {t("Sıfırla")}
        </button>
      </div>
      <div className="regionGrid">
        <div>
          {map}
          {offshore > 0 && (
            <button
              className="link"
              onClick={() => pick(selected === sea ? "" : sea)}
            >
              <Waves />
              {t(sea)} · {t("{n} qeyd", { n: offshore })}
            </button>
          )}
        </div>
        <div className="regionSummary">
          <small>
            {group === "Hamısı" ? t("Bütün sərvətlər") : td(group)} ·{" "}
            {selected ? (selected === sea ? t(sea) : selected) : t(country)}
          </small>
          <h2>
            {t("{n} qeyd", { n: list.length })} ·{" "}
            {t("{n} yataq", {
              n: list.filter((r) => r.kind === "Yataq").length,
            })}
          </h2>
          {selected ? (
            <button className="link" onClick={() => pick("")}>
              {t("Bütün bölgələri göstər")}
            </button>
          ) : (
            <p>
              {t("{n} şəhər və rayon", { n: ranked.length })}
              {offshore > 0 ? " " + t("və Xəzərin Azərbaycan sektoru") : ""}
            </p>
          )}
          {selected && selected !== sea && (
            <button
              className="link"
              onClick={() => change("population", selected)}
            >
              <Users />
              {fmt(fallback[selected][LATEST].total)} {td("nəfər")} · {LATEST}{" "}
              ↗
            </button>
          )}
          {selected ? (
            <div className="placeSummary">
              {list.slice(0, 6).map((r) => (
                <a
                  href={r.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={r.name + r.material + r.places}
                >
                  <b>{r.name}</b>
                  <span>{td(r.material)} ↗</span>
                </a>
              ))}
              {list.length > 6 && (
                <button
                  className="link"
                  onClick={() =>
                    document.querySelector(".resourceHeading")?.scrollIntoView()
                  }
                >
                  {t("Hamısına bax")} · {list.length}
                </button>
              )}
              {!list.length && (
                <small>{t("Bu seçim üzrə qeyd tapılmadı.")}</small>
              )}
            </div>
          ) : (
            <div>
              {ranked.slice(0, 6).map((z) => (
                <button
                  className="placeRank"
                  key={z.name}
                  onClick={() => pick(z.name)}
                >
                  <span>{place(z.name)}</span>
                  <b>{z.value}</b>
                  <i
                    style={{ width: (z.value * 100) / ranked[0].value + "%" }}
                  />
                </button>
              ))}
            </div>
          )}
          <p>
            {t(
              "Rəng rayon üzrə kataloq qeydlərinin sayını göstərir. Bir neçə rayona aid obyekt ölkə cəmində bir dəfə sayılır. Boz rəng həmin rayonda bu seçim üzrə qeyd olmadığını bildirir.",
            )}
          </p>
        </div>
      </div>
      <div className="row resourceHeading">
        <h2>
          {selected
            ? selected === sea
              ? t(sea)
              : selected
            : t("Bütün bölgələr")}{" "}
          · {t("{n} nəticə", { n: list.length })}
        </h2>
        <button
          className="link"
          disabled={!list.length}
          onClick={() =>
            download([
              [
                t("Ad"),
                t("Qrup"),
                t("Sərvət"),
                t("Növ"),
                t("Bölgə"),
                t("Qeyd"),
                t("Mənbə"),
                t("Mənbə növü"),
              ],
              ...list.map((r) => [
                r.name,
                td(r.group),
                td(r.material),
                td(r.kind),
                r.places.join(", "),
                r.note,
                r.source,
                t(sourceKind(r.source)),
              ]),
            ])
          }
        >
          <Download />
          CSV
        </button>
      </div>
      <p>
        {t(
          "Açıq mənbələrdən seçilmiş qeydlərdir. Xəritə yataqların dəqiq sərhədini, hasilat həcmini və hazırda işlənib-işlənmədiyini göstərmir. Təzahürlər ayrıca işarələnib.",
        )}
      </p>
      {!list.length && (
        <p>
          {t("Bu seçim üzrə qeyd tapılmadı.")}{" "}
          <button className="link" onClick={reset}>
            {t("Bütün qeydlərə bax")}
          </button>
        </p>
      )}
      <div className="resources">
        {list.slice(0, limit).map((r) => {
          const Icon = iconFor(r.group);
          return (
            <div key={r.name + r.material + r.places} className="mineral">
              <div>
                <Icon />
                <small>{td(r.kind)}</small>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={r.source}
                  title={t(sourceKind(r.source))}
                  className={
                    sourceKind(r.source) === OFFICIAL_SOURCE
                      ? "official"
                      : "media"
                  }
                >
                  {new URL(r.source).hostname.replace("www.", "")} ↗
                </a>
              </div>
              <h3>{r.name}</h3>
              <b>{td(r.material)}</b>
              {r.note && <p>{r.note}</p>}
              <div>
                {r.places.map((p) => (
                  <button
                    key={p}
                    onClick={() =>
                      pick(districts.find((n) => short(n) === p) || sea)
                    }
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {list.length > limit && (
        <button className="link" onClick={() => more(limit + 24)}>
          {t("Daha çox")} · {t("{n} qeyd", { n: list.length - limit })}
        </button>
      )}
    </>
  );
}
