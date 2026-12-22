export type GameStatus = 'home' | 'setup' | 'highcard' | 'playing' | 'results';

/** Seat number, 0 to playerCount - 1. */
export type Player = number;

/** Who sits in a seat: a person, or a computer of some strength. */
export type SeatKind = 'human' | 'easy' | 'normal';

export interface Seat {
  name: string;
  kind: SeatKind;
}

export interface BoardSize {
  rows: number;
  cols: number;
}

export type BoardSizeName = 'small' | 'medium' | 'large';

export interface GameConfig {
  /** One entry per player; its length is the player count. */
  seats: Seat[];
  size: BoardSizeName;
}

export interface Game extends BoardSize {
  playerCount: number;
  /** Who drew each line, null while open. */
  lines: (Player | null)[];
  /** Who won each cookie, null while it is still there. */
  boxes: (Player | null)[];
  starter: Player;
  turn: Player;
  /** 'toobig': the card is higher than the lines left, so the turn is about to pass. */
  phase: 'draw' | 'lines' | 'toobig' | 'over';
  /** The current card, null until one is drawn. */
  card: number | null;
  /** Lines the current player still has to draw. */
  linesLeft: number;
  deck: number[];
  /** Lines of the turn being played, or of the last turn while waiting for a card. */
  turnLines: number[];
  /** Cookies won in that turn. */
  turnWon: number;
  /** Most cookies each player won in one turn. */
  bestTurn: number[];
}

export interface HighCard {
  /** More than one round means there was a tie. */
  rounds: { player: Player; card: number }[][];
  starter: Player;
}

/** Returns 0 <= n < 1, like Math.random. */
export type Rng = () => number;
