/**
 * Editorial layer over the generated statistics files (national.json, transport.json, world.json).
 *
 * The generators copy row labels from DSK workbooks. Many of those labels only make sense under
 * their parent row ("dövlət", "Gündüz", "azot"), differ only in spelling between tables, or carry
 * a stray Cyrillic letter. Fixing them here keeps the data files regenerable while every screen,
 * the search and the exports show one consistent, self-explanatory name.
 */

/** Unit spellings found in the workbooks → one notation. */
export const UNIT_FIX: Record<string, string> = {
  "mln.": "mln",
  "mln. ədəd": "mln ədəd",
  "milyon ədəd": "mln ədəd",
  "milyon kub metr": "mln m³",
  "mln. kub metr": "mln m³",
  "milyon kub m.": "mln m³",
  "kub metr": "m³",
  "min kub m.": "min m³",
  "min kub m": "min m³",
  "min kv.metr": "min m²",
  "min kv. metr": "min m²",
  "min kv.m.": "min m²",
  kiloqram: "kq",
  "milyon kVt-saat": "mln kVt·s",
  "min manat": "min ₼",
};

/** Renames by series code: labels that do not stand on their own. */
export const NAME_FIX: Record<string, string> = {
  plug: "Plaq-in hibrid minik avtomobilləri",
  density: "Hər km avtomobil yoluna düşən avtomobil",
  tonkm: "Avtomobil yük dövriyyəsi",
  passkm: "Avtomobil sərnişin dövriyyəsi",
  revenue: "Avtomobil daşımalarından gəlir",
  expenses: "Avtomobil daşımalarına xərc",
  first: "İlkin qeydiyyat · bütün nəqliyyat vasitələri",
  firstcar: "İlkin qeydiyyat · minik avtomobilləri",
  firsttruck: "İlkin qeydiyyat · yük avtomobilləri",
  firstbus: "İlkin qeydiyyat · avtobuslar",
  new: "Minik avtomobilləri · 5 yaşadək",
  recent: "Minik avtomobilləri · 5–10 yaş",
  old10: "Minik avtomobilləri · 10–20 yaş",
  old20: "Minik avtomobilləri · 20 yaşdan çox",
  plant7: "Xüsusi mülkiyyətdə olan müəssisələr",
  plant8: "Birgə (qarışıq) mülkiyyətdə olan müəssisələr",
  plant9: "Xarici mülkiyyətdə olan müəssisələr",
  cap3: "Dövlət vəsaitləri hesabına investisiya",
  cap4: "Qeyri-dövlət vəsaitləri hesabına investisiya",
  cap8: "Sənayeyə investisiya",
  cap152: "Rabitəyə investisiya",
  az016_1_6: "Dənizlə idxal yükləri",
  az016_1_7: "Dənizlə ixrac yükləri",
  az016_1_8: "Dənizlə tranzit yükləri",
  az016_1_10: "Kabotaj (ölkədaxili) dəniz daşımaları",
  az016_1_22: "Dəniz daşımalarından gəlir",
  az016_1_34: "Dəniz nəqliyyatına investisiya",
  az021_1_28: "Gündüz baş verən hadisələr",
  az021_1_29: "Toran vaxtı baş verən hadisələr",
  az021_1_30: "Gecə baş verən hadisələr",
  volume4: "Sənaye məhsulu, cəmi",
  volume5: "Dövlət müəssisələrinin məhsulu",
  volume6: "Qeyri-dövlət müəssisələrinin məhsulu",
  pay4: "Orta aylıq əməkhaqqı · bütün sənaye",
  staff4: "Orta işçi sayı · bütün sənaye",
  product29: "Meyvə-tərəvəz konservləri (şirələrsiz)",
  product33: "Duru bitki yağları",
  product34: "Hidrogenləşdirilmiş yağlar",
  product78: "Neft koksu, bitumu və digər qalıqlar",
  product80: "Neft bitumu",
  product81: "Neft koksu",
  product84: "Azot (qaz)",
  product88: "Polietilen",
  product92: "Etilen",
  product93: "Propilen",
  product95: "Metanol",
  product96: "Üzvi səthi-aktiv maddələr",
  product102: "Karbamid",
  product113: "Tikinti gipsi",
  product141: "Avtomobil istehsalı, cəmi",
  product143: "Minik avtomobilləri istehsalı",
  product144: "Yük avtomobilləri istehsalı",
  product145: "Avtobus və ictimai nəqliyyat vasitələri istehsalı",
  product155: "Su elektrik stansiyalarında istehsal",
  product156: "İstilik elektrik stansiyalarında istehsal",
  product157: "Külək stansiyalarında istehsal",
  product158: "Günəş stansiyalarında istehsal",
  product159: "Biokütlə və tullantı stansiyalarında istehsal",
  product160: "Buxar və isti su təchizatı",
  emission7: "Kükürd dioksidi (SO₂)",
  emission8: "Azot oksidləri (NOx)",
  emission9: "Karbon monoksidi (CO)",
  emission10: "Uçucu üzvi birləşmələr",
  emission11: "Ammonyak",
  emission12: "Karbohidrogenlər",
};

