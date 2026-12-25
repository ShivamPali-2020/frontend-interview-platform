import { use, type ComponentType } from 'react'
import { perCard } from '@/lib/content'
import { getLessons, saveLesson } from '@/lib/db'
import type { Card } from '@/lib/registry'

const pages = import.meta.glob<ComponentType<{ onDone: () => void }>>('/src/tracks/*/playgrounds/*/Page.tsx', { import: 'default' })
const load = perCard(({ track, slug }) => pages[`/src/tracks/${track}/playgrounds/${slug}/Page.tsx`]!())

export default function Playground({ card }: { card: Card }) {
  const Page = use(load(card))
  /** Only the first time counts, so that no day loses its mark. */
  async function finish() {
    if (!(await getLessons()).some((lesson) => lesson.slug === card.slug)) await saveLesson(card.slug, { doneAt: Date.now() })
  }
  return <Page onDone={() => void finish()} />
}
