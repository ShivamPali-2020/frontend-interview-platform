import { now } from './clock.js'
import { birthday, isToday } from './dates.js'
import { people, places } from './people.js'

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const place = el('select', { className: 'rounded-lg border border-slate-300 px-2 py-1.5', onchange: show }, ...Object.keys(places).map((name) => el('option', {}, name)))
const banner = el('p', { role: 'status', className: 'rounded-2xl bg-amber-100 px-4 py-3 font-semibold text-amber-950' })
const list = el('ul', { className: 'divide-y divide-slate-200 rounded-2xl border border-slate-200' })

function show() {
  const zone = places[place.value]
  const today = people.filter(({ born }) => isToday(born, now(), zone)).map(({ name }) => name)
  banner.textContent = today.length ? `Happy birthday, ${today.join(' and ')}!` : 'No birthday today'
  list.replaceChildren(...people.map(({ name, born }) =>
    el('li', { className: 'flex justify-between gap-4 px-4 py-2.5' }, el('span', { className: 'font-semibold' }, name), birthday(born, zone)),
  ))
}

document.getElementById('root').append(
  el('main', { className: 'mx-auto max-w-lg space-y-4 p-5 text-slate-900' },
    el('div', { className: 'flex flex-wrap items-center justify-between gap-3' },
      el('h1', { className: 'text-2xl font-bold' }, 'Birthdays'),
      el('label', { className: 'flex items-center gap-2 text-sm' }, 'Seen from', place),
    ),
    banner,
    list,
  ),
)
show()
