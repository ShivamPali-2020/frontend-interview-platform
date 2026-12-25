import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 24,
  title: 'The like that came back',
  setting: 'Tap the heart and wait a second. It feels broken. Fill it instantly, and sometimes it lies.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['optimistic updates', 'rollback', 'event replay'],
  exports: ['createOptimistic'],
  story: [
    'Your social app waits for the server before showing a like. On the bus, people tap three times because nothing seems to happen.',
    'You want the heart to fill immediately. But if the server says no, the screen must tell the truth again.',
  ],
  problem: 'The screen should show what will probably happen, while still knowing what really has.',
  api: `createOptimistic(initial)
// returns { value, run(update, commit) }
// update(value) returns the next value, without changing the old one
// commit() returns a promise; run returns a promise for its result`,
  example: `const likes = createOptimistic(10)
const saving = likes.run((n) => n + 1, () => api.like())
likes.value    // 11, immediately
await saving   // if it rejects, likes.value is 10 again`,
  requirements: [
    '`value` shows the updated value as soon as `run` has been called.',
    'If `commit` succeeds, the update stays, and `run` resolves with the result of `commit`.',
    'If `commit` rejects or throws, the update is undone and `run` rejects with the same error.',
    '`commit` is called once, after `value` has been updated.',
    'Assume for now that actions never overlap.',
  ],
  constraints: ['No libraries.', '`update` functions are pure, so they can run more than once.'],
  edgeCases: ['Why is an update a function and not a finished value?', 'Is remembering the previous value enough?'],
  twist: {
    story: 'People do not wait politely. They like, comment and unlike within a second. One failed like restores an old snapshot and wipes out the comment that was saved a moment later. Then fresh data arrives from the server in the middle of it all.',
    requirements: [
      'Actions can overlap and finish in any order. A failure removes only its own update; every other update stays.',
      '`value` always equals the server value with all remaining updates applied in the order they were started, not the order they finished.',
      'Add `reset(serverValue)` for fresh data. Updates still waiting for an answer are applied on top of it. Finished ones are not, because the server data already contains them.',
      'Add `subscribe(listener)`, which returns an unsubscribe function. The listener receives the new value whenever `value` changes, compared with `Object.is`.',
    ],
  },
  discovery: [
    'A snapshot remembers what the world looked like, including things that were not yours to undo. A list of updates remembers what you did.',
    'The value on screen is calculated: start from what the server confirmed, then replay your own open actions. Removing one action is then trivial.',
    'Git rebase, multiplayer games and offline apps all rest on this idea.',
  ],
  tradeoffs: [
    'Optimism suits actions that nearly always succeed and are easy to reverse. Payments deserve an honest spinner.',
    'Replaying costs a little time for each open action. There are rarely more than a handful.',
    'Refetching after every action is simpler and always right in the end, but the screen may flicker.',
  ],
  production: [
    'Tell people when something is undone. A heart that silently empties looks like a bug.',
    'React has `useOptimistic`, and query libraries offer rollback hooks. Overlapping actions are where simple uses of them go wrong.',
    'Give new items a temporary id, and replace it once the server has chosen the real one.',
  ],
  interview: [
    'When would you not update optimistically?',
    'Two quick toggles arrive at the server in the wrong order. What can you do?',
    'How would you test the failure path by hand?',
    'How does this relate to conflict handling in offline apps?',
  ],
} satisfies ProblemBrief
