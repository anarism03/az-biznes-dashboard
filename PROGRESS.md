# PROGRESS — OSM POI qatları (budaq: feat/osm-poi-layers)

## Mərhələ 1 — Data pipeline ✅
- `scripts/map.py` funksiyalara bölündü (`load_regions`, `osm_date`); `src/data/map.json` yalnız rayon konturlarıdır (452 KB → 56 KB, konturlar əvvəlki ilə eynidir).
- `scripts/poi.py`: 58 qat → `public/poi/<id>.json` (sətir: `[ad, lon, lat, rayon, ünvan?, iş saatı?, telefon?, sayt?, növ?]`) + `public/poi/index.json` (cəmi və rayon üzrə saylar).
- `scripts/requirements-data.txt`: osmium 4.4.0, shapely 2.2.0.
- `.github/workflows/data.yml`: aylıq cron + workflow_dispatch → `data/osm` budağında PR.
- `src/map/poi.ts`: lazy yükləmə (`usePoi`, `usePoiIndex`).
- `scripts/verify.mjs`: POI faylları index ilə uyğunluq yoxlaması.
- Natamam: `escape_game` = 0, `protected_area` = 7.

## Mərhələ 2 — Qat tabları ✅
- `src/map/layers.ts`: 10 başlıq, 63 qat (id, başlıq, ad `tk`, lucide ikonu, OSM faylı); `power` — "tezliklə" (deaktiv).
- `src/map/LayerTabs.tsx`: başlıq + alt tablar (`role="tablist"`, ← → Home End), telefonda üfüqi sürüşmə, aktiv tab görünüşə sürüşdürülür.
- `GeoView`: `points` (zoom ≥ 2.5), grid-klaster (klik → yaxınlaşma), sabit ekran ölçüsü (`box.w/442`), `thresholds` (kvantil `breaks`).
- `src/map/PoiCard.tsx`: ad, kateqoriya/növ, rayon, ünvan, iş saatı, telefon (`tel:`), sayt, Google/Apple/Yandex marşrut.
- `src/map/PoiList.tsx`: axtarış, rayon filtri, məsafəyə görə sıralama.
- Testlər: `tests/map.test.ts`, `scripts/regions.mjs`-ə xəritə qatları yoxlaması.

## Növbəti addım
Mərhələ 3 — hər OSM qatında "10 min nəfərə" rejimi, choropleth nisbətə görə, ən yaxşı/zəif 10 rayon, kiçik əhali qeydi.

## Qeyd
`scripts/i18n-keys.mjs` Windows-da `new URL().pathname` səbəbindən yıxılır (köhnə problem, CI Linux-da keçir). Lokal yoxlamada müvəqqəti patch işlədilir, commit edilmir.
