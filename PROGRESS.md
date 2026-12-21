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

## Mərhələ 3 — Əhaliyə nisbət ✅
- `src/map/ratio.ts`: rayon üzrə "10 min nəfərə" (DSK, 1 yanvar 2026); Şəki/Yevlax/Lənkəran şəhəri rayonu ilə birləşdirilir (`join` Regional-dan export edildi).
- Atlas: "Say / 10 min nəfərə" açarı (`?per=1`), choropleth nisbətə görə, `src/map/RateRanking.tsx` — ən yüksək/aşağı 10 rayon.
- Əhalisi 20 000-dən az rayonlar (Xankəndi, Naftalan, Ağdərə, Xocavənd, Xocalı, Xızı) reytinqdən çıxarılır, qeyd göstərilir.
- Telefonda siyahı sətirlərinin sınması düzəldildi.

## Mərhələ 4 — Rayon səhifələri ✅
- Route: `/rayon` (siyahı, sidebar "Panel"-də "Rayonlar") və `/rayon/<slug>` (+ /en, /ru); `districtSlug` ("abseron", "seki").
- `src/pages/District.tsx`: KPI (CountUp), əhali dinamikası, təbii sərvətlər, 57 OSM qatı üzrə say + 10 min nəfərə nisbət, `MiniMap`, qonşularla müqayisə cədvəli.
- `scripts/map.py` → `map.json`-da hər rayonun `neighbors` siyahısı (shapely, 0.005° tolerans).
- "Çap et / PDF" (print CSS `src/styles/district.css`), `document.title` + `description`/`og:*` meta.
- SearchDialog: rayon nəticələrində "Rayon səhifəsi".

## Mərhələ 5 — Yaxınımda və iş saatları ✅
- "Yaxınımda": brauzer icazəsi ilə yer, seçilmiş kateqoriyada ən yaxın 20 obyekt + məsafə (km). Koordinat serverə göndərilmir (e2e yoxlayır).
- `src/map/hours.ts`: sadə `opening_hours` parseri (`24/7`, `Mo-Fr 09:00-18:00`, fasilə, `;` ilə bir neçə qayda, `off`, gecəyə keçən saatlar); başa düşülməyən format → "iş saatı naməlum". Vaxt Asia/Baku.
- Siyahı və kartda "indi açıqdır / bağlıdır" nişanı, "İndi açıqdır" filtri.
- `tests/hours.test.ts`: parser, Bakı vaxtı, məsafə.

## Mərhələ 6 — Rayon müqayisəsi ✅
- `/muqayise?a=<slug>&b=<slug>` (+ /en, /ru): iki rayon seçimi, "yerlərini dəyiş", URL sinxron; yanlış slug → default.
- Cədvəl: əhali, ərazi, sıxlıq və hər OSM kateqoriyası üzrə 10 min nəfərə düşən say (ümumi say mötərizədə); böyük dəyər vurğulanır, fərq % yaşıl/qırmızı.
- Rayon səhifəsində "Müqayisə et" düyməsi (ilk qonşu ilə açılır).

## Mərhələ 7 — Əlçatanlıq, PWA, README ✅
- Sidebar-da "Göstəricilər" sayğacına `title` və `aria-label` ("{n} statistik göstərici").
- `public/sw.js` (asılılıqsız, CSP ilə uyğun, inline script yoxdur): shell + `/assets/` (cache-first) + `/poi/` və digər statik fayllar (network-first). `/api/`, `/rates/` keşlənmir. Status: "Oflayn — son nüsxə".
- README: data pipeline, xəritə qatları, rayon səhifələri, oflayn.

## Növbəti addım
Mərhələ 8 — bütün testlər, PR (istifadəçinin icazəsi ilə), hesabat.
