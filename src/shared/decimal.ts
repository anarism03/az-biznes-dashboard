import { getLang } from "../i18n";

/** Match the separators used in fmt. Do not silently turn missing input into zero. */
export function decimal(input: string, lang = getLang()): number {
  const raw = input.trim().replace(/[\u00a0\u202f]/g, " ");
  const grouped =
    lang === "en"
      ? /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)(?:\.\d+)?$/
      : /^(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d+)?$/;
  if (!grouped.test(raw)) return NaN;
  const clean = raw.replaceAll(" ", "");
  const value = Number(
    lang === "en" ? clean.replaceAll(",", "") : clean.replace(",", "."),
  );
  return Number.isFinite(value) ? value : NaN;
}
