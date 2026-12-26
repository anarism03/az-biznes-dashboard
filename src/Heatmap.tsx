import { t, td } from "./i18n";
import { useState } from "react";
import { Metric, diff, fmt, source } from "./model";
import { Grid3X3 } from "lucide-react";

export function Heatmap({
  rows,
  end,
  select,
}: {
  rows: Metric[];
  end: number;
  select: (m: Metric) => void;
}) {
  const [detail, set] = useState<{ code: string; y: number }>(),
    [wide, expand] = useState(false);
  const active = rows.find((m) => m.code === detail?.code);
  const entries = rows
    .map((m) => ({
      m,
      years: Object.keys(m.values)
        .map(Number)
        .filter((y) => y <= end && diff(m, y, y - 1) !== "—")
        .slice(-6),
    }))
    .filter((e) => e.years.length);
  const visible = wide ? entries : entries.slice(0, 8);
  if (!visible.length) return null;
  return (
    <section className="panel heat">
      <div className="row">
        <h2>
          <Grid3X3 /> {t("İllik dəyişmə")}
        </h2>
        {entries.length > 8 && (
          <button className="link" onClick={() => expand(!wide)}>
            {wide ? t("Yığ") : t("Hamısı") + " · " + entries.length}
          </button>
        )}
      </div>
      <p>
        {t("Hər xana əvvəlki illə fərqi göstərir. Dəyəri və mənbəni görmək üçün xanaya toxunun.")}
      </p>
      {visible.map(({ m, years }) => (
        <div key={m.code} className="hrow">
          <button className="hname" onClick={() => select(m)}>
            {m.name}
          </button>
          {years.map((y) => {
            const change = diff(m, y, y - 1);
            const sign =
              change === "—"
                ? "missing"
                : change.startsWith("-")
                  ? "negative"
                  : change.startsWith("+")
                    ? "positive"
                    : "";
            return (
              <button
                key={y}
                aria-label={m.name + " " + y + " " + change}
                title={change}
                className={"hcell " + sign}
                aria-pressed={active === m && detail?.y === y}
                onClick={() => set({ code: m.code, y })}
              >
                <small>{y}</small>
                {change.replace(" " + td("bənd"), "").replace("%", "")}
              </button>
            );
          })}
        </div>
      ))}
      {active && detail && (
        <div className="heatDetail">
          <b>
            {active.name} · {detail.y}
          </b>
          <span>
            {active.values[detail.y] != null
              ? fmt(active.values[detail.y]) + " " + td(active.unit)
              : t("Məlumat yoxdur")}{" "}
            · {diff(active, detail.y, detail.y - 1)}
          </span>
          <a href={source(active, detail.y)} target="_blank" rel="noopener noreferrer">
            {t("Mənbə")} ↗
          </a>
        </div>
      )}
      <p>
        {t("Yaşıl rəng artımı, qırmızı rəng azalmanı göstərir. Faizlə ölçülən göstəricilərdə fərq faiz bəndi ilə, digərlərində faizlə hesablanır. Rəng nəticənin yaxşı və ya pis olduğunu bildirmir. Dəyər mənfi olduqda faiz hesablanmır.")}
      </p>
    </section>
  );
}
