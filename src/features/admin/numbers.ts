import type { Numbers } from '@/lib/api'
import { cards, tracks, type Colour } from '@/lib/registry'

const DAY = 86_400_000
export type Kind = Numbers['names'][number]['kind']
export type Row = { name: string; count: number }

const sum = (rows: { count: number }[]) => rows.reduce((all, { count }) => all + count, 0)
/** Days are counted in UTC, so their names have to be, too. */
export const dayName = (day: number, long = false) => new Date(day * DAY).toLocaleDateString('en', { timeZone: 'UTC', day: 'numeric', month: 'short', ...(long && { weekday: 'long' }) })
export const hourName = (hour: number) => `${String(hour).padStart(2, '0')}:00`
export const listOf = ({ names }: Numbers, kind: Kind): Row[] => names.filter((row) => row.kind === kind)

/** Every day of this time, also those on which nobody came, and how many different people there were. */
export function visitsOf({ from, days }: Numbers, length: number) {
  const own = Array.from({ length }, (_, i) => days.find(({ day }) => day === from + i) ?? { day: from + i, fresh: 0, back: 0, people: 0 })
  const people = (rows: { people: number }[]) => rows.reduce((all, row) => all + row.people, 0)
  return { days: own, people: people(own), before: people(days.filter(({ day }) => day < from)), fresh: own.reduce((all, { fresh }) => all + fresh, 0) }
}

/** Fewer people than this say nothing about an exercise. */
const ENOUGH = 3
/** Where people reveal the solution: of all who finished with an exercise, how many gave up. The worst comes first. */
export const struggles = ({ solved, open }: Numbers) =>
  open.flatMap(({ slug, count: all }) => {
    const card = cards.find((card) => card.slug === slug)
    const gaveUp = all - (solved.find((row) => row.slug === slug)?.count ?? 0)
    return card && gaveUp > 0 && all >= ENOUGH ? [{ card, gaveUp, all }] : []
  }).toSorted((a, b) => b.gaveUp / b.all - a.gaveUp / a.all || b.all - a.all)

/** One corner of the gym: how often people were there, what they opened most, and what nobody opened. */
export function cornerIn(numbers: Numbers, corner: string) {
  const pages = listOf(numbers, 'page')
  const own = pages.filter(({ name }) => name.split('/')[1] === corner)
  const exercises = cards.filter((card) => card.track === corner)
  return {
    visits: listOf(numbers, 'corner').find(({ name }) => name === corner)?.count ?? 0,
    top: own.filter(({ name }) => name !== `/${corner}`).slice(0, 5),
    exercises: exercises.length,
    unseen: exercises.filter((card) => !own.some(({ name }) => name === card.path)),
  }
}

