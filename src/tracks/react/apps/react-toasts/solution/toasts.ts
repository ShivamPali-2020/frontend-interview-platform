export type Action = { label: string; run: () => void }
export type Toast = { id: number; text: string; action?: Action }

// A normal module. It knows nothing about React, so everybody can use it.
let toasts: Toast[] = []
let lastId = 0
const listeners = new Set<() => void>()

function change(next: Toast[]) {
  toasts = next
  listeners.forEach((listener) => listener())
}

/** Shows a message in the corner. Everybody may call it, from everywhere. */
export function toast(text: string, action?: Action) {
  change([...toasts, { id: ++lastId, text, action }])
}

export const dismiss = (id: number) => change(toasts.filter((toast) => toast.id !== id))

export const getToasts = () => toasts

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
