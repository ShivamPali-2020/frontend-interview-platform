import { afterEach, beforeAll, vi } from 'vitest'

/** For tests that run practice code. Some of it leaves a timer running, because that is its bug, and the timer must not outlive the page. */
export function stopTimers() {
  const timers: NodeJS.Timeout[] = []
  beforeAll(() => {
    for (const name of ['setTimeout', 'setInterval'] as const) {
      const start = globalThis[name] as (...args: unknown[]) => NodeJS.Timeout
      vi.stubGlobal(name, (...args: unknown[]) => {
        const timer = start(...args)
        timers.push(timer)
        return timer
      })
    }
  })
  afterEach(() => {
    vi.useRealTimers()
    for (const timer of timers.splice(0)) clearTimeout(timer)
  })
}
