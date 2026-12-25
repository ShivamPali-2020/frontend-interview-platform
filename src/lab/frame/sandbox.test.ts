// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { compile, show } from './sandbox'

test('after an edit, a style that React keeps in the head is replaced', () => {
  const app = (colour: string) => compile({ 'App.tsx': `export default () => <style href="a" precedence="b">{'p { color: ${colour} }'}</style>` })
  show(app('red'))
  show(app('blue'))
  expect(document.head.textContent).toBe('p { color: blue }')
})
