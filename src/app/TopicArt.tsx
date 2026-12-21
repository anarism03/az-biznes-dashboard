const topics: string[][] = [
  ["Enerji", "Xammal və enerji", "Boru kəmərləri"],
  ["Səhiyyə", "Ailə və sağlamlıq"],
  ["Təhsil", "Elm və innovasiya"],
  [
    "Nəqliyyat",
    "Avtomobillər",
    "Metro və dəmir yolu",
    "Aviasiya",
    "Yol təhlükəsizliyi",
  ],
  ["Kənd təsərrüfatı", "Qida və içki istehsalı"],
  [
    "Zavod və müəssisələr",
    "Sənaye və ticarət",
    "Sənayedə işçilər",
    "Neft-kimya məhsulları",
    "Sənayedə maaş",
    "Yüngül sənaye məhsulları",
    "Avadanlıq və məhsullar",
  ],
  ["Gəmiçilik"],
  ["Ekologiya"],
  [
    "İqtisadiyyat",
    "Milli hesablar",
    "Maliyyə",
    "İnvestisiyalar",
    "Məzənnələr",
    "Əməkhaqqı",
  ],
];

export const artIndex = (topic: string) =>
  topics.findIndex((names) => names.includes(topic));
export function TopicArt({ index }: { index: number }) {
  return (
    <span
      className="topicArt"
      aria-hidden
      style={{
        backgroundPosition:
          (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
      }}
    />
  );
}
