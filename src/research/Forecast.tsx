import {
  CartesianGrid,
  ComposedChart,
  Line,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import { Download } from "lucide-react";
import { locale, t, td } from "../i18n";
import { outliers, projection, regression } from "../analysis";
import { download, fmt, source, type Metric } from "../model";

export const compact = (v: number) =>
  new Intl.NumberFormat(locale(), {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(v);
const tick = { fontSize: 11, fill: "var(--muted)" };
export function Forecast({
  metric,
  start,
  end,
  horizon,
  go,
}: {
  metric: Metric;
  start: number;
  end: number;
  horizon: number;
  go: (v: Record<string, string>) => void;
}) {
  const rows = Object.entries(metric.values)
    .map(([year, y]) => ({ x: +year, y }))
    .filter((p) => p.x >= start && p.x <= end && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);
  const model = regression(rows);
  const future = projection(rows, horizon);
  const anomalies = outliers(rows);
  const last = rows.at(-1);
  if (!model || !future.length || !last)
    return (
      <section className="panel">
        {t("Proqnoz üçün ən azı 5 müşahidə seçin.")}
      </section>
    );
  const points = [
    ...rows.map((p) => ({
      year: p.x,
      observed: p.y,
      fit: model.predict(p.x),
      estimate: p === last ? model.predict(p.x) : undefined,
    })),
    ...future.map((p) => ({
      year: p.year,
      estimate: p.value,
      range: [p.low, p.high],
    })),
  ];
  const unit = td(metric.unit);
  const exportData = () =>
    download([
      [
        t("İl"),
        metric.name + " (" + unit + ")",
        t("Növ"),
        t("Aşağı hədd"),
        t("Yuxarı hədd"),
        t("Mənbə"),
      ],
      ...rows.map((p) => [
        p.x,
        p.y,
        t("Müşahidə"),
        "",
        "",
        source(metric, p.x),
      ]),
      ...future.map((p) => [
        p.year,
        p.value,
        t("Xətti trend"),
        p.low,
        p.high,
        source(metric, last.x),
      ]),
    ]);
  // One-step-ahead error with an expanding training set, without future observations.
  const errors = rows.flatMap((p, i) =>
    i >= 5 && rows[i - 1].x === p.x - 1
      ? [Math.abs(regression(rows.slice(0, i))!.predict(p.x) - p.y)]
      : [],
  );
  return (
    <section className="panel projectionPanel">
      <div className="row">
        <div>
          <h2>
            {metric.name} · {unit}
          </h2>
          <p>
            {t("Xətti trend")} · {rows[0].x}–{last.x} · n = {rows.length}
          </p>
        </div>
        <div className="tools">
          <select
            aria-label={t("Proqnoz müddəti")}
            value={horizon}
            onChange={(e) => go({ h: e.target.value })}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n === 1 ? last.x + 1 : last.x + 1 + " → " + (last.x + n)}
              </option>
            ))}
          </select>
          <button onClick={exportData}>
            <Download /> CSV
          </button>
        </div>
      </div>
      <div className="researchStats">
        <div>
          {t("İllik meyl")}
          <strong>
            {model.slope > 0 ? "+" : ""}
            {fmt(model.slope, 3)}
          </strong>
        </div>
        {model.r2 !== null && (
          <div>
            R²<strong>{fmt(model.r2, 3)}</strong>
          </div>
        )}
        {!!errors.length && (
          <div>
            MAE · n = {errors.length}
            <strong>
              {fmt(errors.reduce((s, v) => s + v, 0) / errors.length, 3)}
            </strong>
          </div>
        )}
      </div>
      <div className="modelKey">
        <span>{t("Müşahidə")}</span>
        <span>{t("Proqnoz")}</span>
        <span>{t("95% proqnoz intervalı")}</span>
      </div>
      <div className="labplot">
        <ResponsiveContainer>
          <ComposedChart data={points} margin={{ right: 18, top: 14 }}>
            <CartesianGrid
              strokeDasharray="3 4"
              vertical={false}
              stroke="var(--line)"
            />
            <XAxis
              dataKey="year"
              type="number"
              allowDecimals={false}
              domain={["dataMin", "dataMax"]}
              tick={tick}
            />
            <YAxis
              tickFormatter={compact}
              domain={["auto", "auto"]}
              tick={tick}
              width={62}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                borderColor: "var(--line)",
              }}
              formatter={(v: number | number[]) =>
                Array.isArray(v) ? v.map((n) => fmt(n)).join(" … ") : fmt(v)
              }
            />
            <ReferenceLine
              x={last.x}
              stroke="var(--muted)"
              strokeDasharray="3 4"
            />
            <Area
              name={t("95% proqnoz intervalı")}
              dataKey="range"
              stroke="#0b9779"
              fill="#0b9779"
              fillOpacity={0.14}
              isAnimationActive={false}
            />
            <Line
              dataKey="fit"
              stroke="var(--muted)"
              strokeDasharray="3 5"
              name={t("Xətti trend")}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              dataKey="observed"
              stroke="var(--blue)"
              strokeWidth={2.6}
              name={t("Müşahidə")}
              isAnimationActive={false}
            />
            <Line
              dataKey="estimate"
              name={t("Proqnoz")}
              stroke="#099778"
              strokeWidth={2.5}
              strokeDasharray="5 3"
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>{t("İl")}</th>
              <th>{t("Proqnoz")}</th>
              <th>{t("Aşağı hədd")}</th>
              <th>{t("Yuxarı hədd")}</th>
            </tr>
          </thead>
          <tbody>
            {future.map((p) => (
              <tr key={p.year}>
                <td>{p.year}</td>
                <td>
                  <b>{fmt(p.value)}</b>
                </td>
                <td data-label={t("Aşağı hədd")}>{fmt(p.low)}</td>
                <td data-label={t("Yuxarı hədd")}>{fmt(p.high)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {t(
          "AzərDash modeli. Rəsmi proqnoz deyil. Xətti trend davam edərsə, interval müstəqil, normal paylanmış və sabit dispersiyalı xətaları fərz edir. Fiziki hədlər və struktur dəyişiklikləri nəzərə alınmır.",
        )}
      </p>
      <h3>{t("Qeyri-adi illik dəyişmələr")}</h3>
      {!anomalies ? (
        <p>{t("Ən azı 5 illik fərq və müsbət MAD tələb olunur.")}</p>
      ) : !anomalies.length ? (
        <p>{t("Həddi aşan dəyişmə aşkarlanmadı.")}</p>
      ) : (
        anomalies.map((p) => (
          <div className="entry" key={p.year}>
            <b>{p.year}</b>
            <strong>
              {p.delta > 0 ? "+" : ""}
              {fmt(p.delta)} {unit}
            </strong>
          </div>
        ))
      )}
      <details>
        <summary>{t("Metodologiya")}</summary>
        <p>
          {t(
            "Ən kiçik kvadratlar üsulu ilə il üzrə xətti model qurulur. MAE ilk 5 ildən sonra əvvəlki müşahidələrlə bir il irəli hesablanan orta mütləq xətadır. Yalnız ardıcıl illərin fərqləri yoxlanılır.",
          )}
        </p>
        <p>
          ŷ = {fmt(model.intercept, 5)} + ({fmt(model.slope, 5)}) × {t("İl")} ·
          |0.67449 × (Δ − median(Δ)) / MAD| &gt; 3.5
        </p>
        <a href={source(metric, last.x)} target="_blank" rel="noreferrer">
          {t("Mənbəyə bax")} ↗
        </a>
      </details>
    </section>
  );
}
