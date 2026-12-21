import { resourceMatches, districts } from "./Regional";
import { Heatmap } from "./Heatmap";
import { Mobility } from "./Mobility";
import { Lab } from "./Lab";
import { CarFront, ChartScatter } from "lucide-react";
import { BrandLogo } from "./components/brand/BrandLogo";
import { createRoot } from "react-dom/client";
import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  Map,
  Bookmark,
  Layers,
  Users,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  HeartPulse,
  GraduationCap,
  Zap,
  Leaf,
  Wheat,
  Wifi,
  Truck,
  Landmark,
  Search,
  Coins,
  FlaskConical,
  Factory,
  HandHeart,
  Baby,
  Wallet,
  Menu,
  Moon,
  Sun,
  Download,
  CalendarDays,
  Link2,
  Printer,
  Database,
  ArrowRight,
  ChevronRight,
  Percent,
  Star,
  MapPinned,
  X,
  PlugZap,
} from "lucide-react";
import {
  metrics,
  groups,
  points,
  fmt,
  amount,
  diff,
  download,
  source,
} from "./model";
import { Trend, Spark, Sectors, colors } from "./Charts";
import { Atlas } from "./Atlas";
import { Rates } from "./Rates";
import { Status, useWorld } from "./live";
import { Weather, Current, useConditions, Releases } from "./Current";
import { Explore, Salary, Official } from "./Explore";
import { Reload, clock, ReportFeed, FeedSummary } from "./feeds";
import {
  Radio,
  Banknote,
  HardHat,
  Factory as Plant,
  Wrench,
  UsersRound,
  PiggyBank,
  Ship,
  Train,
  Plane,
  Fuel,
  TrafficCone,
} from "lucide-react";

import { annualOfficialMacro } from "./data/local";
import "@fontsource-variable/onest";
import "./index.css";
import "./current.css";
import "./illustrations.css";
import panorama from "./art/baku.webp";
const live = "Canlı məlumat",
  lab = "Təhlil",
  cars = "Avtomobillər",
  rates = "Məzənnələr",
  home = "Ümumi baxış",
  catalog = "Göstəricilər",
  map = "Xəritə",
  saved = "Seçilmişlər",
  sources = "Mənbələr";
const nav = [home, live, lab, catalog, map, saved, rates, ...groups, sources];
const icons = [
  LayoutDashboard,
  Radio,
  ChartScatter,
  Layers,
  Map,
  Bookmark,
  Coins,
  CarFront,
  Users,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  HeartPulse,
  GraduationCap,
  Zap,
  Leaf,
  Wheat,
  Wifi,
  Truck,
  Wallet,
  HandHeart,
  FlaskConical,
  Factory,
  Baby,
  Banknote,
  HardHat,
  Plant,
  Wrench,
  UsersRound,
  PiggyBank,
  Ship,
  Train,
  Plane,
  Fuel,
  TrafficCone,
  Factory,
  Zap,
  Wheat,
  Wrench,
  Landmark,
  Database,
];
const primary = ["pop2", "NY.GDP.MKTP.CD", "SL.UEM.TOTL.ZS", "FP.CPI.TOTL.ZG"];
const normalize = (s: string) =>
  s
    .toLocaleLowerCase("az")
    .replaceAll("ə", "e")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const match = (s: string, q: string) =>
  q
    .trim()
    .split(/\s+/)
    .every((w) => normalize(s).includes(normalize(w)));
