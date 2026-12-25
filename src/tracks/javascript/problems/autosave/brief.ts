import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 17,
  title: 'The paragraph that never saved',
  setting: 'The editor says "Saved". The writer closes the laptop. The last paragraph is gone.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['async queues', 'coalescing', 'state machines'],
  exports: ['createAutosaver'],
  story: [
    'Your writing app saves the whole document after every change. Most saves take a moment, and some take much longer.',
    'Two saves run together. The older one reaches the server last and wins. The screen says everything is fine.',
  ],
  problem: 'Saves must not overtake each other. But saving every version one by one would leave the server minutes behind the writer.',
  api: `createAutosaver(save)
// save(doc) returns a promise
// returns { update(doc) }`,
  example: `const { update } = createAutosaver(api.save)
update('v1')  // saves v1 now
update('v2')  // v1 is still saving, so v2 waits
update('v3')  // replaces v2
// when v1 finishes: saves v3. v2 is never sent`,
  requirements: [
    'When nothing is being saved, `update` starts saving immediately.',
    'Never runs two saves at the same time.',
    'If updates arrive during a save, only the latest is saved once it finishes.',
    'Any document value is valid, including an empty string or `null`.',
    'Assume for now that every save succeeds.',
  ],
  constraints: ['No libraries.', 'Do not add a delay. Debouncing can be layered on top.'],
  edgeCases: ['How many versions do you ever need to remember?', 'How do you mark "nothing is waiting" if `null` is a valid document?'],
  twist: {
    story: 'The wifi drops and a save fails. The app forgets the text and still says "Saved". Writers want an honest status, automatic retries, and a safe moment to close the page.',
    requirements: [
      '`createAutosaver(save, { onStatus, retryDelay })` calls `onStatus` with `\'saving\'`, `\'saved\'` or `\'error\'`, only when the status changes.',
      '`\'saved\'` appears only when the newest document is on the server. Moving straight to a waiting version does not report it.',
      'When a save fails or throws, the status becomes `\'error\'`. The newest document is tried again after `retryDelay` ms, as often as needed.',
      'An `update` during that delay tries immediately with the new document, and replaces the scheduled retry.',
      '`whenSaved()` returns a promise that resolves once the newest document is saved. If nothing is unsaved, it resolves right away.',
    ],
  },
  discovery: [
    'You need to remember at most two versions: the one being saved and the newest one waiting. Everything between them is history nobody asked for.',
    'This is called coalescing. The number of saves follows the speed of the network, not the speed of the typist.',
    'The status line is a state machine shown to a person. It should be derived from what is really happening, never set by hopeful code.',
  ],
  tradeoffs: [
    'Skipping versions is right for whole documents. If each update is a change, such as "add 5", skipping one loses data.',
    'Retrying with a fixed delay is simple. Backing off is kinder to a struggling server.',
    'Sending only the difference saves bandwidth but requires the server to have exactly the version you think it has.',
  ],
  production: [
    'Send a version number. The server can then refuse to overwrite newer work from another tab or person.',
    'Keep a local copy in IndexedDB until the server confirms.',
    'Warn with `beforeunload` only while something is unsaved. A constant warning teaches people to ignore it.',
  ],
  interview: [
    'Two tabs edit the same document. What should happen?',
    'How is this different from debouncing the save?',
    'How would you design offline editing?',
    'When would you choose operational transforms or CRDTs?',
  ],
} satisfies ProblemBrief
