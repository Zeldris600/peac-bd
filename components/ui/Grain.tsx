export function Grain() {
  return (
    <svg className="grain" aria-hidden="true">
      <filter id="peach-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#peach-grain)" />
    </svg>
  );
}
