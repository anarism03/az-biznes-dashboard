import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { growth, paired, pearson } from "../src/analysis.ts";
const read = (file) =>
  JSON.parse(readFileSync("src/data/" + file + ".json", "utf8"));
const car = Object.fromEntries(read("transport").map((m) => [m.code, m]));
const areas = read("economic"),
  map = read("map");
const poi = JSON.parse(readFileSync("public/poi/index.json", "utf8"));
const names = new Set(map.regions.map((r) => r.name));
assert.ok(map.regions.every((r) => !("items" in r)));
assert.ok(Object.keys(poi.layers).length >= 50);
for (const [id, { total, regions }] of Object.entries(poi.layers)) {
  const rows = JSON.parse(readFileSync("public/poi/" + id + ".json", "utf8"));
  assert.equal(rows.length, total);
  assert.equal(Object.values(regions).reduce((s, n) => s + n, 0), total);
  for (const [name, lon, lat, region] of rows) {
    assert.equal(typeof name, "string");
    assert.ok(lon > 44 && lon < 51 && lat > 38 && lat < 42.2);
    assert.ok(names.has(region));
  }
}
assert.equal(
  pearson([
    { x: 1, y: 3 },
    { x: 2, y: 2 },
    { x: 3, y: 1 },
  ]),
  -1,
);
assert.equal(
  pearson([
    { x: 2, y: 3 },
    { x: 2, y: 2 },
    { x: 2, y: 1 },
  ]),
  null,
);
assert.equal(pearson([{ x: 1, y: 2 }]), null);
assert.equal(growth(100, 400, 2), 100);
assert.equal(growth(0, 400, 2), null);
const sparse = { values: { 2018: 1, 2019: 4, 2022: 7 } };
assert.deepEqual(paired(sparse, sparse, 2018, 2022, true), [
  { year: 2019, x: 3, y: 3 },
]);
assert.equal(car.cars.values[2025], 1934598);
for (const [i, m] of [car.cars, car.passenger].entries()) {
  const regions = Object.values(areas[i]);
  assert.equal(regions.length, 14);
  for (let year = 2014; year <= 2025; year++)
    assert.equal(
      regions.reduce((s, r) => s + r.values[year], 0),
      m.values[year],
    );
  const keys = regions.flatMap((z) => z.members);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(keys.sort(), map.regions.map((r) => r.name).sort());
}
for (const m of Object.values(car))
  assert.ok(Object.values(m.values).every(Number.isFinite));
for (const codes of [
  ["petrol", "diesel", "gas", "hybrid", "ev"],
  ["new", "recent", "old10", "old20"],
]) {
  for (let year = 2022; year <= 2025; year++)
    assert.equal(
      codes.reduce((s, k) => s + car[k].values[year], 0),
      car.passenger.values[year],
    );
}
console.log(
  "Regional totals, map coverage, fleet composition and statistical checks passed.",
);
const national = read("national");
const rules = JSON.parse(readFileSync("dsk_rules.json", "utf8"));
for (const m of national) {
  assert.ok(rules[m.table]?.[m.code], m.code);
  assert.ok(
    Object.keys(m.values).length &&
      Object.values(m.values).every(Number.isFinite),
    m.code,
  );
}
const byCode = Object.fromEntries(national.map((m) => [m.code, m.values]));
assert.equal(byCode.doctor6[2026], 34776);
assert.equal(byCode.health9[2026], 339);
assert.equal(byCode.pop2[2026], 10262.4);
assert.ok(byCode.power4[2025] > 0 && byCode.emission5[2025] > 0);
console.log(national.length + " national series checked.");

const age = JSON.parse(readFileSync("public/ages.json", "utf8"));
const regional = read("population").regions;
assert.equal(Object.keys(read("baku")).length,12);
for (const [region, years] of Object.entries(regional)) {
  for (const [year, row] of Object.entries(years)) {
    const counts = age[region][year];
    for (const sex of ["male","female"]) {
      assert.equal(counts[sex].length, 19);
      assert.ok(counts[sex].every(n=>Number.isSafeInteger(n)&&n>=0));
      assert.equal(counts[sex].reduce((sum,n)=>sum+n,0),row[sex]);
    }
    const both = counts.male.map((n,i)=>n+counts.female[i]);
    assert.equal(both.slice(0,3).reduce((s,n)=>s+n,0),row.child);
    assert.equal(both.slice(13).reduce((s,n)=>s+n,0),row.senior);
  }
}
const benchmark = read("countries");
const codes = new Set(read("world").map(m=>m.code));
for (const [code,series] of Object.entries(benchmark.values)){
  assert.ok(codes.has(code));
  assert.deepEqual(Object.keys(series).sort(),["AZE","GEO","KAZ","TUR"]);
  assert.ok(Object.keys(series.AZE).some(y=>Object.values(series).every(v=>Number.isFinite(v[y]))));
}
console.log("Verified age and sex breakdowns and four-country WDI coverage.");
