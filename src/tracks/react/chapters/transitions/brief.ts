import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 23,
  title: 'The search that holds its breath',
  setting: 'You type "biryani". The field shows "b", thinks about its life, and then shows the rest.',
  minutes: 15,
  concepts: ['useDeferredValue', 'useTransition', 'Urgent and not urgent'],
  story: [
    'The catalogue has reached two thousand dishes. The search must filter them all while you type. You did everything right: the state is in the right place, the rows are memoized.',
    'But this time the list really changes with each letter. There is nothing to skip. Each letter costs 300 milliseconds, and during that time the field is frozen.',
    'Kabir suggests a debounce. Now the field is quick, but the list always waits half a second, on the fast laptops too.',
  ],
  observe: [
    'Type "biryani" quickly in the search field.',
    'Watch the letters. They appear late and in groups.',
    'Ask yourself: which of the two things on the page must react at once?',
  ],
  predict: {
    question: 'The text in the field and the list change in the same render. What would you like to tell React?',
    options: [
      '"Draw the list faster."',
      '"The field is urgent. The list may come a little later, and may be interrupted."',
      '"Do not draw the list while I am typing."',
    ],
    answer: 1,
    why: 'The work cannot get smaller, but it does not all have the same priority. People notice a field that lags by 100 milliseconds. A list that follows a moment later feels natural.',
  },
  discovery: [
    'React can render in the background. It works on the slow part in small pieces, and checks in between whether something more urgent has arrived. A new letter? It drops the old list and starts with the new one.',
    'It is like a good shop assistant who is filling shelves. When a customer comes to the till, the shelves can wait.',
    { code: `const [query, setQuery] = useState('')\nconst listQuery = useDeferredValue(query)   // follows a little later\n\n<input value={query} … />                   // urgent\n<DishList query={listQuery} />              // not urgent, must be memo` },
    'React first renders with the old `listQuery`. The list is wrapped in `memo`, sees the same prop, and is skipped, so the field reacts at once. Then React renders again in the background with the new value.',
    'The second tool is `useTransition`. It is the same idea from the other side: you mark the state change and not the value. It fits when you own the setter, for example when changing tabs.',
    { code: `const [isPending, startTransition] = useTransition()\n\nfunction openTab(tab: string) {\n  startTransition(() => setTab(tab))        // may be interrupted\n}` },
    'Both make nothing faster. They change who waits.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'ms',
    runs: [
      { label: 'Everything urgent', note: 'Each letter waits until the list for the previous one is finished.', mark: ['types "i"', 150], bars: [['field shows "b"', 300, 340, 'bad'], ['list for "b"', 0, 300, 'bad'], ['list for "bi"', 300, 600, 'bad'], ['field shows "bi"', 600, 640, 'bad']] },
      { label: 'List deferred', note: 'The field reacts at once. The list for "b" is dropped as soon as "i" arrives.', mark: ['types "i"', 150], bars: [['field shows "b"', 0, 30, 'good'], ['list for "b" (dropped)', 30, 150], ['field shows "bi"', 150, 180, 'good'], ['list for "bi"', 180, 480, 'good']] },
      { label: 'Debounce', note: 'The field is quick, but the list does nothing for 300 ms. A fast computer waits just as long.', mark: ['types "i"', 150], bars: [['field shows "b"', 0, 30, 'good'], ['field shows "bi"', 150, 180, 'good'], ['waiting', 180, 450, 'bad'], ['list for "bi"', 450, 640]] },
    ],
  },
  challenge: 'Make the field react at once while the list follows. Show that the list is out of date, for example by making it paler.',
  fix: [
    'Three changes: `useDeferredValue`, `memo` around the list, and `isStale = query !== listQuery` to make the old list paler.',
    'Take away the `memo` in the lab and type again. It is slow again, because then the list also renders in the urgent pass. This is the most common mistake with this hook.',
  ],
  twist: {
    story: 'It works for the list. The same trick on the finance chart does nothing at all: the page still freezes for 400 milliseconds. The chart is one component with one enormous loop. Why?',
    answer: [
      'React can only stop between components. It cannot interrupt a function of yours that is already running. The list has two thousand small components, so there are two thousand places to stop. The chart has none.',
      'Split it into smaller components, calculate less, or move the calculation to a Web Worker.',
    ],
  },
  practices: {
    do: [
      'Use `useTransition` when you own the state change, and `useDeferredValue` when you only receive the value.',
      'Combine a deferred value with `memo` or the React Compiler.',
      'Show that something is pending.',
    ],
    avoid: [
      'Putting the text of an input itself into a transition. The field would lag.',
      'Transitions as a replacement for less work. First draw fewer rows.',
      'Deferring to save requests. For the network, a debounce is still right.',
    ],
  },
  review: [
    'Debounce waits a fixed time and reduces how often something happens. A deferred value waits only as long as the device needs. For requests take the first, for rendering the second.',
    'A transition also keeps the old screen while new data loads in a `Suspense` boundary. Routers use it for changing pages.',
    'A virtual list, which draws only 20 visible rows, would remove the problem completely. Deferring is the better choice if you cannot change how the list is built.',
  ],
  questions: [
    { level: 'Core', q: 'What does `useTransition` do?', a: 'It marks state updates as not urgent. React renders them in the background, can interrupt them for urgent updates such as typing, and keeps the current screen until the new one is ready. `isPending` tells me that it is working.' },
    { level: 'Core', q: 'What is the difference between `useDeferredValue` and debounce?', a: 'Debounce waits a fixed time before doing anything. A deferred value starts at once in the background and is interrupted by new input, so a fast device shows the result almost immediately. It does not reduce the number of requests.' },
    { level: 'Senior', q: 'Why does `useDeferredValue` usually need `memo`?', a: 'React renders first with the old deferred value. If the slow child is not memoized, it renders in this urgent pass too, and nothing is gained. With `memo` it is skipped because the prop is the same, and renders only in the background pass.' },
    { level: 'Senior', q: 'What is concurrent rendering?', a: 'React can prepare several versions of the screen, pause a render, continue or drop it, and give priority to urgent updates. It yields to the browser between components. That is why rendering must be pure. The commit is still done in one piece, so users never see half a screen.' },
    { level: 'Senior', q: 'What is tearing, and how does React prevent it for external stores?', a: 'When a render is paused and an external store changes, two components can show different values in one screen. React state cannot do that. For external stores, `useSyncExternalStore` checks the snapshot and renders again synchronously if it changed.' },
  ],
  practice: ['scheduler', 'debounce-throttle', 'react-autocomplete'],
  docs: ['reference/react/useDeferredValue', 'reference/react/useTransition'],
} satisfies ChapterBrief
