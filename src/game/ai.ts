import type { Game, Rng, SeatKind } from './types.ts';
import { boxesOfLine, linesOfBox } from './board.ts';
import { openLines } from './engine.ts';

const pick = <T>(items: T[], rng: Rng): T => items[Math.floor(rng() * items.length)];

/** The line a computer player draws next. Easy is random; Normal grabs cookies and avoids giving them away. */
export function chooseLine(game: Game, kind: Exclude<SeatKind, 'human'>, rng: Rng = Math.random): number {
  const open = openLines(game);
  if (kind === 'easy') return pick(open, rng);

  const missing = (box: number) => linesOfBox(game, box).filter((l) => game.lines[l] === null);

  // the box that needs the fewest lines, if this turn has enough of them
  const cheapest = game.boxes
    .flatMap((owner, box) => (owner === null ? [missing(box)] : []))
    .reduce((a, b) => (b.length < a.length ? b : a));
  if (cheapest.length <= game.linesLeft) return pick(cheapest, rng);

  // otherwise leave every box as far from closing as possible
  const safety = (line: number) => Math.min(...boxesOfLine(game, line).map((b) => missing(b).length));
  const safest = Math.max(...open.map(safety));
  return pick(open.filter((l) => safety(l) === safest), rng);
}
