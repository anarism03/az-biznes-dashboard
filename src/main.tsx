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
import { Weather, useWorld } from "./live";
import { annualOfficialMacro } from "./data/local";
import "@fontsource-variable/onest";
import "./index.css";
const lab = "Təhlil",
  cars = "Avtomobillər",
  rates = "Məzənnələr",
  home = "Ümumi baxış",
  catalog = "Göstəricilər",
  map = "Xəritə",
  saved = "Seçilmişlər",
  sources = "Mənbələr";
const nav = [home, lab, catalog, map, saved, rates, ...groups, sources];
const icons = [
  LayoutDashboard,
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
  Landmark,
  Database,
];
const primary = [
  "SP.POP.TOTL",
  "NY.GDP.MKTP.CD",
  "SL.UEM.TOTL.ZS",
  "FP.CPI.TOTL.ZG",
];
const match = (s: string, q: string) =>
  s.toLocaleLowerCase("az").includes(q.trim().toLocaleLowerCase("az"));
function App() {
  const [query, set] = useState(new URLSearchParams(location.search)),
    [mobile, toggle] = useState(false),
    [dark, theme] = useState(localStorage.theme === "dark"),
    [q, search] = useState(""),
    [stars, save] = useState<string[]>(
      localStorage.stars?.split(",").filter(Boolean) || [],
    ),
    [copied, copy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function go(changes: Record<string, string>, top = false) {
    document.querySelector("details")?.removeAttribute("open");
    const next = top ? new URLSearchParams() : new URLSearchParams(query);
    if (top && query.has("il")) next.set("il", query.get("il")!);
    for (const [k, v] of Object.entries(changes))
      v ? next.set(k, v) : next.delete(k);
    history.pushState(null, "", "/?" + next);
    set(next);
    toggle(false);
    dialog.current?.close();
    if (top) {
      window.scrollTo(0, 0);
      search("");
    }
  }
  useEffect(() => {
    const pop = () => set(new URLSearchParams(location.search));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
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
  const { data, busy, done } = useWorld(
    page,
    stars,
    query.get("x") || "cars",
    query.get("y") || "SP.POP.TOTL",
  );
  const list =
    page === saved
      ? data.filter((m) => stars.includes(m.code))
      : groups.includes(page)
        ? data.filter((m) => m.group === page)
        : data;
  const cards = isHome
    ? primary.map((c) => data.find((m) => m.code === c)!)
    : page === catalog
      ? [...list.filter((m) => primary.includes(m.code))]
      : list.slice(0, 4);
  const current = list.find((m) => m.code === query.get("id")) || cards[0];
  const latest = Math.max(
    ...data.flatMap((m) => Object.keys(m.values).map(Number)),
  );
  const years = Array.from(
    {
      length:
        latest -
        (page === cars || page === catalog || page === saved ? 1989 : 1999),
    },
    (_, i) => latest - i,
  );
  const year = years.find((y) => String(y) === query.get("il")),
    end = year || latest;
  const rows = isHome
    ? [
        ...cards,
        ...data.filter((m) =>
          [
            "SP.URB.TOTL.IN.ZS",
            "NY.GDP.PCAP.CD",
            "IT.NET.USER.ZS",
            "SP.DYN.LE00.IN",
            "NE.EXP.GNFS.CD",
          ].includes(m.code),
        ),
      ]
    : list;
  const base = Number(query.get("base")) || 0;
  const series = rows.map((m) => {
    const y = year || +points(m, end).at(-1)?.year!;
    return { m, y, v: m.values[y], b: base || y - 1 };
  });
  const open = (l: string, r = "") => go({ s: map, l, r }, true);
  const exportRows = () => [
    ["Göstərici", "Sahə", "İl", "Dəyər", "Vahid", "Mənbə"],
    ...rows.flatMap((m) =>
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
                {[0, 6, nav.length - 1].includes(i) && (
                  <label>
                    {i === 0 ? "Panel" : i === 6 ? "Sahələr" : "Layihə"}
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
          <button className="find" onClick={() => dialog.current?.showModal()}>
            <Search />
            Göstərici axtar…<kbd>⌘ K</kbd>
          </button>
          <Weather />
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
          <div className="title">
            <div>
              <div className="country">
                <b className="mini">
                  <BrandLogo size={34} />
                  AzərDash ·{" "}
                </b>
                🇦🇿 &nbsp; Azərbaycan <ChevronRight />{" "}
                {groups.includes(page) ? "Sahələr" : "Statistika"}
              </div>
              <h1>{page}</h1>
            </div>
            <div className="tools">
              {page !== lab &&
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
                        <option value="">Son məlumat</option>
                        {years.map((y) => (
                          <option key={y}>{y}</option>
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
          {page === lab ? (
            <Lab data={data} query={query} go={go} />
          ) : page === rates ? (
            <Rates />
          ) : page === map ? (
            <Atlas
              end={end}
              full
              initial={query.get("l") || ""}
              start={query.get("r") || ""}
              key={query.toString()}
              open={open}
            />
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
                  <button onClick={() => open("cars")}>
                    <Map />
                    Xəritə
                  </button>
                </div>
              )}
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
                        {isHome && i === 1 ? "ÜDM" : m.name}
                      </div>
                      <strong>
                        {v == null
                          ? "—"
                          : m.code === primary[0]
                            ? fmt(v)
                            : amount(v, m.unit)}
                      </strong>
                      <div className="bottom">
                        <em className={d.startsWith("-") ? "down" : ""}>
                          {d.replace("+", "↗ ").replace("-", "↘ ")}
                        </em>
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
                {isHome || page === cars ? (
                  <Atlas
                    end={end}
                    full={false}
                    open={open}
                    initial=""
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
              {(isHome || page === cars) && (
                <Mobility
                  data={data}
                  year={year || 2025}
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
                                  {m.name}
                                </button>
                              </div>
                            </td>
                            <td>{y}</td>
                            <td>{v == null ? "—" : fmt(v) + " " + m.unit}</td>
                            <td>{diff(m, y, b)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p>
                    Faiz göstəricilərində fərq faiz bəndi ilə verilir. “—”
                    məlumat və ya uyğun müqayisə olmadığını bildirir.
                  </p>
                </section>
                {isHome && <Sectors key={end} end={end} />}
              </div>
              {(isHome || page === "Milli hesablar") && (
                <section className="panel">
                  <div className="row">
                    <h2>Cari dövr · yanvar–aprel 2026</h2>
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
              {[sources, rates, map].includes(page)
                ? "AzərDash"
                : busy
                  ? "Məlumatlar yoxlanılır…"
                  : done + " sıra API-dən yeniləndi · qalanları yerli nüsxə"}
            </span>
            <button onClick={() => go({ s: sources }, true)}>
              Müstəqil layihə · Mənbələr ↗
            </button>
          </footer>
        </article>
      </main>
      <dialog ref={dialog}>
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
        {data
          .filter((m) => match(m.name + " " + m.group + " " + m.code, q))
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
        Layihənin əvvəlki versiyasından 2021–2025 milli hesablar və 2026-cı ilin
        yanvar–aprel icmalı. Əl ilə yenilənir. Mənbələr arasında metodologiya və
        reviziya fərqləri mümkündür.
      </p>
      <a href="https://www.stat.gov.az/source/transport/">
        DSK · Azərbaycanda nəqliyyat ↗
      </a>
      <p>
        Avtomobil parkı, ilkin qeydiyyat və daşınmalar 7, 24–28, 30.0 və 30.3
        saylı cədvəllərdən götürülüb. Tarixli nüsxələr əl ilə yenilənir.
        İqtisadi rayonların bölgüsü 2014-cü ildən ölkə cəmi ilə tutuşdurulub.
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
        son qüvvədə olan bülleten göstərilə bilər.
      </p>
      <a href="https://open-meteo.com/">Open-Meteo ↗</a>
      <p>
        Hava modeli 15 dəqiqədən bir sorğulanır. Məkan icazəsi yalnız
        “Yaxınımda” seçimi üçün istifadə edilir.
      </p>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
