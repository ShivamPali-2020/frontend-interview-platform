import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 5,
  title: 'Click, and nothing happens',
  setting: 'The new "Add" button works perfectly. It just never tells the screen.',
  minutes: 12,
  concepts: ['Events', 'useState', 'What makes React render'],
  story: [
    'Until today every order was one lunch. Now offices want ten, and Dabba needs a cart. You start small: a button and a number.',
    'You write it as you would write any JavaScript: a variable, a click handler, `count = count + 1`. The console shows 1, 2, 3. The page shows 0.',
    'Kabir looks over your shoulder. "Maybe React is slow?" It is not slow. Nobody told it.',
  ],
  observe: [
    'Press "Add" three times.',
    'Read the console under the preview. The variable does change.',
    'Press "Change language". It uses real state, so React draws again. Look at the count.',
  ],
  predict: {
    question: 'After three clicks, "Change language" makes React draw the page again. Why is the count still 0, and not 3?',
    options: [
      'React remembers the old number and shows it.',
      'Drawing again means calling the function again, and its first line sets the count to 0.',
      'The clicks were lost, because the page was busy.',
    ],
    answer: 1,
    why: 'There are two problems, not one. Changing a variable does not make React draw. And when it draws, `let count = 0` runs again, like any local variable in any function.',
  },
  discovery: [
    'A component is a function. When the call ends, its local variables are gone. To remember something, you need a place outside the call. That is state.',
    { code: `const [count, setCount] = useState(0)\n\n// count      the value for this render\n// setCount   store a new value AND ask React to render again` },
    'Picture a waiter with a very short memory. Every time you call, a new one comes. State is the notepad on your table. `useState` reads the notepad. `setCount` writes on it and rings the bell for the next waiter.',
    'React keeps the notepad with the place of the component in the tree, not in the function. So two `<Counter />` elements have two separate counts.',
    'Events are the usual place to change state. You pass a function to `onClick`, and React calls it later. Pass it, do not call it.',
    { code: `<button onClick={add}>       // correct: "call this when clicked"\n<button onClick={add()}>     // wrong: called now, while drawing\n<button onClick={() => add(dish.id)}>   // correct, with an argument` },
  ],
  visual: {
    kind: 'steps',
    lanes: ['Local variable', 'State kept by React', 'Page'],
    frames: [
      { note: 'First render. Both start at 0.', at: [['let count = 0'], ['count: 0'], ['shows 0']] },
      { note: 'A click changes the local variable. React does not know, so the page stays.', at: [['!count = 1'], ['count: 0'], ['shows 0']] },
      { note: 'Something else causes a render. The function runs again, and the variable starts again at 0.', at: [['let count = 0'], ['count: 0'], ['!still 0']] },
      { note: '`setCount(1)` stores the value outside the function and asks for a render.', at: [[], ['+count: 1'], ['still 0']] },
      { note: 'React calls the component again. `useState` hands out 1, and the page follows.', at: [[], ['+count: 1'], ['+shows 1']] },
    ],
  },
  challenge: 'Make the count work with state. It must survive "Change language" as well.',
  fix: [
    '`let count = 0` became `const [count, setCount] = useState(0)`, and the handler calls `setCount(count + 1)`.',
    'Why `const`? Because within one render the value never changes. That sentence sounds harmless. In chapter [[snapshots]] it breaks the cart.',
  ],
  twist: {
    story: 'Every dish card can now be opened with a click, and has a heart button inside it. When you press the heart, the card opens too. Why, and what do you do?',
    answer: [
      'Events travel up. A click on the heart is also a click on the card around it, so both handlers run.',
      { code: `<button onClick={(event) => {\n  event.stopPropagation()\n  like(dish.id)\n}}>` },
      'It works, but look at the design first. A clickable card with buttons inside is hard to use with a keyboard and a screen reader. Making the dish title a real link, next to the heart, avoids the problem.',
    ],
  },
  practices: {
    do: [
      'Name handlers after the event, `handleSubmit`, and props after the meaning, `onOrder`.',
      'Change state in event handlers. You know exactly why it happened.',
      'Use a `<button>` for actions. It brings keyboard, focus and roles for free.',
    ],
    avoid: [
      '`onClick` on a `div`.',
      'Calling a setter during render without a condition. It never stops.',
      'State for something you can calculate. That is chapter [[derived]].',
    ],
  },
  review: [
    'Does everything that changes belong in state? No. Only what the screen must react to. A timer id belongs in a ref (chapter [[refs]]).',
    'State is private to one component instance. If two components need it, it must live higher up (chapter [[lifting]]).',
    'Hooks are called in the same order on every render, at the top level. React finds your state by that order.',
  ],
  questions: [
    { level: 'Core', q: 'Why does changing a local variable not update the screen?', a: 'React does not watch variables. Only a state change, or a parent or context that renders, starts a render. And the variable would not survive, because the function runs again from the top and creates it again.' },
    { level: 'Core', q: 'What is the difference between `onClick={save}` and `onClick={save()}`?', a: 'The first passes the function, and React calls it on click. The second calls it during every render and passes its return value. If it sets state, that causes an endless render loop.' },
    { level: 'Senior', q: 'Where does React store the state of a function component?', a: 'In its internal tree, on the fiber that belongs to that position. The hooks of a component form a list there, and each hook call takes the next entry. So hooks must run in the same order on every render, and two instances have separate state.' },
    { level: 'Senior', q: 'What causes a component to render?', a: 'Its own state changes, its parent renders, or a context it reads changes. A hook such as `useSyncExternalStore` works through the same path. Changed props alone are not a trigger. New props arrive because the parent rendered.' },
    { level: 'Senior', q: 'How do React events differ from native events?', a: 'React attaches one listener per event type at the root and dispatches to your handlers, with an event object that behaves the same across browsers. The native event is at `event.nativeEvent`. Some differ: React `onChange` fires on every keystroke. `stopPropagation` works inside the React tree, and events travel through portals to the React parent.' },
  ],
  practice: ['use-state', 'pubsub'],
  docs: ['learn/state-a-components-memory', 'learn/responding-to-events', 'reference/react/useState'],
} satisfies ChapterBrief
