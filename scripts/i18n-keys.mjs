// Lists every interface string marked with t("…") or tk("…") in src/. Used by tests/i18n.test.ts
// and by translators: `node scripts/i18n-keys.mjs --missing en` prints keys without a translation.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../src/", import.meta.url).pathname;
function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "data" || name === "i18n" ? [] : files(path);
    return /\.(tsx?|mts)$/.test(name) ? [path] : [];
  });
}
export function keys() {
  const found = new Set();
  const pattern = /\bt[k]?\(\s*"((?:[^"\\]|\\.)*)"/g;
  for (const file of files(root))
    for (const [, key] of readFileSync(file, "utf8").matchAll(pattern))
      found.add(JSON.parse('"' + key + '"'));
  return [...found].sort();
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const lang = process.argv[process.argv.indexOf("--missing") + 1];
  const list = keys();
  if (process.argv.includes("--missing")) {
    const dict = JSON.parse(readFileSync(join(root, "i18n", "ui." + lang + ".json"), "utf8"));
    for (const k of list) if (!(k in dict)) console.log(k);
  } else for (const k of list) console.log(k);
}
