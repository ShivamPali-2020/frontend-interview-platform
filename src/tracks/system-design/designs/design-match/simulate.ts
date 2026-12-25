import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** The sizes of the picture, and what one second of each weighs in Mbit. Apple suggests them for H.264. */
export const SIZES = [
  { lines: 234, rate: 0.145 },
  { lines: 360, rate: 0.365 },
  { lines: 432, rate: 1.1 },
  { lines: 540, rate: 2 },
  { lines: 720, rate: 3 },
  { lines: 1080, rate: 6 },
]
export const SHARP = 720
/** Seconds. The three balls, the tunnel, and the end of the match on the stage. */
export const BALLS = [6, 24, 44]
export const TUNNEL = [26, 40] as const
const [STEP, FINISH, LONGEST] = [0.05, 48.5, 150]
/** A piece can be loaded one second after its last moment. And every request takes a moment before something arrives. */
const [READY, ASK] = [1, 0.1]
const VIEWERS = 1_000_000

/** So fast is the line. In the tunnel, one eighth is left. */
export const speedAt = (line: number, t: number) => {
  const inside = Math.min(1, Math.max(0, (t - TUNNEL[0]) / 1.5), Math.max(0, (TUNNEL[1] - t) / 1.5))
  return line * (1 - 0.875 * inside) * (1 + 0.08 * Math.sin(t * 1.3))
}

type Settings = { line: number; quality: 'best' | 'low' | 'auto'; length: number; ahead: number; score: 'now' | 'picture' }
/** One piece of the match, from the second `from` on. It was asked for at `at`, and was there at `done`. */
export type Piece = { from: number; at: number; done: number; size: number }
/** Until `until`, the picture stands still. */
type Halt = { at: number; until: number }

function watch({ line, quality, length, ahead }: Settings) {
  // The newest piece that is ready, and before it as many as the player wants to keep.
  const first = (Math.floor(-READY / length) - Math.ceil(ahead / length)) * length
  const pieces: Piece[] = []
  const halts: Halt[] = []
  const positions = [first]
  let [position, loaded] = [first, first]
  let loading: { from: number; at: number; size: number; left: number } | undefined
  let speed = 0

  for (let step = 1; position < FINISH && step * STEP < LONGEST; step++) {
    const t = step * STEP
    if (!loading && loaded + length + READY <= t) {
      const stored = loaded - position
      // The sharpest one that is there in time, with a reserve. Before the first piece, nobody knows the line.
      const inTime = SIZES.findLastIndex(({ rate }) => (rate * length) / speed <= 0.7 * Math.min(stored, length))
      const size = quality === 'best' ? SIZES.length - 1 : quality === 'low' || !speed ? 0 : Math.max(0, inTime)
      loading = { from: loaded, at: t, size, left: SIZES[size]!.rate * length }
    }
    if (loading && t > loading.at + ASK) {
      loading.left -= speedAt(line, t) * STEP
      if (loading.left <= 0) {
        const { from, at, size } = loading
        pieces.push({ from, at, done: t, size })
        speed = (SIZES[size]!.rate * length) / (t - at)
        loaded += length
        loading = undefined
      }
    }
    if (position + STEP <= loaded + 1e-9) position += STEP
    else if (halts.at(-1)?.until === (step - 1) * STEP) halts.at(-1)!.until = t
    else halts.push({ at: t - STEP, until: t })
    positions.push(position)
  }
  return { pieces, halts, positions, length, end: (positions.length - 1) * STEP }
}

