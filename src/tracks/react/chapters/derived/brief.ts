import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 2,
  order: 1,
  title: 'Two numbers that disagree',
  setting: 'The cart is empty and the bill says ₹180. A customer asks what exactly they are paying for.',
  minutes: 13,
  concepts: ['State structure', 'Derived values', 'One source of truth'],
  story: [
    'Dabba grows to five people, and the cart gets a real bill. You store the items, and next to them the total. Adding a dish changes both.',
    'A week later a teammate writes the "Remove" button. It removes the item. Nobody told them about the total.',
    'Support forwards a screenshot: empty cart, ₹180 to pay. There is a second complaint too. The details box says "1 in the cart" when there are clearly three.',
  ],
  observe: [
    'Press "Details" on the rajma chawal, then press + twice. Compare the list with the details box.',
    'Remove both dishes. Read the total.',
  ],
  predict: {
    question: 'You could fix the remove button in one line. What would you do instead?',
    options: [
      'Add an effect that recalculates the total whenever the items change.',
      'Stop storing the total, and calculate it from the items while rendering.',
      'Write a helper that updates items and total together, and ask everyone to use it.',
    ],
    answer: 1,
    why: 'The total is not a fact of its own. It follows from the items. If you never store it, no button in the future can forget it. An effect would also work in the end, but it renders once with the wrong number first.',
  },
  discovery: [
    'State should hold the smallest set of facts from which you can work out everything else. If you can calculate it, it is not state.',
    'It is like a receipt. You keep the list of dishes. Nobody keeps a second paper with only the sum and updates both by hand.',
    { code: `const [items, setItems] = useState(start)\nconst total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)\nconst isEmpty = items.length === 0` },
    'The details box has the same illness in another form. It stored a copy of the dish. The original moved on, and the copy did not. Store the id, and look the dish up.',
    { code: `const [selectedId, setSelectedId] = useState<string>()\nconst selected = items.find((i) => i.id === selectedId)` },
    'Three questions find most mistakes. Can I calculate it from props or other state? Is the same fact stored somewhere else? Can two of my states contradict each other, like `isLoading` and `isDone` both true?',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Stored', 'Calculated', 'Screen'],
    frames: [
      { note: 'Items and total are both stored. For now they agree.', at: [['items: thali', 'total: 180'], [], ['1 dish, ₹180']] },
      { note: '"Remove" changes one of them. The other still tells the old story.', at: [['items: none', '!total: 180'], [], ['!0 dishes, ₹180']] },
      { note: 'Now only the items are stored. The total is worked out in every render.', at: [['items: thali'], ['total = 180'], ['1 dish, ₹180']] },
      { note: 'Remove the dish, and the total cannot be wrong. There is nothing to forget.', at: [['items: none'], ['total = 0'], ['+0 dishes, ₹0']] },
    ],
  },
  challenge: 'Remove two of the three states: calculate the total, and store only the id of the selected dish. Both bugs should disappear without touching the remove handler.',
  fix: [
    'The handlers became shorter. Each one changes the items and nothing else.',
    'If the selected dish is removed, `find` gives `undefined`, and the details box closes by itself. With the stored copy, someone would have had to remember that too.',
  ],
  twist: {
    story: 'A reviewer worries: "You add up the whole cart on every render. Is that not slow?" The cart usually has four items, but the admin report has 50,000. What do you answer?',
    answer: [
      'For four items it takes less than a microsecond, far less than React needs for one `li`. Measure before you worry.',
      'For 50,000 rows, keep the calculation and cache it: `useMemo(() => sum(rows), [rows])`. That is still one source of truth. A cache can be thrown away at any time, a second state cannot.',
      'If you use the React Compiler, it adds such caching for you.',
    ],
  },
  practices: {
    do: [
      'Store facts, calculate the rest.',
      'Store an id, not a copy of the object.',
      'Join states that always change together, and split those that do not.',
    ],
    avoid: [
      'Copying props into state with `useState(props.value)`. It reads the prop once and ignores later changes.',
      'Effects that keep two states in step.',
      'Pairs of booleans that must not both be true.',
    ],
  },
  review: [
    'Sometimes a copy is right: a form that edits a saved address needs a draft, because the two are meant to differ until you press save. Name it so, `draftAddress`, and reset it with a `key`.',
    'An `initialValue` prop is honest about being read once. A `value` prop promises to stay in step.',
    'The same rule holds beyond React. A cached total in a database needs a plan for staying correct.',
  ],
  questions: [
    { level: 'Core', q: 'What is derived state, and how should you handle it?', a: 'A value that can be calculated from props or other state, such as a total or a filtered list. I calculate it during render, and store nothing extra. If it is slow, I cache it with `useMemo`. Then it can never be out of step.' },
    { level: 'Core', q: 'Why is `useState(props.email)` often a bug?', a: 'The initial value is used only on the first render. If the parent passes another email later, the state keeps the old one. I use the prop directly, or treat the state as a draft and reset it with a `key`.' },
    { level: 'Senior', q: 'How do you structure the state of a complex screen?', a: 'I list the facts that change on their own, remove what can be calculated, store ids and not copies, make contradictory combinations impossible with one status, and keep it flat. Then I place each piece as low as possible, near what uses it.' },
    { level: 'Senior', q: 'Why not use an effect to keep the total in step with the items?', a: 'The component first renders with the old total, then the effect sets state and it renders again. That is slower, shows a wrong value for a moment, and hides the data flow. A calculation in render has none of these problems.' },
    { level: 'Senior', q: 'When is it right to duplicate state?', a: 'When the copy has its own life. A draft in an edit form, an optimistic value before the server answers, or a local input value that is sent on after a delay. I name it accordingly and decide clearly when it is reset or merged.' },
  ],
  practice: ['react-cart', 'react-search', 'signals'],
  docs: ['learn/choosing-the-state-structure'],
} satisfies ChapterBrief
