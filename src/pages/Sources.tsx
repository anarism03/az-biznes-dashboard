import plants from "../data/power.json";
import { t } from "../i18n";
import { annualOfficialMacro } from "../data/local";
import { periodLabel } from "../shared/time";

const link = (href: string, text: string) => (
  <a target="_blank" rel="noopener noreferrer" href={href}>
    {text} ↗
  </a>
);

/** About the project and every data source with its method notes. */
export function Sources() {
  const annual = annualOfficialMacro.filter((r) => /^Yanvar-dekabr/.test(r.period));
  const partial = annualOfficialMacro[annualOfficialMacro.length - 1];
  return (
    <section className="panel sources">
      <h2>{t("AzərDash haqqında")}</h2>
      <p>
        {t("Data analitikası üzrə magistr dissertasiyası üçün hazırlanmış müstəqil layihədir. Heç bir dövlət qurumunu təmsil etmir.")}
      </p>
      {link("https://data.worldbank.org/country/azerbaijan", t("Dünya Bankı · WDI"))}
      <p>
        {t("2000-ci ildən illik məlumatlar. İşsizlik göstəriciləri Beynəlxalq Əmək Təşkilatının model qiymətləndirmələridir. Dollar məbləğləri cari qiymətlərlədir. Bölmə açılanda və hər 6 saatdan bir API yoxlanılır. Bağlantı olmayanda yerli nüsxə göstərilir. Qrafikdəki tarix mənbə bazasının yenilənmə tarixidir.")}
      </p>
      {link("https://www.stat.gov.az/", t("Dövlət Statistika Komitəsi"))}
      <p>
        {t("Əhali, səhiyyə, əmək, sənaye, investisiya, enerji, ekologiya və nəqliyyat üzrə XLS cədvəlləri serverdə yoxlanılır. Son açıqlamalar saatda bir dəfə sorğulanır. {from}–{to} illərinin milli hesabları və {partial} icmalı ayrıca arxivdə saxlanılır. Mənbələr arasında metodologiya və reviziya fərqləri ola bilər.", {
          from: annual[0]?.period.slice(-4) ?? "",
          to: annual.at(-1)?.period.slice(-4) ?? "",
          partial: periodLabel(partial.period),
        })}
      </p>
      {link("https://www.stat.gov.az/source/transport/", t("DSK · Azərbaycanda nəqliyyat"))}
      <p>
        {t("Avtomobil parkı, ilkin qeydiyyat və daşımalar 7, 24–28, 30.0 və 30.3 saylı cədvəllərdən götürülür. DSK-nın XLS cədvəlləri layihənin serverində oxunur və cavablar 6 saatadək keşdə saxlanılır. Cədvəlin strukturu dəyişəndə və ya sorğu alınmayanda saxlanmış nüsxə istifadə olunur. İqtisadi rayonlar üzrə bölgü 2014-cü ildən ölkə cəmi ilə tutuşdurulur.")}
      </p>
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/labour/">{t("Əmək bazarı")}</a> ·{" "}
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/industry/">{t("Sənaye")}</a> ·{" "}
      <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/construction/">{t("İnvestisiyalar")}</a>{" "}
      · <a target="_blank" rel="noopener noreferrer" href="https://www.stat.gov.az/source/demoqraphy/">{t("Əhali")}</a>
      <p>
        {t("DSK əhali sayını ilin əvvəlinə, siyahıyaalma illərində isə siyahıyaalma tarixinə verir. Dünya Bankı ilin ortasına olan qiymətləndirməni verir. Əməkhaqqı fəaliyyət sahələri üzrə orta nominal göstəricidir. Cədvəllərə aid qeydlər üçün mənbə keçidinə baxın.")}
      </p>
      {link("https://www.stat.gov.az/source/demoqraphy/az/001_23.xls", t("Rayonlar üzrə əhali · DSK 1.23"))}
      <p>
        {t("Əhali xəritəsində 1 yanvar vəziyyətinə dəqiq say, ölkə icmalında isə DSK-nın 1.4–1.6 cədvəllərindən min nəfərlə göstərici verilir. Ərazilərin sahəsi DSK-nın 1.15 cədvəlindəndir. Təbii sərvətlər kataloqu hər qeyd üçün istinad verir, lakin dövlət balansının tam siyahısı deyil.")}
      </p>
      <h2>{t("Şarj məntəqələri")}</h2>
      {link("https://github.com/openchargemap/ocm-export/tree/main/data/AZ", "© Open Charge Map Contributors · CC BY 4.0")}
      <p>{t("Şarj məntəqələrinin koordinatları, konnektorları və gücü Open Charge Map məlumatlarından götürülüb. Rayonlar xəritə üzrə təxmini hesablanıb. Xankəndidəki Şah Əsəri Hotel üçün operatorun koordinatı və gücü əsas götürülüb.")} <a href="https://charge.az/stations/xankendi">Charge.az ↗</a></p>
      <h2>{t("Elektrik stansiyaları")}</h2>
      {link(plants[0].source, t("Energetika Nazirliyi"))} ·{" "}
      {link("https://www.azerenerji.gov.az/enerji-istehsali", "AzərEnerji")} ·{" "}
      {link("https://area.gov.az/az/page/layiheler/cari-layiheler/230-mvt-gunes-elektrik-stansiyasi", "AREA")} ·{" "}
      {link("https://acwapower.com/en/what-we-do/projects/azerbaijan-wind-ipp/", "ACWA Power")} ·{" "}
      {link("https://datasets.wri.org/dataset/globalpowerplantdatabase", "WRI Global Power Plant Database v1.3.0 · CC BY 4.0")}
      <p>{t("WRI siyahısı rəsmi mənbələrlə yenilənib. Güc Nazirliyin {date} tarixli siyahısından, mövqelər OpenStreetMap və ACWA Power layihə sənədlərindən götürülüb. Hər stansiyanın kartında il və koordinatlar üçün istinadlar var.", { date: plants[0].sourceDate })}{" "}
      {t("Yalnız xəritədəki stansiyalar hesablanır. Anlıq istehsal məlumatı yoxdur.")}</p>
      {link("https://www.openstreetmap.org/copyright", t("© OpenStreetMap iştirakçıları · ODbL"))}
      <p>
        {t("Geofabrik-in Azərbaycan çıxarışı. Sahil xətti Natural Earth məlumatı ilə dəqiqləşdirilib, Bakının konturu ətraf rayonlarla tamamlanıb. Sadələşdirilmiş sərhədlər bütün illər üçün eyni saxlanılır. Obyektlərin rayonlara bölgüsü ilk koordinata görə aparılır və təxminidir.")}{" "}
        <a href="/map.json">{t("Törəmə baza (ODbL)")}</a>
      </p>
      {link("https://www.cbar.az/", t("Mərkəzi Bank"))}
      <p>
        {t("Valyuta məzənnələri seçilən tarix üzrə sorğulanır. Qeyri-iş günlərində son qüvvədə olan bülleten göstərilə bilər. Nominalı 100 olan valyutalar bir vahidə çevrilir. Müqayisə bülletenlərdəki faktiki tarixlərə əsaslanır.")}
      </p>
      {link("https://open-meteo.com/", "Open-Meteo")}
      <p>
        {t("Hava proqnozu 15, dalğa proqnozu 30, hava keyfiyyəti (CAMS) 60 dəqiqədən bir yenilənir. USGS-in son həftəlik zəlzələ siyahısı 15 dəqiqədən bir yoxlanılır. Məkan icazəsi yalnız “Yaxınımda” seçimi üçün istifadə olunur.")}
      </p>
      <h2>{t("Dillər")}</h2>
      <p>
        {t("İnterfeys və göstərici adları Azərbaycan, ingilis və rus dillərindədir. Yer adları, mənbə qeydləri və təbii sərvət təsvirləri mənbədə olduğu kimi Azərbaycan dilində saxlanılır.")}
      </p>
    </section>
  );
}
