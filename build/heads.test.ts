import { expect, test } from 'vitest'
import { tagsOf } from './heads'

const head = { file: 'a.html', title: 'The “new” <title> · Gym', short: 'Short', about: 'Somebody opens "Delete project" & waits.', address: 'https://example.com/a', hidden: false, listed: true }

test('a text cannot leave its tag', () => {
  expect(tagsOf(head)).toContain('<title>The “new” &lt;title> · Gym</title>')
  expect(tagsOf(head)).toContain('<meta name="description" content="Somebody opens &quot;Delete project&quot; &amp; waits." />')
})

test('a hidden page says so, and one that stands for many has no address', () => {
  expect(tagsOf(head)).toContain('<link rel="canonical" href="https://example.com/a" />')
  expect(tagsOf(head)).not.toContain('noindex')
  const hidden = tagsOf({ ...head, address: undefined, hidden: true })
  expect(hidden).toContain('<meta name="robots" content="noindex" />')
  expect(hidden).not.toMatch(/canonical|og:url/)
})
