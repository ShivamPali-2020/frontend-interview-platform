import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 1,
  title: 'The newest bike is three weeks old',
  setting: 'Sort by price, then choose "Newest first" again, and an old bike stands on top. After a reload, everything is right. So support cannot see it.',
  difficulty: 'Refresher',
  minutes: 20,
  concepts: ['debugging', 'lists', 'shared data'],
  locked: ['bikes.js'],
  story: [
    'People sell their old bikes on this page. New ones are often gone within an hour, so most visitors look at the newest ones first.',
  ],
  reports: [
    { who: 'Leila, buyer', at: '18:05', says: '"Newest first" shows me a bike from three weeks ago at the top. I have missed two good ones because of that.' },
    { who: 'Jonas, support', at: '18:20', says: 'I cannot see it. For me, the newest bike is on top.' },
    { who: 'Leila, buyer', at: '18:24', says: 'After a reload, it was right for me, too. Then I looked for a cheap one, went back to "Newest first", and it was wrong again.' },
  ],
  log: [
    '17:58:12 INFO GET /bikes 200, 6 bikes, the newest first',
    '17:58:40 INFO Leila chooses "Cheapest first"',
    '17:59:15 INFO Leila chooses "Newest first"',
    '18:23:02 INFO GET /bikes 200, 6 bikes, the newest first',
    '18:23:30 INFO Leila chooses "Cheapest first"',
    '18:23:41 INFO Leila chooses "Newest first"',
  ],
  problem: 'Choose `Cheapest first`, and then `Newest first`. Compare the list with the one from the beginning.',
  suspects: [
    { name: 'The server sends the bikes in a wrong order', why: 'It has sent the newest first both times. And it is asked only once, when the page opens. No choice sends a request.' },
    { name: 'The browser shows an old answer', why: 'Then the list would be wrong from the beginning, and a reload would not help.' },
    { name: 'Sorting by price changes more than what one sees', guilty: true, why: 'Before the first "Cheapest first", everything is right. After it, "Newest first" is wrong for good. So something that all views share is no longer what the server has sent.' },
    { name: '"Newest first" compares the dates wrongly', why: 'It compares nothing at all. It relies on the order of the server, and that is right until somebody sorts by price.' },
  ],
  screen: [
    'A select `Order` with the options `Newest first`, `Cheapest first` and `Smallest first`.',
    'A checkbox `With delivery`.',
    'For every bike an item of a list, with its name, its size and its price, such as `₹ 8,000`.',
  ],
  requirements: [
    '`Newest first` always shows the order of the server, whatever somebody has chosen before.',
    '`Cheapest first` sorts by price, and `Smallest first` by size. Bikes with the same size stand in the order of the server.',
  ],
  constraints: ['`bikes.js` belongs to somebody else.', 'The page asks the server only once.'],
  edgeCases: ['Who else looks at the list that you change?', 'Which methods of an array change it, and which ones return a new one?'],
  twist: {
    story: 'The next complaint comes from the sellers. "My bike costs ₹ 9,500, but I have written ₹ 8,000!" Tick `With delivery` a few times, and look at the prices.',
    requirements: [
      '`With delivery` adds the ₹ 500 of `DELIVERY` to every price, once. Without the tick, one sees the price of the seller.',
      'That is also true after changing the order in between.',
    ],
  },
  discovery: [
    '`sort` does not return a new list. It sorts the one that you give it, and returns the same one. Here it is the list from the server, and all views share it.',
    '`toSorted` returns a new list, and so does `[...bikes].sort()`. `reverse` and `splice` also change the list itself, and they have the harmless twins `toReversed` and `toSpliced`.',
    'A new list is not enough when the things in it change. `map` with `bike.price += 500` gives you a new list with the same bikes, and they get more expensive with every tick. A new price needs a new bike: `{ ...bike, price }`.',
  ],
  tradeoffs: [
    'A deep copy of everything before each view would also be right. It costs time and memory for things that nobody changes.',
    'To sort by a date instead of relying on the order of the server is more robust. It needs a date in the data, and the server knows best what "newest" means.',
    'To ask the server for every order is right for long lists of which the browser only has one page.',
  ],
  production: [
    'In TypeScript, `readonly Bike[]` and `Readonly<Bike>` make both mistakes red in the editor.',
    '`toSorted` works in all current browsers since 2023. For older ones, use a copy and `sort`.',
  ],
  interview: [
    'Which array methods change the array? Name four, and their twins.',
    'Why does React not notice such a change?',
    'What is the difference between a shallow and a deep copy, with this list as an example?',
    'Is `sort` stable, and since when can you rely on it?',
  ],
  report: {
    level: 'Core',
    q: 'The wrong order was live for three weeks. Support could not see it, and every test was green. Which test would have found it, and what makes the mistake impossible to write?',
    a: 'A test that does two things after each other: first "Cheapest first", then "Newest first". Every single click was right, only the second one was not. So for a page with a few choices, we test the way back as well.\n\nTo make it impossible: the type of the list is `readonly`, so that `sort` and `+=` are red in the editor. In plain JavaScript, `Object.freeze` in development has the same effect, or a lint rule against methods that change arrays.\n\nFor support: the first question to a customer is no longer "Have you reloaded?" but "What did you do before?". A mistake that goes away after a reload is almost always in something that the page remembers.',
  },
} satisfies IncidentBrief
