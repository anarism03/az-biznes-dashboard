import {
  LineChart,
  ResponsiveContainer,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { Download } from "lucide-react";
import archive from "../data/countries.json";
import { t, td, tk } from "../i18n";
import { label, useFeed, useReportFeed } from "../feeds";
import { download, fmt, type Metric } from "../model";
import { CURRENT_YEAR } from "../shared/time";
import { compact } from "./Forecast";

const countries = [
  ["AZE", tk("Azərbaycan"), "#1e66ec"],
  ["TUR", tk("Türkiyə"), "#e2445c"],
  ["GEO", tk("Gürcüstan"), "#059574"],
  ["KAZ", tk("Qazaxıstan"), "#7587a3"],
];
type Dataset = Record<string, Record<number, number>>;
const series: Record<string, Dataset> = archive.values;
const sharedYears = (data: Dataset) =>
  Object.keys(data.AZE)
    .map(Number)
    .filter((y) => countries.every(([id]) => Number.isFinite(data[id]?.[y])))
    .sort((a, b) => a - b);

async function refresh(code: string, signal: AbortSignal) {
  const url =
    "https://api.worldbank.org/v2/country/AZE;TUR;GEO;KAZ/indicator/" +
    code +
    "?format=json&per_page=200&date=2000:" +
    CURRENT_YEAR;
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error();
  const [meta, rows] = await response.json();
  if (
    !Array.isArray(rows) ||
    !/^\d{4}-\d\d-\d\d$/.test(meta?.lastupdated) ||
    meta.lastupdated < archive.updated
  )
    throw Error();
  const values: Dataset = Object.fromEntries(countries.map(([id]) => [id, {}]));
  for (const row of rows) {
    const year = Number(row.date);
    if (
      row.indicator?.id === code &&
      Object.hasOwn(values, row.countryiso3code) &&
      Number.isFinite(row.value) &&
      Number.isInteger(year) &&
      year >= 2000 &&
      year <= CURRENT_YEAR
    )
      values[row.countryiso3code][year] = row.value;
  }
  const available = new Set(sharedYears(values));
  if (sharedYears(series[code]).some((y) => !available.has(y)))
    throw Error();
  return { values, updated: String(meta.lastupdated) };
}
export function Countries({
  data,
  query,
  go,
}: {
  data: Metric[];
  query: URLSearchParams;
  go: (v: Record<string, string>) => void;
}) {
  const available = data.filter((m) => Object.hasOwn(series, m.code));
  const m =
    available.find((m) => m.code === query.get("indicator")) ??
    available.find((m) => m.code === "NY.GDP.PCAP.CD") ??
    available[0];
  const feed = useFeed(
    "countries:" + m.code,
    360,
    (signal) => refresh(m.code, signal),
    10000,
  );
  useReportFeed(feed);
  const values = feed.value?.values ?? series[m.code];
  const years = sharedYears(values);
  const year =
    years.find((y) => String(y) === query.get("year")) ?? years.at(-1)!;
  const chart = years.map((year) => ({
    year,
    ...Object.fromEntries(countries.map(([id]) => [id, values[id][year]])),
  }));
  const url =
    "https://data.worldbank.org/indicator/" + m.code + "?locations=AZ-TR-GE-KZ";
  const exportData = () =>
    download([
      [t("İl"), t("Ölkə"), m.name, t("Vahid"), t("Mənbə")],
      ...years.flatMap((y) =>
        countries.map(([id, name]) => [
          y,
          t(name),
          values[id][y],
          td(m.unit),
          url,
        ]),
      ),
    ]);
  return (
    <section className="panel benchmarks">
      <div className="row">
        <h2>{t("Ölkələrin müqayisəsi")}</h2>
        <button onClick={exportData}>
          <Download /> CSV
        </button>
      </div>
      <p>
        {t("Yalnız dörd ölkə üzrə ortaq illər")} · {available.length}{" "}
        {t("göstərici")}
      </p>
      <div className="studyLinks">
        <select
          value={m.code}
          onChange={(e) => go({ indicator: e.target.value, year: "" })}
          aria-label={t("Göstərici")}
        >
          {available.map((m) => (
            <option key={m.code} value={m.code}>
              {m.name} · {td(m.unit)}
            </option>
          ))}
        </select>
        <select
          value={year}
          aria-label={t("İl")}
          onChange={(e) => go({ year: e.target.value })}
        >
          {[...years].reverse().map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
      <div className="modelKey">
        {countries.map(([id, name, color]) => (
          <span key={id} style={{ "--series": color } as React.CSSProperties}>
            {t(name)}
          </span>
        ))}
      </div>
      <div className="labplot">
        <ResponsiveContainer>
          <LineChart data={chart} margin={{ right: 18, top: 12 }}>
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 4"
              stroke="var(--line)"
            />
            <XAxis
              type="number"
              dataKey="year"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              domain={["dataMin", "dataMax"]}
            />
            <YAxis
              width={65}
              tickFormatter={compact}
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              domain={["auto", "auto"]}
            />
            <Tooltip
              formatter={(v: number) => fmt(v, 3)}
              contentStyle={{
                background: "var(--card)",
                borderColor: "var(--line)",
              }}
            />
            <ReferenceLine
              x={year}
              stroke="var(--muted)"
              strokeDasharray="4 4"
            />
            {countries.map(([id, name, color], i) => (
              <Line
                key={id}
                dataKey={id}
                stroke={color}
                strokeWidth={i ? 2 : 3}
                name={t(name)}
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {[...countries]
        .sort(([a], [b]) => values[b][year] - values[a][year])
        .map(([id, name, color]) => (
          <div className="entry" key={id}>
            <span style={{ borderLeft: "4px solid " + color, paddingLeft: 10 }}>
              {t(name)}
            </span>
            <strong>
              {fmt(values[id][year], 3)} {td(m.unit)}
            </strong>
          </div>
        ))}
      <div className="studyLinks">
        <a target="_blank" rel="noreferrer" href={url}>
          {t("Dünya Bankı")} · {feed.value?.updated ?? archive.updated} ↗
        </a>
        <small>
          {feed.value || feed.busy ? label(feed) : t("Yerli nüsxə")}
        </small>
      </div>
    </section>
  );
}
