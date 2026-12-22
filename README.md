# AzərDash

Azərbaycan haqqında müstəqil açıq statistika paneli. Dövlət qurumunu təmsil etmir. Əvvəlki UNEC magistr prototipinin müəllifi İsmayılzadə Anar Nizami oğludur.

## İşə salmaq

Node.js 22 və ya daha yeni versiya, Python 3.12 lazımdır.

| Əmr | Nə edir |
| --- | --- |
| `npm ci` | Asılılıqları qurur |
| `npm run dev` | Vite dev server, http://localhost:5173 |
| `npm run api` | `/api/series` və `/api/wdi` funksiyalarını 8010 portunda işlədir (əvvəlcə `python -m pip install -r requirements.txt`). Vite `/api` sorğularını bura yönləndirir. API işləməsə, sayt Dünya Bankına birbaşa sorğu və yerli nüsxə ilə işləyir |
| `npm run build` | TypeScript yoxlaması və `dist/` |
| `npm run serve` | `dist/`-i `vercel.json` başlıqları (CSP və s.) ilə 4174 portunda verir |
| `npm run scene -- "xerite.html"` | Ana səhifədəki 3D xəritəni Blender HTML faylından yenidən qurur (`src/scene`, ffmpeg lazımdır) |
| `npm run check` | typecheck, unit testlər, data yoxlaması və build |
| `npm run test:api` | Python API testləri (şəbəkəsiz) |
| `npm run e2e` | Brauzer testləri. `npm run serve` işləyərkən `URL=http://localhost:4174` ilə çağırın. Lokal Chromium yolu `CHROME` dəyişəni ilə verilir |

GitHub Actions hər push və PR-da eyni yoxlamaları aparır (`.github/workflows/ci.yml`).

## Struktur

```
src/
  main.tsx            giriş nöqtəsi
  app/                App (layout), marşrutlar (pages.ts), naviqasiya, axtarış, göstərici paneli
  pages/              Mənbələr, Kalkulyatorlar
  shared/             axtarış, il, localStorage, ErrorBoundary
  Atlas, Regional, GeoView, Lab, Rates …   ilk açılışda yüklənmir (React.lazy)
api/
  series.py           DSK XLS cədvəlləri, yalnız dsk_rules.json siyahısı
  wdi.py              Dünya Bankı göstəriciləri toplu şəkildə, yalnız scripts/series.txt kodları
tests/                Vitest və Python testləri
```

Səhifə ünvanları sabitdir: `/xerite`, `/mezenneler`, `/tehlil`, `/kalkulyatorlar`, `/gostericiler`, `/sahe/<sahə>` (məs. `/sahe/emek-bazari`). Köhnə `?s=` linkləri avtomatik yeni ünvana keçir. Cari il Bakı vaxtı ilə hesablanır; məlumat illəri koda yazılmır, fayllardan götürülür.

## Əhatə və yenilənmə

