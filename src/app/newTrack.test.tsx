// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { findAllByText } from '@testing-library/dom'
import type { ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { cards, tracks } from '@/lib/registry'

// A new topic is a folder: `track.ts` and its exercises. Here is what the app would find in it.
tracks.ai = { title: 'AI learning', order: 9, colour: 'teal', promise: 'Talk to models.', doodle: ['M0 0h9'], parts: [{ title: 'First words', stage: 'One prompt.' }] }
cards.push({ track: 'ai', kind: 'chapters', slug: 'ai-tokens', path: '/ai/chapters/ai-tokens', title: 'What a token is', order: 1, part: 1, minutes: 20 })

// This page has no screen, so nothing moves or scrolls into view.
document.documentElement.dataset.calm = ''
Object.assign(globalThis, { IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} } })

test.each<[string, string, () => Promise<ComponentType>]>([
  ['the menu', 'AI learning', async () => { const { Shell } = await import('./Shell'); return () => <Shell>{null}</Shell> }],
  ['the start page', 'AI learning', async () => (await import('./Home')).Home],
  ['the map', 'What a token is', async () => (await import('@/features/map/LearningMap')).default],
  ['the profile', 'AI learning', async () => (await import('@/features/profile/Profile')).default],
  ['its own page', 'What a token is', async () => { const { TrackPage } = await import('./TrackPage'); return () => <TrackPage slug="ai" /> }],
])('a new track appears on %s without other changes', async (_, words, load) => {
  const Page = await load()
  const place = document.body.appendChild(document.createElement('div'))
  const root = createRoot(place)
  root.render(<MemoryRouter><Page /></MemoryRouter>)
  expect(await findAllByText(place, words, undefined, { timeout: 4000 })).not.toHaveLength(0)
  root.unmount()
  place.remove()
})
