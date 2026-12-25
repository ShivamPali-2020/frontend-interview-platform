import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 19,
  title: 'The memo that remembers nothing',
  setting: 'Somebody wrapped every dish in memo. It is exactly as slow as before, plus one comparison.',
  minutes: 16,
  concepts: ['memo', 'useMemo', 'useCallback', 'Stable references'],
  story: [
    'This time the state cannot move down. Each dish shows how often it is in the cart, and the cart lives above the menu. One click on "Add", and all three hundred dishes render.',
    'A teammate knows the answer: `memo`. It is in every blog post. They wrap `Dish`, open a pull request called "Performance", and get three thumbs up.',
    'You open the console. Three hundred dishes render on every click. The pull request changed nothing.',
  ],
  observe: [
    'Press "Add" on one dish and read the console.',
    'All dishes render, although `Dish` is wrapped in `memo`.',
    'Look at the props each dish receives. Which of them are created during render?',
  ],
  predict: {
    question: '`memo` skips a component if its props are equal. Which props are never equal here?',
    options: [
      '`dish` and `quantity`',
      '`onAdd` and `labels`, because they are created anew in every render',
      'None. `memo` is simply unreliable.',
    ],
    answer: 1,
    why: '`memo` asks for each prop: is it the same thing as last time? A number is. But `() => add(dish.id)` and `{ add: \'Add\' }` are new things each time, even if they look the same.',
  },
  discovery: [
    'In JavaScript, `{} === {}` is false. Two cups of tea can be identical and are still two cups. `memo` only notices whether you hand it the same cup.',
    'So `memo` is a deal with two sides. The child promises to skip. The parent promises to pass the same references as long as nothing changed.',
    { code: `const add = useCallback((id: string) => {\n  setCart((cart) => ({ ...cart, [id]: (cart[id] ?? 0) + 1 }))\n}, [])                                  // same function every time\n\nconst labels = useMemo(() => ({ add: 'Add' }), [])   // same object` },
    '`useCallback` keeps a function, `useMemo` keeps a value, `memo` keeps the result of a component. All three compare references and nothing else.',
    'Note the updater function in `setCart`. Without it, `add` would need `cart` as a dependency, would be new after each click, and the deal would be broken again.',
    'An even simpler way for constants: move them out of the component. An object at the top of the file is created once.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['Menu'], ['Dish rajma', 'Menu'], ['Dish thali', 'Menu'], ['Dish biryani', 'Menu'], ['Dish curd rice', 'Menu']],
    events: [
      { label: 'memo + new function', state: 'Menu', renders: ['Menu', 'Dish rajma', 'Dish thali', 'Dish biryani', 'Dish curd rice'], note: 'Each dish compares its props, finds a new `onAdd`, and renders. Slower than without `memo`.' },
      { label: 'memo + stable props', state: 'Menu', renders: ['Menu', 'Dish thali'], note: 'You added a thali. Only its `quantity` changed, so only that one renders.' },
    ],
  },
  challenge: 'After "Add", only the dish whose number changed may render.',
  fix: [
    '`Dish` receives `onAdd={add}`, one function for all dishes, and calls it with its own id. The labels moved out of the component.',
    'Three small changes, and all three are needed. Undo one of them in the lab and watch the console: everything is back.',
  ],
  twist: {
    story: 'Encouraged by the success, the team decides: "From now on we wrap everything in `memo`, `useMemo` and `useCallback`." You are asked to approve the rule. What do you say?',
    answer: [
      'No. Each one costs memory, a comparison, and above all reading time. And one unstable prop, such as `children`, makes it useless without any warning.',
      'Use them in three cases: a component is slow and renders often with equal props, a value is slow to calculate, or a reference is a dependency of an effect or of another memo.',
      'If the project can use the React Compiler, switch it on. It adds this memoization at build time, more precisely than people do. Then you write plain code and use `useMemo` only for the exceptions.',
    ],
  },
  practices: {
    do: [
      'Measure first, then memoize the one component that matters.',
      'Use updater functions, so that callbacks need no changing dependencies.',
      'Move constants out of components.',
    ],
    avoid: [
      '`memo` around components that receive new `children`, objects or functions each time.',
      '`useMemo` for cheap work such as adding two numbers.',
      '`useMemo` as a guarantee. React may forget the value. The code must still be correct without it.',
    ],
  },
  review: [
    'Changing the shape of the props often beats memoizing them. Pass `price` and not `{ price }`. Pass an id and one shared handler.',
    '`memo` does not stop renders from the component\'s own state or from context.',
    'A custom comparison function as second argument of `memo` is risky. Forget one prop, and the component shows old data or calls an old function.',
  ],
  questions: [
    { level: 'Core', q: 'What is the difference between `memo`, `useMemo` and `useCallback`?', a: '`memo` wraps a component and skips rendering when its props are equal. `useMemo` caches a calculated value between renders. `useCallback` caches a function, which is the same as `useMemo` returning that function. All compare references with `Object.is`.' },
    { level: 'Core', q: 'Why can a component wrapped in `memo` still render every time?', a: 'Because a prop is a new reference on each render: an inline function, object, array or JSX children. It also renders when its own state or a context it reads changes.' },
    { level: 'Senior', q: 'When is `useCallback` useless?', a: 'When nobody compares the function. If it goes to a plain `<button>` or to a component without `memo`, and is not a dependency, it only adds cost. It is also useless if its dependencies change on every render.' },
    { level: 'Senior', q: 'What does the React Compiler do, and what does it not do?', a: 'It analyses components at build time and adds fine-grained memoization of values, functions and JSX. It relies on the rules of React, so impure components are skipped. It does not fix state in the wrong place, large lists, slow requests or context with many readers.' },
    { level: 'Senior', q: 'How would you make one row of a large table update without rendering the others?', a: 'Memoized rows with primitive props, one stable handler that takes the row id, and immutable updates so unchanged rows keep their reference. Or each row subscribes to its own part of a store. For thousands of rows I also draw only the visible ones.' },
  ],
  practice: ['react-table', 'lru-cache', 'signals'],
  docs: ['reference/react/memo', 'reference/react/useMemo', 'reference/react/useCallback', 'learn/react-compiler/introduction'],
} satisfies ChapterBrief
