import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Radio,
  ChartScatter,
  Layers,
  Map,
  MapPinned,
  ArrowLeftRight,
  Bookmark,
  Coins,
  Calculator,
  CarFront,
  Users,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  HeartPulse,
  GraduationCap,
  Zap,
  Leaf,
  Wheat,
  Wifi,
  Truck,
  Wallet,
  HandHeart,
  FlaskConical,
  Factory,
  Baby,
  Banknote,
  HardHat,
  Wrench,
  UsersRound,
  PiggyBank,
  Ship,
  Train,
  Plane,
  Fuel,
  TrafficCone,
  Landmark,
  Database,
  Pickaxe,
  UtensilsCrossed,
  Cog,
  Shirt,
  FlaskRound,
} from "lucide-react";
import { groups } from "../model";
import { slugify } from "../shared/search";
import { langPrefix, t, td, tk } from "../i18n";

/** Fixed pages. Labels are shown in the UI; slugs are the stable public URLs. */
export const PAGES = {
  home: { label: tk("Ümumi baxış"), slug: "", icon: LayoutDashboard },
  live: { label: tk("Canlı məlumat"), slug: "canli", icon: Radio },
  lab: { label: tk("Təhlil"), slug: "tehlil", icon: ChartScatter },
  catalog: { label: tk("Göstəricilər"), slug: "gostericiler", icon: Layers },
  map: { label: tk("Xəritə"), slug: "xerite", icon: Map },
  districts: { label: tk("Rayonlar"), slug: "rayon", icon: MapPinned },
  compare: { label: tk("Rayon müqayisəsi"), slug: "muqayise", icon: ArrowLeftRight },
  saved: { label: tk("Seçilmişlər"), slug: "secilmisler", icon: Bookmark },
  rates: { label: tk("Məzənnələr"), slug: "mezenneler", icon: Coins },
  tools: { label: tk("Kalkulyatorlar"), slug: "kalkulyatorlar", icon: Calculator },
  sources: { label: tk("Mənbələr"), slug: "menbeler", icon: Database },
} as const satisfies Record<
  string,
  { label: string; slug: string; icon: LucideIcon }
>;
export type PageId = keyof typeof PAGES;

/**
 * Icons are looked up by group name, not by position, so adding or reordering
 * groups in the data files can never shift icons or leave one undefined.
 */
const GROUP_ICONS: Record<string, LucideIcon> = {
  Avtomobillər: CarFront,
  Əhali: Users,
  İqtisadiyyat: ChartNoAxesCombined,
  "Əmək bazarı": BriefcaseBusiness,
  Səhiyyə: HeartPulse,
  Təhsil: GraduationCap,
  Enerji: Zap,
  Ekologiya: Leaf,
  "Kənd təsərrüfatı": Wheat,
  Rəqəmsallaşma: Wifi,
  Nəqliyyat: Truck,
  Maliyyə: Wallet,
  "Sosial rifah": HandHeart,
  "Elm və innovasiya": FlaskConical,
  "Sənaye və ticarət": Factory,
  "Ailə və sağlamlıq": Baby,
  Əməkhaqqı: Banknote,
  Məşğulluq: HardHat,
  "Zavod və müəssisələr": Factory,
  "Sənayedə maaş": Wrench,
  "Sənayedə işçilər": UsersRound,
  İnvestisiyalar: PiggyBank,
  Gəmiçilik: Ship,
  "Metro və dəmir yolu": Train,
  Aviasiya: Plane,
  "Boru kəmərləri": Fuel,
  "Yol təhlükəsizliyi": TrafficCone,
  "Sənaye məhsulu": Pickaxe,
  "Xammal və enerji": Zap,
  "Qida və içki istehsalı": UtensilsCrossed,
  "Yüngül sənaye məhsulları": Shirt,
  "Neft-kimya məhsulları": FlaskRound,
  "Avadanlıq və məhsullar": Cog,
  "Milli hesablar": Landmark,
};
export const groupIcon = (group: string): LucideIcon =>
  GROUP_ICONS[group] ?? Database;

/**
 * Sidebar sections. 34 topics in one list are hard to scan, so they are grouped
 * into a few themes that expand on click. A topic missing here lands in "Digər",
 * so new data groups always stay reachable.
 */
