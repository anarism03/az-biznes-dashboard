import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { t } from "../i18n";
import { cityView } from "./city";
import { loadCity, type CityData } from "./cityData";
import { modelView } from "./models";
import { relief, type Ground, type ReliefData } from "./relief";
import { Stage } from "./Stage";
import type { City, Pin, ReliefZone, StageHandle } from "./support";

const COUNTRY: Ground = { center: [205, 172], scale: 1, peak: 90, width: 440, height: 330, radius: 330 };

function useStable<Value>(value: Value): Value {
  const kept = useRef({ value, key: "" });
  const key = JSON.stringify(value, (name, part) => (name === "paths" ? undefined : part));
  if (kept.current.key !== key) kept.current = { value, key };
  return kept.current.value;
}

export function ReliefStage({
  zones,
  selected,
  pins = [],
  names = 4,
  ground = COUNTRY,
  label,
  pick,
  fail,
  handle,
}: {
  zones: ReliefZone[];
  selected: string;
  pins?: Pin[];
  names?: number;
  ground?: Ground;
  label: string;
  pick?: (id: string) => void;
  fail?: () => void;
  handle?: Ref<StageHandle>;
}) {
  const stablePins = useStable(pins);
  const stable = useStable({ zones, selected, names });
  const data = useMemo<ReliefData>(() => ({ ...stable, pins: stablePins }), [stable, stablePins]);
  return (
    <Stage
      id={"relief" + ground.center + ground.width + zones.map((z) => z.name).join()}
      create={(style, resolve) => relief(ground, style, resolve, data)}
      data={data}
      label={label}
      pick={pick}
      fail={fail}
      handle={handle}
    />
  );
}

export function CityStage({
  city,
  pins = [],
  selected = "",
  pick,
  fail,
  handle,
}: {
  city: City;
  pins?: Pin[];
  selected?: string;
  pick?: (id: string) => void;
  fail?: () => void;
  handle?: Ref<StageHandle>;
}) {
  const [loaded, setLoaded] = useState<{ key: string; data: CityData | null }>();
  const key = city.lon + "/" + city.lat;
  useEffect(() => {
    let live = true;
    const done = (data: CityData | null) => live && setLoaded({ key, data });
    loadCity(city).then(done, () => done(null));
    return () => {
      live = false;
    };
  }, [key]);
  const data = useStable({ pins, selected });
  const built = loaded?.key === key ? loaded.data : undefined;
  if (!built)
    return (
      <div className="stageWait" role="status">
        {built === null ? t("Şəhər yüklənmədi. İnternet bağlantısını yoxlayın.") : t("3D şəhər yüklənir…")}
      </div>
    );
  if (!built.buildings.length && !built.roads.length)
    return (
      <div className="stageWait" role="status">
        {t("Bu yer üçün bina məlumatı yoxdur.")}
      </div>
    );
  const words = { tower: t("Alov qüllələri"), tv: t("Teleqüllə"), maiden: t("Qız qalası") };
  return (
    <Stage
      id={"city" + key}
      create={(style, resolve) => cityView(city, built, words, style, resolve)}
      data={data}
      label={t("{name} şəhərinin 3D görünüşü", { name: city.name })}
      pick={pick}
      fail={fail}
      handle={handle}
    />
  );
}

export function ModelStage({ names, focus = "", label, still, fail }: { names: string[]; focus?: string; label: string; still?: boolean; fail?: () => void }) {
  const titles: Record<string, string> = {
    towers: t("Alov qüllələri"),
    maiden: t("Qız qalası"),
    platform: t("Dəniz platforması"),
    pump: t("Mancanaq"),
  };
  return <Stage id={"model" + names.join()} create={(style) => modelView(names, titles, style)} data={focus} label={label} still={still} fail={fail} />;
}
