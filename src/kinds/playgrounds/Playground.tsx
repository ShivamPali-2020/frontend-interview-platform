import { use, type ComponentType } from 'react'
import { perCard } from '@/lib/content'
import type { Card } from '@/lib/registry'

const pages = import.meta.glob<ComponentType>('/src/tracks/*/playgrounds/*/Page.tsx', { import: 'default' })
const load = perCard(({ track, slug }) => pages[`/src/tracks/${track}/playgrounds/${slug}/Page.tsx`]!())

export default function Playground({ card }: { card: Card }) {
  const Page = use(load(card))
  return <Page />
}
