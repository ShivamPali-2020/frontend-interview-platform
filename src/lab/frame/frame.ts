import type { Files } from '@/lib/content'
import { format, logStopwatches, type Check, type RunInput } from './harness'
import type { WorkerMessage } from './worker'
import workerUrl from './worker.ts?worker&url'

// This page runs practice code in a frame without rights (`sandbox`). It counts as a website of its own, so the code
// reaches neither your progress nor your login, and Chrome gives it a process of its own.

/** `css` styles plain elements, so that lesson code needs no class names. */
export type Options = { strict?: boolean; css?: string }
export type ToFrame =
  | { type: 'render'; id: number; files: Files; options: Options }
  | { type: 'check'; files: Files; tests: string; stage: 1 | 2; options: Options }
  | { type: 'run'; input: RunInput }
export type FromFrame =
  | { type: 'ready' }
  | { type: 'rendered'; id: number; error?: string }
  | { type: 'error'; error: string }
  | { type: 'log'; text: string }
  | { type: 'check'; check: Check }
  | { type: 'done'; error?: string }

/** The address of this page still names the website. Only the website may send code, and only a frame without rights runs it. */
const { origin: site } = location
const locked = window.origin === 'null' && window.parent !== window
const send = (message: FromFrame) => window.parent.postMessage(message, site)
const describe = (error: unknown) => (error instanceof Error ? error.message : format(error))

/** The browser gives a frame without rights no storage. This one lasts as long as the page. */
class MemoryStorage implements Storage {
  #items = new Map<string, string>()
  get length() {
    return this.#items.size
  }
  key(index: number) {
    return [...this.#items.keys()][index] ?? null
  }
  getItem(key: string) {
    return this.#items.get(String(key)) ?? null
  }
  setItem(key: string, value: string) {
    this.#items.set(String(key), String(value))
  }
  removeItem(key: string) {
    this.#items.delete(String(key))
  }
  clear() {
    this.#items.clear()
  }
}

/** One file of JavaScript, in a worker that can be stopped. */
function run(input: RunInput) {
  // A script of the website may not become a worker here, but a script of this page may import it.
  // It is a `data:` address, because Chrome does not start modules from a blob in a frame without rights.
  const script = `import ${JSON.stringify(new URL(workerUrl, location.href).href)}`
  const worker = new Worker(`data:text/javascript,${encodeURIComponent(script)}`, { type: 'module' })
  worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => send(data)
  // An error thrown inside a timer callback. Later checks can still run.
  worker.onerror = (event) => {
    event.preventDefault()
    send({ type: 'log', text: `Uncaught ${event.message}` })
  }
  worker.postMessage(input)
}

/** Apps and lessons, on this page. */
async function openPage() {
  for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { value: new MemoryStorage(), configurable: true })
  // @ts-expect-error A script without types: Tailwind, as it watches a page.
  const [{ check, compile, show }] = await Promise.all([import('./sandbox'), import('@tailwindcss/browser')])
  const sheet = document.head.appendChild(document.createElement('style'))
  let logs = 0
  let used = false

  for (const level of ['log', 'info', 'warn', 'error'] as const) {
    const original = console[level]
    console[level] = (...args: unknown[]) => {
      original(...args)
      if (++logs > 200) return
      // React writes warnings as a template with %s placeholders.
      const rest = [...args]
      const first = typeof rest[0] === 'string' ? String(rest.shift()).replace(/%[so]/g, () => String(rest.shift() ?? '')) : undefined
      const text = [...(first === undefined ? [] : [first]), ...rest.map((a) => (typeof a === 'string' ? a : format(a)))].join(' ')
      send({ type: 'log', text: text.trim().slice(0, 1000) })
    }
  }
  logStopwatches()
  window.addEventListener('error', (event) => send({ type: 'error', error: event.message }))
  window.addEventListener('unhandledrejection', (event) => send({ type: 'error', error: `Unhandled rejection: ${describe(event.reason)}` }))

  return async (message: Exclude<ToFrame, { type: 'run' }>) => {
    // Plain JavaScript leaves timers and listeners behind. Only a new page gets rid of them.
    if (used && message.type === 'render' && !('App.tsx' in message.files)) return location.reload()
    used = true
    let error: string | undefined
    sheet.textContent = message.options.css ?? ''
    if (message.type === 'render') {
      logs = 0
      try {
        show(compile(message.files), { strict: message.options.strict ?? true })
      } catch (reason) {
        error = describe(reason)
      }
      return send({ type: 'rendered', id: message.id, error })
    }
    try {
      await check(message.files, message.tests, message.stage, (result) => send({ type: 'check', check: result }))
    } catch (reason) {
      error = describe(reason)
    }
    send({ type: 'done', error })
  }
}

if (locked) {
  // The runner for single files does without React and starts at once.
  const page = location.hash === '#js' ? undefined : await openPage()
  window.addEventListener('message', ({ data, origin }: MessageEvent<ToFrame>) => {
    if (origin !== site) return
    if (data.type === 'run') run(data.input)
    else void page?.(data)
  })
  send({ type: 'ready' })
}
