import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 1,
  title: 'Day one: one file, 900 lines',
  setting: 'The kitchen moved the order deadline. The website now promises two different times.',
  minutes: 10,
  concepts: ['Components', 'JSX', 'Splitting a screen'],
  story: [
    'It is your first morning at Dabba. Meera started the company from a home kitchen, and Kabir built the website over a weekend. It sells home-cooked lunches, and it is one file: `App.tsx`, 900 lines long.',
    'Yesterday the kitchen asked for more time. Lunch must now be ordered before 10:30, not 11:00. Kabir searched for the notice, changed it, and went home.',
    'This morning a customer ordered at 10:45 and got nothing. The customer sent a screenshot. The page really did say 11:00.',
  ],
  observe: [
    'Read the small app in the lab. It is a short version of the real file.',
    'Find the order deadline in the preview. Count how many times it appears.',
    'Compare the times.',
  ],
  predict: {
    question: 'Meera asks: "How do we make sure this never happens again?" What is the best answer?',
    options: [
      'Search more carefully next time, and add a comment above each copy.',
      'Give the notice one home in the code, and point to it from every place that shows it.',
      'Put the time in a constant, and keep the three copies of the markup.',
    ],
    answer: 1,
    why: 'A constant fixes the time but not the notice. Next week the design changes, and you are looking for three copies again. The whole idea, text and look, needs one home.',
  },
  discovery: [
    'In React, that home is a component. A component is a function that returns a piece of the screen. You give it a name once, and then use the name like a new HTML tag.',
    { code: `function Deadline() {\n  return <p>Order before 10:30 for lunch today.</p>\n}\n\n// anywhere on the page\n<Deadline />` },
    'Think of a rubber stamp. You carve it once and press it wherever you like. Change the stamp, and every new print changes with it.',
    'The tag syntax is JSX. The browser never sees it. A build tool turns each tag into a function call that returns a plain object, a description such as "a paragraph with this text". React reads these descriptions and makes the page match them.',
    { code: `<p className="error">Closed</p>\n\n// becomes, roughly\njsx('p', { className: 'error', children: 'Closed' })` },
    'This explains the rules that look strange at first. A component returns one thing, because a function returns one value, so several elements need a parent or an empty `<>…</>`. Names start with a capital letter, because `<deadline>` means an HTML tag and `<Deadline>` means your function. And you write `className`, because these are JavaScript property names.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['React has', 'React calls', 'The page shows'],
    frames: [
      { note: 'You ask for `<App />`. React sees a function name, so there is work to do.', at: [['<App />'], [], []] },
      { note: 'It calls `App()` and gets three more names back.', at: [['<Header />', '<Menu />', '<Footer />'], ['App()'], []] },
      { note: 'It calls those too. Each of them mentions `<Deadline />`.', at: [['<Deadline /> x3'], ['App()', 'Header()', 'Menu()', 'Footer()'], ['titles, dishes']] },
      { note: 'It calls `Deadline()` three times. Now only plain HTML tags are left, and React can make the page.', at: [[], ['App()', 'Header()', 'Menu()', 'Footer()', 'Deadline() x3'], ['titles, dishes', '+10:30, three times']] },
    ],
  },
  challenge: 'Make a `Deadline` component and use it in all three places. Then change the time once and watch all three notices follow. When it works, split the page into `Header`, `Menu` and `Footer` too, so that `App` reads like a table of contents.',
  fix: [
    'The deadline became a component. `App` lost its details and now tells the story of the page: a header, a menu, a footer.',
    { code: `export default function App() {\n  return (\n    <>\n      <Header />\n      <Menu />\n      <Footer />\n    </>\n  )\n}` },
    'Notice that all components stand at the top level of the file. None of them is defined inside another one. That matters more than it looks. The question below shows why.',
  ],
  twist: {
    story: 'Kabir likes the idea and moves `Menu` inside `App`, "because only App uses it". It works. Then the search field inside the menu starts to lose focus after every letter. Why?',
    answer: [
      'Every time `App` runs, the line `function Menu() {…}` creates a new function. React compares components by identity, so it sees a type it has never met. It throws away the old menu, with its input, focus and state, and builds a new one.',
      'Define components at the top level of a file. If the inner one needs data from the outer one, pass it in. Chapter [[props]] shows how.',
    ],
  },
  practices: {
    do: [
      'Split where the meaning changes: a header, a dish, a price. Name the part as you would in a conversation.',
      'Start in the same file. Move a component to its own file when others need it or the file is hard to read.',
      'Keep the top component short enough to read as an outline.',
    ],
    avoid: [
      'Defining a component inside another component.',
      'Splitting by size alone. Ten tiny files for one small idea are harder to read than one.',
      'Names such as `Wrapper2` or `Content`. If you cannot name it, the split is probably in the wrong place.',
    ],
  },
  review: [
    'Repetition is not always the same idea. Two boxes that look alike today may change for different reasons tomorrow. Merging them too early costs more than two copies.',
    'Good reasons to split: it is reused, it has its own state, it changes for its own reasons, or it must render on its own for speed.',
    'A component boundary is also a boundary for state, errors, loading and rendering. Later chapters use all four.',
  ],
  questions: [
    { level: 'Core', q: 'What is a React component, and what does it return?', a: 'A function that takes props and returns a description of the screen, not real DOM nodes. JSX compiles to plain objects called elements. React compares the new description with the previous one and changes only the DOM that differs.' },
    { level: 'Core', q: 'Why must component names start with a capital letter?', a: 'The JSX compiler decides by the first letter. A lowercase tag becomes a string such as `\'div\'`, meaning an HTML element. A capital letter becomes a reference to your function or variable.' },
    { level: 'Core', q: 'What is the difference between an element and a component?', a: 'A component is the function. An element is the object you get from `<Dish />`: a type plus props. The element is cheap and does nothing by itself. React calls the component when it renders the element.' },
    { level: 'Senior', q: 'What goes wrong when you define a component inside another component?', a: 'Each render of the parent creates a new function, so React sees a new component type. It unmounts the old subtree and mounts a new one. State, focus and scroll position are lost, effects run again, and it is slow.' },
    { level: 'Senior', q: 'How do you decide where to split a large component?', a: 'I look for parts that change for different reasons, own different state, or are reused. I also split to limit what re-renders and to place loading and error boundaries. I do not split by line count, and I accept some duplication until the shared idea is clear.' },
  ],
  practice: ['mini-react'],
  docs: ['learn/your-first-component', 'learn/writing-markup-with-jsx', 'learn/importing-and-exporting-components'],
} satisfies ChapterBrief
