// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { lendFocus } from './focus'

/** Moves the focus around, and writes down what happens. */
function walk() {
  document.body.innerHTML = '<input id="a"><button id="b">b</button><button id="off" disabled>off</button><p id="text">text</p>'
  const log: string[] = []
  const at = () => log.push(`→ ${document.activeElement!.id || 'page'}`)
  for (const type of ['blur', 'focusout', 'focus', 'focusin']) {
    document.body.addEventListener(type, (event) => log.push(`${type} ${(event.target as Element).id}, ${((event as FocusEvent).relatedTarget as Element | null)?.id}`), { capture: true })
  }
  for (const id of ['a', 'b', 'off', 'text', 'b']) {
    document.getElementById(id)!.focus()
    at()
  }
  document.getElementById('a')!.blur()
  at()
  document.getElementById('b')!.blur()
  at()
  document.getElementById('a')!.focus()
  document.getElementById('a')!.remove()
  at()
  return log
}

test('where the browser refuses the focus, the stand-in does what it would have done', async () => {
  const { focus } = HTMLElement.prototype
  Element.prototype.checkVisibility ??= function () { return this.isConnected }
  await lendFocus()
  expect(HTMLElement.prototype.focus).toBe(focus)
  const real = walk()
  expect(real).toContain('focus b, a')

  // As Safari does it in a locked frame.
  document.body.replaceWith(document.createElement('body'))
  HTMLElement.prototype.focus = () => {}
  await lendFocus()
  expect(walk()).toEqual(real)
})
