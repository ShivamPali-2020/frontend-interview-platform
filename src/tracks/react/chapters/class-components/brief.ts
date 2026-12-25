import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 11,
  title: 'The countdown from 2017',
  setting: 'Mumbai takes orders 45 minutes longer than Pune. The page gives everybody the same time.',
  minutes: 18,
  concepts: ['Class components', 'Lifecycle methods', 'this', 'Migration'],
  story: [
    'Pune takes orders until 10:30, and Mumbai until 11:15. The page has a countdown, so that people know how much time is left.',
    'Kabir copied it from a blog post, long before you came. It is a class, it was written in 2017, and it has worked every day. So nobody has ever looked inside.',
    'Now people from Mumbai write angry messages. They open the page, choose their city, and read "Mumbai: 14 minutes left". They hurry, they choose badly, and then their neighbour orders half an hour later. "Your clock is lying," writes one of them. "It knows my city. It even says so."',
  ],
  observe: [
    'Read the time for Pune, and then choose Mumbai.',
    'Compare the console with the page. Which city is the countdown connected to?',
    'Hide the countdown while Mumbai is chosen, and show it again. What is different now?',
  ],
  predict: {
    question: 'After you choose Mumbai, the name is right and the time is wrong. Why only the time?',
    options: [
      '`this.props` still has the old city, because a class keeps its first props.',
      'The name is read at every render. The countdown was started once, at the mount.',
      '`setState` is slower in a class, so the time follows a little later.',
    ],
    answer: 1,
    why: 'A class gets new props like a function, and `render()` runs again, so the name is right. But `componentDidMount` runs only once in the life of the component, and that is where the city of the countdown was decided.',
  },
  discovery: [
    'Go through the class and ask of each method: when does it run?',
    { list: ['`render` runs at every update, so it shows the new name.', '`componentDidMount` runs once. It connects to the city of that moment.', '`componentWillUnmount` runs once, at the end.', 'Nobody is responsible for the time in between.'] },
    'The author of the blog post had one city and never thought of a second one. That is typical. A class makes you think in moments, and the moment "the props have changed" is easily forgotten, because nothing breaks at first.',
    'That is why hiding and showing the countdown helps: it is a new mount, and `componentDidMount` runs again.',
  ],
  visual: {
    kind: 'folders',
    words: ['piece', 'place'],
    task: 'The line to the kitchen gets a second address',
    changed: ['open the line', 'move the line', 'close the line'],
    layouts: [
      { label: 'A class: by moment', note: 'And between them stands the code for the title, which has nothing to do with it.', paths: ['componentDidMount/open the line', 'componentDidMount/set the title', 'componentDidUpdate/move the line', 'componentDidUpdate/change the title', 'componentWillUnmount/close the line', 'componentWillUnmount/give the title back'] },
      { label: 'Hooks: by topic', note: 'Everything about the line stands together. You can even move it into a Hook of its own.', paths: ['an effect for the line/open the line', 'an effect for the line/move the line', 'an effect for the line/close the line', 'an effect for the title/set the title', 'an effect for the title/change the title', 'an effect for the title/give the title back'] },
    ],
  },
  challenge: 'After every change of the city, the countdown must show the time of that city, and only that city may be connected. You can add what is missing, or translate the class into a function. The second one is the better exercise.',
  fix: [
    'If you stay with the class, one method is missing:',
    { code: `componentDidUpdate(before: Props) {\n  if (before.city !== this.props.city) {\n    this.stop?.()\n    this.stop = watch(this.props.city, (left) => this.setState({ left }))\n  }\n}` },
    'That is a correct repair, and in a hurry it is the right one. But now the same start stands in the class twice, and the next person has to change both.',
    'As a function, the whole countdown becomes this:',
    { code: `export function Countdown({ city }: { city: string }) {\n  const [left, setLeft] = useState<number>()\n  useEffect(() => watch(city, setLeft), [city])\n  …\n}` },
    'Three methods and a field have become one line. `watch` returns the function that stops it, so the effect can return it directly. And "the city has changed" needs no code of its own, because it is only a stop and a start.',
  ],
  twist: {
    story: 'There is a second old class on the page. After ten seconds without a click it says: "Are you still there? Mumbai is waiting." You translate it carefully. Now it sometimes names the city that was chosen ten seconds ago. In the class it was always the current one. Did you make a mistake?',
    answer: [
      'You translated the words, but the two kinds remember differently. `this.props.city` is read when the timer fires, so it is the newest city. In a function, `city` belongs to the render in which the timer was started.',
      'For "You have ordered Rajma" the function is right, because that is about the moment of the click. For "Are you still there?" the newest value is right.',
      { code: `const onQuiet = useEffectEvent(() => ask(\`Are you still there? \${city} is waiting.\`))\n\nuseEffect(() => {\n  const timer = setTimeout(() => onQuiet(), 10_000)\n  return () => clearTimeout(timer)\n}, [])` },
      'The Effect Event says it openly: this reads the newest values. In the class, it happened by accident, and nobody could see whether it was meant that way.',
    ],
  },
  practices: {
    do: [
      'Read an old class by moments: what starts in `componentDidMount`, and who stops it?',
      'Write a test before you translate. It tells you whether the new one does the same.',
      'Translate one thing into one effect, and not one method into one effect.',
    ],
    avoid: [
      'New class components, except for an error boundary.',
      'A big rewrite of everything that works. It costs weeks, and no customer notices it.',
      'Methods whose name begins with `UNSAFE_`. React can call them more than once, or without showing the result.',
    ],
  },
  review: [
    'An old class that nobody touches costs nothing. An old class that is changed every month is worth a translation. Look at the history of the file, not at its age.',
    'Hooks and classes can share logic only through a detour: a function component that uses the Hook and passes the result on. That is often the first step of a migration.',
    'In a large team, a lint rule against new classes works better than a rule in a document.',
  ],
  questions: [
    { level: 'Core', q: 'How does a class component differ from a function component?', a: 'It has the same parts, but they hang on an object. Props and state are `this.props` and `this.state`, the output comes from `render()`, and starting and stopping is spread over lifecycle methods. A function gets its props as arguments and uses Hooks, so code that belongs together can stand together.' },
    { level: 'Core', q: 'What does `this.setState({ count: 1 })` do with the other fields of the state?', a: 'They stay. `setState` in a class merges the object into the old state, one level deep. A setter from `useState` replaces the value, so with an object I have to copy the other fields myself.' },
    { level: 'Core', q: 'Why do old components bind their methods in the constructor?', a: 'Because `onClick={this.add}` hands over only the function. When the browser calls it later, `this` is undefined. `bind` makes a copy with a fixed `this`. A class field with an arrow function does the same with less code.' },
    { level: 'Senior', q: 'A class loads data by id in `componentDidMount`. What do you look for in the review?', a: 'Whether the id can change. If it can, `componentDidUpdate` has to compare the old and the new id and load again. Then I look for the cleanup, and for late answers: the first request may arrive after the second one. In a function, an effect with `[id]` and an ignore flag covers all three.' },
    { level: 'Senior', q: 'What can a class component do for which there is no Hook?', a: 'Catch errors of the components below it, with `getDerivedStateFromError` and `componentDidCatch`. That is why every app has at least one class, or a library that brings one. `getSnapshotBeforeUpdate` has no Hook either, but hardly anybody needs it.' },
    { level: 'Senior', q: 'You translate a class into a function, and a delayed message suddenly shows other values. Why?', a: '`this.props` is always read fresh, so the class shows the newest value. A function closes over the props of the render in which the timer started. Usually that is even more correct. If I really want the newest value, I say so with an Effect Event or a ref.' },
  ],
  practice: ['borrowed-methods', 'use-effect'],
  docs: ['reference/react/Component', 'reference/react/PureComponent', 'reference/react/createRef', 'learn/separating-events-from-effects', 'learn/lifecycle-of-reactive-effects'],
} satisfies ChapterBrief
