import { useEffect, useState, type RefObject } from "react";
import { CarFront, MapPinned, X } from "lucide-react";
import type { Metric } from "../model";
import { match } from "../shared/search";
import { t, td } from "../i18n";
import { districtSlug } from "./pages";

/** Extra words people type for a topic (job titles, everyday names). */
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
export const searchable = (m: Metric, term: string) =>
  match(
    [m.name, m.group, td(m.group), m.code, synonyms[m.group], tags[m.code]].join(" "),
    term,
  );

type Regional = typeof import("../Regional");

export function SearchDialog({
  dialog,
  data,
  open,
  query,
  setQuery,
  onLive,
  onCars,
  onMetric,
  onPlace,
  onResource,
  onDistrict,
  onClose,
}: {
  dialog: RefObject<HTMLDialogElement>;
  data: Metric[];
  open: boolean;
  query: string;
  setQuery: (q: string) => void;
  onLive: () => void;
  onCars: () => void;
  onMetric: (m: Metric) => void;
  onPlace: (layer: string, place?: string) => void;
  onResource: (group: string, name: string) => void;
  onDistrict: (slug: string) => void;
  onClose: () => void;
}) {
  // District and deposit search needs the map module; load it only when the dialog opens.
  const [regional, setRegional] = useState<Regional>();
  useEffect(() => {
    if (open && !regional) import("../Regional").then(setRegional, () => {});
  }, [open, regional]);
  const q = query;
  return (
    <dialog ref={dialog} aria-label={t("Axtarış")} onClose={onClose}>
      <div className="row">
        <input
          autoFocus
          aria-label={t("Axtarış sözü")}
          placeholder={t("Göstərici, rayon və ya yataq axtarın")}
          value={q}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button aria-label={t("Bağla")} onClick={() => dialog.current?.close()}>
          <X />
        </button>
      </div>
      {q &&
        match("canlı hava külək dalğa seysmik zəlzələ xəzər proqnoz " + t("canlı hava külək dalğa zəlzələ"), q) && (
          <button onClick={onLive}>{t("Canlı məlumat")}</button>
        )}
      {open &&
        q.trim() &&
        regional?.districts
          .filter((n) => match(n + " əhali rayon " + t("əhali rayon"), q))
          .slice(0, 5)
          .flatMap((n) => [
            <button key={"d" + n} onClick={() => onDistrict(districtSlug(n))}>
              <MapPinned />
              {n}
              <small>{t("Rayon səhifəsi")}</small>
            </button>,
            <button key={n} onClick={() => onPlace("population", n)}>
              <MapPinned />
              {n}
              <small>{td("Əhali")}</small>
            </button>,
          ])}
      {open &&
        q.trim() &&
        regional
          ?.resourceMatches(q)
          .slice(0, 6)
          .map((r) => (
            <button
              key={r.name + r.material + r.places}
              onClick={() => onResource(r.group, r.name)}
            >
              <MapPinned />
              {r.name}
              <small>
                {td(r.material)} · {r.places.join(", ")}
              </small>
            </button>
          ))}
      {match("Şarj məntəqələri xəritə elektromobil " + td("Şarj məntəqələri"), q) && (
        <button onClick={() => onPlace("charging_station")}>
          <MapPinned />
          {t("Elektromobil şarj məntəqələri")}
        </button>
      )}
      {match("Avtomobillər maşın nəqliyyat " + td("Avtomobillər"), q) && q && (
        <button onClick={onCars}>
          <CarFront />
          {td("Avtomobillər")}
        </button>
      )}
      {open &&
        data
          .filter((m) => searchable(m, q))
          .map((m) => (
            <button key={m.code} onClick={() => onMetric(m)}>
              {m.name}
              <small>{td(m.group)}</small>
            </button>
          ))}
      <p>{t("Axtarış nəticələrinin sonu")}</p>
    </dialog>
  );
}
