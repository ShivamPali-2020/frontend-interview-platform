import { expect, test } from 'vitest'
import { cards } from './registry'
import { labelOf, NEXT, wayBack } from './wayBack'

const [first, second] = cards.filter((card) => card.track === 'javascript' && card.kind === 'problems').map((card) => card.path) as [string, string]
const [chapter, other] = cards.filter((card) => card.kind === 'chapters').map((card) => card.path) as [string, string]
/** Where the arrow leads after these pages. `NEXT` stands before a page that was opened as the next one. */
const after = (...pages: string[]) => wayBack(pages.flatMap((to, i) => (to === NEXT ? [] : { to, next: pages[i - 1] === NEXT })))?.to

test('an exercise leads back to the page where you chose it', () => {
  expect(after('/javascript/advanced', first)).toBe('/javascript/advanced')
  expect(after('/', '/javascript', first)).toBe('/javascript')
  expect(after('/', first)).toBe('/')
  expect(after('/', '/map', first)).toBe('/map')
  expect(after('/library', '/docs?page=learn', '/docs?page=reference', chapter)).toBe('/docs?page=reference')
})

test('who looks something up gets back to what they were reading', () => {
  expect(after('/react/path', chapter, other)).toBe(chapter)
  expect(after('/react/path', chapter, other, chapter)).toBe('/react/path')
})

test('after "Next", the way back is still the list', () => {
  expect(after('/react/path', chapter, NEXT, first, NEXT, second)).toBe('/react/path')
  expect(after('/react/path', chapter, other, NEXT, first)).toBe('/react/path')
})

test('a page about something else leads back to the exercise, and that one still to its list', () => {
  expect(after('/javascript', first, '/support?plate=Coffee')).toBe(first)
  expect(after('/javascript', first, '/support?plate=Coffee', '/privacy')).toBe('/support?plate=Coffee')
  expect(after('/javascript', first, '/profile#partners', first)).toBe('/javascript')
})

test('the report of an interview leads past the lobby', () => {
  expect(after('/interview', '/interview?round=React')).toBe('/interview')
  expect(after('/interview', '/interview?round=React', '/interview/7')).toBe('/interview')
  expect(after('/javascript', first, '/interview?defend=x', '/interview/7')).toBe(first)
})

test('who comes from outside finds the list, too', () => {
  expect(after(first)).toMatch(/^\/javascript\/(practice|advanced)$/)
  expect(after(chapter)).toMatch(/^\/\w+\/learn$/)
  expect(after('/interview/7')).toBe('/interview')
  expect(after('/support')).toBe('/')
  expect(after('/nowhere')).toBe('/')
})

test('where everything begins, there is no way back', () => {
  for (const place of ['/', '/library', '/interview', '/interview/quick?part=Interview+design', '/react', '/css/watch']) expect(after(first, place)).toBeUndefined()
})

test('the arrow says where it leads', () => {
  expect(labelOf('/javascript')).toMatchObject({ name: 'JavaScript', tab: 'Practice', colour: 'yellow' })
  expect(labelOf('/javascript/output?q=3')).toMatchObject({ name: 'JavaScript', tab: 'Output magic' })
  expect(labelOf(first)).toMatchObject({ name: cards.find((card) => card.path === first)!.title, tab: undefined })
  expect(['/', '/map', '/interview/7', '/join/secret', '/admin/people'].map((to) => labelOf(to).name)).toEqual(['Today', 'The whole board', 'Interview', 'Somebody wants to practise with you', 'Front desk'])
})