export type Advice = { text: string; to?: string; go?: string; colour: Colour }
/** What I would do next, by simple rules. The most urgent comes first, and three are enough for a day. */
export function adviceOf(numbers: Numbers, length: number, waiting: number): Advice[] {
  const { people, before } = visitsOf(numbers, length)
  const [error] = listOf(numbers, 'error')
  const [worst] = struggles(numbers)
  const missing = listOf(numbers, 'page').find(({ name }) => name === '/missing')?.count ?? 0
  const [hour] = listOf(numbers, 'hour')
  const [source] = listOf(numbers, 'from')
  const change = before >= 10 ? Math.round((people / before - 1) * 100) : 0
  const quiet = Object.keys(tracks).filter((slug) => !tracks[slug]!.soon).map((slug) => ({ slug, ...cornerIn(numbers, slug) })).toSorted((a, b) => b.unseen.length / b.exercises - a.unseen.length / a.exercises)[0]
  const all: (Advice | false | undefined)[] = [
    error && { colour: 'pink', text: `Something breaks on ${error.name.split(' ')[0]}. ${error.count === 1 ? 'One person' : `${error.count} people`} saw it. Repair this first.`, to: error.name.split(' ')[0], go: 'Open the page' },
    waiting > 0 && { colour: 'yellow', text: `${waiting === 1 ? 'One person waits' : `${waiting} people wait`} for an answer. A quick one makes a friend.`, to: '/admin/messages', go: 'Answer' },
    worst && worst.gaveUp / worst.all >= 0.5 && { colour: 'orange', text: `${worst.gaveUp} of ${worst.all} people gave up on “${worst.card.title}”. Read its brief again with fresh eyes.`, to: worst.card.path, go: 'Read it' },
    numbers.fullDays > 0 && { colour: 'green', text: `On ${numbers.fullDays === 1 ? 'one day' : `${numbers.fullDays} days`}, all free interviews were taken. Look whether the free quota has room for more.`, to: '/admin/site', go: 'Change it' },
    missing >= 3 && { colour: 'pink', text: `${missing} times, somebody came to an address that does not exist. Look at the links that you shared.` },
    change >= 30 && { colour: 'blue', text: `${change}% more people than before${source ? `, and most links were on ${siteName(source.name)}` : ''}. Do that again.` },
    change <= -30 && { colour: 'violet', text: `${-change}% fewer people than before. A post about something new brings them back.` },
    sum(listOf(numbers, 'hour')) >= 10 && hour && { colour: 'teal', text: `Most people come at ${hourName(Number(hour.name))} on their clock. Post something new an hour earlier.` },
    people >= 5 && quiet && quiet.unseen.length > 5 && { colour: 'blue', text: `Nobody opened ${quiet.unseen.length} of ${quiet.exercises} exercises in ${tracks[quiet.slug]!.title}. Show one of them to a friend.`, to: quiet.unseen[0]!.path, go: 'For example this one' },
  ]
  return all.filter((advice) => !!advice).slice(0, 3)
}

const SITES: [RegExp, string][] = [
  [/linkedin|^lnkd\.in$/, 'LinkedIn'], [/whatsapp|^wa\.me$/, 'WhatsApp'], [/(^|\.)google\./, 'Google'], [/github/, 'GitHub'], [/^t\.co$|twitter|^x\.com$/, 'X'], [/youtu/, 'YouTube'],
  [/instagram/, 'Instagram'], [/facebook|^fb/, 'Facebook'], [/reddit/, 'Reddit'], [/telegram|^t\.me$/, 'Telegram'], [/bing/, 'Bing'], [/duckduckgo/, 'DuckDuckGo'], [/chatgpt|openai/, 'ChatGPT'], [/claude|anthropic/, 'Claude'], [/^friend$/, 'A friend'],
]
/** The name of a website, as people say it. */
export const siteName = (host: string) => SITES.find(([known]) => known.test(host))?.[1] ?? host.replace(/^www\./, '')

const countries = new Intl.DisplayNames('en', { type: 'region', fallback: 'code' })
/** `XX` and `T1` are what Cloudflare says when it does not know, or if somebody hides it. */
export const countryName = (code: string) => (/^[A-Z]{2}$/.test(code) && code !== 'XX' ? countries.of(code)! : 'Unknown')

/** Rows with the same name become one, the largest first, and everything after the first few is "Others". */
export function shortList(rows: Row[], nameOf: (name: string) => string, most = 5): Row[] {
  const all = new Map<string, number>()
  for (const { name, count } of rows) all.set(nameOf(name), (all.get(nameOf(name)) ?? 0) + count)
  const sorted = [...all].map(([name, count]) => ({ name, count })).toSorted((a, b) => b.count - a.count)
  const rest = sum(sorted.slice(most))
  return [...sorted.slice(0, most), ...(rest ? [{ name: OTHERS, count: rest }] : [])]
}
export const OTHERS = 'Others'

/** The end of an axis: a round number above the largest value, and the lines on the way. */
export function scaleOf(most: number) {
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10_000, 25_000, 50_000, 100_000].find((step) => step * 4 >= most) ?? most
  const top = Math.max(step, Math.ceil(most / step) * step)
  return { top, lines: Array.from({ length: top / step }, (_, i) => (i + 1) * step) }
}
