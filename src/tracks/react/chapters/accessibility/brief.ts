import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 33,
  title: 'Order lunch without a mouse',
  setting: 'Farhan has ordered 200 lunches with a screen reader. Since the redesign: none.',
  minutes: 15,
  concepts: ['Semantic HTML', 'Keyboard', 'Names and live messages'],
  story: [
    'Farhan is one of the oldest customers. Farhan is blind and uses a screen reader. After the redesign, an email arrives, very polite: "I can hear the dishes. I cannot find a way to buy them."',
    'You open the page and put your mouse in a drawer. You press Tab. The focus jumps over every dish and lands in the footer.',
    'The buttons are beautiful. They are also `div`s. Nobody had noticed, because everybody in the office uses a mouse.',
  ],
  observe: [
    'Click once into the preview, next to the title. From now on, use only the keyboard.',
    'Press Tab a few times. What can you reach?',
    'Try to order the paneer thali and to mark it as a favourite.',
  ],
  predict: {
    question: 'You could give the `div` a `role`, a `tabIndex`, and a handler for Enter. What is the better way?',
    options: [
      'Do exactly that, and put it into a shared component.',
      'Use a `button`. The browser already does all of it, and more.',
      'Add an `aria-label` to the `div`.',
    ],
    answer: 1,
    why: 'A `button` can be focused, reacts to Enter and to the space bar, tells its role and its state, and works in forms. You would rebuild all that by hand and forget a detail.',
  },
  discovery: [
    'The browser builds a second picture of your page, without colours and pixels. For each element it has a role ("button"), a name ("Order Paneer thali") and a state ("pressed"). Screen readers, voice control and your tests by role all live from this picture.',
    'A `div` says nothing in it. It is like a door that is painted on a wall: it looks right until someone tries to open it.',
    'Three questions are enough for most components. Can I reach and use it with the keyboard? What is it called? And if something changes, who tells people who do not see it?',
    { code: `// name: the visible text, or a label if there is only an icon\n<button aria-label="Order Paneer thali">Order</button>\n\n// state\n<button aria-label="Favourite Paneer thali" aria-pressed={isFavourite}>♥</button>\n\n// a change elsewhere on the page\n<p role="status">{message}</p>` },
    'Why "Order Paneer thali" and not only "Order"? A screen reader can list all buttons of a page. Forty times "Order" does not help anybody. The visible word stays at the start of the name, so that voice control works.',
    'The message needs `role="status"`. It is then read out when its text changes. The element must already be on the page, empty, before the text arrives.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['You see', 'Tab reaches', 'A screen reader says'],
    frames: [
      { note: 'The version with `div`: it looks complete.', at: [['♡', 'Order', 'Thank you!'], [], ['!"Paneer thali Order"']] },
      { note: 'As buttons, both can be reached and have a role.', at: [['♡', 'Order', 'Thank you!'], ['+heart', '+order'], ['"button"', '"Order, button"']] },
      { note: 'With names, it is clear what they do and for which dish.', at: [['♡', 'Order', 'Thank you!'], ['heart', 'order'], ['+"Favourite Paneer thali, not pressed"', '+"Order Paneer thali, button"']] },
      { note: 'With a status, the result is announced too.', at: [['♡', 'Order', 'Thank you!'], ['heart', 'order'], ['"Favourite Paneer thali, not pressed"', '"Order Paneer thali, button"', '+"Paneer thali ordered"']] },
    ],
  },
  challenge: 'Make ordering and favourites work with the keyboard alone. Name the buttons "Order Paneer thali" and "Favourite Paneer thali", report the favourite with `aria-pressed`, and announce the order in an element with `role="status"`.',
  fix: [
    'Two `div`s became two `button`s. Three attributes followed. The page looks the same.',
    'Try it again with the keyboard. Notice the focus ring: it had always been in the styles, and no element had ever used it.',
  ],
  twist: {
    story: 'A customer removes a dish from the cart with the keyboard. The row disappears, and so does the focus. The next Tab starts at the top of the page. How do you handle that? And what about the new dialog for the allergens?',
    answer: [
      'If the focused element disappears, you must decide where the focus goes: to the next row, or to the heading of the cart. This is a good use for a ref.',
      'A dialog takes the focus when it opens, keeps it inside, closes with Escape and gives the focus back to the button that opened it. The native `<dialog>` with `showModal()` does most of this. When the page changes in a single-page app, move the focus to the new heading.',
    ],
  },
  practices: {
    do: [
      'Use the right element first: `button`, `a`, `label`, `nav`, `main`, `dialog`.',
      'Go through each new feature once with the keyboard before the review.',
      'Check automatically with axe or the lint plugin. They find about a third to a half of the problems.',
    ],
    avoid: [
      '`outline: none` without a replacement.',
      'ARIA on elements that already have the right role. No ARIA is better than wrong ARIA.',
      'Information only through colour or an icon.',
    ],
  },
  review: [
    'Accessibility is cheapest in the shared components. A correct `Button`, `Dialog` and `TextField` repair a hundred pages.',
    'A link goes somewhere, a button does something. If it changes the URL, use a link, so that opening in a new tab works.',
    'In many countries accessibility is required by law for shops. That helps when the roadmap is being discussed.',
  ],
  questions: [
    { level: 'Core', q: 'Why is `<div onClick>` not a replacement for a button?', a: 'It cannot be focused, does not react to Enter or space, has no role and no disabled state, and does not submit forms. I would have to rebuild all that. A native button has it, and can be styled freely.' },
    { level: 'Core', q: 'How do you give an icon button an accessible name?', a: 'With visually hidden text or `aria-label`, and `aria-hidden` on the icon. The name says the action and the object, such as "Remove Paneer thali". For a switch I add `aria-pressed`, and keep the name the same.' },
    { level: 'Senior', q: 'How do you manage focus in a single-page app?', a: 'On navigation I move the focus to the new main heading and set the title. Dialogs take the focus, keep it, and return it to the opener. If a focused item is deleted, I move to a sensible neighbour. I never move the focus without an action by the user.' },
    { level: 'Senior', q: 'What are live regions, and what goes wrong with them?', a: 'Areas whose changes are announced: `role="status"` politely, `role="alert"` at once. Typical mistakes: the element is created together with its text and not announced, too many messages, or the same text twice, which is not read again. I keep one region on the page and only change its text.' },
    { level: 'Senior', q: 'How do you bring accessibility into a large existing product?', a: 'First the shared components, because they repair many pages. Then the most important journeys, tested with keyboard and screen reader. I add lint and axe checks in CI against new mistakes, name a contact in each team, and test with people who use assistive technology.' },
  ],
  practice: ['react-modal', 'react-autocomplete', 'react-explorer'],
  docs: ['reference/react-dom/components/common', 'learn/manipulating-the-dom-with-refs', 'reference/react/useId'],
} satisfies ChapterBrief
