import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 2,
  title: 'The card with fourteen booleans',
  setting: 'The festival card is sold out. It says so, in large letters, above a working order button.',
  minutes: 14,
  concepts: ['Composition', 'Slots', 'Component APIs'],
  story: [
    'The dish card started with a name and a price. Then came `showRating`, `isCompact`, `isSoldOut`, `isFestival`, `hideButton`, `isSubscription`. Each one was a small, sensible request.',
    'Now it has fourteen boolean props. That is 16,384 possible cards. Your tests cover nine.',
    'The Diwali card has both `isFestival` and `isSoldOut`. Nobody had thought of the two together. People order sweets that do not exist, again.',
  ],
  observe: [
    'Look at the Diwali box. It is sold out, and it can be ordered.',
    'Read `DishCard`. Try to say in one sentence what it draws.',
    'Marketing now wants a countdown between the title and the price, only on festival cards. What would you do?',
  ],
  predict: {
    question: 'What is the best way to add the countdown?',
    options: [
      'A fifteenth prop, `showCountdown`.',
      'Let the card draw the frame, and let the page put into it whatever it needs.',
      'A second component, `FestivalDishCard`, copied from the first.',
    ],
    answer: 1,
    why: 'The card cannot know all future requests. The page that needs the countdown can. If the card has a place for content, the next request needs no change to the card.',
  },
  discovery: [
    'The word for this is composition: you build special things from general things by putting them into each other, not by switching options on and off.',
    'Compare a printed form with a shelf. The form has a field for everything someone once needed. The shelf has boards, and you decide what stands on them.',
    { code: `// a form\n<DishCard dish={dish} isFestival isSoldOut showRating hideButton />\n\n// a shelf\n<Card title="Diwali box" footer={<Badge>Sold out</Badge>}>\n  <Countdown until={diwali} />\n  <Price value={499} />\n</Card>` },
    'React gives you two kinds of openings. `children` is the main one. For more, pass elements in named props, such as `footer` or `icon`. These are often called slots.',
    'Another benefit: elements passed in have direct access to the data of the page. Nothing needs to be drilled through the card. That is the alternative to context that chapter [[context]] promised.',
    'What remains of the fourteen booleans? Those that are really about the frame, for example `compact`. And if you use the same combination often, give it a name: `SoldOutCard` is a small component that uses `Card`.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['The page decides', 'The card knows', 'Possible bugs'],
    frames: [
      { note: 'In the beginning: a simple card. Everybody is happy.', at: [['name, price'], ['title', 'price', 'button'], []] },
      { note: 'Each request adds a switch. The card has to know every situation of every page.', at: [['name, price', 'isFestival', 'isSoldOut'], ['title', 'price', 'button', 'if festival', 'if sold out'], ['!festival AND sold out']] },
      { note: 'Now the card is only a frame with openings.', at: [['name, price'], ['frame', 'title', 'opening: children', 'opening: footer'], []] },
      { note: 'The page fills the openings. New wishes stay on the page that has them.', at: [['name, price', '+countdown', '+sold-out badge'], ['frame', 'title', 'opening: children', 'opening: footer'], ['+nothing to combine']] },
    ],
  },
  challenge: 'Rebuild the card as a frame with openings. The Diwali box must show "Sold out" and no order button, and it must show the countdown text "4 days left". The other two cards stay as they are.',
  fix: [
    '`Card` has a title, `children` and a `footer`. It contains no `if`. Read the three uses in `App`: each says exactly what is on it, and none can contradict itself.',
    'There is more code on the page than before. That is intended. The differences between the cards are now where they are decided, and visible.',
  ],
  twist: {
    story: 'A new colleague asks: "In my last job we solved this with inheritance. `class FestivalCard extends DishCard`. Why not here?"',
    answer: [
      'Inheritance forces you to choose one line: a festival card or a sold-out card. The Diwali box is both. With composition you put both parts in.',
      'A subclass also depends on the inside of its parent. If somebody changes a method in `DishCard`, `FestivalCard` breaks. A component that receives `children` depends on nothing but the opening.',
    ],
  },
  practices: {
    do: [
      'Add an opening when the content varies, and a prop when the frame varies.',
      'Give common combinations a name with a small wrapper component.',
      'Prefer one `variant="danger"` to three booleans that exclude each other.',
    ],
    avoid: [
      'Boolean props that make sense only together with others.',
      'Openings for everything from the first day. Wait for the second real use.',
      '`cloneElement` to push props secretly into children. Use context, as in chapter [[compound]].',
    ],
  },
  review: [
    'Each boolean doubles the number of states that you have to think about and test. That is the number to mention in a review.',
    'A very open component gives freedom and loses consistency. In a design system, some limits are on purpose: a `Button` should not accept everything.',
    'A sign that it is time: the props of a component are named after pages or campaigns.',
  ],
  questions: [
    { level: 'Core', q: 'What does "composition over inheritance" mean in React?', a: 'I build specific components by combining general ones through `children` and props, not by extending classes. The parts stay independent, and I can combine several features freely, which a single chain of inheritance does not allow.' },
    { level: 'Core', q: 'What is a slot?', a: 'An opening in a component for elements from outside. `children` is the default one. Named ones are normal props that take elements, such as `icon` or `footer`. The component decides where, the caller decides what.' },
    { level: 'Senior', q: 'A component has grown to fourteen boolean props. How do you refactor it?', a: 'I look at the real uses and group them. I extract the common frame, turn varying content into slots, join exclusive booleans into one variant, and name common combinations as small wrappers. I move one page at a time, and remove the old props when nobody uses them.' },
    { level: 'Senior', q: 'How does composition reduce prop drilling?', a: 'The component that owns the data creates the element that needs it, and passes it down as `children` or a slot. The layers between only place it. They never see the data, so no prop has to travel through them.' },
    { level: 'Senior', q: 'When is a flexible, composable API the wrong choice?', a: 'When consistency matters more than freedom, for example in a design system, or when there is only one use. Then a small closed API is easier to use correctly and to change. I open it when a second real case appears.' },
  ],
  practice: ['react-modal', 'react-form-builder', 'react-explorer'],
  docs: ['learn/passing-props-to-a-component#passing-jsx-as-children', 'reference/react/cloneElement'],
} satisfies ChapterBrief
