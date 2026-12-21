import { t } from "./i18n";
import { useReportFeed } from "./feeds";
import { currency } from "./currency";
import { useState, useEffect } from "react";
import { label } from "./feeds";
import { parse, today, useRates } from "./ratesFeed";
export { useRates };
import { ArrowLeftRight } from "lucide-react";
import xml from "./data/rates.xml?raw";
import { download, fmt } from "./model";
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
          <h2>{t("Valyuta çeviricisi")}</h2>
          <label>
            {t("Tarix")}
            <input
              aria-label={t("Tarix")}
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
            ? t("Mərkəzi Bankın rəsmi bülleteni")
            : (selected ? t("Seçilmiş tarix üçün bülleten alınmadı.") + " " : "") +
              t("Saxlanmış bülleten")}{" "}
          · {date}
        </p>
        <div className="exchange">
          <label>
            {t("Məbləğ")}
            <input
              aria-label={t("Məbləğ")}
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
              {t("İlkin valyuta")} · {info(from).country} · {info(from).name}
            </span>
            <select
              aria-label={t("İlkin valyuta")}
              value={from}
              onChange={(e) => left(e.target.value)}
            >
              {options}
            </select>
          </label>
          <button
            aria-label={t("Valyutaların yerini dəyiş")}
            onClick={() => {
              left(to);
              right(from);
            }}
          >
            <ArrowLeftRight />
          </button>
          <label>
            <span>
              {t("Hədəf valyuta")} · {info(to).country} · {info(to).name}
            </span>
            <select
              aria-label={t("Hədəf valyuta")}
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
            t("0 ilə 1 trilyon arasında məbləğ daxil edin.")
          )}
        </div>
        <div className="row">
          <h2>{t("Tarixlər üzrə müqayisə")}</h2>
          <label>
            {t("Əvvəlki tarix")}
            <input
              aria-label={t("Müqayisə tarixi")}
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
              t("Daha əvvəlki tarix seçin.")
            ) : !feed.value || !other.value ? (
              feed.busy || other.busy ? (
                t("Bülletenlər yoxlanılır…")
              ) : (
                t("Hər iki tarix üçün rəsmi bülleten lazımdır. Başqa tarix seçin.")
              )
            ) : prior == null || !Number.isFinite(prior) ? (
              t("Həmin tarixdə bu valyuta üçün məzənnə dərc olunmayıb.")
            ) : (
              <>
                {other.value.date} · {fmt(prior, 6)} {to} → {date} ·{" "}
                {fmt(result, 6)} {to}
                <br />
                <b>
                  {t("Fərq")} {result > prior ? "+" : ""}
                  {fmt(result - prior, 6)} {to}
                  {prior > 0 &&
                    " (" + fmt((100 * (result - prior)) / prior) + "%)"}
                </b>
              </>
            )}{" "}
            <button className="link" onClick={() => compare("")}>
              {t("Təmizlə")}
            </button>
          </p>
        ) : (
          <p>
            {t("İki tarix arasındakı fərqi hesablamaq üçün əvvəlki tarixi seçin.")}
          </p>
        )}
      </section>
      <section className="panel fx">
        <div className="row">
          <h2>
            {valid
              ? t("{amount} {code} digər valyutalarda", { amount: fmt(+value, 6), code: from })
              : t("Rəsmi məzənnələr")}
          </h2>
          <input
            type="search"
            aria-label={t("Valyuta axtar")}
            placeholder={t("Ölkə, pul vahidi və ya kod")}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <p>
          {date} · {t("Bir vahidin manatla dəyəri. İlkin valyutanı dəyişmək üçün koda toxunun.")}
        </p>
        <table>
          <thead>
            <tr>
              <th>{t("Valyuta və ölkə")}</th>
              <th>AZN</th>
              <th>{t("1 AZN qarşılığı")}</th>
              {valid && <th>{t("Qarşılıq ({code} ilə)", { code: from })}</th>}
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
            {t("Uyğun valyuta tapılmadı.")}{" "}
            <button className="link" onClick={() => search("")}>
              {t("Hamısını göstər")}
            </button>
          </p>
        )}
        <div className="row">
          <a
            className="foot"
            href={"https://www.cbar.az/currencies/" + date + ".xml"}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Mərkəzi Bank")} ↗
          </a>
          <button
            disabled={!valid || !filtered.length}
            onClick={() =>
              download([
                [
                  t("Tarix"),
                  t("Valyuta"),
                  t("Ölkə və ya qurum"),
                  t("Pul vahidi"),
                  "AZN",
                  t("1 AZN qarşılığı"),
                  t("Məbləğ"),
                  t("İlkin valyuta"),
                  t("Qarşılıq"),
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
