import { useEffect, useState } from "react";
import { metrics, Metric } from "./model";
import { CloudSun } from "lucide-react";
const cities = {
  Bakı: [40.41, 49.87],
  Gəncə: [40.68, 46.36],
  Naxçıvan: [39.2, 45.41],
  Şəki: [41.19, 47.17],
  Şuşa: [39.76, 46.75],
  Lənkəran: [38.75, 48.85],
  Quba: [41.36, 48.51],
  Sumqayıt: [40.59, 49.63],
};
export function Weather() {
  const [city, set] = useState<keyof typeof cities>("Bakı"),
    [info, show] = useState("…");
  useEffect(() => {
    const [lat, lon] = cities[city];
    let active = true;
    async function refresh() {
      try {
        const r = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=" +
            lat +
            "&longitude=" +
            lon +
            "&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code",
          { signal: AbortSignal.timeout(10000) },
        );
        const { current: c } = await r.json();
        if (
          !Number.isFinite(c.temperature_2m) ||
          Math.abs(Date.now() - Date.parse(c.time + "Z")) > 7200000
        )
          throw Error();
        if (active)
          show(
            Math.round(c.temperature_2m) +
              "°C · " +
              c.wind_speed_10m +
              " km/saat · " +
              c.relative_humidity_2m +
              "%",
          );
      } catch {
        if (active) show("—");
      }
    }
    show("…");
    refresh();
    const timer = setInterval(refresh, 900000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [city]);
  return (
    <div className="weather">
      <CloudSun />
      <select
        aria-label="Hava"
        value={city}
        onChange={(e) => set(e.target.value as keyof typeof cities)}
      >
        {Object.keys(cities).map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <a
        href="https://open-meteo.com/"
        title="Open-Meteo · Temperatur, külək və rütubət"
      >
        {info}
      </a>
    </div>
  );
}
export function useWorld(page: string, stars: string[], x: string, y: string) {
  const [data, set] = useState(metrics),
    [done, count] = useState(0),
    [busy, loading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    async function sync() {
      loading(true);
      count(0);
      const queue = metrics.filter(
        (m) =>
          m.updated !== "DSK" &&
          ((page === "Təhlil" && [x, y].includes(m.code)) ||
            page === m.group ||
            page === "Göstəricilər" ||
            (page === "Seçilmişlər" && stars.includes(m.code)) ||
            (page === "Ümumi baxış" &&
              [
                "SP.POP.TOTL",
                "NY.GDP.MKTP.CD",
                "SL.UEM.TOTL.ZS",
                "FP.CPI.TOTL.ZG",
                "SP.URB.TOTL.IN.ZS",
                "NY.GDP.PCAP.CD",
                "IT.NET.USER.ZS",
                "SP.DYN.LE00.IN",
                "NE.EXP.GNFS.CD",
              ].includes(m.code))),
      );
      async function worker() {
        while (queue.length && !controller.signal.aborted) {
          const m = queue.shift()!;
          try {
            const r = await fetch(
              "https://api.worldbank.org/v2/country/AZE/indicator/" +
                m.code +
                "?format=json&per_page=100",
              {
                signal: AbortSignal.any([
                  controller.signal,
                  AbortSignal.timeout(10000),
                ]),
                cache: "default",
              },
            );
            const [meta, rows] = await r.json();
            if (
              controller.signal.aborted ||
              !meta.lastupdated ||
              meta.lastupdated < m.updated ||
              !Array.isArray(rows)
            )
              continue;
            const values: Metric["values"] = {};
            for (const row of rows)
              if (
                row.indicator.id === m.code &&
                row.countryiso3code === "AZE" &&
                +row.date >= 2000 &&
                Number.isFinite(row.value)
              )
                values[row.date] = row.value;
            if (
              Math.max(...Object.keys(values).map(Number)) <
              Math.max(...Object.keys(m.values).map(Number))
            )
              continue;
            set((old) =>
              old.map((x) =>
                x.code === m.code
                  ? { ...m, values, updated: meta.lastupdated }
                  : x,
              ),
            );
            count((n) => n + 1);
          } catch {
            /* Keep the checked snapshot on network failure. */
          }
        }
      }
      await Promise.all(Array.from({ length: 3 }, worker));
      if (!controller.signal.aborted) loading(false);
    }
    sync();
    const t = setInterval(sync, 21600000);
    return () => {
      controller.abort();
      clearInterval(t);
    };
  }, [page, x, y, page === "Seçilmişlər" ? stars : null]);
  return { data, done, busy };
}
