import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** An hour, in seconds. After 20 minutes, a new version goes online. */
export const [HOUR, RELEASE] = [3600, 1200]
/** Visits in a second, and the files that belong to the page. */
const [VISITS, FILES] = [5, 4]
/** The same person comes back every four minutes. */
const AGAIN = 240

type Files = 'year' | 'ask' | 'hash'
/** The one before the release, and the new one. */
export type Version = 1 | 2
type Settings = { browser: number; cdn: number; files: Files; tell: boolean }
export type Look = { at: number; page: Version; style: Version; from: 'browser' | 'CDN' | 'server' }

function hour({ browser, cdn, files, tell }: Settings) {
  const now = (t: number): Version => (t >= RELEASE ? 2 : 1)
  /** The CDN makes a new copy of the page every `cdn` seconds, or as soon as you tell it. */
  const pageAt = (t: number) => (cdn && !(tell && t >= RELEASE) ? now(Math.floor(t / cdn) * cdn) : now(t))
  /** The CSS that somebody gets who opens this version of the page. With the same name, it is whatever the CDN has kept. */
  const styleOf = (page: Version, t: number): Version => (files === 'hash' ? page : files === 'ask' ? now(t) : 1)

  /** Requests that reach the server, in one second. */
  const asked = (t: number) => {
    const page = cdn ? 1 / cdn : VISITS
    const file = files === 'ask' ? VISITS * FILES : 0
    return page + file + (t >= RELEASE && t < RELEASE + 1 ? FILES : 0)
  }
  const [reached, old, broken] = [[0], [0], [0]]
  for (let t = 0; t < HOUR; t++) {
    const page = pageAt(t)
    reached.push(reached[t]! + asked(t))
    old.push(old[t]! + (page < now(t) ? VISITS : 0))
    broken.push(broken[t]! + (page !== styleOf(page, t) ? VISITS : 0))
  }

  // One person who comes back. Their browser keeps what it has got.
  const looks: Look[] = []
  let kept: Pick<Look, 'at' | 'page' | 'style'> | undefined
  for (let t = 60; t < HOUR; t += AGAIN) {
    const fresh = kept && browser && t - kept.at < browser
    const page = fresh ? kept!.page : pageAt(t)
    const style = files === 'year' && kept ? kept.style : fresh && files !== 'ask' ? kept!.style : styleOf(page, t)
    looks.push({ at: t, page, style, from: fresh ? 'browser' : cdn ? 'CDN' : 'server' })
    kept = { at: fresh ? kept!.at : t, page, style }
  }
  return { end: HOUR, reached, old, broken, looks, pageAt, styleOf, now, asked, visits: VISITS * (1 + FILES), sent: (t: number) => t * VISITS * (1 + FILES) }
}

const at = (numbers: number[], t: number) => numbers[Math.floor(t)]!
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const minutes = (n: number) => (n === 0 ? 'not at all' : n < 60 ? `${n} s` : n < 3600 ? `${n / 60} min` : n < 86_400 ? `${n / 3600} h` : 'a day')

const it = simulation({
  knobs: {
    files: { label: 'CSS and scripts', value: 'ask', options: { year: 'the same name, kept for a year', ask: 'the same name, asked for each time', hash: 'a new name for each version, kept for a year' } },
    cdn: { label: 'The CDN keeps the page for', value: 0, from: 0, to: 1800, step: 60, show: minutes },
    browser: { label: 'The browser keeps the page for', value: 0, from: 0, to: 3600, step: 300, show: minutes },
    tell: { label: 'With a new version, the CDN drops the page', value: false },
  },
  run: (settings) => hour(settings),
  pace: 240,
  clock: (t) => `${Math.floor(t / 60)} min`,
  meters: [
    { label: 'Reached your server', at: ({ reached }, t) => at(reached, t), show: count },
    { label: 'The CDN or the browser had it', at: ({ reached, sent }, t) => (t < 1 ? 0 : 100 * (1 - at(reached, t) / sent(t))), show: (n) => `${n.toFixed(n > 99 ? 1 : 0)} %` },
    { label: 'Visits with an old page', at: ({ old }, t) => at(old, t), show: count, limit: { over: 3000, what: 'For more than ten minutes, everybody sees something old.' } },
    { label: 'Visits with a broken page', at: ({ broken }, t) => at(broken, t), show: count, limit: { over: 0, what: 'New HTML with old CSS. It has looked like that for nobody in your team.' } },
  ],
  goals: {
    broken: {
      task: 'After the new version, 5,000 visits see a page that falls apart.',
      why: 'The HTML is new, and it asks for style.css. Everybody has a style.css already, for a year. It is the one of yesterday, and it knows nothing about the new page.',
      reached: ({ broken }, t) => at(broken, t) >= 5000,
    },
    quiet: {
      task: 'After an hour, 95 of 100 requests never came to your server, and no page was broken.',
      why: 'A file whose name changes with its content can stay everywhere for a year, because it never gets old. And one copy of the page is enough for all the visits of a minute.',
      reached: ({ reached, broken, sent, end }, t) => t === end && at(broken, t) === 0 && at(reached, t) / sent(t) <= 0.05,
    },
    both: {
      task: 'The same again. And nobody sees the old page after the new version is out, also nobody who was here before.',
      why: 'The CDN keeps the page, and you tell it when there is a new one. A browser cannot be told. So it has to ask each time, and usually it hears “nothing new”.',
      reached: ({ reached, broken, old, looks, sent, now, end }, t) => t === end && at(broken, t) === 0 && at(old, t) === 0 && at(reached, t) / sent(t) <= 0.05 && looks.every((look) => look.page === now(look.at)),
    },
  },
  moments: () => [{ at: RELEASE, name: 'the new version' }, { at: RELEASE + 600, name: 'ten minutes later' }],
  model: 'Five visits in a second, a page and four files. The CDN is one place here. In real life it is many, and each of them asks you once.',
})
export default it
export type Props = StageProps<typeof it>
