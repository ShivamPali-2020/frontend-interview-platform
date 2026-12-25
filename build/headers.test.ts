import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('the only script inside a page is one that the browser knows by its fingerprint', () => {
  const scripts = [...readFileSync('index.html', 'utf8').matchAll(/<script>(.*?)<\/script>/gs)]
  const prints = scripts.map(([, script = '']) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`)
  // After a change of that script, copy the new fingerprint into the file.
  expect(prints).toEqual(readFileSync('public/_headers', 'utf8').match(/'sha256-[^']+'/g))
})
