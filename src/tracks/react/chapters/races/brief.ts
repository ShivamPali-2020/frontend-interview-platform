import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 6,
  title: 'The answer to an old question',
  setting: 'The page says Baner. The dishes are from Kothrud. Twenty lunches go to the wrong side of the city.',
  minutes: 17,
  concepts: ['Fetching data', 'Race conditions', 'Loading and error states'],
  story: [
    'Each area of the city has its own menu. A customer picks an area, and the app loads it from the server.',
    'On a train, with a weak connection, someone taps Kothrud, changes their mind, and taps Baner. The heading says Baner. Two seconds later the dishes change by themselves, to the ones from Kothrud.',
    'The customer orders from what they see. The lunch cooks in the wrong kitchen.',
  ],
  observe: [
    'Press "Kothrud", and right after it "Baner". Then wait two seconds.',
    'Compare the heading with the dishes.',
    'Press "Wakad". The server fails there. What does the app tell you?',
  ],
  predict: {
    question: 'Two requests are on their way. Which one decides what the screen shows in the end?',
    options: [
      'The one that was sent last.',
      'The one that is answered last.',
      'The first one, because it blocks the second.',
    ],
    answer: 1,
    why: 'Both answers call `setDishes`, and the last call wins. Kothrud was asked first but is slow, so it answers last. The network does not keep the order.',
  },
  discovery: [
    'This is a race condition. It appears wherever a new question can be asked before the old one is answered: areas, tabs, search fields, page numbers.',
    'You already have the tool: cleanup. When the area changes, the old effect is cleaned up. Use that moment to say: whatever comes from this request now, ignore it.',
    { code: `useEffect(() => {\n  let ignore = false\n  fetchMenu(area).then((dishes) => {\n    if (!ignore) setDishes(dishes)\n  })\n  return () => { ignore = true }\n}, [area])` },
    'Each run of the effect has its own `ignore`. It is like a letter you sent and then regret. You cannot call it back, but you can decide not to open the reply.',
    'You can also cancel the request itself with an `AbortController`. This saves data. Treat it as an extra, because an answer may already be on its way into your code.',
    'And there are more situations than "the data is here". Loading, failed, and empty need a place on the screen. One status that can have only one value at a time is safer than three booleans.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'ms',
    runs: [
      { label: 'Race', note: 'Kothrud answers last, so its dishes stay on the screen under the heading "Baner".', mark: ['taps Baner', 300], bars: [['Kothrud request', 0, 2000, 'bad'], ['Baner request', 300, 700], ['Baner on screen', 700, 2000, 'good'], ['Kothrud on screen', 2000, 2600, 'bad']] },
      { label: 'Ignore old answers', note: 'The tap runs the cleanup. The old answer still arrives, but nobody opens it.', mark: ['taps Baner', 300], bars: [['Kothrud request', 0, 2000], ['Baner request', 300, 700], ['Baner on screen', 700, 2600, 'good']] },
      { label: 'Abort too', note: 'The old request is cancelled. Less data, and the same result on the screen.', mark: ['taps Baner', 300], bars: [['Kothrud request', 0, 300], ['Baner request', 300, 700], ['Baner on screen', 700, 2600, 'good']] },
    ],
  },
  challenge: 'The dishes must always belong to the chosen area. While loading, show "Loading…" and not the old dishes. When the server fails, show an error message with `role="alert"`.',
  fix: [
    'One state now describes the whole request. It cannot be loading and failed at the same time.',
    { code: `type State =\n  | { status: 'loading' }\n  | { status: 'failed' }\n  | { status: 'done'; dishes: string[] }` },
    'The parent renders `<Menu key={area} area={area} />`. With a new key the menu starts fresh, in the loading state, so no effect has to reset it. That is the trick from chapter [[keys]].',
  ],
  twist: {
    story: 'It works. Then you notice that going back to Kothrud loads it again, although you saw it five seconds ago. The kitchen page needs the same menu and loads it a third time. What are you missing?',
    answer: [
      'A cache. Data from the server is shared by the whole app, but this state belongs to one component and dies with it.',
      'A query library solves races, caching, shared requests, retries and reloading in one go. Chapter [[server-state]] explains how it thinks. One of the JavaScript problems is to build a small one yourself.',
      'Write the effect by hand in interviews and small apps. In a real product, use the library or the data loading of your framework.',
    ],
  },
  practices: {
    do: [
      'Assume that answers come back in any order.',
      'Design loading, error and empty before the happy case.',
      'Offer a way to try again after an error.',
    ],
    avoid: [
      'Calling setters after a request without checking that it still matters.',
      'Showing an `AbortError` to people. You cancelled it yourself.',
      'Debounce as a cure for races. It makes them rarer and harder to find.',
    ],
  },
  review: [
    'Fetching in effects creates waterfalls: a parent loads, renders its child, and only then does the child start to load. Start requests together, or as early as the route.',
    'Keeping old data on the screen while new data loads can feel faster than a spinner. Then you must show that it is old.',
    'A request that changes something, such as placing an order, belongs in the event handler, not in an effect.',
  ],
  questions: [
    { level: 'Core', q: 'What is a race condition when fetching data in React?', a: 'Two requests are open, and the older one answers last and overwrites the newer result. The screen then shows data for an old selection. I fix it with a cleanup that ignores or aborts the old request.' },
    { level: 'Core', q: 'Why can an effect callback not be `async`?', a: 'React expects it to return nothing or a cleanup function. An async function returns a promise, so the cleanup would be lost. I define an async function inside, or use `then`, and return the cleanup normally.' },
    { level: 'Senior', q: 'Is an `ignore` flag enough, or do you need `AbortController`?', a: 'The flag is enough to be correct. Aborting also saves bandwidth and server work. I often use both, because abort does not help if the answer has already arrived. I treat an `AbortError` as expected, not as a failure.' },
    { level: 'Senior', q: 'What are the disadvantages of fetching in `useEffect`?', a: 'It starts only after the first render, so nested components load one after another. There is no cache, no shared requests, no retry, nothing on the server, and race handling by hand. I prefer route loaders, a query library, or server components.' },
    { level: 'Senior', q: 'How would you model the state of a request, and why?', a: 'As a union with a status: loading, failed with an error, done with data. Impossible combinations cannot exist, and TypeScript only lets me read the data in the done case. If old data should stay visible while reloading, I add that as an explicit case.' },
  ],
  practice: ['latest-only', 'react-autocomplete', 'mini-query'],
  docs: ['reference/react/useEffect#fetching-data-with-effects', 'learn/you-might-not-need-an-effect#fetching-data'],
} satisfies ChapterBrief
