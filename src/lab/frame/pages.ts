import type { Files } from '@/lib/content'
import { runSuite, type Check } from './harness'

// Exercises and questions about CSS: `page.html` and `styles.css`, and nothing else. No library gives them a look.

export const compile = (files: Files) => files

let page: string | undefined

export function show(files: Files) {
  const styles = document.getElementById('styles') ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: 'styles' }))
  styles.textContent = files['styles.css']!
  // What somebody has ticked or opened stays, as long as only the CSS changes.
  if (page !== files['page.html']) document.body.innerHTML = page = files['page.html']!
}

function find(selector: string) {
  const found = document.querySelector(selector)
  if (!found) throw new Error(`There is no ${selector} on the page`)
  return found
}

/** What a check can ask the page. */
export const measure = {
  /** Where something is, and how big: `box('.price').right`. */
  box: (selector: string) => find(selector).getBoundingClientRect(),
  /** What the browser has worked out: `look('.price', 'color')`. */
  look: (selector: string, property: string) => getComputedStyle(find(selector)).getPropertyValue(property),
  /** Whether a click on its middle reaches it, because nothing lies above it. */
  onTop(selector: string) {
    const { x, y, width, height } = find(selector).getBoundingClientRect()
    return find(selector).contains(document.elementFromPoint(x + width / 2, y + height / 2))
  },
}

/** `width` makes the window as wide as a check wants it, such as a phone. */
export function check(files: Files, tests: string, stage: 1 | 2, onCheck?: (check: Check) => void, width?: (pixels: number) => Promise<void>) {
  /** Starts the page again, at its top. A check can bring its own version of a file. */
  function mount(changed?: Files) {
    page = undefined
    show({ ...files, ...changed })
    scrollTo(0, 0)
  }
  return runSuite(tests, { stage, scope: { ...measure, width, mount, files }, timeout: 5000, onCheck })
}
