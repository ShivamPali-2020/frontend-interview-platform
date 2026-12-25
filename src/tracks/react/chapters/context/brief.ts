import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 2,
  order: 5,
  title: 'Seven layers of the same prop',
  setting: 'Dabba speaks Hindi now. All of it, except the one button that takes the money.',
  minutes: 14,
  concepts: ['Context', 'Prop drilling', 'Providers'],
  story: [
    'Dabba opens in Lucknow, and the site must speak Hindi. The language lives in `App`. The words are needed at the very bottom, in buttons and prices.',
    'So `lang` travels: `App`, `Layout`, `Page`, `Menu`, `Section`, `Dish`, `OrderButton`. Five of these seven components have no interest in it. They only carry it.',
    'On launch day, one of them drops it. The whole page is in Hindi, and the order button says "Order". TypeScript would have complained, but someone had given the prop a default.',
  ],
  observe: [
    'Press "हिन्दी" in the preview.',
    'Find the part that stays in English.',
    'Follow `lang` through the code, and find the component that drops it.',
  ],
  predict: {
    question: 'You can pass the missing prop, and it works. Why will this happen again?',
    options: [
      'Because every new layer must remember to pass on something it does not use.',
      'Because props are slow when there are many layers.',
      'Because strings should not be passed as props.',
    ],
    answer: 0,
    why: 'Each layer in the middle is a chance to forget. And each new shared value, such as the theme or the user, adds one more prop to all of them.',
  },
  discovery: [
    'This is called prop drilling. Context is the way out: a component high up offers a value, and any component below can read it, however deep it is.',
    'It works like the radio in a building. You do not carry the music from room to room. Someone broadcasts, and whoever wants to listen tunes in.',
    { code: `const LanguageContext = createContext<Lang | null>(null)\n\n// high up\n<LanguageContext value={lang}>{children}</LanguageContext>\n\n// anywhere below\nconst lang = useContext(LanguageContext)` },
    'A reader gets the value from the closest provider above it. When the value changes, React renders every reader, and only the readers.',
    'Wrap the reading in a small hook. It gives a good name, one place to change, and a clear error if someone forgets the provider.',
    { code: `function useLanguage() {\n  const lang = useContext(LanguageContext)\n  if (!lang) throw new Error('useLanguage needs a LanguageProvider')\n  return lang\n}` },
  ],
  visual: {
    kind: 'tree',
    nodes: [['LanguageProvider'], ['Layout', 'LanguageProvider'], ['Title', 'Layout'], ['Menu', 'Layout'], ['Dish', 'Menu'], ['Price', 'Dish'], ['OrderButton', 'Dish']],
    events: [
      { label: 'With props', state: 'LanguageProvider', renders: ['LanguageProvider', 'Layout', 'Title', 'Menu', 'Dish', 'Price', 'OrderButton'], note: 'The value must be handed through every layer, so every layer renders.' },
      { label: 'With context', state: 'LanguageProvider', renders: ['LanguageProvider', 'Title', 'OrderButton'], note: 'Only the readers. This works because the provider receives the rest as `children`, which stay the same elements.' },
    ],
  },
  challenge: 'Offer the language through context and read it where it is needed. `Menu` and `Dish` should not mention the language at all.',
  fix: [
    '`LanguageProvider` owns the language and offers it. `Title` and `OrderButton` read it with `useLanguage()`. The components between them have forgotten that languages exist.',
    'The provider takes `children`. That keeps the state out of `App`, and it means a language change does not render everything in between.',
  ],
  twist: {
    story: 'It is so pleasant that the team moves everything into one `AppContext`: language, user, theme, cart. Now each press on "Add" makes the whole site stutter. Why?',
    answer: [
      'Every reader of a context renders when its value changes. The cart changes all the time, and the title that only wants the language is in the same context, so it renders too.',
      { code: `<AppContext value={{ lang, user, theme, cart }}>   // a new object on every render` },
      'Split contexts by topic and by how often they change. Memoize object values. Offer the changing data and the functions that change it in two contexts, so that a button that only writes never renders.',
      'And for data that changes often and has many readers, context is the wrong tool. A store with selectors is chapter [[state-tools]].',
    ],
  },
  practices: {
    do: [
      'Use context for values that many components need and that rarely change: language, theme, signed-in user.',
      'Give each context a provider component and a hook.',
      'Place the provider as low as it can go.',
    ],
    avoid: [
      'Context to skip two layers. Props are clearer. Try composition first.',
      'One big context for the whole app.',
      'A default value that hides a missing provider.',
    ],
  },
  review: [
    'Props show where data comes from. Context hides it. Every component that reads a context can only live below its provider, which matters for reuse and tests.',
    'Before context, try to pass JSX down. If `App` creates the button and hands it to `Menu` as a prop, nothing needs to be drilled (chapter [[composition]]).',
    'Context moves a value through the tree. It does not manage state. The state is still in a `useState` or `useReducer` near the provider.',
    'In React 19 you can write `<LanguageContext value>` without `.Provider`, and read it with `use(LanguageContext)`, which may also stand after a condition.',
  ],
  questions: [
    { level: 'Core', q: 'What problem does context solve?', a: 'It lets a component offer a value to everything below it without passing props through each layer. It fits values that many distant components read, such as theme, language or the current user.' },
    { level: 'Core', q: 'What happens when the value of a context changes?', a: 'React renders every component that reads that context below the provider, even if a `memo` component stands between them. Change is detected with `Object.is`, so a new object on each render counts as a change.' },
    { level: 'Senior', q: 'How do you prevent unnecessary renders with context?', a: 'I split contexts by topic and by frequency of change, memoize object values, separate state from dispatch, and pass the tree as `children` so that it is not rendered by the provider. If many components read parts of fast-changing data, I use a store with selectors.' },
    { level: 'Senior', q: 'Is context a state management tool? Does it replace Redux?', a: 'It only transports a value. State still lives in a hook. Context has no selectors, so all readers render on each change, and it has no middleware or DevTools. It replaces Redux for slow global values, not for large state that changes often.' },
    { level: 'Senior', q: 'What would you try before introducing context for prop drilling?', a: 'Composition. I pass elements as `children` or props, so that the component with the data creates the element that needs it. I also ask whether the state could live lower. Context comes when many places at different depths need the value.' },
  ],
  practice: ['store', 'signals', 'react-cart'],
  docs: ['learn/passing-data-deeply-with-context', 'learn/scaling-up-with-reducer-and-context', 'reference/react/useContext'],
} satisfies ChapterBrief
