import { t } from "./i18n";
import { CountUp } from "./shared/CountUp";
import { useState } from "react";
import {
  CloudSun,
  Wind,
  Waves,
  Landmark,
  Activity,
  CalendarDays,
} from "lucide-react";
import { clock, label, useFeed } from "./feeds";
import { useRates } from "./ratesFeed";
import { fmt } from "./model";

const cities: Record<string, number[]> = {
  Bakı: [40.41, 49.87],
  Sumqayıt: [40.59, 49.63],
  Gəncə: [40.68, 46.36],
  Naxçıvan: [39.2, 45.41],
  Şəki: [41.19, 47.17],
  Şuşa: [39.76, 46.75],
  Lənkəran: [38.75, 48.85],
  Quba: [41.36, 48.51],
  Xankəndi: [39.82, 46.75],
  Ağdam: [39.99, 46.93],
  Füzuli: [39.6, 47.14],
  Laçın: [39.64, 46.55],
  Zəngilan: [39.08, 46.66],
  Qəbələ: [40.98, 47.85],
  Şamaxı: [40.63, 48.64],
  Mingəçevir: [40.77, 47.05],
  Yevlax: [40.62, 47.15],
  Zaqatala: [41.63, 46.64],
  Şirvan: [39.93, 48.92],
  Salyan: [39.6, 48.98],
  Astara: [38.46, 48.87],
  Tovuz: [40.99, 45.63],
  Qazax: [41.09, 45.37],
  Göyçay: [40.65, 47.74],
  Xaçmaz: [41.46, 48.81],
  Bərdə: [40.37, 47.13],
};
const coasts: Record<string, number[]> = {
  Abşeron: [40.2, 50.5],
  Ələt: [39.85, 49.65],
  Lənkəran: [38.75, 49.15],
  Sumqayıt: [40.7, 49.85],
  "Neft Daşları": [40.3, 50.83],
};
type Daily = {
  time: string[];
  temperature_2m_min: number[];
  temperature_2m_max: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
};
async function meteo(url: string, fields: string[], signal: AbortSignal) {
  const r = await fetch(url, { signal, cache: "no-store" });
  if (!r.ok) throw Error();
  const { current: c, utc_offset_seconds: offset, daily } = await r.json();
  const time = Date.parse(c.time + "Z") - offset * 1000;
  if (
    !Number.isFinite(time) ||
    Math.abs(Date.now() - time) > 7200000 ||
    fields.some((k) => !Number.isFinite(c[k]))
  )
    throw Error();
  if (
    daily &&
    (!Array.isArray(daily.time) ||
      ![
        "temperature_2m_min",
        "temperature_2m_max",
        "precipitation_probability_max",
        "wind_speed_10m_max",
      ].every(
        (k) => Array.isArray(daily[k]) && daily[k].length === daily.time.length,
      ))
  )
    throw Error();
  return {
    values: c as Record<string, number>,
    time,
    daily: daily as Daily | undefined,
  };
}
const coords = ([lat, lon]: number[]) =>
  "latitude=" + lat + "&longitude=" + lon;
const val = (n: number | undefined, unit: string) =>
  n != null && Number.isFinite(n) ? fmt(n, 2) + unit : t("məlumat yoxdur");
