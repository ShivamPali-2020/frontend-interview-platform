import { el, page } from './page.js'
import { saved, storageOf } from './visitors.js'

// Our own tools: they open the page as somebody else does. Visitors do not see this bar.
const who = el('select', { className: 'rounded border border-slate-500 bg-slate-800 px-2 py-1', onchange: open }, ...Object.keys(saved).map((name) => el('option', {}, name)))
const screen_ = el('div', {})

function open() {
  screen_.replaceChildren()
  screen_.append(page(storageOf(who.value)))
}

document.getElementById('root').append(
  el('label', { className: 'flex items-center gap-2 bg-slate-800 px-5 py-2 text-sm text-white' }, 'The browser of', who),
  screen_,
)
open()
