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
  | { type: 'play'; files: Files; steps: string[]; css: string }
export type FromFrame =
  | { type: 'ready' }
  | { type: 'rendered'; id: number; error?: string }
  | { type: 'error'; error: string }
  | { type: 'log'; text: string }
  | { type: 'check'; check: Check }
  /** A check wants the window this wide. */
  | { type: 'width'; width: number }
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

/** The code of a question, once. Its console speaks as the one of Chrome does, and errors that nobody catches are lines of it, too. */
async function play({ files, steps, css }: Extract<ToFrame, { type: 'play' }>) {
  const log = (text: string) => send({ type: 'log', text: text.startsWith('Uncaught') ? text.split('. ')[0]! : text })
  console.log = (...values) => log(values.map((value) => (typeof value === 'string' ? value : format(value))).join(' '))
  window.addEventListener('error', ({ message }) => log(message.replace(/^(?!Uncaught)/, 'Uncaught ')))
  window.addEventListener('unhandledrejection', ({ reason }) => log(`Uncaught (in promise) ${reason}`))
  // A script as on any page, and no module: `var`, `this` and names that nobody declared behave as they do there.
  if ('script.js' in files) return document.head.append(Object.assign(document.createElement('script'), { textContent: files['script.js'] }))
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }))
  // @ts-expect-error A script without types.
  const [app] = await Promise.all([import('./play'), import('@tailwindcss/browser')])
  await app.play(files, steps, log)
}

/** Resolves as soon as the window has this width. */
const width = (pixels: number) =>
  new Promise<void>((resolve) => {
    if (innerWidth === pixels) return resolve()
    window.addEventListener('resize', () => resolve(), { once: true })
    send({ type: 'width', width: pixels })
  })

/** Apps and lessons, on this page. With `#page` it is for exercises about CSS. */
async function openPage() {
  for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { value: new MemoryStorage(), configurable: true })
  // @ts-expect-error A script without types: Tailwind, as it watches a page.
  const { check, compile, show } = location.hash === '#page' ? await import('./pages') : (await Promise.all([import('./sandbox'), import('@tailwindcss/browser')]))[0]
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

  return async (message: Extract<ToFrame, { type: 'render' | 'check' }>) => {
    // Plain JavaScript leaves timers and listeners behind. Only a new page gets rid of them.
    if (used && message.type === 'render' && ('index.js' in message.files || 'script.js' in message.files)) return location.reload()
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
      await check(message.files, message.tests, message.stage, (result) => send({ type: 'check', check: result }), width)
    } catch (reason) {
      error = describe(reason)
    }
    send({ type: 'done', error })
  }
}

if (locked) {
  // Single files and questions do without React, and start at once.
  const page = location.hash === '#js' ? undefined : await openPage()
  window.addEventListener('message', ({ data, origin }: MessageEvent<ToFrame>) => {
    if (origin !== site) return
    if (data.type === 'run') run(data.input)
    else if (data.type === 'play') void play(data)
    else void page?.(data)
  })
  send({ type: 'ready' })
}
