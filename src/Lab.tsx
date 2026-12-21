import { lazy, Suspense } from "react";
import { ChartScatter, TrendingUp, Globe2, Network } from "lucide-react";
import { Forecast } from "./research/Forecast";
import "./research/Research.css";
const Countries = lazy(() =>
  import("./research/Countries").then((m) => ({ default: m.Countries })),
);
const Clusters = lazy(() =>
  import("./research/Clusters").then((m) => ({ default: m.Clusters })),
);
import { locale, t, td } from "./i18n";
import {
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Line,
  LineChart,
  XAxis,
  YAxis,
  ScatterChart,
  Scatter,
  ReferenceLine,
} from "recharts";
import { Download, Printer, ArrowLeftRight } from "lucide-react";
import { paired, pearson, growth, regression } from "./analysis";
import { Metric, fmt, groups, download, source } from "./model";

export function Lab({
  data,
  query,
  go,
}: {
  data: Metric[];
  query: URLSearchParams;
  go: (v: Record<string, string>) => void;
}) {
  const x =
    data.find((m) => m.code === query.get("x")) ||
    data.find((m) => m.code === "cars")!;
  const y =
    data.find((m) => m.code === query.get("y")) ||
    data.find((m) => m.code === "SP.POP.TOTL")!;
  const years = Array.from(
    new Set(data.flatMap((m) => Object.keys(m.values).map(Number))),
  ).sort((a, b) => a - b);
  const start = years.find((v) => String(v) === query.get("from")) || 2015;
  const end =
    years.find((v) => String(v) === query.get("to") && v >= start) ||
    years.at(-1)!;
  const changes = query.get("mode") === "delta";
  /** Last year both series have, so presets stay current as new data arrives. */
  const latest = (a: string, b: string) => {
    const va = data.find((m) => m.code === a)?.values ?? {};
    const vb = data.find((m) => m.code === b)?.values ?? {};
    const common = Object.keys(va)
      .map(Number)
      .filter((t) => Number.isFinite(vb[t]));
    return String(common.length ? Math.max(...common) : years.at(-1));
  };
  const common = paired(x, y, start, end);
  const samples = changes ? paired(x, y, start, end, true) : common;
  const r = pearson(samples);
  const fit = x === y || r === null ? null : regression(samples);
  const mode = query.get("view") ?? "";
  const forecast = mode === "forecast";
  const horizon =
    [1, 2, 3, 4, 5].find((n) => String(n) === query.get("h")) ?? 5;
  const tabs = [
    ["", t("Müqayisə"), ChartScatter],
    ["forecast", t("Proqnoz"), TrendingUp],
    ["countries", t("Ölkələr"), Globe2],
    ["clusters", t("Klasterlər"), Network],
  ] as const;
  const menu = (
    <div className="studyTabs">
      {tabs.map(([view, title, Icon]) => (
        <button
          key={view}
          aria-pressed={mode === view}
          onClick={() => go({ view })}
        >
          <Icon />
          {title}
        </button>
      ))}
    </div>
  );
  if (mode === "countries" || mode === "clusters")
    return (
      <div className="lab">
        {menu}
        <Suspense
          fallback={<section className="panel">{t("Yüklənir…")}</section>}
        >
          {mode === "countries" ? (
            <Countries data={data} query={query} go={go} />
          ) : (
            <Clusters query={query} go={go} />
          )}
        </Suspense>
      </div>
    );
  const first = common[0],
    last = common.at(-1);
  const indexed =
    first?.x > 0 && first?.y > 0
      ? common.map((p) => ({
          year: p.year,
          x: (p.x * 100) / first.x,
          y: (p.y * 100) / first.y,
        }))
      : [];
  const options = groups.map((g) => (
    <optgroup key={g} label={td(g)}>
      {data
        .filter((m) => m.group === g)
        .map((m) => (
          <option key={m.code} value={m.code}>
            {m.name}
          </option>
        ))}
    </optgroup>
  ));
  const tick = { fontSize: 11, fill: "var(--muted)" };
  const box = {
    background: "var(--card)",
    border: "1px solid var(--line)",
    borderRadius: 10,
  };
  const raw = [
    [
      t("İl"),
      x.name + " (" + td(x.unit) + ")",
      y.name + " (" + td(y.unit) + ")",
      t("X mənbəsi"),
      t("Y mənbəsi"),
      t("Çevirmə"),
    ],
    ...samples.map((p) => [
      p.year,
      p.x,
      p.y,
      source(x, p.year),
      source(y, p.year),
      changes ? t("İllik mütləq fərq") : t("Səviyyə"),
    ]),
  ];
  return (
    <div className="lab">
      {menu}
      <section className="panel">
        <div className="row">
          <h2>{forecast ? t("Proqnoz") : t("İki göstəricinin müqayisəsi")}</h2>
          {forecast ? (
            <button aria-label={t("Çap et")} onClick={() => print()}>
              <Printer />
            </button>
          ) : (
            <button
              aria-label={t("X və Y-in yerini dəyiş")}
              onClick={() => go({ x: y.code, y: x.code })}
            >
              <ArrowLeftRight />
            </button>
          )}
        </div>
        {!forecast && x === y && (
          <p>
            {t(
              "Eyni göstərici seçilib. Əlaqəni araşdırmaq üçün iki fərqli göstərici seçin.",
            )}
          </p>
        )}
        <div className={forecast ? "labfields singleMetric" : "labfields"}>
          {(forecast ? [x] : [x, y]).map((m, i) => (
            <label key={i}>
              <i style={{ background: i ? "#079678" : "#2162eb" }} />
              {i ? " Y" : " X"} · {td(m.unit)}
              <select
                value={m.code}
                onChange={(e) => go({ [i ? "y" : "x"]: e.target.value })}
              >
                {options}
              </select>
            </label>
          ))}
          <label>
            {t("Başlanğıc il")}
            <select
              value={start}
              onChange={(e) => go({ from: e.target.value })}
            >
              {years
                .filter((t) => t <= end)
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
          </label>
          <label>
            {t("Son il")}
            <select value={end} onChange={(e) => go({ to: e.target.value })}>
              {years
                .filter((t) => t >= start)
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
          </label>
        </div>
        {!forecast && (
          <div className="tools">
            <button
              className="chip"
              onClick={() =>
                go({
                  x: "ev",
                  y: "hybrid",
                  from: "2018",
                  to: latest("ev", "hybrid"),
                })
              }
            >
              {t("Elektromobil və hibrid")}
            </button>
            <button
              className="chip"
              onClick={() =>
                go({
                  x: "NY.GDP.MKTP.KD.ZG",
                  y: "SL.UEM.TOTL.ZS",
                  from: "2000",
                  to: latest("NY.GDP.MKTP.KD.ZG", "SL.UEM.TOTL.ZS"),
                })
              }
            >
              {t("İqtisadi artım və işsizlik")}
            </button>
            <button
              className="chip"
              onClick={() =>
                go({
                  x: "cars",
                  y: "SP.POP.TOTL",
                  from: "2015",
                  to: latest("cars", "SP.POP.TOTL"),
                })
              }
            >
              {t("Avtomobil sayı və əhali")}
            </button>
          </div>
        )}
      </section>
      {forecast ? (
        <Forecast
          metric={x}
          start={start}
          end={end}
          horizon={horizon}
          go={go}
        />
      ) : !last ? (
        <section className="panel">
          {t(
            "Bu dövrdə hər iki göstəricinin məlumatı olan il yoxdur. İlləri və ya göstəriciləri dəyişin.",
          )}
        </section>
      ) : (
        <>
          <div className="grid">
            <section className="panel">
              <h2>{t("İndeks dinamikası")}</h2>
              <p>
                {first.year} = 100 · {t("{n} ortaq il", { n: common.length })}
              </p>
              <div className="labplot">
                {indexed.length ? (
                  <ResponsiveContainer>
                    <LineChart data={indexed} margin={{ top: 10, right: 16 }}>
                      <CartesianGrid
                        vertical={false}
                        stroke="var(--line)"
                        strokeDasharray="4 4"
                      />
                      <XAxis
                        type="number"
                        dataKey="year"
                        domain={["dataMin", "dataMax"]}
                        tick={tick}
                        allowDecimals={false}
                      />
                      <YAxis width={52} domain={["auto", "auto"]} tick={tick} />
                      <ReferenceLine
                        y={100}
                        stroke="var(--muted)"
                        strokeDasharray="3 3"
                      />
                      <Tooltip
                        contentStyle={box}
                        formatter={(v: number) => fmt(v)}
                      />
                      <Line
                        name="X"
                        dataKey="x"
                        stroke="#2162eb"
                        strokeWidth={2.5}
                        isAnimationActive={false}
                      />
                      <Line
                        name="Y"
                        dataKey="y"
                        stroke="#079678"
                        strokeWidth={2.5}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  t(
                    "İndeks üçün hər iki göstəricinin başlanğıc dəyəri müsbət olmalıdır.",
                  )
                )}
              </div>
              {[x, y].map((m, i) => {
                const v = growth(
                  m.values[first.year],
                  m.values[last.year],
                  last.year - first.year,
                );
                return (
                  <div className="entry" key={i}>
                    <a
                      href={source(m, last.year)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {i ? "Y" : "X"} · {m.name} ↗
                    </a>
                    <b>{v === null ? t("Hesablanmır") : fmt(v) + "%"}</b>
                  </div>
                );
              })}
              <small>
                {t("Orta illik mürəkkəb artım (CAGR)")} · {first.year}–
                {last.year}
              </small>
            </section>
            <section className="panel">
              <div className="row">
                <h2>{t("Korrelyasiya")}</h2>
                <select
                  aria-label={t("Korrelyasiya üsulu")}
                  value={changes ? "delta" : "level"}
                  onChange={(e) => go({ mode: e.target.value })}
                >
                  <option value="level">{t("Səviyyələr")}</option>
                  <option value="delta">{t("İllik fərqlər")}</option>
                </select>
              </div>
              <p>
                {t("Pirson r")} ={" "}
                <b>{r === null ? t("Hesablanmır") : fmt(r, 3)}</b> · n ={" "}
                {samples.length}
              </p>
              <div className="labplot">
                {samples.length ? (
                  <ResponsiveContainer>
                    <ScatterChart margin={{ top: 10, right: 26 }}>
                      <CartesianGrid
                        stroke="var(--line)"
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        type="number"
                        name="X"
                        dataKey="x"
                        domain={["auto", "auto"]}
                        tick={tick}
                        tickFormatter={short}
                      />
                      <YAxis
                        width={60}
                        type="number"
                        name="Y"
                        dataKey="y"
                        domain={["auto", "auto"]}
                        tick={tick}
                        tickFormatter={short}
                      />
                      <Tooltip
                        content={({ payload }) => {
                          const p = payload?.[0]?.payload;
                          return p ? (
                            <div className="tip">
                              {p.year}
                              <br />X · {fmt(p.x)} {td(x.unit)}
                              <br />Y · {fmt(p.y)} {td(y.unit)}
                            </div>
                          ) : null;
                        }}
                      />
                      <Scatter
                        data={samples}
                        line={
                          fit ? { stroke: "#069576", strokeWidth: 2 } : false
                        }
                        lineType="fitting"
                        fill="#2665df"
                        isAnimationActive={false}
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                ) : (
                  t("Ardıcıl illər üzrə ortaq məlumat yoxdur.")
                )}
              </div>
              <p>
                {fit && (
                  <>
                    <b>
                      {t("Xətti reqressiya")} · R² = {fmt(fit.r2!, 4)}
                    </b>
                    <br />ŷ = {fmt(fit.intercept, 5)} + (
                    {Number(fit.slope.toPrecision(5)).toLocaleString(locale(), {
                      maximumSignificantDigits: 5,
                    })}
                    ) × X<br />
                  </>
                )}
                {t("Üfüqi ox X, şaquli ox Y göstəricisidir.")}{" "}
                {r === null
                  ? t(
                      "Ən azı 3 ortaq il lazımdır və hər iki göstərici dəyişməlidir.",
                    )
                  : samples.length < 10
                    ? t("Müşahidə azdır. Nəticəni ehtiyatla şərh edin.")
                    : ""}{" "}
                {t("Korrelyasiya səbəb-nəticə əlaqəsini sübut etmir.")}
              </p>
            </section>
          </div>
          <section className="panel">
            <div className="row">
              <h2>{t("Hesablama və mənbələr")}</h2>
              <div className="tools">
                <button
                  disabled={!samples.length}
                  onClick={() => download(raw)}
                >
                  <Download />
                  CSV
                </button>
                <button aria-label={t("Çap et")} onClick={() => print()}>
                  <Printer />
                </button>
              </div>
            </div>
            <p>
              {t(
                "Yalnız hər iki göstəricinin dəyəri olan illər götürülür, çatışmayan illər doldurulmur. İndeks = 100 × dəyər / ilk ortaq dəyər. CAGR = 100 × ((son / ilk)^(1 / illərin sayı) − 1).",
              )}
            </p>
            <p>
              {t(
                "Pirson əmsalı iki göstəricinin xətti əlaqəsini −1 ilə +1 arasında ölçür. Hər ikisi zamanla artan göstəricilər arasında yüksək korrelyasiya təsadüfi ola bilər. “İllik fərqlər” rejimi korrelyasiyada və CSV-də ardıcıl illər arasındakı fərqdən (t − t−1) istifadə edir. Bu, təsviri təhlildir, proqnoz deyil.",
              )}
            </p>
            <details>
              <summary>{t("Akademik istinad")} · APA</summary>
              {[...new Set([x, y])].map((m) => {
                const url = source(m, last.year);
                const text =
                  (url.includes("stat.gov.az")
                    ? "Azərbaycan Respublikasının Dövlət Statistika Komitəsi"
                    : "World Bank") +
                  " (n.d.). " +
                  m.name +
                  " [" +
                  t("Məlumat toplusu") +
                  "]. " +
                  t("Baxış tarixi") +
                  " " +
                  new Date().toLocaleDateString(locale(), {
                    timeZone: "Asia/Baku",
                  }) +
                  ". " +
                  url;
                return (
                  <div className="studyLinks" key={m.code}>
                    <a href={url} target="_blank" rel="noreferrer">
                      {text}
                    </a>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          ? navigator.clipboard
                              .writeText(text)
                              .catch(() => prompt(t("Akademik istinad"), text))
                          : prompt(t("Akademik istinad"), text)
                      }
                    >
                      {t("Kopyala")}
                    </button>
                  </div>
                );
              })}
            </details>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("İl")}</th>
                    <th>X ({td(x.unit)})</th>
                    <th>Y ({td(y.unit)})</th>
                  </tr>
                </thead>
                <tbody>
                  {samples.map((p) => (
                    <tr key={p.year}>
                      <td>{p.year}</td>
                      <td>{fmt(p.x, 4)}</td>
                      <td>{fmt(p.y, 4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
const short = (v: number) =>
  new Intl.NumberFormat(locale(), {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(v);
