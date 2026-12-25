import { Suspense, use, type ReactNode } from 'react'

const files = import.meta.glob<ReactNode>('/src/tracks/*/*/*/scene.tsx', { import: 'default' })
const loaded = new Map<string, Promise<ReactNode>>()

/** Each picture is a small file of its own, so that the start page does not carry all of them. If one is missing, the rest of the page is still there. */
function load(path: string) {
  if (!loaded.has(path)) loaded.set(path, files[path]!().catch(() => null))
  return loaded.get(path)!
}
const Drawing = ({ path }: { path: string }) => use(load(path))

/** The small moving picture of an exercise. It shows the problem, never the solution, and takes the colour of the text. */
export const Scene = ({ card, className = '' }: { card: { track: string; kind: string; slug: string }; className?: string }) => {
  const path = `/src/tracks/${card.track}/${card.kind}/${card.slug}/scene.tsx`
  return files[path] && <svg viewBox="0 0 240 120" aria-hidden fill="currentColor" className={`scene ${className}`}><Suspense><Drawing path={path} /></Suspense></svg>
}
