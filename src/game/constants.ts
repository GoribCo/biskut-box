import type { BoardSize, BoardSizeName } from './types.ts';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;

export const BOARD_SIZES: Record<BoardSizeName, BoardSize> = {
  small: { rows: 3, cols: 4 },
  medium: { rows: 4, cols: 5 },
  large: { rows: 5, cols: 6 },
};

/** The deck holds COPIES of each card from 1 to MAX_CARD. */
export const MAX_CARD = 6;
export const COPIES = 4;

/** Pauses, ms. */
export const COMPUTER_CARD_MS = 900;
export const COMPUTER_LINE_MS = 650;
export const TOO_BIG_MS = 2200;
export const GAME_OVER_MS = 1800;

export type MarkName = 'circle' | 'cross' | 'triangle' | 'star';

export interface PlayerStyle {
  mark: MarkName;
  /** Marker colour on the white board. */
  solid: string;
  /** The player's name on the dark green background. */
  name: string;
  gradient: string;
}

export const PLAYER_STYLES: PlayerStyle[] = [
  { mark: 'circle', solid: '#db2777', name: '#f9a8d4', gradient: 'from-pink-500 to-pink-700' },
  { mark: 'cross', solid: '#1f2937', name: '#c4b5fd', gradient: 'from-slate-600 to-slate-800' },
  { mark: 'triangle', solid: '#0369a1', name: '#7dd3fc', gradient: 'from-sky-500 to-sky-700' },
  { mark: 'star', solid: '#15803d', name: '#bef264', gradient: 'from-green-600 to-green-800' },
];

export function playerStyle(player: number): PlayerStyle {
  return PLAYER_STYLES[player % PLAYER_STYLES.length];
}
