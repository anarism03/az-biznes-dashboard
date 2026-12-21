import snapshot from "../data/population.json";
import data from "../data/map.json";

export const PER = 10000;
export const SMALL = 20000;
type Headcount = { total: number };
const pop = snapshot.regions as Record<string, Record<string, Headcount>>;
export const POP_YEAR = Math.max(...Object.keys(pop["Azərbaycan"]).map(Number));
export const people = (unit: string) => pop[unit]?.[POP_YEAR]?.total ?? 0;

export type Rate = { unit: string; zones: string[]; count: number; people: number; rate: number; small: boolean };

export function rates(byRegion: Record<string, number>, join: (name: string) => string): Rate[] {
  const units = new Map<string, Rate>();
  for (const r of data.regions) {
    const unit = join(r.name);
    const u = units.get(unit) ?? { unit, zones: [], count: 0, people: people(unit), rate: 0, small: false };
    u.zones.push(r.name);
    u.count += byRegion[r.name] ?? 0;
    units.set(unit, u);
  }
  return [...units.values()]
    .filter((u) => u.people > 0)
    .map((u) => ({ ...u, rate: (u.count * PER) / u.people, small: u.people < SMALL }));
}

export function national(byRegion: Record<string, number>) {
  const total = Object.values(byRegion).reduce((s, n) => s + n, 0);
  return (total * PER) / people("Azərbaycan");
}
