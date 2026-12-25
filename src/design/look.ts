import { useSyncExternalStore, type MouseEvent } from 'react'

const root = document.documentElement
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

// The attributes on <html> are the state. A script in `index.html` sets them before the first paint.
const theme = () => (root.dataset.theme === 'night' ? 'night' : 'day')
const calm = () => 'calm' in root.dataset

export const useTheme = () => useSyncExternalStore(subscribe, theme)
/** Whether things should stay still: the "Calm" switch, or the setting of your system. */
export const useCalm = () => useSyncExternalStore(subscribe, calm)

function change(look: { theme?: 'day' | 'night'; calm?: boolean }) {
  localStorage.setItem('look', JSON.stringify({ ...JSON.parse(localStorage.getItem('look') ?? '{}'), ...look }))
  if (look.theme) root.dataset.theme = look.theme
  if (look.calm !== undefined) root.toggleAttribute('data-calm', look.calm)
  for (const listener of listeners) listener()
}

export const turnCalm = () => change({ calm: !calm() })

/** The new theme spreads as a circle from the switch. */
export function turnTheme({ currentTarget }: MouseEvent<HTMLElement>) {
  const next = () => change({ theme: theme() === 'day' ? 'night' : 'day' })
  if (calm() || !document.startViewTransition) return next()
  const { x, y, width, height } = currentTarget.getBoundingClientRect()
  root.style.setProperty('--x', `${x + width / 2}px`)
  root.style.setProperty('--y', `${y + height / 2}px`)
  root.dataset.turning = ''
  void document.startViewTransition(next).finished.finally(() => delete root.dataset.turning)
}
