import { PIECE, SIZES, type Lines, type Piece } from './stream'

export const SMALLEST = SIZES[0].lines
const [ENOUGH, RESERVE] = [4, 0.7]
const indexOf = (lines: Lines) => SIZES.findIndex((size) => size.lines === lines)

/** The size of the next piece. It only knows what was loaded, and how much is in store. So it can be tested without a line, a player or React. */
export function nextSize(loaded: Piece[], stored: number): Lines {
  if (stored < ENOUGH || !loaded.length) return SMALLEST
  const speeds = loaded.slice(-3).map(({ lines, seconds }) => (SIZES[indexOf(lines)]!.rate * PIECE) / seconds)
  const carries = Math.min(...speeds) * RESERVE
  const best = SIZES.findLastIndex(({ rate }) => rate <= carries)
  // Upwards one step at a time, and downwards at once.
  const step = indexOf(loaded.at(-1)!.lines) + 1
  return SIZES[Math.max(0, Math.min(best, step))]!.lines
}
