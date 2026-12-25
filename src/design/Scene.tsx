import type { ReactNode } from 'react'

const scenes = import.meta.glob<ReactNode>('/src/tracks/*/*/*/scene.tsx', { eager: true, import: 'default' })

/** The small moving picture of an exercise. It shows the problem, never the solution, and takes the colour of the text. */
export const Scene = ({ card, className = '' }: { card: { track: string; kind: string; slug: string }; className?: string }) => {
  const scene = scenes[`/src/tracks/${card.track}/${card.kind}/${card.slug}/scene.tsx`]
  return scene && <svg viewBox="0 0 240 120" aria-hidden fill="currentColor" className={`scene ${className}`}>{scene}</svg>
}
