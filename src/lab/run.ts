import type { FromFrame, ToFrame } from './frame/frame'
import type { Check, RunInput } from './frame/harness'

export type RunResult = { checks: Check[]; logs: string[]; error?: string }

const STALL_MS = 5000
export const HUNG = 'Stopped after 5 seconds without progress. Look for an infinite loop.'

/** Runs one file in a fresh worker inside a locked frame, and ends both after 5 seconds without progress. */
export function run(input: RunInput): Promise<RunResult> {
  return new Promise((resolve) => {
    const result: RunResult = { checks: [], logs: [] }
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.hidden = true
    frame.src = '/frame.html#js'
    let timer = setTimeout(() => finish('The checks did not start. Reload the page and try again.'), 3 * STALL_MS)

    function finish(error?: string) {
      clearTimeout(timer)
      window.removeEventListener('message', receive)
      // The worker ends with its frame, even in the middle of a loop.
      frame.remove()
      resolve({ ...result, error })
    }
    function watch() {
      clearTimeout(timer)
      timer = setTimeout(() => finish(HUNG), STALL_MS)
    }
    function receive({ data, source }: MessageEvent<FromFrame>) {
      if (source !== frame.contentWindow) return
      if (data.type === 'log') return void result.logs.push(data.text)
      if (data.type === 'done') return finish(data.error)
      if (data.type === 'ready') frame.contentWindow!.postMessage({ type: 'run', input } satisfies ToFrame, '*')
      if (data.type === 'check') result.checks.push(data.check)
      watch()
    }
    window.addEventListener('message', receive)
    document.body.append(frame)
  })
}