- [Dünya Bankı WDI](https://data.worldbank.org/country/azerbaijan) üzrə 131 sıra, 2000-ci ildən mövcud müşahidələr. Mövzu açıldıqda və altı saatdan bir həmin mövzunun sıraları `/api/wdi` vasitəsilə toplu yoxlanılır; server cavabı CDN-də 6 saat keşlənir. Boş illər interpolasiya edilmir. Xətt müşahidələri ardıcıllıqla birləşdirir. Yerli nüsxəni yeniləmək üçün layihənin kökündə `python scripts/update.py` işlədin. Kod, ad və vahid siyahısı scripts/series.txt faylındadır.
- [DSK](https://www.stat.gov.az/) üzrə 32 XLS cədvəli, o cümlədən 474 milli və 34 avtomobil göstəricisi, iqtisadi rayon və marka bölgüləri. `/api/series?table=news` son açıqlamaları saatlıq, cədvəl sorğuları 6 saatlıq keşlə qaytarır. Server yalnız dsk_rules.json siyahısındakı ünvanları oxuyur. Sətir başlığı dəyişərsə və ya əvvəlki illər itərsə yerli nüsxə saxlanılır. Ehtiyat bazanı yeniləmək üçün hər `sahə/fayl` açarına uyğun `https://www.stat.gov.az/source/sahə/az/fayl.xls` sənədini `sahə-fayl.xls` adı ilə qovluğa yığın. Sətirləri mənbələrlə tutuşdurub `python scripts/dsk.py <qovluq>` işlədin.
- DSK üzrə əvvəlki paneldən 10 tam illik sıra, sahə payları və ayrıca yanvar–aprel 2026 xülasəsi src/data/local.ts faylındadır. Dəyərlər əl ilə yenilənir.
- [AMB](https://www.cbar.az/) üzrə tarix seçimi və saatlıq sorğu. src/data/rates.xml ehtiyat bülletenidir. [Open-Meteo](https://open-meteo.com/) hava modeli 15, Xəzər dalğa modeli 30, hava keyfiyyəti 60 dəqiqəlik sorğu ilə göstərilir. USGS-in həftəlik bülleteni Azərbaycan və ətraf ərazilər üzrə 15 dəqiqədən bir yoxlanılır. Valyuta cədvəli və CSV seçilmiş məbləği bir vahidə normallaşdırılmış kursla hesablayır. İki tarix arasındakı fərq yalnız hər iki bülleten alındıqda hesablanır.
- [Elektrik stansiyaları](docs/power.md) üzrə quraşdırılmış güc, hər stansiyanın mənbələri və məlumatın yenidən hazırlanması.
- [© OpenStreetMap iştirakçıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Geofabrik](https://download.geofabrik.de/asia/azerbaijan.html) çıxarışından törəmə baza src/data/map.json və saytda /map.json ünvanında eyni lisenziya ilə verilir. Python mühitində osmium və shapely qurub `python scripts/map.py azerbaijan-latest.osm.pbf countries.geojson` işlədin. Sərhədlər sadələşdirilir. Yeniləmə zamanı rayon siyahısını yoxlayın. Obyektlər node və qapalı way üzrə sayılır, ilk koordinatla rayona aid edilir. Təkrarlar və əskiklər mümkündür. Canlı mövcudluq məlumatı yoxdur.

Standart görünüşdə 2026-cı ilədək son mövcud dəyər və onun faktiki ili göstərilir. Konkret il seçiləndə yalnız həmin ilin məlumatı olan göstəricilər qalır. Müqayisələr faiz göstəricilərində bəndlə, qalanlarında müsbət baza olduqda nisbi faizlə hesablanır. Seçilmişlər və tema brauzerdə saxlanılır. Məkan yalnız məsafənin lokal hesablanması üçün istifadə olunur.

## Nəqliyyat və dissertasiya təhlili

[DSK nəqliyyat statistikası](https://www.stat.gov.az/source/transport/) üzrə 34 sıra, 14 iqtisadi rayon və 2018–2025 üzrə marka/model qrupları əlavə edilib. Qeydiyyat axını və sərnişin daşınması parkın ilin sonuna sayından fərqli ölçülərdir. Hibrid cəminə plaq-in modellər daxildir. Regional göstəricilər cari sadələşdirilmiş həndəsəyə uyğun göstərilir. 2014–2025 dövründə iki göstəricinin rayon cəmləri illik ölkə cəminə bərabərdir.

- `python -m pip install xlrd` ilə oxuyucunu qurun. Mənbədən 007_1, 024_1, 025_1, 026_1, 027_1, 028_1, 030_0 və 030_3 XLS fayllarını götürüb `python scripts/transport.py <qovluq>` işlədin. Skript 2025 buraxılışının sətir və vərəq ardıcıllığına əsaslanır. Yeni buraxılışda həmin uyğunluğu yenidən yoxlayın.
- Xəritə üçün [Natural Earth ölkə konturları](https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson) faylını countries.geojson kimi verin. Bakı üzrə şəhər və ətraf rayon konturları birləşdirilir, sahil boyu quru sərhədi təxmini götürülür. Xəritə hüquqi sərhəd mənbəyi deyil.
- `node scripts/verify.mjs` ilə iqtisadi rayonların əhatəsini, avtomobil parkının cəmlərini, korrelyasiya, dövr üzrə artım və boş illərin emalını yoxlayın.
- Təhlil bölməsi indeksləri ilk ortaq ili 100 qəbul edərək hesablayır. Pirson əmsalı yalnız ortaq müşahidələrə əsaslanır. İllik fərqlər üçün ardıcıl cütlər götürülür. SVG ixracında mənbəyə keçid və dövr, CSV ixracında orijinal dəqiqlik saxlanılır.

## Rayonlar və təbii sərvətlər

- [DSK 1.23](https://www.stat.gov.az/source/demoqraphy/az/001_23.xls) üzrə 2020–2026-cı illərin 1 yanvar vəziyyətinə əhali sayı, yaş, cins və şəhər-kənd bölgüsü göstərilir. `/api/series?table=population` bölgülərin eyni cəmi verdiyini yoxlayır. Müştəri rayonları ölkə cəmi ilə tutuşdurur. Şəki, Lənkəran və Yevlaxda şəhər və rayon birlikdə götürülür. Bakının 12 rayonu ölkə cəmində təkrar sayılmır. Ağdərə 2025-ci ildən ayrıca göstərilir.
- [DSK 1.15](https://www.stat.gov.az/source/demoqraphy/az/001_15.xls) üzrə 2026-cı ilin yuvarlaq ərazi məlumatından sıxlıq hesablanır. Yerli nüsxə üçün hər iki faylı `demoqraphy-001_15.xls` və `demoqraphy-001_23.xls` kimi saxlayıb `python scripts/population.py <qovluq>` işlədin.
- `src/data/resources.json` açıq mənbələrdən əl ilə tərtib edilmiş kataloqdur. Hər qeyddə mənbəyə keçid var. Bir neçə rayona aid qeyd ölkə cəmində bir dəfə, hər aid olduğu rayon üzrə ayrıca sayılır. Dəniz yataqları ayrıca seçilir. Qeyd sayı rəsmi ümumi ehtiyat və ya hasilat göstəricisi deyil.
- Əl ilə yeniləmə bütün bölmələr üzrə eyni brauzerdə son 10 dəqiqə ərzində 5 dəfə mümkündür. Tarixçə localStorage-da saxlanır. Avtomatik yoxlamalar bu limitə daxil edilmir. Sorğu və uğurlu cavabın alınması Bakı vaxtı ilə göstərilir. Mənbənin yoxlanma tarixi keşə görə fərqlənə bilər.
- `node scripts/regions.mjs` ilə rayon cəmlərini, axtarışı, müqayisəni, mobil tərtibatı və yeniləmə limitini yoxlayın. CHROME və URL dəyişənləri brauzer testindəki qaydada seçilir.

## Data pipeline (OpenStreetMap)

- Mənbə: [Geofabrik](https://download.geofabrik.de/asia/azerbaijan.html) `azerbaijan-latest.osm.pbf` və Natural Earth ölkə sərhədləri. Lisenziya: © OpenStreetMap iştirakçıları, [ODbL](https://www.openstreetmap.org/copyright).
- `python -m pip install -r scripts/requirements-data.txt`, sonra `python scripts/map.py <pbf> <countries.geojson>` (`src/data/map.json`: yalnız rayon konturları və qonşular) və `python scripts/poi.py <pbf> <countries.geojson>` (`public/poi/<qat>.json` + `public/poi/index.json`: rayonlar üzrə saylar, OSM tarixi).
- `.github/workflows/data.yml` hər ayın 3-ü (və əl ilə `workflow_dispatch`) faylları yenidən qurur, `npm run test:data` işlədir və dəyişiklik varsa `data/osm` budağından PR açır.
- `scripts/verify.mjs` hər qat üçün sətir sayının, rayon cəmlərinin və koordinatların düzgünlüyünü yoxlayır.

## Tədqiqat alətləri

- `/tehlil` iki sıra üçün kəsişmə həddi olan xətti reqressiyanı, R²-ni və istinad mətnini göstərir. Səviyyələr və birillik fərqlər ayrı təhlil edilir. Korrelyasiya səbəbiyyət göstərmir.
- `/tehlil?view=forecast` seçilmiş X göstəricisini il üzrə ən kiçik kvadratlarla modelləşdirir. Ən azı 5 müşahidə tələb olunur. 1–5 illik proqnoz üçün 95% fərdi proqnoz intervalı `ŷ ± t × s × √(1 + 1/n + (il − orta il)²/Sxx)` düsturu ilə hesablanır. Sərbəstlik dərəcəsi n−2, cədvəl həddi 30-dur. MAE yalnız əvvəlki illərlə öyrədilmiş biraddımlı proqnozları qiymətləndirir. Anomaliya meyarı ardıcıl illərin fərqləri üçün mütləq modifikasiya edilmiş z-balının 3,5-dən çox olmasıdır. Model sərhədləri, struktur dəyişikliklərini və avtokorrelyasiyanı düzəltmir.
- `/tehlil?view=countries` Azərbaycan, Türkiyə, Gürcüstan və Qazaxıstan üzrə 126 göstəricinin ortaq illərini göstərir. Dünya Bankının WDI API-si cavab vermədikdə 16.12.2026 tarixli arxiv işləyir. Eyni tarixli ölkə arxivlərini `https://api.worldbank.org/v2/en/country/AZE?downloadformat=csv` nümunəsində ölkə kodunu dəyişməklə götürün. Yenidən qurmaq üçün `python scripts/countries.py AZE.zip GEO.zip TUR.zip KAZ.zip` işlədin.
- `/tehlil?view=clusters` DSK məlumatlarının yerli nüsxəsindən şəhər əhalisinin, 0–14 və 65+ yaş qruplarının standartlaşdırılmış paylarını istifadə edir. K-means üçün ilk mərkəz siyahıdakı ilk rayondur, digər mərkəzlər ən uzaq nöqtələrdən seçilir. Rayonlar bərabər çəkilidir. Nömrələr illər arasında sabit təsnifat təşkil etmir.
- `/secilmisler` bölməsində göstəriciləri əlavə etmək, önə çəkmək və birgə təhlilə keçmək mümkündür. Seçimlər brauzerdə saxlanılır.

## Xəritə qatları

- 20.12.2026 tarixli OSM çıxarışında 72 qatda 37 617 qeyd var. Sənaye əraziləri `landuse=industrial` ilə işarələnmiş sahələrdir. Bu say fəaliyyət göstərən zavodların sayını ifadə etmir. `python scripts/baku.py az.osm.pbf countries.geojson` Bakı rayonlarının təxmini konturlarını yeniləyir.
- Əhali piramidasında 0–4 yaşdan 90+ yaşa qədər 19 qrup və hər iki cins göstərilir. DSK cədvəli 1.23-dən alınan canlı məlumat yoxlamadan keçməlidir. `python scripts/age_snapshot.py 001_23.xls` eyni buraxılışa aid əhali cəmləri ilə tutuşdurulmuş ehtiyat faylını yaradır.


- Qatlar `src/map/layers.ts` reyestrindədir: qrup (Statistika, Əyləncə, İdman, Mədəniyyət, Yemək, Səhiyyə, Təhsil, Nəqliyyat, Xidmətlər, Təbiət) → alt qat. Yeni qat üçün `poi.py`-da `LAYERS`-ə tag, `layers.ts`-ə ad və ikon əlavə edin. Köhnə `?l=` keçidləri işləyir.
- Qat faylları yalnız seçiləndə yüklənir. Rayonlar sayla və ya "10 min nəfərə" nisbətlə rənglənir (əhali: DSK, 20 min nəfərdən az rayonlar reytinqə düşmür). 2.5x yaxınlaşdırmadan sonra nöqtələr və klasterlər görünür.
- "Yaxınımda" yeri yalnız brauzerdə istifadə edir, koordinat serverə göndərilmir. İş saatları sadə `opening_hours` formatlarından Bakı vaxtı ilə oxunur, qalanları "naməlum" sayılır.
- Yalnız OpenStreetMap-də qeyd olunanlar göstərilir: təkrar və çatışmayan qeydlər ola bilər.

## Rayon səhifələri

- `/rayon` siyahı, `/rayon/<slug>` (məs. `/rayon/seki`, `/en/rayon/seki`): əhali dinamikası, ərazi və sıxlıq, təbii sərvətlər, bütün OSM kateqoriyaları üzrə say və nisbət, kiçik xəritə, qonşu rayonlarla müqayisə, "Çap et / PDF".
- `/muqayise?a=<slug>&b=<slug>` iki rayonu yan-yana göstərir.
- Səhifə başlığı və `description`/`og:*` meta rayona görə yenilənir.

## Oflayn

- `public/sw.js` tətbiq qabığını, `/assets/` və `/poi/` fayllarını keşləyir; `/api/` və `/rates/` keşlənmir. İnternet olmadıqda son nüsxə açılır, status sətrində "Oflayn — son nüsxə" yazılır.

## Dillər (az · en · ru)

- Ünvan dili seçir: `/xerite` Azərbaycanca, `/en/xerite` English, `/ru/xerite` Русский.
- Mətnin özü açardır: interfeys mətni `t("…")`, modul sabitləri `tk("…")`, data lüğəti (göstərici adları, vahidlər, qruplar) `td("…")` ilə keçir. Yer adları Azərbaycanca qalır, yalnız "rayonu" şəkilçisi tərcümə olunur (`place()`).
- Lüğətlər: `src/i18n/ui.{en,ru}.json` və `src/i18n/data.{en,ru}.json`. Yalnız seçilmiş dilin lüğəti yüklənir.
- Yeni mətn əlavə edəndə `node scripts/i18n-keys.mjs --missing en` çatışmayan açarları göstərir. `tests/i18n.test.ts` hər açarın en/ru tərcüməsi olmasını yoxlayır.
- DSK adlarındakı yazı səhvləri, vahidlər və qruplaşma `src/data/curation.ts`-də yükləmə zamanı düzəldilir.
