import { t } from "./i18n";
import { useRefreshQuota } from "./refresh";
import { useState, useEffect } from "react";
import { metrics, Metric } from "./model";
import { useFeed, workbook, clock, FeedSummary } from "./feeds";
import { RefreshCw, Radio, Database } from "lucide-react";

const home = [
  "SP.POP.TOTL",
  "NY.GDP.MKTP.CD",
  "SL.UEM.TOTL.ZS",
  "FP.CPI.TOTL.ZG",
  "SP.URB.TOTL.IN.ZS",
  "NY.GDP.PCAP.CD",
  "IT.NET.USER.ZS",
  "SP.DYN.LE00.IN",
  "NE.EXP.GNFS.CD",
  "pop2",
  "salary7",
  "plant4",
  "az016_1_36",
  "az018_1_9",
  "cap2",
  "work11",
  "az021_1_4",
];
async function world(m: Metric, signal: AbortSignal) {
  const res = await fetch(
    "https://api.worldbank.org/v2/country/AZE/indicator/" +
      m.code +
      "?format=json&per_page=100",
    { signal, cache: "no-store" },
  );
  if (!res.ok) throw Error();
  const [meta, rows] = await res.json();
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(meta?.lastupdated) ||
    meta.lastupdated < m.updated ||
    !Array.isArray(rows)
  )
    throw Error();
  const values: Metric["values"] = {};
  for (const r of rows)
    if (
      r.indicator?.id === m.code &&
      r.countryiso3code === "AZE" &&
      Number(r.date) >= 2000 &&
      Number(r.date) <= new Date().getFullYear() &&
      Number.isFinite(r.value)
    )
      values[r.date] = r.value;
  return { ...m, values, updated: meta.lastupdated, checked: Date.now() };
}
function usable(m: Metric, values: Metric["values"]) {
  return (
    values &&
    Object.keys(m.values).every((year) => Number.isFinite(values[+year])) &&
    Object.values(values).every(Number.isFinite)
  );
}
/** World Bank codes are fetched through /api/wdi in batches, so a page costs one cached request. */
const BATCH = 25;
const WDI = "wdi:";
async function worldBatch(codes: string[], signal: AbortSignal) {
  const res = await fetch("/api/wdi?codes=" + codes.map(encodeURIComponent).join(","), {
    signal,
  });
  if (!res.ok) throw Error();
  const body = await res.json();
  if (!Number.isFinite(body.checked) || typeof body.series !== "object") throw Error();
  const out: Metric[] = [];
  for (const code of codes) {
    const m = metrics.find((x) => x.code === code);
    const hit = body.series[code];
    if (!m || !hit || !/^\d{4}-\d{2}-\d{2}$/.test(hit.updated) || hit.updated < m.updated)
      continue;
    const values: Metric["values"] = {};
    for (const [year, value] of Object.entries(hit.values ?? {}))
      if (Number.isFinite(value)) values[+year] = value as number;
    out.push({ ...m, values, updated: hit.updated, checked: body.checked });
  }
  return out;
}
export function useWorld(page: string, stars: string[], x: string, y: string) {
  const [data, set] = useState(metrics);
  const [received, setReceived] = useState<Record<string, number>>({});
  const selected = metrics.filter(
    (m) =>
      m.group === page ||
      page === "Göstəricilər" ||
      (page === "Təhlil" && [x, y].includes(m.code)) ||
      (page === "Seçilmişlər" && stars.includes(m.code)) ||
      (page === "Ümumi baxış" &&
        (home.includes(m.code) || m.group === "Avtomobillər")) ||
      (page === "Kalkulyatorlar" && m.code === "FP.CPI.TOTL.ZG") ||
      (page === "Canlı məlumat" &&
        home.includes(m.code) &&
        m.updated === "DSK"),
  );
  const tables = Array.from(
    new Set(selected.filter((m) => m.table).map((m) => m.table!)),
  );
  const worldCodes = selected
    .filter((m) => !m.table && m.updated !== "DSK")
    .map((m) => m.code);
  const jobs = [
    ...tables,
    ...Array.from({ length: Math.ceil(worldCodes.length / BATCH) }, (_, i) =>
      WDI + worldCodes.slice(i * BATCH, (i + 1) * BATCH).join(","),
    ),
  ];
  const sync = useFeed(
    jobs.join("|"),
    360,
    async (signal) => {
      const pending = [...jobs];
      const loaded: Metric[] = [];
      let lastFlush = 0;
      let buffer: Metric[] = [];
      function flush() {
        const chunk = buffer;
        buffer = [];
        lastFlush = Date.now();
        if (chunk.length && !signal.aborted) {
          const stamp = Date.now();
          setReceived((old) => ({
            ...old,
            ...Object.fromEntries(chunk.map((m) => [m.code, stamp])),
          }));
          set((old) =>
            old.map((m) => chunk.find((c) => c.code === m.code) ?? m),
          );
        }
      }
      async function worker() {
        while (pending.length && !signal.aborted) {
          const key = pending.shift()!;
          if (key.startsWith(WDI)) {
            const codes = key.slice(WDI.length).split(",");
            let changes: Metric[] = [];
            try {
              const task = AbortSignal.any([signal, AbortSignal.timeout(20000)]);
              changes = (await worldBatch(codes, task)).filter((m) =>
                usable(metrics.find((x) => x.code === m.code)!, m.values),
              );
            } catch {
              /* Server proxy unavailable (e.g. static preview): fall back below. */
            }
            if (signal.aborted) return;
            const got = new Set(changes.map((m) => m.code));
            // Anything the proxy could not deliver is fetched directly, one by one.
            pending.push(...codes.filter((c) => !got.has(c)).map((c) => "direct:" + c));
            loaded.push(...changes);
            buffer.push(...changes);
            if (Date.now() - lastFlush > 500) flush();
            continue;
          }
          const lookup = key.startsWith("direct:") ? key.slice(7) : key;
          const members = metrics.filter((m) => (m.table || m.code) === lookup);
          try {
            const task = AbortSignal.any([
              signal,
              AbortSignal.timeout(key.includes("/") ? 18000 : 10000),
            ]);
            const changes: Metric[] = [];
            if (members[0].table) {
              const response = await workbook(key, task);
              for (const m of members) {
                const values = response.series[m.code];
                if (usable(m, values))
                  changes.push({ ...m, values, checked: response.checked });
              }
            } else {
              const m = await world(members[0], task);
              if (usable(m, m.values)) changes.push(m);
            }
            if (signal.aborted) return;
            loaded.push(...changes);
            buffer.push(...changes);
            if (Date.now() - lastFlush > 500) flush();
          } catch {
            /* Keep last successfully parsed values. */
          }
        }
      }
      await Promise.all(Array.from({ length: 4 }, worker));
      flush();
      return { codes: loaded.map((m) => m.code) };
    },
    180000,
  );
  const covered = selected.filter((m) => m.table || m.updated !== "DSK");
  const done = covered.filter((m) => sync.value?.codes.includes(m.code)).length;
  return {
    data,
    done,
    total: covered.length,
    busy: jobs.length > 0 && sync.busy,
    checked: sync.checked,
    updated: Math.max(0, ...selected.map((m) => received[m.code] || 0)),
    staticCount: selected.length - covered.length,
  };
}

