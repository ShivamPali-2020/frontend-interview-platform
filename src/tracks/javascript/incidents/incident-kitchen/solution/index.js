import { ring } from './bell.js'
import { card, el } from './card.js'
import { every, running } from './clock.js'
import { load, REFRESH } from './kitchen.js'

const list = el('ul', { className: 'grid gap-3 sm:grid-cols-2' })
const timers = el('b', { className: 'tabular-nums' })
let cards = []
/** The numbers that are on the screen. Tomorrow, the same number is another order. */
let shown = new Set()

document.getElementById('root').append(
  el('main', { className: 'space-y-4 p-5 text-slate-900' },
    el('div', { className: 'flex items-center justify-between' }, el('h1', { className: 'text-2xl font-bold' }, 'Kitchen'), el('p', { id: 'bell', className: 'text-lg font-semibold' })),
    list,
    el('p', { className: 'text-sm text-slate-600' }, 'Timers that are running: ', timers),
  ),
)

function refresh() {
  const orders = load()
  const ids = new Set(orders.map(({ id }) => id))
  for (const id of ids) if (!shown.has(id)) ring(id)
  shown = ids
  cards = orders.map(card)
  list.replaceChildren(...cards.map(({ node }) => node))
}

refresh()
every(REFRESH, refresh)
// One timer for all cards, however often they are replaced.
every(1000, () => cards.forEach(({ count }) => count()))
every(500, () => (timers.textContent = running()))
