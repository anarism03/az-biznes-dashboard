import { Download } from "lucide-react";
import { t, place, langPrefix } from "../i18n";
import snapshot from "../data/population.json";
import map from "../data/map.json";
import { clusterProfiles } from "../analysis";
import { fmt, download } from "../model";

type Unit = (typeof snapshot.regions.Bakı)["2026"];
const population: Record<string, Record<number, Unit>> = snapshot.regions;
const regions = Array.from(
  new Set(
    map.regions.map((r) =>
      ["Şəki", "Lənkəran", "Yevlax"].includes(r.name)
        ? r.name + " rayonu"
        : r.name,
    ),
  ),
).sort();
const years = Object.keys(population.Azərbaycan).reverse();

export function Clusters({
  query,
  go,
}: {
  query: URLSearchParams;
  go: (v: Record<string, string>) => void;
}) {
  const year = Number(years.find((v) => v === query.get("period")) ?? years[0]);
  const k = [2, 3, 4, 5].find((n) => n === Number(query.get("k"))) ?? 3;
  const units = regions.filter((n) => population[n]?.[year]?.total > 0);
  const values = units.map((n) => {
    const p = population[n][year];
    return [p.urban, p.child, p.senior].map((v) => (v * 100) / p.total);
  });
  const ids = clusterProfiles(values, k);
  const labels = [t("Şəhər əhalisinin payı"), t("0–14 yaş"), t("65+ yaş")];
  const url = "https://www.stat.gov.az/source/demoqraphy/az/001_23.xls";
  const exportData = () =>
    download([
      [
        t("Bölgə"),
        t("İl"),
        t("Klaster"),
        ...labels.map((v) => v + " (%)"),
        t("Mənbə"),
      ],
      ...units.map((n, i) => [n, year, ids[i] + 1, ...values[i], url]),
    ]);
  return (
    <section className="panel">
      <div className="row">
        <h2>{t("Demoqrafik klasterlər")}</h2>
        <button onClick={exportData}>
          <Download /> CSV
        </button>
      </div>
      <div className="studyLinks">
        <select
          aria-label={t("İl")}
          value={year}
          onChange={(e) => go({ period: e.target.value })}
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <select
          aria-label={t("Klaster sayı")}
          value={k}
          onChange={(e) => go({ k: e.target.value })}
        >
          {[2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              k = {n}
            </option>
          ))}
        </select>
        <a href={url}>{t("DSK 1.23 · Əhali")} ↗</a>
      </div>
      <p>
        {t(
          "Şəhər əhalisi, uşaqlar və yaşlıların payları standartlaşdırılır. K-means oxşar rayonları qruplaşdırır. Faizlər rayonların çəkisiz ortasıdır. Klaster nömrəsi reytinq deyil.",
        )}
      </p>
      {Array.from(new Set(ids))
        .sort()
        .map((id) => {
          const members = units.filter((_, i) => ids[i] === id);
          return (
            <div key={id} className="profileGroup">
              <h3>
                {t("Klaster")} {id + 1} ·{" "}
                {t("{n} şəhər və rayon.", { n: members.length })}
              </h3>
              <div className="researchStats">
                {labels.map((title, j) => {
                  const mean =
                    values.reduce(
                      (s, p, i) => s + (ids[i] === id ? p[j] : 0),
                      0,
                    ) / members.length;
                  return (
                    <div key={title}>
                      {title}
                      <strong>{fmt(mean, 1)}%</strong>
                      <i
                        style={{
                          display: "block",
                          marginTop: 6,
                          height: 5,
                          borderRadius: 3,
                          width: mean + "%",
                          background: ["#2360db", "#099979", "#d93153"][j],
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="studyLinks">
                {members.map((n) => (
                  <a
                    key={n}
                    className="chip"
                    href={
                      langPrefix() +
                      "/xerite?l=population&il=" +
                      year +
                      "&r=" +
                      encodeURIComponent(n)
                    }
                  >
                    {place(n)}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
    </section>
  );
}