/** Renames by exact label, for rows whose codes differ between tables. */
export const LABEL_FIX: Record<string, string> = {
  "Mebeldən başqa ağaсın emalı və ağaсdan məmulatların istehsalı":
    "Ağac emalı və ağac məmulatları (mebeldən başqa)",
  "Rezin və plastik kütlə məmulatların istehsalı": "Rezin və plastik məmulatların istehsalı",
  "Rezin və plastik kütlə məmulatlarının istehsalı": "Rezin və plastik məmulatların istehsalı",
  "Dəri və dəri məmulatlarının, ayaqqabıların istehsalı": "Dəri, dəri məmulatları və ayaqqabı istehsalı",
  "Dəri və dəridən məmulatların, ayaqqabıların istehsalı": "Dəri, dəri məmulatları və ayaqqabı istehsalı",
  "Dövlət mülkiyyəti": "Dövlət mülkiyyətində olan müəssisələr",
  "Qeyri-dövlət mülkiyyəti": "Qeyri-dövlət mülkiyyətində olan müəssisələr",
  "Orta işçi sayı (2025 ilkin)": "Orta işçi sayı (2025, ilkin)",
  "Orta aylıq maaş (2025 ilkin)": "Orta aylıq əməkhaqqı (2025, ilkin)",
  "Adambaşına ümumi milli gəlir (Atlas)": "Adambaşına ümumi milli gəlir (Atlas metodu)",
  "Tullantılar · Yaranmış tullantıların miqdarı - cəmi": "Tullantılar · cəmi",
  "Tullantılar · Elektrik enerjisi, qaz və suyun istehsalı və bölüşdürülməsi":
    "Tullantılar · enerji, qaz və su təchizatı",
  "Tullantılar · Kənd təsərrüfatı, meşə təsərrüfatı və balıqçılıq":
    "Tullantılar · kənd, meşə təsərrüfatı və balıqçılıq",
  "Tullantılar · Mədənçıxarma sənayesi": "Tullantılar · mədənçıxarma sənayesi",
  "Tullantılar · Emal sənayesi": "Tullantılar · emal sənayesi",
  "Tullantılar · Tikinti": "Tullantılar · tikinti",
  "Tullantılar · Ev təsərrüfatları": "Tullantılar · ev təsərrüfatları",
  "Həkimlər · ilin əvvəli": "Həkimlər · cəmi (ilin əvvəlinə)",
  "Həkimlər · dermato - veneroloq": "Həkimlər · dermatoveneroloq",
  "Həkimlər · idman - müalicə həkimi": "Həkimlər · idman həkimi",
  "Həkimlər · gigiyena - epidemioloq": "Həkimlər · gigiyenist-epidemioloq",
  "Həkimlər · stomatoloq və diş həkimi": "Həkimlər · stomatoloq",
  "Proqram təminatının işlənməsi, bu sahədə məsləhətlər və bununla əlaqədar fəaliyyət":
    "Proqram təminatı və İT məsləhət xidmətləri",
  "Aşılanmadan başqa digər emala məruz qalmayan dəri": "Xam dəri (yalnız aşılanmış)",
  "Gigiyena və xəstəxana məmulatı, geyim əşyaları və aksesuarları": "Kağızdan gigiyena və tibbi məmulatlar",
  "Neft koksu; neft bitumu və neft məhsullarının digər qalıqları": "Neft koksu, bitumu və digər qalıqlar",
  "Buxar və isti su; buxar və isti su ilə təchizat": "Buxar və isti su təchizatı",
  "Sementdən, betondan kərpiclər və oxşar məmulatlar": "Sement və beton kərpiclər",
  "Tikintidə istifadə etmək üçün gipsdən tavalar və bloklar": "Gips tavalar və bloklar",
  "Gips məmulatlar": "Gips məmulatları",
  "Emal edilməmiş qurğuşun, alüminium, sink, nikel və s.": "Xam əlvan metallar (qurğuşun, alüminium, sink, nikel)",
  "İzolyasiyası olmayan çoxnaqilli məftil, troslar və oxşar məmulatlar": "İzolyasiyasız məftil və troslar",
  "Ağac karkas əsaslı oturmaq üçün mebellər": "Taxta karkaslı oturacaq mebeli",
  "Yataq, yemək və qonaq otaqları üçün taxta mebellər": "Yataq, yemək və qonaq otağı üçün taxta mebel",
  "Şprislər, iynələr, kateterlər, kanyullar və s.": "Şprislər, iynələr və kateterlər",
  "Zərgərlik məmulatları və qiymətli metallardan onların hissələri": "Zərgərlik məmulatları",
  "Şüşədən mətbəx, laboratoriya və s. məmulatları": "Mətbəx və laboratoriya şüşə qabları",
  "Sərt plastmasdan borular, borucuqlar, qolçaqlar və şlanqlar": "Plastik borular və şlanqlar",
  "Çınqıl, qırmadaş, xırda çay daşı və çaxmaq daşı": "Çınqıl, qırmadaş və çay daşı",
  "Taxta altlıqlar və sair yükləmə lövhələri": "Taxta altlıqlar (paletlər)",
};

/**
 * Industrial products were split into three broad groups by row number; textiles and chemicals
 * ended up under "Xammal və enerji". Rows 52–71 and 72–102 get their own groups.
 */
function regroup(code: string, group: string) {
  const row = code.startsWith("product") ? +code.slice(7) : NaN;
  if (row >= 52 && row <= 71) return "Yüngül sənaye məhsulları";
  if (row >= 72 && row <= 102) return "Neft-kimya məhsulları";
  return group;
}

export const fixUnit = (unit: string) => UNIT_FIX[unit] ?? unit;

export function curate<T extends { code: string; name: string; group: string; unit: string }>(m: T): T {
  const name = NAME_FIX[m.code] ?? LABEL_FIX[m.name] ?? m.name;
  return {
    ...m,
    name: name.charAt(0).toLocaleUpperCase("az") + name.slice(1),
    group: regroup(m.code, m.group),
    unit: fixUnit(m.unit),
  };
}
