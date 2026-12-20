import { useState } from "react";
import {
  ResponsiveContainer,
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ChartColumn,
  ChartSpline,
  Table2,
  Database,
  ExternalLink,
} from "lucide-react";
import { points, fmt, amount, Metric, source, diff } from "./model";
import { officialSectorSharesByYear as shares } from "./data/local";
export const colors = [
  "#2864f6",
  "#05a887",
  "#8857e9",
  "#f18233",
  "#4bbdeb",
  "#ee6082",
  "#224a98",
  "#ecc145",
  "#a4b2c9",
];
export function Spark({
  m,
  end,
  color,
}: {
  m: Metric;
  end: number;
  color: string;
}) {
  const data = points(m, end)
    .slice(-12)
    .map((p) => p.value);
  const min = Math.min(...data),
    range = Math.max(...data) - min;
  return (
    <svg className="spark" viewBox="0 0 94 36">
      <polyline
        fill="none"
        strokeWidth="2.4"
        stroke={color}
        strokeLinejoin="round"
        strokeLinecap="round"
        points={data
          .map((v, i) =>
            [
              2 + (89 * i) / (data.length - 1 || 1),
              32 - ((v - min) * 28) / (range || 1),
            ].join(","),
          )
          .join(" ")}
      />
    </svg>
  );
}
export function Trend({ m, end }: { m: Metric; end: number }) {
  const [mode, chart] = useState(0),
    [length, span] = useState(10);
  const data = points(m, end).slice(-length),
    last = data.at(-1);
  const Chart = mode === 0 ? AreaChart : BarChart;
  const scale =
    Math.max(...data.map((p) => p.value)) >= 1e9
      ? 1e9
      : Math.max(...data.map((p) => p.value)) >= 1e6
        ? 1e6
        : 1;
  return (
    <section className="panel trend">
      <div className="row">
        <h2>{m.name}</h2>
        <div className="tabs">
          {[ChartSpline, ChartColumn, Table2].map((Icon, i) => (
            <button
              aria-label={["Xətt", "Sütun", "Cədvəl"][i]}
              className={mode === i ? "on" : ""}
              onClick={() => chart(i)}
              key={i}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      <div className="row sub">
        <span>
          <i />
          {scale === 1e9 ? "mlrd " : scale === 1e6 ? "mln " : ""}
          {m.unit} · {data[0]?.year}–{last?.year}
        </span>
        <select
          value={length}
          aria-label="Müşahidə sayı"
          onChange={(e) => span(+e.target.value)}
        >
          <option value="5">Son 5 qeyd</option>
          <option value="10">Son 10 qeyd</option>
          <option value="100">Bütün dövr</option>
        </select>
      </div>
      <div className="plot">
        {!last ? (
          "Məlumat yoxdur"
        ) : mode === 2 ? (
          <table>
            <thead>
              <tr>
                <th>İl</th>
                <th>{m.unit}</th>
                <th>İllik fərq</th>
              </tr>
            </thead>
            <tbody>
              {data
                .slice()
                .reverse()
                .map((p) => (
                  <tr key={p.year}>
                    <td>{p.year}</td>
                    <td>{fmt(p.value)}</td>
                    <td>{diff(m, +p.year, +p.year - 1)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <ResponsiveContainer>
            <Chart
              data={data}
              margin={{ left: 0, right: 18, top: 12, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--line)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="year"
                tickLine={false}
                axisLine={false}
                dy={7}
                minTickGap={10}
                tick={{ fontSize: 11, fill: "var(--muted)" }}
              />
              <YAxis
                width={54}
                domain={mode === 0 ? ["auto", "auto"] : [0, "auto"]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                tickFormatter={(v) => fmt(v / scale)}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                }}
                formatter={(v: number) => [amount(v, m.unit), m.name]}
              />
              {mode === 0 ? (
                <Area
                  dataKey="value"
                  strokeWidth={3}
                  stroke={colors[0]}
                  fill={colors[0]}
                  fillOpacity={0.085}
                  dot={{ r: 4, fill: "var(--card)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ) : (
                <Bar
                  dataKey="value"
                  fill={colors[0]}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={38}
                  isAnimationActive={false}
                />
              )}
            </Chart>
          </ResponsiveContainer>
        )}
      </div>
      <a className="foot" href={source(m, +last?.year!)} target="_blank">
        <Database />
        {m.updated === "DSK"
          ? "Dövlət Statistika Komitəsi"
          : "Dünya Bankı · " + m.updated}
        <ExternalLink />
      </a>
    </section>
  );
}
export function Sectors() {
  const [year, set] = useState("2025");
  const data = shares[year];
  return (
    <section className="panel">
      <div className="row">
        <h2>ÜDM-in strukturu</h2>
        <select
          value={year}
          aria-label="ÜDM dövrü"
          onChange={(e) => set(e.target.value)}
        >
          {Object.keys(shares).map((y) => (
            <option value={y} key={y}>
              {y === "2026" ? "2026 · I–IV" : y}
            </option>
          ))}
        </select>
      </div>
      <div className="donut">
        <PieChart width={176} height={176}>
          <Pie
            data={data}
            innerRadius={58}
            outerRadius={84}
            dataKey="share"
            nameKey="sector"
            stroke="var(--card)"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {data.map((x, i) => (
              <Cell key={x.sector} fill={colors[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
        <strong>
          ÜDM<small>{year}</small>
        </strong>
      </div>
      {data.map((s, i) => (
        <div className="legend" key={i}>
          <i style={{ background: colors[i] }} />
          {s.sector}
          <b>{fmt(s.share)}%</b>
        </div>
      ))}
      <p>DSK · {year === "2026" ? "Yanvar–aprel" : "Tam il"}</p>
    </section>
  );
}
