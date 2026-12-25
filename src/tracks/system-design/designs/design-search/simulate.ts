import { latest, luck, simulation, until, type StageProps } from '@/kinds/designs/simulation'

const MEDICINES = ['Pantoprazole 40', 'Paracetamol 500', 'Paracetamol 650', 'Paracetamol drops', 'Paraffin cream', 'Paroxetine 20', 'Penicillin V', 'Pilocarpine', 'Prednisolone 5']
export const search = (text: string) => MEDICINES.filter((name) => name.toLowerCase().startsWith(text)).slice(0, 4)

/** They type one word, read, and then look for something else that begins in the same way. */
const WORDS = ['paracetamol', 'para']
/** Nobody types like a machine. The rhythm is the same in every run, so that only the knobs make a difference. */
const finger = luck(5)
const KEYS = WORDS.flatMap((word, nth) => [...word].map((_, i) => ({ text: word.slice(0, i + 1), rests: 0.4 + 1.2 * finger(), pause: nth && !i ? 1300 : 0 })))

type Request = { text: string; key: number; sent: number; arrives: number; ignored?: boolean }
type Settings = { speed: number; delay: number; spread: number; wait: number; keep: boolean; rule: 'any' | 'newest' | 'forward' }

function play({ speed, delay, spread, wait, keep, rule }: Settings, seed: number) {
  const chance = luck(seed)
  let clock = 300
  const keys = KEYS.map(({ text, rests, pause }) => ({ text, at: (clock += (1000 / speed) * rests + pause) }))

  const requests: Request[] = []
  const shown: { at: number; text: string; key: number; kept?: boolean }[] = []
  keys.forEach(({ text, at }, key) => {
    if (keep && requests.some((r) => r.text === text && r.arrives <= at)) return shown.push({ at, text, key, kept: true })
    const sent = at + wait
    // Most answers take about as long as the first one, and a few take five times as long.
    if (sent < (keys[key + 1]?.at ?? Infinity)) requests.push({ text, key, sent, arrives: sent + delay * (1 + (spread / 25) * chance() ** 3) })
  })

  for (const request of requests.toSorted((a, b) => a.arrives - b.arrives)) {
    const { text, key, arrives: at } = request
    const asked = Math.max(...requests.filter((r) => r.sent <= at).map((r) => r.key), ...shown.filter((s) => s.kept && s.at <= at).map((s) => s.key))
    const onScreen = latest(shown.toSorted((a, b) => a.at - b.at), at)?.key ?? -1
    request.ignored = rule === 'newest' ? key < asked : rule === 'forward' ? key < onScreen : false
    if (!request.ignored) shown.push({ at, text, key })
  }
  shown.sort((a, b) => a.at - b.at)

  const settled = Math.max(keys.at(-1)!.at, ...requests.map((r) => r.arrives))
  return { keys, requests, shown, settled, end: settled + 900 }
}

/** How many keys the list is behind the field. */
const behind = ({ keys, shown }: ReturnType<typeof play>, t: number) => until(keys, t).length - 1 - (latest(shown, t)?.key ?? -1)
const isRight = (run: ReturnType<typeof play>) => behind(run, run.end) === 0
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`

const it = simulation({
  knobs: {
    speed: { label: 'They type', value: 5, from: 2, to: 10, show: (n) => `${n} letters a second` },
    delay: { label: 'Network: an answer takes', value: 250, from: 50, to: 1000, step: 50, show: (n) => `${n} ms` },
    spread: { label: 'Network: a few take longer', value: 10, from: 0, to: 100, step: 10, show: (n) => (n ? `up to ${(1 + n / 25).toFixed(1)}×` : 'no') },
    wait: { label: 'Ask after a pause of', value: 0, from: 0, to: 500, step: 25, show: (n) => (n ? `${n} ms` : 'no pause') },
    keep: { label: 'Keep the answers', value: false },
    rule: { label: 'Show an answer', value: 'any', options: { any: 'Always', newest: 'Only to the last question', forward: 'Unless a newer one is there' } },
  },
  run(settings) {
    const run = play(settings, 23)
    return {
      ...run,
      /** The same settings on thirty other days. */
      always: Array.from({ length: 30 }, (_, day) => play(settings, day + 60)).every(isRight),
      /** How long it takes until the medicine is in the list for the first time. */
      tap: run.shown.find(({ text }) => search(text).includes('Paracetamol 500'))!.at - run.keys[0]!.at,
    }
  },
  pace: 550,
  clock: seconds,
  meters: [
    { label: 'Requests', at: (run, t) => run.requests.filter((r) => r.sent <= t).length },
    { label: 'Keys that the list is behind', at: behind },
    { label: 'Wait for the right medicine', at: ({ keys, tap }, t) => Math.max(0, Math.min(tap, t - keys[0]!.at)), show: seconds },
  ],
  goals: {
    lie: {
      task: 'Make it lie: all answers are there, and the list still belongs to other letters.',
      why: 'An answer to older letters took a slower way and came last. The page shows whatever comes last, and nothing corrects it any more.',
      reached: (run, t) => t >= run.settled && behind(run, t) > 0,
    },
    honest: {
      task: 'Turn both knobs of the network to the maximum, and find a page that is still right in the end, on every day of the month.',
      why: 'The page knows which question an answer belongs to, and it never goes back to an older one. Now the network may do what it likes.',
      reached: (run, t, { delay, spread }) => t === run.end && delay === 1000 && spread === 100 && run.always,
    },
    cheap: {
      task: 'At most 9 requests, never the same question twice, and the right medicine is in the list within half a second.',
      why: 'A short pause skips the letters that come in a rush, and most of the second word is free, because its answers are still there. A longer pause would save even more, but then the list comes when the word is finished, and nobody needs it any more.',
      reached: (run, t) => t === run.end && run.requests.length <= 9 && new Set(run.requests.map((r) => r.text)).size === run.requests.length && run.tap < 500,
    },
  },
  moments: ({ keys }) => [{ at: keys[0]!.at, name: '“paracetamol”' }, { at: keys[WORDS[0]!.length]!.at, name: '“para” again' }],
  model: 'A model with one person and one server. The rhythm of the fingers is always the same.',
})
export default it
export type Props = StageProps<typeof it>
