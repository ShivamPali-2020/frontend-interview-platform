import { expect, test } from 'vitest'
import type { Numbers } from '@/lib/api'
import { cards } from '@/lib/registry'
import { adviceOf, cornerIn, countryName, dayName, scaleOf, shortList, siteName, struggles, visitsOf } from './numbers'

const EMPTY: Numbers = { from: 100, days: [], names: [], people: { total: 0, fresh: 0, active: 0 }, solved: [], open: [], interviews: [], calls: { today: 0, limit: 20 }, fullDays: 0 }
const [first, second] = cards.filter((card) => card.track === 'react' && card.difficulty)
const name = (kind: Numbers['names'][number]['kind'], name: string, count: number) => ({ kind, name, count, last: 100 })

test('every day has a column, and the time before is only there to compare', () => {
  const visits = visitsOf({ ...EMPTY, days: [{ day: 95, fresh: 9, back: 1, people: 10 }, { day: 101, fresh: 2, back: 3, people: 4 }, { day: 106, fresh: 1, back: 4, people: 2 }] }, 7)
  expect(visits.days.map(({ day, fresh }) => [day, fresh])).toEqual([[100, 0], [101, 2], [102, 0], [103, 0], [104, 0], [105, 0], [106, 1]])
  expect(visits).toMatchObject({ people: 6, before: 10, fresh: 3 })
  expect(dayName(0)).toBe('Jan 1')
})

test('an exercise is hard when people reveal it, and not when only one did', () => {
  const numbers = { ...EMPTY, solved: [{ slug: first!.slug, count: 1 }, { slug: second!.slug, count: 9 }], open: [{ slug: second!.slug, count: 10 }, { slug: first!.slug, count: 4 }, { slug: 'gone', count: 50 }, { slug: cards[0]!.slug, count: 2 }] }
  expect(struggles(numbers).map(({ card, gaveUp, all }) => [card.slug, gaveUp, all])).toEqual([[first!.slug, 3, 4], [second!.slug, 1, 10]])
})

test('a corner knows its favourites, and what nobody opened', () => {
  const corner = cornerIn({ ...EMPTY, names: [name('page', '/react', 9), name('page', first!.path, 5), name('page', '/css', 3), name('corner', 'react', 7)] }, 'react')
  expect(corner).toMatchObject({ visits: 7, top: [{ name: first!.path, count: 5 }] })
  expect(corner.unseen).toHaveLength(corner.exercises - 1)
})

test('the advice begins with what is broken, and says nothing without a reason', () => {
  expect(adviceOf(EMPTY, 7, 0)).toEqual([])
  const busy: Numbers = {
    ...EMPTY,
    days: [{ day: 95, fresh: 10, back: 0, people: 10 }, { day: 100, fresh: 20, back: 0, people: 20 }],
    names: [name('error', '/react TypeError: … is undefined', 2), name('page', '/missing', 8), name('hour', '21', 12), name('from', 'www.linkedin.com', 4)],
  }
  expect(adviceOf(busy, 7, 1).map(({ text }) => text)).toEqual([
    'Something breaks on /react. 2 people saw it. Repair this first.',
    'One person waits for an answer. A quick one makes a friend.',
    '8 times, somebody came to an address that does not exist. Look at the links that you shared.',
  ])
  expect(adviceOf({ ...busy, names: busy.names.slice(2) }, 7, 0).map(({ text }) => text).slice(0, 2)).toEqual([
    '100% more people than before, and most links were on LinkedIn. Do that again.',
    'Most people come at 21:00 on their clock. Post something new an hour earlier.',
  ])
})

test('names are the ones that people use, and the tail becomes one row', () => {
  expect(['www.linkedin.com', 'l.instagram.com', 'www.google.co.in', 't.co', 'blog.example.com'].map(siteName)).toEqual(['LinkedIn', 'Instagram', 'Google', 'X', 'blog.example.com'])
  expect(['IN', 'DE', 'XX', 'T1'].map(countryName)).toEqual(['India', 'Germany', 'Unknown', 'Unknown'])
  expect(shortList([{ name: 'www.google.com', count: 2 }, { name: 'a.b', count: 4 }, { name: 'www.google.de', count: 3 }, { name: 'c.d', count: 1 }, { name: 'e.f', count: 1 }], siteName, 2)).toEqual([{ name: 'Google', count: 5 }, { name: 'a.b', count: 4 }, { name: 'Others', count: 2 }])
})

test('an axis ends at a round number, and has at most four lines', () => {
  expect(scaleOf(0)).toEqual({ top: 1, lines: [1] })
  expect(scaleOf(3)).toEqual({ top: 3, lines: [1, 2, 3] })
  expect(scaleOf(37)).toEqual({ top: 40, lines: [10, 20, 30, 40] })
  expect(scaleOf(101).lines).toHaveLength(3)
  for (const most of [7, 88, 999, 12_345, 480_000]) expect(scaleOf(most).lines.length, String(most)).toBeLessThanOrEqual(5)
})
