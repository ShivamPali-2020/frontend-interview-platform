import { ask } from './shop.js'

const remembered = new Map()

/** What a voucher is worth. The shop is slow, so the page remembers it. "Unknown" can change at any moment, so nobody remembers that. */
export async function worthOf(code) {
  if (remembered.has(code)) return remembered.get(code)
  const worth = await ask(code)
  if (worth !== undefined) remembered.set(code, worth)
  return worth
}
