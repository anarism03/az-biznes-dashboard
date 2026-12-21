import { describe, expect, it } from "vitest";
import { groups } from "../src/model";
import { setLang, withLang } from "../src/i18n";
import { PAGES, groupIcon, legacyRoute, parseRoute, pathFor, titleOf, type PageId } from "../src/app/pages";

describe("routes", () => {
  it("round-trips every fixed page", () => {
    for (const page of Object.keys(PAGES) as PageId[])
      expect(parseRoute(pathFor({ page }))).toEqual({ page });
  });
  it("gives every group a unique slug that round-trips", () => {
    const paths = groups.map((group) => pathFor({ page: "group", group }));
    expect(new Set(paths).size).toBe(groups.length);
    for (const group of groups)
      expect(parseRoute(pathFor({ page: "group", group }))).toEqual({ page: "group", group });
  });
  it("upgrades old ?s= labels", () => {
    expect(legacyRoute("Məzənnələr")).toEqual({ page: "rates" });
    expect(legacyRoute("Əmək bazarı")).toEqual({ page: "group", group: "Əmək bazarı" });
    expect(legacyRoute("nonsense")).toBeNull();
  });
  it("falls back to home for unknown paths", () => {
    expect(parseRoute("/no/such/page")).toEqual({ page: "home" });
    expect(parseRoute("/sahe/yoxdur")).toEqual({ page: "home" });
  });
  it("has an icon for every group", () => {
    for (const g of groups) expect(groupIcon(g)).toBeTruthy();
    expect(titleOf({ page: "map" })).toBe("Xəritə");
  });
});

describe("language prefixes", () => {
  it("reads the route behind /en and /ru", () => {
    expect(parseRoute("/en/xerite")).toEqual({ page: "map" });
    expect(parseRoute("/ru")).toEqual({ page: "home" });
    expect(parseRoute("/ru/sahe/" + "emek-bazari")).toEqual({ page: "group", group: "Əmək bazarı" });
  });
  it("swaps the prefix for the language switcher", () => {
    expect(withLang("/xerite", "en")).toBe("/en/xerite");
    expect(withLang("/en/xerite", "ru")).toBe("/ru/xerite");
    expect(withLang("/ru/xerite", "az")).toBe("/xerite");
    expect(withLang("/", "en")).toBe("/en");
    expect(withLang("/en", "az")).toBe("/");
    expect(withLang("/english-page", "ru")).toBe("/ru/english-page");
  });
  it("prefixes generated links in English and Russian", () => {
    try {
      setLang("en");
      expect(pathFor({ page: "map" })).toBe("/en/xerite");
      expect(pathFor({ page: "home" })).toBe("/en");
      setLang("ru");
      expect(pathFor({ page: "group", group: "Əhali" })).toBe("/ru/sahe/ehali");
    } finally {
      setLang("az");
    }
  });
});

describe("district routes", async () => {
  const { districtSlug } = await import("../src/app/pages");
  const { districts } = await import("../src/Regional");
  it("gives every district a unique slug that round-trips", () => {
    const slugs = districts.map(districtSlug);
    expect(new Set(slugs).size).toBe(districts.length);
    expect(districtSlug("Abşeron rayonu")).toBe("abseron");
    for (const slug of slugs) expect(parseRoute(pathFor({ page: "district", slug }))).toEqual({ page: "district", slug });
    expect(parseRoute("/en/rayon/seki")).toEqual({ page: "district", slug: "seki" });
    expect(parseRoute("/rayon")).toEqual({ page: "districts" });
  });
});
