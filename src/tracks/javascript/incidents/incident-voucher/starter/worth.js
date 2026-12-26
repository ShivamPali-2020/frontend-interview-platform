import { ask } from './shop.js'

const remembered = new Map()

/** What a voucher is worth. The shop is slow, so the page remembers its answers. */
export async function worthOf(code) {
  if (!remembered.has(code)) remembered.set(code, await ask(code))
  return remembered.get(code)
}
