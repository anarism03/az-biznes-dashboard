import { memo } from "react";
import { EXTENT, SHAPES, type Shape, type StreetTile } from "./tile";
import type { Border } from "./border";

const CASED = new Set<Shape>(["minor", "secondary", "primary", "motorway"]);
const FRAME = "M-400 -400H900V900H-400Z";

const TileShape = memo(function TileShape({ tile, shape }: { tile: StreetTile; shape: Shape }) {
  const d = tile.shapes[shape];
  if (!d) return null;
  return (
    <path
      d={d}
      transform={"translate(" + tile.x + " " + tile.y + ") scale(" + tile.w / EXTENT + " " + tile.h / EXTENT + ")"}
      vectorEffect="non-scaling-stroke"
    />
  );
});

const Ground = memo(function Ground({ tiles, border, zones }: { tiles: StreetTile[]; border: Border; zones: { path: string; color: string }[] }) {
  const layer = (shape: Shape, className: string) => (
    <g key={className} className={className}>
      {tiles.map((tile) => (
        <TileShape key={tile.key} tile={tile} shape={shape} />
      ))}
    </g>
  );
  return (
    <>
      <path className="streetLand" d={border.path} fillRule="evenodd" />
      <g className="streetTint">
        {zones.map((z, i) => (
          <path key={"edge" + i} d={z.path} fill={z.color} stroke={z.color} strokeWidth="5" strokeLinejoin="round" />
        ))}
        {zones.map((z, i) => (
          <path key={i} d={z.path} fill={z.color} fillRule="evenodd" />
        ))}
      </g>
      {SHAPES.flatMap((shape) => [
        ...(CASED.has(shape) ? [layer(shape, "streetCase " + shape)] : []),
        layer(shape, "street " + shape),
      ])}
      <path className="streetOutside" d={FRAME + border.path} fillRule="evenodd" />
      <path className="streetBorder" d={border.path} vectorEffect="non-scaling-stroke" />
    </>
  );
});

export function StreetGround({
  tiles,
  border,
  zones,
  scale,
}: {
  tiles: StreetTile[];
  border: Border;
  zones: { path: string; color: string }[];
  scale: number;
}) {
  const road = Math.min(3.4, Math.max(0.55, (scale / 130) ** 0.55));
  const tint = Math.min(0.32, Math.max(0.09, 6 / scale));
  const detail = scale < 60 ? "far" : scale < 260 ? "mid" : "near";
  return (
    <g className={"streetGround " + detail} style={{ "--road": road, "--tint": tint } as React.CSSProperties} pointerEvents="none">
      <Ground tiles={tiles} border={border} zones={zones} />
    </g>
  );
}
