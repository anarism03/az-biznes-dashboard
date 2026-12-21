"""Build charging.json from the open AZ export. Requires shapely >= 2.
python scripts/charging.py [path/to/ocm-export/data/AZ]
Without a directory, download only AZ records. Never overwrite on partial fetch.
"""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

from shapely.geometry import Point, Polygon

ROOT = Path(__file__).resolve().parents[1] / "src/data"
NETWORK = {
    3932: "E-lektra", 3933: "iVolt", 3934: "TOK", 3935: "GoFar",
    3936: "Charge.az", 3937: "Sigma", 3938: "ENRG", 3939: "Azpetrol",
    3940: "Azərişıq VEP", 3941: "Electrify AZE", 3942: "Touch Station",
}
# IDs from openchargemap/ocm-export data/referencedata.json
PLUG = {
    0: "", 1: "Type 1", 2: "CHAdeMO", 13: "Europlug", 27: "NACS",
    30: "Tesla S/X", 32: "CCS1", 33: "CCS2", 34: "IEC 60309",
    1036: "Type 2", 1039: "GB/T AC", 1040: "GB/T DC",
}
CHARGE = "https://charge.az/stations/xankendi"


def fetch(url):
    with urlopen(url, timeout=30) as response:
        return json.load(response)


def records():
    if len(sys.argv) > 1:
        return [json.loads(p.read_text()) for p in Path(sys.argv[1]).glob("OCM-*.json")]
    index = fetch("https://api.github.com/repos/openchargemap/ocm-export/contents/data/AZ")
    if len(index) >= 1000:
        raise ValueError("Use the local export to avoid GitHub's directory limit")
    with ThreadPoolExecutor(6) as pool:
        return list(pool.map(fetch, [p["download_url"] for p in index if p["name"].endswith(".json")]))


def regions():
    result = []
    for area in json.loads((ROOT / "map.json").read_text())["regions"]:
        for coords in re.findall(r"M([^Z]+)", area["path"]):
            points = [tuple(map(float, pair.split(","))) for pair in coords.split()]
            if len(points) >= 3:
                result.append((Polygon(points).buffer(0), area["name"]))
    return result


def build(rows):
    areas = regions()
    stations = []
    for row in sorted(rows, key=lambda r: r["ID"]):
        a = row["AddressInfo"]
        # Only OCM contributors (CC BY 4.0), published listings, no removed records.
        if (row["DataProviderID"] != 1 or a["CountryID"] != 20 or
                row["SubmissionStatusTypeID"] != 200 or row["StatusTypeID"] not in (50, 100, 150)):
            continue
        lat, lon = round(a["Latitude"], 7), round(a["Longitude"], 7)
        plugs = {}
        for c in row["Connections"]:
            key = PLUG[c["ConnectionTypeID"]]
            power = c.get("PowerKW")
            if power and power > 0:
                plugs[key] = max(power, plugs.get(key, 0))
            else:
                plugs.setdefault(key, None)
        source = ""
        if row["ID"] == 474535:
            # Operator listing checked 2026-12-22 (Baku). Prefer the operator's
            # 7 kW and pin over the 7.5 kW community entry for the same hotel.
            source = CHARGE
            lat, lon = 39.802165, 46.756897
            plugs = {"GB/T AC": 7}
        pt = Point((lon - 44.7) * 72, (42 - lat) * 94)
        shape, region = min(areas, key=lambda pair: pair[0].distance(pt))
        if shape.distance(pt) > 1:
            raise ValueError(f"Check coordinates of {row['ID']}")
        phone = (a.get("ContactTelephone1") or "").strip()
        stations.append(dict(
            id=row["ID"], name=a["Title"].strip(), region=region, lat=lat, lon=lon,
            street=(a.get("AddressLine1") or "").strip(), network=NETWORK.get(row["OperatorID"], ""),
            plugs=[dict(type=k, kw=v) for k, v in plugs.items()],
            points=row.get("NumberOfPoints"), access=row["UsageTypeID"],
            status=row["StatusTypeID"], date=row["DateLastVerified"][:10], source=source,
            phone=phone if re.fullmatch(r"[+*0-9 ]+", phone) else "",
        ))
    if not stations or len({s["id"] for s in stations}) != len(stations):
        raise ValueError("Empty export or duplicate IDs")
    return stations


if __name__ == "__main__":
    data = build(records())
    (ROOT / "charging.json").write_text("[\n" + ",\n".join(
        json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in data
    ) + "\n]\n")
    print(len(data), "Open Charge Map listings")
