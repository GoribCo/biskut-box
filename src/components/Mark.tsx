import type { Player } from '@/game/types';
import { playerStyle, type MarkName } from '@/game/constants';

const SHAPES: Record<MarkName, string> = {
  circle: 'M 0.6 -5.4 C -3.6 -5.9 -6 -2.6 -5.5 0.8 C -5 4.4 -1.6 6 1.4 5.3 C 4.8 4.5 6 1 5.2 -1.8 C 4.4 -4.6 2 -5.6 -0.8 -5',
  cross: 'M -5 -4.8 C -2 -1.8 1.8 2 5.2 4.9 M 5 -5 C 2 -2 -1.8 1.6 -5.2 5',
  triangle: 'M 0.2 -5.6 L 5.6 4.6 L -5.5 4.8 Z',
  star: 'M 0 -6 L 1.8 -1.9 L 6 -1.7 L 2.8 1.2 L 3.8 5.4 L 0.1 3.1 L -3.6 5.5 L -2.8 1.1 L -6 -1.6 L -1.8 -2 Z',
};

/** A player's hand-drawn mark centred on 0,0, for use inside any svg. */
export function MarkShape({ player }: { player: Player }) {
  const { mark, solid } = playerStyle(player);
  return (
    <path d={SHAPES[mark]} fill="none" stroke={solid} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
  );
}

/** The mark on a white disc, so every colour is readable on the dark screens. */
export function MarkBadge({ player, className = 'h-9 w-9' }: { player: Player; className?: string }) {
  return (
    <svg viewBox="-10 -10 20 20" className={`shrink-0 ${className}`} role="img" aria-label={playerStyle(player).mark}>
      <circle r={9.6} fill="#fdfcf8" />
      <MarkShape player={player} />
    </svg>
  );
}
