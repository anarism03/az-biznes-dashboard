import { describe, expect, it } from "vitest";
import { match, normalize, slugify } from "../src/shared/search";
import { bakuYear, yearWithSuffix } from "../src/shared/time";

describe("search", () => {
  it("ignores Azerbaijani letters and case", () => {
    expect(normalize("Əhali İŞSİZLİK")).toBe("ehali issizlik");
    expect(match("Əmək bazarı", "emek bazari")).toBe(true);
    expect(match("Əmək bazarı", "bazar əmək")).toBe(true);
    expect(match("Əmək bazarı", "maaş")).toBe(false);
  });
  it("makes ASCII slugs", () => {
    expect(slugify("Əmək bazarı")).toBe("emek-bazari");
    expect(slugify("Sənaye və ticarət")).toBe("senaye-ve-ticaret");
    expect(slugify("Qida və içki istehsalı")).toBe("qida-ve-icki-istehsali");
  });
});

describe("time", () => {
  it("follows vowel harmony of the last number word", () => {
    expect(yearWithSuffix(2026)).toBe("2026-cı");
    expect(yearWithSuffix(2027)).toBe("2027-ci");
    expect(yearWithSuffix(2023)).toBe("2023-cü");
    expect(yearWithSuffix(2029)).toBe("2029-cu");
    expect(yearWithSuffix(2030)).toBe("2030-cu");
    expect(yearWithSuffix(2040)).toBe("2040-cı");
    expect(yearWithSuffix(2000)).toBe("2000-ci");
    expect(yearWithSuffix(2100)).toBe("2100-cü");
  });
  it("uses the Baku calendar at New Year", () => {
    // 21:30 UTC on 31 December is already 1 January in Baku (UTC+4).
    expect(bakuYear(new Date("2026-12-31T21:30:00Z"))).toBe(2027);
    expect(bakuYear(new Date("2026-12-31T19:30:00Z"))).toBe(2026);
  });
});
