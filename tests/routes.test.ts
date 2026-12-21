import { describe, expect, it } from "vitest";
import { groups } from "../src/model";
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
