# AzərDash

Azərbaycan haqqında müstəqil açıq statistika paneli. Dövlət qurumunu təmsil etmir. Əvvəlki UNEC magistr prototipinin müəllifi İsmayılzadə Anar Nizami oğludur.

## İşə salmaq

Node.js 24 və ya daha yeni versiyada `npm ci`, sonra `npm run dev` istifadə edin. `npm run build` TypeScript yoxlaması aparır və Vercel üçün dist qovluğunu hazırlayır. Məzənnələr üçün Vite dev server və Vercel eyni xarici XML ünvanına sorğu ötürür. Statik preview ehtiyat XML ilə işləyir.

Brauzer testi üçün dev server işləyərkən `npx playwright install chromium` və `node scripts/smoke.mjs` əmrlərini icra edin. Lokal Chromium yolu CHROME, test saytı URL dəyişəni ilə seçilir.

## Əhatə və yenilənmə

- [Dünya Bankı WDI](https://data.worldbank.org/country/azerbaijan) üzrə 101 sıra, 2000-ci ildən mövcud müşahidələr. Mövzu açıldıqda və altı saatdan bir həmin mövzunun sıraları yoxlanılır. Boş illər interpolasiya edilmir. Xətt müşahidələri ardıcıllıqla birləşdirir. Yerli nüsxəni yeniləmək üçün layihənin kökündə `python scripts/update.py` işlədin. Kod, ad və vahid siyahısı scripts/series.txt faylındadır.
- [DSK](https://www.stat.gov.az/) üzrə əvvəlki paneldən 10 tam illik sıra, sahə payları və ayrıca yanvar–aprel 2026 xülasəsi src/data/local.ts faylındadır. Dəyərlər əl ilə yenilənir.
- [AMB](https://www.cbar.az/) üzrə tarix seçimi və saatlıq sorğu. src/data/rates.xml ehtiyat bülletenidir. [Open-Meteo](https://open-meteo.com/) hava modeli 15 dəqiqəlik sorğu ilə göstərilir.
- [© OpenStreetMap iştirakçıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Geofabrik](https://download.geofabrik.de/asia/azerbaijan.html) çıxarışından törəmə baza src/data/map.json və saytda /map.json ünvanında eyni lisenziya ilə verilir. Python mühitində osmium və shapely qurub `python scripts/map.py azerbaijan-latest.osm.pbf countries.geojson` işlədin. Sərhədlər sadələşdirilir. Yeniləmə zamanı rayon siyahısını yoxlayın. Obyektlər node və qapalı way üzrə sayılır, ilk koordinatla rayona aid edilir. Təkrarlar və əskiklər mümkündür. Canlı mövcudluq məlumatı yoxdur.

Mövcud son il sıra üzrə dəyişir. Konkret il seçiləndə olmayan rəqəm tire ilə göstərilir. Müqayisələr faiz göstəricilərində bəndlə, qalanlarında müsbət baza olduqda nisbi faizlə hesablanır. Seçilmişlər və tema brauzerdə saxlanılır. Məkan yalnız məsafənin lokal hesablanması üçün istifadə olunur.

## Nəqliyyat və dissertasiya təhlili

[DSK nəqliyyat statistikası](https://www.stat.gov.az/source/transport/) üzrə 34 sıra, 14 iqtisadi rayon və 2018–2025 üzrə marka/model qrupları əlavə edilib. Qeydiyyat axını və sərnişin daşınması parkın ilin sonuna sayından fərqli ölçülərdir. Hibrid cəminə plaq-in modellər daxildir. Regional göstəricilər cari sadələşdirilmiş həndəsəyə uyğun göstərilir. 2014–2025 dövründə iki göstəricinin rayon cəmləri illik ölkə cəminə bərabərdir.

- `python -m pip install xlrd` ilə oxuyucunu qurun. Mənbədən 007_1, 024_1, 025_1, 026_1, 027_1, 028_1, 030_0 və 030_3 XLS fayllarını götürüb `python scripts/transport.py <qovluq>` işlədin. Skript 2025 buraxılışının sətir və vərəq ardıcıllığına əsaslanır. Yeni buraxılışda həmin uyğunluğu yenidən yoxlayın.
- Xəritə üçün [Natural Earth ölkə konturları](https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson) faylını countries.geojson kimi verin. Bakı üzrə şəhər və ətraf rayon konturları birləşdirilir, sahil boyu quru sərhədi təxmini götürülür. Xəritə hüquqi sərhəd mənbəyi deyil.
- `node scripts/verify.mjs` ilə iqtisadi rayonların əhatəsini, avtomobil parkının cəmlərini, korrelyasiya, dövr üzrə artım və boş illərin emalını yoxlayın.
- Təhlil bölməsi indeksləri ilk ortaq ili 100 qəbul edərək hesablayır. Pirson əmsalı yalnız ortaq müşahidələrə əsaslanır. İllik fərqlər üçün ardıcıl cütlər götürülür. SVG ixracında mənbəyə keçid və dövr, CSV ixracında orijinal dəqiqlik saxlanılır.
