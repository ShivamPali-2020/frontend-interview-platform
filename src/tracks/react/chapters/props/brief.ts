import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 2,
  title: 'The price that keeps falling',
  setting: 'A Friday discount of ten rupees slowly turns every lunch into a free one.',
  minutes: 12,
  concepts: ['Props', 'Children', 'Pure components'],
  story: [
    'The menu has grown to forty dishes. Kabir did what worked before: one component per dish. `RajmaCard`, `PaneerCard`, `BiryaniCard`. Forty cards that differ in a name and a price.',
    'You replace them with one `Dish` component that receives its data from outside. Forty files become one, and Meera is impressed.',
    'Then marketing asks for ten rupees off on Fridays. You subtract ten inside the component and ship it. By noon the paneer thali costs ₹80, and it is still falling.',
  ],
  observe: [
    'Look at the prices in the preview. A paneer thali should cost ₹170 today: ₹180 minus ₹10.',
    'Press "Refresh the menu" a few times. The button changes nothing about the dishes.',
    'Watch the prices.',
  ],
  predict: {
    question: 'The button only asks React to draw the page again. Why does the price change?',
    options: [
      'React runs `Dish` twice by mistake.',
      'The component changes the dish object it was given, so every render subtracts again.',
      'The price is calculated too late, after the page is drawn.',
    ],
    answer: 1,
    why: '`dish.price -= 10` does not make a new number for this card. It writes into the menu itself. React may call your component at any time and as often as it likes, and every call takes another ten rupees.',
  },
  discovery: [
    'Props are the arguments of a component. The parent writes them like HTML attributes, and the component receives them as one object.',
    { code: `<Dish name="Paneer thali" price={180} />\n\nfunction Dish({ name, price }: { name: string; price: number }) {\n  return <li>{name} ₹{price}</li>\n}` },
    'Whatever you put between the tags arrives as a prop called `children`. That lets a component be a frame that does not know its picture.',
    { code: `<Card>\n  <p>Anything at all</p>\n</Card>\n\nfunction Card({ children }: { children: ReactNode }) {\n  return <div className="card">{children}</div>\n}` },
    'Props belong to the parent. A component may read them, never change them. Think of a recipe card that a friend lends you. You may cook from it, but you do not write on it, because the next cook gets the same card.',
    'The wider rule: rendering must be pure. The same props give the same screen, and drawing changes nothing outside. React depends on this. It may render early, pause, throw a result away, or render twice in development to catch exactly this bug.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Menu data', 'Dish renders', 'Screen'],
    frames: [
      { note: 'The menu says ₹180. Nothing has rendered yet.', at: [['menu: 180'], [], []] },
      { note: 'First render. The component writes 170 into the menu itself.', at: [['!menu: 170'], ['180 - 10'], ['shows 170']] },
      { note: 'Someone presses a button elsewhere. The component runs again and starts from 170.', at: [['!menu: 160'], ['170 - 10'], ['!shows 160']] },
      { note: 'Now the pure version. The component makes a new value and leaves the menu alone.', at: [['menu: 180 (untouched)'], ['final = 180 - 10'], ['+shows 170 (pure)']] },
      { note: 'It can render a hundred times. The input is the same, so the result is the same.', at: [['menu: 180 (untouched)'], ['final = 180 - 10 again'], ['+shows 170 (pure)']] },
    ],
  },
  challenge: 'Give the Friday discount without changing the dish. The price must be ₹170 for the paneer thali, before and after any number of refreshes.',
  fix: [
    'The component now calculates a new value during render and never writes to its props.',
    { code: `function Dish({ dish, discount = 0 }: Props) {\n  const price = dish.price - discount\n  …\n}` },
    'The discount also became a prop with a default. The component no longer knows about Fridays. The page that knows the calendar decides, and the card only draws. That is a better boundary: the same card now works on Monday, in the cart and in a test.',
  ],
  twist: {
    story: 'The kitchen wants the cheapest dish first. A teammate writes `dishes.sort((a, b) => a.price - b.price)` in the menu component. The menu looks right, but now the "Newest" page is in the wrong order too. What happened?',
    answer: [
      '`sort` changes the array in place, and the array came from props. Every other component that uses the same array sees the new order.',
      'Use `dishes.toSorted(…)`, or copy first with `[...dishes].sort(…)`. The same trap waits in `reverse`, `splice`, and `push`.',
      'Creating and changing a new array inside your own render is fine. Nobody else has seen it yet.',
    ],
  },
  practices: {
    do: [
      'Pass what the component needs, in its own words: `price`, `discount`, `onOrder`.',
      'Calculate new values during render. A plain `const` is enough.',
      'Use `children` when a component is a frame around content it does not understand.',
    ],
    avoid: [
      'Writing to props, or to anything that existed before this render.',
      'Copying a prop into state "to use it". The copy goes stale. Chapter [[derived]] returns to this.',
      'Spreading everything with `{...props}` through several layers. Nobody can see what a component needs.',
    ],
  },
  review: [
    'Passing one `dish` object is short, but ties the card to the shape of your data. Passing `name` and `price` is longer and easier to reuse and to memoize. For a component used in one feature, the object is fine.',
    'Strict Mode renders twice in development on purpose, so that impure components show themselves early. Do not switch it off to hide a bug.',
    'Side effects have a place: event handlers first, effects second, rendering never.',
  ],
  questions: [
    { level: 'Core', q: 'Are props mutable? What happens if you change them?', a: 'They are read-only by contract. If you mutate an object from props, you change data the parent and other components share. React does not notice the change, so the screen can be stale, and every render repeats the damage.' },
    { level: 'Core', q: 'What is `children`, and when do you use it?', a: 'The prop that holds whatever is between the opening and closing tag. I use it for frames such as cards, dialogs and layouts, which should not know their content. It also avoids passing data through a layer that does not need it.' },
    { level: 'Senior', q: 'What does it mean that a component must be pure, and why does React need it?', a: 'Same props, state and context give the same output, and rendering has no side effects. React can then render in any order, pause or discard a render, skip a component whose inputs did not change, and render on the server. Concurrent features are only safe because of this.' },
    { level: 'Senior', q: 'Why does Strict Mode call components twice, and does that happen in production?', a: 'Only in development. It renders twice, and mounts effects twice, to reveal impure rendering and missing cleanup. A pure component gives the same result, so you should not notice it.' },
    { level: 'Senior', q: 'Would you pass a whole object or separate values as props?', a: 'Separate values make the needs of a component clear, make it reusable and compare cheaply in `memo`. An object is shorter and fits a component that belongs to that entity. I avoid passing a large object when only two fields are used, because the component then depends on a shape it does not need.' },
  ],
  practice: ['deep-clone', 'mini-react'],
  docs: ['learn/passing-props-to-a-component', 'learn/keeping-components-pure', 'learn/javascript-in-jsx-with-curly-braces'],
} satisfies ChapterBrief
