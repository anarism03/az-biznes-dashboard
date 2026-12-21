import { useState } from "react";
import { ArrowUpToLine, ChartScatter, Plus } from "lucide-react";
import { t, td } from "../i18n";
import { groups, type Metric } from "../model";
import type { Navigate } from "./navigation";

export function Board({
  data,
  active,
  stars,
  save,
  navigate,
}: {
  data: Metric[];
  active: Metric;
  stars: string[];
  save: (codes: string[]) => void;
  navigate: Navigate;
}) {
  const [other, select] = useState("");
  const pinned = stars.flatMap(
    (code) => data.find((m) => m.code === code) ?? [],
  );
  const available = pinned.filter((m) => m.code !== active.code);
  const second = available.find((m) => m.code === other) ?? available[0];
  return (
    <section className="panel board">
      <div className="row">
        <h2>
          {t("Fərdi panel")} · {pinned.length}
        </h2>
        <button
          onClick={() =>
            navigate({}, { route: { page: "catalog" }, top: true })
          }
        >
          <Plus />
          {t("Göstəricilər")}
        </button>
      </div>
      <p>
        {t(
          "İlk dörd göstərici kartlarda görünür. Seçimləriniz bu brauzerdə saxlanılır.",
        )}
      </p>
      <div className="boardTools">
        <select
          value=""
          aria-label={t("Göstərici əlavə et")}
          onChange={(e) => {
            if (e.target.value) save([e.target.value, ...stars]);
          }}
        >
          <option value="">{t("Göstərici əlavə et")}</option>
          {groups.map((g) => (
            <optgroup label={td(g)} key={g}>
              {data
                .filter((m) => m.group === g && !stars.includes(m.code))
                .map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <button
          className="chip"
          disabled={stars[0] === active.code}
          onClick={() =>
            save([active.code, ...stars.filter((v) => v !== active.code)])
          }
        >
          <ArrowUpToLine />
          {t("Birinci yerə çək")}
        </button>
      </div>
      {second && (
        <div className="boardTools">
          <select
            value={second.code}
            aria-label={t("İkinci göstərici")}
            onChange={(e) => select(e.target.value)}
          >
            {available.map((m) => (
              <option key={m.code} value={m.code}>
                {m.name}
              </option>
            ))}
          </select>
          <button
            className="chip"
            onClick={() =>
              navigate(
                { x: active.code, y: second.code },
                { route: { page: "lab" }, top: true },
              )
            }
          >
            <ChartScatter />
            {t("Müqayisə")}
          </button>
        </div>
      )}
    </section>
  );
}
