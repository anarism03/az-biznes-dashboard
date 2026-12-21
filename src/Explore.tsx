import { decimal } from "./shared/decimal";
import { Illustration } from "./Illustration";
import { useState } from "react";
import { fmt, Metric, source } from "./model";
import { clock } from "./feeds";
import { ArrowUpRight } from "lucide-react";
import { t, td, tk } from "./i18n";
const themes = [
  [tk("Sənaye işçisi"), "staff16", "pay16", "plant15", "salary13", "salary7"],
  [tk("Mühəndis"), "pay54", "staff54", "plant34", "cap26", "pay52"],
  [
    tk("Dənizçi"),
    "az016_1_36",
    "az016_1_4",
    "az016_1_33",
    "az016_1_32",
    "az016_1_38",
  ],
  [
    tk("Müəllim"),
    "salary23",
    "jobs23",
    "cap176",
    "SE.PRM.ENRL",
    "SE.XPD.TOTL.GD.ZS",
  ],
  [tk("Sürücü"), "cars", "ev", "az021_1_4", "trips", "salary15"],
  [
    tk("Tibb işçisi"),
    "salary24",
    "jobs24",
    "cap179",
    "SH.MED.PHYS.ZS",
    "SH.MED.BEDS.ZS",
  ],
  [tk("Fermer"), "salary8", "jobs8", "AG.PRD.CREL.MT", "AG.YLD.CREL.KG", "cap5"],
  [
    tk("Proqramçı"),
    "salary17",
    "cap155",
    "IT.NET.USER.ZS",
    "jobs17",
    "IT.NET.BBND.P2",
  ],
];
const labels: Record<string, string> = {
  staff16: tk("Emal sənayesində işçi sayı"),
  pay16: tk("Emal sənayesində orta əməkhaqqı"),
  plant15: tk("Emal sənayesi müəssisələri"),
  salary13: tk("Tikintidə orta əməkhaqqı"),
  pay54: tk("Maşınqayırmada orta əməkhaqqı"),
  staff54: tk("Maşınqayırmada işçi sayı"),
  plant34: tk("Maşınqayırma müəssisələri"),
  cap26: tk("Emal sənayesinə investisiya"),
  pay52: tk("Elektrik avadanlığı istehsalında əməkhaqqı"),
};
export function Explore({
  data,
  jump,
}: {
  data: Metric[];
  jump: (m: Metric) => void;
}) {
  const [tab, set] = useState(0);
  return (
    <section className="panel explore">
      <div className="row">
        <h2>{t("Mənim peşəm")}</h2>
        <small>{t("Ən son mövcud il")}</small>
      </div>
      <div
        className="illustrated professions"
        role="group"
        aria-label={t("Peşə seçimi")}
      >
        {themes.map(([name], i) => (
          <button key={name} aria-pressed={i === tab} onClick={() => set(i)}>
            <Illustration index={i} />
            <span>{t(name)}</span>
          </button>
        ))}
      </div>
      <div className="topics">
        {themes[tab].slice(1).map((code) => {
          const m = data.find((v) => v.code === code)!;
          const y = Math.max(...Object.keys(m.values).map(Number));
          return (
            <button key={code} onClick={() => jump(m)}>
              <small>
                {td(m.group)} · {y} <ArrowUpRight />
              </small>
              <b>
                {fmt(m.values[y])} {td(m.unit)}
              </b>
              <span>{labels[code] ? t(labels[code]) : m.name}</span>
            </button>
          );
        })}
      </div>
      <p>
        {t("Peşələr yalnız uyğun göstəriciləri tapmağa kömək edir. Əməkhaqqı sahə üzrə orta aylıq nominal məbləğdir və konkret şəxsin qazancını göstərmir.")}
      </p>
    </section>
  );
}
export function Official({
  data,
  jump,
}: {
  data: Metric[];
  jump: (m: Metric) => void;
}) {
  return (
    <section className="panel official">
      <h2>{t("Azərbaycan · rəsmi statistika")}</h2>
      <p>
        {t("Dövlət Statistika Komitəsinin illik cədvəlləri. Tarix serverin mənbəni son uğurlu yoxladığı vaxtdır.")}
      </p>
      {[
        "pop2",
        "salary7",
        "work11",
        "plant4",
        "cap2",
        "az016_1_36",
        "az018_1_9",
        "az021_1_4",
      ].map((code) => {
        const m = data.find((v) => v.code === code)!,
          year = Math.max(...Object.keys(m.values).map(Number));
        return (
          <div className="entry" key={code}>
            <button onClick={() => jump(m)}>
              {code === "pop2" ? t("Əhali · 1 yanvar") : m.name}
            </button>
            <span>
              {fmt(m.values[year])} {td(m.unit)} · {year}
              <small>{m.checked ? clock(m.checked) : t("Yerli nüsxə")}</small>
            </span>
            <a target="_blank" rel="noopener noreferrer" href={source(m, year)}>
              XLS ↗
            </a>
          </div>
        );
      })}
    </section>
  );
}
export function Salary({ rows, end }: { rows: Metric[]; end: number }) {
  const [amount, set] = useState(""),
    [id, choose] = useState(rows[0].code);
  const year = Math.max(
    ...Object.keys(rows[0].values)
      .map(Number)
      .filter((y) => y <= end),
  );
  if (!isFinite(year)) return null;
  const ordered = rows
    .filter((m) => m.values[year] != null)
    .sort((a, b) => b.values[year] - a.values[year]);
  const m = ordered.find((m) => m.code === id) || ordered[0];
  if (!m) return null;
  const base = m.values[year],
    delta = 100 * (decimal(amount) / base - 1);
  return (
    <section className="panel salaries">
      <h2>{t("Əməkhaqqı müqayisəsi")} · {year}</h2>
      <p>
        {t("Aylıq nominal əməkhaqqınızı manatla daxil edin. Hesablama yalnız brauzerinizdə aparılır, heç yerə göndərilmir.")}
      </p>
      <div className="tools">
        <select
          value={m.code}
          aria-label={t("Sahə")}
          onChange={(e) => choose(e.target.value)}
        >
          {ordered.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
        <input
          inputMode="decimal"
          placeholder={t("Aylıq maaş, ₼")}
          aria-label={t("Aylıq maaş")}
          value={amount}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <p>
        {t("Sahə üzrə orta")} <b>{fmt(base)} ₼</b>
        {amount &&
          Number.isFinite(delta) &&
          " · " + t("Fərq") + " " + (delta > 0 ? "+" : "") + fmt(delta) + "%"}
      </p>
      <div className="models">
        {ordered.slice(0, 6).map((item) => (
          <button
            className={"ranking " + (item === m ? "now" : "")}
            key={item.code}
            onClick={() => choose(item.code)}
          >
            <span>{item.name}</span>
            <b>{fmt(item.values[year])} ₼</b>
            <i
              style={{
                width:
                  (item.values[year] * 100) / ordered[0].values[year] + "%",
              }}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
