import { Board } from "./Board";
import { lazy, Suspense } from "react";
import { CountUp } from "../shared/CountUp";
import {
  ArrowRight,
  BriefcaseBusiness,
  CarFront,
  ChartNoAxesCombined,
  ChartScatter,
  Map,
  Percent,
  Star,
  Users,
} from "lucide-react";
import { Heatmap } from "../Heatmap";
import { HomeScene } from "../scene/HomeScene";
import { Mobility } from "../Mobility";
import { Trend, Spark, Sectors, colors } from "../Charts";
import { Current, type Conditions } from "../Current";
import { Explore, Salary } from "../Explore";
import { clock } from "../feeds";
import { fmt, amount, diff, points, source, groups, type Metric } from "../model";
import { annualOfficialMacro } from "../data/local";
import { periodLabel } from "../shared/time";
import { focusTrend } from "../shared/dom";
import { CARS, PAGES, groupIcon, type PageId } from "./pages";
import type { Navigate } from "./navigation";
import { t, td } from "../i18n";

const Atlas = lazy(() => import("../Atlas").then((m) => ({ default: m.Atlas })));
const CATALOG = PAGES.catalog.label;

export type IndicatorView = {
  /** Canonical (Azerbaijani) page title, used as a key. */
  page: string;
  /** Page title in the interface language. */
  label: string;
  isHome: boolean;
  data: Metric[];
  year: number | undefined;
  years: number[];
  end: number;
  rows: Metric[];
  cards: Metric[];
  current: Metric;
  base: number;
  matched: Metric[];
  series: { m: Metric; y: number; v: number; b: number }[];
  stars: string[];
  setStars: (next: string[]) => void;
  filter: string;
  setFilter: (v: string) => void;
  scope: string;
  setScope: (v: string) => void;
  c: Conditions;
  navigate: Navigate;
  toPage: (page: PageId) => void;
  toGroup: (group: string, params?: Record<string, string>) => void;
  openLabel: (label: string) => void;
  open: (layer: string, region?: string) => void;
  jump: (m: Metric) => void;
};

