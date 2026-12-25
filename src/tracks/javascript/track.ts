import type { Track } from '@/lib/registry'

export default {
  title: 'JavaScript',
  order: 1,
  roles: ['frontend', 'backend', 'testing'],
  colour: 'yellow',
  promise: 'Build the pieces that libraries hide from you, one real problem at a time.',
  doodle: ['M22 86C44 14 86 8 102 50S150 106 176 32', 'M12 90a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', 'M172 26a7 7 0 1 0 14 0a7 7 0 1 0 -14 0'],
  resources: [
    { tab: 'learn', title: 'JavaScript guide', about: 'The whole language from MDN, chapter by chapter.', to: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
    { tab: 'learn', title: 'Closures', about: 'How a function remembers the place where it was made.', to: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures' },
    { tab: 'learn', title: 'Using promises', about: 'Chains, errors, and several things at once.', to: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises' },
    { tab: 'learn', title: 'What “this” means', about: 'It depends on how a function is called. With all the special cases.', to: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this' },
    { tab: 'learn', title: 'How JavaScript runs', about: 'The stack, the job queue and the event loop, in the exact words.', to: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model' },
  ],
} satisfies Track
