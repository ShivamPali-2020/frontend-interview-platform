import { addressOf, fullTitle, PAGES, titleOf } from './pages'
import { cards, tracks, type Card } from './registry'
import { tabsOf } from './sections'
import type { Tab } from './tabs'

// What each page says about itself to search engines, and to the chat in which somebody shares it. Only the build uses this,
// and writes it into one file for each page (`build/heads.ts`). It is public, so nothing here may come from a solution, a hidden
// check or a locked twist.

export type Head = {
  /** Where the page has its file. */
  file: string
  title: string
  /** The title without the name of the site. */
  short: string
  about: string
  /** The address that counts. A page without one stands for many, such as all invitations. */
  address?: string
  /** No search engine shows it. */
  hidden: boolean
  /** It is ready, so it belongs in the list of all pages. */
  listed: boolean
}

const ABOUT: Record<keyof typeof PAGES, string> = {
  '/': 'Solve what really goes wrong at work, learn what you miss, then defend it in a mock interview: JavaScript, CSS, React and system design. Free, and without an account.',
  '/map': 'All topics and all exercises on one large whiteboard. Move around, see where you have been, and add your own notes.',
  '/library': 'Everything to watch and to read, in one place: playlists about JavaScript, CSS and system design, official docs, and room for your own links.',
  '/docs': 'The official React documentation, one page after the other, next to the chapters that tell the same story. It remembers what you have read.',
  '/support': 'The gym is free. Say thank you, tell us what is wrong or missing, or put a chai on the bar.',
  '/privacy': 'What stays in your browser, what an account saves, who can see it, and how you delete it.',
  '/profile': 'Your progress, your account and your partners.',
  '/connect': 'One moment, then your interviewer can call.',
  '/join': 'See each other’s progress, compare your code after you have both solved a problem, and keep going together. It is free.',
  '/admin': 'For the people who run this site.',
  '/interview': 'Practise interviews out loud, with somebody who listens, asks back and writes a report. JavaScript, React, system design and more, with an editor and a whiteboard.',
  '/interview/quick': 'Short interview questions about frontend, one by one or ten in five minutes. Say your answer out loud, then compare it with a strong one.',
  '/interview/day': 'Four rounds with breaks, and every interviewer reads the notes of the one before. Coming soon.',
  '/interview/friend': 'One link, one editor, one board. You ask, then you swap. Coming soon.',
  '/interview/example': 'A whole mock interview in three minutes, from hello to the report. Nobody listens to you there.',
  '/interview/call': 'A mock interview and its report. Only you can see it.',
  '/missing': 'This address leads to an empty part of the board.',
}
const HIDDEN = ['/profile', '/connect', '/join', '/admin', '/interview/call', '/missing']
/** One file for many addresses (`public/_redirects`). */
const MANY = ['/join', '/admin', '/interview/call', '/missing']
const SOON = ['/interview/day', '/interview/friend']

const TAB: Record<Tab, (topic: string) => string> = {
  practice: () => 'Real situations from work, in your browser. Free, and without an account.',
  output: (topic) => `A few lines of ${topic}. Say what they do, then see it happen, and read why.`,
  advanced: (topic) => `The hard part of ${topic}: what senior engineers have to build, explain and defend. Free, in your browser.`,
  rapid: (topic) => `What interviewers ask about ${topic}, each with a strong answer in simple words. One by one, or ten questions in five minutes.`,
  path: (topic) => `What to learn in ${topic}, and in which order, from the first step to what a senior interview asks for.`,
  watch: (topic) => `Good free videos about ${topic}, in order. The site remembers where you were.`,
  learn: (topic) => `Understand ${topic} first, with the official pages next to it. Then solve something with it.`,
  examples: (topic) => `Finished answers in ${topic} to read, each one behind a cover until you want to see it.`,
}

// The sentence about the situation is not on every card, because only this file needs it.
const briefs = import.meta.glob<{ setting: string }>('/src/tracks/*/*/*/brief.ts', { eager: true, import: 'default' })
const withSetting = (card: Card) => ({ ...card, setting: briefs[`/src/tracks${card.path}/brief.ts`]!.setting })

const list = new Intl.ListFormat('en')
const KIND: Record<string, (card: Card, topic: string) => string> = {
  problems: ({ setting }, topic) => `${setting} Solve it in ${topic}, with checks that run in your browser.`,
  apps: ({ setting }, topic) => `${setting} Build it in ${topic}, with checks that run in your browser.`,
  incidents: ({ setting }) => `${setting} Read the messages and the log, find out why, and repair it.`,
  pages: ({ setting }, topic) => `${setting} Find the reason, and repair the ${topic} in your browser.`,
  designs: ({ setting }) => `${setting} Find the design, break it in a simulator, draw it, then defend it.`,
  concepts: ({ setting }) => `${setting} The idea in simple words, a small model to break, and three interview questions.`,
  playgrounds: ({ setting }) => `${setting} A small experiment in your browser.`,
  chapters: ({ concepts = [] }) => `${list.format(concepts)}: the idea first, with examples that run. Then a real problem, and the questions of an interviewer.`,
  videos: ({ setting, author, seasons = [] }) => `${setting} ${seasons.flatMap((season) => season.videos).length} videos by ${author}, and the site remembers where you were.`,
}

const fileOf = (page: string) => (page === '/' ? 'index' : page === '/missing' ? '404' : page.slice(1)) + '.html'
const head = (page: string, about: string, listed = true): Head => ({
  file: fileOf(page), title: fullTitle(page), short: titleOf(page), about: about.replaceAll('`', ''), hidden: HIDDEN.includes(page), listed: listed && !HIDDEN.includes(page),
  address: MANY.includes(page) ? undefined : addressOf(page),
})

// Which tabs a topic has does not depend on what somebody has done.
const rows = cards.map((card) => ({ ...card, label: '', started: false, open: false, done: false }))
const topics = Object.entries(tracks).flatMap(([slug, { title, promise, soon }]) => [
  head(`/${slug}`, `${promise} ${soon ? 'Coming soon.' : TAB.practice(title)}`, !soon),
  // The first one has the address of the topic, so it is not listed twice.
  ...(soon ? [] : tabsOf(slug, rows).map(({ tab }) => head(`/${slug}/${tab}`, tab === 'practice' ? `${promise} ${TAB.practice(title)}` : TAB[tab](title), tab !== 'practice'))),
])

export const heads: Head[] = [
  ...Object.entries(ABOUT).map(([page, about]) => head(page, about, !SOON.includes(page))),
  ...topics,
  ...cards.map((card) => head(card.path, KIND[card.kind]!(withSetting(card), tracks[card.track]!.title))),
]
