import type { PageBrief } from '@/kinds/pages'

export default {
  order: 2,
  title: 'The price that left its card',
  setting: 'One cheese has a long name, and its price hangs next to the card.',
  difficulty: 'Refresher',
  minutes: 25,
  concepts: ['flexbox', 'overflow', 'long texts'],
  locked: ['page.html'],
  story: [
    'You build the cart of a small food shop. For two years, everything they sold was called "Bread" or "Jam". On Monday, a cheese from Savoy arrived.',
    'Its name is longer than the card. The price has left the card on the right, and the photo has been squeezed. On a phone, the price is gone completely, and three customers have already asked what the cheese costs.',
  ],
  problem: 'A single long text pushes everything else out of its row.',
  screen: [
    'Each product is an `.item` with a `.photo`, a `.name`, a `.maker` and a `.price`.',
    'They measure the edges of these boxes, in windows from 280 to 1000 pixels.',
    'For a text that is cut off: `text-overflow`, and that a part of it is really hidden.',
  ],
  requirements: [
    'In every card, the price is complete and ends 12 pixels before the right edge of the card.',
    'A photo is always 48 by 48 pixels.',
    'A name that is too long stays on one line and ends with `…`. The same goes for the maker.',
    'A text that fits is not cut off.',
    'No text lies on top of the price, not even in a window of 280 pixels.',
  ],
  constraints: ['Only the CSS can be changed.', 'No fixed width for the text. The shop runs on phones and on computers.'],
  edgeCases: ['The name already has `text-overflow: ellipsis`. Why does nobody see the dots?', 'Who in this row may get smaller, and who must not?'],
  twist: {
    story: 'The dots help, but on small phones only "Tomme de…" is left, and there are three of them. Two customers got the wrong cheese.',
    requirements: [
      'In windows below 400 pixels, a name may take two lines. Only if that is not enough does it end with `…`.',
      'In windows from 400 pixels, nothing changes.',
      'Short names still take one line, and the price and the photo stay as they are.',
    ],
  },
  discovery: [
    'Every child of a flexbox begins with `min-width: auto`. It means: never narrower than your content. The name is told not to break, so its content is the whole name, and the text box does not shrink.',
    'So the row is too long. The photo is the only one that can give in, and it does. The price is pushed out.',
    '`min-width: 0` on the text box allows it to be smaller than its content. Only then is there something to cut off, and the dots appear. They were right from the beginning, but in the wrong company.',
  ],
  tradeoffs: [
    '`overflow: hidden` on the text box has the same effect, because the smallest width of such a box is zero. It also cuts off shadows and focus rings.',
    'A grid with `48px minmax(0, 1fr) auto` says the same in one line. For a row with three fixed parts I like it even more.',
    'Dots hide information. If people have to tell things apart by their end, two lines are better than one.',
  ],
  production: [
    'Try every component once with a very long word, with an empty text, and with German or Finnish.',
    'Give the full name to those who need it, for example on the page of the product. A `title` attribute does not help on phones.',
    'Amounts with `font-variant-numeric: tabular-nums` stand exactly below each other.',
  ],
  interview: [
    'What does `flex: 1` stand for, in all three parts?',
    'Why does a grid with `1fr` have the same problem, and what is the repair there?',
    'How do you find the element that is too wide on a page that you do not know?',
  ],
} satisfies PageBrief
