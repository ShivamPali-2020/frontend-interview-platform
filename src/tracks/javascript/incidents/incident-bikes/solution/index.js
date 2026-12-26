import { load } from './bikes.js'
import { view } from './view.js'

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const order = el('select', { className: 'rounded-lg border border-slate-300 px-2 py-1.5', onchange: show },
  el('option', { value: 'newest' }, 'Newest first'),
  el('option', { value: 'price' }, 'Cheapest first'),
  el('option', { value: 'size' }, 'Smallest first'),
)
const delivery = el('input', { type: 'checkbox', className: 'size-4', onchange: show })
const list = el('ol', { className: 'divide-y divide-slate-200 rounded-2xl border border-slate-200 empty:hidden' })

document.getElementById('root').append(
  el('main', { className: 'mx-auto max-w-lg space-y-4 p-5 text-slate-900' },
    el('h1', { className: 'text-2xl font-bold' }, 'Second-hand bikes'),
    el('div', { className: 'flex flex-wrap items-center gap-x-6 gap-y-2 text-sm' },
      el('label', { className: 'flex items-center gap-2' }, 'Order', order),
      el('label', { className: 'flex items-center gap-2' }, delivery, 'With delivery'),
    ),
    list,
  ),
)

/** The bikes are loaded once, and every view uses them. */
const bikes = load()
show()

async function show() {
  const shown = view(await bikes, order.value, delivery.checked)
  list.replaceChildren(...shown.map(({ name, size, price, since }) =>
    el('li', { className: 'flex items-center gap-4 px-4 py-2.5' },
      el('span', { className: 'mr-auto' }, el('b', { className: 'block' }, name), el('span', { className: 'text-sm text-slate-600' }, `Size ${size}, ${since}`)),
      el('span', { className: 'font-semibold tabular-nums' }, `₹ ${price.toLocaleString('en-IN')}`),
    ),
  ))
}
