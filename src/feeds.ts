import { locale, t } from "./i18n";
import { createContext, useContext, useEffect, useState } from "react";
export const Reload = createContext(0);
export const clock = (t: number) =>
  new Date(t).toLocaleString(locale(), {
    timeZone: "Asia/Baku",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
export type Snapshot<T> = {
  key: string;
  value?: T;
  checked?: number;
  busy: boolean;
  failed: boolean;
};
export function useFeed<T>(
  key: string,
  minutes: number,
  load: (signal: AbortSignal) => Promise<T>,
  timeout = 24000,
) {
  const reload = useContext(Reload);
  const [state, set] = useState<Snapshot<T>>({
    key,
    busy: true,
    failed: false,
  });
  useEffect(() => {
    if (!key) return;
    const control = new AbortController();
    let running = false;
    async function run() {
      if (running || control.signal.aborted) return;
      running = true;
      set((old) => ({
        ...(old.key === key ? old : {}),
        key,
        busy: true,
        failed: false,
      }));
      try {
        const value = await load(
          AbortSignal.any([control.signal, AbortSignal.timeout(timeout)]),
        );
        if (!control.signal.aborted)
          set({ key, value, checked: Date.now(), busy: false, failed: false });
      } catch {
        if (!control.signal.aborted)
          set((old) => ({ ...old, busy: false, failed: true }));
      } finally {
        running = false;
      }
    }
    run();
    const timer = setInterval(run, minutes * 60000);
    window.addEventListener("online", run);
    return () => {
      control.abort();
      clearInterval(timer);
      window.removeEventListener("online", run);
    };
  }, [key, minutes, reload]);
  return state.key === key ? state : { key, busy: true, failed: false };
}
export function label<T>(state: Snapshot<T>, time = state.checked) {
  const status = state.busy
    ? t("Yoxlanılır…")
    : state.failed
      ? state.value
        ? t("Son uğurlu nüsxə")
        : t("Bağlantı alınmadı")
      : t("Qoşulub");
  return status + (time ? " · " + clock(time) : "");
}
export type Workbook = {
  checked: number;
  table: string;
  series: Record<string, Record<number, number>>;
};
export async function workbook(
  table: string,
  signal: AbortSignal,
): Promise<Workbook> {
  const response = await fetch(
    "/api/series?table=" + encodeURIComponent(table),
    { signal, cache: "no-store" },
  );
  if (!response.ok) throw Error();
  const json = await response.json();
  if (
    json.table !== table ||
    !json.series ||
    !Number.isFinite(json.checked) ||
    Math.abs(Date.now() - json.checked) > 7 * 3600000
  )
    throw Error();
  return json;
}
export function useSheet(table: string) {
  return useFeed(table, 360, (signal) => workbook(table, signal));
}

// The map and currency pages display a single primary feed instead of annual series.
export type FeedSummary = Pick<
  Snapshot<unknown>,
  "busy" | "checked" | "failed"
>;
export const ReportFeed = createContext<(value?: FeedSummary) => void>(
  () => {},
);
export function useReportFeed({ busy, checked, failed }: FeedSummary) {
  const report = useContext(ReportFeed);
  useEffect(() => {
    report({ busy, checked, failed });
    return () => report(undefined);
  }, [report, busy, checked, failed]);
}
