import { X, MapPin, Clock, Phone, Globe, Route } from "lucide-react";
import { t, place } from "../i18n";
import { bakuNow, isOpen } from "./hours";
import { KINDS, type Layer } from "./layers";
import type { Poi } from "./poi";

function site(raw: string) {
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

export function PoiCard({ poi, layer, close, extra }: { poi: Poi; layer: Layer; close: () => void; extra?: string }) {
  const dest = poi.lat + "," + poi.lon;
  const phones = poi.phone.split(/\s*[;,]\s*/).filter(Boolean);
  const web = site(poi.web);
  const kind = poi.kind ? (KINDS[poi.kind] ? t(KINDS[poi.kind]) : poi.kind) : "";
  return (
    <article className="poiCard" aria-label={poi.name || t(layer.name)}>
      <div className="poiHead">
        <layer.icon aria-hidden="true" />
        <div>
          <h3>{poi.name || t(layer.name)}</h3>
          <small>
            {t(layer.name)}
            {kind && " · " + kind}
            {extra && " · " + extra}
          </small>
        </div>
        <button className="link" aria-label={t("Bağla")} title={t("Bağla")} onClick={close}>
          <X />
        </button>
      </div>
      <dl>
        <dt>
          <MapPin aria-hidden="true" />
          {t("Rayon")}
        </dt>
        <dd>
          {place(poi.region)}
          {poi.street && " · " + poi.street}
        </dd>
        {poi.hours && (
          <>
            <dt>
              <Clock aria-hidden="true" />
              {t("İş saatı")}
            </dt>
            <dd>
              {poi.hours} <OpenBadge hours={poi.hours} />
            </dd>
          </>
        )}
        {phones.length > 0 && (
          <>
            <dt>
              <Phone aria-hidden="true" />
              {t("Telefon")}
            </dt>
            <dd>
              {phones.map((p) => (
                <a key={p} href={"tel:" + p.replace(/[^\d+]/g, "")}>
                  {p}
                </a>
              ))}
            </dd>
          </>
        )}
        {web && (
          <>
            <dt>
              <Globe aria-hidden="true" />
              {t("Sayt")}
            </dt>
            <dd>
              <a href={web.href} target="_blank" rel="noopener noreferrer nofollow">
                {web.hostname.replace(/^www\./, "")}
              </a>
            </dd>
          </>
        )}
      </dl>
      <div className="directions">
        <span>
          <Route aria-hidden="true" />
          {t("Yol göstər")}
        </span>
        <a target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps/dir/?api=1&destination=" + dest}>
          Google Maps
        </a>
        <a target="_blank" rel="noopener noreferrer" href={"https://maps.apple.com/?daddr=" + dest}>
          Apple Maps
        </a>
        <a target="_blank" rel="noopener noreferrer" href={"https://yandex.com/maps/?rtext=~" + dest + "&rtt=auto"}>
          Yandex Maps
        </a>
      </div>
    </article>
  );
}

export function OpenBadge({ hours }: { hours: string }) {
  const open = isOpen(hours, bakuNow());
  return (
    <span className={"openBadge " + (open == null ? "unknown" : open ? "on" : "off")}>
      {open == null ? t("iş saatı naməlum") : open ? t("indi açıqdır") : t("indi bağlıdır")}
    </span>
  );
}
