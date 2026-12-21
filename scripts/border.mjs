import { readFileSync, writeFileSync } from "node:fs";

const [place] = JSON.parse(readFileSync(process.argv[2], "utf8"));
const { type, coordinates } = place.geojson;
const polygons = type === "Polygon" ? [coordinates] : coordinates;
const project = ([lon, lat]) => [+((lon - 44.7) * 72).toFixed(3), +((42 - lat) * 94).toFixed(3)];
writeFileSync("src/data/border.json", JSON.stringify(polygons.map((rings) => rings.map((ring) => ring.flatMap(project)))) + "\n");
