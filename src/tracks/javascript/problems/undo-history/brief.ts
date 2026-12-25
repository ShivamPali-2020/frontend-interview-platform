import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 6,
  title: 'Undo my last ten minutes',
  setting: 'A designer presses undo once. Their whole poster disappears, and redo does nothing.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['state history', 'immutability', 'getters'],
  exports: ['createHistory'],
  story: [
    'You work on a poster editor that runs in the browser. Undo was added in a hurry: it remembers one previous version and hopes for the best.',
    'People press undo several times, change their mind, and press redo. The editor loses track of where they were.',
  ],
  problem: 'Undo is a promise that nothing is ever lost. The editor needs to remember the path a person took, not just the last stop.',
  api: `createHistory(initial)
// returns { value, canUndo, canRedo, set(next), undo(), redo() }
// value, canUndo and canRedo always show the current state`,
  example: `const title = createHistory('Sale')
title.set('Big sale')
title.undo()
title.value    // 'Sale'
title.canRedo  // true
title.redo()
title.value    // 'Big sale'`,
  requirements: [
    '`set` changes the value and adds one undo step.',
    '`undo` and `redo` move one step at a time through everything that happened.',
    'With nothing to undo or redo, they do nothing.',
    'Setting a new value after an undo forgets the redo steps.',
    'Setting a value identical to the current one (`Object.is`) changes nothing, including redo.',
    'Any value can be stored, including `undefined` and `null`.',
  ],
  constraints: ['No libraries.', 'Values are treated as immutable, so you do not need to copy them.'],
  edgeCases: ['Which values belong to the past, and which to the future?', 'How will you know the past is empty if `undefined` is a valid value?'],
  twist: {
    story: 'Dragging a shape calls `set` sixty times a second. Now one undo moves it by a single pixel, and memory climbs all afternoon. A failed "apply template" also leaves posters half changed.',
    requirements: [
      '`createHistory(initial, { limit })` keeps at most `limit` undo steps and forgets the oldest first. The default is no limit.',
      '`group(fn)` runs `fn` synchronously and turns every `set` inside into one undo step. It returns what `fn` returns.',
      'Groups inside a group belong to the outer one.',
      'If `fn` throws, the value and history return to how they were before the outer group, and the error is thrown on.',
      'A group that ends on the value it started with adds no step and keeps redo.',
      'Calling `undo` or `redo` inside a group does nothing.',
    ],
  },
  discovery: [
    'You kept three things: a past, a present and a future. Undo and redo only move values between them.',
    'Immutable values make this cheap. Every step is a reference to an old version, and unchanged parts are shared between versions.',
    'A group is a small transaction. Either everything inside counts as one change, or none of it happened.',
  ],
  tradeoffs: [
    'Storing whole versions is simple. Storing commands with a way to reverse them uses less memory but doubles the code you can get wrong.',
    'Grouping by time, such as pauses in typing, feels natural but is hard to predict. Grouping by action is explicit.',
    'A limit protects memory. Choose it from the size of a step, not from a round number.',
  ],
  production: [
    'With several people editing, undo should reverse only your own changes. That needs commands, not versions.',
    'Leave the selection and scroll position out of the undo steps, or restore them deliberately.',
    'Announce undone actions to screen readers, because the visual change may be far from the focus.',
  ],
  interview: [
    'How would you add undo to an existing Redux store?',
    'Why does this design break if someone mutates a value?',
    'How would undo work in a shared document?',
    'What would you save so that undo survives a page refresh?',
  ],
} satisfies ProblemBrief
