const HOLES = [
  [-4, -3.4], [0, -4.4], [4, -3.4], [-4.8, 0.6], [0, 0], [4.8, 0.6], [-3, 4.4], [3, 4.4],
];

/** A round biscuit centred on 0,0 with radius 8, for use inside any svg. */
export function CookieShape({ bitten = false }: { bitten?: boolean }) {
  return (
    <g>
      <path
        d={bitten ? 'M 2.4 -7.6 A 8 8 0 1 0 7.8 1.6 A 3 3 0 0 1 4.6 -2 A 3 3 0 0 1 2.4 -7.6 Z' : 'M 0 -8 A 8 8 0 1 0 0.01 -8 Z'}
        fill="#e0a458"
        stroke="#b06f2a"
        strokeWidth={0.9}
        strokeLinejoin="round"
      />
      {!bitten && <circle r={6.4} fill="none" stroke="#c98a3f" strokeWidth={0.5} strokeDasharray="1.2 1" />}
      {HOLES.filter(([x, y]) => !bitten || x < 2 || y > 2).map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={0.65} fill="#8f5519" />
      ))}
    </g>
  );
}

export function CookieIcon({ className, bitten }: { className?: string; bitten?: boolean }) {
  return (
    <svg viewBox="-9 -9 18 18" className={className} aria-hidden="true">
      <CookieShape bitten={bitten} />
    </svg>
  );
}
