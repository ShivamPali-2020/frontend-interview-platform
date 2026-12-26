// Practice code runs without rights, and then some browsers tell nobody what went wrong: an error that nobody catches is
// only a "Script error." in Safari, and in the worker also in Firefox. There, this file catches what is thrown later, in
// timers and listeners, and reports it with its message.

let hidden = false

function hidesErrors() {
  let said = ''
  const listen = (event: ErrorEvent) => {
    said = event.message
    event.preventDefault()
  }
  self.addEventListener('error', listen)
  try {
    // Firefox hides only what the browser itself throws, so it has to be such an error.
    Reflect.ownKeys(0 as never)
  } catch (error) {
    reportError(error)
  }
  self.removeEventListener('error', listen)
  return said.startsWith('Script error')
}

/** Has to run before React loads, because React keeps the `reportError` that it finds. */
export function tellErrors() {
  hidden = hidesErrors()
  if (!hidden) return
  self.reportError = (error) => void self.dispatchEvent(new ErrorEvent('error', { message: `Uncaught ${error}`, error }))

  // One guard for each function, so that a listener can be removed again.
  const guards = new WeakMap<object, unknown>()
  function guard(run: unknown) {
    if (typeof run !== 'function') return run
    if (!guards.has(run))
      guards.set(run, function (this: unknown, ...args: unknown[]) {
        try {
          return run.apply(this, args)
        } catch (error) {
          reportError(error)
        }
      })
    return guards.get(run)
  }
  const scope = self as unknown as Record<string, (...args: unknown[]) => unknown>
  for (const name of ['setTimeout', 'setInterval', 'queueMicrotask', 'requestAnimationFrame']) {
    const later = scope[name]
    if (later) scope[name] = (run, ...rest) => later(guard(run), ...rest)
  }
  const target = EventTarget.prototype as unknown as Record<string, (...args: unknown[]) => unknown>
  for (const name of ['addEventListener', 'removeEventListener']) {
    const real = target[name]!
    target[name] = function (type, run, ...rest) {
      return real.call(this, type, guard(run), ...rest)
    }
  }
}

/** A script as on any page, and no module. Safari only tells the errors of one that comes as a file. */
export function addScript(code: string) {
  const script = document.createElement('script')
  if (hidden) script.src = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
  else script.textContent = code
  document.head.append(script)
}
