import { t, place } from "../i18n";
import { fmt } from "../model";
import { SMALL, type Rate } from "./ratio";

export function RateRanking({ list, pick }: { list: Rate[]; pick: (zone: string) => void }) {
  const ranked = list.filter((r) => !r.small).sort((a, b) => b.rate - a.rate || a.people - b.people);
  const small = list.filter((r) => r.small);
  const block = (title: string, rows: Rate[]) => (
    <div>
      <h3>{title}</h3>
      <ol>
        {rows.map((r) => (
          <li key={r.unit}>
            <button className="link" onClick={() => pick(r.zones[0])}>
              {place(r.unit)}
            </button>
            <b>{fmt(r.rate)}</b>
            <small>
              {t("{n} obyekt", { n: fmt(r.count) })} · {fmt(r.people)}
            </small>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <section className="rateRanking" aria-label={t("Rayonlar üzrə reytinq")}>
      {block(t("Ən yüksək 10 rayon"), ranked.slice(0, 10))}
      {block(t("Ən aşağı 10 rayon"), ranked.slice(-10).reverse())}
      {small.length > 0 && (
        <p className="note">
          {t("Əhalisi {n} nəfərdən az olan rayonlar reytinqə daxil edilmir: bir neçə obyekt belə nisbəti kəskin artırır. Xəritədə onlar göstərilir.", { n: fmt(SMALL) })}{" "}
          ({small.map((r) => place(r.unit)).join(", ")})
        </p>
      )}
    </section>
  );
}
