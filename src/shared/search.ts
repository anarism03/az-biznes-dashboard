/** Accent-insensitive Azerbaijani search: "ehali" finds "Əhali". */
export function normalize(s: string) {
  return s
    .toLocaleLowerCase("az")
    .replaceAll("ə", "e")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
export function match(text: string, query: string) {
  const haystack = normalize(text);
  return normalize(query)
    .trim()
    .split(/\s+/)
    .every((w) => haystack.includes(w));
}
export function slugify(s: string) {
  return normalize(s)
    .replaceAll("ş", "s")
    .replaceAll("ç", "c")
    .replaceAll("ğ", "g")
    .replaceAll("ö", "o")
    .replaceAll("ü", "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
