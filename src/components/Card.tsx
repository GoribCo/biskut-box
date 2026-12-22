import { CookieShape } from './Cookie';

/** Warmer as the number gets higher. */
const TINTS = ['#0369a1', '#0f766e', '#4d7c0f', '#b45309', '#c2410c', '#be1142'];

/** Biscuits under the number, in rows of at most three. */
function pips(value: number) {
  const top = value > 3 ? Math.ceil(value / 2) : value;
  return Array.from({ length: value }, (_, i) => {
    const row = i < top ? 0 : 1;
    const inRow = row === 0 ? top : value - top;
    const x = (row === 0 ? i : i - top) - (inRow - 1) / 2;
    return { x: 30 + x * 15, y: (value > 3 ? 58 : 65) + row * 14 };
  });
}

/** A number card. Shows its back when value is null. Remount it (change its key) to flip it over. */
export function Card({ value, className = 'w-20' }: { value: number | null; className?: string }) {
  if (value === null) {
    return (
      <svg viewBox="0 0 60 84" className={`block ${className}`} aria-hidden="true">
        <rect x={1} y={1} width={58} height={82} rx={7} fill="#fff8e7" stroke="#d9b98a" strokeWidth={1} />
        <rect x={5} y={5} width={50} height={74} rx={4} fill="#a33b20" />
        {[17, 42, 67].map((y, r) =>
          (r === 1 ? [30] : [18, 42]).map((x) => (
            <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${r === 1 ? 1.35 : 0.8})`}>
              <CookieShape bitten={r === 1} />
            </g>
          ))
        )}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 84" className={`card-flip block ${className}`} role="img" aria-label={`Card ${value}`}>
      <rect x={1} y={1} width={58} height={82} rx={7} fill="#fff8e7" stroke="#d9b98a" strokeWidth={1} />
      <text x={30} y={43} textAnchor="middle" fontSize={46} fill={TINTS[value - 1]} className="font-hand">
        {value}
      </text>
      {pips(value).map(({ x, y }) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(0.72)`}>
          <CookieShape />
        </g>
      ))}
      {value === 6 && (
        <g fill="#efad1f" className="sparkle">
          {[[11, 14, 1], [50, 20, 0.8], [12, 40, 0.6]].map(([x, y, s]) => (
            <path key={x + y} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z" />
          ))}
        </g>
      )}
    </svg>
  );
}
