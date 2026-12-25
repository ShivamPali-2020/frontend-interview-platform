import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 4,
  title: 'One letter wakes the whole office',
  setting: 'You write "mild, please" to the cook. Sixty dishes get up and draw themselves again.',
  minutes: 16,
  concepts: ['Zustand', 'Selectors', 'useShallow', 'Stores per feature'],
  story: [
    'The small store from chapter [[state-tools]] has grown up. The team replaced the fifteen lines with Zustand, and everybody liked it. No provider, no ceremony, one import. So everybody put something in it.',
    'Now a customer in Mumbai complains, with an old phone and a menu of sixty dishes. While they write a note for the cook, the letters arrive in groups, like a bus after a long wait.',
    'Kabir opens the profiler. Each letter renders the badge, the summary and all sixty rows. "But we moved to a store so that this would not happen," says Kabir. Both of you look at the first line of each component. It is the same everywhere: `const { … } = useStore()`.',
  ],
  observe: [
    'Write "mild" in the note, and read the console.',
    'Press "Add" on one dish. How many rows render?',
    'Press "Add" on the same dish again. Does the summary have a reason to render?',
  ],
  predict: {
    question: '`const { cart } = useStore()` takes only the cart. Why does the component render when the note changes?',
    options: [
      'Zustand cannot know what you take out of the object. Without a selector, you have subscribed to everything.',
      'The note and the cart are in the same store, and a store always informs all components.',
      'Zustand copies the cart whenever something changes.',
    ],
    answer: 0,
    why: 'The curly braces work on the object after the Hook has returned it. The Hook only knows that you wanted the whole state, and the whole state is a new object after each change. The second answer is a common belief. With a selector, one store for everything is no problem.',
  },
  discovery: [
    'A store does not make anything faster by itself. It only offers you the possibility to say what you need. If you do not say it, you have built a context with a different name.',
    'So go through the components and ask each one: what is the smallest thing you show?',
    { code: `const count = useStore((s) => s.cart.length)                                // the badge: a number\nconst amount = useStore((s) => s.cart.filter((d) => d === dish).length)     // a row: its own number\nconst note = useStore((s) => s.note)                                        // the note: a text` },
    'The second line is worth a closer look. The selector of each row runs after every change, for all sixty rows. That is cheap. Drawing is what costs, and only the row with a different number draws.',
    'The summary is the difficult one. It needs a list of different dishes, and builds it anew each time. Two lists with the same content are not equal for `===`. So ask Zustand to look inside:',
    { code: `const different = useStore(useShallow((s) => [...new Set(s.cart)]))` },
    'And the note? Look around: who else reads it? Nobody. So it may not belong in the store at all. `useState` in `Note` would be the smallest solution. As long as the checkout does not need it, that is the better one.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['App'], ['CartBadge', 'App'], ['Menu', 'App'], ['Paneer', 'Menu'], ['Rajma', 'Menu'], ['Idli', 'Menu'], ['Summary', 'App'], ['Note', 'App']],
    events: [
      { label: 'A letter, without selectors', renders: ['CartBadge', 'Paneer', 'Rajma', 'Idli', 'Summary', 'Note'], note: 'Each component said "tell me about everything". So a letter in the note concerns them all.' },
      { label: 'A letter, with selectors', renders: ['Note'], note: 'All selectors run, and that takes no time. Only one of them returns something different.' },
      { label: 'Add idli, with selectors', renders: ['CartBadge', 'Idli', 'Summary'], note: 'The total, one amount and the list of dishes have changed. Paneer and rajma sleep on.' },
      { label: 'Add idli again', renders: ['CartBadge', 'Idli'], note: 'The list of different dishes is the same as before. `useShallow` notices this, so the summary does not render.' },
    ],
  },
  challenge: 'Writing a note may render only `Note`. Adding a dish may render only its own row, the badge and the summary, and the summary only if a new dish has appeared. Leave the lines with `console.log` in place, because the check counts them. `store.ts` can stay as it is.',
  fix: [
    'The store did not change by a single letter. Only the questions became smaller.',
    'In the real code the team went one step further: `store.ts` now exports `useCartCount()` and `useAmount(dish)`, and keeps the store itself private. So the next new colleague cannot write `useStore()`, even on a Friday afternoon.',
  ],
  twist: {
    story: 'Offices want group orders. One page, five colleagues, and each of them has a cart. But there is only one store, because it stands in a file. Kabir suggests `carts: Record<string, Cart>` and an extra argument for every selector and every action. Is there another way?',
    answer: [
      'Do not create the store in the file, but a function that creates one. Then each part of the page gets its own, and context hands it down.',
      { code: `const CartContext = createContext<CartStore | null>(null)\n\nexport function CartProvider({ children }: { children: ReactNode }) {\n  const [store] = useState(createCartStore)   // createStore(…) from zustand\n  return <CartContext value={store}>{children}</CartContext>\n}\n\nexport function useCart<T>(select: (cart: Cart) => T) {\n  const store = useContext(CartContext)\n  if (!store) throw new Error('useCart needs a CartProvider above it')\n  return useStore(store, select)              // useStore from zustand\n}` },
      'Is this not the context that was too slow? No. The value in the context is the store itself, and this object never changes. So the context never causes a render. Context answers "which store?", and the selector answers "which part of it?". They are not rivals, but a good team.',
      'The same construction solves two other problems: a fresh store for each request on a server, and a fresh store for each test.',
    ],
  },
  practices: {
    do: [
      'Select the smallest value that you show: a number, a text, a yes or no.',
      'Put rules into actions, and name actions after what happens.',
      'Export small Hooks, and keep the store private.',
    ],
    avoid: [
      '`const { a, b } = useStore()`.',
      'A place in the store for something that only one component needs.',
      'Copies of server data. They get old, and nobody notices.',
    ],
  },
  review: [
    'Zustand has few rules. That is pleasant alone, and needs an agreement in a team: where stores live, who may write, how actions are called. Redux brings such rules with it, and that is the subject of chapter [[redux]].',
    'A store can be reached from everywhere. This hides dependencies: you do not see from the outside that a component needs the cart. Components of your design system should not know any store.',
    'The middleware `devtools` shows each change in the Redux DevTools. Give `set` a name as its third argument, and the list becomes readable.',
    'Other libraries choose other shapes: Jotai has many small atoms, and Valtio watches a normal object. The question behind them is always the same: how does a component say what it depends on?',
  ],
  questions: [
    { level: 'Core', q: 'How does Zustand work, in a few sentences?', a: 'A store outside React holds state and a list of listeners. `create` returns a Hook. A component passes a selector, and the Hook subscribes through `useSyncExternalStore`. After each change the selector runs again, and the component renders only if the result is not the same by `Object.is`.' },
    { level: 'Core', q: 'A component renders on every change of a Zustand store. What is the likely reason?', a: 'It reads the whole store, often with destructuring: `const { cart } = useStore()`. The whole state is a new object after each change. I select single values instead. If the selector must build an object or a list, I wrap it in `useShallow`.' },
    { level: 'Core', q: 'What is `useShallow` for?', a: 'It compares the result of a selector entry by entry and returns the previous reference if all are equal. That is needed for selectors that build a new list or object, because Zustand compares by reference. Without it I get unnecessary renders, and in version 5 even an endless loop.' },
    { level: 'Senior', q: 'How do you organise Zustand in a large application?', a: 'State that belongs to a feature lives in its folder, as its own store or as a slice of one. The feature exports small Hooks and actions, not the store. Rules are in actions. Server data stays in the query cache, and filters in the URL. After that, the stores are usually surprisingly small.' },
    { level: 'Senior', q: 'You keep the cart in `localStorage`. What do you have to consider?', a: 'The saved data can come from an older version, so I need a version number and a migration, and I treat it like any input from outside. It is not safe for secrets. Two tabs do not see each other unless I listen to the `storage` event. With server rendering, the first HTML does not know the value, so I must avoid a hydration mismatch.' },
    { level: 'Senior', q: 'Why is a store in a module a problem with server rendering, and what do you do instead?', a: 'A module is loaded once per server process, so all requests would share one store, and data could leak between users. I create a store for each request with `createStore`, keep it in a state of a provider, and pass it with context. The context value never changes, so it causes no renders. Selectors work as before.' },
  ],
  practice: ['store', 'signals', 'react-cart'],
  docs: ['https://zustand.docs.pmnd.rs/learn/getting-started/introduction', 'https://zustand.docs.pmnd.rs/learn/getting-started/comparison', 'https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow', 'https://zustand.docs.pmnd.rs/learn/guides/slices-pattern', 'https://zustand.docs.pmnd.rs/reference/middlewares/persist'],
} satisfies ChapterBrief
