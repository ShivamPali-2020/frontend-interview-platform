/** The phone of every rider numbers its messages: 1, 2, 3 … */
export type Place = { number: number; metres: number }
export type Feed = { onmessage?: (place: Place) => void; close: () => void }

/** Works like an EventSource. Between the phone and us are three servers, and one of them is slow. */
export function openFeed(order: number): Feed {
  let open = true
  let number = 0
  const speed = order === 7 ? 60 : 25
  const timer = setInterval(() => {
    number = number + 1
    const place = { number, metres: Math.min(1200, number * speed) }
    setTimeout(() => { if (open) feed.onmessage?.(place) }, number % 3 === 0 ? 1700 : 100)
  }, 600)
  const feed: Feed = {
    close() {
      open = false
      clearInterval(timer)
    },
  }
  return feed
}
