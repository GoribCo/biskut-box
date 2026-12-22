// The rules as plain functions: no React, no timers, and the random source is passed in.
// A move that is not allowed returns the same game object, so a mis-tap changes nothing.
import type { BoardSize, Game, GameConfig, HighCard, Player, Rng, SeatKind } from './types.ts';
import { BOARD_SIZES, MAX_PLAYERS, MIN_PLAYERS } from './constants.ts';
import { boxCount, boxesOfLine, lineCount, linesOfBox } from './board.ts';
import { shuffledDeck, takeCard } from './deck.ts';

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function defaultName(i: number, kind: SeatKind = 'human'): string {
  return `${kind === 'human' ? 'Player' : 'Bot'} ${i + 1}`;
}

export function defaultConfig(): GameConfig {
  return {
    seats: Array.from({ length: MIN_PLAYERS }, (_, i) => ({ name: defaultName(i), kind: 'human' as const })),
    size: 'medium',
  };
}

export function newGame(
  playerCount: number = MIN_PLAYERS,
  { rows, cols }: BoardSize = BOARD_SIZES.medium,
  starter: Player = 0,
  rng: Rng = Math.random
): Game {
  const count = clamp(playerCount, MIN_PLAYERS, MAX_PLAYERS);
  const first = clamp(starter, 0, count - 1);
  return {
    rows,
    cols,
    playerCount: count,
    lines: Array(lineCount({ rows, cols })).fill(null),
    boxes: Array(boxCount({ rows, cols })).fill(null),
    starter: first,
    turn: first,
    phase: 'draw',
    card: null,
    linesLeft: 0,
    deck: shuffledDeck(rng),
    turnLines: [],
    turnWon: 0,
    bestTurn: Array(count).fill(0),
  };
}

export function openLines(game: Game): number[] {
  return game.lines.flatMap((owner, line) => (owner === null ? [line] : []));
}

export function drawCard(game: Game, rng: Rng = Math.random): Game {
  if (game.phase !== 'draw') return game;
  const { card, deck } = takeCard(game.deck, rng);
  const drawn = { ...game, card, deck, turnLines: [], turnWon: 0 };
  // near the end only a card up to the number of lines left is accepted
  if (card > openLines(game).length) return { ...drawn, phase: 'toobig', linesLeft: 0 };
  return { ...drawn, phase: 'lines', linesLeft: card };
}

const nextTurn = (game: Game): Game => ({
  ...game,
  phase: 'draw',
  card: null,
  turn: (game.turn + 1) % game.playerCount,
});

/** After a card that is too big: nothing is drawn and the next player tries. */
export function passTurn(game: Game): Game {
  return game.phase === 'toobig' ? nextTurn(game) : game;
}

export function drawLine(game: Game, line: number): Game {
  if (game.phase !== 'lines' || game.lines[line] !== null) return game; // also rejects unknown lines
  const lines = [...game.lines];
  lines[line] = game.turn;

  const closed = boxesOfLine(game, line).filter((b) => linesOfBox(game, b).every((l) => lines[l] !== null));
  const boxes = game.boxes.map((owner, b) => (closed.includes(b) ? game.turn : owner));
  const turnWon = game.turnWon + closed.length;

  const next: Game = {
    ...game,
    lines,
    boxes,
    linesLeft: game.linesLeft - 1,
    turnLines: [...game.turnLines, line],
    turnWon,
    bestTurn: game.bestTurn.map((n, p) => (p === game.turn ? Math.max(n, turnWon) : n)),
  };
  if (openLines(next).length === 0) return { ...next, phase: 'over' };
  if (next.linesLeft > 0) return next;
  // the turn always passes, even if a box was closed
  return nextTurn(next);
}

/** Cookies won by each player, in seat order. */
export function scores(game: Game): number[] {
  const totals: number[] = Array(game.playerCount).fill(0);
  for (const owner of game.boxes) if (owner !== null) totals[owner]++;
  return totals;
}

/** Players with the most cookies. More than one means a draw. Empty until the game is over. */
export function winners(game: Game): Player[] {
  if (game.phase !== 'over') return [];
  const totals = scores(game);
  const best = Math.max(...totals);
  return totals.flatMap((s, player) => (s === best ? [player] : []));
}

/** Fewest cookies starts the rematch. If tied, whoever comes soonest after the last starter. */
export function rematchStarter(game: Game): Player {
  const totals = scores(game);
  const fewest = Math.min(...totals);
  let player = (game.starter + 1) % game.playerCount;
  while (totals[player] !== fewest) player = (player + 1) % game.playerCount;
  return player;
}

/** Everyone draws a card and the highest starts. Players tied for highest draw again. */
export function drawHighCard(playerCount: number, rng: Rng = Math.random): HighCard {
  let deck = shuffledDeck(rng);
  let players: Player[] = Array.from({ length: playerCount }, (_, i) => i);
  const rounds: HighCard['rounds'] = [];
  while (players.length > 1) {
    const round = players.map((player) => {
      const taken = takeCard(deck, rng);
      deck = taken.deck;
      return { player, card: taken.card };
    });
    rounds.push(round);
    const highest = Math.max(...round.map((d) => d.card));
    players = round.filter((d) => d.card === highest).map((d) => d.player);
  }
  return { rounds, starter: players[0] };
}
