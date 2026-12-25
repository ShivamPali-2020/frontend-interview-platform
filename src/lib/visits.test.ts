import { expect, test } from 'vitest'
import { pageOf } from './pages'
import { cards } from './registry'
import { cornerOf, newsOf } from './visits'

test('a page is counted by a name that everybody knows, and never by something personal', () => {
  const { path } = cards.find((card) => card.track === 'react')!
  expect([path, '/', '/react', '/react/output', '/interview', '/interview/quick', '/library'].map(pageOf)).toEqual([path, '/', '/react', '/react/output', '/interview', '/interview/quick', '/library'])
  expect(pageOf('/join/a-secret-invitation')).toBe('/join')
  expect(pageOf('/interview/1766700000000')).toBe('/interview/call')
  expect(['/react/apps/my-name', '/react/somebody@example.com', '/wp-admin'].map(pageOf)).toEqual(['/missing', '/missing', '/missing'])
})

test('every page stands in a corner of the gym, or in none', () => {
  expect(['/', '/react/output', '/interview/call', '/docs', '/library', '/privacy', '/missing'].map(cornerOf)).toEqual(['today', 'react', 'interview', 'library', 'library', undefined, undefined])
})

test('each name counts once a day, and the first news of a day says how long ago somebody was here', () => {
  const about: [string, string][] = [['hour', '9']]
  const react: [string, string] = ['page', '/react']
  const css: [string, string] = ['page', '/css']
  expect(newsOf([react], { names: [] }, 100, about)).toEqual([['visitor', 'new'], ['hour', '9'], react])
  const told = { day: 100, names: ['page /react'] }
  expect(newsOf([react], told, 100, about)).toEqual([])
  expect(newsOf([react, css], told, 100, about)).toEqual([css])
  expect(newsOf([react], told, 103, about)).toEqual([['visitor', '3'], ['hour', '9'], react])
  expect(newsOf([], { ...told, day: 1 }, 100, about)[0]).toEqual(['visitor', '90'])
  // A clock that was wrong for a while.
  expect(newsOf([], told, 98, about)[0]).toEqual(['visitor', '1'])
})
