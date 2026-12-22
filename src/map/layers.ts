import type { LucideIcon } from "lucide-react";
import {
  Factory, Pickaxe, Wind, Ship, Sailboat, Recycle, Bike, Croissant, Palette, Waypoints, BadgeCheck, Baby, Banknote, BedDouble, Binoculars, Blocks, BookOpen, Building, Building2, Bus, Car, CarFront,
  Castle, ChartColumn, CircleDot, Clapperboard, Coffee, CreditCard, Drama, Droplet, Droplets, Dumbbell,
  FerrisWheel, Flag, Flame, Frame, Fuel, Gamepad2, Gem, GraduationCap, HeartPulse, Hospital, Landmark, Library,
  Mail, Mountain, Music, PartyPopper, PawPrint, Pill, Plane, PlugZap, Puzzle, Sandwich, Scale, School, Shield,
  ShoppingBag, ShoppingCart, Smile, SprayCan, SquareParking, Stethoscope, Store, TrainFront, TrainFrontTunnel,
  TreePine, Trees, Trophy, Umbrella, Users, Utensils, UtensilsCrossed, Volleyball, Waves, WavesLadder, Zap,
} from "lucide-react";
import { tk } from "../i18n";

export type Group = { id: string; name: string; icon: LucideIcon };
export type Layer = { id: string; group: string; name: string; icon: LucideIcon; file?: string; soon?: boolean };

export const GROUPS: Group[] = [
  { id: "stat", name: tk("Statistika"), icon: ChartColumn },
  { id: "fun", name: tk("Əyləncə və istirahət"), icon: FerrisWheel },
  { id: "sport", name: tk("İdman"), icon: Dumbbell },
  { id: "culture", name: tk("Mədəniyyət və turizm"), icon: Landmark },
  { id: "food", name: tk("Yemək və alış-veriş"), icon: UtensilsCrossed },
  { id: "health", name: tk("Səhiyyə"), icon: HeartPulse },
  { id: "edu", name: tk("Təhsil"), icon: GraduationCap },
  { id: "transport", name: tk("Nəqliyyat"), icon: Bus },
  { id: "services", name: tk("Xidmətlər"), icon: Building2 },
  { id: "nature", name: tk("Təbiət"), icon: Trees },
];

const stat = (id: string, name: string, icon: LucideIcon, soon?: boolean): Layer => ({ id, group: "stat", name, icon, soon });
const osm = (group: string, id: string, name: string, icon: LucideIcon): Layer => ({ id, group, name, icon, file: id });

