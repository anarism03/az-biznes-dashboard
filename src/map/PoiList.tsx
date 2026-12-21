import { useState, type ReactNode } from "react";
import { MapPin, Navigation } from "lucide-react";
import { t, place } from "../i18n";
import { fmt } from "../model";
import data from "../data/map.json";
import type { Layer } from "./layers";
import type { Poi } from "./poi";

export function PoiList({
  list,
  layer,
  loading,
  q,
  setQ,
  region,
  setRegion,
  counts,
  distance,
  choose,
  locate,
}: {
  list: (Poi & { d: number })[];
  layer: Layer;
  loading: boolean;
  q: string;
  setQ: (v: string) => void;
  region: string;
  setRegion: (v: string) => void;
  counts: Record<string, number>;
  distance: boolean;
  choose: (p: Poi) => void;
  locate: ReactNode;
}) {
  const [limit, more] = useState(12);
  return (
    <div className="poiList">
      <div className="tools">
        <select aria-label={t("Rayon")} value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">{t("Bütün bölgələr")}</option>
          {data.regions.map((r) => (
            <option value={r.name} key={r.name}>
              {place(r.name)} ({fmt(counts[r.name] ?? 0)})
            </option>
          ))}
        </select>
        <input
          type="search"
          aria-label={t("Ad və ya rayon axtarın")}
          placeholder={t("Ad və ya rayon axtarın")}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            more(12);
          }}
        />
        {locate}
      </div>
      <p role="status">
        {loading ? t("Yüklənir…") : t("{n} nəticə", { n: fmt(list.length) })}
        {distance && !loading && " · " + t("yaxından uzağa")}
      </p>
      {list.slice(0, limit).map((i, j) => (
        <div key={j} className="entry">
          <MapPin />
          <div>
            <button className="link" onClick={() => choose(i)}>
              {i.name || t(layer.name)}
            </button>
            <small>
              {place(i.region)}
              {i.street && " · " + i.street}
              {distance && " · " + i.d.toFixed(1) + " km"}
            </small>
          </div>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={"https://www.google.com/maps/dir/?api=1&destination=" + i.lat + "," + i.lon}
          >
            <Navigation /> {t("Marşrut")}
          </a>
        </div>
      ))}
      {list.length > limit && <button onClick={() => more(limit + 24)}>{t("Daha çox")}</button>}
    </div>
  );
}
