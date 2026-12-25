import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 6,
  order: 1,
  title: 'Three spinners and a jumping page',
  setting: 'You aim for "Order". The page jumps. You have just ordered eleven bowls of soup.',
  minutes: 16,
  concepts: ['Suspense', 'use', 'Designing the loading sequence'],
  story: [
    'The start page shows dishes, offers and reviews. Each block loads its own data and shows its own spinner. Three teams, three spinners.',
    'They finish in random order. Dishes appear, then the offers push everything down, then the reviews. People tap on something that was somewhere else a moment ago.',
    'Zoya records a video of it and plays it in the team meeting, in slow motion. It gets a laugh. Then Zoya says: "I designed one page. Why do I get three?"',
  ],
  observe: [
    'Press Reset above the code and watch the page load. Do it twice.',
    'Watch how the offers push the dishes down.',
    'Look for the code that decides the order in which things appear. There is none.',
  ],
  predict: {
    question: 'Zoya wants dishes and offers to appear together, and reviews whenever they are ready. Who should decide that?',
    options: [
      'Each block, with a flag that tells whether the others are ready.',
      'The page, which knows how the blocks belong together.',
      'The server, by sending everything in one answer.',
    ],
    answer: 1,
    why: 'A block cannot know what else is on the page. The page does. So the waiting must move out of the blocks and up to the place where the layout is decided.',
  },
  discovery: [
    'With `Suspense`, a component does not say "I am loading". It just reads its data. If the data is not there, React stops drawing it, walks up to the closest `Suspense`, and shows the fallback there.',
    { code: `function Dishes() {\n  const dishes = use(getDishes())   // waits here if needed\n  return <ul>…</ul>                 // from here on, the data exists\n}` },
    'The component got simpler: no status, no early return. The page now draws the sequence with boundaries, like a stage director who decides when each curtain opens.',
    { code: `<Suspense fallback={<MenuSkeleton />}>\n  <Offers />\n  <Dishes />          // these two open together\n</Suspense>\n<Suspense fallback={<p>Loading reviews…</p>}>\n  <Reviews />         // this one may come later\n</Suspense>` },
    'What is inside one boundary appears together. What has its own boundary appears on its own. Moving one line changes the experience.',
    'One rule for `use`: the promise must be the same one on every render. If you create it during render, React waits, renders again, gets a new promise, and waits for ever. So the promise comes from a cache, a framework, or a parent.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'ms',
    runs: [
      { label: 'Three spinners', note: 'Three moments in which the page moves. The second one hits you while you tap.', bars: [['dishes load', 0, 400], ['dishes visible', 400, 2400, 'bad'], ['offers load', 0, 1100], ['offers push', 1100, 2400, 'bad'], ['reviews load', 0, 1900], ['reviews visible', 1900, 2400]] },
      { label: 'One boundary', note: 'Nothing jumps, but the slowest block holds back everything.', bars: [['dishes load', 0, 400], ['offers load', 0, 1100], ['reviews load', 0, 1900, 'bad'], ['page visible', 1900, 2400, 'good']] },
      { label: 'Two boundaries', note: 'The important part appears as one piece. Reviews come later, below, and move nothing.', bars: [['dishes load', 0, 400], ['offers load', 0, 1100], ['dishes + offers', 1100, 2400, 'good'], ['reviews load', 0, 1900], ['reviews visible', 1900, 2400, 'good']] },
    ],
  },
  challenge: 'Dishes and offers must appear at the same moment. Reviews may come later, and must not hold the others back. `api.ts` already returns the same promise on every call, so you can read it with `use`.',
  fix: [
    'The three effects, the three states and the three spinners are gone. Each block is now one line of data and some JSX. The sequence stands in `App`, where you can read it.',
    'Look at the skeleton as well. It has about the size of the final content, so nothing below it moves when the data arrives.',
  ],
  twist: {
    story: 'A customer switches from "Pune" to "Mumbai". The whole menu disappears, the skeleton flashes for 200 milliseconds, and the new menu appears. It feels worse than before. Why does it happen, and how do you keep the old menu visible?',
    answer: [
      'The new city has no data yet, so the component waits again, and React shows the fallback in place of content that was already there.',
      'Mark the change as a transition. Then React keeps the old screen until the new one is ready, and tells you with `isPending`, so you can dim it.',
      { code: `const [isPending, startTransition] = useTransition()\nstartTransition(() => setCity('Mumbai'))` },
      'Chapter [[transitions]] is about this tool.',
    ],
  },
  practices: {
    do: [
      'Place boundaries where the design has natural blocks.',
      'Use skeletons that have the size of the real content.',
      'Put an error boundary next to each important `Suspense`. Loading and failing belong together.',
    ],
    avoid: [
      'A boundary around every small component. That is three spinners again.',
      'Creating the promise for `use` during render.',
      'Starting requests inside nested components, one after the other. Start them early, read them late.',
    ],
  },
  review: [
    'Suspense decides what to show while waiting. It does not fetch or cache. That is the job of your framework or query library.',
    'Effects that fetch do not trigger Suspense. Only `use`, `lazy` and data sources that support it do.',
    'On the server, each boundary is also a unit of streaming: the page is sent at once, and slow parts follow (chapter [[server-rendering]]).',
  ],
  questions: [
    { level: 'Core', q: 'What does `Suspense` do?', a: 'It lets me declare what to show while something inside is not ready: lazy code, or data read with `use` or a library that supports it. The component that needs the data has no loading state. The boundary has the fallback.' },
    { level: 'Core', q: 'How do you decide where to place Suspense boundaries?', a: 'By the design. What should appear together goes into one boundary. What may come later, or is slow and less important, gets its own. Not one per component, because that gives many spinners and a jumping layout.' },
    { level: 'Senior', q: 'What happens inside React when a component suspends?', a: 'The component throws a special signal with the promise. React stops that subtree, finds the closest boundary, and shows its fallback. When the promise settles, it renders the subtree again. State of a component that has never been mounted is lost, which is why the promise must come from outside.' },
    { level: 'Senior', q: 'What is a request waterfall, and how do you avoid it?', a: 'Requests that wait for each other without need, for example when a child starts to load only after its parent has its data. I start requests in parallel and early, in a route loader or by preloading, and only read them in the components.' },
    { level: 'Senior', q: 'How do `use` and `await` differ?', a: '`await` works in async functions, such as Server Components, and does the work there. `use` reads a promise or context in a normal component, suspends until it is ready, and may be called in conditions. The promise must be cached or passed in, not created in the same render.' },
  ],
  practice: ['mini-query', 'promise-utils', 'react-explorer'],
  docs: ['reference/react/Suspense', 'reference/react/use'],
} satisfies ChapterBrief
