import type { PageBrief } from '@/kinds/pages'

export default {
  order: 5,
  title: 'The header that will not stick',
  setting: '`position: sticky` is there, `top: 0` is there, and everything scrolls away.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['position: sticky', 'overflow', 'grid'],
  locked: ['page.html'],
  story: [
    'A charity explains the rights of tenants, on one long page. People read it on the phone while they stand in front of their landlord, so the bar with the emergency number must always be visible.',
    'It was, until last week. Then somebody added the round shape at the top right, and the bar began to scroll away. On large screens, the list of chapters should stay as well. It never did, and everybody had stopped noticing.',
  ],
  problem: 'Two boxes should stay while the page scrolls, and both leave. The reasons are not the same.',
  screen: [
    '`.page` with the `.shape`, the `.bar`, then `.columns` with the `.chapters` and an `article`, and at the end a `footer`.',
    'They scroll the window and measure where the bar and the chapters are.',
    'Whether the page can be scrolled sideways.',
  ],
  requirements: [
    'The bar always stays at the upper edge of the window, down to the end of the page.',
    'In windows from 600 pixels, `.chapters` stays 16 pixels below the bar while somebody reads.',
    'At the end of the article, the chapters leave together with it. They never cover the footer.',
    'The round shape stays, and what is too much of it is still cut off. The page cannot be scrolled sideways.',
  ],
  constraints: ['Only the CSS can be changed.', 'No `position: fixed`. The text would slip below the bar, and somebody would have to guess its height.'],
  edgeCases: ['In which box does a sticky element look for its scrollbar?', 'How far can something move in a parent that is exactly as high as itself?'],
  twist: {
    story: 'The bar stays, and a new complaint arrives. Whoever taps a chapter lands at the right place, but its title is hidden behind the bar.',
    requirements: [
      'After a click on a chapter, its title is completely visible, at most 40 pixels below the bar.',
      'That also holds for a link with `#deposit` from outside, and in every window.',
    ],
  },
  discovery: [
    'A sticky element stays in the nearest box around it that can scroll. `overflow: hidden` makes such a box, even though nobody sees a scrollbar. So the bar sticks to `.page`, and `.page` never scrolls.',
    '`overflow: clip` cuts off as well, but it does not make a box that scrolls. The bar looks further up and finds the window.',
    'The chapters stand in a grid, and there every cell is stretched to the height of its row. So the list is as high as the article and has no way to go. `align-self: start` makes it as high as its content.',
    '`scroll-margin-top` on the titles, or `scroll-padding-top` on `html`, says how much room a jump should leave.',
  ],
  tradeoffs: [
    'If you give the shape a box of its own with `overflow: hidden`, `.page` does not need any. That works in every browser, but it needs another HTML.',
    '`overflow: clip` has existed since Safari 16 and Chrome 90. For older ones, `hidden` can stand in the line before it.',
    'A bar that stays costs room. On a phone that lies on its side, three lines of bar are half of the page.',
  ],
  production: [
    'If `sticky` does not work, look at every parent for `overflow`, and look for a missing `top`. Those are most of the cases.',
    '`scroll-padding-top` also helps people with a keyboard: without it, a link can have the focus while it is hidden behind the bar. The WCAG have a rule for that, 2.4.11.',
    'If the bar can have two lines, a fixed number is wrong. Then set a custom property from a `ResizeObserver`.',
  ],
  interview: [
    'What is the difference between `sticky`, `fixed` and `relative`?',
    'Why does a sticky title of a section leave when its section ends, and how is that used in lists of contacts?',
    'Which values of `overflow` make a box that scrolls?',
  ],
} satisfies PageBrief
