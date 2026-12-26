import { simulation, type StageProps } from '@/kinds/designs/simulation'

export const PAGES = { front: 'Front page', article: 'An article', mine: 'My letters' }
export type Page = keyof typeof PAGES
export type Way = 'browser' | 'server' | 'copy' | 'build'
type Settings = Record<Page, Way> & { visits: number }

/** How many of the visits go to each page. */
const SHARE: Record<Page, number> = { front: 0.5, article: 0.48, mine: 0.02 }
/** What one visit costs the server, in seconds of work. The browser only asks for the data. */
const WORK: Record<Way, number> = { browser: 0.008, server: 0.04, copy: 0, build: 0 }
/** The first words on a phone, in seconds, if nobody has to wait in a queue. */
const FIRST: Record<Way, number> = { browser: 2.4, server: 0.7, copy: 0.3, build: 0.3 }
const CORES = 4
const [END, CORRECTED, BUILD] = [600, 130, 480]
export const RUSH = [300, 420] as const
/** A new copy, 45 seconds after each full minute. */
export const madeAt = (t: number) => (t < 45 ? 0 : t - ((t - 45) % 60))

/** For how long there has been something newer than what they see. The front page changes every minute, and the article once. */
export function oldBy(page: Page, way: Way, t: number) {
  if (page === 'mine' || way === 'browser' || way === 'server') return 0
  const seen = way === 'copy' ? madeAt(t) : t < 2 * BUILD ? 0 : BUILD
  const next = page === 'front' ? (Math.floor(seen / 60) + 1) * 60 : seen < CORRECTED ? CORRECTED : Infinity
  return Math.max(0, t - next)
}

function hour({ visits, ...ways }: Settings) {
  const pages = Object.keys(PAGES) as Page[]
  const rate = (t: number) => (t >= RUSH[0] && t < RUSH[1] ? 5 : 1) * visits
  const loadAt = (t: number) => (rate(t) * pages.reduce((sum, page) => sum + SHARE[page] * WORK[ways[page]], 0)) / CORES
  /** How long somebody has to wait in the queue, in seconds, at every second. */
  const queue = [0]
  for (let t = 1; t <= END; t++) queue.push(Math.max(0, Math.min(60, queue[t - 1]! + loadAt(t) - 1)))
  const waitAt = (page: Page, t: number) => FIRST[ways[page]] + (WORK[ways[page]] ? queue[Math.floor(t)]! : 0)
  return { end: END, queue, ways, rate, loadAt, waitAt, pages, slowest: (t: number) => Math.max(...pages.map((page) => waitAt(page, t))), oldest: (t: number) => Math.max(...pages.map((page) => oldBy(page, ways[page], t))) }
}

const WAYS = { browser: 'in the browser', server: 'on the server, for every visit', copy: 'on the server, once a minute', build: 'before anybody comes' }
const minutes = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
export const lasts = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min`)
const every = (end: number) => Array.from({ length: end + 1 }, (_, t) => t)

const it = simulation({
  knobs: {
    front: { label: 'The front page is made', value: 'server', options: WAYS },
    article: { label: 'An article is made', value: 'server', options: WAYS },
    mine: { label: '“My letters” is made', value: 'server', options: WAYS },
    visits: { label: 'Visits', value: 15, from: 5, to: 400, step: 5, show: (n) => `${n} a second` },
  },
  run: (settings) => hour(settings),
  pace: 30,
  clock: minutes,
  meters: [
    { label: 'The server is busy', at: ({ loadAt }, t) => Math.min(999, 100 * loadAt(t)), show: (n) => `${Math.round(n)} %`, limit: { over: 100, what: 'More comes in than goes out. The queue grows.' } },
    { label: 'First words, on the slowest page', at: ({ slowest }, t) => slowest(t), show: (n) => `${n.toFixed(1)} s`, limit: { over: 4, what: 'Most people do not wait that long.' } },
    { label: 'Old for', at: ({ oldest }, t) => oldest(t), show: lasts },
  ],
  goals: {
    queue: {
      task: 'The big news is out, everybody comes, and somebody waits for more than ten seconds.',
      why: 'The server makes the same page again for every single visit. With a few visitors nobody notices. In the rush, more pages are ordered than it can make, and everybody stands in one queue.',
      reached: (run, t) => run.slowest(t) > 10,
    },
    stranger: {
      task: 'Somebody opens “My letters”, and reads the letters of a stranger.',
      why: 'A copy is the same for everybody. As soon as a page is about one person, nobody else may ever get it.',
      reached: ({ ways }, t) => t > 10 && (ways.mine === 'copy' || ways.mine === 'build'),
    },
    right: {
      task: '200 visits a second or more, and then the rush: the first words within a second, on every page. Nothing is old for a minute, and nobody reads the letters of a stranger.',
      why: 'There is no best way for a whole site. What everybody sees is made once and copied. What only one person sees is made for this visit, and those are few.',
      reached: (run, t, { visits }) => t === run.end && visits >= 200 && !['copy', 'build'].includes(run.ways.mine) && every(run.end).every((at) => run.slowest(at) <= 1 && run.oldest(at) < 60),
    },
  },
  moments: () => [{ at: CORRECTED, name: 'a correction' }, { at: RUSH[0], name: 'the rush' }, { at: RUSH[1], name: 'it is over' }],
  model: 'The numbers are invented, but typical: 40 ms of work for a page, four processors, eight minutes for a build of the whole site. Of 100 visits, 2 go to “My letters”.',
})
export default it
export type Props = StageProps<typeof it>
