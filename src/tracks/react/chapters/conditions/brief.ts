import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 3,
  title: 'Sold out, but still on sale',
  setting: 'The biryani is gone. The website shows a lonely zero and keeps taking orders.',
  minutes: 10,
  concepts: ['Conditional rendering', 'Loading, empty and error screens'],
  story: [
    'The kitchen cooks twenty portions of each dish. The app shows how many are left, so people hurry a little.',
    'At 10:12 the biryani sells out. A strange `0` appears next to its name, the order button still works, and eleven people pay for food that does not exist.',
    'Meera spends the lunch break on the phone, apologising. "Can the button not just know?"',
  ],
  observe: [
    'Look at the veg biryani in the preview. Its stock is 0.',
    'Order one anyway and read the message.',
    'Find the line in the code that prints the zero.',
  ],
  predict: {
    question: 'The code says `{dish.stock && <span>…left</span>}`. The stock is 0. Why does a zero appear on the page?',
    options: [
      'React draws `false` as 0.',
      '`0 && …` gives 0, not false, and React prints numbers.',
      'The span is there but empty.',
    ],
    answer: 1,
    why: '`&&` returns its left side when that side is falsy. React draws nothing for `false`, `null`, `undefined` and `true`. But 0 is a number, and numbers are content.',
  },
  discovery: [
    'React has no special syntax for conditions. You decide with JavaScript what to return. Three tools cover almost everything.',
    { code: `// 1. Leave early: a different screen\nif (!dish.stock) return <SoldOut dish={dish} />\n\n// 2. One of two\n{isOpen ? <OrderButton /> : <OpensAt time="8:00" />}\n\n// 3. Something or nothing\n{dish.stock > 0 && <span>{dish.stock} left</span>}` },
    'For `&&`, make the left side a real yes or no: `stock > 0`, not `stock`. Then the zero can never leak.',
    'Which one to choose? Read it aloud. "If it is sold out, this is a different card" is an early return. "Either a button or a label" is a ternary. "Maybe a badge" is `&&`.',
    'There is a deeper habit behind this. Beginners draw the good case and patch the rest. Before you write a screen, list every situation it can be in: loading, failed, empty, partly full, full. Each one deserves a decision.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Value on the left', 'What && returns', 'What React draws'],
    frames: [
      { note: 'Stock is 3. The left side is truthy, so `&&` returns the right side.', at: [['stock = 3'], ['<span>3 left</span>'], ['+3 left']] },
      { note: 'Stock is 0. The left side is falsy, so `&&` returns it unchanged. React prints it.', at: [['stock = 0'], ['!0'], ['!a lonely 0']] },
      { note: 'With a comparison the left side is a boolean. React draws nothing for `false`.', at: [['stock > 0'], ['false'], ['+nothing']] },
    ],
  },
  challenge: 'When a dish has no stock, show a "Sold out" label and no order button. The stray zero must go. The other dishes stay as they are.',
  fix: [
    'Sold out turned out to be a different card, not a detail of the normal one. So it leaves early.',
    { code: `if (dish.stock === 0) {\n  return (\n    <li>\n      <h3>{dish.name}</h3>\n      <span className="badge off">Sold out</span>\n    </li>\n  )\n}` },
    'The rest of the component can now assume there is stock. Every early return removes one worry from the lines below it.',
  ],
  twist: {
    story: 'Zoya, the designer, wants the sold-out card to stay in place while people write a note on it. A teammate hides the note field with a condition, and people complain that their text disappears when stock returns. What is the difference between not rendering and hiding?',
    answer: [
      'When a condition removes a component, React unmounts it: its state, its text and its focus are gone. When it returns, it starts from zero.',
      'If the state must survive, keep it somewhere that stays: in the parent, or hide the element with the `hidden` attribute instead of removing it. Hidden parts still cost memory and still run effects, so use this on purpose. React 19.2 also has `<Activity mode="hidden">`, which keeps the state but stops the effects.',
    ],
  },
  practices: {
    do: [
      'List the situations first: loading, error, empty, full. Then write one return for each.',
      'Put a real boolean on the left of `&&`.',
      'Keep one condition per place. Name long ones: `const canOrder = isOpen && stock > 0`.',
    ],
    avoid: [
      'Ternaries inside ternaries.',
      'An empty screen with no words. "No dishes today" tells people it is not broken.',
      'Only disabling the button. The server must refuse too, because the last portion can go while someone reads.',
    ],
  },
  review: [
    'Five booleans such as `isLoading`, `isError` and `isEmpty` allow 32 combinations, and most make no sense. One `status` value allows five. Chapters [[derived]] and [[typescript]] build on this.',
    'A screen without an empty state and an error state is not finished. Reviewers at senior level look for these first.',
    'Conditions at the top of a component must not skip hooks. Call hooks first, then return early.',
  ],
  questions: [
    { level: 'Core', q: 'Why can `items.length && <List />` show a 0 on the page?', a: '`&&` returns the left value when it is falsy. That value is the number 0, and React renders numbers. Use `items.length > 0 && …` or a ternary with `null`.' },
    { level: 'Core', q: 'Which values does React render as nothing?', a: '`null`, `undefined`, `true` and `false`. Numbers, including 0 and `NaN`, and strings are rendered. An empty string renders nothing visible.' },
    { level: 'Senior', q: 'What is the difference between removing a component with a condition and hiding it with CSS?', a: 'Removing unmounts it: state is lost, cleanup runs, and it costs nothing while away. Hiding keeps state, DOM and effects alive. I remove by default and hide when quick return or kept state matters, such as tabs with half-filled forms.' },
    { level: 'Senior', q: 'Why can you not call a hook after an early return?', a: 'React matches hooks to their state by call order. If a render returns before a hook, the following hooks shift and get the wrong state. So hooks run at the top level, before any return, on every render.' },
    { level: 'Senior', q: 'How do you design the states of a screen that loads data?', a: 'I model one status instead of several booleans, and design loading, error with retry, empty, and success. I also think about reloading while old data is visible, and about a partial failure, so one broken widget does not take the page down.' },
  ],
  practice: ['react-login', 'react-search'],
  docs: ['learn/conditional-rendering', 'reference/react/Activity'],
} satisfies ChapterBrief
