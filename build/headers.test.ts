import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const headers = readFileSync('public/_headers', 'utf8')

test('the only script inside a page is one that the browser knows by its fingerprint', () => {
  const scripts = [...readFileSync('index.html', 'utf8').matchAll(/<script>(.*?)<\/script>/gs)]
  const prints = scripts.map(([, script = '']) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`)
  // After a change of that script, copy the new fingerprint into the file.
  expect(prints).toEqual(headers.match(/'sha256-[^']+'/g))
})

test('Cloudflare may not add anything to a page, but it still makes the large files smaller', () => {
  const [pages, assets] = ['/*', '/assets/*'].map((path) => headers.split(/\n(?=\/)/).find((rule) => rule.startsWith(`${path}\n`)))
  expect(pages).toContain('no-transform')
  expect(assets).toMatch(/! Cache-Control\n {2}Cache-Control: (?!.*no-transform)/)
})
