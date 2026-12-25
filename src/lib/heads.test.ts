import { expect, test } from 'vitest'
import { heads } from './heads'
import { pageOf, PAGES } from './pages'

const listed = heads.filter((head) => head.listed)

test('every page has a title, a description and an address of its own, short enough to be read', () => {
  for (const key of ['title', 'about', 'address'] as const) expect(new Set(listed.map((head) => head[key])).size, key).toBe(listed.length)
  expect(new Set(heads.map((head) => head.file)).size).toBe(heads.length)
  for (const { short, about, file } of heads) {
    expect(short.length, file).toBeLessThan(80)
    expect(about.length, file).toBeLessThan(230)
    expect(short + about, file).not.toMatch(/^undefined|\(undefined|`/)
  }
})

test('nobody finds the front desk, a profile, an invitation or a report in a search', () => {
  for (const pathname of ['/admin/people', '/profile', '/join/a-secret-invitation', '/interview/1766700000000', '/not/a/page']) {
    const { hidden, listed } = heads.find(({ file }) => file === (pageOf(pathname) === '/missing' ? '404.html' : `${pageOf(pathname).slice(1)}.html`))!
    expect({ hidden, listed }, pathname).toEqual({ hidden: true, listed: false })
  }
  expect(listed.map((head) => head.address).join()).not.toMatch(/admin|profile|join|connect|call|missing/)
})

test('every page of the app has a file', () => {
  for (const page of Object.keys(PAGES)) expect(heads.map(({ file }) => file), page).toContain(page === '/' ? 'index.html' : page === '/missing' ? '404.html' : `${page.slice(1)}.html`)
})

/** All texts inside of something. */
const textsOf = (value: unknown): string[] => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsOf) : [])

test('nothing that is locked stands in a title or a description', () => {
  const briefs = import.meta.glob<Record<string, unknown>>('/src/tracks/*/*/*/brief.ts', { eager: true, import: 'default' })
  for (const [path, brief] of Object.entries(briefs)) {
    const { title, about } = heads.find(({ file }) => file === `${path.slice('/src/tracks/'.length, -'/brief.ts'.length)}.html`)!
    for (const secret of textsOf([brief.twist, brief.fix, brief.discovery, brief.tradeoffs]).filter((text) => text.length > 15)) expect(`${title} ${about}`.includes(secret), path).toBe(false)
  }
})
