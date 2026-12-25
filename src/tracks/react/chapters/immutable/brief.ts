import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 7,
  title: 'The change React ignored',
  setting: 'The plus button changes the cart. The bill is right. The screen disagrees.',
  minutes: 13,
  concepts: ['Immutable updates', 'Arrays and objects in state', 'Identity'],
  story: [
    'The cart is now a list of dishes, each with a quantity and an address label. Plus and minus buttons sit next to each one.',
    'Kabir writes the obvious line: find the item, `item.quantity++`, and set the state. Nothing moves on the screen.',
    'Then someone opens the coupon box, and suddenly all the missing clicks appear at once. The customer has pressed plus nine times by then.',
  ],
  observe: [
    'Press + on the rajma chawal a few times. The console shows that the number changes.',
    'Now press "Show coupon box". Look at the quantity.',
  ],
  predict: {
    question: 'The handler does call `setCart(cart)`. Why does React not draw?',
    options: [
      'It compares the old and the new cart, and they are the same array.',
      'It only draws when the number of items changes.',
      'It would draw, but only after a delay.',
    ],
    answer: 0,
    why: 'React compares with `Object.is`: is this the same thing as before? You changed the inside of the array, but it is still the same array. To React, nothing happened.',
  },
  discovery: [
    'React does not look inside your objects. That would be slow, and it could never be sure. It asks one cheap question: is this a different object?',
    'Think of a shop window. The photographer takes a new picture only when a new window display is delivered. If you sneak in and swap a shoe, no picture is taken.',
    'So treat state as read-only. To change something, deliver a new object that contains the change, and reuse everything that did not change.',
    { code: `// change one item\nsetCart(cart.map((item) =>\n  item.id === id ? { ...item, quantity: item.quantity + 1 } : item,\n))\n\n// add          [...cart, newItem]\n// remove       cart.filter((item) => item.id !== id)\n// sort         cart.toSorted(byPrice)\n// one field    { ...order, city: 'Pune' }` },
    'Only the changed item is new. The other items are the same objects as before. That is cheap, and later it lets React skip the rows that did not change.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Before', 'After the click', 'React asks: same object?'],
    frames: [
      { note: 'The cart is one array, with two items inside.', at: [['cart #1', 'rajma #2: 1', 'thali #3: 1'], [], []] },
      { note: 'Changing in place: the item changes, but the array is still cart #1.', at: [['rajma #2: 1', 'thali #3: 1'], ['cart #1', '!rajma #2 is now 2'], ['!same array, skip']] },
      { note: 'Copying the path: a new array and a new rajma item. The thali is reused.', at: [['cart #1', 'rajma #2: 1'], ['+cart #4', '+rajma #5: 2', 'thali #3: 1'], ['+different array, render']] },
      { note: 'Bonus: the old cart still exists, untouched. Undo is now almost free.', at: [['cart #1', 'rajma #2: 1'], ['+cart #4', '+rajma #5: 2', 'thali #3: 1'], ['+keep cart #1 for undo']] },
    ],
  },
  challenge: 'Make + work without changing any existing object. Then make "Send to office" work: it changes a nested address, and it has the same problem.',
  fix: [
    'Both handlers now build new objects along the path of the change, and nothing else.',
    { code: `setCart(cart.map((item) =>\n  item.id === id\n    ? { ...item, address: { ...item.address, label: 'Office' } }\n    : item,\n))` },
    'Three levels, three copies: the array, the item, the address. The spread copies one level only. If you forget the address, the old cart changes too.',
  ],
  twist: {
    story: 'The order object grows: customer, addresses, items, options. Updates now need five spreads, and people make mistakes. What are your options?',
    answer: [
      'First ask whether the state is too deep. A flat shape, with items by id, makes most updates one level deep.',
      'If it must be deep, use a small library, Immer. You write `draft.items[2].quantity++`, and it produces the new objects for you. Redux Toolkit has it built in.',
      '`structuredClone(state)` works, but it copies everything. Every object is new, so nothing can be skipped, and it cannot clone functions. It is rarely the right tool here.',
    ],
  },
  practices: {
    do: [
      'Copy the path from the root to the change. Reuse the rest.',
      'Prefer `map`, `filter`, `toSorted`, `toSpliced` and `with`.',
      'Keep state flat.',
    ],
    avoid: [
      '`push`, `splice`, `sort`, `reverse` and `item.x = …` on anything from state.',
      'Setting state to the same object and hoping.',
      'Deep cloning as a habit.',
    ],
  },
  review: [
    'Changing in place sometimes seems to work, because something else renders at the same time. Such bugs appear months later, when a colleague adds `memo`.',
    'Immutable data makes "did it change?" a single comparison. `memo`, `useMemo`, effects and store selectors all depend on it.',
    'The cost is some copying. For a list of thousands that changes sixty times a second, measure, and consider a different structure.',
  ],
  questions: [
    { level: 'Core', q: 'Why must you not mutate state in React?', a: 'React decides with `Object.is` whether state changed. If I mutate and set the same reference, it skips the render. Mutation also breaks `memo`, effects and undo, and it changes the snapshot that older handlers still use.' },
    { level: 'Core', q: 'How do you update one item in an array of objects in state?', a: 'With `map`: return a new object for the matching id, and the same object for all others. That gives a new array and one new item, and keeps the identity of the rest.' },
    { level: 'Senior', q: 'Is the spread operator a deep copy? What can go wrong?', a: 'It copies one level. Nested objects are shared with the original. If I spread the item and then change `item.address.city`, I change the old state as well. I need to copy each level on the path of the change.' },
    { level: 'Senior', q: 'What is structural sharing, and why does it matter?', a: 'The new state reuses all parts that did not change and creates only the path to the change. Updates stay cheap in memory, and `===` shows exactly which parts changed. Memoized rows and selectors can skip work.' },
    { level: 'Senior', q: 'How does Immer work, and when would you use it?', a: 'It gives your function a Proxy draft, records the writes, and creates a new object that shares the untouched parts. I use it for deep state and with Redux Toolkit. For flat state, spreads are clear enough, and I avoid the extra library.' },
  ],
  practice: ['undo-history', 'redux-tools', 'deep-clone', 'react-cart'],
  docs: ['learn/updating-objects-in-state', 'learn/updating-arrays-in-state'],
} satisfies ChapterBrief
