import { describe, expect, test } from 'vitest'
import { runMission, sleep } from '../runner/harness'
import { missions } from '.'

test('order and names are unique', () => {
  expect(missions.map((m) => m.order)).toEqual(missions.map((_, i) => i + 1))
  expect(new Set(missions.map((m) => m.title)).size).toBe(missions.length)
})

describe.each(missions)('$slug', (mission) => {
  const run = (code: string, stage: 1 | 2) => runMission({ ...mission, code, stage })

  test('the solution passes every check', async () => {
    const checks = await run(mission.solution, 2)
    expect(checks.filter((c) => !c.pass)).toEqual([])
    for (const stage of [1, 2]) {
      expect(checks.some((c) => c.stage === stage && !c.hidden)).toBe(true)
      expect(checks.some((c) => c.stage === stage && c.hidden)).toBe(true)
    }
  })

  test('the starter does not pass', async () => {
    // Unfinished code ignores the promises it is given, so their rejections are expected here.
    const listeners = process.listeners('unhandledRejection')
    process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
    const checks = await run(mission.starter, 1)
    await sleep(50)
    process.removeAllListeners('unhandledRejection')
    for (const listener of listeners) process.on('unhandledRejection', listener)
    expect(checks.some((c) => !c.pass)).toBe(true)
  }, 20_000)
})
