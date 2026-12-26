import { luck, simulation, type StageProps } from '@/kinds/designs/simulation'

type Settings = { photo: number; script: boolean; work: number; place: boolean }
/** `trip` in milliseconds, `speed` in kB per millisecond, `slow` is how much longer the phone needs than your laptop. */
type Visitor = { trip: number; speed: number; slow: number; jump: number }
export type Vitals = { lcp: number; inp: number; cls: number }

const mix = (from: number, to: number, share: number) => from + (to - from) * share
const LAPTOP: Visitor = { trip: 30, speed: 3, slow: 1, jump: 0.16 }
const next = luck(5)
/** A hundred people. Some have a new phone and fibre, and some an old one on a train. */
const PEOPLE: Visitor[] = Array.from({ length: 100 }, () => {
  const line = next() ** 0.8
  return { trip: mix(30, 320, line ** 2), speed: 3 * (0.12 / 3) ** line, slow: mix(1, 8, next() ** 1.4), jump: mix(0.12, 0.34, next()) }
})

function visit({ trip, speed, slow, jump }: Visitor, { photo, script, work, place }: Settings): Vitals {
  // Until the script has arrived and run, nobody knows that there is a photo.
  const finds = script ? trip + 200 / speed + 60 * slow : 0
  return { lcp: 3 * trip + 200 + finds + trip + photo / speed + 25 * slow, inp: 16 + work * slow, cls: place ? 0.02 : jump }
}

/** The value that 75 of 100 stay below. */
export const p75 = (values: number[]) => values.toSorted((a, b) => a - b)[Math.max(0, Math.ceil(values.length * 0.75) - 1)] ?? 0
export const GOOD: Vitals = { lcp: 2500, inp: 200, cls: 0.1 }
const isGood = (of: Vitals) => (Object.keys(GOOD) as (keyof Vitals)[]).every((name) => of[name] <= GOOD[name])

const it = simulation({
  knobs: {
    photo: { label: 'The large photo', value: 800, from: 50, to: 2000, step: 50, show: (n) => `${n.toLocaleString('en')} kB` },
    script: { label: 'A script puts the photo into the page', value: true },
    work: { label: 'After a tap, your laptop works for', value: 60, from: 5, to: 150, step: 5, show: (n) => `${n} ms` },
    place: { label: 'The advertisement has a place of its own', value: false },
  },
  run(settings) {
    const visits = PEOPLE.map((person) => visit(person, settings))
    const upTo = (t: number, name: keyof Vitals) => p75(visits.slice(0, Math.floor(t)).map((of) => of[name]))
    return { end: visits.length, visits, laptop: visit(LAPTOP, settings), upTo, average: visits.reduce((sum, { lcp }) => sum + lcp, 0) / visits.length, all: { lcp: upTo(100, 'lcp'), inp: upTo(100, 'inp'), cls: upTo(100, 'cls') } }
  },
  pace: 12,
  clock: (t) => `${Math.floor(t)} visits`,
  meters: [
    { label: 'LCP, for 75 of 100', at: ({ upTo }, t) => upTo(t, 'lcp'), show: (n) => `${(n / 1000).toFixed(1)} s`, limit: { over: GOOD.lcp, what: 'Good is up to 2.5 seconds.' } },
    { label: 'INP, for 75 of 100', at: ({ upTo }, t) => upTo(t, 'inp'), show: (n) => `${Math.round(n)} ms`, limit: { over: GOOD.inp, what: 'Good is up to 200 ms.' } },
    { label: 'CLS, for 75 of 100', at: ({ upTo }, t) => upTo(t, 'cls'), show: (n) => n.toFixed(2), limit: { over: GOOD.cls, what: 'Good is up to 0.1.' } },
  ],
  goals: {
    office: {
      task: 'On your laptop, all three numbers are good. For the people, the first two are not.',
      why: 'Your laptop is one visit, and one of the best. A cheap phone needs eight times as long for the same work, and a train has another network than an office.',
      reached: ({ laptop, all, end }, t) => t === end && isGood(laptop) && all.lcp > GOOD.lcp && all.inp > GOOD.inp,
    },
    average: {
      task: 'The average LCP is good, and still the site has failed.',
      why: 'Many quick visits hide the slow ones in an average. What counts is the visit at place 75 of 100, for whom it is slower than for most.',
      reached: ({ average, all, end }, t) => t === end && average <= GOOD.lcp && all.lcp > GOOD.lcp,
    },
    good: {
      task: 'A photo of 300 kB or more, and all three numbers are good for 75 of 100 visits.',
      why: 'The page names its photo by itself, so nobody has to wait for a script first. The work after a tap is so short that it is still short on a phone that needs eight times as long. And everything that comes later has its place.',
      reached: ({ all, end }, t, { photo }) => t === end && photo >= 300 && isGood(all),
    },
  },
  model: 'The hundred people are invented: from fibre and a new phone to 1 Mbit a second and an old one. They are always the same, so that you can compare.',
})
export default it
export type Props = StageProps<typeof it>
