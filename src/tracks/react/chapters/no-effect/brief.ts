import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 16,
  title: 'Thank you for nothing',
  setting: 'People open the app and read "Added to your cart!" They have not touched anything yet.',
  minutes: 14,
  concepts: ['When not to use an effect', 'Events versus effects', 'Effect chains'],
  story: [
    'The team has learned effects, and now everything is an effect. The search has one. The cart message has one. They set state, which starts other effects, which set state.',
    'Since the last release, the cart is saved between visits. And now every returning customer is greeted with "Added to your cart!" at page load.',
    'Kabir opens the profiler on the search field. Each letter renders the menu twice. The first time, it shows the wrong dishes.',
  ],
  observe: [
    'Press Reset above the code and look at the page. Who added something?',
    'Type "rajma" slowly and read the console. Look for lines where the text and the number do not match.',
    'Find the two effects. Which outside system does each one talk to?',
  ],
  predict: {
    question: 'The effect for the message says: when `cart` changes, show the message. Why is this the wrong question?',
    options: [
      'Because the cart is an array, and arrays always count as changed.',
      'Because the message belongs to a click, and the effect only knows that the cart is on the screen.',
      'Because effects run too late for messages.',
    ],
    answer: 1,
    why: 'An effect knows that something is displayed, not why. The cart can appear because of a click, a restored session or another tab. The reason is known in one place only: the click handler.',
  },
  discovery: [
    'Ask one question before each effect: which system outside React am I connecting to? If the answer is "none", you do not need an effect.',
    'Two mistakes cover almost all cases. The first is calculating in an effect. The visible dishes follow from the dishes and the search text, so calculate them while rendering.',
    { code: `// no\nconst [visible, setVisible] = useState(dishes)\nuseEffect(() => setVisible(dishes.filter(matches)), [query])\n\n// yes\nconst visible = dishes.filter(matches)` },
    'With the effect, React draws the old list, then runs the effect, then draws again. Twice the work, and for a moment the screen lies.',
    'The second is reacting to a click in an effect. If something happens because a person did something, write it in the handler of that something.',
    { code: `function add(dish: string) {\n  setCart([...cart, dish])\n  setMessage(\`\${dish} added\`)   // because of the click\n}` },
    'A simple test: should this happen because the component is on the screen, or because someone did something? On the screen: effect. Did something: handler.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Render', 'Effect', 'Screen'],
    frames: [
      { note: 'You type "c". The text is new, and the list in state is still the old one.', at: [['1: text "c", 4 dishes'], [], ['!old list']] },
      { note: 'Only now does the effect run. It calculates the list and sets state.', at: [['1: text "c", 4 dishes'], ['setVisible(…)'], ['!old list']] },
      { note: 'A second render for the same letter.', at: [['1: text "c", 4 dishes', '2: text "c", 2 dishes'], ['setVisible(…)'], ['right list']] },
      { note: 'Calculated while rendering: one render, never wrong.', at: [['one render: "c", 2 dishes'], [], ['+right list at once']] },
    ],
  },
  challenge: 'Remove both effects. The message must appear only after a click on "Add", and each letter in the search should cause one render.',
  fix: [
    'Both effects are gone, together with one state. The component has fewer lines and fewer ways to be wrong.',
    'Did you notice? `useEffect` is not even imported any more. In a healthy code base most components look like this.',
  ],
  twist: {
    story: 'The page also sends "menu viewed" to analytics, in an effect with an empty list. In development it is sent twice. A teammate adds a `useRef` flag to block the second one. Do you approve?',
    answer: [
      'This is a real effect: it should happen because the page is shown. Twice in development is only Strict Mode, and production sends it once. Leave it, or switch analytics off in development.',
      'The flag hides the free test that Strict Mode gives you. If the second run hurts, for example because it buys something, then the action did not belong in an effect at all.',
    ],
  },
  practices: {
    do: [
      'Calculate during render. Add `useMemo` only if you measured a slow calculation.',
      'Put the consequences of a click in the click handler. Share code between handlers with a normal function.',
      'Reset state with a `key`.',
    ],
    avoid: [
      'Effects that only set state from other state.',
      'Chains: effect A sets state, which starts effect B.',
      'Telling the parent about a change in an effect. Call `onChange` in the handler, next to your own setter.',
    ],
  },
  review: [
    'In a code review I read each `useEffect` first. About half can be deleted, and most bugs live in that half.',
    'Subscribing to an external store has its own hook, `useSyncExternalStore`. Loading once per app start belongs outside components, not in an effect with an empty list.',
    'Legitimate effects: connections, subscriptions, timers, focus and scroll, browser APIs, third-party widgets, analytics for a view.',
  ],
  questions: [
    { level: 'Core', q: 'How do you decide between an event handler and an effect?', a: 'I ask why the code should run. Because the person did something: handler. Because the component is visible and must match an outside system: effect. A purchase belongs in a handler, a live connection in an effect.' },
    { level: 'Core', q: 'What is wrong with filtering a list in an effect and storing the result in state?', a: 'It renders with the old list first, then again with the new one. It stores something that can be calculated, so it can get out of step. I filter during render, and use `useMemo` if it is really slow.' },
    { level: 'Senior', q: 'A child must tell its parent that its value changed. Why not in an effect?', a: 'The effect runs after the child rendered, then the parent sets state and everything renders again. It also fires on mount. I call `onChange` in the same handler that sets the child state, so React batches both, or I lift the state up.' },
    { level: 'Senior', q: 'Name the most common unnecessary effects you find in reviews.', a: 'Derived state, resetting state when a prop changes, reacting to clicks, chains of effects that set state, notifying a parent, and starting the app once. The replacements are: calculate in render, a `key`, the event handler, one handler that calculates everything, a callback in the handler, and code outside the component.' },
    { level: 'Senior', q: 'An effect runs twice in development and sends a request twice. What do you do?', a: 'First I decide whether it is a real effect. If a user action caused it, I move it to the handler. If it is loading data, the cleanup ignores or aborts the first request. If it is harmless, such as a page view, I leave it, because production runs it once. I do not block it with a ref.' },
  ],
  practice: ['use-effect', 'react-search', 'signals'],
  docs: ['learn/you-might-not-need-an-effect'],
} satisfies ChapterBrief
