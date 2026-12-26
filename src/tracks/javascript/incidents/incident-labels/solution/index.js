import { orders } from './orders.js'
import { printer } from './printer.js'
import { add } from './queue.js'

const COLOURS = { waits: 'bg-slate-100 text-slate-700', prints: 'bg-amber-100 text-amber-900', printed: 'bg-emerald-100 text-emerald-900', failed: 'bg-rose-100 text-rose-900' }

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const toPack = [...orders]
const list = el('ol', { className: 'divide-y divide-slate-200 rounded-2xl border border-slate-200 empty:hidden' })
const button = el('button', { textContent: 'Pack next order', className: 'rounded-full bg-slate-900 px-5 py-2.5 font-semibold text-white disabled:opacity-40', onclick: pack })
const lid = el('input', { type: 'checkbox', className: 'size-4', onchange: () => (printer.open = lid.checked) })

function pack() {
  const order = toPack.shift()
  const state = el('span')
  list.append(el('li', { className: 'flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5' }, el('b', { className: 'tabular-nums' }, `${order.id}`), el('span', { className: 'mr-auto' }, order.name), state))
  button.disabled = !toPack.length
  add(order, (text) => {
    state.textContent = text
    state.className = `rounded-full px-3 py-0.5 text-sm font-semibold ${COLOURS[text.split(':')[0]]}`
  })
}

document.getElementById('root').append(
  el('main', { className: 'mx-auto max-w-lg space-y-5 p-5 text-slate-900' },
    el('h1', { className: 'text-2xl font-bold' }, 'Packing desk 3'),
    el('div', { className: 'flex flex-wrap items-center gap-5' }, button, el('label', { className: 'flex items-center gap-2 text-sm' }, lid, 'The lid is open')),
    list,
  ),
)
