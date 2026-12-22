"""Rebuild the installed capacity layer offline. Pass the full WRI CSV as argv[1]
to repeat the join against upstream. power-wri.csv is the AZE column subset of
WRI Global Power Plant Database v1.3.0, CC BY 4.0 (see REFS and docs/power.md).
"""
import csv
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "src/data/power.json"
REFS = {
    "opening": "https://president.az/az/articles/view/71234",
    "solar2": "https://president.az/az/articles/view/12402",
    "rep15": "https://minenergy.gov.az/uploads/Hesabatlar/illik/8.pdf",
    "K16": "https://acwapower.com/media/o0yjzjqk/azerbaijan-wind-ipp-khizi-3-esia-volume-2-main-report.pdf",
    "G6": "https://acwapower.com/media/r2afi4dm/azerbaijan-wind-ipp-area-1-esia-volume-2-main-report.pdf",
    "me1": "https://minenergy.gov.az/az/elektroenergetika/azerbaycan-energetika-sisteminde-ve-musteqil-fealiyyet-gosteren-elektrik-stansiyalarinin-siyahisi",
    "me2": "https://minenergy.gov.az/az/elektroenergetika/musteqillik-elde-edildikden-sonra-elektroenergetikanin-inkisafi1991-ciilden-sonraki-ucuncu-dovr",
    "me3": "https://minenergy.gov.az/az/elektroenergetika/elektroenergetikanin-inkisafinin-ikinci-merhelesi",
    "first": "https://minenergy.gov.az/az/elektroenergetika/elektroenergetikanin-inkisafinin-birinci-merhelesi",
    "solar": "https://area.gov.az/az/page/layiheler/cari-layiheler/230-mvt-gunes-elektrik-stansiyasi",
    "rep21": "https://minenergy.gov.az/uploads/Hesabatlar/illik/Hesabat_2021.pdf",
    "rep23": "https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf",
    "rep24": "https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202024_v4.pdf",
    "rep18": "https://minenergy.gov.az/uploads/Hesabatlar/illik/3.pdf",
    "wri": "https://datasets.wri.org/dataset/globalpowerplantdatabase"
}


def rows(path):
    with path.open(encoding="utf-8-sig") as f:
        yield from csv.DictReader(f)


def build(path):
    base = {r["gppd_idnr"]: r for r in rows(path) if r["country"] == "AZE"}
    # WRI's Gusar position differs significantly from the mapped facility.
    # Never silently accept new or renamed records without manual review.
    base.pop("WRI1002186", None)
    result = []
    for r in rows(HERE / "power-reviewed.csv"):
        key = r["wri"]
        old = base.pop(key) if key else {}
        location = REFS.get(r["site"], "https://www.openstreetmap.org/" + r["site"])
        ref = r["reference"]
        if ref.isdigit():
            year_source = "https://www.azerenerji.gov.az/stansiyalar/" + ref
        else:
            year_source = REFS[ref]
        # Use the Ministry's 2026 ratings for every station. Mapped site
        # coordinates disambiguate WRI's identical Baku ES and TEC points.
        result.append({
            "id": r["id"], "name": r["name"], "district": r["district"],
            "type": r["fuel"] or old["primary_fuel"].lower(),
            "mw": float(r["mw"]),
            "year": int(float(r["year"] or old["commissioning_year"])),
            "event": r["event"] or "commissioned",
            "lat": float(r["lat"]), "lon": float(r["lon"]),
            "source": REFS["me1"], "sourceType": "Rəsmi", "sourceDate": "2026-04-02",
            "yearSource": year_source, "locationSource": location,
            "wriId": key or None,
        })
        if r["site"] == "K16":
            # Two ESIA site references, one nameplate rating. See docs/power.md.
            result[-1]["secondSite"] = {
                "lat": 40.542268, "lon": 49.503758, "locationSource": REFS["G6"]
            }
    if base:
        raise ValueError(f"Unreviewed WRI entries: {list(base)}")
    return sorted(result, key=lambda r: -r["mw"])


if __name__ == "__main__":
    plants = build(Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "power-wri.csv")
    OUTPUT.write_text(json.dumps(plants, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f'{len(plants)} plants, {sum(p["mw"] for p in plants):.3f} MW')
