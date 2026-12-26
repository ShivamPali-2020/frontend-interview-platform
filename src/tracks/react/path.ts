import type { Station } from '@/lib/path'
import track from './track'

/** The parts of the course. Each app comes after the part that teaches what it needs. */
const steps = [
  ['components', 'props', 'conditions', 'keys', 'events', 'snapshots', 'immutable'],
  ['derived', 'lifting', 'forms', 'reducer', 'context', 'react-search', 'react-login', 'react-otp', 'react-checkbox-tree'],
  ['lifecycle', 'reset-state', 'effects', 'effect-life', 'strict-mode', 'races', 'custom-hooks', 'no-effect', 'refs', 'layout-effects', 'class-components', 'react-autocomplete', 'react-photo-upload'],
  ['rendering', 'internals', 'memo', 'profiling', 'long-lists', 'lazy', 'transitions', 'error-boundaries', 'security', 'react-table', 'react-seat-map', 'react-endless-feed'],
  ['folders', 'composition', 'compound', 'controlled', 'headless', 'portals', 'styling', 'state-tools', 'typescript', 'testing', 'accessibility', 'react-modal', 'react-calendar', 'react-explorer'],
  ['suspense', 'server-state', 'live-data', 'server-rendering', 'actions', 'react-toasts', 'react-cart', 'react-kanban', 'react-stream-chat'],
  ['routes', 'route-data', 'activity', 'zustand', 'redux', 'redux-async', 'react-form-builder', 'react-spreadsheet'],
]
export default [
  ...track.parts.map(({ title }, i) => ({ title, steps: steps[i]! })),
  // Not in the parts above, because their titles would say what was broken.
  { title: 'Something is broken', steps: ['incident-focus', 'incident-requests', 'incident-reply', 'incident-patient', 'incident-auction'] },
] satisfies Station[]
