import type { Station } from '@/lib/path'

/** First how the language works, with the videos. Then problems, from memory to whole libraries. */
export default [
  { title: 'How your code runs', steps: ['namaste-javascript/1-6', 'translator'] },
  { title: 'Scope and closures', steps: ['namaste-javascript/7-12', 'pubsub', 'debounce-throttle'] },
  { title: 'Functions as values', steps: ['namaste-javascript/13-14', 'namaste-javascript/18-19', 'undo-history', 'comment-thread'] },
  { title: 'The event loop', steps: ['namaste-javascript/15-17', 'event-loop', 'latest-only'] },
  // From here on, the episodes are those of season 2.
  { title: 'Promises', steps: ['namaste-javascript/20-24', 'promise-utils', 'promise-scratch', 'concurrency'] },
  { title: '“this”, and copies of objects', steps: ['namaste-javascript/25', 'borrowed-methods', 'deep-clone'] },
  { title: 'Memory and caches', steps: ['lru-cache', 'cache', 'virtual-list'] },
  { title: 'When the network fails', steps: ['retry', 'analytics', 'autosave', 'token-refresh', 'optimistic', 'task-graph', 'resumable-upload'] },
  { title: 'Build your own', steps: ['use-state', 'use-effect', 'store', 'router', 'scheduler', 'signals', 'redux-tools', 'navigation', 'mini-query', 'mini-react'] },
] satisfies Station[]