export function Status({
  feed,
  state,
  refresh,
  open,
}: {
  state: ReturnType<typeof useWorld>;
  feed?: FeedSummary;
  refresh: () => void;
  open: () => void;
}) {
  const quota = useRefreshQuota(refresh);
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const { done, total, checked, staticCount } = state;
  const busy = state.busy || feed?.busy;
  const updated = feed?.checked || state.updated;
  const connected = feed
    ? !feed.failed && !!feed.checked
    : done === total && done > 0;
  const status = !online
    ? t("İnternet bağlantısı yoxdur")
    : busy
      ? t("Yoxlanılır…")
      : feed
        ? connected
          ? t("Serverə qoşulub")
          : t("Ehtiyat nüsxə")
        : !total
          ? staticCount
            ? t("Yerli nüsxə")
            : t("Mənbə statusu")
          : done === total
            ? t("Serverə qoşulub")
            : done
              ? t("Qismən yeniləndi")
              : t("Ehtiyat nüsxə");
  return (
    <div className="syncbar">
      <button
        className={
          "signal " + (online && connected && !busy ? "connected" : "")
        }
        onClick={open}
      >
        {total ? <Radio /> : <Database />}
        {status}
        {total > 0 && !busy ? " · " + t("{done}/{total} göstərici", { done, total }) : ""}
      </button>
      <small className="syncTime" role="status">
        {quota.last && (
          <span>{t("Əl ilə yeniləmə")} · {clock(quota.last)} ({t("Bakı vaxtı")})</span>
        )}
        {updated > 0 ? (
          <span>{t("Son yeniləmə")} · {clock(updated)} ({t("Bakı vaxtı")})</span>
        ) : checked && total ? (
          <span>{t("Son yoxlama")} · {clock(checked)} ({t("Bakı vaxtı")})</span>
        ) : (
          !quota.last && (
            <span>
              {total ? t("İllik göstəricilər") : t("Mənbə tarixi bölmənin içində göstərilir")}
            </span>
          )
        )}
      </small>
      <button
        className="refresh"
        onClick={quota.request}
        disabled={busy || !quota.remaining || !online}
        title={t("10 dəqiqədə ən çox 5 əl ilə yeniləmə (bütün bölmələr üçün)")}
        aria-label={t("Yenilə")}
      >
        <RefreshCw />
        {quota.remaining
          ? t("Yenilə") + " · " + quota.remaining + "/5"
          : t("Gözləyin") + " · " + quota.wait}
      </button>
      {!quota.remaining && (
        <small>
          {t("10 dəqiqə ərzində 5 yeniləmə limiti dolub. Avtomatik yoxlamalar davam edir.")}
        </small>
      )}
    </div>
  );
}
