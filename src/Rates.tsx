import { useReportFeed } from "./feeds";
import { currency } from "./currency";
import { useState, useEffect } from "react";
import { label, useFeed } from "./feeds";
import { ArrowLeftRight } from "lucide-react";
import xml from "./data/rates.xml?raw";
import { download, fmt } from "./model";
function parse(text: string) {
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
function today() {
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
const backup = parse(xml);
export function Rates({
  current,
}: {
  current: ReturnType<typeof useRates>["feed"];
}) {
  const [selected, set] = useState(""),
    [against, compare] = useState(""),
    [query, search] = useState("");
  const historical = useRates(selected, !!selected);
  const feed = selected ? historical.feed : current;
  useReportFeed(feed);
  const day = historical.day;
  const other = useRates(against, !!against).feed;
  const [source, left] = useState("USD"),
    [target, right] = useState("AZN"),
    [value, type] = useState("100");
  const { date, rates, names } = feed.value || backup;
  const from = rates[source] ? source : "USD",
    to = rates[target] ? target : "AZN";
  const entries = Object.entries(rates);
  const info = (code: string) => currency(code, names[code]);
  const options = entries.map(([code]) => (
    <option key={code} value={code}>
      {info(code).label}
    </option>
  ));
  const valid = !!value && +value >= 0 && +value <= 1e12;
  const convert = (code: string, r = rates) => (+value * r[from]) / r[code];
  const result = convert(to);
  const prior = other.value && convert(to, other.value.rates);
  const filtered = entries.filter(([c]) =>
    info(c)
      .label.toLocaleLowerCase("az")
      .replaceAll("ı", "i")
      .includes(query.trim().toLocaleLowerCase("az").replaceAll("ı", "i")),
  );
  return (
    <>
      <section className="panel fx">
        <div className="row">
          <h2>Valyuta çeviricisi</h2>
          <label>
            Tarix
            <input
              aria-label="Tarix"
              type="date"
              value={day}
              min="2006-01-01"
              max={today()}
              onChange={(e) =>
                set(e.target.value === today() ? "" : e.target.value)
              }
            />
          </label>
        </div>
        <p role="status">
          {label(feed)} ·{" "}
          {feed.value
            ? "AMB bülleteni"
            : (selected ? "Seçilmiş tarix təsdiqlənməyib. " : "") +
              "Ehtiyat bülleteni"}{" "}
          · {date}
        </p>
        <div className="exchange">
          <label>
            Məbləğ
            <input
              aria-label="Məbləğ"
              type="number"
              min="0"
              max="1000000000000"
              step="any"
              value={value}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <label>
            <span>
              İlkin valyuta · {info(from).country} · {info(from).name}
            </span>
            <select
              aria-label="İlkin valyuta"
              value={from}
              onChange={(e) => left(e.target.value)}
            >
              {options}
            </select>
          </label>
          <button
            aria-label="Dəyiş"
            onClick={() => {
              left(to);
              right(from);
            }}
          >
            <ArrowLeftRight />
          </button>
          <label>
            <span>
              Hədəf valyuta · {info(to).country} · {info(to).name}
            </span>
            <select
              aria-label="Hədəf valyuta"
              value={to}
              onChange={(e) => right(e.target.value)}
            >
              {options}
            </select>
          </label>
        </div>
        <div className="fxResult" aria-live="polite">
          {valid ? (
            <>
              <strong>
                {info(to).flag} {fmt(result, 6)} {info(to).symbol} · {to}
              </strong>
              <span>
                {info(to).country} · {info(to).name}
              </span>
            </>
          ) : (
            "0 ilə 1 trilyon arasında məbləğ daxil edin."
          )}
        </div>
        <div className="row">
          <h2>Müqayisə kalkulyatoru</h2>
          <label>
            Əvvəlki tarix
            <input
              aria-label="Müqayisə tarixi"
              type="date"
              min="2006-01-01"
              max={day}
              value={against}
              onChange={(e) => compare(e.target.value)}
            />
          </label>
        </div>
        {against && valid ? (
          <p aria-live="polite">
            {against >= day ? (
              "Daha əvvəlki tarix seçin."
            ) : !feed.value || !other.value ? (
              feed.busy || other.busy ? (
                "Bülletenlər yoxlanılır…"
              ) : (
                "Hər iki tarix üzrə rəsmi bülleten tələb olunur. Başqa tarix seçin."
              )
            ) : prior == null || !Number.isFinite(prior) ? (
              "Həmin tarixdə bu valyuta cütü dərc olunmayıb."
            ) : (
              <>
                {other.value.date} · {fmt(prior, 6)} {to} → {date} ·{" "}
                {fmt(result, 6)} {to}
                <br />
                <b>
                  Fərq {result > prior ? "+" : ""}
                  {fmt(result - prior, 6)} {to}
                  {prior > 0 &&
                    " (" + fmt((100 * (result - prior)) / prior) + "%)"}
                </b>
              </>
            )}{" "}
            <button className="link" onClick={() => compare("")}>
              Təmizlə
            </button>
          </p>
        ) : (
          <p>
            İki tarix arasındakı fərqi hesablamaq üçün əvvəlki tarixi seçin.
          </p>
        )}
      </section>
      <section className="panel fx">
        <div className="row">
          <h2>
            {valid
              ? fmt(+value, 6) + " " + from + " digər valyutalarda"
              : "Rəsmi məzənnələr"}
          </h2>
          <input
            type="search"
            aria-label="Valyuta axtar"
            placeholder="Ölkə, pul vahidi və ya kod"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <p>
          {date} · 1 vahidin manatla dəyəri. İlkin valyutanı dəyişmək üçün kodu
          seçin.
        </p>
        <table>
          <thead>
            <tr>
              <th>Valyuta və ölkə</th>
              <th>AZN</th>
              <th>1 AZN qarşılığı</th>
              {valid && <th>Qarşılıq ({from} üzrə)</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map(([c, r]) => {
              const { flag, country, name, symbol } = info(c);
              return (
                <tr key={c} className={c === from ? "chosen" : ""}>
                  <td>
                    <button onClick={() => left(c)}>
                      <span aria-hidden="true">{flag}</span>
                      {c} {symbol !== c && symbol}
                    </button>
                    <small>
                      {country} · {name}
                    </small>
                  </td>
                  <td>{fmt(r, 8)}</td>
                  <td>{fmt(1 / r, 6)}</td>
                  {valid && (
                    <td>
                      <b>{fmt(convert(c), 6)}</b> {c}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filtered.length && (
          <p>
            Uyğun valyuta tapılmadı.{" "}
            <button className="link" onClick={() => search("")}>
              Hamısını göstər
            </button>
          </p>
        )}
        <div className="row">
          <a
            className="foot"
            href={"https://www.cbar.az/currencies/" + date + ".xml"}
          >
            Mərkəzi Bank ↗
          </a>
          <button
            disabled={!valid || !filtered.length}
            onClick={() =>
              download([
                [
                  "Tarix",
                  "Valyuta",
                  "Ölkə və ya qurum",
                  "Pul vahidi",
                  "AZN",
                  "1 AZN qarşılığı",
                  "Məbləğ",
                  "İlkin valyuta",
                  "Qarşılıq",
                ],
                ...filtered.map(([c, r]) => [
                  date,
                  c,
                  info(c).country,
                  info(c).name,
                  r,
                  1 / r,
                  +value,
                  from,
                  convert(c),
                ]),
              ])
            }
          >
            CSV
          </button>
        </div>
      </section>
    </>
  );
}
