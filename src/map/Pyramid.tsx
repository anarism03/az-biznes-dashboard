import { useState } from "react";
import { Download } from "lucide-react";
import { t, place } from "../i18n";
import { useFeed } from "../feeds";
import { fmt, download } from "../model";

type Bands = { male: number[]; female: number[] };
export type Ages = Record<string, Record<number, Bands>>;
type Counts = { male: number; female: number };
const valid = (v: number[], n: number) =>
  Array.isArray(v) &&
  v.length === 19 &&
  v.every((x) => Number.isSafeInteger(x) && x >= 0) &&
  v.reduce((a, b) => a + b, 0) === n;

export function Pyramid({
  region,
  year,
  counts,
  live,
}: {
  region: string;
  year: number;
  counts: Counts;
  live?: Bands;
}) {
  const [percent, setPercent] = useState(false);
  const stored = useFeed(live ? "" : "ageBands", 360, async (signal) => {
    const response = await fetch("/ages.json", { signal });
    if (!response.ok) throw Error();
    return (await response.json()) as Ages;
  });
  const bands = live ?? stored.value?.[region]?.[year];
  if (
    !bands ||
    !valid(bands.male, counts.male) ||
    !valid(bands.female, counts.female)
  )
    return null;
  const total = counts.male + counts.female;
  if (!total) return null;
  const peak = Math.max(...bands.male, ...bands.female);
  const rows = bands.male
    .map((m, i) => ({
      age: i === 18 ? "90+" : i * 5 + "–" + (i * 5 + 4),
      m,
      f: bands.female[i],
    }))
    .reverse();
  const show = (v: number) =>
    percent ? fmt((v * 100) / total, 2) + "%" : fmt(v);
  const exportData = () =>
    download([
      [t("Bölgə"), t("İl"), t("Yaş"), t("Kişilər"), t("Qadınlar"), t("Mənbə")],
      ...rows.map(({ age, m, f }) => [
        region,
        year,
        age,
        m,
        f,
        "https://www.stat.gov.az/source/demoqraphy/az/001_23.xls",
      ]),
    ]);
  return (
    <section className="pyramid">
      <div className="row">
        <div>
          <h2>{t("Əhali piramidası")}</h2>
          <p>
            {place(region)} · {year} · {t("1 yanvar")}
          </p>
        </div>
        <div className="modeSwitch">
          <button aria-pressed={!percent} onClick={() => setPercent(false)}>
            {t("Say")}
          </button>
          <button aria-pressed={percent} onClick={() => setPercent(true)}>
            {t("Əhalidə payı")}
          </button>
          <button onClick={exportData}>
            <Download /> CSV
          </button>
        </div>
      </div>
      <div className="ageLegend">
        <b>
          {t("Kişilər")} · {show(counts.male)}
        </b>
        <b>
          {t("Qadınlar")} · {show(counts.female)}
        </b>
      </div>
      {rows.map(({ age, m, f }) => (
        <div className="pyramidRow" key={age}>
          <span>{show(m)}</span>
          <div>
            <i style={{ width: (m * 100) / peak + "%" }} />
          </div>
          <b>{age}</b>
          <div>
            <i style={{ width: (f * 100) / peak + "%" }} />
          </div>
          <span>{show(f)}</span>
        </div>
      ))}
      <small>
        {t("DSK 1.23 · Əhali")} · {t("Yaş")} · {t("Mənbə")}{" "}
        <a href="https://www.stat.gov.az/source/demoqraphy/az/001_23.xls">
          XLS ↗
        </a>
      </small>
    </section>
  );
}
