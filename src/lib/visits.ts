import { account } from './account'
import { ApiError } from './api'
import { cards, tracks } from './registry'
import { TABS } from './tabs'

// The front desk wants to know how many people come, and what they open, but not who they are. So this sends names to count, each
// one once a day, and nothing that belongs to somebody (`server/visits.ts`). What was counted today stands in this browser only.

type Pair = [kind: string, name: string]
type Told = { day?: number; names: string[] }
const KEY = 'visits'
const LONGEST = 90

const ROUNDS = ['quick', 'day', 'friend', 'example']
const PAGES = ['', 'map', 'library', 'docs', 'profile', 'privacy', 'support', 'connect', 'join']

/** What a page is called in the numbers. An address can have something personal in it, such as an invitation, and then only its first part counts. */
export function pageOf(pathname: string) {
  const [, first = '', second, third] = pathname.split('/')
  if (tracks[first]) {
    if (third) return cards.some((card) => card.path === pathname) ? pathname : '/missing'
    return !second ? `/${first}` : second in TABS ? `/${first}/${second}` : '/missing'
  }
  if (first === 'interview') return !second ? '/interview' : ROUNDS.includes(second) ? `/interview/${second}` : '/interview/call'
  return PAGES.includes(first) ? `/${first}` : '/missing'
}

/** The part of the gym where a page stands. */
export function cornerOf(page: string) {
  const [, first = ''] = page.split('/')
  if (tracks[first] || first === 'interview' || first === 'support') return first
  return first === '' ? 'today' : ['library', 'docs'].includes(first) ? 'library' : undefined
}

/** What to send: whatever was not counted today, and with the first news of a day also how long ago this browser was here. */
export function newsOf(waiting: Pair[], told: Told, day: number, about: Pair[]): Pair[] {
  const first = told.day !== day
  const fresh = waiting.filter((pair) => first || !told.names.includes(pair.join(' ')))
  if (!first) return fresh
  const gap = told.day === undefined ? 'new' : String(Math.min(LONGEST, Math.max(1, day - told.day)))
  return [['visitor', gap], ...about, ...fresh]
}

let waiting: Pair[] = []
let here: Pair[] = []
let from = ''
let team = false

function add(pair: Pair) {
  if (!waiting.some((other) => other.join(' ') === pair.join(' '))) waiting.push(pair)
}

/** Somebody opened a page. */
export function opened(pathname: string) {
  const page = pageOf(pathname)
  const corner = cornerOf(page)
  here = [['page', page], ...(corner ? [['corner', corner] as Pair] : [])]
  here.forEach(add)
}

/** Something on our own page went wrong. Texts in quotes, addresses and numbers stay here, because they could be yours. */
export function broke(error: unknown) {
  if (!(error instanceof Error) || error instanceof ApiError || error.name === 'AbortError') return
  const text = `${error.name}: ${error.message}`.replace(/https?:\/\/\S+|(["'`]).*?\1/g, '…').replace(/\d+/g, '0').replace(/\s+/g, ' ')
  add(['error', `${pageOf(location.pathname)} ${text.slice(0, 100)}`])
}

function send() {
  if (team) return
  let told: Told = { names: [] }
  try {
    told = { ...told, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch { /* Then it counts as the first visit. */ }
  const day = Math.floor(Date.now() / 86_400_000)
  const news = newsOf(waiting, told, day, [
    ['hour', String(new Date().getHours())],
    ['device', /Mobi/.test(navigator.userAgent) ? 'phone' : 'computer'],
    ...(from && from !== location.hostname ? [['from', from] as Pair] : []),
  ])
  if (!news.length || !navigator.sendBeacon('/api/visits', new Blob([JSON.stringify(news)], { type: 'application/json' }))) return
  localStorage.setItem(KEY, JSON.stringify({ day, names: [...(told.day === day ? told.names : []), ...waiting.map((pair) => pair.join(' '))] }))
  // Who stays until tomorrow is still on this page then.
  waiting = [...here]
}

/** Tells the front desk about this visit whenever you leave the page. The team itself does not count. */
export function countVisits() {
  // Now, because the address changes with the first click. A link can name its own source: `?from=friend`.
  from = (new URLSearchParams(location.search).get('from') ?? (document.referrer && new URL(document.referrer).hostname)).toLowerCase()
  void account().then(({ staff }) => void (team = !!staff))
  addEventListener('error', ({ error }) => broke(error))
  addEventListener('unhandledrejection', ({ reason }) => broke(reason))
  document.addEventListener('visibilitychange', () => document.hidden && send())
}
