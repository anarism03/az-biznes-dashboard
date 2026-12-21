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
  const years = Array.from({ length: 6 }, (_, i) => end - 5 + i);
  const visible = wide ? rows : rows.slice(0, 8);
  return (
    <section className="panel heat">
      <div className="row">
        <h2>
          <Grid3X3 /> İllik dəyişmə
        </h2>
        {rows.length > 8 && (
          <button className="link" onClick={() => expand(!wide)}>
            {wide ? "Yığ" : "Hamısı · " + rows.length}
          </button>
        )}
      </div>
      <p>
        Hər xana ötən illə fərqi göstərir. Dəyəri və mənbəni görmək üçün xana
        seçin.
      </p>
      <div className="hrow">
        <small>Göstərici</small>
        {years.map((y) => (
          <small key={y}>{y}</small>
        ))}
      </div>
      {visible.map((m) => (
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
                {change.replace(" bənd", "").replace("%", "")}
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
              ? fmt(active.values[detail.y]) + " " + active.unit
              : "Məlumat yoxdur"}{" "}
            · {diff(active, detail.y, detail.y - 1)}
          </span>
          <a href={source(active, detail.y)} target="_blank">
            Mənbə ↗
          </a>
        </div>
      )}
      <p>
        Yaşıl artımı, qırmızı azalmanı bildirir. Faiz göstəricilərinin fərqi
        faiz bəndi ilə, digərlərininki faizlə hesablanır. İşarə nəticənin müsbət
        və ya mənfi qiymətləndirilməsi deyil.
      </p>
    </section>
  );
}
