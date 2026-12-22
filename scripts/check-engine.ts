// Run: npm run check (Node 22.18+ strips types natively, no tsx needed)
import assert from 'node:assert/strict';
import type { Game, Rng, SeatKind } from '../src/game/types.ts';
import { BOARD_SIZES } from '../src/game/constants.ts';
import { boxCount, boxesOfLine, horizontal, lineAt, lineCount, linesOfBox, vertical } from '../src/game/board.ts';
import { shuffledDeck, takeCard } from '../src/game/deck.ts';
import {
  defaultConfig, drawCard, drawHighCard, drawLine, newGame, openLines, passTurn, rematchStarter, scores, winners,
} from '../src/game/engine.ts';
import { chooseLine } from '../src/game/ai.ts';
import { validConfig, validSave } from '../src/game/storage.ts';

/** Small repeatable random source (mulberry32). */
function seeded(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const size = BOARD_SIZES.medium;
const h = (row: number, col: number) => horizontal(size, row, col);
const v = (row: number, col: number) => vertical(size, row, col);
const withCards = (game: Game, ...deck: number[]): Game => ({ ...game, deck });
const play = (game: Game, lines: number[]) => lines.reduce(drawLine, game);

// board: documented counts, and lines and boxes agree in both directions
assert.deepEqual(Object.values(BOARD_SIZES).map((s) => [boxCount(s), lineCount(s)]), [[12, 31], [20, 49], [30, 71]]);
for (const s of Object.values(BOARD_SIZES)) {
  const touching = Array.from({ length: lineCount(s) }, (): number[] => []);
  for (let b = 0; b < boxCount(s); b++) for (const l of linesOfBox(s, b)) touching[l].push(b);
  touching.forEach((boxes, line) => assert.deepEqual(boxesOfLine(s, line), boxes));
}

// taps: the nearest open line, nothing when unclear
const empty: null[] = Array(lineCount(size)).fill(null);
assert.equal(lineAt(size, empty, 0.5, 0.1), h(0, 0));
assert.equal(lineAt(size, empty, 1.1, 0.4), v(0, 1));
assert.equal(lineAt(size, empty, 5.2, 3.5), v(3, 5)); // just outside the edge still counts
assert.equal(lineAt(size, empty, 0.5, 0.5), null); // middle of a box
assert.equal(lineAt(size, empty, 1.02, 1.01), null); // on a dot
assert.equal(lineAt(size, empty, 8, 8), null); // far away
const threeSides = [...empty].map((_, l) => ([h(1, 1), h(2, 1), v(1, 1)].includes(l) ? 0 : null));
assert.equal(lineAt(size, threeSides, 1.5, 1.5), v(1, 2)); // only one side left: the middle works too
assert.equal(lineAt(size, threeSides, 1.5, 1), null); // on a line that is already drawn

// deck: four each of 1 to 6, shuffled, refilled when empty
const deck = shuffledDeck(seeded(1));
assert.deepEqual([...deck].sort(), [1, 2, 3, 4, 5, 6].flatMap((n) => [n, n, n, n]));
assert.notDeepEqual(shuffledDeck(seeded(2)), deck);
assert.deepEqual(takeCard([3, 5], seeded(1)), { card: 3, deck: [5] });
assert.equal(takeCard([], seeded(1)).deck.length, 23);

// the real game from the reel, line by line, read from the video (row 0 is the far side of the table)
const reel: { card: number; won: number; lines: number[] }[] = [
  { card: 4, won: 1, lines: [h(4, 0), v(3, 0), v(3, 1), h(3, 0)] },
  { card: 6, won: 2, lines: [h(4, 1), v(3, 2), h(3, 1), h(4, 2), v(3, 3), h(3, 2)] },
  { card: 1, won: 0, lines: [h(1, 0)] },
  { card: 5, won: 1, lines: [h(4, 3), v(3, 4), h(3, 3), h(4, 4), h(0, 3)] },
  { card: 4, won: 1, lines: [v(1, 0), v(1, 1), h(2, 0), h(1, 4)] },
  { card: 4, won: 2, lines: [v(3, 5), h(3, 4), v(2, 0), v(2, 1)] },
  { card: 3, won: 1, lines: [v(0, 4), v(0, 3), h(1, 3)] },
  { card: 4, won: 2, lines: [h(0, 4), v(0, 5), h(2, 1), v(2, 2)] },
  { card: 1, won: 0, lines: [h(2, 3)] },
  { card: 2, won: 1, lines: [v(1, 4), v(1, 3)] },
  { card: 4, won: 2, lines: [v(2, 4), h(2, 2), v(2, 3), h(1, 1)] },
  { card: 6, won: 4, lines: [h(0, 2), v(0, 2), h(1, 2), v(1, 2), h(0, 1), v(0, 1)] },
  { card: 5, won: 3, lines: [v(1, 5), h(2, 4), v(2, 5), h(0, 0), v(0, 0)] },
];
let g = withCards(newGame(), ...reel.map((t) => t.card));
reel.forEach(({ card, won, lines }, i) => {
  assert.equal(g.turn, i % 2);
  assert.equal(g.phase, 'draw');
  g = drawCard(g);
  assert.equal(g.card, card);
  assert.equal(g.linesLeft, card);
  g = play(g, lines);
  assert.equal(g.turnWon, won, `turn ${i + 1}`);
  assert.deepEqual(g.turnLines, lines);
});
assert.equal(g.phase, 'over');
assert.equal(g.boxes.map((b) => 'OX'[b!]).join(''), 'OXXOX' + 'OXXXO' + 'XXOOO' + 'OXXXX');
assert.deepEqual(scores(g), [8, 12]);
assert.deepEqual(g.bestTurn, [3, 4]);
assert.deepEqual(winners(g), [1]);
assert.equal(rematchStarter(g), 0);

// the turn passes even when a box was closed
g = play(drawCard(withCards(newGame(), 4)), [h(0, 0), h(1, 0), v(0, 0), v(0, 1)]);
assert.deepEqual(scores(g), [1, 0]);
assert.deepEqual([g.turn, g.phase, g.card, g.linesLeft], [1, 'draw', null, 0]);

// one shared line closes two boxes
g = play(drawCard(withCards(newGame(), 6, 1)), [h(0, 0), h(1, 0), v(0, 0), h(0, 1), h(1, 1), v(0, 2)]);
assert.deepEqual(scores(g), [0, 0]);
g = drawLine(drawCard(g), v(0, 1));
assert.deepEqual(scores(g), [0, 2]);

// moves that are not allowed change nothing
const fresh = newGame();
assert.equal(drawLine(fresh, 0), fresh); // no card yet
const drawn = drawCard(withCards(fresh, 3));
assert.equal(drawCard(drawn), drawn); // already has a card
for (const line of [-1, 49, 1.5, NaN]) assert.equal(drawLine(drawn, line), drawn);
const once = drawLine(drawn, 0);
assert.equal(drawLine(once, 0), once); // already drawn
assert.equal(drawn.lines[0], null); // earlier states are never changed

// last stage, 2 lines left: a bigger card is refused and the turn passes, an equal or smaller one is played
const ending = { ...fresh, lines: fresh.lines.map((_, l) => (l < 47 ? 0 : null)) };
const refused = drawCard(withCards(ending, 3, 2));
assert.deepEqual([refused.phase, refused.card, refused.linesLeft, refused.turn], ['toobig', 3, 0, 0]);
assert.equal(drawLine(refused, 47), refused); // nothing can be drawn
assert.equal(drawCard(refused), refused); // and no second card
g = passTurn(refused);
assert.deepEqual([g.phase, g.card, g.turn, openLines(g).length], ['draw', null, 1, 2]);
assert.equal(passTurn(g), g); // only a refused card passes the turn
g = drawCard(withCards(ending, 1));
assert.deepEqual([g.phase, g.linesLeft], ['lines', 1]);
g = drawCard(withCards(ending, 2));
assert.deepEqual([g.phase, g.linesLeft], ['lines', 2]);
g = play(g, [47, 48]);
assert.equal(g.phase, 'over');
assert.equal(drawCard(g), g);

// draws and the rematch starter
const finished = (counts: number[], starter = 0): Game => ({
  ...newGame(counts.length, size, starter),
  phase: 'over',
  boxes: counts.flatMap((n, player) => Array(n).fill(player)),
});
assert.deepEqual(winners(newGame()), []);
assert.deepEqual(winners(finished([10, 10])), [0, 1]);
assert.deepEqual(winners(finished([8, 4, 8])), [0, 2]);
assert.equal(rematchStarter(finished([12, 5, 3])), 2);
assert.equal(rematchStarter(finished([10, 10], 0)), 1);
assert.equal(rematchStarter(finished([10, 10], 1)), 0);
assert.equal(rematchStarter(finished([4, 12, 4], 0)), 2);
assert.equal(rematchStarter(finished([4, 12, 4], 2)), 0);

// player count and starter are clamped to the allowed ranges
assert.equal(newGame(1).playerCount, 2);
assert.equal(newGame(9).playerCount, 4);
assert.equal(newGame(2, size, 7).turn, 1);

// high card: the highest starts, and only tied players draw again
let ties = 0;
for (let seed = 0; seed < 300; seed++) {
  const count = 2 + (seed % 3);
  const { rounds, starter } = drawHighCard(count, seeded(seed));
  assert.deepEqual(rounds[0].map((d) => d.player), [...Array(count).keys()]);
  rounds.forEach((round, i) => {
    const highest = Math.max(...round.map((d) => d.card));
    const top = round.filter((d) => d.card === highest).map((d) => d.player);
    assert.deepEqual(top, i < rounds.length - 1 ? rounds[i + 1].map((d) => d.player) : [starter]);
  });
  if (rounds.length > 1) ties++;
}
assert.ok(ties > 0);

// full games finish for every player count, board and computer strength
function autoplay(kinds: Exclude<SeatKind, 'human'>[], board = size, seed = 0, starter = 0): Game {
  const rng = seeded(seed);
  let game = newGame(kinds.length, board, starter, rng);
  for (let steps = 0; game.phase !== 'over'; steps++) {
    assert.ok(steps < 10 * lineCount(board), 'game does not end');
    const before = game.turn;
    if (game.phase === 'draw') game = drawCard(game, rng);
    else if (game.phase === 'toobig') game = passTurn(game);
    else game = drawLine(game, chooseLine(game, kinds[game.turn], rng));
    if (game.turn !== before) assert.equal(game.turn, (before + 1) % kinds.length);
  }
  assert.equal(openLines(game).length, 0);
  assert.equal(scores(game).reduce((a, b) => a + b), boxCount(board));
  return game;
}
for (const board of Object.values(BOARD_SIZES)) {
  for (const count of [2, 3, 4]) {
    for (let seed = 0; seed < 20; seed++) {
      autoplay(Array(count).fill('easy'), board, seed, seed % count);
      autoplay(Array(count).fill('normal'), board, seed, seed % count);
    }
  }
}

// Normal beats Easy in at least 95 of 100 games, whoever starts
let wins = 0;
for (let seed = 0; seed < 100; seed++) {
  const w = winners(autoplay(['normal', 'easy'], size, seed, seed % 2));
  if (w.length === 1 && w[0] === 0) wins++;
}
assert.ok(wins >= 95, `Normal won only ${wins} of 100`);

// saved data: good data survives a round trip, damaged or old data is ignored
const config = defaultConfig();
const roundTrip = (x: unknown) => JSON.parse(JSON.stringify(x));
assert.deepEqual(validSave(roundTrip({ config, game: drawn })), { config, game: drawn });
for (const bad of [null, 5, {}, { config }, { config, game: {} }, { config, game: { ...drawn, lines: [] } }, { config, game: finished([10, 10]) }]) {
  assert.equal(validSave(roundTrip(bad)), null);
}
assert.equal(validConfig({ seats: [{ name: 'A', kind: 'human' }], size: 'medium' }), null);
assert.equal(validConfig({ ...config, size: 'huge' }), null);
assert.equal(validConfig({ seats: [null, null], size: 'small' }), null);

console.log(`check-engine: all assertions passed (Normal beat Easy ${wins} of 100)`);
