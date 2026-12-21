import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Download,
  Link2,
  Menu,
  Moon,
  PlugZap,
  Printer,
  Search,
  Sun,
} from "lucide-react";
import { BrandLogo } from "../components/brand/BrandLogo";
import panorama from "../art/baku.webp";
import { metrics, groups, points, download, source, type Metric } from "../model";
import { Status, useWorld } from "../live";
import { Weather, Current, useConditions, Releases } from "../Current";
import { Official } from "../Explore";
import { ReportFeed, type FeedSummary } from "../feeds";
import { Sources } from "../pages/Sources";
import { ErrorBoundary } from "../shared/ErrorBoundary";
import { CURRENT_YEAR } from "../shared/time";
import { read, write } from "../shared/storage";
import {
  CARS,
  PAGES,
  groupIcon,
  legacyRoute,
  pathFor,
  titleOf,
  type PageId,
  type Route,
} from "./pages";
import { useNavigation } from "./navigation";
import { Indicators } from "./Indicators";
import { SearchDialog, searchable } from "./SearchDialog";

// Heavy pages load on first visit: the map data (~480 KB) and the analysis tools stay out of the first paint.
const Lab = lazy(() => import("../Lab").then((m) => ({ default: m.Lab })));
const Rates = lazy(() => import("../Rates").then((m) => ({ default: m.Rates })));
const Atlas = lazy(() => import("../Atlas").then((m) => ({ default: m.Atlas })));
const Tools = lazy(() => import("../pages/Tools").then((m) => ({ default: m.Tools })));

/** Sidebar order. "Sahələr" (statistics groups) sit between the panel pages and "Mənbələr". */
const PANEL: PageId[] = [
  "home", "live", "lab", "catalog", "map", "saved", "rates", "tools",
];
const PRIMARY = ["pop2", "NY.GDP.MKTP.CD", "SL.UEM.TOTL.ZS", "FP.CPI.TOTL.ZG"];
const HOME_CODES = [
  ...PRIMARY,
  "SP.POP.TOTL",
  "SP.URB.TOTL.IN.ZS",
  "NY.GDP.PCAP.CD",
  "IT.NET.USER.ZS",
  "SP.DYN.LE00.IN",
  "NE.EXP.GNFS.CD",
];
const PRIORITY: Record<string, string[]> = {
  Səhiyyə: ["doctor6", "health9", "health7", "health10"],
  Enerji: ["power4", "power21", "power14", "renew15"],
  Ekologiya: ["emission5", "water17", "waste6", "park11"],
  Əhali: ["pop2", "pop5", "pop6", "SP.POP.TOTL"],
};
/** Pages without the year picker and export menu. */
const NO_TOOLS: (PageId | "group")[] = ["live", "lab", "rates", "map", "sources", "tools"];

