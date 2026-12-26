import { luck, simulation, type StageProps } from '@/kinds/designs/simulation'

/** Two hours in minutes. The new version goes online after ten. */
export const [END, SHIP] = [120, 10]
/** Buyers in one minute. With the new version, one of four cannot pay. */
const [BUYERS, FAILS] = [100, 1 / 4]
/** If everything looks fine for half an hour, everybody gets the new version. */
const WAIT = 30
/** People who have the shop open while it changes. In each minute, one of twenty opens another page. */
const TABS = 400
type Settings = { first: number; sees: 'mail' | 'alarm'; back: 'build' | 'old' | 'flag'; keep: boolean }
const REPAIR = { build: 25, old: 3, flag: 0.5 }
const STEP = 0.5

function hours({ first, sees, back, keep }: Settings) {
  const [hurt, tabs, share] = [[0], [0], [0]]
  let noticed = Infinity
  for (let t = 0; t < END; t += STEP) {
    const [failed, broken] = [hurt.at(-1)!, tabs.at(-1)!]
    const repaired = noticed + REPAIR[back]
    // The rest follows after half an hour, if nobody has noticed anything.
    const now = t < SHIP || t >= repaired ? 0 : t >= SHIP + WAIT && noticed > t ? 1 : first / 100
    hurt.push(failed + BUYERS * STEP * now * FAILS)
    const gone = !keep && t >= SHIP
    tabs.push(broken + (gone ? (TABS * (first / 100) - broken) * (1 - 0.95 ** STEP) : 0))
    share.push(now)
    // An alarm counts errors. Without it, somebody has to be angry enough to write, and somebody has to read it.
    if (noticed === Infinity && hurt.at(-1)! >= (sees === 'alarm' ? 5 : 1) && (sees === 'alarm' || t >= SHIP + 45)) noticed = t + STEP
  }
  return { end: END, hurt, tabs, share, noticed, repaired: noticed + REPAIR[back] }
}
const at = (numbers: number[], t: number) => numbers[Math.floor(t / STEP)]!
export { at as valueAt }
/** Where 100 buyers stand, and in which order they get the new version. */
export const CROWD = (() => { const chance = luck(9); return Array.from({ length: 100 }, (_, i) => ({ i, turn: chance() })).toSorted((a, b) => a.turn - b.turn).map(({ i }, turn) => ({ i, turn })) })()
const people = (n: number) => Math.round(n).toLocaleString('en-US')

const it = simulation({
  knobs: {
    first: { label: 'The new version first reaches', value: 50, from: 1, to: 100, show: (n) => `${n} of 100` },
    sees: { label: 'Who notices a mistake?', value: 'alarm', options: { mail: 'customers, who write to us', alarm: 'an alarm that counts errors' } },
    back: { label: 'The way back', value: 'old', options: { build: 'repair it and build again', old: 'the last version again', flag: 'a switch in the running app' } },
    keep: { label: 'The files of the last version stay online', value: false },
  },
  run: (settings) => hours(settings),
  pace: 7,
  clock: (t) => `${Math.floor(t)} min`,
  meters: [
    { label: 'Could not pay', at: ({ hurt }, t) => at(hurt, t), show: people, limit: { over: 100, what: 'Each of them wanted to give you money.' } },
    { label: 'Fell out of an open page', at: ({ tabs }, t) => at(tabs, t), show: people, limit: { over: 20, what: 'Their page asks for a file that is not there any more.' } },
    { label: 'Have the new version', at: ({ share }, t) => 100 * at(share, t), show: (n) => `${Math.round(n)} %` },
  ],
  goals: {
    many: {
      task: 'More than 1,500 people cannot pay before it is over.',
      why: 'Everybody had the mistake at once. Then nobody knew about it for 45 minutes, and the repair had to be built, tested and put online while the shop was broken.',
      reached: ({ hurt }, t) => at(hurt, t) > 1500,
    },
    few: {
      task: 'The same mistake, and at most ten people cannot pay.',
      why: 'The mistake was the same. It only met few people, an alarm saw it after a handful of errors, and the way back took seconds. You cannot prevent every mistake, but you can choose how large it gets.',
      reached: ({ hurt, end, repaired }, t) => t === end && repaired < end && at(hurt, t) <= 10,
    },
    nobody: {
      task: 'The same again, and nobody falls out of a page that was open before.',
      why: 'Somebody who opened the shop in the morning has the old version. It asks for the old files, and they are still there.',
      reached: ({ hurt, tabs, end, repaired }, t) => t === end && repaired < end && at(hurt, t) <= 10 && at(tabs, t) === 0,
    },
  },
  moments: ({ noticed, repaired }) => [{ at: SHIP, name: 'the new version' }, { at: noticed, name: 'somebody notices it' }, { at: repaired, name: 'over' }].filter((moment) => moment.at < END),
  model: 'One hundred buyers in a minute. The alarm rings after five errors. In real life, a small group also means that you have to wait longer until you know something.',
})
export default it
export type Props = StageProps<typeof it>
