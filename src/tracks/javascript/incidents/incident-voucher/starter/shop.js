const sold = new Map([['DIW-2041', 500], ['EID-1187', 1000], ['XMS-3020', 250]])

/** Asks the shop what a voucher is worth, in rupees. `undefined` means that nobody has sold it yet. */
export async function ask(code) {
  await new Promise((resolve) => setTimeout(resolve, 250))
  return sold.get(code)
}

/** Somebody buys a voucher at the till. */
export const sell = (code, worth) => void sold.set(code, worth)
