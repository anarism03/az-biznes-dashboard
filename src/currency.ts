import { getLang, locale, t } from "./i18n";
// AMB also publishes SDR, an international reserve asset without a national flag.
const units: Record<string, [string, string, string]> = {
  AZN: ["Azərbaycan", "manat", "₼"],
  USD: ["ABŞ", "dollar", "$"],
  EUR: ["Avrozona", "avro", "€"],
  AUD: ["Avstraliya", "dollar", "A$"],
  BYN: ["Belarus", "rubl", "Br"],
  AED: ["Birləşmiş Ərəb Əmirlikləri", "dirhəm", "د.إ"],
  KRW: ["Cənubi Koreya", "von", "₩"],
  CZK: ["Çexiya", "kron", "Kč"],
  CNY: ["Çin", "yuan", "¥"],
  DKK: ["Danimarka", "kron", "kr"],
  GEL: ["Gürcüstan", "lari", "₾"],
  HKD: ["Honq Konq", "dollar", "HK$"],
  INR: ["Hindistan", "rupi", "₹"],
  GBP: ["Birləşmiş Krallıq", "funt sterlinq", "£"],
  SEK: ["İsveç", "kron", "kr"],
  CHF: ["İsveçrə və Lixtenşteyn", "frank", "Fr."],
  ILS: ["İsrail", "yeni şekel", "₪"],
  CAD: ["Kanada", "dollar", "C$"],
  KWD: ["Küveyt", "dinar", "د.ك"],
  KZT: ["Qazaxıstan", "tenge", "₸"],
  QAR: ["Qətər", "rial", "ر.ق"],
  KGS: ["Qırğızıstan", "som", "сом"],
  HUF: ["Macarıstan", "forint", "Ft"],
  MDL: ["Moldova", "ley", "L"],
  NOK: ["Norveç", "kron", "kr"],
  UZS: ["Özbəkistan", "som", "soʻm"],
  PKR: ["Pakistan", "rupi", "₨"],
  PLN: ["Polşa", "zlotı", "zł"],
  RON: ["Rumıniya", "ley", "lei"],
  RUB: ["Rusiya", "rubl", "₽"],
  RSD: ["Serbiya", "dinar", "дин."],
  SGD: ["Sinqapur", "dollar", "S$"],
  SAR: ["Səudiyyə Ərəbistanı", "rial", "ر.س"],
  SDR: ["Beynəlxalq Valyuta Fondu", "xüsusi borcalma hüquqları", "SDR"],
  TRY: ["Türkiyə", "lirə", "₺"],
  TMT: ["Türkmənistan", "manat", "m"],
  UAH: ["Ukrayna", "qrivna", "₴"],
  JPY: ["Yaponiya", "yen", "¥"],
  NZD: ["Yeni Zelandiya", "dollar", "NZ$"],
  BGN: ["Bolqarıstan", "lev", "лв."],
  EEK: ["Estoniya", "kron", "kr"],
  LVL: ["Latviya", "lat", "Ls"],
  LTL: ["Litva", "lit", "Lt"],
  BYR: ["Belarus", "rubl", "Br"],
};
const az = getLang() === "az";
const regions = new Intl.DisplayNames([locale()], { type: "region", fallback: "none" });
const names = new Intl.DisplayNames([locale()], { type: "currency", fallback: "none" });
/** Other languages take country and currency names from the browser (Intl), with the table as fallback. */
function localized(code: string, iso: string): [string, string] | undefined {
  if (az) return undefined;
  if (code === "SDR") return [t("Beynəlxalq Valyuta Fondu"), t("xüsusi borcalma hüquqları")];
  const country = iso === "EU" ? t("Avrozona") : regions.of(iso);
  const name = names.of(code);
  return country && name ? [country, name] : undefined;
}
export function currency(code: string, official?: string) {
  const iso = code.slice(0, 2);
  const known = units[code];
  const [country, name, symbol] = known ?? [
    regions.of(iso) || t("Beynəlxalq"),
    official || code,
    code,
  ];
  const [shownCountry, shownName] = localized(code, iso) ?? [country, name];
  const flag =
    code === "SDR"
      ? "🌐"
      : String.fromCodePoint(
          ...[...iso].map((ch) => ch.charCodeAt(0) + 127397),
        );
  return {
    country: shownCountry,
    name: shownName,
    symbol,
    flag,
    label:
      flag +
      " " +
      code +
      " · " +
      shownCountry +
      " · " +
      shownName +
      (symbol === code ? "" : " (" + symbol + ")"),
  };
}
