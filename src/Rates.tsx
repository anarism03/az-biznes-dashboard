import { useState, useEffect } from "react";
import { ArrowLeftRight } from "lucide-react";
import xml from "./data/rates.xml?raw";
import { download, fmt } from "./model";
function parse(text: string) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const date = doc.documentElement.getAttribute("Date");
  const rates: Record<string, number> = { AZN: 1 };
  for (const node of doc.querySelectorAll("Valute")) {
    const code = node.getAttribute("Code");
    const price =
      Number(node.querySelector("Value")?.textContent) /
      Number(node.querySelector("Nominal")?.textContent);
    if (code && Number.isFinite(price) && price > 0) rates[code] = price;
  }
  if (!date || !rates.USD || !rates.EUR) throw Error();
  return { date, rates };
}
function today() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Baku" })
    .format()
    .replaceAll("/", "-")
    .split("-")
    .reverse()
    .join("-");
}
export function Rates() {
  const [day, set] = useState(today),
    [result, show] = useState(() => parse(xml)),
    [state, status] = useState(""),
    [from, left] = useState("USD"),
    [to, right] = useState("AZN"),
    [value, type] = useState("100");
  useEffect(() => {
    const abort = new AbortController();
    async function refresh() {
      status("Yoxlanılır…");
      try {
        const r = await fetch(
          "/rates/" + day.split("-").reverse().join(".") + ".xml",
          {
            signal: AbortSignal.any([abort.signal, AbortSignal.timeout(9000)]),
          },
        );
        const data = parse(await r.text());
        if (!abort.signal.aborted) {
          show(data);
          status("");
        }
      } catch {
        if (!abort.signal.aborted) {
          show(parse(xml));
          status("Sorğu alınmadı. Ehtiyat nüsxəsi göstərilir.");
        }
      }
    }
    refresh();
    const timer = setInterval(refresh, 3600000);
    return () => {
      clearInterval(timer);
      abort.abort();
    };
  }, [day]);
  const { date, rates } = result;
  const options = Object.keys(rates).map((code) => (
    <option key={code}>{code}</option>
  ));
  return (
    <section className="panel">
      <div className="row">
        <h2>Valyuta çeviricisi</h2>
        <input
          aria-label="Tarix"
          type="date"
          value={day}
          max={today()}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <p>
        {state} AMB bülleteni · {date} · 1 valyuta vahidinin manatla dəyəri
      </p>
      <div className="tools">
        <input
          aria-label="Məbləğ"
          type="number"
          min="0"
          value={value}
          onChange={(e) => type(e.target.value)}
        />
        <select
          aria-label="İlkin valyuta"
          value={from}
          onChange={(e) => left(e.target.value)}
        >
          {options}
        </select>
        <button
          aria-label="Dəyiş"
          onClick={() => {
            left(to);
            right(from);
          }}
        >
          <ArrowLeftRight />
        </button>
        <select
          aria-label="Hədəf valyuta"
          value={to}
          onChange={(e) => right(e.target.value)}
        >
          {options}
        </select>
        <h2>
          {rates[from] && rates[to]
            ? fmt((+value * rates[from]) / rates[to], 4) + " " + to
            : "—"}
        </h2>
      </div>
      <table>
        <thead>
          <tr>
            <th>Valyuta</th>
            <th>AZN</th>
            <th>1 AZN qarşılığı</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(rates).map(([c, r]) => (
            <tr key={c}>
              <td>
                <button onClick={() => left(c)}>{c}</button>
              </td>
              <td>{fmt(r, 8)}</td>
              <td>{fmt(1 / r, 6)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row">
        <a
          className="foot"
          href={"https://www.cbar.az/currencies/" + date + ".xml"}
        >
          Mərkəzi Bank ↗
        </a>
        <button
          onClick={() =>
            download([
              ["Tarix", "Valyuta", "AZN"],
              ...Object.entries(rates).map(([c, r]) => [date, c, r]),
            ])
          }
        >
          CSV
        </button>
      </div>
    </section>
  );
}
