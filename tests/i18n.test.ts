import { afterEach, describe, expect, it } from "vitest";
import { keys } from "../scripts/i18n-keys.mjs";
import uiEn from "../src/i18n/ui.en.json";
import uiRu from "../src/i18n/ui.ru.json";
import dataEn from "../src/i18n/data.en.json";
import dataRu from "../src/i18n/data.ru.json";
import { loadLanguage, setLang, t, td } from "../src/i18n";
import { metrics, groups, fmt, amount } from "../src/model";
import resources from "../src/data/resources.json";
import { layers } from "../src/Atlas";

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const dicts = { en: uiEn as Record<string, string>, ru: uiRu as Record<string, string> };
const data = { en: dataEn as Record<string, string>, ru: dataRu as Record<string, string> };

afterEach(() => setLang("az"));

describe("interface translations", () => {
  const all = keys();
  it("finds the marked strings", () => expect(all.length).toBeGreaterThan(300));
  for (const lang of ["en", "ru"] as const) {
    it(`has a ${lang} entry for every t("…") and tk("…") string`, () => {
      expect(all.filter((k) => !(k in dicts[lang]))).toEqual([]);
    });
    it(`keeps the same {placeholders} in ${lang}`, () => {
      const broken = all.filter(
        (k) => placeholders(k).join() !== placeholders(dicts[lang][k] ?? k).join(),
      );
      expect(broken).toEqual([]);
    });
    it(`has no stale ${lang} entries`, () => {
      expect(Object.keys(dicts[lang]).filter((k) => !all.includes(k))).toEqual([]);
    });
  }
});

describe("data vocabulary", () => {
  // Names are translated when the model loads; in tests the language is Azerbaijani.
  const terms = [
    ...metrics.map((m) => m.name),
    ...groups,
    ...metrics.map((m) => m.unit).filter((u) => /[a-zəğıöşüç]/i.test(u) && !/^[$%₼‰]/.test(u)),
    ...Object.values(layers),
    ...resources.flatMap((r) => [r.group, r.kind, r.material]),
  ];
  for (const lang of ["en", "ru"] as const)
    it(`translates every indicator name, group, unit and resource term into ${lang}`, () => {
      expect([...new Set(terms)].filter((x) => !(x in data[lang]))).toEqual([]);
    });
});

describe("runtime", () => {
  it("falls back to Azerbaijani and fills placeholders", async () => {
    expect(t("Xəritə")).toBe("Xəritə");
    setLang("en");
    await loadLanguage();
    expect(t("Xəritə")).toBe("Map");
    expect(t("{n} nəticə", { n: 3 })).toBe("3 results");
    expect(t("tərcüməsi olmayan mətn")).toBe("tərcüməsi olmayan mətn");
    expect(td("Əmək bazarı")).toBe("Labour market");
  });
  it("formats numbers per language", async () => {
    expect(fmt(1234567.891)).toBe("1 234 567,89");
    setLang("en");
    await loadLanguage();
    expect(fmt(1234567.891)).toBe("1,234,567.89");
    expect(amount(2.5e9, "$")).toBe("2.5 bn $");
    setLang("ru");
    await loadLanguage();
    expect(amount(2.5e9, "$")).toBe("2,5 млрд $");
  });
});

describe("place names", () => {
  it("keeps the name and translates only the suffix", async () => {
    const { setLang, place } = await import("../src/i18n");
    setLang("az");
    expect(place("Abşeron rayonu")).toBe("Abşeron rayonu");
    setLang("en");
    expect(place("Abşeron rayonu")).toBe("Abşeron District");
    expect(place("Bakı")).toBe("Bakı");
    setLang("ru");
    expect(place("Abşeron rayonu")).toBe("Abşeron р-н");
    setLang("az");
  });
});
