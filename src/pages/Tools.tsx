import { t } from "../i18n";
import { useState } from "react";
import { fmt, source, type Metric } from "../model";
import { usePersistedState } from "../shared/storage";
import { yearWithSuffix } from "../shared/time";
import "./tools.css";

const CPI = "FP.CPI.TOTL.ZG";

/**
 * Value of money between two years using annual consumer price inflation.
 * Returns null when any year in between has no observation (no interpolation).
 */
export function inflate(
  values: Record<number, number>,
  amount: number,
  from: number,
  to: number,
) {
  if (!Number.isFinite(amount) || from === to) return from === to ? amount : null;
  const [a, b] = from < to ? [from, to] : [to, from];
  let factor = 1;
  for (let y = a + 1; y <= b; y++) {
    const rate = values[y];
    if (!Number.isFinite(rate)) return null;
    factor *= 1 + rate / 100;
  }
  return from < to ? amount * factor : amount / factor;
}

/** Equal monthly payment (annuity) for a loan. */
export function annuity(principal: number, yearlyRate: number, months: number) {
  if (!(principal > 0) || !(months > 0) || !(yearlyRate >= 0)) return null;
  const r = yearlyRate / 1200;
  const payment = r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
  return { payment, total: payment * months, interest: payment * months - principal };
}

const number = (v: string) => Number(v.replace(/\s/g, "").replace(",", "."));

function Inflation({ cpi }: { cpi?: Metric }) {
  const years = cpi
    ? Object.keys(cpi.values).map(Number).filter((y) => Number.isFinite(cpi.values[y]))
    : [];
  const first = Math.min(...years) - 1,
    last = Math.max(...years);
  const options = years.length
    ? Array.from({ length: last - first + 1 }, (_, i) => last - i)
    : [];
  const [amount, setAmount] = usePersistedState<string>("tools.inflation.amount", "500");
  const [from, setFrom] = useState(String(Math.max(first, last - 10)));
  const [to, setTo] = useState(String(last));
  if (!cpi || !years.length)
    return (
      <section className="panel">
        <h2>{t("İnflyasiya kalkulyatoru")}</h2>
        <p>{t("İstehlak qiymətləri indeksi hazırda əlçatan deyil.")}</p>
      </section>
    );
  const result = inflate(cpi.values, number(amount), +from, +to);
  return (
    <section className="panel calc">
      <h2>{t("Pulun dəyəri illər üzrə")}</h2>
      <p>
        {t("Bir ildəki məbləğin başqa ildə eyni alıcılıq qabiliyyətinə malik məbləğini illik istehlak inflyasiyası əsasında hesablayır.")}
      </p>
      <div className="fields">
        <label>
          {t("Məbləğ, ₼")}
          <input
            id="infl-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label>
          {t("Başlanğıc il")}
          <select id="infl-from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {options.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Hədəf il")}
          <select id="infl-to" value={to} onChange={(e) => setTo(e.target.value)}>
            {options.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      <output className="answer" htmlFor="infl-amount infl-from infl-to">
        {result == null ? (
          t("Seçilmiş dövr üçün inflyasiya məlumatı tam deyil.")
        ) : (
          <>
            {(() => {
              const [before, after] = t(
                "{year} ilin {amount} ₼ məbləği {to} ilində təxminən {result} edir.",
                { year: yearWithSuffix(+from), amount: fmt(number(amount)), to },
              ).split("{result}");
              return (
                <>
                  {before}
                  <strong>{fmt(result, 0)} ₼</strong>
                  {after}
                </>
              );
            })()}
          </>
        )}
      </output>
      <small>
        {t("Mənbə")}:{" "}
        <a href={source(cpi, +to)} target="_blank" rel="noopener noreferrer">
          {t("Dünya Bankı")} · {cpi.name}
        </a>
        . {t("İllik orta inflyasiyaya əsaslanır, aylıq dəqiqlik vermir.")}
      </small>
    </section>
  );
}

function Loan() {
  const [principal, setPrincipal] = usePersistedState<string>("tools.loan.principal", "10000");
  const [rate, setRate] = usePersistedState<string>("tools.loan.rate", "18");
  const [months, setMonths] = usePersistedState<string>("tools.loan.months", "36");
  const r = annuity(number(principal), number(rate), Math.round(number(months)));
  const share = r ? (100 * number(principal)) / r.total : 0;
  return (
    <section className="panel calc">
      <h2>{t("Kredit kalkulyatoru")}</h2>
      <p>{t("Bərabər aylıq ödənişli (annuitet) kredit üçün təxmini hesablama.")}</p>
      <div className="fields">
        <label>
          {t("Məbləğ, ₼")}
          <input id="loan-sum" inputMode="decimal" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </label>
        <label>
          {t("İllik faiz, %")}
          <input id="loan-rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </label>
        <label>
          {t("Müddət, ay")}
          <input id="loan-months" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
        </label>
      </div>
      {r ? (
        <>
          <output className="answer" htmlFor="loan-sum loan-rate loan-months">
            {t("Aylıq ödəniş")} <strong>{fmt(r.payment)} ₼</strong>
          </output>
          <div className="split" aria-hidden>
            <i style={{ width: share + "%" }} />
          </div>
          <div className="facts">
            <span>
              {t("Əsas borc")} <b>{fmt(number(principal))} ₼</b>
            </span>
            <span>
              {t("Faiz")} <b>{fmt(r.interest)} ₼</b>
            </span>
            <span>
              {t("Cəmi ödəniş")} <b>{fmt(r.total)} ₼</b>
            </span>
          </div>
        </>
      ) : (
        <output className="answer">{t("Məbləğ, faiz və müddəti müsbət ədəd kimi daxil edin.")}</output>
      )}
      <small>
        {t("Bank komissiyaları və sığorta nəzərə alınmır. Dəqiq məbləğ üçün müqavilədəki ödəniş cədvəlinə baxın.")}
      </small>
    </section>
  );
}

export function Tools({ data }: { data: Metric[] }) {
  return (
    <div className="tools-grid">
      <Inflation cpi={data.find((m) => m.code === CPI)} />
      <Loan />
    </div>
  );
}
