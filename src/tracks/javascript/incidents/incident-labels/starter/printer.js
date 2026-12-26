/** How long the desk waits for an answer, in milliseconds. */
export const PATIENCE = 3000

/** The printer next to the desk. With an open lid, it does not answer. */
export const printer = { open: false }

/**
 * Prints the label of an order. Resolves when it has come out, and rejects if the printer cannot print it.
 * `signal` takes the job back.
 */
export function print(order, { signal } = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (printer.open) return
      if (order.address.length > 60) reject(new Error('The address does not fit on the label'))
      else resolve()
    }, 800)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}
