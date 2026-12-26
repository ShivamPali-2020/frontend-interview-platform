let count = 0

/** Calls `run` every `ms` milliseconds. The function that comes back stops it. */
export function every(ms, run) {
  const timer = setInterval(run, ms)
  count++
  return () => {
    clearInterval(timer)
    count--
  }
}

/** How many of them are running at the moment. */
export const running = () => count

export const now = () => Date.now()
