import type { Tile } from "../geo";
import { loadBorder } from "./border";
import type { StreetTile } from "./tile";

const INFO = "https://tiles.openfreemap.org/planet";
const KEEP = 48;

let template: Promise<string> | undefined;
const loaded = new Map<string, Promise<StreetTile>>();

const request = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + " " + response.status);
  return response;
};

function tileUrl() {
  if (!template) {
    template = request(INFO)
      .then((response) => response.json())
      .then((info: { tiles: string[] }) => info.tiles[0]);
    template.catch(() => (template = undefined));
  }
  return template;
}

export async function fetchTileBytes(tile: Tile) {
  const url = await tileUrl();
  const [z, x, y] = tile.key.split("/");
  const response = await request(url.replace("{z}", z).replace("{x}", x).replace("{y}", y));
  return response.arrayBuffer();
}

async function fetchTile(tile: Tile, lang: string) {
  const [bytes, border, { decodeTile }] = await Promise.all([fetchTileBytes(tile), loadBorder(), import("./decode")]);
  return decodeTile(tile, bytes, border, lang);
}

export function loadTile(tile: Tile, lang: string): Promise<StreetTile> {
  const key = lang + "/" + tile.key;
  const known = loaded.get(key);
  const result = known ?? fetchTile(tile, lang);
  loaded.delete(key);
  loaded.set(key, result);
  if (!known) result.catch(() => loaded.delete(key));
  for (const old of loaded.keys()) {
    if (loaded.size <= KEEP) break;
    loaded.delete(old);
  }
  return result;
}