type Theme = "light" | "dark";
function initialTheme(): Theme {
  const stored = read("theme");
  if (stored === "light" || stored === "dark") return stored;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function App({ refresh }: { refresh: () => void }) {
  const c = useConditions();
  const [feed, reportFeed] = useState<FeedSummary>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [stars, saveStars] = useState<string[]>(
    () => read("stars")?.split(",").filter(Boolean) ?? [],
  );
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState("");
  const [scope, setScope] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const exportMenu = useRef<HTMLDetailsElement>(null);

  const afterNavigate = useCallback((top: boolean) => {
    exportMenu.current?.removeAttribute("open");
    setMenuOpen(false);
    dialog.current?.close();
    if (top) {
      setSearchText("");
      setFilter("");
      setScope("");
    }
  }, []);
  const { route, query, navigate } = useNavigation(afterNavigate);
  const toRoute = (r: Route, params: Record<string, string> = {}) =>
    navigate(params, { route: r, top: true });
  const toPage = (page: PageId) => toRoute({ page });
  const toGroup = (group: string, params?: Record<string, string>) =>
    toRoute({ page: "group", group }, params);
  const openLabel = (label: string) => toRoute(legacyRoute(label) ?? { page: "home" });
  const open = (l: string, r = "") => toRoute({ page: "map" }, { l, r });
  const jump = (m: Metric) => toGroup(m.group, { id: m.code });

  function openSearch() {
    setSearchOpen(true);
    dialog.current?.showModal();
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const id = route.page;
  const page = titleOf(route);
  const isHome = id === "home";
  useEffect(() => {
    document.title = isHome ? "AzərDash · Azərbaycan statistikası" : page + " · AzərDash";
  }, [page, isHome]);

  const state = useWorld(
    page,
    stars,
    query.get("x") || "cars",
    query.get("y") || "SP.POP.TOTL",
  );
  const { data, done, busy } = state;
  const byCode = new Map(data.map((m) => [m.code, m]));
  const list =
    id === "home"
      ? HOME_CODES.flatMap((code) => byCode.get(code) ?? [])
      : id === "saved"
        ? data.filter((m) => stars.includes(m.code))
        : id === "group"
          ? data.filter((m) => m.group === page)
          : data;
  const years = Array.from(
    new Set(list.flatMap((m) => Object.keys(m.values).map(Number))),
  )
    .filter((y) => y <= CURRENT_YEAR)
    .sort((a, b) => b - a);
  const year = years.find((y) => String(y) === query.get("il"));
  const end = year || CURRENT_YEAR;
  const pool = year ? list.filter((m) => Number.isFinite(m.values[year])) : list;
  const order = PRIORITY[page] || (isHome || id === "catalog" ? PRIMARY : []);
  const rows = [
    ...order.flatMap((code) => pool.filter((m) => m.code === code)),
    ...pool.filter((m) => !order.includes(m.code)),
  ];
  const cards = rows.slice(0, 4);
  const current = rows.find((m) => m.code === query.get("id")) || cards[0];
  const base = Number(query.get("base")) || 0;
  const matched =
    id === "catalog"
      ? rows.filter((m) => (!scope || m.group === scope) && searchable(m, filter))
      : rows;
  const series = matched.map((m) => {
    const y = year || Number(points(m, end).at(-1)?.year);
    return { m, y, v: m.values[y], b: base || y - 1 };
  });
  const exportRows = () => [
    ["Göstərici", "Sahə", "İl", "Dəyər", "Vahid", "Mənbə"],
    ...matched.flatMap((m) =>
      points(m, end)
        .filter((p) => !year || +p.year === year || +p.year === base)
        .map((p) => [m.name, m.group, p.year, p.value, m.unit, source(m, +p.year)]),
    ),
  ];
  const setStars = (next: string[]) => {
    saveStars(next);
    write("stars", next.join(","));
  };
  const navItem = (r: Route, label: string, Icon: typeof Search, count?: number) => {
    const active = pathFor(r) === pathFor(route);
    return (
      <a
        key={label}
        href={pathFor(r)}
        className={active ? "active" : ""}
        aria-current={active ? "page" : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          toRoute(r);
        }}
      >
        <Icon aria-hidden />
        {label}
        {count != null && <small>{count}</small>}
      </a>
    );
  };

  const body =
    id === "live" ? (
      <>
        <Current c={c} open={openLabel} />
        <Official data={data} jump={jump} />
        <Releases />
      </>
    ) : id === "lab" ? (
      <Lab data={data} query={query} go={(v: Record<string, string>) => navigate(v)} />
    ) : id === "rates" ? (
      <ReportFeed.Provider value={reportFeed}>
        <Rates current={c.rates} />
      </ReportFeed.Provider>
    ) : id === "map" ? (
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
    ) : id === "sources" ? (
      <Sources />
    ) : id === "tools" ? (
      <Tools data={data} />
    ) : !current ? (
      <section className="panel">
        <h2>Hələ seçim yoxdur</h2>
        <p>Göstəricilər cədvəlində ulduza toxunun. Seçimlər bu brauzerdə saxlanılır.</p>
        <button onClick={() => toPage("catalog")}>
          Göstəricilər <ArrowRight />
        </button>
      </section>
    ) : (
      <Indicators
        {...{
          page, isHome, data, year, years, end, rows, cards, current, base,
          matched, series, stars, setStars, filter, setFilter, scope, setScope,
          c, navigate, toPage, toGroup, openLabel, open, jump,
        }}
      />
    );

  return (
    <div className={theme === "dark" ? "app dark" : "app"}>
      <a className="skip" href="#main">
        Məzmuna keç
      </a>
      {menuOpen && (
        <button className="shade" aria-label="Menyunu bağla" onClick={() => setMenuOpen(false)} />
      )}
      <aside className={menuOpen ? "show" : ""}>
        <a
          className="brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            toPage("home");
          }}
        >
          <BrandLogo size={40} />
          AzərDash
        </a>
        <nav aria-label="Bölmələr">
          <label>Panel</label>
          {PANEL.map((p) =>
            navItem({ page: p }, PAGES[p].label, PAGES[p].icon,
              p === "catalog" ? metrics.length : undefined),
          )}
          <label>Sahələr</label>
          {groups.map((g) => navItem({ page: "group", group: g }, g, groupIcon(g)))}
          <label>Layihə</label>
          {navItem({ page: "sources" }, PAGES.sources.label, PAGES.sources.icon)}
        </nav>
        <button className="ev" onClick={() => open("charging_station")}>
          <PlugZap aria-hidden />
          Şarj məntəqələri
          <ChevronRight aria-hidden />
        </button>
      </aside>
      <main id="main" tabIndex={-1}>
        <header>
          <button
            className="mobile"
            aria-label="Menyu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>
          <button className="find" onClick={openSearch} aria-keyshortcuts="Control+K Meta+K">
            <Search aria-hidden />
            Göstərici axtar…<kbd>⌘ K</kbd>
          </button>
          <Weather c={c} open={() => toPage("live")} />
          <button
            aria-label={theme === "dark" ? "İşıqlı tema" : "Tünd tema"}
            onClick={() => {
              const next = theme === "dark" ? "light" : "dark";
              setTheme(next);
              write("theme", next);
            }}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label="Linki kopyala"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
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
                  🇦🇿 &nbsp; Azərbaycan <ChevronRight aria-hidden />
                  {id === "group" ? "Sahələr" : "Statistika"}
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
              {!NO_TOOLS.includes(id) && (
                <>
                  <div className="year">
                    <CalendarDays aria-hidden />
                    <select
                      value={year || ""}
                      aria-label="İl"
                      onChange={(e) => navigate({ il: e.target.value, base: "" })}
                    >
                      <option value="">{CURRENT_YEAR}-dək · Son dəyər</option>
                      {years.map((y) => (
                        <option value={y} key={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <details ref={exportMenu}>
                    <summary>
                      <Download aria-hidden />
                      Yüklə
                    </summary>
                    <div
                      className="popup"
                      onClick={() => exportMenu.current?.removeAttribute("open")}
                    >
                      <button onClick={() => download(exportRows())}>CSV · Excel</button>
                      <button onClick={() => download(exportRows(), true)}>JSON</button>
                      <button onClick={() => print()}>
                        <Printer aria-hidden />
                        PDF / Çap
                      </button>
                    </div>
                  </details>
                </>
              )}
            </div>
          </div>
          <Status state={state} feed={feed} refresh={refresh} open={() => toPage("live")} />
          <ErrorBoundary name={page} key={pathFor(route)}>
            <Suspense fallback={<section className="panel">Yüklənir…</section>}>
              {body}
            </Suspense>
          </ErrorBoundary>
          <footer>
            <span>
              {NO_TOOLS.includes(id) && id !== "lab"
                ? "AzərDash"
                : busy
                  ? "Məlumatlar yoxlanılır…"
                  : done + " sıra mənbədən yoxlanıldı · Bakı vaxtı"}
            </span>
            <button onClick={() => toPage("sources")}>Müstəqil layihə · Mənbələr ↗</button>
          </footer>
        </article>
      </main>
      <SearchDialog
        dialog={dialog}
        data={data}
        open={searchOpen}
        query={searchText}
        setQuery={setSearchText}
        onClose={() => setSearchOpen(false)}
        onLive={() => toPage("live")}
        onCars={() => toGroup(CARS)}
        onMetric={jump}
        onPlace={(layer, place) => open(layer, place)}
        onResource={(group, name) =>
          toRoute({ page: "map" }, { l: "resources", res: group, find: name })
        }
      />
    </div>
  );
}
