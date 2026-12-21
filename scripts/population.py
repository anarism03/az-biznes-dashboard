"""Build the regional fallback from DSK tables 1.15 and 1.23 in the given directory."""

import sys, json, xlrd
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
from api.series import population, clean

root = Path(sys.argv[1])


def book(index):
    return xlrd.open_workbook(str(root / f"demoqraphy-001_{index}.xls"))


data = population(book(23))
areas = {}
for row in book(15).sheet_by_index(0).get_rows():
    name = clean(row[1].value).removesuffix(" şəhəri")
    if name.startswith("Bakı şəhəri"):
        name = "Bakı"
    if name == "Azərbaycan Respublikası":
        name = "Azərbaycan"
    if name in data:
        areas[name] = round(float(row[2].value) * 1000)
names = {r["name"] for r in json.load(open("src/data/map.json"))["regions"]} - {
    "Yevlax",
    "Lənkəran",
    "Şəki",
}
assert names <= data.keys(), names - data.keys()
assert data.keys() == areas.keys(), data.keys() ^ areas.keys()
for year, v in data["Azərbaycan"].items():
    for key, value in v.items():
        total = sum(data[n].get(year, {}).get(key, 0) for n in names)
        assert total == value, (year, key, total, value)
print(len(names), len(data), data["Azərbaycan"][2026])
Path("src/data/population.json").write_text(
    json.dumps(
        dict(areas=areas, regions=data), ensure_ascii=False, separators=(",", ":")
    )
)