export function useConditions() {
  const [city, choose] = useState(() =>
    Object.hasOwn(cities, localStorage.city || "") ? localStorage.city : "Bakı",
  );
  const [bay, coast] = useState("Abşeron");
  const loc = coords(cities[city]);
  const weather = useFeed("weather" + city, 15, (s) =>
    meteo(
      "https://api.open-meteo.com/v1/forecast?" +
        loc +
        "&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code,apparent_temperature,wind_gusts_10m,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FBaku",
      ["temperature_2m", "wind_speed_10m", "relative_humidity_2m"],
      s,
    ),
  );
  const air = useFeed("air" + city, 60, (s) =>
    meteo(
      "https://air-quality-api.open-meteo.com/v1/air-quality?" +
        loc +
        "&current=pm10,pm2_5,european_aqi",
      ["european_aqi", "pm2_5", "pm10"],
      s,
    ),
  );
  const sea = useFeed("sea" + bay, 30, (s) =>
    meteo(
      "https://marine-api.open-meteo.com/v1/marine?" +
        coords(coasts[bay]) +
        "&current=wave_height,wave_period",
      ["wave_height", "wave_period"],
      s,
    ),
  );
  const { feed: rates } = useRates();
  return {
    weather,
    air,
    sea,
    rates,
    city,
    choose: (c: string) => {
      choose(c);
      localStorage.city = c;
    },
    bay,
    coast,
  };
}
export type Conditions = ReturnType<typeof useConditions>;
function cityPicker(c: Conditions) {
  return (
    <select
      aria-label={t("Şəhər")}
      value={c.city}
      onChange={(e) => c.choose(e.target.value)}
    >
      {Object.keys(cities).map((city) => (
        <option key={city}>{city}</option>
      ))}
    </select>
  );
}
export function Weather({ c, open }: { c: Conditions; open: () => void }) {
  return (
    <div className="weather">
      <CloudSun />
      {cityPicker(c)}
      <button onClick={open}>
        {!c.weather.value
          ? t("Hava")
          : val(c.weather.value?.values.temperature_2m, "°C")}
      </button>
    </div>
  );
}
export function Current({
  c,
  open,
  compact = false,
}: {
  c: Conditions;
  open: (page: string) => void;
  compact?: boolean;
}) {
  const { weather, air, sea, rates } = c;
  const w = weather.value?.values,
    a = air.value?.values,
    m = sea.value?.values,
    d = weather.value?.daily;
  const tiles = [
    {
      title: t("Hava") + " · " + c.city,
      Icon: CloudSun,
      n: val(w?.temperature_2m, " °C"),
      text:
        t("Külək") + " " +
        val(w?.wind_speed_10m, " " + t("km/saat")) +
        " · " + t("Rütubət") + " " +
        val(w?.relative_humidity_2m, "%"),
      feed: weather,
    },
    {
      title: t("Hava keyfiyyəti") + " · " + c.city,
      Icon: Wind,
      n: val(a?.european_aqi, " EAQI"),
      text: "PM2.5 " + val(a?.pm2_5, "") + " · PM10 " + val(a?.pm10, " µg/m³"),
      feed: air,
    },
    {
      title: t("Dalğa") + " · " + c.bay,
      Icon: Waves,
      n: val(m?.wave_height, " m"),
      text: t("Dalğa periodu") + " " + val(m?.wave_period, " " + t("san")),
      feed: sea,
    },
    {
      title: t("AMB") + " · 🇺🇸 1 USD",
      Icon: Landmark,
      n: val(rates.value?.rates.USD, " ₼"),
      text: "🇪🇺 1 EUR · " + val(rates.value?.rates.EUR, " ₼"),
      feed: rates,
    },
  ];
  return (
    <div className="current">
      <div className="row">
        <h2>
          <Activity /> {compact ? t("Hazırda") : t("Hava və Xəzər dənizi")}
        </h2>
        {compact ? (
          <button className="link" onClick={() => open("Canlı məlumat")}>
            {t("7 günlük proqnoz")} ↗
          </button>
        ) : (
          cityPicker(c)
        )}
      </div>
      {!compact && (
        <div className="tools coast">
          {t("Xəzərdə nöqtə")}
          <select
            aria-label={t("Sahil nöqtəsi")}
            value={c.bay}
            onChange={(e) => c.coast(e.target.value)}
          >
            {Object.keys(coasts).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <small>{coasts[c.bay].join("°, ")}°</small>
        </div>
      )}
      <div className="cards">
        {tiles.map(({ title, n, Icon, text, feed }, i) => (
          <button
            key={i}
            className="panel instant"
            onClick={() =>
              i === 3
                ? open("Məzənnələr")
                : compact
                  ? open("Canlı məlumat")
                  : window.open(
                      i === 2
                        ? "https://open-meteo.com/en/docs/marine-weather-api"
                        : i === 1
                          ? "https://open-meteo.com/en/docs/air-quality-api"
                          : "https://open-meteo.com/",
                      "_blank",
                      "noopener",
                    )
            }
          >
            <span>
              <Icon />
              {title}
            </span>
            {feed.value ? (
              <>
                <strong>
                  <CountUp value={String(n)} />
                </strong>
                <small>{text}</small>
              </>
            ) : (
              <strong>
                {feed.busy
                  ? t("Yüklənir…")
                  : i === 3
                    ? t("Bülletenə bax")
                    : t("Mənbəyə bax")}
              </strong>
            )}
            <small className={feed.failed ? "failed" : "stamp"}>
              {feed.failed
                ? feed.value
                  ? t("Son uğurlu nüsxə")
                  : t("Mənbə əlçatan deyil")
                : feed.busy
                  ? t("Yoxlanılır…")
                  : feed.value &&
                    ("time" in feed.value
                      ? clock(feed.value.time)
                      : t("Bülleten") + " · " + feed.value.date)}
            </small>
            {!compact && (
              <small>
                {feed.checked && t("Son sorğu") + " · " + clock(feed.checked) + " · "}
                {t("Hər {n} dəqiqədən bir yoxlanılır", { n: [15, 60, 30, 60][i] })}
              </small>
            )}
          </button>
        ))}
      </div>
      {!compact && (
        <>
          <p>
            {t("Vaxt Bakı saatı ilə göstərilir. Open-Meteo hava, hava keyfiyyəti və dalğalar üçün model hesablamaları verir. EAQI Avropa hava keyfiyyəti indeksidir. Dəniz məlumatı naviqasiya üçün nəzərdə tutulmayıb. Mərkəzi Bank (AMB) rəsmi məzənnələri hər iş günü dərc edir.")}
          </p>
          <section className="panel">
            <h2>
              <CalendarDays /> {c.city} · {t("7 günlük proqnoz")}
            </h2>
            {w && (
              <p>
                {t("Hiss olunan temperatur")} {val(w?.apparent_temperature, " °C")} ·{" "}
                {t("Küləyin pik sürəti")} {val(w?.wind_gusts_10m, " " + t("km/saat"))} · {t("Yağıntı")}{" "}
                {val(w?.precipitation, " mm")} · {label(weather)}
              </p>
            )}
            {d ? (
              <div className="forecast">
                {d.time.map((day, i) => (
                  <div key={day}>
                    <small>{day.slice(5).split("-").reverse().join(".")}</small>
                    <b>
                      {val(d.temperature_2m_max[i], "°")} /{" "}
                      {val(d.temperature_2m_min[i], "°")}
                    </b>
                    <small>
                      {t("Yağıntı ehtimalı")} {val(d.precipitation_probability_max[i], "%")}
                    </small>
                    <small>{val(d.wind_speed_10m_max[i], " " + t("km/saat"))}</small>
                  </div>
                ))}
              </div>
            ) : (
              <small>
                {weather.busy ? t("Proqnoz yüklənir…") : t("Proqnoz əlçatan deyil.")}
              </small>
            )}
          </section>
          <Earthquakes />
        </>
      )}
    </div>
  );
}
type Quake = {
  id: string;
  properties: { mag: number; time: number };
  geometry: { coordinates: number[] };
};
function Earthquakes() {
  const feed = useFeed("usgs", 15, async (signal) => {
    const resp = await fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson",
      { signal, cache: "no-store" },
    );
    const json = await resp.json();
    if (
      !Array.isArray(json.features) ||
      !Number.isFinite(json.metadata?.generated) ||
      Math.abs(Date.now() - json.metadata.generated) > 7200000
    )
      throw Error();
    return {
      time: json.metadata.generated,
      items: (json.features as Quake[]).filter((q) => {
        const [lon, lat] = q.geometry.coordinates;
        return (
          lon >= 44.5 &&
          lon <= 52 &&
          lat >= 38 &&
          lat <= 42.2 &&
          Number.isFinite(q.properties.mag)
        );
      }),
    };
  });
  return (
    <section className="panel quakes">
      <h2>{t("Zəlzələlər · son 7 gün")}</h2>
      <p>
        <a href="https://earthquake.usgs.gov/earthquakes/map/" target="_blank" rel="noopener noreferrer">
          USGS ↗
        </a>{" "}
        · {t("Azərbaycan və ətraf ərazilər (38–42,2° şm. e., 44,5–52° ş. u.)")} ·{" "}
        {label(feed)}
      </p>
      {feed.value && (
        <>
          <small>
            {t("Bülleten")} · {clock(feed.value.time)} ·{" "}
            {t("{n} zəlzələ. Zəif yerli təkanların hamısı siyahıya düşməyə bilər.", { n: feed.value.items.length })}
          </small>
          {feed.value.items.map((q) => (
            <div key={q.id} className="entry">
              <b>M {fmt(q.properties.mag)}</b>
              <span>
                {clock(q.properties.time)}
                <small>{t("Dərinlik")} · {fmt(q.geometry.coordinates[2])} km</small>
              </span>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  q.geometry.coordinates[1] +
                  "," +
                  q.geometry.coordinates[0]
                }
              >
                {t("Xəritə")} ↗
              </a>
            </div>
          ))}
        </>
      )}
    </section>
  );
}

export function Releases() {
  const releases = useFeed("releases", 60, async (signal) => {
    const res = await fetch("/api/series?table=news", {
      signal,
      cache: "no-store",
    });
    const body = await res.json();
    if (!res.ok || !Array.isArray(body.items) || !body.items.length)
      throw Error();
    return body as {
      checked: number;
      items: { id: string; title: string; date: string }[];
    };
  });
  return (
    <section className="panel releases">
      <h2>{t("DSK · son açıqlamalar")}</h2>
      <p>{label(releases, releases.value?.checked)} · {t("Saatda bir dəfə yoxlanılır")}</p>
      {releases.value?.items.map((item) => (
        <a
          className="entry"
          target="_blank"
          rel="noopener noreferrer"
          key={item.id}
          href={"https://www.stat.gov.az/news/index.php?lang=az&id=" + item.id}
        >
          <span>{item.title}</span>
          <small>{item.date} ↗</small>
        </a>
      ))}
      <a className="foot" href="https://www.stat.gov.az/" target="_blank" rel="noopener noreferrer">
        {t("Dövlət Statistika Komitəsi")} ↗
      </a>
    </section>
  );
}
