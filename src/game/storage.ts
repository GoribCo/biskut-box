// Best effort: with storage blocked (private mode etc.) the game still works, it just forgets.
import type { Game, GameConfig, Seat } from './types.ts';
import { BOARD_SIZES, MAX_PLAYERS, MIN_PLAYERS } from './constants.ts';
import { boxCount, lineCount } from './board.ts';

const CONFIG = 'biskut-box:config';
const SAVED = 'biskut-box:game';
const MUTED = 'biskut-box:muted';

export interface SavedGame {
  config: GameConfig;
  game: Game;
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable
  }
}

const isSeat = (s: Seat | null) => typeof s?.name === 'string' && ['human', 'easy', 'normal'].includes(s.kind);

export function validConfig(value: unknown): GameConfig | null {
  const c = value as GameConfig | null;
  const ok =
    Array.isArray(c?.seats) &&
    c.seats.length >= MIN_PLAYERS &&
    c.seats.length <= MAX_PLAYERS &&
    c.seats.every(isSeat) &&
    Object.keys(BOARD_SIZES).includes(c.size);
  return ok ? c : null;
}

/** Guards against data from an older version of the game. */
export function validSave(value: unknown): SavedGame | null {
  const s = value as SavedGame | null;
  const config = validConfig(s?.config);
  const g = s?.game;
  if (!config || !g) return null;
  const size = BOARD_SIZES[config.size];
  const ok =
    g.rows === size.rows &&
    g.cols === size.cols &&
    g.playerCount === config.seats.length &&
    ['draw', 'lines', 'toobig'].includes(g.phase) &&
    g.lines?.length === lineCount(size) &&
    g.boxes?.length === boxCount(size) &&
    [g.deck, g.turnLines, g.bestTurn].every(Array.isArray);
  return ok ? { config, game: g } : null;
}

export const loadConfig = () => validConfig(read(CONFIG));
export const saveConfig = (config: GameConfig) => write(CONFIG, config);
export const loadGame = () => validSave(read(SAVED));
export const saveGame = (saved: SavedGame | null) => write(SAVED, saved);
export const loadMuted = () => read(MUTED) === true;
export const saveMuted = (muted: boolean) => write(MUTED, muted);
