import { t, td } from "./i18n";
import { CountUp } from "./shared/CountUp";
import { periodLabel } from "./shared/time";
import { clock } from "./feeds";
import { useState, useRef } from "react";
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
  ImageDown,
  ExternalLink,
} from "lucide-react";
import { scaleFor, points, fmt, amount, Metric, source, diff } from "./model";
import {
  officialSectorSharesByYear as shares,
  annualOfficialMacro,
} from "./data/local";

/** The archive's current, incomplete period (e.g. January to April). */
const partial = annualOfficialMacro.find((r) => r.status !== "Tam il");
const lastFull = Object.keys(shares).filter((y) => y !== partial?.year).at(-1);
export const colors = [
  "#2864f6",
  "#05a887",
  "#df3658",
  "#177fbc",
  "#4bbdeb",
  "#ee6082",
  "#224a98",
  "#51c49e",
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
export function Trend({
  m,
  end,
  compare,
  forecast,
}: {
  m: Metric;
  end: number;
  compare: () => void;
  forecast: () => void;
}) {
  const [mode, chart] = useState(0),
    [length, span] = useState(10);
  const plot = useRef<HTMLDivElement>(null);
  function exportPlot() {
    const svg = plot.current?.querySelector("svg");
    if (!svg || !last) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const w = svg.getBoundingClientRect().width,
      h = svg.getBoundingClientRect().height;
    clone.setAttribute("y", "65");
    const ns = "http://www.w3.org/2000/svg";
    const root = document.createElementNS(ns, "svg");
    root.setAttribute("viewBox", "0 0 " + w + " " + (h + 130));
    root.setAttribute("width", String(w * 2));
    root.setAttribute("height", String((h + 130) * 2));
    root.setAttribute("font-family", "sans-serif");
    const bg = document.createElementNS(ns, "rect");
    bg.setAttribute("width", "100%");
    bg.setAttribute("height", "100%");
    bg.setAttribute("fill", "white");
    root.append(bg, clone);
    const label = (str: string, y: number, size = 12) => {
      const node = document.createElementNS(ns, "text");
      node.textContent = str;
      node.setAttribute("x", "8");
      node.setAttribute("y", String(y));
      node.setAttribute("font-size", String(size));
      node.setAttribute("fill", "#132a4c");
      if (str.length * size * 0.6 > w - 12) {
        node.setAttribute("textLength", String(w - 16));
        node.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
      root.append(node);
    };
    label(m.name, 25, 16);
    label(
      first.year +
        "–" +
        last.year +
        " · " +
        (scale === 1e9 ? td("mlrd") + " " : scale === 1e6 ? td("mln") + " " : "") +
        td(m.unit),
      48,
    );
    label(
      "AzərDash · " +
        (m.updated === "DSK"
          ? t("Dövlət Statistika Komitəsi")
          : t("Dünya Bankı") + " · " + m.updated),
      h + 92,
    );
    label(source(m, +last.year), h + 112, 10);
    const result = new XMLSerializer()
      .serializeToString(root)
      .replaceAll("var(--muted)", "#536781")
      .replaceAll("var(--line)", "#d7e3f3")
      .replaceAll("var(--card)", "white");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([result], { type: "image/svg+xml;charset=utf-8" }),
    );
    a.download = m.code + ".svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const data = points(m, end).slice(-length),
    last = data.at(-1);
  const first = data[0],
    values = data.map((p) => p.value);
  const Chart = mode === 0 ? AreaChart : BarChart;
  const scale = scaleFor(Math.max(...values.map(Math.abs)), m.unit);
  return (
    <section className="panel trend" id="trend" tabIndex={-1}>
      <div className="row">
        <h2>{m.name}</h2>
        <div className="tabs">
          {mode !== 2 && last && (
            <button
              aria-label={t("Qrafiki SVG kimi yüklə")}
              title="SVG"
              onClick={exportPlot}
            >
              <ImageDown />
            </button>
          )}
          {[ChartSpline, ChartColumn, Table2].map((Icon, i) => (
            <button
              aria-label={[t("Xətt"), t("Sütun"), t("Cədvəl")][i]}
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
          {scale === 1e9 ? td("mlrd") + " " : scale === 1e6 ? td("mln") + " " : ""}
          {td(m.unit)} · {data[0]?.year}–{last?.year}
        </span>
        <select
          value={length}
          aria-label={t("Dövr")}
          onChange={(e) => span(+e.target.value)}
        >
          <option value="5">{t("Son 5 il")}</option>
          <option value="10">{t("Son 10 il")}</option>
          <option value="100">{t("Bütün dövr")}</option>
        </select>
      </div>
      {last && (
        <div className="insights">
          <div>
            <small>{t("Minimum")}</small>
            <b>
              <CountUp value={fmt(Math.min(...values) / scale)} />
            </b>
          </div>
          <div>
            <small>{t("Orta")}</small>
            <b>
              <CountUp
                value={fmt(values.reduce((s, v) => s + v, 0) / values.length / scale)}
              />
            </b>
          </div>
          <div>
            <small>{t("Maksimum")}</small>
            <b>
              <CountUp value={fmt(Math.max(...values) / scale)} />
            </b>
          </div>
          <div>
            <small>{t("Dövr üzrə dəyişmə")}</small>
            <b>
              {diff(m, +last.year, +first.year) === "—" ? (
                t("Müqayisə yoxdur")
              ) : (
                <CountUp value={diff(m, +last.year, +first.year)} />
              )}
            </b>
          </div>
        </div>
      )}
      <div className="plot" ref={plot}>
        {!last ? (
          t("Məlumat yoxdur")
        ) : mode === 2 ? (
          <table>
            <thead>
              <tr>
                <th>{t("İl")}</th>
                <th>{td(m.unit)}</th>
                <th>{t("İllik fərq")}</th>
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
                    <td>
                      {diff(m, +p.year, +p.year - 1) === "—" ? (
                        <a href={source(m, +p.year)} target="_blank" rel="noopener noreferrer">
                          {t("Mənbə")} ↗
                        </a>
                      ) : (
                        diff(m, +p.year, +p.year - 1)
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <ResponsiveContainer>
            <Chart
              data={data.map((p) => ({ ...p, year: +p.year }))}
              margin={{ left: 0, right: 18, top: 12, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--line)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="year"
                type={mode === 0 && data.length > 1 ? "number" : "category"}
                domain={["dataMin", "dataMax"]}
                allowDecimals={false}
                padding={{ left: 12, right: 12 }}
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
                  dot={{
                    r: data.length > 18 ? 2 : 3,
                    fill: "var(--card)",
                    strokeWidth: 2,
                  }}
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
      <small className="sheetStatus">
        {m.checked
          ? (m.updated === "DSK" ? t("DSK ilə yoxlanılıb") : t("API ilə yoxlanılıb")) +
            " · " +
            clock(m.checked)
          : t("Yerli nüsxə")}
        {m.code === "SP.POP.TOTL"
          ? " · " + t("İlin ortasına")
          : m.code.startsWith("pop")
            ? " · " + t("İlin əvvəlinə və ya siyahıyaalma tarixinə")
            : ""}
      </small>
      <div className="row trendActions">
        <a className="foot" href={source(m, +last?.year!)} target="_blank" rel="noopener noreferrer">
          <Database />
          {m.updated === "DSK"
            ? t("Dövlət Statistika Komitəsi")
            : t("Dünya Bankı") + " · " + m.updated}
          <ExternalLink />
        </a>
        {points(m,end).length>=5 && <button className="link" onClick={forecast}>{t("Proqnoz")} ↗</button>}
        <button className="link" onClick={compare}>
          {t("Başqa göstərici ilə müqayisə et")} ↗
        </button>
      </div>
    </section>
  );
}
export function Sectors({ end }: { end: number }) {
  const [year, set] = useState(shares[end] ? String(end) : lastFull ?? "");
  const data = shares[year];
  return (
    <section className="panel">
      <div className="row">
        <h2>{t("ÜDM-in strukturu")}</h2>
        <select
          value={year}
          aria-label={t("Dövr")}
          onChange={(e) => set(e.target.value)}
        >
          {Object.keys(shares).map((y) => (
            <option value={y} key={y}>
              {y === partial?.year ? periodLabel(partial.period) : y}
            </option>
          ))}
        </select>
      </div>
      <div className="donut">
        <PieChart width={176} height={176}>
          <Pie
            data={data.map((x) => ({ ...x, sector: td(x.sector) }))}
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
          {t("ÜDM")}<small>{year}</small>
        </strong>
      </div>
      {data.map((s, i) => (
        <div className="legend" key={i}>
          <i style={{ background: colors[i] }} />
          {td(s.sector)}
          <b>{fmt(s.share)}%</b>
        </div>
      ))}
      <p>{t("DSK")} · {year === partial?.year ? periodLabel(partial.period) : t("Tam il")}</p>
    </section>
  );
}
