/** Calls `tick` once a second. Returns a function that stops it. */
export function everySecond(tick: () => void) {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}
