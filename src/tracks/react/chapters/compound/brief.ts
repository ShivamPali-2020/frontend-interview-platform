import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 3,
  title: 'Tabs that know too much',
  setting: 'One button must move twenty pixels up. The tabs component says no.',
  minutes: 16,
  concepts: ['Compound components', 'Context inside a component', 'Component design'],
  story: [
    'The dish page has tabs: ingredients, allergens, reviews. You built a `Tabs` component that takes an array of items. One line to use it. Everybody loves it.',
    'Then the wishes come. An icon in one tab. A number in another. One disabled. The array has seven optional fields now, and `Tabs` has a prop called `renderExtraAfterLabel`.',
    'Today Zoya wants the "Order" button between the row of tabs and the text below. Your component draws both as one block. There is no between.',
  ],
  observe: [
    'Click through the tabs. They work.',
    'The "Order" button is at the bottom. It should be directly below the row of tabs.',
    'Try to move it there without changing `Tabs`.',
  ],
  predict: {
    question: 'In HTML, `<select>` and `<option>` work together, and you decide what stands between them. What would that look like for tabs?',
    options: [
      'Several small components, which share the active tab secretly.',
      'One component with a prop for the position of the button.',
      'A `Tabs` component that searches its children for a button.',
    ],
    answer: 0,
    why: '`select` holds the state, `option` knows how to take part, and you arrange them. That is a compound component: a family that belongs together, but whose layout belongs to you.',
  },
  discovery: [
    'The parent holds the state and offers it through context. The parts read it. The page uses them like building blocks.',
    { code: `<Tabs defaultValue="ingredients">\n  <TabList>\n    <Tab value="ingredients">Ingredients</Tab>\n    <Tab value="reviews">Reviews <Badge>12</Badge></Tab>\n  </TabList>\n\n  <button>Order</button>            {/* anything, anywhere */}\n\n  <TabPanel value="ingredients">…</TabPanel>\n  <TabPanel value="reviews">…</TabPanel>\n</Tabs>` },
    'The page does not see any state. It does not pass `isActive` or `onClick`. `Tab` finds out by itself, because it shares a private context with its family.',
    'It is like a remote control and a television from the same box. They know each other without a cable, and you decide where in the room they stand.',
    'Icons, badges, disabled tabs: none of these needs a new prop. They are only content now. This is composition, as in chapter [[composition]], plus shared state.',
    'You use this pattern every day. Radix, Headless UI, React Aria and shadcn/ui are built this way.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['DishPage'], ['Tabs', 'DishPage'], ['TabList', 'Tabs'], ['Tab ingredients', 'TabList'], ['Tab reviews', 'TabList'], ['OrderButton', 'Tabs'], ['TabPanel ingredients', 'Tabs'], ['TabPanel reviews', 'Tabs']],
    events: [
      { label: 'Click on "Reviews"', state: 'Tabs', renders: ['Tabs', 'Tab ingredients', 'Tab reviews', 'TabPanel ingredients', 'TabPanel reviews'], note: 'Only the members of the family read the context. The order button in the middle came in as `children`, and notices nothing.' },
    ],
  },
  challenge: 'Split `Tabs` into `Tabs`, `TabList`, `Tab` and `TabPanel`, and move the "Order" button between the row of tabs and the panel. Keep the roles `tablist`, `tab` and `tabpanel`.',
  fix: [
    'The context has two entries: the active value and a function to change it. `useTabs()` reads it, and explains itself if someone uses a `Tab` outside `Tabs`.',
    'The accessibility lives inside the family: `role`, `aria-selected`, and the connection between tab and panel by id. All pages get it, and nobody can forget it. That is the real value of such a component.',
  ],
  twist: {
    story: 'The page wants to open the reviews tab from a link elsewhere: "Read 12 reviews". But the active tab is a secret of `Tabs`. What do you change?',
    answer: [
      'Let the page own the state if it wants to: `<Tabs value={tab} onValueChange={setTab}>`. Without `value`, the tabs keep their own state as before.',
      'A component that can do both is called controlled and uncontrolled. Chapter [[controlled]] shows how to build it cleanly.',
    ],
  },
  practices: {
    do: [
      'Use this pattern when parts share state and their layout varies: tabs, accordions, menus, dialogs.',
      'Give the context hook a helpful error message.',
      'Put roles, keyboard and ids inside.',
    ],
    avoid: [
      'Compound components for simple things. A `Badge` needs no family.',
      '`Children.map` and `cloneElement` to reach the parts. A single `div` in between breaks it.',
      'Exporting the context. It is private to the family.',
    ],
  },
  review: [
    'Props as an array are shorter to use and good when tabs come from data. Compound parts are more to write and accept every layout. You can build the first on top of the second.',
    'The names `Tabs.List` and `TabList` are a matter of taste. Separate exports work better with tree shaking and Server Components.',
    'Panels that are not visible: remove them, or keep them hidden? Removing loses typed text, hiding costs memory. Decide on purpose. Chapter [[activity]] compares the ways.',
  ],
  questions: [
    { level: 'Core', q: 'What is a compound component?', a: 'A group of components that share state privately, usually through context, such as `Tabs`, `Tab` and `TabPanel`. The parent holds the state, the parts read it, and the user arranges them freely. HTML does this with `select` and `option`.' },
    { level: 'Core', q: 'What is the advantage over one component with an `items` array?', a: 'The layout is open. I can put icons, badges or other elements anywhere without new props. The logic and accessibility still live in one place. The array is shorter when all items look the same.' },
    { level: 'Senior', q: 'Why use context and not `cloneElement` for compound components?', a: '`cloneElement` reaches only direct children, so a wrapper breaks it. It also injects props invisibly, which types cannot check. Context works at any depth and gives a clear error if the parent is missing.' },
    { level: 'Senior', q: 'How do you design the API of a reusable component such as Tabs?', a: 'I start with the code I want to write as a user. Then I decide who owns the state and support controlled and uncontrolled use. I put accessibility inside, leave layout and content outside, pass native props and refs through, and keep the first version small.' },
    { level: 'Senior', q: 'What does an accessible tabs component need?', a: 'Roles `tablist`, `tab` and `tabpanel`, `aria-selected`, and links between tab and panel through `aria-controls` and `aria-labelledby`. Arrow keys move between tabs, and only the active tab is in the tab order. The panel can be focused if it contains nothing focusable.' },
  ],
  practice: ['react-explorer', 'react-modal', 'react-autocomplete'],
  docs: ['learn/passing-data-deeply-with-context', 'reference/react/createContext'],
} satisfies ChapterBrief
