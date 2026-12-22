export const PIN = "pin:";
export type StageHandle = { zoom: (factor: number) => void; reset: () => void };
export type PinShape = "column" | "gem" | "cube" | "ball" | "cone" | "barrel";
export type Pin = { id: string; x: number; y: number; color: string; shape: PinShape; size: number; title: string; text: string };
export type ReliefZone = { name: string; paths: string[]; level: number | null; color: string; title: string; text: string };
export type City = { name: string; lon: number; lat: number };

export const CITIES: City[] = [
  { name: "Bakı", lon: 49.8375, lat: 40.3655 },
  { name: "Gəncə", lon: 46.3606, lat: 40.6828 },
  { name: "Sumqayıt", lon: 49.6686, lat: 40.5897 },
  { name: "Mingəçevir", lon: 47.0489, lat: 40.77 },
  { name: "Şəki", lon: 47.1706, lat: 41.1975 },
  { name: "Quba", lon: 48.5126, lat: 41.3611 },
  { name: "Lənkəran", lon: 48.8511, lat: 38.7529 },
  { name: "Naxçıvan", lon: 45.4106, lat: 39.2089 },
  { name: "Şuşa", lon: 46.7497, lat: 39.7601 },
];

let supported: boolean | undefined;
export function canRender3D() {
  if (supported === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    supported = !!context;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}

const SKEW = 6;
export function levels(values: number[]) {
  const known = values.filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  const max = known.at(-1) ?? 1;
  const root = max > SKEW * (known[known.length >> 1] ?? max);
  const level = (v: number) => (Number.isFinite(v) ? (root ? Math.sqrt(Math.max(0, v) / max) : Math.max(0, v) / max) : null);
  return { root, of: values.map(level) };
}

export function spiral(index: number, gap: number): [number, number] {
  const angle = index * 2.399963,
    radius = gap * Math.sqrt(index);
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}
