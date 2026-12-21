import { layerById } from "../layers";

const ALIASES: Record<string, string> = {
  monument: "historic",
  memorial: "historic",
  castle: "historic",
  fort: "historic",
  ruins: "historic",
  archaeological_site: "historic",
  hostel: "hotel",
  guest_house: "hotel",
  arts_centre: "gallery",
  doctors: "clinic",
};

export const GROUP_COLORS: Record<string, string> = {
  stat: "#44628f",
  fun: "#04866a",
  sport: "#2f8f3a",
  culture: "#b0418f",
  food: "#c96a10",
  health: "#0b8a7c",
  edu: "#7a5af0",
  transport: "#1f64d6",
  services: "#2f56a8",
  nature: "#04966e",
};

export function poiLayer(kind: string, subkind: string): string | undefined {
  if (subkind === "station" && kind === "railway") return "railway_station";
  return [subkind, ALIASES[subkind], kind, ALIASES[kind]].find((id) => id && id !== "subway" && layerById.get(id)?.file);
}
