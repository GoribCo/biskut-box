// Geometry of the board. A line is a number: all horizontal lines first, row by row, then all
// vertical lines, row by row. Boxes are numbered row by row. Positions are in box widths.
import type { BoardSize } from './types.ts';

export const boxCount = ({ rows, cols }: BoardSize) => rows * cols;
export const lineCount = ({ rows, cols }: BoardSize) => (rows + 1) * cols + rows * (cols + 1);

/** The line from dot (row, col) to the dot on its right. */
export const horizontal = ({ cols }: BoardSize, row: number, col: number) => row * cols + col;

/** The line from dot (row, col) to the dot below it. */
export const vertical = ({ rows, cols }: BoardSize, row: number, col: number) =>
  (rows + 1) * cols + row * (cols + 1) + col;

/** Where a line starts, and whether it runs across or down from there. */
export function linePlace(size: BoardSize, line: number): { row: number; col: number; across: boolean } {
  const across = line < (size.rows + 1) * size.cols;
  const i = across ? line : line - (size.rows + 1) * size.cols;
  const perRow = across ? size.cols : size.cols + 1;
  return { row: Math.floor(i / perRow), col: i % perRow, across };
}

/** The four lines around a box: top, bottom, left, right. */
export function linesOfBox(size: BoardSize, box: number): number[] {
  const row = Math.floor(box / size.cols);
  const col = box % size.cols;
  return [
    horizontal(size, row, col),
    horizontal(size, row + 1, col),
    vertical(size, row, col),
    vertical(size, row, col + 1),
  ];
}

/** The one or two boxes a line touches. */
export function boxesOfLine(size: BoardSize, line: number): number[] {
  const { rows, cols } = size;
  const { row, col, across } = linePlace(size, line);
  const boxes: number[] = [];
  if (across) {
    if (row > 0) boxes.push((row - 1) * cols + col);
    if (row < rows) boxes.push(row * cols + col);
  } else {
    if (col > 0) boxes.push(row * cols + col - 1);
    if (col < cols) boxes.push(row * cols + col);
  }
  return boxes;
}

/** Furthest a tap may be from a line, and how much closer it must be than to the next open line. */
const REACH = 0.6;
const CLEAR = 0.1;

/**
 * The open line a tap at (x, y) means, or null when it is unclear: near a dot, or in the middle of
 * a box with several open sides. Distance is measured so each line owns the diamond around it.
 */
export function lineAt(size: BoardSize, lines: readonly (number | null)[], x: number, y: number): number | null {
  let best = Infinity;
  let second = Infinity;
  let found: number | null = null;
  lines.forEach((owner, line) => {
    if (owner !== null) return;
    const { row, col, across } = linePlace(size, line);
    const d = across
      ? Math.abs(y - row) + Math.abs(x - col - 0.5)
      : Math.abs(x - col) + Math.abs(y - row - 0.5);
    if (d < best) [second, best, found] = [best, d, line];
    else if (d < second) second = d;
  });
  return best <= REACH && second - best >= CLEAR ? found : null;
}
