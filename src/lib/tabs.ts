import type { Card } from './registry'

/** The tabs of every topic, in this order, with their names. A tab without content does not show. */
export const TABS = { path: 'Path', watch: 'Watch', learn: 'Learn', examples: 'Solved examples', practice: 'Practice', advanced: 'Advanced practice', rapid: 'Rapid fire' }
export type Tab = keyof typeof TABS

/** On a phone there is less room. */
export const SHORT: Partial<Record<Tab, string>> = { examples: 'Solved', advanced: 'Advanced' }

/**
 * Where an exercise appears. With `steps`, only a part of it belongs there, and the note opens at the first one that is not done.
 * With `solved`, it leads to the finished example, where nothing counts.
 */
export type Place = { tab: Tab; steps?: string[]; solved?: boolean; title?: string; about?: string }

/** For exercises with a level: the hard ones have a tab of their own. */
export const byLevel = ({ difficulty }: Card): Place[] => [{ tab: difficulty === 'Advanced' ? 'advanced' : 'practice' }]
