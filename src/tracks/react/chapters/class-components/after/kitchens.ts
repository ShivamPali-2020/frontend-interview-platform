/** Seconds until each kitchen stops taking orders. */
const left: Record<string, number> = { Pune: 14 * 60, Mumbai: 59 * 60 }

/** Calls `onLeft` at once, and then every second, with the time that a kitchen has left. Returns a function that stops it. */
export function watch(city: string, onLeft: (seconds: number) => void) {
  console.log(`connected to ${city}`)
  onLeft(left[city]!)
  const timer = setInterval(() => onLeft(--left[city]!), 1000)
  return () => {
    console.log(`disconnected from ${city}`)
    clearInterval(timer)
  }
}
