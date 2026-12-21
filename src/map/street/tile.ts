import type { Tile } from "../geo";

export const EXTENT = 4096;
export const SHAPES = ["park", "water", "building", "admin", "path", "minor", "rail", "secondary", "primary", "motorway"] as const;
export type Shape = (typeof SHAPES)[number];

export type Name = { text: string; x: number; y: number };
export type PlaceName = Name & { rank: number };
export type StreetName = Name & { angle: number; length: number };
export type ObjectName = Name & { layer: string; rank: number };
export type StreetTile = Tile & {
  shapes: Partial<Record<Shape, string>>;
  places: PlaceName[];
  waters: Name[];
  streets: StreetName[];
  objects: ObjectName[];
};
