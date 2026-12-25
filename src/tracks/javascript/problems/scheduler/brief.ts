import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 21,
  title: 'The page that froze for four seconds',
  setting: 'Importing contacts takes four seconds. During that time the Cancel button cannot even be pressed.',
  difficulty: 'Advanced',
  minutes: 55,
  concepts: ['main thread', 'cooperative scheduling', 'generators'],
  exports: ['createScheduler'],
  story: [
    'Your CRM imports a file and checks twenty thousand contacts in one loop. The browser cannot paint, scroll or react until the loop ends.',
    'The spinner that was supposed to reassure people is frozen as well.',
  ],
  problem: 'JavaScript shares one thread with clicks and painting. Long work has to step aside regularly, without becoming slow itself.',
  api: `createScheduler({ budget })  // milliseconds of work before stepping aside
// returns { add(task) }, which returns a promise for the result of task()`,
  example: `const { add } = createScheduler({ budget: 10 })
for (const contact of contacts) add(() => check(contact))
await add(() => 'all checked')
// about 10ms of checks, then clicks and painting, then more checks`,
  requirements: [
    '`add` never runs the task during the call itself.',
    'Tasks run one after another, in the order they were added.',
    'After about `budget` ms of work, let the browser handle other events before continuing. A task that is already running cannot be interrupted.',
    'Do not step aside after every task. Many small tasks should share one turn.',
    'The promise resolves with what the task returns. If it throws, only that promise rejects and the rest continue.',
  ],
  constraints: ['No libraries.', 'Tasks are synchronous functions.'],
  edgeCases: ['Why is `await Promise.resolve()` not enough to let a click through?', 'When should the scheduler do nothing at all?'],
  twist: {
    story: 'The page breathes again, but clicking a contact waits behind nineteen thousand checks. Cancel is clickable and changes nothing. And one single task, building the search index, takes a full second on its own.',
    requirements: [
      '`add(task, { priority })` accepts `\'user\'`, `\'normal\'` (the default) and `\'idle\'`. A more important task always goes before less important ones that are waiting, in added order within a level.',
      'A task may be a generator function. At every `yield` it can be paused: the scheduler may step aside, or run a more important task first. The promise resolves with the value it returns.',
      'Two tasks of the same level never mix. The first finishes before the second starts, even when it yields.',
      '`add(task, { signal })` can be cancelled while it waits or is paused. It rejects with `signal.reason` and never runs again. A paused generator gets to run its `finally` blocks.',
      'If the signal is already aborted, reject without running the task.',
    ],
  },
  discovery: [
    'This is cooperative scheduling. Nothing can interrupt running JavaScript, so good citizens hand back control on their own.',
    'Microtasks do not help, because the browser empties that whole queue before painting. You need a new task.',
    'Generators can stop in the middle and continue later. React splits rendering into units and checks the clock between them for the same reason.',
  ],
  tradeoffs: [
    'A small budget keeps the page responsive. A large one finishes sooner. Work above 50 ms counts as a long task.',
    'A Web Worker removes the problem entirely for pure calculation, but data must be copied and there is no DOM.',
    'Strict priorities can starve idle work forever. Raising the priority of old tasks fixes that.',
  ],
  production: [
    'Nested `setTimeout` calls wait at least 4 ms. `scheduler.yield()`, `scheduler.postTask()` or a `MessageChannel` avoid that; check browser support.',
    'Interaction to Next Paint measures exactly this kind of delay. Watch it with real users.',
    'Doing less work beats scheduling it well. Check whether twenty thousand checks are needed now.',
  ],
  interview: [
    'What happens between a click and the next paint?',
    'When would you choose a worker over splitting the work?',
    'How does concurrent rendering in React use this idea?',
    'How would you find the long task on a page you do not know?',
  ],
} satisfies ProblemBrief
