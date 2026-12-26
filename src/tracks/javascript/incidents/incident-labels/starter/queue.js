import { print } from './printer.js'

const waiting = []
let busy = false

/** Puts an order into the queue. `onState` hears what becomes of it. */
export function add(order, onState) {
  waiting.push({ order, onState })
  onState('waits')
  next()
}

/** The printer can only print one label at a time. */
async function next() {
  if (busy || !waiting.length) return
  busy = true
  const { order, onState } = waiting.shift()
  onState('prints')
  await print(order)
  onState('printed')
  busy = false
  next()
}
