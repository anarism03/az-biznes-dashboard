# Elektrik stansiyaları

`/xerite?l=power` ünvanında [Energetika Nazirliyinin 2 aprel 2026 tarixli siyahısı](https://minenergy.gov.az/az/elektroenergetika/azerbaycan-energetika-sisteminde-ve-musteqil-fealiyyet-gosteren-elektrik-stansiyalarinin-siyahisi) əsasında 33 stansiya göstərilir. [Güc cədvəlində](https://minenergy.gov.az/uploads/energetika/elektroenergetika/stansiya%20qoyulush%20gucu.jpg) ölkə üzrə 9 973,1 MW, xəritədə 8 567,559 MW (85,9%) var. Göstərici quraşdırılmış gücdür. Bu məlumatla cari istehsalı, iş rejimini və illik hasilatı müəyyən etmək olmur.

Güc paylarının məxrəci xəritədəki bütün stansiyaların cəmidir. Növ filtri seçilmiş cəmi və sıralamanı dəyişir. Ölkə üzrə faiz ayrıca göstərilir. Bir neçə yanacaqla işləyən stansiyalarda əsas yanacaq götürülür. Hər qeydin `sourceType` sahəsi gücün mənbəyinə aiddir. İlin və yerin ayrıca keçidləri var.

## Mənbələr və tarixlər

- [WRI Global Power Plant Database v1.3.0](https://datasets.wri.org/dataset/globalpowerplantdatabase), World Resources Institute, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [İlkin CSV](https://raw.githubusercontent.com/wri/global-power-plant-database/master/output_database/global_power_plant_database.csv) faylından Azərbaycanın 14 sətri və istifadə olunan sütunlar saxlanılıb. 13 qeyd uyğunlaşdırılıb, 20 stansiya əlavə olunub. Adlar Azərbaycan dilində verilib, bütün güclər eyni tarixli cədvəldən götürülüb.
- Açılış ili üçün AzərEnerji, Energetika Nazirliyi, AREA və Prezidentin rəsmi saytındakı çıxışlar əsas götürülüb. Bakı İEM-in ili WRI-dəndir. Bərpa, ilk blok və tikintinin başa çatdığı illər ayrıca işarələnib. Güc açılış tarixindəki göstəricidən fərqlənə bilər.
- [© OpenStreetMap iştirakçıları](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Geofabrik](https://download.geofabrik.de/asia/azerbaijan.html) çıxarışından stansiya obyektlərinin nöqtələri və poliqonları üçün `scripts/poi.py` faylındakı `location` funksiyası istifadə edilib. [Koordinatların daxil olduğu cədvəl](../scripts/power-reviewed.csv) və [törəmə baza](../src/data/power.json) açıqdır. Mövqe stansiya ərazisini göstərir. Yaxın nöqtələr ekranda ayrılır. Xətt nöqtəni xəritədəki yerinə bağlayır. OSM obyektlərinin ayrıca siyahısı `/xerite?l=power_osm` ünvanında saxlanılır.
- [Xızı-Abşeron KES](https://acwapower.com/en/what-we-do/projects/azerbaijan-wind-ipp/) üçün iki halqa bir stansiyanı göstərir. ACWA Power-ın hər iki ərazi üzrə ƏMTQ hesabatının 2-2 cədvəlindən K16 (361614, 4506323) və G6 (373295, 4489022) götürülüb. WGS84 / UTM 39N (EPSG 32639) koordinatları enlik və uzunluğa çevrilib. Bunlar layihə nöqtələridir. Turbinlərin son quraşdırılma mövqeləri ayrıca təsdiqlənməyib. [2025-ci ilin hesabatı](https://minenergy.gov.az/uploads/Hesabatlar/SON-yeni-Energetika%20Nazirliyi%20hesabat%202025%20Z.%C6%8F..pdf) hər iki sahəni təsdiqləyir. İstismara verilmə ili rəsmi açılışa əsaslanır. 240 MW bir dəfə hesablanır.
- Mingəçevirdə Azərbaycan İES və 8 Noyabr İES üçün ortaq ərazi göstərilir. [AzərEnerji](https://www.azerenerji.gov.az/stansiyalar/13) 7-ci və 8-ci blokların 600 MW gücünün yeni 1 880 MW-a daxil olduğunu bildirir. Azərbaycan İES üçün WRI-dəki 2 400 MW əvəzinə cari 1 800 MW götürülüb.
- Yuxarı Vəng üçün Nazirliyin 2024-cü il hesabatında göstərilən Kəlbəcər rayonu saxlanılıb. Xəritənin sadələşdirilmiş rayon poliqonu bu nöqtəni Ağdərəyə aid edir. OSM obyekti adı, operatoru və gücünə görə uyğun gəlir.

## Daxil edilməyən qeydlər

- Qusar-1 KSES üçün WRI1002186 və [OSM](https://www.openstreetmap.org/way/824959739) nöqtələri fərqlənir. Eyni qurğunu göstərdikləri təsdiqlənməyib.
- Araz SES-in tarixi ilə bağlı 1970 və 1971 illəri arasındakı fərq dəqiqləşdirilməyib.
- Taxtakörpü SES üzrə stansiyanın dəqiq mövqeyi və rayon uyğunluğu təsdiqlənməyib.

## Təkrar yaratmaq

`python scripts/power.py` yerli WRI çıxarışını [yoxlanmış əlavələrlə](../scripts/power-reviewed.csv) birləşdirir. `python scripts/power.py /path/to/global_power_plant_database.csv` eyni əməliyyatı tam faylla aparır. Yeni WRI qeydi çıxsa, əvvəlcə onun uyğunluğu yoxlanmalıdır. Müvafiq yoxlama `npm run check` əmri ilə işə düşür.

## Stansiyalar üzrə istinadlar

| Stansiya | Rayon və ya şəhər | MW | İl və istinad | Mövqe | WRI |
|---|---|---:|---|---|---|
| 8 Noyabr İES | Mingəçevir | 1880 | [2025 · istismar](https://www.azerenerji.gov.az/stansiyalar/13) | [OSM](https://www.openstreetmap.org/way/180801029) | Əlavə |
| Azərbaycan İES | Mingəçevir | 1800 | [1981 · ilk blok](https://www.azerenerji.gov.az/stansiyalar/14) | [OSM](https://www.openstreetmap.org/way/180801029) | WRI1002179 |
| Cənub ES | Şirvan | 780 | [2013 · istismar](https://minenergy.gov.az/az/elektroenergetika/musteqillik-elde-edildikden-sonra-elektroenergetikanin-inkisafi1991-ciilden-sonraki-ucuncu-dovr) | [OSM](https://www.openstreetmap.org/way/350637198) | WRI1002188 |
| Sumqayıt ES | Sumqayıt | 525,3 | [2009 · istismar](https://minenergy.gov.az/az/elektroenergetika/musteqillik-elde-edildikden-sonra-elektroenergetikanin-inkisafi1991-ciilden-sonraki-ucuncu-dovr) | [OSM](https://www.openstreetmap.org/way/354286570) | WRI1002199 |
| Mingəçevir SES | Mingəçevir | 424,6 | [1954 · istismar](https://minenergy.gov.az/az/elektroenergetika/elektroenergetikanin-inkisafinin-birinci-merhelesi) | [OSM](https://www.openstreetmap.org/way/277638763) | WRI1002190 |
| Şimal-1 ES | Bakı | 400 | [2002 · istismar](https://www.azerenerji.gov.az/stansiyalar/11) | [OSM](https://www.openstreetmap.org/node/9939576866) | WRI1002198 |
| Şimal-2 ES | Bakı | 400 | [2019 · istismar](https://www.azerenerji.gov.az/stansiyalar/11) | [OSM](https://www.openstreetmap.org/node/9939576865) | Əlavə |
| Qobu ES | Abşeron rayonu | 385 | [2022 · istismar](https://www.azerenerji.gov.az/stansiyalar/5) | [OSM](https://www.openstreetmap.org/way/929865258) | Əlavə |
| Şəmkir SES | Şəmkir rayonu | 380 | [1982 · tikintinin sonu](https://minenergy.gov.az/az/elektroenergetika/elektroenergetikanin-inkisafinin-ikinci-merhelesi) | [OSM](https://www.openstreetmap.org/way/763228284) | WRI1002197 |
| Səngəçal ES | Bakı | 299,3 | [2008 · istismar](https://www.azerenerji.gov.az/stansiyalar/6) | [OSM](https://www.openstreetmap.org/way/289841003) | WRI1002192 |
| Xızı-Abşeron KES | Xızı / Abşeron | 240 | [2026 · istismar](https://president.az/az/articles/view/71234) | [K16](https://acwapower.com/media/o0yjzjqk/azerbaijan-wind-ipp-khizi-3-esia-volume-2-main-report.pdf) · [G6](https://acwapower.com/media/r2afi4dm/azerbaijan-wind-ipp-area-1-esia-volume-2-main-report.pdf) | Əlavə |
| Qaradağ GES | Bakı | 230 | [2023 · istismar](https://area.gov.az/az/page/layiheler/cari-layiheler/230-mvt-gunes-elektrik-stansiyasi) | [OSM](https://www.openstreetmap.org/way/1218751586) | Əlavə |
| Yenikənd SES | Şəmkir rayonu | 150 | [2000 · istismar](https://minenergy.gov.az/az/elektroenergetika/musteqillik-elde-edildikden-sonra-elektroenergetikanin-inkisafi1991-ciilden-sonraki-ucuncu-dovr) | [OSM](https://www.openstreetmap.org/way/763229049) | WRI1002203 |
| Bakı İEM | Bakı | 107 | [2000 · istismar](https://datasets.wri.org/dataset/globalpowerplantdatabase) | [OSM](https://www.openstreetmap.org/way/946963186) | WRI1002182 |
| Bakı ES | Bakı | 104,4 | [2007 · istismar](https://www.azerenerji.gov.az/stansiyalar/12) | [OSM](https://www.openstreetmap.org/way/630434642) | WRI1002181 |
| Şahdağ ES | Quba rayonu | 104,4 | [2009 · istismar](https://www.azerenerji.gov.az/stansiyalar/8) | [OSM](https://www.openstreetmap.org/way/274953923) | Əlavə |
| Astara ES | Astara rayonu | 87 | [2006 · istismar](https://www.azerenerji.gov.az/stansiyalar/10) | [OSM](https://www.openstreetmap.org/way/894071639) | WRI1002178 |
| Xaçmaz ES | Xaçmaz rayonu | 87 | [2006 · istismar](https://www.azerenerji.gov.az/stansiyalar/4) | [OSM](https://www.openstreetmap.org/way/286060728) | WRI1002189 |
| Yeni Yaşma KES | Xızı rayonu | 50 | [2018 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/illik/3.pdf) | [OSM](https://www.openstreetmap.org/way/769633992) | Əlavə |
| Füzuli SES | Füzuli rayonu | 25 | [2012 · istismar](https://www.azerenerji.gov.az/stansiyalar/2) | [OSM](https://www.openstreetmap.org/way/528672169) | Əlavə |
| Yuxarı Vəng SES | Kəlbəcər rayonu | 22,5 | [2024 · istismar](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202024_v4.pdf) | [OSM](https://www.openstreetmap.org/way/1316853373) | Əlavə |
| Naxçıvan GES | Babək rayonu | 22 | [2015 · istismar](https://minenergy.gov.az/uploads/Hesabatlar/illik/8.pdf) | [OSM](https://www.openstreetmap.org/relation/11063667) | Əlavə |
| Varvara SES | Yevlax rayonu | 17 | [1957 · istismar](https://minenergy.gov.az/az/elektroenergetika/elektroenergetikanin-inkisafinin-birinci-merhelesi) | [OSM](https://www.openstreetmap.org/way/267365214) | WRI1002201 |
| Çıraq-1 KSES | Kəlbəcər rayonu | 8,3 | [2023 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf) | [OSM](https://www.openstreetmap.org/way/1123453469) | Əlavə |
| Güləbird KSES | Laçın rayonu | 8 | [2021 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/illik/Hesabat_2021.pdf) | [OSM](https://www.openstreetmap.org/way/1084683388) | Əlavə |
| Qamışlı KSES | Kəlbəcər rayonu | 6,3 | [2023 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf) | [OSM](https://www.openstreetmap.org/way/1176844644) | Əlavə |
| Soyuqbulaq KSES | Kəlbəcər rayonu | 5,3 | [2023 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf) | [OSM](https://www.openstreetmap.org/way/1176845947) | Əlavə |
| Suqovuşan-1 KSES | Ağdərə rayonu | 4,8 | [2021 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/illik/Hesabat_2021.pdf) | [OSM](https://www.openstreetmap.org/way/1084683394) | Əlavə |
| Çıraq-2 KSES | Kəlbəcər rayonu | 3,6 | [2023 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf) | [OSM](https://www.openstreetmap.org/way/1123453468) | Əlavə |
| Meydan KSES | Kəlbəcər rayonu | 3,4 | [2023 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202023_son-20.02.2024.pdf) | [OSM](https://www.openstreetmap.org/way/1176844660) | Əlavə |
| Suqovuşan-2 KSES | Ağdərə rayonu | 3 | [2021 · bərpa](https://minenergy.gov.az/uploads/Hesabatlar/illik/Hesabat_2021.pdf) | [OSM](https://www.openstreetmap.org/way/1084683393) | Əlavə |
| Zabux KSES | Laçın rayonu | 2,8 | [2024 · istismar](https://minenergy.gov.az/uploads/Hesabatlar/Hesabat%20NK%202024_v4.pdf) | [OSM](https://www.openstreetmap.org/way/724958811) | Əlavə |
| Suraxanı GES | Bakı | 1,559 | [2014 · istismar](https://president.az/az/articles/view/12402) | [OSM](https://www.openstreetmap.org/way/587407141) | Əlavə |

## Ekran görüntüləri

| Görünüş | İşıqlı | Tünd | Şimal-2 və küçələr |
|---|---|---|---|
| Masaüstü · 1440 px | [Xəritə](power/power-1440-light.png) | [Xəritə](power/power-1440-dark.png) | [9×](power/power-1440-zoom.png) |
| Telefon · 390 px | [Xəritə](power/power-390-light.png) | [Xəritə](power/power-390-dark.png) | [9×](power/power-390-zoom.png) |
