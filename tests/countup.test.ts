import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { formatNumber, parseNumber } from "../src/shared/CountUp";

afterEach(() => setLang("az"));

describe("CountUp number parsing", () => {
  it("reads Azerbaijani and Russian notation", () => {
    expect(parseNumber("10 262,4 min nəfər")).toEqual({ before: "", n: 10262.4, dec: 1, after: " min nəfər" });
    expect(parseNumber("+4,61%")).toEqual({ before: "+", n: 4.61, dec: 2, after: "%" });
    expect(parseNumber("75,94 mlrd $")?.n).toBe(75.94);
  });
  it("reads English notation", () => {
    setLang("en");
    expect(parseNumber("10,262.4 thousand people")?.n).toBe(10262.4);
    expect(parseNumber("-0.19 pp")).toEqual({ before: "", n: -0.19, dec: 2, after: " pp" });
  });
  it("returns null for text without numbers", () => {
    expect(parseNumber("Məlumat yoxdur")).toBeNull();
  });
  it("formats intermediate values with fixed decimals", () => {
    expect(formatNumber(5883.7, 1)).toBe("5 883,7");
    expect(formatNumber(0, 2)).toBe("0,00");
    setLang("en");
    expect(formatNumber(5883.7, 1)).toBe("5,883.7");
  });
});
