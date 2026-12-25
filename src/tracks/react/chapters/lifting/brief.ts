import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 2,
  order: 2,
  title: 'The header does not know about the cart',
  setting: 'You add two lunches. The cart icon, ten centimetres higher, insists on zero.',
  minutes: 11,
  concepts: ['Sharing state', 'Lifting state up', 'Data down, events up'],
  story: [
    'Zoya draws a cart badge for the header. You build it in ten minutes: a small component with its own `useState(0)`.',
    'It looks perfect and shows 0. It always shows 0. The menu below has its own list of added dishes and is quite happy with it.',
    'Kabir suggests, half joking: "Let the menu find the badge in the page and change its text." You both know that this is how the old jQuery site died.',
  ],
  observe: [
    'Press "Add" on two dishes. The menu counts them.',
    'Look at the badge in the header.',
    'Find both `useState` lines in the code. Two memories for one fact.',
  ],
  predict: {
    question: 'The badge and the menu are siblings. Where should the cart live?',
    options: [
      'In the menu, and the menu tells the badge about changes.',
      'In both, with an effect that keeps them equal.',
      'In their closest common parent, which passes it down to both.',
    ],
    answer: 2,
    why: 'Data in React flows in one direction, from parent to child. Siblings cannot talk to each other. What two components need must live in a place above both.',
  },
  discovery: [
    'This move is called lifting state up. Take the state out of the child, put it in the closest common parent, and send it back down as props.',
    'The child still has to change it. So the parent also passes a function. Data goes down, events go up.',
    { code: `function App() {\n  const [cart, setCart] = useState<string[]>([])\n  return (\n    <>\n      <Header count={cart.length} />\n      <Menu onAdd={(name) => setCart([...cart, name])} />\n    </>\n  )\n}` },
    'Think of two flatmates and one fridge. If each writes a private shopping list, you get milk twice. One list on the fridge, in the shared room, solves it.',
    'The menu no longer knows what happens when you press "Add". It only reports it. That makes it easier to reuse, and easier to test.',
    'How high should state go? As low as possible, as high as necessary. The closest common parent, not the top of the app.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['App'], ['Header', 'App'], ['CartBadge', 'Header'], ['Menu', 'App'], ['Dish', 'Menu'], ['Reviews', 'App']],
    events: [
      { label: 'State in Menu', state: 'Menu', renders: ['Menu', 'Dish'], note: 'The badge never hears about it.' },
      { label: 'State in App', state: 'App', renders: ['App', 'Header', 'CartBadge', 'Menu', 'Dish', 'Reviews'], note: 'Both show the same cart. The price: everything below the state renders, even the reviews. Chapter [[rendering]] deals with that.' },
    ],
  },
  challenge: 'Make the badge show the number of lunches in the cart. There must be only one `useState` for the cart.',
  fix: [
    '`App` owns the cart. `Header` receives a number, `Menu` receives a function. Neither of them can disagree, because neither of them remembers anything.',
    'Note the names. The prop is `onAdd`, because it describes what happened in the menu. What it means for the app is decided one level up.',
  ],
  twist: {
    story: 'The menu now has two panels, "Ingredients" and "Allergens". Each one opens and closes with its own state. Zoya wants only one open at a time. What changes?',
    answer: [
      'Two booleans, one in each panel, can both be true. The rule "only one" belongs to neither of them, so the parent must own it.',
      { code: `const [open, setOpen] = useState<'ingredients' | 'allergens'>()\n\n<Panel isOpen={open === 'ingredients'} onOpen={() => setOpen('ingredients')} />\n<Panel isOpen={open === 'allergens'} onOpen={() => setOpen('allergens')} />` },
      'A panel that is told what to show is called controlled. A panel with its own state is uncontrolled. Chapter [[controlled]] builds one that can be both.',
    ],
  },
  practices: {
    do: [
      'Ask who needs the state, then find their closest common parent.',
      'Pass a function with a name from the child\'s world: `onAdd`, `onClose`.',
      'Move state back down when only one child still needs it.',
    ],
    avoid: [
      'Two states for one fact.',
      'Putting everything at the top "to be safe". Every change then renders everything.',
      'Passing the raw setter down many levels. The child should not know the shape of the state.',
    ],
  },
  review: [
    'Lifting state gives you one truth and costs renders and props. When the props pass through layers that do not use them, look at composition first (chapter [[composition]]), then context (chapter [[context]]).',
    'Some state should not be lifted but moved out: the current page and filters belong in the URL, server data in a cache.',
    'If a parent only holds state for its children, a component that owns the state and takes `children` is often cleaner.',
  ],
  questions: [
    { level: 'Core', q: 'How do two sibling components share state in React?', a: 'I move the state to their closest common parent. The parent passes the value down as props, and a function for changes. There is one source of truth, and both siblings always agree.' },
    { level: 'Core', q: 'What does "data down, events up" mean?', a: 'A parent gives data to children through props. A child never changes that data. It calls a function from the parent to say what happened, and the parent decides what changes. So you always know where to look when a value is wrong.' },
    { level: 'Senior', q: 'How do you decide where a piece of state should live?', a: 'As low as possible, but above everyone who needs it. Then I ask what kind it is: must survive a reload or be shared by link, so URL; comes from the server, so a query cache; used across the app and rarely changes, so context; otherwise component state.' },
    { level: 'Senior', q: 'What are the costs of lifting state too high?', a: 'Every change renders the whole subtree, props travel through components that do not care, and unrelated features become connected. I fix it by moving state down again, or by passing the unaffected parts as `children`, so they do not render.' },
    { level: 'Senior', q: 'Would you pass `setCart` directly to a deep child?', a: 'For a small feature it is fine. In general I pass a function that names the intent, such as `onAdd(dish)`. The child does not depend on the shape of the state, rules stay in one place, and I can change how the cart is stored without touching the child.' },
  ],
  practice: ['react-search', 'react-cart', 'store'],
  docs: ['learn/sharing-state-between-components'],
} satisfies ChapterBrief
