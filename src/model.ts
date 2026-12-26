import national from "./data/national.json";
import transport from "./data/transport.json";
import world from "./data/world.json";
import { annualOfficialMacro as local } from "./data/local";
import { curate } from "./data/curation";
import { getLang, td } from "./i18n";
export type Metric = {
  file?: string;
  checked?: number;
  table?: string;
  code: string;
  name: string;
  group: string;
  unit: string;
  values: Record<number, number>;
  updated: string;
};
const fields = {
  gdp: "ÜDM (manat)",
  oilGasGdp: "Neft-qaz ÜDM-i",
  nonOilGdp: "Qeyri-neft ÜDM-i",
  industry: "Sənaye məhsulu",
  nonOilIndustry: "Qeyri-neft sənayesi",
  investment: "Əsas kapitala investisiya",
  agriculture: "Kənd təsərrüfatı məhsulu",
  cargo: "Yük daşınması",
  nonOilGrowth: "Qeyri-neft ÜDM artımı",
  growth: "ÜDM artımı (DSK)",
};
export const metrics: Metric[] = [
  ...(transport.map((m) => ({
    ...m,
    table: "transport/" + m.file,
  })) as Metric[]),
  ...(world as Metric[]),
  ...(national as Metric[]),
  ...Object.entries(fields).map(([code, name]) => ({
    code,
    name,
    group: "Milli hesablar",
    updated: "DSK",
    unit:
      code === "cargo"
        ? "mln ton"
        : code.toLowerCase().endsWith("growth")
          ? "%"
          : "mln ₼",
    values: Object.fromEntries(
      local
        .slice(0, -1)
        .map((row) => [row.year, row[code as keyof typeof fields] as number]),
    ),
  })),
].map(curate);
/**
 * Names are shown, searched and exported in the interface language. Called once after the
 * dictionaries load. Group and unit stay canonical because code compares them; translate those
 * with td() where they are shown.
 */
export function localizeMetrics() {
  for (const m of metrics) m.name = td(m.name);
}
export const groups = Array.from(new Set(metrics.map((x) => x.group)));
export function points(m: Metric, end: number) {
  return Object.entries(m.values)
    .filter(([y]) => +y <= end)
    .map(([year, value]) => ({ year, value }));
}
/** Azerbaijani and Russian group thousands with a space and use a decimal comma; English uses 1,234.5. */
export function fmt(n: number, d = 2) {
  if (getLang() === "en") return n.toLocaleString("en-GB", { maximumFractionDigits: d });
  return n
    .toLocaleString("de-DE", { maximumFractionDigits: d })
    .replace(/\.(?=\d{3}(?:\D|$))/g, " ");
}
export function scaleFor(n: number, u: string) {
  if (/^(min|mln|milyon|mlrd)( |$)/.test(u)) return 1;
  return Math.abs(n) >= 1e9 ? 1e9 : Math.abs(n) >= 1e6 ? 1e6 : 1;
}
export function amount(n: number, u: string) {
  const scale = scaleFor(n, u);
  return (
    fmt(n / scale) +
    (scale === 1e9 ? " " + td("mlrd") : scale === 1e6 ? " " + td("mln") : "") +
    (u === "%" ? "%" : u === "nəfər" ? "" : " " + td(u))
  );
}
export function diff(m: Metric, y: number, base: number) {
  const a = m.values[y],
    b = m.values[base],
    pct = m.unit.startsWith("%");
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    // A percentage has no meaning once the value reaches or crosses zero.
    (!pct && (b <= 0 || a < 0)) ||
    y <= base
  )
    return "—";
  const d = pct ? a - b : ((a - b) * 100) / b;
  return (d > 0 ? "+" : "") + fmt(d) + (pct ? " " + td("bənd") : "%");
}
export function download(rows: (string | number)[][], json = false) {
  const data = json
    ? JSON.stringify(
        rows
          .slice(1)
          .map((r) => Object.fromEntries(r.map((v, i) => [rows[0][i], v]))),
        null,
        2,
      )
    : "\ufeff" +
      rows
        .map((row) =>
          row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(";"),
        )
        .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], {
      type: json ? "application/json" : "text/csv;charset=utf-8",
    }),
  );
  a.download = "Azerdash." + (json ? "json" : "csv");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const source = (m: Metric, y: number) =>
  m.table
    ? "https://www.stat.gov.az/source/" + m.table.replace("/", "/az/") + ".xls"
    : m.updated === "DSK"
      ? y >= 2024
        ? "https://www.stat.gov.az/news/index.php?id=" +
          (y === 2024 ? 6156 : 6590)
        : "https://www.stat.gov.az/"
      : "https://data.worldbank.org/indicator/" + m.code + "?locations=AZ";
