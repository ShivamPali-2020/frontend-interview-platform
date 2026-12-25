import type { CSSProperties } from 'react'

type Vars = CSSProperties & Record<`--${string}`, string>

// Two helpers for the `scene.tsx` of an exercise. They have a file of their own, because `Scene.tsx` imports all scenes.
export const delay = (seconds: number, extra: Vars = {}) => ({ animationDelay: `${seconds}s`, ...extra }) as Vars
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
