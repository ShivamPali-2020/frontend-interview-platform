import { now } from './clock.js'

export function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

/** 65000 becomes '1:05'. */
const minutes = (ms) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`

/** One order on the screen. `count` updates how long somebody has been waiting for it. The page calls it, so a card has nothing to clean up. */
export function card({ id, dish, table, at }) {
  const waits = el('span', { className: 'text-xl font-bold tabular-nums' })
  const count = () => (waits.textContent = minutes(now() - at))
  count()
  const node = el('li', { className: 'flex items-center justify-between gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-amber-950' },
    el('span', {}, el('b', { className: 'block' }, `Order ${id}`), `${dish}, table ${table}`),
    waits,
  )
  return { node, count }
}
