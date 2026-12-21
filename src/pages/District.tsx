import { replaceFilters } from "../shared/address";
import { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { ArrowLeftRight, ArrowUpRight, Printer } from "lucide-react";
import { t, td, place } from "../i18n";
import { fmt } from "../model";
import data from "../data/map.json";
import snapshot from "../data/population.json";
import resources from "../data/resources.json";
import { districts, join } from "../Regional";
import { CountUp } from "../shared/CountUp";
import { GROUPS, OSM_LAYERS } from "../map/layers";
import { usePoiIndex } from "../map/poi";
import { PER, POP_YEAR, people } from "../map/ratio";
import { districtSlug, pathFor, type Route } from "../app/pages";
import { MiniMap } from "../map/MiniMap";
import "../styles/district.css";

type Go = (r: Route, params?: Record<string, string>) => void;
const areas = snapshot.areas as Record<string, number>;
const series = snapshot.regions as Record<string, Record<string, { total: number }>>;
const short = (n: string) => n.replace(/ rayonu$/, "");
export const NEIGHBOR_LAYERS = ["school", "kindergarten", "hospital", "pharmacy", "park", "restaurant", "bank", "fuel"];

export const unitBySlug = new Map(districts.map((n) => [districtSlug(n), n]));
export const zonesOf = (unit: string) => data.regions.filter((r) => join(r.name) === unit);
export function neighborsOf(unit: string) {
  const own = new Set(zonesOf(unit).map((z) => z.name));
  return [...new Set(zonesOf(unit).flatMap((z) => z.neighbors).filter((n) => !own.has(n)).map(join))].sort((a, b) =>
    a.localeCompare(b, "az"),
  );
}
export function countIn(regions: Record<string, number> | undefined, unit: string) {
  return zonesOf(unit).reduce((s, z) => s + (regions?.[z.name] ?? 0), 0);
}

function setMeta(title: string, description: string) {
  document.title = title;
  for (const [attr, key, value] of [
    ["name", "description", description],
    ["property", "og:title", title],
    ["property", "og:description", description],
  ] as const) {
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.append(el);
    }
    el.content = value;
  }
}

