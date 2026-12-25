import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 29,
  title: 'The store that swallowed everything',
  setting: 'You type a search. The cart, the header and the footer all jump up to help.',
  minutes: 17,
  concepts: ['Choosing a state tool', 'Stores and selectors', 'useSyncExternalStore', 'URL state'],
  story: [
    'Dabba once decided: "One place for all state." It sounded tidy. Now the user, the cart, the search text, the open dialog, the dishes from the server and the current page number are all in one context.',
    'Every letter in the search renders the whole app. A shared link opens the wrong page, because the page number is not in the address. And the list of dishes is from this morning, because nobody knows when to load it again.',
    'The new developer asks in the first week: "Should we switch to Redux? Or Zustand?" The room goes quiet. Then everyone talks at once.',
  ],
  observe: [
    'Type "dal" in the search field and read the console.',
    'Which components render? Which of them show the search text?',
    'Imagine that you send this page to a friend. Which part of the state should travel with the link?',
  ],
  predict: {
    question: 'Before you compare libraries, which question should you ask about each piece of state?',
    options: [
      'How large is it?',
      'What kind of state is it: who owns it, who needs it, and how long should it live?',
      'How often does it change?',
    ],
    answer: 1,
    why: 'The question "Redux or Zustand" assumes that all state is the same. Most of it does not belong in a global store at all. After sorting, little is left.',
  },
  discovery: [
    'Sort first. Five homes are enough for nearly everything.',
    { code: `Only one component needs it      → useState there\nIt should survive in a link      → the URL (filters, page, tab)\nIt belongs to the server         → a query cache (dishes, orders)\nMany read it, it rarely changes  → context (language, theme, user)\nMany read it, it changes often   → a store with selectors (cart)` },
    'Why is context not enough for the last kind? Because it cannot be read in parts. Every reader renders on every change, even if its part stayed the same.',
    'A store lives outside React. Components subscribe with a selector, a function that picks a part. The component renders only when the result of its selector changes.',
    { code: `const count = useStore((state) => state.cart.length)` },
    'Context is an announcement over the loudspeaker: everybody stops working and listens. A store with selectors is a newsletter where you tick the topics you want.',
    'How does an outside object cause a render? With a small hook that React has for this, `useSyncExternalStore`. It needs a way to subscribe and a way to read. Zustand, Redux and others are built on it. You can write a minimal one in fifteen lines, and in the lab you will.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['One big context', 'Component', 'URL', 'Query cache', 'Context', 'Store'],
    frames: [
      { note: 'Everything in one place. Every change concerns everybody.', at: [['dialog open?', 'search text', 'page 3', 'dishes', 'language', 'cart'], [], [], [], [], []] },
      { note: 'The dialog matters to one component. It moves into that component.', at: [['search text', 'page 3', 'dishes', 'language', 'cart'], ['+dialog open?'], [], [], [], []] },
      { note: 'Search and page describe what you are looking at. They belong in the address, and links and the back button start to work.', at: [['dishes', 'language', 'cart'], ['dialog open?'], ['+search text', '+page 3'], [], [], []] },
      { note: 'The dishes belong to the server. You only have a copy, which gets old.', at: [['language', 'cart'], ['dialog open?'], ['search text', 'page 3'], ['+dishes'], [], []] },
      { note: 'The language changes once a year. Context is perfect for it. For the cart, a store. That is the only thing left for "global state".', at: [[], ['dialog open?'], ['search text', 'page 3'], ['dishes'], ['+language'], ['+cart']] },
    ],
  },
  challenge: 'Take the cart out of the context. Then typing in the search must not render `CartBadge` or `CartList` any more. Use `useSyncExternalStore`, or move the search text to where it belongs.',
  fix: [
    'The team did both. The search text went into the component that searches. The cart went into a store of fifteen lines, with a hook that takes a selector.',
    { code: `export const useCart = <T>(select: (cart: string[]) => T) =>\n  useSyncExternalStore(subscribe, () => select(cart))` },
    '`CartBadge` selects the number. If you replace one dish with another, the number stays the same, and the badge does not even render.',
  ],
  twist: {
    story: 'A colleague writes `useCart((cart) => cart.filter(isVegetarian))`. The app crashes with "Maximum update depth exceeded". Why?',
    answer: [
      '`filter` returns a new array on every call. React asks for the snapshot, compares it with the last one, sees something different, renders, asks again. For ever.',
      'A selector must return the same reference if nothing changed. Select the raw cart and filter during render, or use a memoized selector (`createSelector`), or compare with `useShallow` as Zustand offers.',
    ],
  },
  practices: {
    do: [
      'Sort state by kind before choosing a library.',
      'Put filters, tabs and page numbers in the URL.',
      'Select as little as possible: a number, not the whole cart.',
    ],
    avoid: [
      'Server data in a store by hand. You will write a bad query cache.',
      'Global state for things that one page needs.',
      'Selectors that create new objects.',
    ],
  },
  review: [
    'Zustand: small, little ceremony, good for a few shared things. Redux Toolkit: more structure, DevTools, a clear history of actions, good for large teams and complex rules. Jotai: many small independent pieces. For many apps, the query cache removes most of the need.',
    'A module-level store is shared by all requests on a server. With server rendering, create one per request, or one user sees the cart of another.',
    'The cost of a store is that it is reachable from everywhere. Offer small hooks such as `useCartCount()`, not the store itself.',
  ],
  questions: [
    { level: 'Core', q: 'How do you decide where state should live in a React app?', a: 'By kind. Local UI state in the component. Things that belong to a link in the URL. Server data in a query cache. Rarely changing global values in context. Shared client state that changes often in a store with selectors.' },
    { level: 'Core', q: 'What is a selector, and why does it matter?', a: 'A function that picks a part of the store. The component subscribes to the result and renders only when it changes. Context has no such thing, so all its readers render on each change.' },
    { level: 'Senior', q: 'What does `useSyncExternalStore` do, and why was it added?', a: 'It connects React to a store outside: I give it `subscribe` and `getSnapshot`. It exists because of concurrent rendering. A paused render could otherwise show two versions of the store in one screen. The hook checks the snapshot and renders again synchronously if it changed. It also has a server snapshot for hydration.' },
    { level: 'Senior', q: 'When would you choose Redux Toolkit over Zustand, and when neither?', a: 'Redux Toolkit for many developers, complex rules, and when a log of actions helps debugging. Zustand for a few shared values with little code. Neither, if most "global state" is server data: then a query library, the URL and some context are enough.' },
    { level: 'Senior', q: 'Why should filters and pagination be in the URL? What are the difficulties?', a: 'Links, reload, back button and analytics work, and there is one source of truth. Difficulties: everything is a string, so I parse and validate. I replace the history entry while typing and push for real steps, and I keep the URL short. Sensitive data does not belong there.' },
  ],
  practice: ['store', 'signals', 'redux-tools', 'react-search'],
  docs: ['learn/managing-state', 'reference/react/useSyncExternalStore'],
} satisfies ChapterBrief
