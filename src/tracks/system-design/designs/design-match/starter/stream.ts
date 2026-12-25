/** One piece holds two seconds of the match. */
export const PIECE = 2
/** Every piece exists in four sizes. `rate` says how many Mbit one second of it weighs. */
export const SIZES = [
  { lines: 360, rate: 0.4 },
  { lines: 540, rate: 2 },
  { lines: 720, rate: 3 },
  { lines: 1080, rate: 6 },
] as const
export type Lines = (typeof SIZES)[number]['lines']
/** `seconds` says how long its way through the line has taken. */
export type Piece = { number: number; lines: Lines; seconds: number }
/** A score, and the second of the match to which it belongs. */
export type News = { at: number; text: string }

const pause = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000))
/** Mbit a second. Every half a minute, there is a tunnel. */
const speed = () => ((performance.now() / 1000) % 30 > 18 ? 2 : 12)

/** Loads one piece. The first one has the number 0. Some get lost on their way, and then it throws. */
export async function load(number: number, lines: Lines): Promise<Piece> {
  const start = performance.now()
  let left = SIZES.find((size) => size.lines === lines)!.rate * PIECE
  while (left > 0) {
    await pause(0.05)
    left -= speed() * 0.05
  }
  if (Math.random() < 0.04) throw new Error('This piece got lost.')
  return { number, lines, seconds: (performance.now() - start) / 1000 }
}

/** Every twelve seconds, somebody throws a ball. It brings so many runs. */
const RUNS = [1, 4, 0, 6, 2, 0]
export const ballAt = (second: number) => {
  const ball = Math.floor((second - 8) / 12)
  return { ball, since: (second - 8) % 12, runs: RUNS[ball % 6] ?? 0 }
}

/** The score, straight from the stadium. It is some seconds ahead of the picture. */
export function listen(hear: (news: News) => void) {
  let [runs, ball] = [150, 0]
  let timer: ReturnType<typeof setTimeout>
  const next = () => {
    runs += RUNS[ball % 6]!
    hear({ at: 10 + ball++ * 12, text: `Pune ${runs}` })
    timer = setTimeout(next, 12_000)
  }
  hear({ at: 0, text: `Pune ${runs}` })
  timer = setTimeout(next, 4000)
  return () => clearTimeout(timer)
}
