import { ring } from './bell.js'
import { card, el } from './card.js'
import { every, running } from './clock.js'
import { load, REFRESH } from './kitchen.js'

const list = el('ul', { className: 'grid gap-3 sm:grid-cols-2' })
const timers = el('b', { className: 'tabular-nums' })
const known = []

document.getElementById('root').append(
  el('main', { className: 'space-y-4 p-5 text-slate-900' },
    el('div', { className: 'flex items-center justify-between' }, el('h1', { className: 'text-2xl font-bold' }, 'Kitchen'), el('p', { id: 'bell', className: 'text-lg font-semibold' })),
    list,
    el('p', { className: 'text-sm text-slate-600' }, 'Timers that are running: ', timers),
  ),
)

function refresh() {
  const orders = load()
  for (const { id } of orders) {
    if (known.includes(id)) continue
    known.push(id)
    ring(id)
  }
  list.replaceChildren(...orders.map(card))
}

refresh()
every(REFRESH, refresh)
every(500, () => (timers.textContent = running()))
