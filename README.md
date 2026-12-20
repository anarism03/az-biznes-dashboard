# AzərDash

Azərbaycan haqqında müstəqil açıq statistika paneli. Dövlət qurumunu təmsil etmir. Əvvəlki UNEC magistr prototipinin müəllifi İsmayılzadə Anar Nizami oğludur.

## İşə salmaq

Node.js 22 və ya daha yeni versiyada `npm ci`, sonra `npm run dev` istifadə edin. `npm run build` TypeScript yoxlaması aparır və Vercel üçün dist qovluğunu hazırlayır. Məzənnələr üçün Vite dev server və Vercel eyni xarici XML ünvanına sorğu ötürür. Statik preview ehtiyat XML ilə işləyir.

Brauzer testi üçün dev server işləyərkən `npx playwright install chromium` və `node scripts/smoke.mjs` əmrlərini icra edin. Lokal Chromium yolu CHROME, test saytı URL dəyişəni ilə seçilir.

## Əhatə və yenilənmə

- [Dünya Bankı WDI](https://data.worldbank.org/country/azerbaijan) üzrə 101 sıra, 2000-ci ildən mövcud müşahidələr. Mövzu açıldıqda və altı saatdan bir həmin mövzunun sıraları yoxlanılır. Boş illər interpolasiya edilmir. Xətt müşahidələri ardıcıllıqla birləşdirir. Yerli nüsxəni yeniləmək üçün layihənin kökündə `python scripts/update.py` işlədin. Kod, ad və vahid siyahısı scripts/series.txt faylındadır.
- [DSK](https://www.stat.gov.az/) üzrə əvvəlki paneldən 10 tam illik sıra, sahə payları və ayrıca yanvar–aprel 2026 xülasəsi src/data/local.ts faylındadır. Dəyərlər əl ilə yenilənir.
- [AMB](https://www.cbar.az/) üzrə tarix seçimi və saatlıq sorğu. src/data/rates.xml ehtiyat bülletenidir. [Open-Meteo](https://open-meteo.com/) hava modeli 15 dəqiqəlik sorğu ilə göstərilir.
- [© OpenStreetMap iştirakçıları](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Geofabrik](https://download.geofabrik.de/asia/azerbaijan.html) çıxarışından törəmə baza src/data/map.json və saytda /map.json ünvanında eyni lisenziya ilə verilir. Python mühitində osmium və shapely qurub `python scripts/map.py azerbaijan-latest.osm.pbf` işlədin. Sərhədlər sadələşdirilir. Yeniləmə zamanı rayon siyahısını yoxlayın. Obyektlər node və qapalı way üzrə sayılır, ilk koordinatla rayona aid edilir. Təkrarlar və əskiklər mümkündür. Canlı mövcudluq məlumatı yoxdur.

Mövcud son il sıra üzrə dəyişir. Konkret il seçiləndə olmayan rəqəm tire ilə göstərilir. Müqayisələr faiz göstəricilərində bəndlə, qalanlarında müsbət baza olduqda nisbi faizlə hesablanır. Seçilmişlər və tema brauzerdə saxlanılır. Məkan yalnız məsafənin lokal hesablanması üçün istifadə olunur.
