/** Line drawing of a four-storey Gründerzeit rental building. */
export function Facade({ className }: { className?: string }) {
  const floors = [96, 146, 196];
  const cols = [44, 102, 160];
  return (
    <svg viewBox="0 0 240 300" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      {/* roof and gable */}
      <path d="M20 66 L120 14 L220 66" />
      <circle cx="120" cy="46" r="9" />
      <path d="M14 66 H226 M18 72 H222" />
      {/* walls */}
      <path d="M24 72 V300 M216 72 V300" />
      {/* cornices between floors */}
      {floors.map((y) => (
        <path key={y} d={`M24 ${y + 40} H216`} strokeWidth="0.9" />
      ))}
      {/* windows */}
      {[...floors, 246].slice(0, 3).map((y) =>
        cols.map((x) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="36" height="30" />
            <path d={`M${x + 18} ${y} V${y + 30} M${x} ${y + 11} H${x + 36}`} strokeWidth="0.8" />
            <path d={`M${x - 4} ${y - 5} H${x + 40}`} />
          </g>
        )),
      )}
      {/* ground floor: door and two shop windows */}
      <path d="M24 240 H216" />
      <path d="M104 300 V262 Q120 248 136 262 V300" />
      <path d="M120 252 V300" strokeWidth="0.8" />
      <rect x="40" y="256" width="44" height="34" />
      <rect x="156" y="256" width="44" height="34" />
      {/* the doorbell panel beside the door */}
      <rect x="141" y="268" width="7" height="14" strokeWidth="1" />
    </svg>
  );
}
