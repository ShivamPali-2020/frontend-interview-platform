import type { Card } from './registry'

/** The tabs of every topic, in this order, with their names: first what you do, then what teaches it. A tab without content does not show. */
export const TABS = { practice: 'Practice', output: 'Output-based magic', advanced: 'Advanced practice', rapid: 'Rapid fire', path: 'Path', watch: 'Watch', learn: 'Learn', examples: 'Solved examples' }
export type Tab = keyof typeof TABS

/** On a phone there is less room. */
export const SHORT: Partial<Record<Tab, string>> = { output: 'Output magic', advanced: 'Advanced', examples: 'Solved' }

/**
 * Where an exercise appears. With `steps`, only a part of it belongs there, and the note opens at the first one that is not done.
 * With `solved`, it leads to the finished example, where nothing counts.
 */
export type Place = { tab: Tab; steps?: string[]; solved?: boolean; title?: string; about?: string }

/** For exercises with a level: the hard ones have a tab of their own. */
export const byLevel = ({ difficulty }: Card): Place[] => [{ tab: difficulty === 'Advanced' ? 'advanced' : 'practice' }]
