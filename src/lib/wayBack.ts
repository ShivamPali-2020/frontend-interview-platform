import { useLayoutEffect, useState, type MouseEvent } from 'react'
import { useLocation } from 'react-router'
import { pageOf, titleOf } from './pages'
import { cards, kinds, tracks } from './registry'
import { SHORT, TABS, type Tab } from './tabs'

/** A page that you opened: its address, its key in the history of the browser, and whether a link to the next exercise led to it. */
export type Step = { to: string; key?: string; next?: boolean }

/** The state of a link to the next exercise. From there, one still gets back to the list, and not through every exercise before. */
export const NEXT = 'next'

/** Where the names in `pages.ts` are too long for the bar. */
const NAMES: Record<string, string> = { '': 'Today', interview: 'Interview', library: 'Library', docs: 'React docs', support: 'Support', privacy: 'Privacy' }

const pathOf = (to: string) => to.split(/[?#]/)[0]!
const cardAt = (to: string) => cards.find(({ path }) => path === pathOf(to))

/** What kind of page it is. The places in the bar and the topics are where everything begins. */
function sortOf(to: string) {
  const [, first = '', second, third] = pathOf(to).split('/')
  if (third) return 'exercise'
  // The lobby, a call and its report. The other addresses are the tabs of the interview.
  if (first === 'interview') return second === 'example' || Number(second) || /[?&](round|design|defend)=/.test(to) ? 'call' : 'start'
  return !first || first === 'library' || tracks[first] ? 'start' : first
}

/** Where the arrow leads, after these pages in the history: to the page where you chose this one. If you came from outside, to the list where it stands. */
export function wayBack(history: Step[]): Step | undefined {
  const way = history.reduce<Step[]>((way, step) => {
    const sort = sortOf(step.to)
    if (sort === 'start') return [step]
    // Who opens a page again is there again. The next exercise, page of the docs or part of an interview takes the place of the one before.
    const again = way.findIndex(({ to }) => sortOf(to) === sort && (sort !== 'exercise' || step.next || pathOf(to) === pathOf(step.to)))
    return [...(again < 0 ? way : way.slice(0, again)), step]
  }, [])
  const { to } = way.at(-1)!
  const sort = sortOf(to)
  if (sort === 'start') return
  const card = cardAt(to)
  return way.at(-2) ?? { to: card ? `/${card.track}/${kinds[card.kind]!.places(card)[0]!.tab}` : sort === 'call' ? '/interview' : '/' }
}

/** What the arrow says: the name of a page, for a topic also the tab, and its colour. */
export function labelOf(to: string): { name: string; tab?: string; colour?: string } {
  const [, first = '', tab = 'practice'] = pathOf(to).split('/')
  const track = tracks[first]
  if (!track) return { name: NAMES[first] ?? titleOf(pageOf(pathOf(to))) }
  const card = cardAt(to)
  return { name: card?.title ?? track.title, tab: card ? undefined : (SHORT[tab as Tab] ?? TABS[tab as Tab]), colour: track.colour }
}

/** The keys of the pages that a link to the next exercise led to. A page that changes its own address loses its state, but not its key. */
const next = new Set<string>()
/** What was open since the site was loaded, for an old browser that does not say it. */
const seen: Step[] = []

/** The way back from this page. The browser knows what came before, also after a reload. */
export function useWayBack() {
  const location = useLocation()
  const [way, setWay] = useState<Step>()
  useLayoutEffect(() => {
    const { navigation } = window
    const here = navigation?.currentEntry
    if (!here) seen.push({ to: location.pathname + location.search, next: location.state === NEXT })
    else if (location.state === NEXT) next.add(here.key)
    setWay(wayBack(here
      ? navigation.entries().slice(0, here.index + 1).flatMap(({ url, key }) => (url ? { to: url.slice(window.location.origin.length), key, next: next.has(key) } : []))
      : seen))
  }, [location])
  return way
}

/** The browser returns to the page, and to the old place on it. A link would open it once more, at its top. */
export function goBack(event: MouseEvent, { key }: Step) {
  if (!key || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  window.navigation.traverseTo(key)
}
