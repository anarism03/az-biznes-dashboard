/** About the project and every data source with its method notes. */
export function Sources() {
  return (
    <section className="panel sources">
      <h2>AzərDash haqqında</h2>
      <p>
        Data analitikası üzrə magistr dissertasiyası üçün hazırlanmış müstəqil
        layihədir. Dövlət qurumunu təmsil etmir.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://data.worldbank.org/country/azerbaijan">
        Dünya Bankı · WDI ↗
      </a>
      <p>
        2000-ci ildən illik məlumatlar. İşsizlik göstəriciləri BƏT-in model
        qiymətləndirmələridir. Dollar məbləğləri cari qiymətlərlədir. Mövzu
        açıldıqda və hər 6 saatdan bir API yoxlanılır. Əlaqə olmadıqda yerli
        nüsxə qalır. Qrafikdəki tarix bazanın yenilənmə tarixidir.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/">Dövlət Statistika Komitəsi ↗</a>
      <p>
        Əhali, səhiyyə, əmək, sənaye, investisiya, enerji, ekologiya və
        nəqliyyat üzrə 32 XLS cədvəli serverdə yoxlanılır. Son açıqlamalar
        saatda bir sorğulanır. 2021–2025 milli hesablar və 2026-cı ilin
        yanvar–aprel icmalı ayrıca arxivdir. Mənbələr arasında metodologiya və
        reviziya fərqləri mümkündür.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/transport/">
        DSK · Azərbaycanda nəqliyyat ↗
      </a>
      <p>
        Avtomobil parkı, ilkin qeydiyyat və daşınmalar 7, 24–28, 30.0 və 30.3
        saylı cədvəllərdən götürülüb. DSK-nın XLS cədvəlləri layihənin
        serverində oxunur. Cavablar 6 saatadək keşdə saxlanır. Struktur
        dəyişəndə və ya sorğu alınmadıqda saxlanmış nüsxə istifadə edilir.
        İqtisadi rayonların bölgüsü 2014-cü ildən ölkə cəmi ilə tutuşdurulub.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/labour/">Əmək bazarı</a> ·{" "}
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/industry/">Sənaye</a> ·{" "}
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/construction/">İnvestisiyalar</a>{" "}
      · <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/demoqraphy/">Əhali</a>
      <p>
        DSK əhali sayını əsasən ilin əvvəlinə, siyahıyaalma illərində isə
        müvafiq siyahıyaalma tarixinə göstərir. Dünya Bankı ilin ortasına olan
        qiymətləndirmə verir. Maaşlar fəaliyyət sahəsi üzrə nominal orta
        göstəricilərdir. Cədvəllərin qeydləri üçün mənbə keçidinə baxın.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/demoqraphy/az/001_23.xls">
        Rayonlar üzrə əhali · DSK 1.23 ↗
      </a>
      <p>
        Əhali xəritəsində 1 yanvar üzrə dəqiq say, ölkə icmalında DSK 1.4–6
        cədvəlindən min nəfər dəqiqliyində göstərici verilir. 2026-cı ilin
        sahələri DSK 1.15 cədvəlindəndir. Təbii sərvətlər kataloqu hər qeyd üçün
        istinad verir və dövlət balansının tam siyahısı deyil.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/copyright">
        © OpenStreetMap iştirakçıları · ODbL ↗
      </a>
      <p>
        Geofabrik Azərbaycan çıxarışı. Sahil xətti Natural Earth məlumatı ilə
        dəqiqləşdirilib. Bakı konturu ətraf rayonlarla tamamlanıb.
        Sadələşdirilmiş sərhədlər illər üzrə sabit saxlanılır. Obyektin ilk
        koordinatı üzrə bölgü təxminidir.{" "}
        <a href="/map.json">Törəmə baza (ODbL)</a>
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.cbar.az/">Mərkəzi Bank ↗</a>
      <p>
        Valyuta məzənnələri seçilən tarix üzrə sorğulanır. Qeyri-iş günlərində
        son qüvvədə olan bülleten göstərilə bilər. Nominalı 100 olan valyutalar
        bir vahidə çevrilir. Müqayisə bülletenlərdəki faktiki tarixlərə
        əsaslanır.
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/">Open-Meteo ↗</a>
      <p>
        Hava modeli 15, dalğa modeli 30, hava keyfiyyəti (CAMS) 60 dəqiqədən bir
        sorğulanır. USGS-in son həftə üzrə zəlzələ bülleteni 15 dəqiqədən bir
        yoxlanılır. Məkan icazəsi yalnız “Yaxınımda” seçimi üçün istifadə
        edilir.
      </p>
    </section>
  );
}
