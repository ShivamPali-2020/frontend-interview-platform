import type { PageBrief } from '@/kinds/pages'

export default {
  order: 1,
  title: 'The footer in the middle of the page',
  setting: 'Whoever has only one appointment sees half a page, and then nothing.',
  difficulty: 'Refresher',
  minutes: 20,
  concepts: ['height', 'flexbox', 'overflow'],
  locked: ['page.html'],
  story: [
    'You look after the patient pages of a small clinic. In the test data, everybody has twenty appointments, and the page looks right.',
    'Real patients have one. For them, the footer with the phone number floats in the middle of the screen, and below it the page is white. A colleague has already tried `height: 100%`, and nothing has changed.',
  ],
  problem: 'The page is only as high as its content, and it should be at least as high as the window.',
  screen: [
    '`.page` with a `header`, a `main` and a `footer`. Each appointment is a `.visit`.',
    'They measure where the boxes begin and end, with one appointment and with many. The box "Show past visits" shows more of them, and you can tick it, too.',
    'Whether the window can be scrolled.',
  ],
  requirements: [
    'With one appointment, the footer ends at the lower edge of the window, and nothing can be scrolled.',
    'With many appointments, the footer comes after the last one. It never covers anything.',
    'The green background of `.page` reaches from the first to the last pixel, however long the page is.',
    'Header and footer keep the height that they have now.',
  ],
  constraints: ['Only the CSS can be changed.', 'You do not know the height of the header or the footer. They can have two lines on a phone.'],
  edgeCases: ['100 % of what?', 'What happens to your repair when the page gets longer than the window?'],
  twist: {
    story: 'The clinic has put the page on a wide screen at the reception. There, the phone number and the title should always be visible, whatever somebody scrolls.',
    requirements: [
      'In windows from 800 pixels, header and footer always stay where they are. Only `main` scrolls, and the window itself does not.',
      'In narrower windows, nothing changes.',
    ],
  },
  discovery: [
    'A height in percent needs a parent whose height is known. `body` has none, so `100%` counts as `auto`, and nobody tells you.',
    'The window does know its height: `min-height: 100dvh`. The `min` is the important part. The page may grow with its content, but it never gets smaller than the window.',
    'The rest was right from the beginning. `flex: 1` gives the free space to `main`, as soon as there is some.',
    'For the wide screen, the page gets a fixed height, and `main` its own scrollbar. `overflow: auto` also takes away its smallest height, which is what allows it to be smaller than its content.',
  ],
  tradeoffs: [
    'A grid with `grid-template-rows: auto 1fr auto` does the same without a word about growing.',
    '`dvh` follows the address bar of a phone, which comes and goes. `svh` is the smallest window and `lvh` the largest. For a footer, `dvh` or `svh` are fine.',
    'An area that scrolls by itself needs care: the keyboard must be able to reach it, and on phones two scrollbars confuse people. So only do it where there is room.',
  ],
  production: [
    'Test with none, one, and very many entries. The test data usually has "some".',
    'Older browsers do not know `dvh`. A line with `100vh` before it is enough for them.',
    'If the footer is fixed above a page that scrolls, set `scroll-padding`, or it covers the field that somebody has just reached with Tab.',
  ],
  interview: [
    'What is the difference between `height`, `min-height` and `max-height`, and which one wins?',
    'Why was `100vh` a problem on phones?',
    'When would you use `position: fixed` for a footer, and what does it break?',
  ],
} satisfies PageBrief
