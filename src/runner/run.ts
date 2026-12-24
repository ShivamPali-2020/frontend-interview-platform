import type { Check, RunInput } from './harness'
import type { WorkerMessage } from './worker'

export type RunResult = { checks: Check[]; logs: string[]; error?: string }

const STALL_MS = 5000

/** Runs code in a fresh worker and kills it after 5 seconds without progress. */
export function run(input: RunInput): Promise<RunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    const result: RunResult = { checks: [], logs: [] }
    let timer: ReturnType<typeof setTimeout>

    const finish = (error?: string) => {
      clearTimeout(timer)
      worker.terminate()
      resolve({ ...result, error })
    }
    const watch = () => {
      clearTimeout(timer)
      timer = setTimeout(() => finish('Stopped after 5 seconds without progress. Look for an infinite loop.'), STALL_MS)
    }

    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (data.type === 'log') return void result.logs.push(data.text)
      if (data.type === 'done') return finish()
      if (data.type === 'crash') return finish(data.error)
      result.checks.push(data.check)
      watch()
    }
    // An error thrown inside a timer callback. Later checks can still run.
    worker.onerror = (event) => {
      event.preventDefault()
      result.logs.push(`Uncaught ${event.message}`)
    }
    watch()
    worker.postMessage(input)
  })
}
