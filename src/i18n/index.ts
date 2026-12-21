
/**
 * Interface languages. Azerbaijani is the source language: the Azerbaijani text itself is the
 * key, and the en/ru dictionaries map it to translations.
 *
 * - t("…")  interface text. tests/i18n.test.ts fails when a t("…") or tk("…") string in the
 *           code has no English or Russian entry.
 * - tk("…") marks a module-level constant for translation; render it later with t(value).
 * - td(…)   data vocabulary: indicator names, units, statistics groups, map layers, resource
 *           kinds. Place names and source notes stay in Azerbaijani.
 *
 * The language comes from the URL (/en/…, /ru/…, no prefix for Azerbaijani) and is fixed for
 * the lifetime of the page: switching language is a normal link. Dictionaries are separate
 * chunks loaded by loadLanguage() before the first render, so Azerbaijani visitors download
 * none of them and English or Russian visitors only their own.
 */
export const LANGS = ["az", "en", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { az: "Azərbaycanca", en: "English", ru: "Русский" };
export const LOCALES: Record<Lang, string> = { az: "az-AZ", en: "en-GB", ru: "ru-RU" };

type Dict = Record<string, string>;
let UI: Dict = {};
let DATA: Dict = {};

/** First path segment decides the language: /en/…, /ru/…, anything else is Azerbaijani. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split("/")[1];
  return first === "en" || first === "ru" ? first : "az";
}

let current: Lang = typeof location === "undefined" ? "az" : langFromPath(location.pathname);
export const getLang = () => current;
/** Used by tests; the app itself never switches language without a page load. */
export function setLang(lang: Lang) {
  current = lang;
  if (lang === "az") UI = DATA = {};
}
/** Loads the dictionaries of the current language. Resolves at once for Azerbaijani. */
export async function loadLanguage() {
  if (current === "az") return;
  const [ui, data] = await Promise.all(
    current === "en"
      ? [import("./ui.en.json"), import("./data.en.json")]
      : [import("./ui.ru.json"), import("./data.ru.json")],
  );
  UI = ui.default as Dict;
  DATA = data.default as Dict;
}
export const locale = () => LOCALES[current];
/** "" for Azerbaijani, "/en" or "/ru" otherwise. */
export const langPrefix = (lang: Lang = current) => (lang === "az" ? "" : "/" + lang);
/** Same page in another language: swaps or adds the language prefix. */
export function withLang(pathname: string, lang: Lang) {
  const rest = pathname.replace(/^\/(en|ru)(?=\/|$)/, "") || "/";
  const prefix = langPrefix(lang);
  return prefix ? prefix + (rest === "/" ? "" : rest) : rest;
}

function fill(text: string, vars?: Record<string, string | number>) {
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text;
}
/** Interface text. `vars` fill {placeholders}. */
export function t(az: string, vars?: Record<string, string | number>) {
  return fill(UI[az] ?? az, vars);
}
/** Marks a constant for translation without translating it yet. */
export const tk = <T extends string>(az: T) => az;
/** Data vocabulary. Unknown terms stay in Azerbaijani. */
export function td(az: string) {
  return DATA[az] ?? az;
}

/** Place names stay in Azerbaijani; only the administrative suffix is translated. */
export function place(name: string) {
  if (current === "az") return name;
  const m = /^(.+) (rayonu|şəhəri)$/.exec(name);
  if (!m) return td(name);
  if (m[2] === "rayonu") return m[1] + (current === "en" ? " District" : " р-н");
  return current === "en" ? m[1] + " City" : "г. " + m[1];
}

/** <html lang> and hreflang alternates for the page in the other languages. */
export function applyDocumentLanguage() {
  document.documentElement.lang = current;
  document.querySelectorAll("link[hreflang]").forEach((l) => l.remove());
  for (const lang of LANGS) {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.hreflang = lang;
    link.href = location.origin + withLang(location.pathname, lang);
    document.head.append(link);
  }
}
