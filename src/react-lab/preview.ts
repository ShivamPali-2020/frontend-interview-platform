import '@tailwindcss/browser'
import { format, type Check } from '../runner/harness'
import type { Files } from '.'
import { check, compile, show } from './sandbox'

export type ToPreview =
  | { type: 'render'; id: number; files: Files; options: Options }
  | { type: 'check'; files: Files; tests: string; stage: 1 | 2; options: Options }
/** `css` styles plain elements, so that lesson code needs no class names. */
export type Options = { strict?: boolean; css?: string }
export type FromPreview =
  | { type: 'ready' }
  | { type: 'rendered'; id: number; error?: string }
  | { type: 'error'; error: string }
  | { type: 'log'; text: string }
  | { type: 'check'; check: Check }
  | { type: 'done'; error?: string }

// This page runs on preview0.localhost, a different origin from the app. Practice code
// therefore cannot reach saved progress, and Chrome gives it a process of its own.
const PARENT = location.origin.replace(/\/\/preview\d+\./, '//')
const send = (message: FromPreview) => window.parent.postMessage(message, PARENT)
const describe = (error: unknown) => (error instanceof Error ? error.message : format(error))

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
window.addEventListener('error', (event) => send({ type: 'error', error: event.message }))
window.addEventListener('unhandledrejection', (event) => send({ type: 'error', error: `Unhandled rejection: ${describe(event.reason)}` }))

window.addEventListener('message', async ({ data, origin }: MessageEvent<ToPreview>) => {
  if (origin !== PARENT) return
  // Plain JavaScript leaves timers and listeners behind. Only a new page gets rid of them.
  if (used && data.type === 'render' && !('App.tsx' in data.files)) return location.reload()
  used = true
  let error: string | undefined
  sheet.textContent = data.options.css ?? ''
  if (data.type === 'render') {
    logs = 0
    try {
      show(compile(data.files), { strict: data.options.strict ?? true })
    } catch (reason) {
      error = describe(reason)
    }
    send({ type: 'rendered', id: data.id, error })
  } else {
    try {
      await check(data.files, data.tests, data.stage, (result) => send({ type: 'check', check: result }))
    } catch (reason) {
      error = describe(reason)
    }
    send({ type: 'done', error })
  }
})

send({ type: 'ready' })
