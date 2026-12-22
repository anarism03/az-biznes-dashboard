import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLACES, unpack } from "../src/scene/pack";
import en from "../src/scene/text.en.json";
import ru from "../src/scene/text.ru.json";

const read = (path: string) => readFileSync("src/scene/" + path);
const open = (name: string) => {
  const file = read(`packs/${name}.bin`);
  return unpack(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
};
const text = (bytes: unknown, size: number) => new TextDecoder().decode((bytes as Uint8Array).slice(0, size));

describe("3D scene packs", () => {
  beforeEach(() => vi.stubGlobal("createImageBitmap", async (blob: Blob) => ({ size: blob.size, type: blob.type })));
  afterEach(() => vi.unstubAllGlobals());

  it("opens the country without the neighbouring terrain", async () => {
    const { VERİ: country, YERLER: places } = (await open("olke")) as Record<string, Record<string, unknown>>;
    expect(text(country.model, 4)).toBe("glTF");
    expect((country.yerOlke as Uint8Array).length).toBe(1040 * 812 * 2);
    expect(country.olke).toMatchObject({ type: "image/webp" });
    expect(country).not.toHaveProperty("dunya");
    expect(country).not.toHaveProperty("yerDunya");
    expect(places.bina).toHaveLength(9);
  });
  it.each(PLACES.filter((name) => name !== "olke"))("opens the %s centre", async (name) => {
    const city = await open(name);
    const [width, height] = city.torOlcu as number[];
    expect(text(city.model, 4)).toBe("glTF");
    expect((city.tor as Uint8Array).length).toBe(width * height * 2);
    expect((city.bina as unknown[]).length).toBeGreaterThan(0);
  });
});

describe("3D scene texts", () => {
  const engine = read("engine.js").toString("utf8");
  const used = [...engine.matchAll(/(?:mətn: ?|dil\()'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
  it("finds the texts", () => expect(used.length).toBeGreaterThan(100));
  it.each([
    ["en", en],
    ["ru", ru],
  ])("has every text in %s", (_, words) => expect(used.filter((k) => !(k in words))).toEqual([]));
  it("keeps the same keys in both languages", () => expect(Object.keys(en)).toEqual(Object.keys(ru)));
});
