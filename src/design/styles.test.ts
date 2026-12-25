// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { roleNames } from '@/lib/roles'
import { CURSORS } from './board'

const css = readFileSync(`${import.meta.dirname}/styles.css`, 'utf8')
const HEX = '#[0-9a-f]{6}'

/** Every colour of `styles.css` by day (0) and at night (1). */
const themes = [0, 1].map((night) =>
  Object.fromEntries([...css.matchAll(new RegExp(`^  --color-([a-z]+): (?:light-dark\\((${HEX}), (${HEX})\\)|(${HEX}));`, 'gm'))].map(([, name, day, dark, both]) => [name!, both ?? (night ? dark! : day!)])),
)
const notes = Object.fromEntries([...css.matchAll(new RegExp(`\\[data-note='([a-z]+)'\\] \\{ --color-note: (${HEX})`, 'g'))].map(([, name, colour]) => [name!, colour!]))
const plates = Object.fromEntries([...css.matchAll(new RegExp(`\\[data-plate='([a-z]+)'\\] \\{ --color-note: (${HEX})`, 'g'))].map(([, name, colour]) => [name!, colour!]))
/** What the pens are on a sticky note. */
const pens = Object.fromEntries([...css.slice(css.indexOf('@utility note {')).split('}')[0]!.matchAll(new RegExp(`--color-([a-z]+): (${HEX});`, 'g'))].map(([, name, colour]) => [name!, colour!]))

/** How light a colour is, from 0 to 1, as WCAG defines it. */
function light(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [dark, bright] = [light(a), light(b)].toSorted((x, y) => x - y)
  return (bright! + 0.05) / (dark! + 0.05)
}
/** Pairs that are harder to read than WCAG AA allows. */
const hard = (pairs: [string, string, string][], least = 4.5) => pairs.filter(([, a, b]) => contrast(a, b) < least).map(([name, a, b]) => `${name}: ${contrast(a, b).toFixed(2)}`)

test.each([['day', 0], ['night', 1]] as const)('text is easy to read by %s', (_, i) => {
  const theme = themes[i]!
  const on = (ground: string) => ['ink', 'muted', 'faint', 'accent', 'interviewer', 'pass', 'fail'].map((pen): [string, string, string] => [`${pen} on ${ground}`, theme[pen]!, theme[ground]!])
  expect(hard([...on('canvas'), ...on('panel'), ...on('raised')])).toEqual([])
  // Lines around sheets and buttons, and the frame of the selection, are no text.
  expect(hard([['edge', theme.edge!, theme.canvas!], ['you', theme.you!, theme.canvas!]], 3)).toEqual([])
  // Neither are the bars of a chart.
  expect(hard(['back', 'fresh'].flatMap((bar) => ['canvas', 'panel'].map((ground): [string, string, string] => [`${bar} on ${ground}`, theme[bar]!, theme[ground]!])), 3)).toEqual([])
})

test('dark ink is easy to read on every note, in both themes', () => {
  expect(Object.keys(notes)).toHaveLength(7)
  expect(Object.keys(pens)).toEqual(expect.arrayContaining(['muted', 'faint', 'accent', 'pass', 'fail']))
  expect(hard(Object.entries(notes).flatMap(([note, ground]) => Object.entries({ pen: themes[0]!.pen!, ...pens }).map(([pen, colour]): [string, string, string] => [`${pen} on ${note}`, colour, ground])))).toEqual([])
})

test('dark ink is easy to read on every plate', () => {
  expect(Object.keys(plates)).toEqual(roleNames)
  expect(hard(Object.entries(plates).map(([name, ground]) => [name, themes[0]!.pen!, ground]))).toEqual([])
})

test('names on cursors are easy to read', () => {
  expect(hard(Object.entries(CURSORS).map(([name, colour]) => [name, colour, '#ffffff']))).toEqual([])
})
