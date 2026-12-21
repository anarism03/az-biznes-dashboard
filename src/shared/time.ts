import { getLang, t, tk } from "../i18n";

/** Calendar year in Baku. Pages show data "up to the current year" and must not freeze on a hardcoded year. */
export function bakuYear(at = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en", {
      year: "numeric",
      timeZone: "Asia/Baku",
    }).format(at),
  );
}
export const CURRENT_YEAR = bakuYear();

/**
 * Azerbaijani ordinal suffix for a year ("2026-cı", "2027-ci", "2029-cu").
 * Vowel harmony follows the last spoken number word.
 */
export function yearWithSuffix(year: number) {
  if (getLang() !== "az") return String(year);
  const words: [number, string][] = [
    [1000, "ci"], [100, "cü"], [90, "cı"], [80, "ci"], [70, "ci"], [60, "cı"],
    [50, "ci"], [40, "cı"], [30, "cu"], [20, "ci"], [10, "cu"], [9, "cu"],
    [8, "ci"], [7, "ci"], [6, "cı"], [5, "ci"], [4, "cü"], [3, "cü"],
    [2, "ci"], [1, "ci"],
  ];
  const n = Math.abs(year);
  const units = n % 10,
    tens = n % 100 - units,
    hundreds = n % 1000 - tens - units;
  const last = units || tens || (hundreds ? 100 : 1000);
  const suffix = words.find(([k]) => k === last)?.[1] ?? "ci";
  return year + "-" + suffix;
}

const MONTHS: string[] = [
  tk("yanvar"), tk("fevral"), tk("mart"), tk("aprel"), tk("may"), tk("iyun"),
  tk("iyul"), tk("avqust"), tk("sentyabr"), tk("oktyabr"), tk("noyabr"), tk("dekabr"),
];
/** "Yanvar-aprel 2026" (DSK period) → "2026 · yanvar–aprel" in the interface language. */
export function periodLabel(period: string) {
  const [months, year] = period.split(" ");
  const names = months
    .toLocaleLowerCase("az")
    .split("-")
    .map((m) => (MONTHS.includes(m) ? t(m) : m));
  return year + " · " + names.join("–");
}
