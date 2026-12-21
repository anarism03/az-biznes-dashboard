import { useState, useEffect } from "react";
import { metrics, Metric } from "./model";
import { useFeed, workbook, clock } from "./feeds";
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
export function useWorld(page: string, stars: string[], x: string, y: string) {
  const [data, set] = useState(metrics);
  const selected = metrics.filter(
    (m) =>
      m.group === page ||
      page === "Göstəricilər" ||
      (page === "Təhlil" && [x, y].includes(m.code)) ||
      (page === "Seçilmişlər" && stars.includes(m.code)) ||
      (page === "Ümumi baxış" &&
        (home.includes(m.code) || m.group === "Avtomobillər")) ||
      (page === "Canlı məlumat" &&
        home.includes(m.code) &&
        m.updated === "DSK"),
  );
  const jobs = Array.from(
    new Set(
      selected
        .filter((m) => m.updated !== "DSK" || m.table)
        .map((m) => m.table || m.code),
    ),
  );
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
        if (chunk.length && !signal.aborted)
          set((old) =>
            old.map((m) => chunk.find((c) => c.code === m.code) ?? m),
          );
      }
      async function worker() {
        while (pending.length && !signal.aborted) {
          const key = pending.shift()!;
          const members = metrics.filter((m) => (m.table || m.code) === key);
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
    updated: Math.max(
      0,
      ...data
        .filter((m) => selected.some((s) => s.code === m.code))
        .map((m) => m.checked || 0),
    ),
    staticCount: selected.length - covered.length,
  };
}

export function Status({
  state,
  refresh,
  open,
}: {
  state: ReturnType<typeof useWorld>;
  refresh: () => void;
  open: () => void;
}) {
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
  const { done, total, busy, checked, staticCount } = state;
  const status = !online
    ? "Şəbəkə yoxdur"
    : busy
      ? "Yoxlanılır…"
      : !total
        ? staticCount
          ? "Yerli nüsxə"
          : "Mənbə statusu"
        : done === total
          ? "Serverə qoşulub"
          : done
            ? "Qismən yeniləndi"
            : "Ehtiyat nüsxə";
  return (
    <div className="syncbar">
      <button
        className={
          "signal " +
          (online && done === total && done > 0 && !busy ? "connected" : "")
        }
        onClick={open}
      >
        {total ? <Radio /> : <Database />}
        {status}
        {total > 0 && !busy ? " · " + done + "/" + total + " illik sıra" : ""}
      </button>
      <small>
        {checked && total
          ? (state.updated
              ? "Son yeniləmə · " + clock(state.updated) + " · "
              : "") +
            "Son yoxlama · " +
            clock(checked) +
            " (Bakı)"
          : total
            ? "İllik göstəricilər"
            : "Tarix və mənbə hər bölmədə göstərilir"}
      </small>
      <button
        className="refresh"
        onClick={refresh}
        disabled={busy}
        aria-label="Yenilə"
      >
        <RefreshCw />
        Yenilə
      </button>
    </div>
  );
}
