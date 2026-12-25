import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 1,
  title: 'One letter redraws the whole menu',
  setting: 'You type "ring the bell" into the delivery note. The bell arrives four seconds later.',
  minutes: 15,
  concepts: ['Re-rendering', 'Moving state down', 'Children as props'],
  story: [
    'The menu now has hundreds of dishes, each with a photo, a price and a rating. It loads well.',
    'Then you add a small field at the top: a note for the rider. On your laptop it is fine. On Meera\'s three-year-old phone, each letter appears late, as if typed through honey.',
    'The field has nothing to do with the menu. So why does the menu care?',
  ],
  observe: [
    'Type a few words quickly into "Note for the rider".',
    'Read the console. Count how often the menu renders.',
    'Find the state for the note. Which component owns it, and what else does that component draw?',
  ],
  predict: {
    question: 'The menu gets no props and does not use the note. Why does it render on every letter?',
    options: [
      'Because React compares the whole page to find what changed.',
      'Because its parent renders, and by default a parent renders all its children.',
      'Because the menu is in the same file.',
    ],
    answer: 1,
    why: 'State changed in `App`, so `App` runs again. It creates a new `<Menu />` element, and React follows it down. It does not check first whether the menu needs it.',
  },
  discovery: [
    'Two words that people mix up: rendering is calling your function. Committing is changing the page. React renders the menu, compares, finds no difference, and changes nothing. The page is not touched, but the calculation was done.',
    'Usually this is so fast that nobody notices. It becomes a problem when much is drawn, or when it happens often, as with typing, scrolling and dragging.',
    'The first cure is not a tool. It is a question: does the state live in the right place? A light switch belongs in its room. If it hangs at the front door, everybody hears the click.',
    { code: `// before: App owns the note, so App and everything below it renders\n// after:  only the field renders\nfunction NoteField() {\n  const [note, setNote] = useState('')\n  return <input value={note} onChange={(e) => setNote(e.target.value)} />\n}` },
    'The second cure is for state that must wrap other things. Take them in as `children`. They were created by the parent, which did not render, so they are the same elements as before, and React skips them.',
    { code: `<ColorPicker>     // owns state, renders often\n  <Menu />        // created outside, stays the same\n</ColorPicker>` },
  ],
  visual: {
    kind: 'tree',
    nodes: [['App'], ['NoteField', 'App'], ['Menu', 'App'], ['Dish 1', 'Menu'], ['Dish 2', 'Menu'], ['Dish 500', 'Menu']],
    events: [
      { label: 'State in App', state: 'App', renders: ['App', 'NoteField', 'Menu', 'Dish 1', 'Dish 2', 'Dish 500'], note: 'One letter, and all of them run.' },
      { label: 'State in NoteField', state: 'NoteField', renders: ['NoteField'], note: 'One letter, one small component. No `memo`, no library.' },
    ],
  },
  challenge: 'Typing a note must not render the menu any more. You need no `memo` for that.',
  fix: [
    'The note moved into `NoteField`, the only component that shows it. `App` has no state left and never renders again.',
    'This is lifting state up in reverse. Chapter [[lifting]] said: as high as necessary. The other half of the sentence is: as low as possible.',
  ],
  twist: {
    story: 'Now the note must be sent with the order. The order button is in another corner of the page. Does the state have to go back up to `App`, with all the slowness?',
    answer: [
      'Not necessarily. Does the button need every letter, or only the final text? If only the final text, wrap both in one form. The input keeps its own text, and the handler reads it on submit.',
      { code: `<form onSubmit={(e) => placeOrder(new FormData(e.currentTarget))}>\n  <input name="note" />\n  {children}\n</form>` },
      'If something really must react to each letter, lift the state and protect the menu with `memo`. Chapter [[memo]] shows how.',
    ],
  },
  practices: {
    do: [
      'Measure with the React DevTools Profiler. Switch on "Record why each component rendered".',
      'Keep state that changes often close to where it is used.',
      'Pass slow parts as `children` through components that render often.',
    ],
    avoid: [
      'Fear of every render. Most cost less than a millisecond.',
      'Starting with `memo` before looking at where the state lives.',
      'Judging speed on a fast laptop in development mode. Test the production build on a slow phone.',
    ],
  },
  review: [
    'Order of cures: move state down, pass `children`, then `memo`, then draw less, for example with a virtual list.',
    'A slow render has two factors: how often and how long. 500 dishes that are drawn once may still be too much. Then a virtual list helps, and moving state does not.',
    'The React Compiler memoizes components for you and removes much of this problem. State in the wrong place still makes code harder to follow.',
  ],
  questions: [
    { level: 'Core', q: 'Does a render always change the DOM?', a: 'No. Rendering calls the component and creates a new description. React compares it with the last one and commits only the differences. A component can render a hundred times without one DOM change. The calculation still takes time.' },
    { level: 'Core', q: 'Why does a child render when its props did not change?', a: 'Because its parent rendered, and React renders the subtree by default. It skips a child only if the element is the same object as before, or if the child is wrapped in `memo` and its props are equal.' },
    { level: 'Senior', q: 'Typing in an input is slow on a large page. How do you approach it?', a: 'I record a profile in a production build with CPU throttling. I look at what renders per keystroke and why. Then I move the state down or pass heavy parts as children, memoize expensive components, defer the heavy update, or draw fewer rows. I measure again after each step.' },
    { level: 'Senior', q: 'Why does passing a component as `children` prevent it from rendering?', a: 'The element is created by the outer parent. When the wrapper changes its own state, its `children` prop is still the same object. React sees the identical element and skips that subtree, unless its own state or context changed.' },
    { level: 'Senior', q: 'What are the render phase and the commit phase?', a: 'In the render phase React calls components and compares trees. It is pure and can be paused, repeated or dropped. In the commit phase React applies the changes to the DOM, sets refs and runs layout effects. It runs in one go. Effects follow after paint.' },
  ],
  practice: ['virtual-list', 'react-table', 'mini-react'],
  docs: ['learn/render-and-commit', 'learn/understanding-your-ui-as-a-tree', 'reference/react/Profiler'],
} satisfies ChapterBrief
