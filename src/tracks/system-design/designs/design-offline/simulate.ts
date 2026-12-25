import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** Hours since eight o'clock. The tablet leaves at nine. At one, its battery is empty, and it starts again. At six, everybody goes home. */
const [LEAVES, RESTART, EVENING] = [1, 5, 10]
/** One child every quarter of an hour. */
const [FIRST, EVERY, COUNT] = [0.5, 0.25, 36]
/** What it takes to send one record. */
const SEND = 0.02
/** The clinic and the tablet change the same two children, but different things of number 7, and the same thing of number 9. */
const [PHONE_7, WEIGHT_7, OLD_9, NEW_9] = [2.5, 3, 2, 4]

type Settings = { gap: number; save: 'server' | 'page' | 'disk'; app: boolean; rule: 'last' | 'clock' | 'fields'; clock: number }
/** A record of the day. It is on the server from `arrives` on, or it disappears when it is `gone`. */
export type Entry = { child: number; at: number; paper: boolean; arrives: number; gone: number }
/** A change of one of the two children, and what happens to it when the two versions meet. */
export type Change = { child: number; what: 'Weight' | 'Phone' | 'Address'; value: string; from: 'tablet' | 'clinic'; seen: number; gone: number; asks: number }

function day({ gap, save, app, rule, clock }: Settings) {
  const back = LEAVES + gap
  const isOnline = (t: number) => t < LEAVES || t >= back
  // Without its own files, the app cannot start again before the network is back.
  const opens = app || isOnline(RESTART) ? RESTART : back
  let free = back

  function write(child: number, at: number): Entry {
    const it = { child, at, paper: false, arrives: Infinity, gone: Infinity }
    if ((at >= RESTART && at < opens) || (save === 'server' && !isOnline(at))) return { ...it, paper: true }
    if (isOnline(at)) return { ...it, arrives: at + SEND }
    // The memory of a page ends with the page.
    if (save === 'page' && at < RESTART && back > RESTART) return { ...it, gone: RESTART }
    return { ...it, arrives: (free += SEND) }
  }

  const entries = Array.from({ length: COUNT }, (_, i) => write(10 + i, FIRST + i * EVERY))
  const [weight, address] = [write(7, WEIGHT_7).arrives, write(9, OLD_9).arrives]
  // They only meet if the tablet has not heard about the change of the clinic before it sends its own.
  const meets = { 7: isOnline(WEIGHT_7) ? Infinity : weight, 9: address > NEW_9 ? address : Infinity }
  const laterOnTablet = { 7: WEIGHT_7 + clock > PHONE_7, 9: OLD_9 + clock > NEW_9 }
  const wins = (child: 7 | 9) => rule === 'last' || (rule === 'clock' && laterOnTablet[child])
  const lost = (child: 7 | 9, isLost: boolean) => (rule !== 'fields' && isLost ? meets[child] : Infinity)
  const changes: Change[] = [
    { child: 7, what: 'Weight', value: '11.2 kg', from: 'tablet', seen: weight, gone: lost(7, !wins(7)), asks: Infinity },
    { child: 7, what: 'Phone', value: '… 58', from: 'clinic', seen: PHONE_7, gone: lost(7, wins(7)), asks: Infinity },
    // The address on the tablet is the older one. It is right that it goes.
    { child: 9, what: 'Address', value: 'Mill 5', from: 'tablet', seen: address, gone: Infinity, asks: rule === 'fields' ? meets[9] : Infinity },
    { child: 9, what: 'Address', value: 'Lake 8', from: 'clinic', seen: NEW_9, gone: lost(9, wins(9)), asks: Infinity },
  ]
  const last = Math.max(EVENING, ...[...entries.map(({ arrives }) => arrives), weight, address].filter(Number.isFinite))
  return { entries, changes, back, opens, met: Number.isFinite(meets[7]) && Number.isFinite(meets[9]), end: last + 0.5 }
}

type Run = ReturnType<typeof day>
/** Where a record is at this moment. */
export function placeOf({ at, paper, arrives, gone }: Entry, t: number) {
  if (t < at) return undefined
  return paper ? 'paper' : t >= arrives ? 'server' : t >= gone ? 'gone' : 'tablet'
}
export const countOf = ({ entries }: Run, t: number, place: ReturnType<typeof placeOf>) => entries.filter((entry) => placeOf(entry, t) === place).length
export const isOffline = ({ back }: Run, t: number) => t >= LEAVES && t < back
const gone = (run: Run, t: number) => countOf(run, t, 'gone') + run.changes.filter((change) => t >= change.gone).length
export const clockOf = (t: number) => {
  const minutes = Math.round((8 + t) * 60)
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

const it = simulation({
  knobs: {
    gap: { label: 'From nine o’clock, no network for', value: 3, from: 0, to: 9, show: (n) => (n === 1 ? '1 hour' : `${n} hours`) },
    save: { label: '“Save” writes', value: 'server', options: { server: 'to the server', page: 'into the page', disk: 'to the disk' } },
    app: { label: 'The app itself is on the tablet, too', value: false },
    rule: { label: 'If two versions of a child meet', value: 'last', options: { last: 'the last to arrive wins', clock: 'the later time wins', fields: 'look at every field' } },
    clock: { label: 'The clock of the tablet is wrong by', value: 0, from: -3, to: 3, show: (n) => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} h` : 'nothing') },
  },
  run: (settings) => day(settings),
  pace: 0.9,
  clock: clockOf,
  meters: [
    { label: 'Only on the tablet', at: (run, t) => countOf(run, t, 'tablet'), show: (n) => `${n} records` },
    { label: 'Only on paper', at: (run, t) => countOf(run, t, 'paper'), show: (n) => `${n} records`, limit: { over: 0, what: 'Somebody has to type them in at night.' } },
    { label: 'Gone, and nobody knows', at: gone, show: String, limit: { over: 0, what: 'Somebody had seen the word “Saved”.' } },
  ],
  goals: {
    lie: {
      task: '“Saved” was a lie: a record was saved on the tablet, and in the evening it is nowhere.',
      why: 'The page kept it in its memory. A memory ends with the page, and pages end all the time: an empty battery, a full memory, a finger on “Reload”.',
      reached: (run, t) => t >= run.end && countOf(run, t, 'gone') > 0,
    },
    day: {
      task: 'No network for eight hours or more. Nobody needs paper, and in the evening every record has arrived.',
      why: 'Two things have to be on the tablet: the data and the app itself. Without its files, the app does not even open after a restart, however safe the data is.',
      reached: (run, t, { gap }) => gap >= 8 && t >= run.end && countOf(run, t, 'server') === run.entries.length,
    },
    meet: {
      task: 'The tablet and the clinic have both changed the children 7 and 9. Nothing is gone, even though the clock of the tablet is wrong by two hours or more.',
      why: 'Different fields do not disturb each other, so both changes stay. For the same field, no clock can decide, and a person has to. This way it does not matter what time the tablet believes in.',
      reached: (run, t, { clock }) => Math.abs(clock) >= 2 && run.met && t >= run.end && gone(run, t) === 0,
    },
  },
  moments: ({ back, end }) =>
    [{ at: LEAVES, name: 'no network' }, { at: RESTART, name: 'empty battery' }, { at: back, name: 'network' }].filter(({ at }) => at < end && (back > LEAVES || at === RESTART)).toSorted((a, b) => a.at - b.at),
  model: 'One tablet, one clinic and 36 children in a day. In real life, networks come and go all the time, and somebody has more than one tablet.',
})
export default it
export type Props = StageProps<typeof it>
