import { Bot } from 'lucide-react';
import type { Player, Seat } from '@/game/types';
import { playerStyle } from '@/game/constants';
import { CookieIcon } from './Cookie';
import { MarkBadge } from './Mark';

interface ScoreBarProps {
  seats: Seat[];
  scores: number[];
  /** The player whose turn it is, null when the game is over. */
  active: Player | null;
}

export function ScoreBar({ seats, scores, active }: ScoreBarProps) {
  return (
    <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${seats.length}, minmax(0, 1fr))` }}>
      {seats.map((seat, i) => (
        <li
          key={i}
          data-score={i}
          aria-current={i === active || undefined}
          className={`flex flex-col items-center rounded-2xl border px-1 py-1.5 transition-colors ${
            i === active ? 'border-gold-300 bg-felt-950/80 name-glow text-gold-300' : 'border-white/10 bg-white/5'
          }`}
        >
          <span className="flex w-full items-center justify-center gap-1 text-sm font-bold" style={{ color: playerStyle(i).name }}>
            {seat.kind !== 'human' && <Bot className="h-3 w-3 shrink-0" aria-label="Computer" />}
            <span className="truncate">{seat.name}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5">
            <MarkBadge player={i} className="h-6 w-6" />
            <span key={scores[i]} className="animate-floatUp font-hand text-2xl leading-none text-white tabular-nums">
              {scores[i]}
            </span>
            <CookieIcon className="h-4 w-4" />
          </span>
        </li>
      ))}
    </ul>
  );
}
