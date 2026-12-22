import { useEffect, useRef, type KeyboardEvent } from "react";
import { t } from "../i18n";
import { fmt } from "../model";
import { GROUPS, LAYERS, layerById } from "./layers";

function arrows(e: KeyboardEvent<HTMLDivElement>) {
  const tabs = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
  const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  const next =
    e.key === "ArrowRight" ? (i + 1) % tabs.length
    : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
    : e.key === "Home" ? 0
    : e.key === "End" ? tabs.length - 1
    : -1;
  if (next < 0) return;
  e.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}

export function LayerTabs({
  layer,
  change,
  counts,
}: {
  layer: string;
  change: (id: string) => void;
  counts?: Record<string, number>;
}) {
  const group = layerById.get(layer)?.group ?? "stat";
  const subs = LAYERS.filter((l) => l.group === group);
  const groupName = GROUPS.find((g) => g.id === group)?.name ?? "";
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>('[aria-selected="true"]').forEach((tab) => {
      const list = tab.parentElement!;
      if (tab.offsetLeft < list.scrollLeft || tab.offsetLeft + tab.offsetWidth > list.scrollLeft + list.clientWidth)
        list.scrollLeft = tab.offsetLeft - 8;
    });
  }, [layer, counts]);
  return (
    <div className="layerTabs" ref={root}>
      <div className="groupTabs" role="tablist" aria-label={t("Xəritə qatı")} onKeyDown={arrows}>
        {GROUPS.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={g.id === group}
            tabIndex={g.id === group ? 0 : -1}
            onClick={() => {
              const first = LAYERS.find((l) => l.group === g.id && !l.soon);
              if (first && g.id !== group) change(first.id);
            }}
          >
            <g.icon aria-hidden="true" />
            {t(g.name)}
          </button>
        ))}
      </div>
      <div className="atlasNav subTabs" role="tablist" aria-label={t(groupName)} onKeyDown={arrows}>
        {subs.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={l.id === layer}
            tabIndex={l.id === layer ? 0 : -1}
            disabled={l.soon}
            className={l.id === layer ? "on" : ""}
            onClick={() => change(l.id)}
          >
            <l.icon aria-hidden="true" />
            <span>{t(l.name)}</span>
            {l.soon ? (
              <small>{t("tezliklə")}</small>
            ) : (
              counts?.[l.id] !== undefined && <small>{fmt(counts[l.id])}</small>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
