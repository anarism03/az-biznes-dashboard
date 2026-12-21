import { lazy, Suspense } from "react";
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
import { Mobility } from "../Mobility";
import { Trend, Spark, Sectors, colors } from "../Charts";
import { Current, type Conditions } from "../Current";
import { Explore, Salary } from "../Explore";
import { clock } from "../feeds";
import { fmt, amount, diff, points, source, groups, type Metric } from "../model";
import { annualOfficialMacro } from "../data/local";
import { CURRENT_YEAR, yearWithSuffix } from "../shared/time";
import { focusTrend } from "../shared/dom";
import { CARS, PAGES, groupIcon, type PageId } from "./pages";
import type { Navigate } from "./navigation";

const Atlas = lazy(() => import("../Atlas").then((m) => ({ default: m.Atlas })));
const CATALOG = PAGES.catalog.label;

export type IndicatorView = {
  page: string;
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
              {isHome && (
                <div className="quick">
                  <button onClick={() => toPage("lab")}>
                    <ChartScatter />
                    Təhlil
                  </button>
                  <button onClick={() => toGroup(CARS)}>
                    <CarFront />
                    Avtomobillər
                  </button>
                  <button onClick={() => open("population")}>
                    <Map />
                    Xəritə
                  </button>
                </div>
              )}
              <div className="asof">
                {year
                  ? year + " · yalnız həmin ilin göstəriciləri"
                  : yearWithSuffix(CURRENT_YEAR) +
                    " il üzrə baxış · hər göstəricinin son mövcud ili qeyd olunub."}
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
                          ? "ÜDM"
                          : m.code === "pop2"
                            ? "Əhali · DSK"
                            : m.name}
                      </div>
                      <strong>
                        {m.code === "pop2"
                          ? fmt(v, 1) + " min nəfər"
                          : amount(v, m.unit)}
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
                  <Suspense fallback={<section className="panel">Xəritə yüklənir…</section>}>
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
                      {current.group} · {current.unit}
                    </p>
                    {points(current, end)
                      .slice(-6)
                      .reverse()
                      .map((p) => (
                        <div className="entry" key={p.year}>
                          {p.year}
                          <b>
                            {fmt(p.value)} {current.unit}
                          </b>
                        </div>
                      ))}
                    <a
                      className="foot"
                      target="_blank"
                      href={source(current, end)}
                      rel="noopener noreferrer"
                    >
                      Mənbəyə bax ↗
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
                        ? "Əsas göstəricilər"
                        : "Göstəricilər · " + rows.length}
                    </h2>
                    {isHome ? (
                      <button
                        className="link"
                        onClick={() => toPage("catalog")}
                      >
                        Hamısı <ArrowRight />
                      </button>
                    ) : (
                      <select
                        aria-label="Baza ili"
                        value={base}
                        onChange={(e) => go({ base: e.target.value })}
                      >
                        <option value={0}>Ötən illə müqayisə</option>
                        {years
                          .filter((y) => y < end)
                          .map((y) => (
                            <option value={y} key={y}>
                              {y} ilə müqayisə
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                  {page === CATALOG && (
                    <div className="tools filters">
                      <input
                        type="search"
                        placeholder="Ad, peşə və ya kod"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      />
                      <select
                        aria-label="Mövzu"
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                      >
                        <option value="">Bütün sahələr</option>
                        {groups.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                      <small>
                        {matched.length} nəticə · ixrac seçimə uyğundur
                      </small>
                    </div>
                  )}
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Göstərici</th>
                          <th>İl</th>
                          <th>Dəyər</th>
                          <th>Fərq</th>
                        </tr>
                      </thead>
                      <tbody>
                        {series.map(({ m, y, v, b }) => (
                          <tr key={m.code}>
                            <td>
                              <div className="name">
                                <button
                                  aria-label="Seçilmiş"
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
                                        {m.group} ·{" "}
                                        {m.checked
                                          ? clock(m.checked)
                                          : "Yerli nüsxə"}
                                      </small>
                                    )}
                                  </span>
                                </button>
                              </div>
                            </td>
                            <td>{y}</td>
                            <td>{fmt(v) + " " + m.unit}</td>
                            <td>
                              {diff(m, y, b) === "—" ? (
                                <a href={source(m, y)} target="_blank" rel="noopener noreferrer">
                                  Mənbə ↗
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
                    Faiz göstəricilərində fərq faiz bəndi ilə verilir. Müqayisə
                    mümkün olmayanda mənbəyə keçid verilir.
                  </p>
                </section>
                {isHome && <Sectors key={end} end={end} />}
              </div>
              {(isHome || page === "Milli hesablar") && (
                <section className="panel">
                  <div className="row">
                    <h2>Arxiv · {archive.period.replace("-", "–").toLocaleLowerCase("az")}</h2>
                    <a href="https://www.stat.gov.az/news/index.php?id=6703" target="_blank" rel="noopener noreferrer">
                      DSK ↗
                    </a>
                  </div>
                  <p>
                    Natamam dövr illik müqayisələrə daxil edilmir. Məbləğlər
                    milyon manatladır.
                  </p>
                  <div className="partial">
                    {Object.entries({
                      gdp: "ÜDM",
                      industry: "Sənaye",
                      investment: "İnvestisiya",
                      agriculture: "Aqrar sahə",
                      transportStorage: "Nəqliyyat",
                      ictServices: "Rabitə",
                      retailTrade: "Pərakəndə ticarət",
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
