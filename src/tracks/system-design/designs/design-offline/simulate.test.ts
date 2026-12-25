import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import day, { countOf } from './simulate'

proves(day, {
  lie: { gap: 5, save: 'page' },
  day: { gap: 9, save: 'disk', app: true },
  meet: { gap: 5, save: 'disk', rule: 'fields', clock: -3 },
})

const evening = (settings: Parameters<typeof runWith<typeof day.knobs, ReturnType<typeof day.run>>>[1]) => {
  const run = runWith(day, settings)
  const count = (place: Parameters<typeof countOf>[2]) => countOf(run, run.end, place)
  return { server: count('server'), paper: count('paper'), gone: count('gone'), tablet: count('tablet'), changes: run.changes.filter((change) => change.gone < Infinity).map(({ from, what }) => `${what} (${from})`) }
}

test('every record is somewhere in the evening', () => {
  for (const save of ['server', 'page', 'disk'] as const) for (const app of [true, false]) for (let gap = 0; gap <= 9; gap++) {
    const { server, paper, gone, tablet } = evening({ save, app, gap })
    expect([server + paper + gone, tablet], JSON.stringify({ save, app, gap })).toEqual([36, 0])
    if (save === 'disk') expect(gone).toBe(0)
  }
})

test('the disk alone is not enough: without its files, the app does not open again', () => {
  expect(evening({ gap: 8, save: 'disk' }).paper).toBeGreaterThan(10)
  expect(evening({ gap: 8, save: 'disk', app: true }).paper).toBe(0)
})

test('each simple rule loses something', () => {
  const offline = { gap: 5, save: 'disk' } as const
  expect(evening({ ...offline, rule: 'last' }).changes).toEqual(['Phone (clinic)', 'Address (clinic)'])
  expect(evening({ ...offline, rule: 'clock' }).changes).toEqual(['Phone (clinic)'])
  expect(evening({ ...offline, rule: 'clock', clock: -2 }).changes).toEqual(['Weight (tablet)'])
  expect(evening({ ...offline, rule: 'clock', clock: 3 }).changes).toEqual(['Phone (clinic)', 'Address (clinic)'])
  expect(evening({ ...offline, rule: 'fields', clock: 3 }).changes).toEqual([])
})
