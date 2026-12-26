import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** Slow 4G: a trip in seconds, and kB in one second. A cheap phone needs 4 ms to run one kB. */
const [TRIP, SPEED, RUN] = [0.15, 200, 0.004]
/** What the shop is made of, in kB as they travel. */
export const PARTS = { react: 60, start: 40, product: 30, sales: 30, chart: 150, dates: 70, chat: 120 }
export type Part = keyof typeof PARTS
type Settings = { cut: 'one' | 'page' | 'apart'; dates: boolean; chat: 'now' | 'click'; ahead: boolean }
export type File = { name: string; parts: Part[]; pages: string[]; kB: number }
/** One file on its way: `page` was opened, or it came while nobody did anything. */
export type Load = { file: File; from: number; to: number; quiet?: boolean }

const VISITS = [{ page: 'start', name: 'the first visit' }, { page: 'product', name: 'a product' }, { page: 'sales', name: 'the sales chart' }, { page: 'start', name: 'the next day' }] as const
/** They look at each page for so long. */
const LOOKS = 6

function filesOf({ cut, dates, chat }: Settings) {
  const libraries: Part[] = dates ? ['react', 'dates'] : ['react']
  const cuts: Record<Settings['cut'], [name: string, parts: Part[], pages: string[]][]> = {
    one: [['app', [...libraries, 'start', 'product', 'sales', 'chart'], ['start', 'product', 'sales']]],
    page: [['start', [...libraries, 'start'], ['start', 'product', 'sales']], ['product', ['product'], ['product']], ['sales', ['sales', 'chart'], ['sales']]],
    apart: [['libraries', libraries, ['start', 'product', 'sales']], ['start', ['start'], ['start']], ['product', ['product'], ['product']], ['sales', ['sales'], ['sales']], ['chart', ['chart'], ['sales']]],
  }
  const own = chat === 'now' ? [...cuts[cut], ['chat', ['chat'], ['start']] as [string, Part[], string[]]] : cuts[cut]
  return own.map(([name, parts, pages]) => ({ name, parts, pages, kB: parts.reduce((sum, part) => sum + PARTS[part], 0) }))
}

function story(settings: Settings) {
  const files = filesOf(settings)
  const loads: Load[] = []
  const opened: { at: number; ready: number; name: string; page: string; kB: number }[] = []
  let onPhone = new Set<string>()
  let t = 0
  for (const [i, { page, name }] of VISITS.entries()) {
    // The release changed one line of the start page. Every file with this line has a new name now, and so has the chat of the other company.
    if (i === 3) onPhone = new Set(files.filter((file) => !file.parts.includes('start') && file.name !== 'chat' && onPhone.has(file.name)).map((file) => file.name))
    const needs = files.filter((file) => file.pages.includes(page) && !onPhone.has(file.name))
    const kB = needs.reduce((sum, file) => sum + file.kB, 0)
    // The first visit connects first, and asks for the page itself.
    const asks = (i === 0 ? 3 : i === 3 ? 1 : 0) * TRIP + (kB ? TRIP : 0)
    const ready = t + asks + kB / SPEED + kB * RUN
    let from = t + asks
    for (const file of needs) {
      loads.push({ file, from, to: from + file.kB / SPEED })
      from += file.kB / SPEED
      onPhone.add(file.name)
    }
    opened.push({ at: t, ready, name, page, kB })
    if (settings.ahead && i === 0) {
      let quiet = ready + 0.5
      for (const file of files.filter((file) => !onPhone.has(file.name))) {
        loads.push({ file, from: quiet, to: (quiet += file.kB / SPEED), quiet: true })
        onPhone.add(file.name)
      }
    }
    t = ready + LOOKS
  }
  return { end: t, files, loads, opened }
}
type Run = ReturnType<typeof story>
export const openAt = ({ opened }: Run, t: number) => opened.findLast(({ at }) => at <= t)!
const arrived = ({ from, to }: Load, t: number) => Math.max(0, Math.min(1, (t - from) / (to - from)))
const seconds = (n: number) => `${n.toFixed(1)} s`
const kB = (n: number) => `${Math.round(n)} kB`

const it = simulation({
  knobs: {
    cut: { label: 'The code comes', value: 'one', options: { one: 'in one file', page: 'page by page', apart: 'page by page, and libraries apart' } },
    dates: { label: 'A library that writes dates', value: true },
    chat: { label: 'The chat of another company', value: 'click', options: { now: 'at once', click: 'when somebody opens it' } },
    ahead: { label: 'Load other pages while nobody does anything', value: false },
  },
  run: (settings) => story(settings),
  pace: 1.6,
  clock: seconds,
  meters: [
    { label: 'Loaded', at: ({ loads }, t) => loads.reduce((sum, load) => sum + load.file.kB * arrived(load, t), 0), show: kB },
    { label: 'Waiting for this page', at: (run, t) => { const { at, ready } = openAt(run, t); return Math.min(t, ready) - at }, show: seconds, limit: { over: 3, what: 'Many people do not wait that long.' } },
    { label: 'Loaded, and not used yet', at: ({ loads, opened }, t) => {
      const seen = new Set<string>(['react', 'dates', ...opened.filter(({ ready }) => ready <= t).flatMap(({ page }) => (page === 'sales' ? ['sales', 'chart'] : [page]))])
      const there = new Set(loads.filter(({ to }) => to <= t).flatMap(({ file }) => file.parts))
      return [...there].filter((part) => !seen.has(part)).reduce((sum, part) => sum + PARTS[part], 0)
    }, show: kB },
  ],
  goals: {
    heavy: {
      task: 'Somebody waits for five seconds, until the start page is ready.',
      why: 'They wait for a chart that is on another page, for a library that writes three dates, and for a chat that nobody has opened. Every kB travels first, and then the phone has to run it.',
      reached: ({ opened }, t) => t - opened[0]!.at >= 5 && t <= opened[0]!.ready,
    },
    light: {
      task: 'The start page is ready within 1.5 seconds.',
      why: 'Only what this page needs has travelled. The browser can write dates by itself, and the chat waits until somebody wants it.',
      reached: ({ opened }, t) => t >= opened[0]!.ready && opened[0]!.ready <= 1.5,
    },
    release: {
      task: 'The same again. After that, no other page takes longer than half a second. And on the next day, after a small release, at most 60 kB travel again.',
      why: 'Whatever changes often is in other files than what stays the same. So only one small file has a new name after a release. And while people read, the phone gets the rest.',
      reached: ({ opened, end }, t) => t === end && opened[0]!.ready <= 1.5 && [1, 2].every((i) => opened[i]!.ready - opened[i]!.at <= 0.5) && opened[3]!.kB <= 60,
    },
  },
  moments: ({ opened }) => opened.slice(1).map(({ at, name }) => ({ at, name })),
  model: 'Slow 4G and a cheap phone. The sizes are invented, but typical. In real life, a page can show its text before its code is ready.',
})
export default it
export type Props = StageProps<typeof it>