const SECTION_DEFS = [
  { id: "society", label: tk("Cəmiyyət"), icon: Users,
    groups: ["Əhali", "Ailə və sağlamlıq", "Səhiyyə", "Təhsil", "Sosial rifah"] },
  { id: "labour", label: tk("Əmək və gəlir"), icon: BriefcaseBusiness,
    groups: ["Əmək bazarı", "Məşğulluq", "Əməkhaqqı"] },
  { id: "economy", label: tk("Makroiqtisadiyyat"), icon: ChartNoAxesCombined,
    groups: ["İqtisadiyyat", "Milli hesablar", "Maliyyə", "İnvestisiyalar", "Elm və innovasiya", "Rəqəmsallaşma"] },
  { id: "industry", label: tk("Sənaye"), icon: Factory,
    groups: ["Sənaye və ticarət", "Zavod və müəssisələr", "Sənayedə işçilər", "Sənayedə maaş", "Sənaye məhsulu",
      "Xammal və enerji", "Qida və içki istehsalı", "Yüngül sənaye məhsulları", "Neft-kimya məhsulları",
      "Avadanlıq və məhsullar"] },
  { id: "transport", label: tk("Yol və nəqliyyat"), icon: Truck,
    groups: ["Avtomobillər", "Nəqliyyat", "Gəmiçilik", "Metro və dəmir yolu", "Aviasiya", "Boru kəmərləri",
      "Yol təhlükəsizliyi"] },
  { id: "nature", label: tk("Enerji və təbiət"), icon: Leaf,
    groups: ["Enerji", "Ekologiya", "Kənd təsərrüfatı"] },
];
export type NavSection = { id: string; label: string; icon: LucideIcon; groups: string[] };
export const SECTIONS: NavSection[] = (() => {
  const known = new Set(SECTION_DEFS.flatMap((d) => d.groups));
  const list: NavSection[] = SECTION_DEFS.map((d) => ({ ...d, groups: d.groups.filter((g) => groups.includes(g)) }));
  const rest = groups.filter((g) => !known.has(g));
  if (rest.length) list.push({ id: "other", label: tk("Digər"), icon: Database, groups: rest });
  return list.filter((d) => d.groups.length);
})();
export const sectionOf = (group: string) => SECTIONS.find((s) => s.groups.includes(group))?.id;

/** Vehicle statistics live under "Avtomobillər". */
export const CARS = "Avtomobillər";

export const groupSlug = (group: string) => slugify(group);
const bySlug = new globalThis.Map(groups.map((g) => [groupSlug(g), g]));

/** A route is either a fixed page or a statistics group ("sahə"). */
export type Route = { page: PageId } | { page: "group"; group: string } | { page: "district"; slug: string };

/** District pages use the name without the "rayonu" suffix: /rayon/abseron. */
export const districtSlug = (name: string) => slugify(name.replace(/ rayonu$/, ""));

/** Public URL of a route in the current language (/en/… and /ru/… carry a prefix). */
export function pathFor(route: Route) {
  const prefix = langPrefix();
  if (route.page === "group") return prefix + "/sahe/" + groupSlug(route.group);
  if (route.page === "district") return prefix + "/rayon/" + route.slug;
  const slug = PAGES[route.page].slug;
  return slug ? prefix + "/" + slug : prefix || "/";
}

export function parseRoute(pathname: string): Route {
  const parts = pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "en" || parts[0] === "ru") parts.shift();
  if (parts[0] === "sahe" && parts[1] && bySlug.has(parts[1]))
    return { page: "group", group: bySlug.get(parts[1])! };
  if (parts[0] === "rayon" && parts[1]) return { page: "district", slug: slugify(parts[1]) };
  const hit = (Object.keys(PAGES) as PageId[]).find(
    (id) => PAGES[id].slug === (parts[0] ?? ""),
  );
  return { page: hit ?? "home" };
}

/** Old links used ?s=<Azerbaijani label>. Map them to the new paths. */
export function legacyRoute(label: string | null): Route | null {
  if (!label) return null;
  const hit = (Object.keys(PAGES) as PageId[]).find(
    (id) => PAGES[id].label === label,
  );
  if (hit) return { page: hit };
  if (groups.includes(label)) return { page: "group", group: label };
  return null;
}

/** Canonical (Azerbaijani) title: the key used by data filters and the live loader. */
export const titleOf = (route: Route) =>
  route.page === "group" ? route.group : route.page === "district" ? PAGES.districts.label : PAGES[route.page].label;
/** Title in the interface language. */
export const labelOf = (route: Route) =>
  route.page === "group" ? td(route.group) : t(PAGES[route.page === "district" ? "districts" : route.page].label);
