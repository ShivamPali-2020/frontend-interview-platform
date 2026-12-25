import type { AppBrief } from '@/kinds/apps'

export default {
  order: 14,
  title: 'The seat that stayed alone',
  setting: 'A family buys the seats 2 to 5. Seat 1 stays empty all evening, because nobody goes to the cinema alone.',
  difficulty: 'Intermediate',
  minutes: 60,
  concepts: ['rules about neighbours', 'calculating instead of saving', 'drawing only what changes'],
  locked: ['data.ts'],
  story: [
    'A small cinema sells its seats online. In the evening, every row has holes of one seat. The owner has counted them: eleven percent of all seats, every night.',
    'At the counter, that never happened. The woman who sold the tickets simply said: "Move one seat to the left, please."',
  ],
  problem: 'The plan must say the same sentence as the woman at the counter, before somebody pays.',
  screen: [
    'Each seat is a button. Its name comes from `labelOf(row, number)` in `data.ts`, such as `C4`. Chosen seats have `aria-pressed="true"`.',
    'The chosen seats and the price, for example `Your seats: C4, C5` and `Total: ₹1,800`. Without a choice, `Choose your seats`.',
    'For every seat that would stay alone, a text such as `C3 would stay alone` in an element with `role="alert"`.',
    'A button `Book`. After a click, the page says `Enjoy the film`.',
  ],
  requirements: [
    'In `data.ts`, every sign of `seats` is a place: `.` is free, `x` is taken, and `_` is an aisle. Seats are numbered from 1 in each row, and an aisle has no number.',
    'Taken seats are disabled. A click chooses a seat, another one gives it back.',
    'Nobody can choose more than `MOST` seats. With that many, all other seats are disabled.',
    'The chosen seats are listed in the order of the plan, no matter in which order somebody has clicked.',
    'A free seat stays alone if there is no free seat next to it: only taken or chosen ones, an aisle or the wall. Seats that were alone before anybody chose something do not count.',
    '`Book` is disabled without a choice, and as long as a seat would stay alone.',
  ],
  constraints: ['Only React.', '`data.ts` cannot be changed.'],
  edgeCases: ['Is a seat next to an aisle alone sooner than others?', 'What do you save, if all rules depend on which seats are chosen?'],
  twist: {
    story: 'The rule works, and another company wants the page: a stadium with several thousand seats. There, a click takes half a second. And people look for five seats next to each other with their finger on the screen.',
    requirements: [
      'A click draws only the seats that change. Each seat calls `labelOf` exactly once when it is drawn, and nobody else calls it, so the checks can count.',
      'A field `How many?` and a button `Find seats` choose that many seats next to each other: free, in one row, without an aisle in between, and so that no seat stays alone.',
      'It takes the row with the highest `view` in which this is possible, and there the place that is closest to the middle of the row. If two are equally close, it takes the left one.',
      'For the middle, aisles count as places, too. The row `.._...` has six places, so its middle is between the third and the fourth.',
      'What was chosen before is given back first. If there is no place, the choice is empty, and the page says `No 5 seats next to each other` in an element with `role="alert"`.',
    ],
  },
  discovery: [
    'The only state is which seats are chosen. Prices, warnings and disabled buttons follow from it.',
    'The rule becomes short when a row is a text in which chosen seats are taken, too. Then a seat is alone if there is no `.` on its left or right.',
    '`memo` only helps if all props stay the same. A new function for each seat undoes everything.',
  ],
  tradeoffs: [
    'The rule protects the cinema, not the guests. Many sellers turn it off when a row is nearly full, or shortly before the film.',
    'Thousands of buttons are slow at first, however well they are memorised. Very large plans are drawn on a canvas, and then you have to build the keyboard and the names yourself.',
    'Finding the best seats in the browser is fast, but only the server knows what has been sold a second ago.',
  ],
  production: [
    'Hold the seats on the server for some minutes, and show how much time is left.',
    'Give wheelchair places and their companions a rule of their own.',
    'Colour alone does not tell which seat is taken. Use a sign as well.',
  ],
  interview: [
    'Which data would you save for a seat, and which would you calculate?',
    'How do you find out that a click draws too much?',
    'How would you test the rule about lonely seats without drawing anything?',
    'How does the plan change if prices depend on the seat and not on the row?',
  ],
} satisfies AppBrief