export type Run = ReturnType<typeof watch>
/** The second of the match that one can see. */
export const seenAt = ({ positions }: Run, t: number) => positions[Math.min(positions.length - 1, Math.max(0, Math.round(t / STEP)))]!
export const behindAt = (run: Run, t: number) => t - seenAt(run, t)
/** So much is loaded, in seconds of the match. */
export const loadedAt = (run: Run, t: number) => (run.pieces.findLast(({ done }) => done <= t)?.from ?? run.positions[0]! - run.length) + run.length
/** The piece on the screen. Before the first one, there is none. */
export const pieceAt = (run: Run, t: number) => run.pieces.find(({ from, done }) => done <= t && from + run.length > seenAt(run, t) - 1e-6)
export const stands = (run: Run, t: number) => run.halts.some(({ at, until }) => t >= at && t < until)
/** So long the picture has stood still. Waiting for the very first piece does not count. */
export const stoodAt = (run: Run, t: number) => run.halts.filter(({ at }) => at > 0).reduce((sum, { at, until }) => sum + Math.max(0, Math.min(t, until) - at), 0)
/** How much of what one has seen was sharp, from 0 to 1. */
export function sharpAt(run: Run, t: number) {
  const [start, seen] = [run.positions[0]!, seenAt(run, t)]
  const sharp = run.pieces.filter(({ size }) => SIZES[size]!.lines >= SHARP).reduce((sum, { from }) => sum + Math.max(0, Math.min(seen, from + run.length) - from), 0)
  return seen > start ? sharp / (seen - start) : 0
}

const seconds = (n: number) => `${n.toFixed(1)} s`
const isSmooth = (run: Run, t: number) => t >= run.end && run.end < LONGEST - 1 && stoodAt(run, t) === 0 && sharpAt(run, t) >= 0.6

const it = simulation({
  knobs: {
    line: { label: 'The line in the train', value: 6, from: 1, to: 12, show: (n) => `${n} Mbit a second` },
    quality: { label: 'The player takes', value: 'low', options: { low: 'always the smallest picture', best: 'always the sharpest one', auto: 'the sharpest one that is there in time' } },
    length: { label: 'One piece of video lasts', value: 6, from: 1, to: 10, show: (n) => (n === 1 ? '1 second' : `${n} seconds`) },
    ahead: { label: 'The player keeps ready', value: 6, from: 2, to: 30, step: 2, show: (n) => `${n} seconds` },
    score: { label: 'The score appears', value: 'now', options: { now: 'as soon as it is there', picture: 'together with the picture' } },
  },
  run: (settings) => watch(settings),
  pace: 2,
  clock: (t) => `22:47:${String(Math.floor(t) % 60).padStart(2, '0')}`,
  meters: [
    { label: 'Behind the stadium', at: behindAt, show: seconds },
    { label: 'Stood still', at: stoodAt, show: seconds, limit: { over: 0.01, what: 'The match goes on without you.' } },
    { label: 'Sharp so far', at: (run, t) => sharpAt(run, t) * 100, show: (n) => `${Math.round(n)} %` },
    { label: 'Requests a second, for a million people', at: ({ length }) => VIEWERS / length, show: (n) => Math.round(n).toLocaleString('en') },
  ],
  goals: {
    frozen: {
      task: 'The picture stands still for ten seconds or more.',
      why: 'The sharpest picture weighs 40 times as much as the smallest one. A player that never looks at the line keeps asking for something that cannot arrive in time.',
      reached: (run, t) => stoodAt(run, t) >= 10,
    },
    smooth: {
      task: 'The picture is sharp for at least 60 % of the time, and it never stands still.',
      why: 'Outside of the tunnel, the player takes what the line can carry. In the tunnel, a small picture is better than none, and the store covers the time until it has noticed.',
      reached: isSmooth,
    },
    close: {
      task: 'The same again, less than 13 seconds behind the stadium. The score never says it first, and 500,000 requests a second are the limit.',
      why: 'Short pieces make the player quick: it notices the tunnel earlier, and needs a smaller store. But each piece is a request. And if the score has to wait for the picture anyway, it needs the time of the ball, not the time of its arrival.',
      reached: (run, t, { score, length }) => isSmooth(run, t) && behindAt(run, t) < 13 && score === 'picture' && VIEWERS / length <= 500_000,
    },
  },
  moments: ({ end }) => [{ at: BALLS[1]!, name: 'four runs' }, { at: TUNNEL[0], name: 'the tunnel' }, { at: BALLS[2]!, name: 'the last ball' }].filter(({ at }) => at < end),
  model: 'One viewer in a train, with a tunnel that is always in the same place. A real player jumps forward or plays a little faster if it has fallen behind. This one just stays behind.',
})
export default it
export type Props = StageProps<typeof it>
