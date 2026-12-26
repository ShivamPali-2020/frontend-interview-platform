import { sleep } from './harness'

// Safari does not let a locked frame move the focus before somebody has clicked inside of it, and checks start with a
// click outside. There they get a stand-in that only this page knows: the same calls, and the same events in the same order.

const CONTROLS = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable=false])'
const takesFocus = (element: Element) => element.matches(CONTROLS) && !element.matches(':disabled') && !element.closest('[inert]') && element.checkVisibility({ visibilityProperty: true })

/** Chrome and Firefox need a few milliseconds, too, until a new frame may have the focus. */
async function browserMovesIt() {
  const probe = document.body.appendChild(document.createElement('button'))
  try {
    for (let i = 0; i < 20; i++) {
      probe.focus()
      if (document.activeElement === probe) return true
      await sleep(15)
    }
    return false
  } finally {
    probe.remove()
  }
}

/** Before the checks: from now on, `element.focus()` works in every browser. */
export async function lendFocus() {
  if (await browserMovesIt()) return
  let active: Element | undefined
  // What is gone, hidden or disabled has lost it.
  const current = () => (active && takesFocus(active) ? active : undefined)

  function move(to?: Element) {
    const from = current()
    if (from === to) return
    active = undefined
    from?.dispatchEvent(new FocusEvent('blur', { relatedTarget: to }))
    from?.dispatchEvent(new FocusEvent('focusout', { relatedTarget: to, bubbles: true }))
    // Somebody who heard that has already moved it on.
    if (active) return
    active = to
    to?.dispatchEvent(new FocusEvent('focus', { relatedTarget: from }))
    to?.dispatchEvent(new FocusEvent('focusin', { relatedTarget: from, bubbles: true }))
  }

  Object.defineProperty(document, 'activeElement', { get: () => current() ?? document.body, configurable: true })
  HTMLElement.prototype.focus = function () {
    if (takesFocus(this)) move(this)
  }
  HTMLElement.prototype.blur = function () {
    if (this === current()) move()
  }
}
