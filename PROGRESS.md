# PROGRESS — OSM POI qatları (budaq: feat/osm-poi-layers)

## Mərhələ 1 — Data pipeline ✅
- `scripts/map.py` funksiyalara bölündü (`load_regions`, `osm_date`); `src/data/map.json` yalnız rayon konturlarıdır (452 KB → 56 KB, konturlar əvvəlki ilə eynidir).
- `scripts/poi.py`: 58 qat → `public/poi/<id>.json` (sətir: `[ad, lon, lat, rayon, ünvan?, iş saatı?, telefon?, sayt?, növ?]`) + `public/poi/index.json` (cəmi və rayon üzrə saylar).
- `scripts/requirements-data.txt`: osmium 4.4.0, shapely 2.2.0.
- `.github/workflows/data.yml`: aylıq cron + workflow_dispatch → `data/osm` budağında PR.
- `src/map/poi.ts`: lazy yükləmə (`usePoi`, `usePoiIndex`).
- `scripts/verify.mjs`: POI faylları index ilə uyğunluq yoxlaması.
- Natamam: `escape_game` = 0, `protected_area` = 7.

## Növbəti addım
Mərhələ 2 — `src/map/layers.ts` registri, Atlas-da başlıq tabları + alt tablar, klaster, obyekt kartı.

## Qeyd
`scripts/i18n-keys.mjs` Windows-da `new URL().pathname` səbəbindən yıxılır (köhnə problem, CI Linux-da keçir). Lokal yoxlamada müvəqqəti patch işlədilir, commit edilmir.
