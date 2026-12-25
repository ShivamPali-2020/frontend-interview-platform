import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import answer, { shownAt, writtenAt } from './simulate'

proves(answer, {
  late: { stream: true, speed: 100, length: 1000 },
  smooth: { stream: true, speed: 100, length: 2000, draw: 'tenth', parse: 'last' },
  bill: { stream: true, stop: 3, how: 'tell' },
})

test('fewer pictures alone do not help a long answer', () => {
  const long = { stream: true, speed: 100, length: 2000 } as const
  const { goals } = answer
  for (const settings of [{ ...long, draw: 'tenth' }, { ...long, draw: 'word', parse: 'last', speed: 200 }] as const) {
    const run = runWith(answer, settings)
    expect(goals.smooth!.reached(run, run.end, { ...Object.fromEntries(Object.entries(answer.knobs).map(([name, { value }]) => [name, value])), ...settings } as never), JSON.stringify(settings)).toBe(false)
  }
})

test('in the end, everything is on the screen, unless somebody stops', () => {
  for (const draw of ['word', 'frame', 'tenth'] as const) {
    const run = runWith(answer, { stream: true, draw })
    expect(shownAt(run, run.end), draw).toBe(300)
    const stopped = runWith(answer, { stream: true, draw, stop: 5 })
    expect(Math.abs(shownAt(stopped, stopped.end) - 100), draw).toBeLessThan(4)
    expect(writtenAt(stopped, stopped.end), draw).toBe(300)
  }
})
