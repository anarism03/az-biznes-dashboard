import { useEffect, useState } from "react";

export type Poi = {
  name: string;
  lon: number;
  lat: number;
  region: string;
  street: string;
  hours: string;
  phone: string;
  web: string;
  kind: string;
};
type Row = [string, number, number, string, string?, string?, string?, string?, string?];
export type PoiIndex = {
  date: string;
  layers: Record<string, { total: number; regions: Record<string, number> }>;
};
type Load<T> = { data?: T; error?: boolean };

const files = new Map<string, Promise<unknown>>();
function get<T>(path: string): Promise<T> {
  let p = files.get(path);
  if (!p) {
    p = fetch(path).then((r) => {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
    p.catch(() => files.delete(path));
    files.set(path, p);
  }
  return p as Promise<T>;
}

export const loadIndex = () => get<PoiIndex>("/poi/index.json");
export const loadPoi = (id: string) =>
  get<Row[]>("/poi/" + id + ".json").then((rows) =>
    rows.map(([name, lon, lat, region, street = "", hours = "", phone = "", web = "", kind = ""]) => ({
      name, lon, lat, region, street, hours, phone, web, kind,
    })),
  );

function useLoad<T>(key: string | null, load: () => Promise<T>): Load<T> {
  const [state, setState] = useState<Load<T> & { key?: string }>({});
  useEffect(() => {
    if (!key) return;
    let live = true;
    load().then(
      (data) => live && setState({ key, data }),
      () => live && setState({ key, error: true }),
    );
    return () => {
      live = false;
    };
  }, [key]);
  return state.key === key ? state : {};
}

export const usePoiIndex = () => useLoad("index", loadIndex);
export const usePoi = (id: string | null) => useLoad(id, () => loadPoi(id ?? ""));
