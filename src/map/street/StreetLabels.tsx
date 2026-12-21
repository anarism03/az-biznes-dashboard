import { useMemo } from "react";
import { layerById } from "../layers";
import { usePoi } from "../poi";
import { projectX, projectY } from "../geo";
import { placeLabels, type Label, type Obstacle } from "./labels";
import { GROUP_COLORS } from "./objects";
import type { Street } from "./useStreet";

const HIDDEN_STATION = /^Y\d+$|çıxış/;

function Mark({ label }: { label: Label }) {
  if (label.kind === "metro")
    return (
      <>
        <rect x="-8" y="-8" width="16" height="16" rx="5" />
        <text className="metroIcon">M</text>
      </>
    );
  const layer = label.layer ? layerById.get(label.layer) : undefined;
  if (!layer) return null;
  return (
    <>
      <circle r="9.5" fill={GROUP_COLORS[layer.group]} />
      <layer.icon x={-5.75} y={-5.75} size={11.5} strokeWidth={2.4} color="#fff" aria-hidden="true" />
    </>
  );
}

export function StreetLabels({ street, points, unit }: { street: Street; points: Obstacle[]; unit: number }) {
  const { data } = usePoi("subway");
  const metro = useMemo(
    () =>
      (data ?? [])
        .filter((s, i, all) => !HIDDEN_STATION.test(s.name) && all.findIndex((other) => other.name === s.name) === i)
        .map((s) => ({ text: s.name, x: projectX(s.lon), y: projectY(s.lat) })),
    [data],
  );
  const labels = useMemo(
    () => placeLabels({ tiles: street.tiles, view: street.view, scale: street.scale, metro, points }),
    [street, metro, points],
  );
  return (
    <g className="streetLabels" pointerEvents="none">
      {labels.map((label) => (
        <g key={label.key} className={label.kind} transform={"translate(" + label.x + " " + label.y + ") scale(" + unit + ")"}>
          {label.icon && <Mark label={label} />}
          {label.text && (
            <text className="streetName" transform={"translate(" + label.dx + " " + label.dy + ") rotate(" + label.angle + ")"}>
              {label.text}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}
