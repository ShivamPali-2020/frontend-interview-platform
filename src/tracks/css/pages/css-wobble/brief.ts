import type { PageBrief } from '@/kinds/pages'

export default {
  order: 3,
  title: 'The page that wobbles sideways',
  setting: 'On a phone, the booking of a night train can be pushed to the left, and nobody knows why.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['overflow', 'box-sizing', 'tables on phones'],
  locked: ['page.html'],
  story: [
    'People open their booking on the platform, with one hand, at night. When they scroll down, the page slips sideways, and a white strip appears on the right.',
    'A colleague has put `overflow-x: hidden` on the body, and the strip was gone. So were the last columns of the timetable and half of the address of the ticket. The colleague has taken it back, and now it is your turn. There is more than one reason.',
  ],
  problem: 'Several boxes are wider than the window, each for a reason of its own.',
  screen: [
    '`header`, `.ticket` with a long address, `.beds` with three times `.bed`, `.stops` around a `table`, and a `form` with `.mail` and a `button`.',
    'They measure where each text ends, in windows from 280 to 1000 pixels.',
    'And whether `.stops` can be scrolled.',
  ],
  requirements: [
    'The page itself cannot be scrolled sideways, from 280 pixels on.',
    'Nothing is cut off. Every text outside of the table is completely inside the window.',
    'The table keeps its lines. If it does not fit, only `.stops` scrolls sideways, up to the last column.',
    'The bar at the top reaches from edge to edge, and its texts stay 16 pixels away from them.',
  ],
  constraints: ['Only the CSS can be changed.', 'No `overflow` on `html` or `body`. That hides the mistake, and it hides what people need.'],
  edgeCases: ['How do you find a box that is too wide, without guessing?', 'An address has no spaces. Where may it break?', 'A text field has a width of its own, even if you never gave it one.'],
  twist: {
    story: 'The table can be scrolled now. But whoever looks at the platforms does not see any more which stop a line belongs to.',
    requirements: [
      'While `.stops` is scrolled, the first column stays at its left edge.',
      'The other columns disappear behind it. Nothing shines through.',
    ],
  },
  discovery: [
    'The bar: `width: 100%` plus padding is more than 100 %, as long as `box-sizing` is `content-box`. A block is as wide as its parent anyway, so the line was not needed at all.',
    'The address: `overflow-wrap: anywhere` lets a word break where it does not fit, and only there.',
    'The beds: a flexbox never starts a new line by itself. `flex-wrap: wrap` allows it.',
    'The table: it needs a box that may scroll. That is `overflow-x: auto` on `.stops`.',
    'The text field: an `input` is about twenty letters wide, and in a flexbox that is its smallest size. `min-width: 0` takes it away.',
    'For the first column, `position: sticky` with `left: 0` is enough, and it needs a background.',
  ],
  tradeoffs: [
    '`overflow: hidden` hides all five at once and repairs none. On a box inside of the page, it also turns off every `position: sticky` in it.',
    'A table that scrolls is honest, but easy to miss. A shadow at the edge, or a column that is cut in the middle, shows that there is more.',
    'On a phone, a list with one card for each stop would be easier to read than a table. That is another HTML, and more work.',
  ],
  production: [
    'In the console: `[...document.querySelectorAll("*")].filter((el) => el.getBoundingClientRect().right > innerWidth)` names everybody who is too wide.',
    'A box that scrolls has to be reachable with the keyboard: `tabindex="0"`, a role and a name.',
    '`100vw` includes the scrollbar. Where it is always visible, as on Windows, a box with that width is about 15 pixels too wide. On most Macs, nobody notices.',
  ],
  interview: [
    'What is the difference between `overflow-wrap: anywhere`, `break-word` and `word-break: break-all`?',
    'Why do so many projects begin with `* { box-sizing: border-box }`?',
    'What does `overflow-x: auto` do to `overflow-y`, and why does that matter for menus inside of the box?',
  ],
} satisfies PageBrief
