import { expect, test } from 'vitest'
import { isUsername, usernameFrom } from './username'

test.each([
  ['Gita G.', 'gita-g'],
  ['  Zoë   Müller-Łuk ', 'zoe-muller-uk'],
  ['A name that is much too long', 'a-name-that-is-much'],
  ['शिवम', ''],
])('%s becomes %s', (name, username) => {
  expect(usernameFrom(name)).toBe(username)
  expect(isUsername(username)).toBe(username !== '')
})