export function Districts({ go }: { go: Go }) {
  const [q, setQ] = useState("");
  const list = districts.filter((n) => n.toLocaleLowerCase("az").includes(q.toLocaleLowerCase("az")));
  return (
    <section className="panel districtIndex">
      <h2>{t("Rayonlar")}</h2>
      <p>{t("Rayonu seçin: əhali, təbii sərvətlər və OpenStreetMap-də qeyd olunan obyektlər bir səhifədə.")}</p>
      <input
        type="search"
        aria-label={t("Rayon axtar")}
        placeholder={t("Rayon axtar")}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <ul>
        {list.map((n) => {
          const r = { page: "district", slug: districtSlug(n) } as const;
          return (
            <li key={n}>
              <a
                href={pathFor(r)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  go(r);
                }}
              >
                {place(n)}
                <small>{fmt(people(n))}</small>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function District({ slug, go }: { slug: string; go: Go }) {
  const unit = unitBySlug.get(slug);
  const index = usePoiIndex();
  const pop = unit ? people(unit) : 0;
  const total = useMemo(
    () => (unit && index.data ? OSM_LAYERS.reduce((s, l) => s + countIn(index.data!.layers[l.file]?.regions, unit), 0) : 0),
    [unit, index.data],
  );
  useEffect(() => {
    if (!unit) return;
    setMeta(
      place(unit) + " · AzərDash",
      t("{name}: əhali {n} nəfər ({year}), təbii sərvətlər və OpenStreetMap-də qeyd olunan obyektlər.", {
        name: place(unit),
        n: fmt(pop),
        year: POP_YEAR,
      }),
    );
  }, [unit, pop]);
  if (!unit)
    return (
      <section className="panel">
        <h2>{t("Rayon tapılmadı")}</h2>
        <button onClick={() => go({ page: "districts" })}>{t("Bütün rayonlar")}</button>
      </section>
    );
  const zones = zonesOf(unit);
  const area = areas[unit];
  const years = Object.entries(series[unit] ?? {})
    .map(([year, v]) => ({ year: +year, total: v.total }))
    .sort((a, b) => a.year - b.year);
  const deposits = resources.filter((r) => r.places.includes(short(unit)));
  const neighbors = neighborsOf(unit);
  const rate = (id: string, u: string) => {
    const n = countIn(index.data?.layers[id]?.regions, u);
    const p = people(u);
    return p ? (n * PER) / p : NaN;
  };
  return (
    <div className="district">
      <section className="panel districtHead">
        <div>
          <h2>{place(unit)}</h2>
          <div className="districtActions">
            <button onClick={() => go({ page: "map" }, { l: "population", r: unit })}>
              {t("Xəritədə aç")} <ArrowUpRight aria-hidden />
            </button>
            <button onClick={() => go({ page: "compare" }, { a: slug, b: districtSlug(neighbors[0] ?? districts[0]) })}>
              <ArrowLeftRight aria-hidden /> {t("Müqayisə et")}
            </button>
            <button onClick={() => print()}>
              <Printer aria-hidden /> {t("Çap et / PDF")}
            </button>
          </div>
        </div>
        <dl className="kpis">
          <div>
            <dt>{t("Əhali, {year}", { year: POP_YEAR })}</dt>
            <dd>
              <CountUp value={fmt(pop)} />
            </dd>
          </div>
          {area > 0 && (
            <>
              <div>
                <dt>{t("Ərazi, km²")}</dt>
                <dd>
                  <CountUp value={fmt(area)} />
                </dd>
              </div>
              <div>
                <dt>{t("Sıxlıq, nəfər/km²")}</dt>
                <dd>
                  <CountUp value={fmt(pop / area, 1)} />
                </dd>
              </div>
            </>
          )}
          <div>
            <dt>{t("OpenStreetMap-də qeyd olunan obyektlər")}</dt>
            <dd>{index.data ? <CountUp value={fmt(total)} /> : "…"}</dd>
          </div>
        </dl>
        <MiniMap zones={zones.map((z) => z.name)} />
      </section>

      {years.length > 1 && (
        <section className="panel">
          <h3>{t("Əhali dinamikası")}</h3>
          <div className="districtChart">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={years} margin={{ left: 8, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={64} tickFormatter={(v: number) => fmt(v)} domain={["auto", "auto"]} />
                <Tooltip formatter={(v) => fmt(Number(v))} labelFormatter={(y) => t("1 yanvar {year}", { year: String(y) })} />
                <Area type="monotone" dataKey="total" name={t("Əhali")} stroke="#155bd9" fill="#155bd9" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <small>{t("Mənbə: DSK, 1 yanvar vəziyyətinə")}</small>
        </section>
      )}

      <section className="panel">
        <h3>{t("Təbii sərvətlər")}</h3>
        {deposits.length ? (
          <ul className="deposits">
            {deposits.map((r) => (
              <li key={r.name + r.material}>
                <b>{r.name}</b> · {td(r.material)} · {td(r.kind)}
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("Kataloqda bu rayon üzrə qeyd yoxdur.")}</p>
        )}
      </section>

      <section className="panel">
        <h3>{t("OpenStreetMap-də qeyd olunanlar")}</h3>
        <p className="note">
          © <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap iştirakçıları")}</a> · ODbL ·{" "}
          {index.data?.date} · {t("Nisbət: 10 min nəfərə düşən say.")}
        </p>
        {GROUPS.filter(g=>OSM_LAYERS.some(l=>l.group===g.id)).map((g) => (
          <div key={g.id} className="osmGroup">
            <h4>
              <g.icon aria-hidden /> {t(g.name)}
            </h4>
            <div className="osmGrid">
              {OSM_LAYERS.filter((l) => l.group === g.id).map((l) => {
                const n = countIn(index.data?.layers[l.file]?.regions, unit);
                return (
                  <a
                    key={l.id}
                    className={n ? "" : "zero"}
                    href={pathFor({ page: "map" }) + "?l=" + l.id + "&r=" + encodeURIComponent(zones[0].name)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      go({ page: "map" }, { l: l.id, r: zones[0].name });
                    }}
                  >
                    <l.icon aria-hidden />
                    <span>{t(l.name)}</span>
                    <b>{index.data ? <CountUp value={fmt(n)} /> : "…"}</b>
                    <small>{pop ? fmt((n * PER) / pop) : "—"}</small>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {neighbors.length > 0 && (
        <section className="panel">
          <h3>{t("Qonşu rayonlarla müqayisə")}</h3>
          <p className="note">{t("Əhali və 10 min nəfərə düşən obyekt sayı.")}</p>
          <div className="tableWrap">
            <table className="neighbors">
              <thead>
                <tr>
                  <th>{t("Rayon")}</th>
                  <th>{t("Əhali")}</th>
                  {NEIGHBOR_LAYERS.map((id) => {
                    const l = OSM_LAYERS.find((x) => x.id === id)!;
                    return <th key={id}>{t(l.name)}</th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {[unit, ...neighbors].map((u) => (
                  <tr key={u} className={u === unit ? "self" : ""}>
                    <th>
                      {u === unit ? (
                        place(u)
                      ) : (
                        <button className="link" onClick={() => go({ page: "district", slug: districtSlug(u) })}>
                          {place(u)}
                        </button>
                      )}
                    </th>
                    <td>{fmt(people(u))}</td>
                    {NEIGHBOR_LAYERS.map((id) => {
                      const v = rate(id, u);
                      return <td key={id}>{Number.isFinite(v) ? fmt(v) : "—"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

const param = (key: string) => {
  const v = new URLSearchParams(location.search).get(key) ?? "";
  return unitBySlug.has(v) ? v : "";
};

export function Compare({ go }: { go: Go }) {
  const [a, setA] = useState(() => param("a") || districtSlug(districts[0]));
  const [b, setB] = useState(() => param("b") || districtSlug(districts[1]));
  const index = usePoiIndex();
  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("a", a);
    url.searchParams.set("b", b);
    replaceFilters(url);
  }, [a, b]);
  const ua = unitBySlug.get(a)!;
  const ub = unitBySlug.get(b)!;
  const rows: { label: string; va: number; vb: number; dec?: number; sub?: [number, number] }[] = [
    { label: t("Əhali, {year}", { year: POP_YEAR }), va: people(ua), vb: people(ub) },
    { label: t("Ərazi, km²"), va: areas[ua] ?? NaN, vb: areas[ub] ?? NaN },
    { label: t("Sıxlıq, nəfər/km²"), va: people(ua) / areas[ua], vb: people(ub) / areas[ub], dec: 1 },
  ];
  if (index.data)
    for (const l of OSM_LAYERS) {
      const na = countIn(index.data.layers[l.file]?.regions, ua);
      const nb = countIn(index.data.layers[l.file]?.regions, ub);
      if (na || nb)
        rows.push({ label: t(l.name), va: (na * PER) / people(ua), vb: (nb * PER) / people(ub), dec: 2, sub: [na, nb] });
    }
  const pick = (value: string, set: (v: string) => void, label: string) => (
    <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
      {districts.map((n) => (
        <option key={n} value={districtSlug(n)}>
          {place(n)}
        </option>
      ))}
    </select>
  );
  const open = (slug: string) => go({ page: "district", slug });
  return (
    <section className="panel compare">
      <h2>{t("Rayon müqayisəsi")}</h2>
      <div className="comparePick">
        {pick(a, setA, t("Birinci rayon"))}
        <button
          className="swap"
          aria-label={t("Yerlərini dəyiş")}
          onClick={() => {
            setA(b);
            setB(a);
          }}
        >
          ⇄
        </button>
        {pick(b, setB, t("İkinci rayon"))}
      </div>
      <p className="note">
        {t("OpenStreetMap-də qeyd olunanlar: 10 min nəfərə düşən say (mötərizədə ümumi say).")} ©{" "}
        <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap iştirakçıları")}</a> · ODbL · {index.data?.date}
      </p>
      <div className="tableWrap">
        <table className="compareTable">
          <thead>
            <tr>
              <th />
              <th>
                <button className="link" onClick={() => open(a)}>
                  {place(ua)}
                </button>
              </th>
              <th>
                <button className="link" onClick={() => open(b)}>
                  {place(ub)}
                </button>
              </th>
              <th>{t("Fərq")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const diff = r.vb ? (r.va - r.vb) / r.vb : NaN;
              const cell = (v: number, other: number, n?: number) => (
                <td className={v > other ? "lead" : ""}>
                  {Number.isFinite(v) ? fmt(v, r.dec) : "—"}
                  {n != null && <small> ({fmt(n)})</small>}
                </td>
              );
              return (
                <tr key={r.label}>
                  <th>{r.label}</th>
                  {cell(r.va, r.vb, r.sub?.[0])}
                  {cell(r.vb, r.va, r.sub?.[1])}
                  <td className={!Number.isFinite(diff) || diff === 0 ? "" : diff > 0 ? "plus" : "minus"}>
                    {Number.isFinite(diff) ? (diff > 0 ? "+" : "") + fmt(diff * 100, 0) + "%" : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
