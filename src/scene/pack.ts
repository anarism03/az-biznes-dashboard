import type { ScenePack } from "./engine.js";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Ref = { $: "raw" | "zlib" | "image"; at: number; size: number };

const isRef = (value: object): value is Ref => "$" in value && "at" in value;

async function inflate(bytes: Uint8Array<ArrayBuffer>) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

const picture = (bytes: Uint8Array<ArrayBuffer>) =>
  createImageBitmap(new Blob([bytes], { type: "image/webp" }), {
    imageOrientation: "flipY",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });

export async function unpack(buffer: ArrayBuffer): Promise<ScenePack> {
  const headSize = new DataView(buffer).getUint32(0, true),
    start = 4 + headSize;
  const head: Json = JSON.parse(new TextDecoder().decode(await inflate(new Uint8Array(buffer, 4, headSize))));
  const open = async (value: Json): Promise<unknown> => {
    if (Array.isArray(value)) return value.some((v) => typeof v === "object") ? Promise.all(value.map(open)) : value;
    if (!value || typeof value !== "object") return value;
    if (isRef(value)) {
      const bytes = new Uint8Array(buffer, start + value.at, value.size);
      return value.$ === "raw" ? bytes : value.$ === "zlib" ? inflate(bytes) : picture(bytes);
    }
    return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, part]) => [key, await open(part)] as const)));
  };
  return (await open(head)) as ScenePack;
}

const FILES: Record<string, () => Promise<{ default: string }>> = {
  olke: () => import("./packs/olke.bin?url"),
  baki: () => import("./packs/baki.bin?url"),
  gence: () => import("./packs/gence.bin?url"),
  sumqayit: () => import("./packs/sumqayit.bin?url"),
  naxcivan: () => import("./packs/naxcivan.bin?url"),
  seki: () => import("./packs/seki.bin?url"),
  susa: () => import("./packs/susa.bin?url"),
};
export const PLACES = Object.keys(FILES);

export async function loadPack(name: string, signal?: AbortSignal) {
  const { default: url } = await FILES[name]();
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(url + " " + response.status);
  return unpack(await response.arrayBuffer());
}
