import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import week, { hurtAt, liveAt, VISITORS, WEEK, type Props } from './simulate'

const alone = { teams: 12, build: 'own', shared: true, walls: true } as const
proves(week, {
  crash: { teams: 6 },
  fast: { teams: 12, build: 'own', shared: true },
  calm: { ...alone, first: 5, wait: 2 },
})

const hurt = (settings: Partial<Props['settings']>) => hurtAt(runWith(week, settings), WEEK)
const live = (settings: Partial<Props['settings']>) => liveAt(runWith(week, settings), WEEK)

test('about one of ten changes is broken', () => {
  const { releases } = runWith(week, alone)
  const share = releases.filter(({ isBroken }) => isBroken).length / releases.length
  expect(share).toBeGreaterThan(0.07)
  expect(share).toBeLessThan(0.13)
})

test('a team never has two changes on their way at the same time', () => {
  for (const settings of [alone, { ...alone, first: 5, wait: 7 }, { teams: 5 }]) {
    const { releases } = runWith(week, settings)
    for (let team = 0; team < 12; team++) {
      const mine = releases.filter(({ teams }) => teams.includes(team))
      for (const [i, { start }] of mine.entries()) if (i) expect(start).toBeGreaterThanOrEqual(Math.min(mine[i - 1]!.full, mine[i - 1]!.out) - 1e-9)
    }
  }
})

test('more teams in one release bring fewer changes for each of them', () => {
  expect(live({ teams: 12 }) / 12).toBeLessThan(live({ teams: 2 }) / 2)
  expect(live({ ...alone })).toBeGreaterThan(2 * live({ teams: 12 }))
})

test('a small first step only helps if you wait long enough', () => {
  expect(hurt({ ...alone, first: 1, wait: 1 })).toBeGreaterThan(5 * hurt({ ...alone, first: 1, wait: 2 }))
  expect(hurt({ ...alone, first: 5, wait: 1 })).toBeLessThan(hurt(alone) / 5)
  // And if you wait too long, the changes queue up.
  expect(live({ ...alone, first: 5, wait: 8 })).toBeLessThan(live({ ...alone, first: 5, wait: 2 }) * 0.6)
  expect(hurt(alone)).toBeLessThan(VISITORS * WEEK)
})
