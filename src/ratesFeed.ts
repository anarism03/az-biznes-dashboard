import { useState, useEffect } from "react";
import { useFeed } from "./feeds";

/** AMB (cbar.az) daily bulletin, used by the header widget and the rates page. */
export function parse(text: string) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const date = doc.documentElement.getAttribute("Date");
  const names: Record<string, string> = {};
  const rates: Record<string, number> = { AZN: 1 };
  for (const node of doc.querySelectorAll("Valute")) {
    const code = node.getAttribute("Code");
    const price =
      Number(node.querySelector("Value")?.textContent) /
      Number(node.querySelector("Nominal")?.textContent);
    if (
      code &&
      /^[A-Z]{3}$/.test(code) &&
      Number.isFinite(price) &&
      price > 0
    ) {
      rates[code] = price;
      names[code] =
        node.querySelector("Name")?.textContent?.replace(/^[0-9 ]+/, "") ||
        code;
    }
  }
  if (!date || !rates.USD || !rates.EUR) throw Error();
  return { date, rates, names };
}
export function today() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Baku" })
    .format()
    .replaceAll("/", "-")
    .split("-")
    .reverse()
    .join("-");
}
export function useRates(selected = "", enabled = true) {
  const [current, tick] = useState(today);
  useEffect(() => {
    const t = setInterval(() => tick(today()), 60000);
    return () => clearInterval(t);
  }, []);
  const day = selected || current;
  const feed = useFeed(enabled ? day : "", 60, async (signal) => {
    const r = await fetch(
      "/rates/" + day.split("-").reverse().join(".") + ".xml",
      { signal, cache: "no-store" },
    );
    if (!r.ok) throw Error();
    const parsed = parse(await r.text());
    const actual = parsed.date.split(".").reverse().join("-");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(actual) ||
      actual > day ||
      Date.parse(day) - Date.parse(actual) > 14 * 86400000
    )
      throw Error();
    return parsed;
  });
  return { feed, day };
}
