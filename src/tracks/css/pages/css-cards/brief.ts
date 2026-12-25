import type { PageBrief } from '@/kinds/pages'

export default {
  order: 7,
  title: 'Every button at another height',
  setting: 'Seven courses, and no price stands next to another. The last card is as wide as the whole page.',
  difficulty: 'Advanced',
  minutes: 40,
  concepts: ['grid', 'subgrid', 'auto-fill'],
  locked: ['page.html'],
  story: [
    'An evening school shows its courses as cards. In the design, everything stands in line: title next to title, price next to price. In the design, every title has two words.',
    'In real life, one course is called "Bookkeeping for people who have never liked numbers". The prices dance up and down, and people compare the wrong ones. The last card stands alone in its row and has become a banner.',
  ],
  problem: 'Each card knows only its own content, and nothing about its neighbours.',
  screen: [
    '`.courses` with seven times `.course`. Each has a `.title`, a `.text`, a `.price` and a `button`, always in this order.',
    'They put the cards into rows and compare where the four parts begin, in windows from 280 to 1000 pixels.',
    'They also change texts, and look again.',
  ],
  requirements: [
    'All cards are equally wide, in the last row, too. There are as many columns as fit, and a column has at least 200 pixels.',
    'If the window has no room for 200 pixels, there is one column, and nothing sticks out.',
    'In each row, the four parts of all cards begin at the same height, and the cards end at the same height.',
    'This holds for every length of the texts. No part covers another, and nothing is cut off.',
    'Between the cards there are 16 pixels, sideways and downwards.',
  ],
  constraints: ['Only the CSS can be changed.', 'No fixed heights. Nobody knows how long the next title will be.'],
  edgeCases: ['Who could know how high the highest title of a row is?', 'What do the remaining columns do when the last row is not full?'],
  twist: {
    story: 'The school wants to show the course of the month twice as wide. On the first try, there is a hole in the grid, and on phones the page can be pushed sideways.',
    requirements: [
      'The `.month` takes two columns, wherever there are at least two.',
      'With one column, it is like the others, and nothing sticks out.',
      'There are no holes: only the last row may have free places. For that, a later course may move up.',
      'Its parts stand in line with its neighbours, too.',
    ],
  },
  discovery: [
    '`flex: 1 1 200px` lets every row share out its space on its own. If one card is alone, it gets everything. A grid has columns that hold for all rows: `repeat(auto-fill, minmax(200px, 1fr))`.',
    '`minmax(min(200px, 100%), 1fr)` also works where there are not even 200 pixels.',
    'For the parts, the cards must share their rows. Each card spans four rows of the outer grid, and `grid-template-rows: subgrid` places its parts in them. The highest title of a row now sets the height for all.',
    '`grid-auto-flow: dense` fills holes with cards that come later.',
  ],
  tradeoffs: [
    'A card as a column of flexbox with `margin-top: auto` on the price brings the buttons in line, but not the texts. Often that is enough, and it is much simpler.',
    '`auto-fit` instead of `auto-fill` makes the cards wider when there are fewer of them than columns. With one search result, that is a banner again.',
    '`dense` changes only what people see. The keyboard and a screen reader still follow the HTML, so use it only where the order does not matter.',
  ],
  production: [
    'Subgrid has worked in all large browsers since 2023. Behind `@supports (grid-template-rows: subgrid)`, older ones get cards that are simply not in line.',
    'The number of columns can depend on the room of the list and not on the window: with `@container`, the same cards also fit into a sidebar.',
    'Change a text in the developer tools to forty words. Every design has to survive that.',
  ],
  interview: [
    'When do you use flexbox, and when grid?',
    'What is the difference between `auto-fill` and `auto-fit`?',
    'What does `1fr` really mean, and why is `minmax(0, 1fr)` something else?',
  ],
} satisfies PageBrief
