import { usePoi } from "./poi";
import { projectX, projectY } from "./geo";

export function Metro({ scale, names }: { scale: number; names: boolean }) {
  const { data = [] } = usePoi("subway");
  const stations = data.filter(
    (s, i) => !/^Y\d+$|çıxış/.test(s.name) && data.findIndex((other) => other.name === s.name) === i,
  );
  return (
    <g className="metro" pointerEvents="none">
      {stations.map((s) => (
        <g key={s.name} transform={"translate(" + projectX(s.lon) + "," + projectY(s.lat) + ") scale(" + scale + ")"}>
          <rect x="-7" y="-7" width="14" height="14" rx="4" />
          <text className="metroIcon" textAnchor="middle" dominantBaseline="central">M</text>
          {names && <text className="metroName" y="18" textAnchor="middle">{s.name}</text>}
        </g>
      ))}
    </g>
  );
}
