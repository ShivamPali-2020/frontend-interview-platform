import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import talk, { notesAt, TIME, type Props } from './simulate'

const plan = { ask: 5, draw: 7, parts: 2, dig: 6, rest: 11 } as const
const short = { ask: 4, draw: 6, parts: 2, dig: 5, rest: 10, surprise: true } as const
proves(talk, { late: { draw: 25 }, whole: plan, strong: short })

const notes = (settings: Partial<Props['settings']>) => notesAt(runWith(talk, settings), TIME).map(({ text }) => text)

test('the plan of the lesson takes exactly 45 minutes', () => {
  const { parts, finished } = runWith(talk, plan)
  expect(finished).toBe(TIME)
  expect(parts.map(({ stop, at, until }) => `${stop} ${until - at}`)).toEqual(['Ask 5', 'Count 3', 'Draw 7', 'Follow 7', 'Dig 6', 'Dig 6', 'Break 7', 'Close 4'])
})

test('a surprise makes the same plan too long', () => {
  expect(notes({ ...plan, surprise: true })).toContain('we ran out of time')
  expect(notes(short)).not.toContain('we ran out of time')
})

test('without questions, everything is drawn twice', () => {
  expect(notes({ ...plan, ask: 1 })).toContain('that was not the question')
  expect(notes({ ...plan, ask: 4 })).not.toContain('that was not the question')
})

test('nothing counts after the end', () => {
  for (const settings of [{ draw: 25, dig: 12, parts: 4 }, { ask: 15, draw: 25 }, plan]) {
    const { parts, notes } = runWith(talk, settings)
    expect(Math.max(...parts.map(({ until }) => until), ...notes.map(({ at }) => at))).toBeLessThanOrEqual(TIME)
  }
})
