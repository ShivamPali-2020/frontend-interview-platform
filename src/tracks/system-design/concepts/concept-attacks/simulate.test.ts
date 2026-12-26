import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import attacks from './simulate'

proves(attacks, {
  steal: { show: 'html' },
  forge: { travels: 'none' },
  deep: { show: 'html', csp: true },
})

test('an HttpOnly cookie cannot be stolen, but the code still clicks in her name', () => {
  const run = runWith(attacks, { show: 'html', hidden: true })
  expect([run.stolen, run.runs]).toEqual([false, true])
})

test('with Strict, a link from a friend finds nobody signed in', () => {
  expect([runWith(attacks, { travels: 'strict' }).known, runWith(attacks, { travels: 'lax' }).known]).toEqual([false, true])
})

test('a secret in each form stops a form from another page, even if the cookie travels', () => {
  expect(runWith(attacks, { travels: 'none', token: true }).forged).toBe(false)
})
