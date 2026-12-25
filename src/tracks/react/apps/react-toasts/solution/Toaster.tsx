import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { STAY } from './settings'
import { dismiss, getToasts, subscribe, type Toast } from './toasts'

const AT_ONCE = 3

/** The corner with the messages. */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getToasts)
  return (
    <div role="status" className="fixed right-4 bottom-4 w-72 space-y-2">
      {toasts.slice(0, AT_ONCE).map((toast) => <Message key={toast.id} {...toast} />)}
    </div>
  )
}

/** It counts down for itself. Its clock begins when it appears, so waiting costs no time. */
function Message({ id, text, action }: Toast) {
  // Two reasons to stay. One of them can end while the other goes on.
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const held = hovered || focused
  const left = useRef(STAY)

  useEffect(() => {
    if (held) return
    const started = performance.now()
    const timer = setTimeout(() => dismiss(id), left.current)
    return () => {
      clearTimeout(timer)
      left.current -= performance.now() - started
    }
  }, [held, id])

  return (
    <div
      className="flex items-center gap-3 rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span className="flex-1">{text}</span>
      {action && (
        <button
          className="font-semibold underline"
          onClick={() => {
            dismiss(id)
            action.run()
          }}
        >
          {action.label}
        </button>
      )}
      <button aria-label={`Close: ${text}`} onClick={() => dismiss(id)}>×</button>
    </div>
  )
}
