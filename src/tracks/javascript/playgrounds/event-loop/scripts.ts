export const PLACES = ['stack', 'web', 'micro', 'task'] as const
export type Place = (typeof PLACES)[number]
export type Frame = Record<Place, string[]> & { line: number; note: string; log: string[] }
export type Script = { title: string; story: string; code: string[]; frames: Frame[]; output: string[] }

type Moves = Record<string, Place | null>
type Step = [note: string, line: number, moves: Moves, log?: string]

/** Each step moves labelled work between places. `null` means finished. Lines count from 1; 0 is none. */
function script(title: string, story: string, code: string[], steps: Step[]): Script {
  let now: Record<Place, string[]> = { stack: [], web: [], micro: [], task: [] }
  let log: string[] = []
  const frames = steps.map(([note, line, moves, printed]): Frame => {
    now = { stack: [...now.stack], web: [...now.web], micro: [...now.micro], task: [...now.task] }
    for (const [label, to] of Object.entries(moves)) {
      for (const place of PLACES) now[place] = now[place].filter((l) => l !== label)
      if (to) now[to].push(label)
    }
    if (printed) log = [...log, printed]
    return { ...now, line, note, log }
  })
  return { title, story, code, frames, output: log }
}

export const scripts: Script[] = [
  script(
    'The zero-second courier',
    'A courier is booked with no delay at all. Will they beat the receipt?',
    [
      "console.log('order placed')",
      "setTimeout(() => console.log('courier'), 0)",
      'Promise.resolve()',
      "  .then(() => console.log('receipt'))",
      "console.log('thank you')",
    ],
    [
      ['The script itself is the first thing on the call stack.', 0, { script: 'stack' }],
      ['Plain code runs right away.', 1, { "log 'order placed'": 'stack' }, 'order placed'],
      ['The browser holds the timer. JavaScript moves on without waiting.', 2, { "log 'order placed'": null, courier: 'web' }],
      ['The timer is done, so its callback queues as a task. The resolved promise queues a microtask.', 4, { courier: 'task', receipt: 'micro' }],
      ['Both callbacks are ready, but the script is still running.', 5, { "log 'thank you'": 'stack' }, 'thank you'],
      ['The stack is empty. Now the event loop can pick something.', 0, { "log 'thank you'": null, script: null }],
      ['Microtasks go first, always.', 4, { receipt: 'stack' }, 'receipt'],
      ['No microtasks are left, so the next task gets its turn.', 2, { receipt: null, courier: 'stack' }, 'courier'],
      ['Zero delay never meant "now". It meant "after everything already waiting".', 0, { courier: null }],
    ],
  ),
  script(
    'The spinner that came late',
    'Payment starts, then the spinner appears. Where exactly does await pause?',
    [
      'const bank = async () => {}',
      'async function pay() {',
      "  console.log('charging')",
      '  await bank()',
      "  console.log('paid')",
      '}',
      'pay()',
      "console.log('spinner on')",
    ],
    [
      ['The script starts and defines two functions.', 1, { script: 'stack' }],
      ['Calling an async function starts it immediately, like any other function.', 7, { 'pay()': 'stack' }],
      ['Nothing is asynchronous yet.', 3, { "log 'charging'": 'stack' }, 'charging'],
      ['bank() runs and returns a resolved promise.', 4, { "log 'charging'": null, 'bank()': 'stack' }],
      ['await pauses only pay(). The rest of it becomes a microtask.', 4, { 'bank()': null, 'pay()': null, 'rest of pay()': 'micro' }],
      ['Control returns to the script, which carries on.', 8, { "log 'spinner on'": 'stack' }, 'spinner on'],
      ['The stack is empty, so the event loop checks microtasks.', 0, { "log 'spinner on'": null, script: null }],
      ['pay() continues where it stopped.', 5, { 'rest of pay()': 'stack' }, 'paid'],
      ['await splits a function in two. It never blocks the code outside.', 0, { 'rest of pay()': null }],
    ],
  ),
  script(
    'The queue jumpers',
    'A timer is waiting patiently. Then a promise chain arrives.',
    [
      "setTimeout(() => console.log('timer'), 0)",
      'Promise.resolve()',
      "  .then(() => console.log('first'))",
      "  .then(() => console.log('second'))",
      "console.log('sync')",
    ],
    [
      ['The script starts.', 0, { script: 'stack' }],
      ['The browser holds the timer.', 1, { timer: 'web' }],
      ['The timer finishes and queues. The first then is ready too, because its promise is resolved.', 3, { timer: 'task', first: 'micro' }],
      ['The second then is not queued yet. It waits for the first to finish.', 5, { "log 'sync'": 'stack' }, 'sync'],
      ['The stack is empty.', 0, { "log 'sync'": null, script: null }],
      ['The first microtask runs. Finishing it queues the second.', 3, { first: 'stack', second: 'micro' }, 'first'],
      ['The new microtask still goes before the timer that was already waiting.', 4, { first: null, second: 'stack' }, 'second'],
      ['The microtask queue is finally empty. The timer runs.', 1, { second: null, timer: 'stack' }, 'timer'],
      ['Every microtask runs before the next task, so an endless chain can freeze a page.', 0, { timer: null }],
    ],
  ),
]
