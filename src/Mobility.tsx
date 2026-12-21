import { useState } from "react";
import { CountUp } from "./shared/CountUp";
import { ArrowUpRight, CarFront } from "lucide-react";
import { Metric, fmt, diff, download } from "./model";
import { label, useSheet } from "./feeds";
import models from "./data/models.json";

const modelYears = Object.values(models as Record<string, Record<string, number>>)
  .flatMap((v) => Object.keys(v).map(Number));
const MODEL_YEARS = Math.min(...modelYears) + "–" + Math.max(...modelYears);
import { colors } from "./Charts";
import { t, td, tk } from "./i18n";

/** Short labels for the fleet breakdown bars. */
const SLICE: Record<string, string> = {
  petrol: tk("Benzin"),
  diesel: tk("Dizel"),
  gas: tk("Qaz"),
  hybrid: tk("Hibrid"),
  ev: tk("Elektrik"),
  new: tk("5 yaşadək"),
  recent: tk("5–10 yaş"),
  old10: tk("10–20 yaş"),
  old20: tk("20 yaşdan çox"),
};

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
            <CarFront /> {t("Avtomobil nəqliyyatı")}
          </h2>
          <button className="link" onClick={() => jump(type)}>
            {full ? t("Qrafikdə bax") : t("Ətraflı")}
            <ArrowUpRight />
          </button>
        </div>
        <div className="tools switches">
          {[
            ["cars", t("Avtomobil parkı")],
            ["firstcar", t("İlkin qeydiyyat")],
            ["trips", t("Sərnişin daşınması")],
            ["ev", t("Elektromobillər")],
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
          <b>
            <CountUp value={fmt(v)} />
          </b>
          <small>
            {td(m.unit)} · {year}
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
            ? t("il ərzində")
            : t("ilin sonuna")}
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
              {t("{from}–{to} illərində dəyişmə: {change}.", {
                from: years[0],
                to: years.at(-1)!,
                change: diff(m, years.at(-1)!, years[0]),
              })}{" "}
            </>
          )}
          {t("Avtomobillərin sayı onlardan nə qədər istifadə olunduğunu göstərmir. Sərnişin daşınmasında eyni şəxs bir neçə dəfə sayıla bilər.")}
        </p>
      </section>
      {cars > 0 && parts.some(Number.isFinite) && (
        <section className="panel">
          <div className="row">
            <h2>{td("Minik avtomobilləri")}</h2>
            <select
              aria-label={t("Bölgü")}
              value={section}
              onChange={(e) => set(e.target.value)}
            >
              <option value="fuel">{t("Yanacaq növü")}</option>
              <option value="age">{t("Yaş qrupu")}</option>
            </select>
          </div>
          <p>
            {year} · {cars ? t("{n} avtomobil", { n: fmt(cars) }) : t("Məlumat yoxdur")}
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
                  {t(SLICE[c])}
                  <b>{fmt(parts[i])}</b>
                  <small>{fmt((parts[i] * 100) / cars, 1) + "%"}</small>
                </button>
              ),
          )}
          <p>
            {!available
              ? t("Bölgü tam deyil.") + " "
              : section === "fuel"
                ? t("Plaq-in hibridlər “Hibrid” qrupuna daxildir.") + " "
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
            <h2>{t("Markalar və model qrupları")} · {year}</h2>
            <button
              className="link"
              disabled={!brands.length}
              onClick={() =>
                download([
                  [t("DSK 28.1"), t("İl"), t("Say")],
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
                ? t("Yoxlanılır…")
                : t("Yerli nüsxə")}
          </p>
          <input
            value={term}
            onChange={(e) => search(e.target.value)}
            placeholder={t("Marka və ya model")}
          />
          {!brands.length && <p>{t("Bu il üçün bölgü yoxdur.")}</p>}
          <div className="models">
            {brands
              .filter((b) => b.name.toLowerCase().includes(term.toLowerCase()))
              .slice(0, more ? brands.length : 10)
              .map((b) => (
                <div key={b.name} className="ranking">
                  <span>{td(b.name)}</span>
                  <b>{fmt(b.value)}</b>
                  <i
                    style={{ width: (b.value * 100) / brands[0].value + "%" }}
                  />
                </div>
              ))}
          </div>
          {brands.length > 10 && (
            <button className="link" onClick={() => show(!more)}>
              {more ? t("Yığ") : t("Hamısını göstər")}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
