"""Build small WDI fallback files from official per-country CSV archives."""
import csv
import json
from io import TextIOWrapper
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
metrics = json.loads((root / "src/data/world.json").read_text())
catalog = {m["code"]: {} for m in metrics}
dates = set()
for file in sys.argv[1:]:
    with zipfile.ZipFile(file) as archive:
        csv_file = next(f for f in archive.namelist() if f.startswith("API_"))
        with TextIOWrapper(archive.open(csv_file), encoding="utf-8-sig") as stream:
            reader = csv.reader(stream)
            source, _, updated, _, columns = [next(reader) for _ in range(5)]
            assert source[1] == "World Development Indicators"
            dates.add(updated[1])
            for row in reader:
                if len(row) < 5 or row[3] not in catalog:
                    continue
                catalog[row[3]][row[1]] = {year: float(value) for year, value in zip(columns, row)
                    if year.isdigit() and int(year) >= 2000 and value}
if len(dates) != 1:
    raise ValueError("Use archives from the same WDI release")
updated = dates.pop()
usable = {k:v for k,v in catalog.items() if len(v)>=3 and set.intersection(*(set(x) for x in v.values()))}
if len(usable)<50:
    raise ValueError("Incomplete archives")
print(updated, len(usable))
(root / "src/data/countries.json").write_text(json.dumps({"updated":updated,"values":usable},separators=(",",":")))
