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
import { paired, pearson, growth } from "./analysis";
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
    const common = Object.keys(va).map(Number).filter((t) => Number.isFinite(vb[t]));
    return String(common.length ? Math.max(...common) : years.at(-1));
  };
  const common = paired(x, y, start, end);
  const samples = changes ? paired(x, y, start, end, true) : common;
  const r = pearson(samples);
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
    <optgroup key={g} label={g}>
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
      "İl",
      x.name + " (" + x.unit + ")",
      y.name + " (" + y.unit + ")",
      "X mənbə",
      "Y mənbə",
      "Çevirmə",
    ],
    ...samples.map((p) => [
      p.year,
      p.x,
      p.y,
      source(x, p.year),
      source(y, p.year),
      changes ? "İllik mütləq fərq" : "Səviyyə",
    ]),
  ];
  return (
    <div className="lab">
      <section className="panel">
        <div className="row">
          <h2>İki göstəricinin müqayisəsi</h2>
          <button
            aria-label="Sıraları dəyiş"
            onClick={() => go({ x: y.code, y: x.code })}
          >
            <ArrowLeftRight />
          </button>
        </div>
        {x === y && (
          <p>
            Eyni göstərici seçilib. Əlaqəni araşdırmaq üçün iki fərqli göstərici
            seçin.
          </p>
        )}
        <div className="labfields">
          {[x, y].map((m, i) => (
            <label key={i}>
              <i style={{ background: i ? "#079678" : "#2162eb" }} />
              {i ? " Y" : " X"} · {m.unit}
              <select
                value={m.code}
                onChange={(e) => go({ [i ? "y" : "x"]: e.target.value })}
              >
                {options}
              </select>
            </label>
          ))}
          <label>
            Başlanğıc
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
            Son
            <select value={end} onChange={(e) => go({ to: e.target.value })}>
              {years
                .filter((t) => t >= start)
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
          </label>
        </div>
        <div className="tools">
          <button
            className="chip"
            onClick={() =>
              go({ x: "ev", y: "hybrid", from: "2018", to: latest("ev", "hybrid") })
            }
          >
            Elektrik və hibrid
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
            Artım və işsizlik
          </button>
          <button
            className="chip"
            onClick={() =>
              go({ x: "cars", y: "SP.POP.TOTL", from: "2015", to: latest("cars", "SP.POP.TOTL") })
            }
          >
            Avtomobil və əhali
          </button>
        </div>
      </section>
      {!last ? (
        <section className="panel">
          Bu dövrdə ortaq müşahidə yoxdur. İlləri və ya göstəriciləri dəyişin.
        </section>
      ) : (
        <>
          <div className="grid">
            <section className="panel">
              <h2>İndeks dinamikası</h2>
              <p>
                {first.year} = 100 · {common.length} ortaq müşahidə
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
                  "İndeks üçün hər iki baza dəyəri müsbət olmalıdır."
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
                    <a href={source(m, last.year)} target="_blank">
                      {i ? "Y" : "X"} · {m.name} ↗
                    </a>
                    <b>{v === null ? "Hesablanmır" : fmt(v) + "%"}</b>
                  </div>
                );
              })}
              <small>
                Orta illik mürəkkəb dəyişmə (CAGR) · {first.year}–{last.year}
              </small>
            </section>
            <section className="panel">
              <div className="row">
                <h2>Korrelyasiya</h2>
                <select
                  aria-label="Korrelyasiya üsulu"
                  value={changes ? "delta" : "level"}
                  onChange={(e) => go({ mode: e.target.value })}
                >
                  <option value="level">Səviyyələr</option>
                  <option value="delta">İllik fərqlər</option>
                </select>
              </div>
              <p>
                Pirson r = <b>{r === null ? "Hesablanmır" : fmt(r, 3)}</b> · n ={" "}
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
                              <br />X · {fmt(p.x)} {x.unit}
                              <br />Y · {fmt(p.y)} {y.unit}
                            </div>
                          ) : null;
                        }}
                      />
                      <Scatter
                        data={samples}
                        fill="#2665df"
                        isAnimationActive={false}
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                ) : (
                  "Ardıcıl illər üzrə ortaq məlumat yoxdur."
                )}
              </div>
              <p>
                Üfüqi ox X, şaquli ox Y göstəricisidir.{" "}
                {r === null
                  ? "Ən azı 3 cüt və hər iki sırada dəyişkənlik tələb olunur."
                  : samples.length < 10
                    ? "Müşahidə azdır. Nəticəni ehtiyatla şərh edin."
                    : ""}{" "}
                Korrelyasiya səbəb əlaqəsini sübut etmir.
              </p>
            </section>
          </div>
          <section className="panel">
            <div className="row">
              <h2>Hesablama və mənbələr</h2>
              <div className="tools">
                <button
                  disabled={!samples.length}
                  onClick={() => download(raw)}
                >
                  <Download />
                  CSV
                </button>
                <button aria-label="Çap" onClick={() => print()}>
                  <Printer />
                </button>
              </div>
            </div>
            <p>
              Yalnız hər iki sırada dəyəri olan illər götürülür. Çatışmayan
              illər doldurulmur. İndeks = 100 × dəyər / ilk ortaq dəyər. CAGR =
              100 × ((son / ilk)^(1 / il fərqi) − 1). İndeks qrafiki
              müşahidələri birləşdirir.
            </p>
            <p>
              Pirson əmsalı mərkəzləşdirilmiş dəyərlərin hasilləri cəminin hər
              iki kvadratlar cəmi hasilinin kvadrat kökünə nisbətidir. Ortaq
              zaman trendi yüksək korrelyasiya yarada bilər. “İllik fərqlər”
              rejimi korrelyasiyada və CSV-də yalnız ardıcıl illərin fərqini (t
              − t−1) istifadə edir. Bu, təsviri təhlildir.
            </p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>İl</th>
                    <th>X ({x.unit})</th>
                    <th>Y ({y.unit})</th>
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
  new Intl.NumberFormat("az", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(v);
