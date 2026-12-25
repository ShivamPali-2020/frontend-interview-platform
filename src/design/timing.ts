import type { CSSProperties } from 'react'

type Vars = CSSProperties & Record<`--${string}`, string>

// Two helpers for the `scene.tsx` of an exercise.
export const delay = (seconds: number, extra: Vars = {}) => ({ animationDelay: `${seconds}s`, ...extra }) as Vars
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
