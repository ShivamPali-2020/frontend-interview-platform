import { SITE } from './address'
import { cards, tracks } from './registry'
import { TABS, type Tab } from './tabs'

const NAME = 'Engineering Gym'

/** The pages outside of the topics, and what the browser calls them. What they say to a search engine is in `heads.ts`. */
export const PAGES = {
  '/': `${NAME}: practice for your next frontend interview`,
  '/map': 'The whole board',
  '/library': 'Library: playlists and official docs',
  '/docs': 'The official React docs, in reading order',
  '/support': 'Spot me? Support the gym',
  '/privacy': 'What this site knows about you',
  '/profile': 'Your board',
  '/connect': 'Connecting your AI',
  '/join': 'Somebody wants to practise with you',
  '/admin': 'Front desk',
  '/interview': 'Mock interview, out loud',
  '/interview/quick': 'Quick interview questions',
  '/interview/day': 'Interview day',
  '/interview/friend': 'Interview a friend',
  '/interview/example': 'A mock interview to watch',
  '/interview/call': 'Your interview',
  '/missing': 'Nobody has drawn here yet',
}
const isPage = (path: string): path is keyof typeof PAGES => path in PAGES

/** The page behind an address. An address can have something personal in it, such as an invitation, and that is no part of the page. */
export function pageOf(pathname: string) {
  const [, first = '', second, third] = pathname.split('/')
  if (tracks[first]) {
    if (third) return cards.some((card) => card.path === pathname) ? pathname : '/missing'
    return !second ? `/${first}` : second in TABS ? `/${first}/${second}` : '/missing'
  }
  if (first === 'interview') return isPage(pathname) ? pathname : '/interview/call'
  return isPage(`/${first}`) ? `/${first}` : '/missing'
}

/** A tab needs a name that says enough where nobody sees the others. */
const TAB: Record<Tab, (topic: string) => string> = {
  practice: (topic) => `${topic} interview practice`,
  output: (topic) => `What does this do? ${topic} puzzles`,
  advanced: (topic) => `Advanced ${topic} practice`,
  rapid: (topic) => `${topic} interview questions and answers`,
  path: (topic) => `A path through ${topic}`,
  watch: (topic) => `${topic} videos`,
  learn: (topic) => `Learn ${topic}`,
  examples: (topic) => `${topic}: solved examples`,
}

/** What a page is called. The titles of exercises are stories, so people who search also need the word for it. */
export function titleOf(page: string) {
  if (isPage(page)) return PAGES[page]
  const [, slug = '', tab = 'practice'] = page.split('/')
  const { title, soon } = tracks[slug]!
  const card = cards.find((card) => card.path === page)
  if (!card) return soon ? `${title}, coming soon` : TAB[tab as Tab](title)
  const word = card.author ?? (card.difficulty && card.concepts?.[0])
  return `${card.title}${word ? ` (${word})` : ''} · ${title}`
}
export const fullTitle = (page: string) => (page === '/' ? PAGES[page] : `${titleOf(page)} · ${NAME}`)

/** Two addresses for the same page look like two pages. A topic opens with its first tab, so this one has the address of the topic. */
export const addressOf = (pathname: string) => SITE + pathname.replace(/\/practice$/, '')

/** The name on the tab of the browser, and the address that a phone shares. The first page has both in its file (`build/heads.ts`), but a click loads no other file. */
export function namePage(pathname: string) {
  document.title = fullTitle(pageOf(pathname))
  const link = document.head.querySelector<HTMLLinkElement>('link[rel=canonical]') ?? document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }))
  link.href = addressOf(pathname)
}
