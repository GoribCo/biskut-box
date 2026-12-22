import { useRef, useState } from 'react';
import type { Game } from '@/game/types';
import { playerStyle } from '@/game/constants';
import { lineAt, linePlace } from '@/game/board';
import { CookieShape } from './Cookie';
import { MarkShape } from './Mark';

interface BoardProps {
  game: Game;
  /** False while a computer plays or a card has to be drawn first. */
  canPlay: boolean;
  onLine: (line: number) => void;
}

const CELL = 20;
const PAD = 7;

/** Slightly bent like a marker line. The bend depends only on the line, so it never moves. */
function linePath(game: Game, line: number) {
  const { row, col, across } = linePlace(game, line);
  const x = col * CELL;
  const y = row * CELL;
  const bend = (((line * 37) % 11) / 10 - 0.5) * 1.8;
  return across
    ? `M ${x} ${y} Q ${x + CELL / 2} ${y + bend} ${x + CELL} ${y}`
    : `M ${x} ${y} Q ${x + bend} ${y + CELL / 2} ${x} ${y + CELL}`;
}

export function Board({ game, canPlay, onLine }: BoardProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [aim, setAim] = useState<number | null>(null);
  const { rows, cols, lines, boxes, turnLines } = game;
  const width = cols * CELL + PAD * 2;
  const height = rows * CELL + PAD * 2;
  const colour = playerStyle(game.turn).solid;
  const lastLine = turnLines.length ? turnLines[turnLines.length - 1] : null;

  const aimAt = (e: React.PointerEvent): number | null => {
    const m = svgRef.current?.getScreenCTM()?.inverse();
    if (!canPlay || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return lineAt(game, lines, p.x / CELL, p.y / CELL);
  };
  const onUp = (e: React.PointerEvent) => {
    const line = aimAt(e);
    setAim(null);
    if (line !== null) onLine(line);
  };

  const describe = (line: number) => {
    const { row, col, across } = linePlace(game, line);
    return `${across ? 'Across' : 'Down'} from dot ${col + 1} in row ${row + 1}`;
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`${-PAD} ${-PAD} ${width} ${height}`}
      className="block w-full rounded-2xl shadow-[0_18px_40px_rgba(0,0,0,0.35)] no-select"
      style={{ touchAction: 'none', cursor: canPlay ? 'pointer' : 'default' }}
      role="group"
      aria-label={`Board, ${boxes.filter((b) => b === null).length} cookies left`}
      onPointerDown={(e) => setAim(aimAt(e))}
      onPointerMove={(e) => setAim(aimAt(e))}
      onPointerUp={onUp}
      onPointerLeave={() => setAim(null)}
      onPointerCancel={() => setAim(null)}
    >
      <rect x={-PAD} y={-PAD} width={width} height={height} fill="#fdfcf8" />

      {boxes.map((owner, box) => {
        const x = (box % cols) * CELL + CELL / 2;
        const y = Math.floor(box / cols) * CELL + CELL / 2;
        return (
          <g key={box} transform={`translate(${x} ${y})`} data-box={box}>
            {/* keeps the measured size the same with or without the cookie */}
            <rect x={-8} y={-8} width={16} height={16} fill="transparent" />
            {owner === null ? (
              <g transform="scale(0.82)">
                <CookieShape />
              </g>
            ) : (
              <g className="animate-popIn" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                <MarkShape player={owner} />
              </g>
            )}
          </g>
        );
      })}

      {lines.map((owner, line) => {
        const path = linePath(game, line);
        const open = owner === null;
        return (
          <g
            key={line}
            role="button"
            aria-label={open ? describe(line) : `${describe(line)}, drawn`}
            aria-disabled={!open || !canPlay}
            tabIndex={open && canPlay ? 0 : -1}
            className="board-line"
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              if (canPlay && open) onLine(line);
            }}
          >
            {open ? (
              <path
                d={path}
                fill="none"
                stroke={line === aim ? colour : '#94a3b8'}
                strokeWidth={line === aim ? 1.6 : 0.5}
                strokeDasharray={line === aim ? undefined : '1 1.6'}
                strokeLinecap="round"
                opacity={line === aim ? 0.55 : canPlay ? 0.9 : 0}
              />
            ) : (
              <path
                d={path}
                pathLength={1}
                fill="none"
                stroke={playerStyle(owner).solid}
                strokeWidth={turnLines.includes(line) ? 1.9 : 1.3}
                strokeLinecap="round"
                className={line === lastLine ? 'draw-line' : undefined}
              />
            )}
          </g>
        );
      })}

      {Array.from({ length: (rows + 1) * (cols + 1) }, (_, i) => (
        <circle key={i} cx={(i % (cols + 1)) * CELL} cy={Math.floor(i / (cols + 1)) * CELL} r={1.3} fill="#1f2937" />
      ))}

      {/* counting aloud: 1, 2, 3… */}
      {lastLine !== null &&
        (() => {
          const { row, col, across } = linePlace(game, lastLine);
          return (
            <text
              key={`${lastLine}`}
              x={(col + (across ? 0.5 : 0)) * CELL}
              y={(row + (across ? 0 : 0.5)) * CELL + 3}
              textAnchor="middle"
              fontSize={11}
              fill={playerStyle(lines[lastLine] ?? 0).solid}
              stroke="#fdfcf8"
              strokeWidth={2}
              paintOrder="stroke"
              className="count-pop font-hand"
              aria-hidden="true"
            >
              {turnLines.length}
            </text>
          );
        })()}
    </svg>
  );
}