export const LAYERS: Layer[] = [
  stat("population", tk("Əhali"), Users),
  stat("resources", tk("Təbii sərvətlər"), Gem),
  stat("cars", tk("Avtomobillər"), Car),
  stat("passenger", tk("Minik avtomobilləri"), CarFront),
  stat("power", tk("Elektrik stansiyaları"), Zap),
  osm("stat", "industrial", tk("Sənaye əraziləri"), Factory),
  osm("stat", "quarry", tk("Karxanalar"), Pickaxe),
  osm("stat", "wind", tk("Külək turbinləri"), Wind),
  osm("fun", "park", tk("Parklar"), Trees),
  osm("fun", "playground", tk("Uşaq meydançaları"), Baby),
  osm("fun", "cinema", tk("Kinoteatrlar"), Clapperboard),
  osm("fun", "theme_park", tk("Attraksion parkları"), FerrisWheel),
  osm("fun", "water_park", tk("Akvaparklar"), Waves),
  osm("fun", "amusement_arcade", tk("Oyun salonları"), Gamepad2),
  osm("fun", "bowling_alley", tk("Boulinq"), CircleDot),
  osm("fun", "nightclub", tk("Gecə klubları"), Music),
  osm("fun", "escape_game", tk("Kvest otaqları"), Puzzle),
  osm("fun", "events_venue", tk("Tədbir məkanları"), PartyPopper),
  osm("sport", "stadium", tk("Stadionlar"), Trophy),
  osm("sport", "sports_centre", tk("İdman mərkəzləri"), Volleyball),
  osm("sport", "fitness_centre", tk("Fitnes klubları"), Dumbbell),
  osm("sport", "swimming_pool", tk("Hovuzlar"), WavesLadder),
  osm("culture", "museum", tk("Muzeylər"), Landmark),
  osm("culture", "theatre", tk("Teatrlar"), Drama),
  osm("culture", "library", tk("Kitabxanalar"), Library),
  osm("culture", "gallery", tk("Qalereyalar"), Frame),
  osm("culture", "historic", tk("Tarixi abidələr"), Castle),
  osm("culture", "hotel", tk("Mehmanxanalar"), BedDouble),
  osm("culture", "viewpoint", tk("Seyr meydançaları"), Binoculars),
  osm("culture", "place_of_worship", tk("İbadət yerləri"), Building),
  osm("food", "restaurant", tk("Restoranlar"), Utensils),
  osm("food", "cafe", tk("Kafelər"), Coffee),
  osm("food", "fast_food", tk("Fast-food"), Sandwich),
  osm("food", "supermarket", tk("Supermarketlər"), ShoppingCart),
  osm("food", "mall", tk("Ticarət mərkəzləri"), ShoppingBag),
  osm("food", "marketplace", tk("Bazarlar"), Store),
  osm("health", "hospital", tk("Xəstəxanalar"), Hospital),
  osm("health", "clinic", tk("Poliklinikalar"), Stethoscope),
  osm("health", "pharmacy", tk("Apteklər"), Pill),
  osm("health", "dentist", tk("Stomatologiya"), Smile),
  osm("health", "veterinary", tk("Baytarlıq"), PawPrint),
  osm("edu", "school", tk("Məktəblər"), School),
  osm("edu", "kindergarten", tk("Uşaq bağçaları"), Blocks),
  osm("edu", "university", tk("Universitetlər"), GraduationCap),
  osm("edu", "college", tk("Kolleclər"), BookOpen),
  osm("transport", "fuel", tk("Yanacaqdoldurma"), Fuel),
  osm("transport", "charging_station", tk("Şarj məntəqələri"), PlugZap),
  osm("transport", "bus_station", tk("Avtovağzallar"), Bus),
  osm("transport", "subway", tk("Metro stansiyaları"), TrainFrontTunnel),
  osm("transport", "railway_station", tk("Dəmir yolu stansiyaları"), TrainFront),
  osm("transport", "aerodrome", tk("Aeroportlar"), Plane),
  osm("transport", "parking", tk("Parkinqlər"), SquareParking),
  osm("transport", "car_wash", tk("Avtoyuma"), SprayCan),
  osm("services", "bank", tk("Banklar"), Banknote),
  osm("services", "atm", tk("Bankomatlar"), CreditCard),
  osm("services", "post_office", tk("Poçt şöbələri"), Mail),
  osm("services", "asan", tk("ASAN xidmət"), BadgeCheck),
  osm("services", "police", tk("Polis"), Shield),
  osm("services", "fire_station", tk("Yanğınsöndürmə"), Flame),
  osm("services", "courthouse", tk("Məhkəmələr"), Scale),
  osm("services", "diplomatic", tk("Diplomatik nümayəndəliklər"), Flag),
  { ...osm("services", "power", tk("Enerji obyektləri · OSM"), Zap), id: "power_osm" },
  osm("nature", "protected_area", tk("Qoruqlar və milli parklar"), TreePine),
  osm("nature", "beach", tk("Çimərliklər"), Umbrella),
  osm("nature", "spring", tk("Bulaqlar"), Droplet),
  osm("nature", "peak", tk("Zirvələr"), Mountain),
  osm("nature", "waterfall", tk("Şəlalələr"), Droplets),
  osm("transport", "port", tk("Liman əraziləri"), Ship),
  osm("transport", "ferry", tk("Bərə terminalları"), Sailboat),
  osm("transport", "bridge", tk("Körpülər"), Waypoints),
  osm("nature", "reservoir", tk("Su anbarları"), Droplets),
  osm("services", "recycling", tk("Təkrar emal məntəqələri"), Recycle),
  osm("services", "drinking_water", tk("İçməli su məntəqələri"), Droplet),
  osm("transport", "bicycle", tk("Velosiped dayanacaqları"), Bike),
  osm("food", "bakery", tk("Çörək mağazaları"), Croissant),
  osm("food", "books", tk("Kitab mağazaları"), BookOpen),
  osm("culture", "museum_art", tk("İctimai sənət əsərləri"), Palette),
];

export const KINDS: Record<string, string> = {
  monument: tk("Abidə"),
  memorial: tk("Memorial"),
  castle: tk("Qala"),
  fort: tk("İstehkam"),
  archaeological_site: tk("Arxeoloji abidə"),
  hotel: tk("Hotel"),
  hostel: tk("Hostel"),
  guest_house: tk("Qonaq evi"),
  muslim: tk("İslam"),
  christian: tk("Xristian"),
  jewish: tk("Yəhudi"),
  zoroastrian: tk("Zərdüşti"),
};

export const layerById = new Map(LAYERS.map((l) => [l.id, l]));
export const OSM_LAYERS = LAYERS.filter((l): l is Layer & { file: string } => !!l.file);
export const isLayer = (id: string) => {
  const l = layerById.get(id);
  return !!l && !l.soon;
};
