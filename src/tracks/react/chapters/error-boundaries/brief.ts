import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 22,
  title: 'One bad review, one white page',
  setting: 'A customer deletes their account. For the next two hours nobody in India can order lunch.',
  minutes: 14,
  concepts: ['Error boundaries', 'Limiting damage', 'Reporting errors'],
  story: [
    'It is 11:40, the busiest time of the day. The phones start to ring. The website is white. No message, no menu, nothing.',
    'It takes two hours to find it. A customer had deleted their account, and their review now has no author. The reviews component reads `review.author.name` and crashes.',
    'A tiny block at the bottom of the page took down the menu, the cart and the checkout. Meera asks the only question that matters: "Why does everything fall when the smallest thing breaks?"',
  ],
  observe: [
    'Press "Add" once, so that something is in the cart.',
    'Press "Show reviews".',
    'Look at what is left of the page.',
  ],
  predict: {
    question: 'Why does React remove the whole page and not only the reviews?',
    options: [
      'It has a bug. It should keep the parts that work.',
      'It cannot know which parts still make sense, so without instructions it removes everything.',
      'The browser stops all JavaScript after an error.',
    ],
    answer: 1,
    why: 'A half-broken page can be worse than none. Imagine a payment form that shows the wrong amount. React leaves the decision to you. If you say nothing, it clears the page.',
  },
  discovery: [
    'The instruction is an error boundary. It is a component that catches errors from rendering anything below it and shows something else in their place.',
    'Think of the bulkheads in a ship. The hull may be damaged, but the water stays in one chamber, and the ship floats.',
    { code: `class ErrorBoundary extends Component<Props, { failed: boolean }> {\n  state = { failed: false }\n\n  static getDerivedStateFromError() {\n    return { failed: true }            // show the fallback\n  }\n  componentDidCatch(error: Error) {\n    report(error)                       // tell yourself about it\n  }\n  render() {\n    return this.state.failed ? this.props.fallback : this.props.children\n  }\n}` },
    'Yes, a class. There is still no hook for this. You write it once, or use the small library `react-error-boundary`, and never look inside again.',
    'It catches errors during rendering, in effects and from lazy components. It does not catch errors in event handlers and in code that runs later, such as a timer or a request. There, the page is already drawn, and you handle the error yourself with `try` and `catch`.',
    'Where to put them? Around each part that the page can live without: reviews, recommendations, a chat window. And one around the whole app, so that the worst case is a friendly page and not a white one.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['App'], ['Header', 'App'], ['Menu', 'App'], ['Cart', 'App'], ['ErrorBoundary', 'App'], ['Reviews', 'ErrorBoundary'], ['Review', 'Reviews']],
    events: [
      { label: 'Normal day', renders: ['App', 'Header', 'Menu', 'Cart', 'ErrorBoundary', 'Reviews', 'Review'], note: 'The boundary draws its children and is invisible.' },
      { label: 'Review crashes, with boundary', state: 'ErrorBoundary', renders: ['ErrorBoundary'], note: 'The error travels up to the first boundary. It draws its fallback, and the menu and the cart notice nothing.' },
    ],
  },
  challenge: 'When the reviews crash, the menu and the cart must stay. In place of the reviews, show a message with `role="alert"`.',
  fix: [
    'The boundary stands around the reviews only. The cart still has your dish in it, because `App` was never removed.',
    'The team also fixed the review itself: `review.author?.name ?? \'A former customer\'`. You need both. The fix is for the error you know, the boundary is for the next one.',
  ],
  twist: {
    story: 'You add a "Try again" button to the fallback. It sets `failed` back to `false`. The boundary draws the reviews, they crash again at once, and nothing seems to happen. What is missing? And the order button fails with a network error, but no boundary reacts. Why?',
    answer: [
      'Trying again only helps if something has changed. The button must also reset the cause: load the data again, or clear the cache. Then change a `key` or reset the boundary. That is what the `onReset` of `react-error-boundary` is for.',
      'The order button fails inside an event handler, not during rendering. Boundaries do not see it. Catch it there, keep the form, and say what happened next to the button.',
      'If the handler runs in a React transition or a form action, the error does reach the boundary.',
    ],
  },
  practices: {
    do: [
      'One boundary for the app, one per page, one around each optional block.',
      'Report every caught error with the component stack.',
      'Write fallbacks that help: what failed, what still works, what to do.',
    ],
    avoid: [
      'Catching errors without telling anybody. The page looks fine and is broken for weeks.',
      'A boundary around each button.',
      'Showing technical messages or stack traces to customers.',
    ],
  },
  review: [
    'Not every failure should be isolated. If the price cannot be calculated, the order button must go too. Draw boundaries around things that make sense alone.',
    'React 19 has `onCaughtError` and `onUncaughtError` on `createRoot`. They are the central place for reporting.',
    'A boundary cannot catch its own errors. Keep the fallback so simple that it cannot fail.',
    'On the server, an error inside a `Suspense` boundary sends the fallback, and the browser tries again.',
  ],
  questions: [
    { level: 'Core', q: 'What is an error boundary?', a: 'A component that catches errors thrown while rendering its children, and shows a fallback. It needs a class with `getDerivedStateFromError`, and usually `componentDidCatch` for reporting. Without one, an error during rendering removes the whole React tree.' },
    { level: 'Core', q: 'Which errors does an error boundary not catch?', a: 'Errors in event handlers, in asynchronous code such as timers and promises, on the server, and in the boundary itself. In handlers I use `try` and `catch` and put the error in state. Errors in transitions and actions do reach the boundary.' },
    { level: 'Senior', q: 'Where do you place error boundaries in a large application?', a: 'One at the root as a last resort, one per route so that navigation survives, and one around each independent or optional widget. I group what only makes sense together. A wrong price must not stay next to a working pay button.' },
    { level: 'Senior', q: 'How do you design recovery after an error?', a: 'The fallback offers a retry that also resets the cause, for example by loading the data again, and gives the boundary a new key. I reset on navigation, limit automatic retries, and keep what the user typed outside the boundary so that it survives.' },
    { level: 'Senior', q: 'A page is white in production, and you cannot reproduce it. What do you do?', a: 'I look at the error reports with release, browser and component stack, and use source maps. White means that no boundary caught it. I check recent releases and unusual data, such as null fields. First I reduce the damage with a rollback or a boundary, then I fix the cause and add a test with that data.' },
  ],
  practice: ['react-explorer', 'retry', 'react-login'],
  docs: ['reference/react/Component#catching-rendering-errors-with-an-error-boundary', 'reference/react-dom/client/createRoot'],
} satisfies ChapterBrief
