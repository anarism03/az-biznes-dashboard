// Each transparent sheet contains two rows of four square illustrations.
export function Illustration({ index }: { index: number }) {
  return (
    <span
      aria-hidden="true"
      className="spotArt"
      style={{
        backgroundPosition:
          ((index % 4) * 100) / 3 + "% " + Math.floor(index / 4) * 100 + "%",
      }}
    />
  );
}
