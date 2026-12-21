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
const regions = new Intl.DisplayNames(["az"], {
  type: "region",
  fallback: "none",
});
export function currency(code: string, official?: string) {
  const iso = code.slice(0, 2);
  const [country, name, symbol] = units[code] ?? [
    regions.of(iso) || "Beynəlxalq",
    official || code,
    code,
  ];
  const flag =
    code === "SDR"
      ? "🌐"
      : String.fromCodePoint(
          ...[...iso].map((ch) => ch.charCodeAt(0) + 127397),
        );
  return {
    country,
    name,
    symbol,
    flag,
    label:
      flag +
      " " +
      code +
      " · " +
      country +
      " · " +
      name +
      (symbol === code ? "" : " (" + symbol + ")"),
  };
}
