import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 15,
  title: 'Five screens copy the same effect',
  setting: 'You fixed the race last week. It is back, on a screen you have never opened.',
  minutes: 14,
  concepts: ['Custom hooks', 'Reusing behaviour', 'Hiding effects'],
  story: [
    'The loading code from last week is good, so the team copies it. Menu, riders, orders, reviews, invoices. Twenty lines each: a state, an effect, an ignore flag, three returns.',
    'The riders screen was copied one day before you fixed the race. It shows riders from the wrong area, and nobody can explain why, "because we fixed that".',
    'You did fix it. Once. There are five copies.',
  ],
  observe: [
    'Press "Kothrud" and quickly "Baner". Wait two seconds.',
    'The menu is right. Read the names of the riders.',
    'Compare the two components in the code. Find the lines that differ.',
  ],
  predict: {
    question: 'A shared component would not help, because the two look different. What do they really share?',
    options: [
      'A piece of the screen.',
      'A behaviour: load something, and forget old answers.',
      'A piece of data.',
    ],
    answer: 1,
    why: 'Components share what things look like. Here only the memory and the timing are the same. For behaviour, React has another unit: your own hook.',
  },
  discovery: [
    'A custom hook is a function whose name starts with `use` and which calls other hooks. There is no magic. You cut the lines out of the component and give them a name.',
    { code: `function Riders({ area }: { area: string }) {\n  const riders = useRequest(fetchRiders, area)\n  if (riders.status !== 'done') return <Waiting state={riders} />\n  return <ul>…</ul>\n}` },
    'Read that component again. It says what it needs and no longer how it is done. That is the test for a good hook: the component reads better, and the name tells you enough so that you do not look inside.',
    'Hooks share logic, not state. If two components call `useRequest`, each has its own request and its own status. Compare it with a recipe: two people cook from the same one and get two meals.',
    'The rules are the same as for built-in hooks: call them at the top level, on every render, from a component or another hook. The `use` prefix tells the linter to check that.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Menu', 'Riders', 'useRequest'],
    frames: [
      { note: 'Five screens, each with its own copy of the same behaviour. One copy is out of date.', at: [['state', 'effect', 'ignore flag', 'list of dishes'], ['state (copy)', 'effect (copy)', '!no ignore flag', 'list of riders'], []] },
      { note: 'The behaviour moves into one hook. The components keep only what makes them different.', at: [['list of dishes'], ['list of riders'], ['state', 'effect', 'ignore flag']] },
      { note: 'A fix or a new feature, such as a retry, now reaches every screen.', at: [['list of dishes'], ['list of riders'], ['state', 'effect', 'ignore flag', '+retry']] },
    ],
  },
  challenge: 'Write a `useRequest` hook, in its own file if you like, and use it in `Menu` and `Riders`. After it, neither component should contain `useEffect`.',
  fix: [
    'The hook takes a function that loads, and the key to load. It returns one state object with a status.',
    { code: `const menu = useRequest(fetchMenu, area)\nconst riders = useRequest(fetchRiders, area)` },
    '`load` is a dependency, because the effect uses it. `fetchMenu` is defined at the top level of a file, so it never changes. If a caller passes a function made during render, the effect runs on every render. That is the most common trap with hooks like this one.',
  ],
  twist: {
    story: 'A teammate is now in love with hooks. In a review you find `useMount(fn)`, `useMenuPage()` with 300 lines, and `useFormatPrice(price)`. What do you say?',
    answer: [
      '`useMount` hides the dependency list from the linter and brings back stale values. Name hooks after a purpose, `useKitchenStatus(city)`, and not after a moment in time.',
      '`useMenuPage` moved the mess to another file. A hook should do one thing.',
      '`useFormatPrice` calls no hooks. It is a normal function, so call it `formatPrice`. Then it can also be used in loops, conditions and tests.',
    ],
  },
  practices: {
    do: [
      'Extract a hook when an effect has a purpose that you can name.',
      'Return what the component needs, in its words.',
      'Keep browser details inside: `useOnline()`, `useLocalStorage(key)`.',
    ],
    avoid: [
      'Hooks named after a lifecycle.',
      'A `use` prefix on functions that call no hooks.',
      'Hooks with ten options. Two small hooks are better.',
    ],
  },
  review: [
    'Return an array when callers want to choose names, as `useState` does, and an object when there are more than two values.',
    'A hook that subscribes to something outside React should use `useSyncExternalStore`. It avoids showing two different values in one render.',
    'Test a hook through a small component. How it is built inside may change.',
    'A good hook is also a door. Today it has an effect inside, tomorrow a query library, and no component changes.',
  ],
  questions: [
    { level: 'Core', q: 'What is a custom hook, and when do you write one?', a: 'A function that starts with `use` and calls other hooks. I write one to share behaviour between components, or to give an effect a name so that the component reads as intent. It shares logic, and every caller has its own state.' },
    { level: 'Core', q: 'Do two components that use the same custom hook share state?', a: 'No. Each call creates its own state, as if the code stood in the component. To share state, I lift it up, put it in context, or let the hook subscribe to a store outside React.' },
    { level: 'Senior', q: 'Why are hooks not allowed inside conditions or loops?', a: 'React has no names for hooks. It matches them by call order to the list stored for the component. If a call is skipped, every later hook gets the wrong entry. The exception is `use`, which may be called conditionally.' },
    { level: 'Senior', q: 'A custom hook takes a callback and puts it in its effect dependencies. What can go wrong?', a: 'Callers usually pass an inline function, which is new on each render, so the effect stops and starts every time. I can use `useEffectEvent` inside the hook for callbacks that are only called later, or document that the function must be stable.' },
    { level: 'Senior', q: 'How do you judge the quality of a custom hook in a review?', a: 'Has it one clear purpose and a name from the domain? Does the component read better? Are the dependencies honest, and is there a cleanup? Is the return value small? I reject lifecycle wrappers, hooks that only move code, and options that switch between two behaviours.' },
  ],
  practice: ['use-effect', 'mini-query', 'react-search'],
  docs: ['learn/reusing-logic-with-custom-hooks', 'reference/rules/rules-of-hooks'],
} satisfies ChapterBrief
