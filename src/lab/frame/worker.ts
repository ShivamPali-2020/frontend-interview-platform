import { tellErrors } from './errors'
import { format, logStopwatches, runMission, type Check, type RunInput } from './harness'

export type WorkerMessage =
  | { type: 'check'; check: Check }
  | { type: 'log'; text: string }
  | { type: 'done'; error?: string }

const send = (message: WorkerMessage) => self.postMessage(message)

let logs = 0
for (const level of ['log', 'info', 'warn', 'error'] as const) {
  console[level] = (...args: unknown[]) => {
    if (++logs <= 200) send({ type: 'log', text: args.map((a) => (typeof a === 'string' ? a : format(a))).join(' ') })
  }
}
logStopwatches()
tellErrors()
// An error thrown inside a timer callback. Later checks can still run.
self.addEventListener('error', (event) => {
  event.preventDefault()
  send({ type: 'log', text: event.message.replace(/^(?!Uncaught)/, 'Uncaught ') })
})

self.onmessage = async ({ data }: MessageEvent<RunInput>) => {
  try {
    await runMission(data, (check) => send({ type: 'check', check }))
    send({ type: 'done' })
  } catch (error) {
    send({ type: 'done', error: format(error) })
  }
}
