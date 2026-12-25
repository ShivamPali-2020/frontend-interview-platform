import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 20,
  title: 'The dashboard in the wrong order',
  setting: 'Orders need the user. The chart needs orders. Everything waits for everything, and the page takes eleven seconds.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['dependency graphs', 'parallel async', 'cycle detection'],
  exports: ['runGraph'],
  story: [
    'The startup code of your admin app is a long column of `await` lines. Each one waits for the line above, needed or not.',
    'Someone moved a line up to make it faster. It read the user before the user existed, and the release was rolled back.',
  ],
  problem: 'The order of work is written as a list, but the real rules form a web. The code should state what each step needs and work out the rest.',
  api: `runGraph(tasks)
// tasks: { name: { needs: ['other'], run(results) } }
// needs is optional; run may be async
// resolves with { name: result }`,
  example: `await runGraph({
  user: { run: () => api.user() },
  theme: { run: () => api.theme() },
  orders: { needs: ['user'], run: ({ user }) => api.orders(user.id) },
})
// user and theme start together; orders starts when user is done`,
  requirements: [
    'A task starts as soon as everything it needs has finished, without waiting for unrelated tasks.',
    'Tasks that do not depend on each other run at the same time.',
    'Each task runs exactly once, however many others need it.',
    '`run` receives an object with the results of the tasks it needs, and only those.',
    'Resolves with an object holding the result of every task.',
    'Assume for now that all needs exist and every task succeeds.',
  ],
  constraints: ['No libraries.', 'Do not run tasks in waves that wait for each other.'],
  edgeCases: ['What does a promise that several tasks await cost?', 'What would two tasks that need each other do?'],
  twist: {
    story: 'A new widget needs the chart, and the chart needs the widget. The page waits forever without a single error. Another day the recommendations service fails and takes the whole dashboard with it, although only one panel uses it.',
    requirements: [
      'If a task needs a name that does not exist, reject with an error that mentions that name. No task runs.',
      'If tasks need each other in a circle, reject with an error that mentions every name in the circle. No task runs.',
      'If a task fails, reject immediately with its error and start no more tasks.',
      'With `runGraph(tasks, { settle: true })`, a failure stops only what depends on it, directly or indirectly. It resolves with `{ status: \'fulfilled\', value }`, `{ status: \'rejected\', reason }` or `{ status: \'skipped\' }` for every task.',
      'A synchronous throw counts as a failure.',
    ],
  },
  discovery: [
    'You described a directed graph and let promises walk it. Remembering one promise per task gives you ordering, parallelism and "only once" together.',
    'A circle can never start, so waiting is the wrong way to find it. Check the graph before running anything.',
    'Bundlers, spreadsheets, test runners and React data loading all contain this idea.',
  ],
  tradeoffs: [
    'Declaring needs costs a little ceremony. It pays off when no single person knows the whole order any more.',
    'Failing fast is right when results are useless on their own. Independent panels deserve partial success.',
    'Unlimited parallel work can flood the network. Combine this with a concurrency limit.',
  ],
  production: [
    'Waterfalls are visible in the network panel as a staircase. Look for steps that did not need to wait.',
    'The critical path decides the total time. Speeding up anything else changes nothing.',
    'If the client always asks for the same chain, join it on the server.',
  ],
  interview: [
    'How would you find the critical path of this graph?',
    'What is a topological sort, and did you need one?',
    'How do request waterfalls appear in React apps, and how do you remove them?',
    'How would you add cancellation?',
  ],
} satisfies ProblemBrief
