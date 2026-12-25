import type { Station } from '@/lib/path'
import track from './track'

/** The parts of the course. Each app comes after the part that teaches what it needs. */
const steps = [
  ['components', 'props', 'conditions', 'keys', 'events', 'snapshots', 'immutable'],
  ['derived', 'lifting', 'forms', 'reducer', 'context', 'react-search', 'react-login'],
  ['lifecycle', 'reset-state', 'effects', 'effect-life', 'strict-mode', 'races', 'custom-hooks', 'no-effect', 'refs', 'layout-effects', 'class-components', 'react-autocomplete'],
  ['rendering', 'internals', 'memo', 'profiling', 'long-lists', 'lazy', 'transitions', 'error-boundaries', 'security', 'react-table'],
  ['folders', 'composition', 'compound', 'controlled', 'headless', 'portals', 'styling', 'state-tools', 'typescript', 'testing', 'accessibility', 'react-modal', 'react-explorer'],
  ['suspense', 'server-state', 'live-data', 'server-rendering', 'actions', 'react-cart'],
  ['routes', 'route-data', 'activity', 'zustand', 'redux', 'redux-async', 'react-form-builder'],
]
export default track.parts.map(({ title }, i) => ({ title, steps: steps[i]! })) satisfies Station[]