/** KPI cards, main chart, map preview, heatmap and the indicator table. */
export function Indicators(props: IndicatorView) {
  const {
    page, isHome, data, year, years, end, rows, cards, current, base,
    matched, series, stars, setStars, filter, setFilter, scope, setScope,
    c, navigate, toPage, toGroup, openLabel, open, jump,
  } = props;
  const go = (changes: Record<string, string>) => navigate(changes);
  const carsMetric = data.find((m) => m.code === "cars");
  const archive = annualOfficialMacro[annualOfficialMacro.length - 1];
  return (
            <>
              {isHome && <HomeScene />}
              {isHome && (
                <div className="quick">
                  <button onClick={() => toPage("lab")}>
                    <ChartScatter />
                    {t("Təhlil")}
                  </button>
                  <button onClick={() => toGroup(CARS)}>
                    <CarFront />
                    {td("Avtomobillər")}
                  </button>
                  <button onClick={() => open("population")}>
                    <Map />
                    {t("Xəritə")}
                  </button>
                </div>
              )}
              {page===PAGES.saved.label && <Board data={data} active={current} stars={stars} save={setStars} navigate={navigate}/>}
              <div className="asof">
                {year
                  ? t("{year} il · yalnız həmin il üçün məlumatı olan göstəricilər", { year })
                  : t("Hər göstəricinin ən son mövcud ilinin məlumatı göstərilir")}
              </div>
              <div className="cards">
                {cards.map((m, i) => {
                  const y = year || +points(m, end).at(-1)?.year!,
                    v = m.values[y],
                    d = diff(m, y, y - 1),
                    Icon = isHome
                      ? [
                          Users,
                          ChartNoAxesCombined,
                          BriefcaseBusiness,
                          Percent,
                        ][i]
                      : groupIcon(m.group);
                  return (
                    <button
                      key={m.code}
                      className={
                        "panel kpi " + (current === m ? "selected" : "")
                      }
                      onClick={() => {
                        go({ id: m.code });
                        if (innerWidth < 760)
                          focusTrend();
                      }}
                    >
                      <div className="kname">
                        <span
                          style={{
                            color: colors[i],
                            background: colors[i] + "16",
                          }}
                        >
                          <Icon />
                        </span>
                        {m.code === "NY.GDP.MKTP.CD"
                          ? t("ÜDM")
                          : m.code === "pop2"
                            ? t("Əhali · DSK")
                            : m.name}
                      </div>
                      <strong>
                        <CountUp
                          value={
                            m.code === "pop2"
                              ? fmt(v, 1) + " " + td("min nəfər")
                              : amount(v, m.unit)
                          }
                        />
                      </strong>
                      <div className="bottom">
                        {d !== "—" && (
                          <em className={d.startsWith("-") ? "down" : ""}>
                            {d.replace("+", "↗ ").replace("-", "↘ ")}
                          </em>
                        )}
                        <small>{y}</small>
                        {v != null && (
                          <Spark m={m} end={end} color={colors[i]} />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="grid">
                <Trend
                  m={current}
                  end={end}
                  forecast={()=>navigate({view:"forecast",x:current.code,from:String(Math.max(1990,end-11)),to:String(end)},{route:{page:"lab"},top:true})}
                  compare={() =>
                    navigate(
                      {
                        x: current.code,
                        y:
                          current.code === "SP.POP.TOTL"
                            ? "cars"
                            : "SP.POP.TOTL",
                        from: String(Math.max(1990, end - 10)),
                        to: String(end),
                      },
                      { route: { page: "lab" }, top: true },
                    )
                  }
                />
                {isHome || page === CARS || page === "Əhali" ? (
                  <Suspense fallback={<section className="panel">{t("Xəritə yüklənir…")}</section>}>
                  <Atlas
                    key={page}
                    end={end}
                    full={false}
                    open={open}
                    initial={page === CARS ? "cars" : "population"}
                    start=""
                  />
                  </Suspense>
                ) : (
                  <section className="panel detail">
                    <h2>{current.name}</h2>
                    <p>
                      {td(current.group)} · {td(current.unit)}
                    </p>
                    {points(current, end)
                      .slice(-6)
                      .reverse()
                      .map((p) => (
                        <div className="entry" key={p.year}>
                          {p.year}
                          <b>
                            {fmt(p.value)} {td(current.unit)}
                          </b>
                        </div>
                      ))}
                    <a
                      className="foot"
                      target="_blank"
                      href={source(current, end)}
                      rel="noopener noreferrer"
                    >
                      {t("Mənbəyə bax")} ↗
                    </a>
                  </section>
                )}
              </div>
              {isHome && (
                <>
                  <Current compact c={c} open={openLabel} />
                  <Explore data={data} jump={jump} />
                </>
              )}
              {["Əməkhaqqı", "Sənayedə maaş"].includes(page) && (
                <Salary key={page} rows={rows} end={end} />
              )}
              {(isHome || page === CARS) && carsMetric &&
                (!year ||
                  carsMetric?.values[year] != null) && (
                  <Mobility
                    data={data}
                    year={
                      year ||
                      Math.max(
                        ...Object.keys(carsMetric?.values ?? {}).map(Number),
                      )
                    }
                    full={page === CARS}
                    jump={(id) => {
                      if (page === CARS) {
                        go({ id });
                        focusTrend();
                      } else toGroup(CARS, { id });
                    }}
                  />
                )}
              {page !== CATALOG && (
                <Heatmap
                  key={page + end}
                  rows={rows}
                  end={end}
                  select={(m) => {
                    go({ id: m.code });
                    focusTrend();
                  }}
                />
              )}
              <div className={isHome ? "grid lower" : ""}>
                <section className="panel records">
                  <div className="row">
                    <h2>
                      {isHome
                        ? t("Əsas göstəricilər")
                        : t("Göstəricilər") + " · " + rows.length}
                    </h2>
                    {isHome ? (
                      <button
                        className="link"
                        onClick={() => toPage("catalog")}
                      >
                        {t("Hamısı")} <ArrowRight />
                      </button>
                    ) : (
                      <select
                        aria-label={t("Müqayisə ili")}
                        value={base}
                        onChange={(e) => go({ base: e.target.value })}
                      >
                        <option value={0}>{t("Əvvəlki illə müqayisə")}</option>
                        {years
                          .filter((y) => y < end)
                          .map((y) => (
                            <option value={y} key={y}>
                              {t("{year} ili ilə müqayisə", { year: y })}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                  {page === CATALOG && (
                    <div className="tools filters">
                      <input
                        type="search"
                        placeholder={t("Ad, sahə və ya kod")}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      />
                      <select
                        aria-label={t("Sahə")}
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                      >
                        <option value="">{t("Bütün sahələr")}</option>
                        {groups.map((g) => (
                          <option key={g} value={g}>{td(g)}</option>
                        ))}
                      </select>
                      <small>
                        {t("{n} nəticə · yükləmə yalnız bu siyahını əhatə edir", { n: matched.length })}
                      </small>
                    </div>
                  )}
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>{t("Göstərici")}</th>
                          <th>{t("İl")}</th>
                          <th>{t("Dəyər")}</th>
                          <th>{t("Fərq")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {series.map(({ m, y, v, b }) => (
                          <tr key={m.code}>
                            <td>
                              <div className="name">
                                <button
                                  aria-label={t("Seçilmişlərə əlavə et")}
                                  aria-pressed={stars.includes(m.code)}
                                  onClick={() => {
                                    const next = stars.includes(m.code)
                                      ? stars.filter((c) => c !== m.code)
                                      : [...stars, m.code];
                                    setStars(next);
                                  }}
                                >
                                  <Star
                                    fill={
                                      stars.includes(m.code)
                                        ? "#2267eb"
                                        : "none"
                                    }
                                  />
                                </button>
                                <button
                                  onClick={() => {
                                    go({ id: m.code });
                                    focusTrend();
                                  }}
                                >
                                  <span>
                                    {m.name}
                                    {page === CATALOG && (
                                      <small style={{ display: "block" }}>
                                        {td(m.group)} ·{" "}
                                        {m.checked
                                          ? clock(m.checked)
                                          : t("Yerli nüsxə")}
                                      </small>
                                    )}
                                  </span>
                                </button>
                              </div>
                            </td>
                            <td>{y}</td>
                            <td>{fmt(v) + " " + td(m.unit)}</td>
                            <td>
                              {diff(m, y, b) === "—" ? (
                                <a href={source(m, y)} target="_blank" rel="noopener noreferrer">
                                  {t("Mənbə")} ↗
                                </a>
                              ) : (
                                diff(m, y, b)
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p>
                    {t("Faizlə ölçülən göstəricilərdə fərq faiz bəndi ilə verilir. Müqayisə mümkün olmayanda mənbəyə keçid göstərilir.")}
                  </p>
                </section>
                {isHome && <Sectors key={end} end={end} />}
              </div>
              {(isHome || page === "Milli hesablar") && (
                <section className="panel">
                  <div className="row">
                    <h2>{t("Arxiv")} · {periodLabel(archive.period)}</h2>
                    <a href="https://www.stat.gov.az/news/index.php?id=6703" target="_blank" rel="noopener noreferrer">
                      DSK ↗
                    </a>
                  </div>
                  <p>
                    {t("Natamam dövr illik müqayisələrə daxil edilmir. Məbləğlər milyon manatla verilir.")}
                  </p>
                  <div className="partial">
                    {Object.entries({
                      gdp: t("ÜDM"),
                      industry: t("Sənaye"),
                      investment: t("İnvestisiya"),
                      agriculture: t("Kənd təsərrüfatı"),
                      transportStorage: t("Nəqliyyat"),
                      ictServices: t("İnformasiya və rabitə"),
                      retailTrade: t("Pərakəndə ticarət"),
                    }).map(([k, l]) => (
                      <div key={k}>
                        {l}
                        <strong>
                          {fmt(Number(archive[k as "gdp"]))}
                        </strong>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
  );
}