const synonyms: Record<string, string> = {
  "Sənayedə maaş": "mühəndis fəhlə işçi zavod əməkhaqqı",
  "Sənayedə işçilər": "zavod fabrik fəhlə mühəndis",
  Əməkhaqqı: "maaş gəlir əmək haqqı",
  Gəmiçilik: "dənizçi kapitan gəmi liman",
  "Metro və dəmir yolu": "qatar vağzal rels",
  "Zavod və müəssisələr": "fabrik istehsalat",
  Avtomobillər: "maşın sürücü",
  Aviasiya: "təyyarə aeroport",
};
const tags: Record<string, string> = {
  salary23: "müəllim",
  salary24: "həkim tibb bacısı",
  salary17: "proqramçı İT",
  salary8: "fermer",
  salary13: "usta inşaatçı fəhlə",
  salary15: "sürücü",
};
function Root() {
  const [reload, set] = useState(0);
  return (
    <Reload.Provider value={reload}>
      <App refresh={() => set((n) => n + 1)} />
    </Reload.Provider>
  );
}
function App({ refresh }: { refresh: () => void }) {
  const c = useConditions();
  const [feed, reportFeed] = useState<FeedSummary>();
  const [query, set] = useState(new URLSearchParams(location.search)),
    [mobile, toggle] = useState(false),
    [dark, theme] = useState(localStorage.theme === "dark"),
    [q, search] = useState(""),
    [stars, save] = useState<string[]>(
      localStorage.stars?.split(",").filter(Boolean) || [],
    ),
    [copied, copy] = useState(false);
  const [filter, filterBy] = useState(""),
    [scope, scopeBy] = useState(""),
    [showSearch, toggleSearch] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function go(changes: Record<string, string>, top = false) {
    document.querySelector("details")?.removeAttribute("open");
    const next = top ? new URLSearchParams() : new URLSearchParams(query);
    if (top && changes.s === map && query.has("il"))
      next.set("il", query.get("il")!);
    for (const [k, v] of Object.entries(changes))
      v ? next.set(k, v) : next.delete(k);
    history.pushState(null, "", "/?" + next);
    set(next);
    toggle(false);
    dialog.current?.close();
    if (top) {
      window.scrollTo(0, 0);
      search("");
      filterBy("");
      scopeBy("");
    }
  }
  useEffect(() => {
    const pop = () => set(new URLSearchParams(location.search));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        toggleSearch(true);
        dialog.current?.showModal();
      }
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const page = nav.find((x) => x === query.get("s")) || home;
  const isHome = page === home;
  const state = useWorld(
    page,
    stars,
    query.get("x") || "cars",
    query.get("y") || "SP.POP.TOTL",
  );
  const { data, done, busy } = state;
  const jump = (m: (typeof metrics)[number]) =>
    go({ s: m.group, id: m.code, il: "" }, true);
  const priority: Record<string, string[]> = {
    Səhiyyə: ["doctor6", "health9", "health7", "health10"],
    Enerji: ["power4", "power21", "power14", "renew15"],
    Ekologiya: ["emission5", "water17", "waste6", "park11"],
    Əhali: ["pop2", "pop5", "pop6", "SP.POP.TOTL"],
  };
  const homeCodes = [
    ...primary,
    "SP.POP.TOTL",
    "SP.URB.TOTL.IN.ZS",
    "NY.GDP.PCAP.CD",
    "IT.NET.USER.ZS",
    "SP.DYN.LE00.IN",
    "NE.EXP.GNFS.CD",
  ];
  const list = isHome
    ? homeCodes.map((c) => data.find((m) => m.code === c)!)
    : page === saved
      ? data.filter((m) => stars.includes(m.code))
      : groups.includes(page)
        ? data.filter((m) => m.group === page)
        : data;
  const years = Array.from(
    new Set(list.flatMap((m) => Object.keys(m.values).map(Number))),
  )
    .filter((y) => y <= 2026)
    .sort((a, b) => b - a);
  const year = years.find((y) => String(y) === query.get("il"));
  const end = year || 2026;
  const pool = year
    ? list.filter((m) => Number.isFinite(m.values[year]))
    : list;
  const order = priority[page] || (isHome || page === catalog ? primary : []);
  const rows = [
    ...order.flatMap((code) => pool.filter((m) => m.code === code)),
    ...pool.filter((m) => !order.includes(m.code)),
  ];
  const cards = rows.slice(0, 4);
  const current = rows.find((m) => m.code === query.get("id")) || cards[0];
  const base = Number(query.get("base")) || 0;
  const searchable = (m: (typeof metrics)[number], term: string) =>
    match(
      [m.name, m.group, m.code, synonyms[m.group], tags[m.code]].join(" "),
      term,
    );
  const matched =
    page === catalog
      ? rows.filter(
          (m) => (!scope || m.group === scope) && searchable(m, filter),
        )
      : rows;
  const series = matched.map((m) => {
    const y = year || +points(m, end).at(-1)?.year!;
    return { m, y, v: m.values[y], b: base || y - 1 };
  });
  const open = (l: string, r = "") => go({ s: map, l, r }, true);
  const exportRows = () => [
    ["Göstərici", "Sahə", "İl", "Dəyər", "Vahid", "Mənbə"],
    ...matched.flatMap((m) =>
      points(m, end)
        .filter((p) => !year || +p.year === year || +p.year === base)
        .map((p) => [
          m.name,
          m.group,
          p.year,
          p.value,
          m.unit,
          source(m, +p.year),
        ]),
    ),
  ];
  return (
    <div className={dark ? "app dark" : "app"}>
      {mobile && (
        <button
          className="shade"
          aria-label="Bağla"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={mobile ? "show" : ""}>
        <button className="brand" onClick={() => go({}, true)}>
          <BrandLogo size={40} />
          AzərDash
        </button>
        <nav>
          {nav.map((n, i) => {
            const Icon = icons[i];
            return (
              <div key={n}>
                {[0, 7, nav.length - 1].includes(i) && (
                  <label>
                    {i === 0 ? "Panel" : i === 7 ? "Sahələr" : "Layihə"}
                  </label>
                )}
                <button
                  className={page === n ? "active" : ""}
                  onClick={() => go({ s: n }, true)}
                >
                  <Icon />
                  {n}
                  {n === catalog && <small>{metrics.length}</small>}
                </button>
              </div>
            );
          })}
        </nav>
        <button className="ev" onClick={() => open("charging_station")}>
          <PlugZap />
          Şarj məntəqələri
          <ChevronRight />
        </button>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Menyu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <button
            className="find"
            onClick={() => {
              toggleSearch(true);
              dialog.current?.showModal();
            }}
          >
            <Search />
            Göstərici axtar…<kbd>⌘ K</kbd>
          </button>
          <Weather c={c} open={() => go({ s: live }, true)} />
          <button
            aria-label="Tema"
            onClick={() => {
              theme(!dark);
              localStorage.theme = dark ? "light" : "dark";
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label="Linki kopyala"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                copy(true);
                setTimeout(() => copy(false), 2000);
              } catch {
                prompt("Link", location.href);
              }
            }}
          >
            {copied ? "✓" : <Link2 />}
          </button>
        </header>
        <article>
          <div className={isHome ? "title homeTitle" : "title"}>
            <div>
              <div className="country">
                <b className="mini">
                  <BrandLogo size={34} />
                  AzərDash
                </b>
                <span className="crumbs">
                  🇦🇿 &nbsp; Azərbaycan <ChevronRight />
                  {groups.includes(page) ? "Sahələr" : "Statistika"}
                </span>
              </div>
              <h1>{page}</h1>
            </div>
            {isHome && (
              <img
                className="skyline"
                src={panorama}
                width={810}
                height={270}
                alt=""
                decoding="async"
              />
            )}
            <div className="tools">
              {page !== live &&
                page !== lab &&
                page !== rates &&
                page !== map &&
                page !== sources && (
                  <>
                    <div className="year">
                      <CalendarDays />
                      <select
                        value={year || ""}
                        aria-label="İl"
                        onChange={(e) => go({ il: e.target.value, base: "" })}
                      >
                        <option value="">2026-dək · Son dəyər</option>
                        {years.map((y) => (
                          <option value={y} key={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <details>
                      <summary>
                        <Download />
                        Yüklə
                      </summary>
                      <div
                        className="popup"
                        onClick={(e) =>
                          e.currentTarget.parentElement?.removeAttribute("open")
                        }
                      >
                        <button onClick={() => download(exportRows())}>
                          CSV · Excel
                        </button>
                        <button onClick={() => download(exportRows(), true)}>
                          JSON
                        </button>
                        <button onClick={() => print()}>
                          <Printer />
                          PDF / Çap
                        </button>
                      </div>
                    </details>
                  </>
                )}
            </div>
          </div>
          <Status
            state={state}
            feed={feed}
            refresh={refresh}
            open={() => go({ s: live }, true)}
          />
          {page === live ? (
            <>
              <Current c={c} open={(s) => go({ s }, true)} />
              <Official data={data} jump={jump} />
              <Releases />
            </>
          ) : page === lab ? (
            <Lab data={data} query={query} go={go} />
          ) : page === rates ? (
            <ReportFeed.Provider value={reportFeed}>
              <Rates current={c.rates} />
            </ReportFeed.Provider>
          ) : page === map ? (
            <ReportFeed.Provider value={reportFeed}>
              <Atlas
                end={end}
                full
                initial={query.get("l") || ""}
                start={query.get("r") || ""}
                key={query.toString()}
                open={open}
              />
            </ReportFeed.Provider>
          ) : page === sources ? (
            <Sources />
          ) : !current ? (
            <section className="panel">
              <h2>Hələ seçim yoxdur</h2>
              <p>
                Göstəricilər cədvəlində ulduza toxunun. Seçimlər bu brauzerdə
                saxlanılır.
              </p>
              <button onClick={() => go({ s: catalog }, true)}>
                Göstəricilər <ArrowRight />
              </button>
            </section>
          ) : (
            <>
              {isHome && (
                <div className="quick">
                  <button onClick={() => go({ s: lab }, true)}>
                    <ChartScatter />
                    Təhlil
                  </button>
                  <button onClick={() => go({ s: cars }, true)}>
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
                  : "2026-cı il üzrə baxış · hər göstəricinin son mövcud ili qeyd olunub."}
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
                      : icons[nav.indexOf(m.group)];
                  return (
                    <button
                      key={m.code}
                      className={
                        "panel kpi " + (current === m ? "selected" : "")
                      }
                      onClick={() => {
                        go({ id: m.code });
                        if (innerWidth < 760)
                          document.querySelector(".trend")?.scrollIntoView();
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
                    go(
                      {
                        s: lab,
                        x: current.code,
                        y:
                          current.code === "SP.POP.TOTL"
                            ? "cars"
                            : "SP.POP.TOTL",
                        from: String(Math.max(1990, end - 10)),
                        to: String(end),
                      },
                      true,
                    )
                  }
                />
                {isHome || page === cars || page === "Əhali" ? (
                  <Atlas
                    key={page}
                    end={end}
                    full={false}
                    open={open}
                    initial={page === cars ? "cars" : "population"}
                    start=""
                  />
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
                    >
                      Mənbəyə bax ↗
                    </a>
                  </section>
                )}
              </div>
              {isHome && (
                <>
                  <Current compact c={c} open={(s) => go({ s }, true)} />
                  <Explore data={data} jump={jump} />
                </>
              )}
              {["Əməkhaqqı", "Sənayedə maaş"].includes(page) && (
                <Salary key={page} rows={rows} end={end} />
              )}
              {(isHome || page === cars) &&
                (!year ||
                  data.find((m) => m.code === "cars")!.values[year] !=
                    null) && (
                  <Mobility
                    data={data}
                    year={
                      year ||
                      Math.max(
                        ...Object.keys(
                          data.find((m) => m.code === "cars")!.values,
                        ).map(Number),
                      )
                    }
                    full={page === cars}
                    jump={(id) => {
                      if (page === cars) {
                        go({ id });
                        document.querySelector(".trend")?.scrollIntoView();
                      } else go({ s: cars, id }, true);
                    }}
                  />
                )}
              {page !== catalog && (
                <Heatmap
                  key={page + end}
                  rows={rows}
                  end={end}
                  select={(m) => {
                    go({ id: m.code });
                    document.querySelector(".trend")?.scrollIntoView();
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
                        onClick={() => go({ s: catalog }, true)}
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
                  {page === catalog && (
                    <div className="tools filters">
                      <input
                        type="search"
                        placeholder="Ad, peşə və ya kod"
                        value={filter}
                        onChange={(e) => filterBy(e.target.value)}
                      />
                      <select
                        aria-label="Mövzu"
                        value={scope}
                        onChange={(e) => scopeBy(e.target.value)}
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
                                    save(next);
                                    localStorage.stars = next.join(",");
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
                                    document
                                      .querySelector(".trend")
                                      ?.scrollIntoView();
                                  }}
                                >
                                  <span>
                                    {m.name}
                                    {page === catalog && (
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
                                <a href={source(m, y)} target="_blank">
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
                    <h2>Arxiv · yanvar–aprel 2026</h2>
                    <a href="https://www.stat.gov.az/news/index.php?id=6703">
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
                          {fmt(Number(annualOfficialMacro.at(-1)![k as "gdp"]))}
                        </strong>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
          <footer>
            <span>
              {[live, sources, rates, map].includes(page)
                ? "AzərDash"
                : busy
                  ? "Məlumatlar yoxlanılır…"
                  : done + " sıra mənbədən yoxlanıldı · Bakı vaxtı"}
            </span>
            <button onClick={() => go({ s: sources }, true)}>
              Müstəqil layihə · Mənbələr ↗
            </button>
          </footer>
        </article>
      </main>
      <dialog ref={dialog} onClose={() => toggleSearch(false)}>
        <div className="row">
          <input
            autoFocus
            placeholder="Göstərici və ya sahə axtar"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <button onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {q &&
          match("canlı hava külək dalğa seysmik zəlzələ xəzər proqnoz", q) && (
            <button onClick={() => go({ s: live }, true)}>Canlı məlumat</button>
          )}
        {showSearch &&
          q.trim() &&
          districts
            .filter((n) => match(n + " əhali rayon", q))
            .slice(0, 5)
            .map((n) => (
              <button key={n} onClick={() => open("population", n)}>
                <MapPinned />
                {n}
                <small>Əhali</small>
              </button>
            ))}
        {showSearch &&
          q.trim() &&
          resourceMatches(q)
            .slice(0, 6)
            .map((r) => (
              <button
                key={r.name + r.material + r.places}
                onClick={() =>
                  go(
                    { s: map, l: "resources", res: r.group, find: r.name },
                    true,
                  )
                }
              >
                <MapPinned />
                {r.name}
                <small>
                  {r.material} · {r.places.join(", ")}
                </small>
              </button>
            ))}
        {match("Şarj məntəqələri xəritə", q) && (
          <button onClick={() => open("charging_station")}>
            <MapPinned />
            Şarj məntəqələri
          </button>
        )}
        {match("Avtomobillər maşın nəqliyyat", q) && q && (
          <button onClick={() => go({ s: cars }, true)}>
            <CarFront />
            Avtomobillər
          </button>
        )}
        {showSearch &&
          data
            .filter((m) => searchable(m, q))
            .map((m) => (
              <button
                key={m.code}
                onClick={() => go({ s: m.group, id: m.code }, true)}
              >
                {m.name}
                <small>{m.group}</small>
              </button>
            ))}
        <p>Axtarış nəticələrinin sonu</p>
      </dialog>
    </div>
  );
}
function Sources() {
  return (
    <section className="panel sources">
      <h2>AzərDash haqqında</h2>
      <p>
        Data analitikası üzrə magistr dissertasiyası üçün hazırlanmış müstəqil
        layihədir. Dövlət qurumunu təmsil etmir.
      </p>
      <a href="https://data.worldbank.org/country/azerbaijan">
        Dünya Bankı · WDI ↗
      </a>
      <p>
        2000-ci ildən illik məlumatlar. İşsizlik göstəriciləri BƏT-in model
        qiymətləndirmələridir. Dollar məbləğləri cari qiymətlərlədir. Mövzu
        açıldıqda və hər 6 saatdan bir API yoxlanılır. Əlaqə olmadıqda yerli
        nüsxə qalır. Qrafikdəki tarix bazanın yenilənmə tarixidir.
      </p>
      <a href="https://www.stat.gov.az/">Dövlət Statistika Komitəsi ↗</a>
      <p>
        Əhali, səhiyyə, əmək, sənaye, investisiya, enerji, ekologiya və
        nəqliyyat üzrə 32 XLS cədvəli serverdə yoxlanılır. Son açıqlamalar
        saatda bir sorğulanır. 2021–2025 milli hesablar və 2026-cı ilin
        yanvar–aprel icmalı ayrıca arxivdir. Mənbələr arasında metodologiya və
        reviziya fərqləri mümkündür.
      </p>
      <a href="https://www.stat.gov.az/source/transport/">
        DSK · Azərbaycanda nəqliyyat ↗
      </a>
      <p>
        Avtomobil parkı, ilkin qeydiyyat və daşınmalar 7, 24–28, 30.0 və 30.3
        saylı cədvəllərdən götürülüb. DSK-nın XLS cədvəlləri layihənin
        serverində oxunur. Cavablar 6 saatadək keşdə saxlanır. Struktur
        dəyişəndə və ya sorğu alınmadıqda saxlanmış nüsxə istifadə edilir.
        İqtisadi rayonların bölgüsü 2014-cü ildən ölkə cəmi ilə tutuşdurulub.
      </p>
      <a href="https://www.stat.gov.az/source/labour/">Əmək bazarı</a> ·{" "}
      <a href="https://www.stat.gov.az/source/industry/">Sənaye</a> ·{" "}
      <a href="https://www.stat.gov.az/source/construction/">İnvestisiyalar</a>{" "}
      · <a href="https://www.stat.gov.az/source/demoqraphy/">Əhali</a>
      <p>
        DSK əhali sayını əsasən ilin əvvəlinə, siyahıyaalma illərində isə
        müvafiq siyahıyaalma tarixinə göstərir. Dünya Bankı ilin ortasına olan
        qiymətləndirmə verir. Maaşlar fəaliyyət sahəsi üzrə nominal orta
        göstəricilərdir. Cədvəllərin qeydləri üçün mənbə keçidinə baxın.
      </p>
      <a href="https://www.stat.gov.az/source/demoqraphy/az/001_23.xls">
        Rayonlar üzrə əhali · DSK 1.23 ↗
      </a>
      <p>
        Əhali xəritəsində 1 yanvar üzrə dəqiq say, ölkə icmalında DSK 1.4–6
        cədvəlindən min nəfər dəqiqliyində göstərici verilir. 2026-cı ilin
        sahələri DSK 1.15 cədvəlindəndir. Təbii sərvətlər kataloqu hər qeyd üçün
        istinad verir və dövlət balansının tam siyahısı deyil.
      </p>
      <a href="https://www.openstreetmap.org/copyright">
        © OpenStreetMap iştirakçıları · ODbL ↗
      </a>
      <p>
        Geofabrik Azərbaycan çıxarışı. Sahil xətti Natural Earth məlumatı ilə
        dəqiqləşdirilib. Bakı konturu ətraf rayonlarla tamamlanıb.
        Sadələşdirilmiş sərhədlər illər üzrə sabit saxlanılır. Obyektin ilk
        koordinatı üzrə bölgü təxminidir.{" "}
        <a href="/map.json">Törəmə baza (ODbL)</a>
      </p>
      <a href="https://www.cbar.az/">Mərkəzi Bank ↗</a>
      <p>
        Valyuta məzənnələri seçilən tarix üzrə sorğulanır. Qeyri-iş günlərində
        son qüvvədə olan bülleten göstərilə bilər. Nominalı 100 olan valyutalar
        bir vahidə çevrilir. Müqayisə bülletenlərdəki faktiki tarixlərə
        əsaslanır.
      </p>
      <a href="https://open-meteo.com/">Open-Meteo ↗</a>
      <p>
        Hava modeli 15, dalğa modeli 30, hava keyfiyyəti (CAMS) 60 dəqiqədən bir
        sorğulanır. USGS-in son həftə üzrə zəlzələ bülleteni 15 dəqiqədən bir
        yoxlanılır. Məkan icazəsi yalnız “Yaxınımda” seçimi üçün istifadə
        edilir.
      </p>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<Root />);
