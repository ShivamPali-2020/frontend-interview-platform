import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import login, { OUT, signIns, STOLEN } from './simulate'

proves(login, {
  stays: { kind: 'token', life: 'month' },
  tired: { kind: 'token', life: 'quarter' },
  right: { kind: 'token', life: 'quarter', renew: true },
})

test('a session ends at once, and that is a second good way', () => {
  const run = runWith(login, { life: 'month' })
  expect(run.thiefOut).toBe(OUT)
  expect(signIns(run, run.end)).toBe(2)
})

test('a session is looked up for each request, and a signed text is not', () => {
  const [session, token] = (['session', 'token'] as const).map((kind) => runWith(login, { kind, life: 'day' }).questions.at(-1)!)
  expect(session!).toBeGreaterThan(token! * 100)
})

test('a second ticket does not shorten the life of the first one', () => {
  expect(runWith(login, { kind: 'token', life: 'day', renew: true }).thiefOut).toBe(48)
  expect(runWith(login, { kind: 'token', life: 'quarter', renew: true }).thiefOut).toBeLessThanOrEqual(STOLEN + 0.25)
})
