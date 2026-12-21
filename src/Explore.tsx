import { Illustration } from "./Illustration";
import { useState } from "react";
import { fmt, Metric, source } from "./model";
import { clock } from "./feeds";
import { ArrowUpRight } from "lucide-react";
const themes = [
  ["Sənaye işçisi", "staff16", "pay16", "plant15", "salary13", "salary7"],
  ["Mühəndis", "pay54", "staff54", "plant34", "cap26", "pay52"],
  [
    "Dənizçi",
    "az016_1_36",
    "az016_1_4",
    "az016_1_33",
    "az016_1_32",
    "az016_1_38",
  ],
  [
    "Müəllim",
    "salary23",
    "jobs23",
    "cap176",
    "SE.PRM.ENRL",
    "SE.XPD.TOTL.GD.ZS",
  ],
  ["Sürücü", "cars", "ev", "az021_1_4", "trips", "salary15"],
  [
    "Tibb işçisi",
    "salary24",
    "jobs24",
    "cap179",
    "SH.MED.PHYS.ZS",
    "SH.MED.BEDS.ZS",
  ],
  ["Fermer", "salary8", "jobs8", "AG.PRD.CREL.MT", "AG.YLD.CREL.KG", "cap5"],
  [
    "Proqramçı",
    "salary17",
    "cap155",
    "IT.NET.USER.ZS",
    "jobs17",
    "IT.NET.BBND.P2",
  ],
];
const labels: Record<string, string> = {
  staff16: "Emalda işçi sayı",
  pay16: "Emalda orta maaş",
  plant15: "Emal müəssisələri",
  salary13: "Tikintidə orta maaş",
  pay54: "Maşınqayırmada orta maaş",
  staff54: "Maşınqayırmada işçilər",
  plant34: "Maşınqayırma müəssisələri",
  cap26: "Emala investisiya",
  pay52: "Elektrik avadanlıqları · maaş",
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
        <h2>Mənim sahəm</h2>
        <small>Son mövcud il</small>
      </div>
      <div
        className="illustrated professions"
        role="group"
        aria-label="Peşə seçimi"
      >
        {themes.map(([name], i) => (
          <button key={name} aria-pressed={i === tab} onClick={() => set(i)}>
            <Illustration index={i} />
            <span>{name}</span>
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
                {m.group} · {y} <ArrowUpRight />
              </small>
              <b>
                {fmt(m.values[y])} {m.unit}
              </b>
              <span>{labels[code] || m.name}</span>
            </button>
          );
        })}
      </div>
      <p>
        Peşələr mövzunu tapmaq üçündür. Maaş aylıq nominal sahə ortalamasıdır və
        fərdi qazancı göstərmir.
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
      <h2>Azərbaycan · rəsmi statistika</h2>
      <p>
        Dövlət Statistika Komitəsinin illik cədvəlləri. Tarix serverin son
        uğurlu mənbə yoxlamasını göstərir.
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
              {code === "pop2" ? "Əhali · 1 yanvar" : m.name}
            </button>
            <span>
              {fmt(m.values[year])} {m.unit} · {year}
              <small>{m.checked ? clock(m.checked) : "Yerli nüsxə"}</small>
            </span>
            <a target="_blank" href={source(m, year)}>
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
    delta = 100 * (Number(amount) / base - 1);
  return (
    <section className="panel salaries">
      <h2>Maaş müqayisəsi · {year}</h2>
      <p>
        Aylıq nominal məbləği manatla daxil edin. Hesablama yalnız brauzerinizdə
        aparılır.
      </p>
      <div className="tools">
        <select
          value={m.code}
          aria-label="Sahə üzrə maaş"
          onChange={(e) => choose(e.target.value)}
        >
          {ordered.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          placeholder="Aylıq maaş, ₼"
          aria-label="Aylıq maaş"
          value={amount}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <p>
        Orta maaş <b>{fmt(base)} ₼</b>
        {amount &&
          +amount >= 0 &&
          " · Fərq " + (delta > 0 ? "+" : "") + fmt(delta) + "%"}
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
