import { useState } from "react";
import { ArrowUpRight, CarFront } from "lucide-react";
import { Metric, fmt, diff, download } from "./model";
import { label, useSheet } from "./feeds";
import models from "./data/models.json";

const modelYears = Object.values(models as Record<string, Record<string, number>>)
  .flatMap((v) => Object.keys(v).map(Number));
const MODEL_YEARS = Math.min(...modelYears) + "–" + Math.max(...modelYears);
import { colors } from "./Charts";

export function Mobility({
  data,
  year,
  full,
  jump,
}: {
  data: Metric[];
  year: number;
  full: boolean;
  jump: (id: string) => void;
}) {
  const [section, set] = useState("fuel"),
    [term, search] = useState(""),
    [more, show] = useState(false);
  const get = (code: string) => data.find((m) => m.code === code)!;
  const sheet = useSheet(full ? "transport/028_1" : "");
  const live = sheet.value?.series;
  const brands = Object.entries(
    models as Record<string, Record<number, number>>,
  )
    .map(([name, values], i) => ({
      name,
      value: live ? live[5 + i]?.[year] : values[year],
    }))
    .filter((b) => Number.isFinite(b.value))
    .sort((a, b) => b.value - a.value);
  const slices =
    section === "fuel"
      ? ["petrol", "diesel", "gas", "hybrid", "ev"]
      : ["new", "recent", "old10", "old20"];
  const cars = get("passenger").values[year];
  const parts = slices.map((c) => get(c).values[year]);
  const available =
    parts.every(Number.isFinite) && cars === parts.reduce((a, b) => a + b, 0);
  const [selected, select] = useState("cars");
  const type = get(selected).values[year] != null ? selected : "cars";
  const m = get(type),
    v = m.values[year];
  const years = Array.from({ length: 10 }, (_, i) => year - 9 + i).filter((y) =>
    Number.isFinite(m.values[y]),
  );
  const peak = Math.max(...years.map((y) => m.values[y]));
  return (
    <div className="grid mobility">
      <section className="panel">
        <div className="row">
          <h2>
            <CarFront /> Avtomobil nəqliyyatı
          </h2>
          <button className="link" onClick={() => jump(type)}>
            {full ? "Təhlil" : "Ətraflı"}
            <ArrowUpRight />
          </button>
        </div>
        <div className="tools switches">
          {[
            ["cars", "Avtomobil"],
            ["firstcar", "İlkin qeydiyyat"],
            ["trips", "Sərnişin"],
            ["ev", "Elektrik"],
          ]
            .filter(([id]) => get(id).values[year] != null)
            .map(([id, name]) => (
              <button
                className={type === id ? "chip on" : "chip"}
                key={id}
                onClick={() => select(id)}
              >
                {name}
              </button>
            ))}
        </div>
        <div className="snapshot">
          <b>{fmt(v)}</b>
          <small>
            {m.unit} · {year}
          </small>
          {diff(m, year, year - 1) !== "—" && (
            <em
              className={diff(m, year, year - 1).startsWith("-") ? "down" : ""}
            >
              {diff(m, year, year - 1)}
            </em>
          )}
        </div>
        <small>
          {m.name} ·{" "}
          {type === "firstcar" || type === "trips"
            ? "il ərzində"
            : "ilin sonuna"}
        </small>
        <div className="history">
          {years.map((y) => (
            <button
              className={y === year ? "now" : ""}
              key={y}
              onClick={() => jump(type)}
              title={y + " · " + fmt(m.values[y])}
            >
              <span style={{ height: (m.values[y] / peak) * 80 + "%" }} />
              {String(y).slice(-2)}
            </button>
          ))}
        </div>
        <p>
          {years.length > 1 && diff(m, years.at(-1)!, years[0]) !== "—" && (
            <>
              {years[0]}–{years.at(-1)} · {diff(m, years.at(-1)!, years[0])}{" "}
              dəyişmə.{" "}
            </>
          )}
          Parkın sayı istifadə tezliyini ölçmür. Sərnişin daşınmasında eyni şəxs
          bir neçə dəfə sayıla bilər.
        </p>
      </section>
      {cars > 0 && parts.some(Number.isFinite) && (
        <section className="panel">
          <div className="row">
            <h2>Minik avtomobilləri</h2>
            <select
              aria-label="Parkın bölgüsü"
              value={section}
              onChange={(e) => set(e.target.value)}
            >
              <option value="fuel">Enerji növü</option>
              <option value="age">Yaş qrupu</option>
            </select>
          </div>
          <p>
            {year} · {cars ? fmt(cars) + " avtomobil" : "Məlumat yoxdur"}
          </p>
          {available && (
            <div className="strip">
              {parts.map((n, i) => (
                <span
                  key={i}
                  style={{
                    width: (n * 100) / cars + "%",
                    background: colors[i],
                  }}
                />
              ))}
            </div>
          )}
          {slices.map(
            (c, i) =>
              parts[i] != null && (
                <button key={c} className="part" onClick={() => jump(c)}>
                  <i style={{ background: colors[i] }} />
                  {get(c)
                    .name.replace(" minik avtomobilləri", "")
                    .replace("Minik · ", "")}
                  <b>{fmt(parts[i])}</b>
                  <small>{fmt((parts[i] * 100) / cars, 1) + "%"}</small>
                </button>
              ),
          )}
          <p>
            {!available
              ? "Bölgü tam deyil. "
              : section === "fuel"
                ? "Plaq-in modellər hibridlərin tərkibindədir. "
                : ""}
            <a
              href={
                "https://www.stat.gov.az/source/transport/az/" +
                (section === "fuel" ? "027" : "026") +
                "_1.xls"
              }
            >
              DSK · {year} ↗
            </a>
          </p>
        </section>
      )}
      {full && brands.length > 0 && (
        <section className="panel brandStats">
          <div className="row">
            <h2>Marka və model qrupları · {year}</h2>
            <button
              className="link"
              disabled={!brands.length}
              onClick={() =>
                download([
                  ["DSK 28.1", "İl", "Ədəd"],
                  ...brands.map((b) => [b.name, year, b.value]),
                ])
              }
            >
              CSV ↓
            </button>
          </div>
          <p>
            <a href="https://www.stat.gov.az/source/transport/az/028_1.xls">
              DSK · {MODEL_YEARS} ↗
            </a>{" "}
            ·{" "}
            {live
              ? label(sheet, sheet.value?.checked)
              : sheet.busy
                ? "Yoxlanılır…"
                : "Yerli nüsxə"}
          </p>
          <input
            value={term}
            onChange={(e) => search(e.target.value)}
            placeholder="Marka və ya model"
          />
          {!brands.length && <p>Bu il üçün bölgü yoxdur.</p>}
          <div className="models">
            {brands
              .filter((b) => b.name.toLowerCase().includes(term.toLowerCase()))
              .slice(0, more ? brands.length : 10)
              .map((b) => (
                <div key={b.name} className="ranking">
                  <span>{b.name}</span>
                  <b>{fmt(b.value)}</b>
                  <i
                    style={{ width: (b.value * 100) / brands[0].value + "%" }}
                  />
                </div>
              ))}
          </div>
          {brands.length > 10 && (
            <button className="link" onClick={() => show(!more)}>
              {more ? "Yığ" : "Hamısını göstər"}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
