import { simulation, type StageProps } from '@/kinds/designs/simulation'

/** Slow 4G, as Lighthouse defines it: a trip in milliseconds, and kB in one millisecond. */
const [TRIP, SPEED] = [150, 0.2]
/** Running one kB of JavaScript on a cheap phone, in milliseconds. */
const RUN = 3
const STEP = 10
export const LINES = ['<link href="style.css">', '<script src="app.js">', '<h1>', '<p>', '<p>', '<p>', '<p>', '<p>', '<button id="menu">', '</html>']
const [LINK, SCRIPT, FIRST, MENU] = [0, 1, 2, 8]

type Place = 'head' | 'end' | 'defer' | 'async'
type Settings = { place: Place; js: number; css: number; inline: boolean }

function load({ place, js, css, inline }: Settings) {
  const files = { page: { kB: 40 + (inline ? css : 0), from: 3 * TRIP, got: 0, to: Infinity }, css: { kB: css, from: Infinity, got: 0, to: Infinity }, js: { kB: js, from: Infinity, got: 0, to: Infinity } }
  /** When each line was read. */
  const read: number[] = []
  const it = { seen: Infinity, starts: Infinity, ran: Infinity, found: false }
  const styled = () => (inline ? read.length > LINK : files.css.to < Infinity)
  const scriptAt = place === 'end' ? MENU + 1 : SCRIPT

  for (let t = 0; it.ran === Infinity || it.seen === Infinity || read.length < LINES.length; t += STEP) {
    // Everything that is on its way shares the line.
    const travelling = Object.values(files).filter((file) => t >= file.from && file.to === Infinity)
    for (const file of travelling) {
      file.got = Math.min(file.kB, file.got + (SPEED * STEP) / travelling.length)
      if (file.got === file.kB) file.to = t
    }
    // A second reader looks ahead, and asks for the files at once.
    const arrived = (files.page.got / files.page.kB) * LINES.length
    if (!inline && arrived > LINK && files.css.from === Infinity) files.css.from = t + TRIP
    if (arrived > scriptAt && files.js.from === Infinity) files.js.from = t + TRIP

    const busy = t >= it.starts && t < it.ran
    if (it.starts < Infinity && it.ran === Infinity) it.ran = it.starts + js * RUN
    if (busy) continue

    const waiting = it.starts === Infinity
    const complete = read.length === LINES.length
    const stopped = (place === 'head' || place === 'end') && waiting && read.length === scriptAt
    // A script may ask how something looks, so it waits for the CSS. With `async`, it does not.
    const mayRun = files.js.to <= t && waiting && (place === 'async' || styled()) && (stopped || (place === 'defer' && complete) || place === 'async')
    if (mayRun) {
      it.starts = t
      it.found = read.length > MENU
    } else if (!stopped && read.length < Math.floor(arrived)) read.push(t)
    // Without the rules, nobody sees anything.
    if (styled() && read.length > FIRST && it.seen === Infinity) it.seen = t
  }
  return { ...it, files, read, end: Math.max(it.ran, it.seen, read.at(-1)!) + 900 }
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`

const it = simulation({
  knobs: {
    place: { label: 'The script stands', value: 'head', options: { head: 'in the head', end: 'at the end', defer: 'in the head, with defer', async: 'in the head, with async' } },
    js: { label: 'The script', value: 100, from: 10, to: 400, step: 10, show: (n) => `${n} kB` },
    css: { label: 'The CSS', value: 40, from: 5, to: 150, step: 5, show: (n) => `${n} kB` },
    inline: { label: 'The CSS stands in the HTML', value: false },
  },
  run: (settings) => load(settings),
  pace: 700,
  clock: seconds,
  meters: [
    { label: 'White screen', at: (run, t) => Math.min(t, run.seen), show: seconds, limit: { over: 1800, what: 'More than 1.8 seconds without anything to see.' } },
    { label: 'Read by the browser', at: ({ read }, t) => (100 * read.filter((at) => at <= t).length) / LINES.length, show: (n) => `${Math.round(n)} %` },
    { label: 'Loaded', at: ({ files }, t) => Object.values(files).reduce((sum, { from, to, kB }) => sum + (from === Infinity ? 0 : kB * Math.max(0, Math.min(1, (t - from) / (to - from)))), 0), show: (kB) => `${Math.round(kB)} kB` },
  ],
  goals: {
    white: {
      task: 'The whole text has been on the phone for a second, and the screen is still white.',
      why: 'The browser reads from top to bottom. At the script, it stops until the file has arrived and has run. What stands below does not exist yet.',
      reached: (run, t) => t < run.seen && t - run.files.page.to >= 1000,
    },
    dead: {
      task: 'The script stops nobody, and it has run. Still, nobody will ever open the menu.',
      why: 'It looked for its button, and the button was not there yet. With “async”, a script runs as soon as it has arrived, and a small one is quicker than the page. Yesterday it was larger, and everything worked.',
      reached: (run, t, { place }) => place === 'async' && t >= run.ran && !run.found,
    },
    right: {
      task: 'A script of 200 kB or more: the first text within 0.8 seconds, and a menu that opens within 2.5.',
      why: 'The script loads next to the reading and runs at the end, so it stops nobody and finds its button. And the first rules came with the HTML, so nobody waits for another trip.',
      reached: (run, t, { js }) => js >= 200 && t >= run.ran && run.found && run.seen <= 800 && run.ran <= 2500,
    },
  },
  moments: ({ files, seen, ran }) => [{ at: files.page.to, name: 'text is there' }, { at: seen, name: 'first picture' }, { at: ran, name: 'script has run' }].toSorted((a, b) => a.at - b.at),
  model: 'Slow 4G and a cheap phone. The connection needs three trips before the first byte. Layout and paint take no time here, and in real life they do.',
})
export default it
export type Props = StageProps<typeof it>
