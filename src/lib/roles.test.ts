import { expect, test } from 'vitest'
import { cards, tracks } from './registry'
import { isFor, nameOf, roleNames, stackOf, type Role } from './roles'

/** Every way to load the bar. */
const bars = roleNames.reduce<Role[][]>((all, role) => [...all, ...all.map((bar) => [...bar, role])], [[]]).slice(1)

test('the bar has a name for every combination of plates', () => {
  expect(bars.map(nameOf)).toEqual(['Frontend', 'Backend', 'Full stack', 'Testing', 'Frontend + Testing', 'Backend + Testing', 'Full stack + Testing'])
  // It does not matter which plate came first.
  expect(nameOf(['testing', 'backend', 'frontend'])).toBe('Full stack + Testing')
})

test('the row of topics has everything that the roles need, in order, and shared topics once', () => {
  expect(stackOf(['frontend'])).toEqual(['javascript', 'css', 'react', 'system-design'])
  expect(stackOf(['backend'])).toEqual(['javascript', 'system-design'])
  expect(stackOf(['testing'])).toEqual(['javascript'])
  for (const bar of bars) {
    const stack = stackOf(bar)
    expect(stack).toEqual(Object.keys(tracks).filter((slug) => bar.some((role) => stackOf([role]).includes(slug))))
    expect(new Set(stack).size).toBe(stack.length)
  }
})

test('a topic that comes later has no exercises yet, and belongs to nobody’s stack', () => {
  const later = Object.keys(tracks).filter((slug) => tracks[slug]!.soon)
  expect(later).toEqual(['typescript', 'nodejs', 'databases', 'testing', 'playwright', 'java'])
  for (const slug of later) {
    expect(cards.filter((card) => card.track === slug), slug).toEqual([])
    expect(stackOf(roleNames), slug).not.toContain(slug)
  }
})

test('every topic belongs to a role, and an exercise only to roles of its topic', () => {
  for (const [slug, { roles }] of Object.entries(tracks)) expect(roles, slug).not.toHaveLength(0)
  for (const card of cards) for (const role of card.roles ?? []) expect(tracks[card.track]!.roles, card.path).toContain(role)
})

test('a plate decides what you see, but a topic of another role shows everything', () => {
  const backend = cards.find((card) => card.roles?.includes('backend'))!
  expect([isFor(backend, ['frontend']), isFor(backend, ['backend']), isFor(backend, ['frontend', 'backend'])]).toEqual([false, true, true])
  expect(isFor(backend, ['testing'])).toBe(true)
  expect(isFor(cards.find((card) => !card.roles)!, ['testing'])).toBe(true)
})
