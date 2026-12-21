import { describe, expect, it } from "vitest";
import { bakuNow, isOpen, parseHours } from "../src/map/hours";
import { km } from "../src/map/geo";

const at = (day: number, hhmm: string) => ({ day, minute: +hhmm.slice(0, 2) * 60 + +hhmm.slice(3) });

describe("opening_hours", () => {
  it("reads simple formats", () => {
    expect(isOpen("24/7", at(6, "03:00"))).toBe(true);
    expect(isOpen("Mo-Fr 09:00-18:00", at(0, "09:00"))).toBe(true);
    expect(isOpen("Mo-Fr 09:00-18:00", at(4, "18:00"))).toBe(false);
    expect(isOpen("Mo-Fr 09:00-18:00", at(5, "12:00"))).toBe(false);
    expect(isOpen("08:00-22:00", at(6, "21:59"))).toBe(true);
    expect(isOpen("Mo-Su 09:00-24:00", at(2, "23:59"))).toBe(true);
  });
  it("handles breaks, several rules, day lists and off", () => {
    const h = "Mo-Sa 09:00-13:00,14:00-18:00";
    expect(isOpen(h, at(1, "13:30"))).toBe(false);
    expect(isOpen(h, at(1, "14:00"))).toBe(true);
    const r = "Mo-Fr 09:00-18:00; Sa-Su 09:00-16:30";
    expect(isOpen(r, at(6, "16:00"))).toBe(true);
    expect(isOpen(r, at(6, "17:00"))).toBe(false);
    expect(isOpen("Mo,We,Fr 10:00-12:00", at(2, "11:00"))).toBe(true);
    expect(isOpen("Mo,We,Fr 10:00-12:00", at(1, "11:00"))).toBe(false);
    expect(isOpen("Mo-Su 09:00-18:00; Su off", at(6, "10:00"))).toBe(false);
    expect(isOpen("Fr-Mo 10:00-12:00", at(6, "11:00"))).toBe(true);
  });
  it("carries overnight hours into the next day", () => {
    expect(isOpen("Mo-Su 18:00-02:00", at(3, "01:30"))).toBe(true);
    expect(isOpen("Mo-Su 18:00-02:00", at(3, "02:00"))).toBe(false);
    expect(isOpen("Fr 22:00-03:00", at(5, "02:00"))).toBe(true);
    expect(isOpen("Fr 22:00-03:00", at(6, "02:00"))).toBe(false);
  });
  it("returns null for formats it does not understand", () => {
    for (const h of ["sunrise-sunset", "Mo-Fr 9-18", "PH off", "Mo-Fr 09:00-25:00", "", "Jan-Mar 10:00-12:00"])
      expect(parseHours(h)).toBeNull();
    expect(isOpen("sunrise-sunset", at(0, "12:00"))).toBeNull();
  });
  it("uses Baku time (UTC+4)", () => {
    expect(bakuNow(new Date("2026-12-21T20:30:00Z"))).toEqual({ day: 1, minute: 30 });
    expect(bakuNow(new Date("2026-12-20T08:15:00Z"))).toEqual({ day: 6, minute: 735 });
  });
  it("measures distance", () => {
    expect(km({ lat: 40.4093, lon: 49.8671 }, { lat: 40.4093, lon: 49.8671 })).toBe(0);
    expect(km({ lat: 40, lon: 49 }, { lat: 41, lon: 49 })).toBeCloseTo(111.2, 0);
  });
});
