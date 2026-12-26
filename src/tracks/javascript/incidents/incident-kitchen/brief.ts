import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 6,
  title: 'Slower with every hour',
  setting: 'In the morning, the screen in the kitchen reacts at once. At nine in the evening, a tap takes two seconds, with the same number of orders on it.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['debugging', 'pages that stay open', 'performance'],
  locked: ['clock.js', 'kitchen.js', 'bell.js'],
  story: [
    'A tablet hangs in the kitchen of a restaurant. It shows the open orders, and how long somebody has been waiting for each of them. It asks for new orders every second, and nobody touches it from ten in the morning until eleven at night.',
  ],
  reports: [
    { who: 'Aziz, kitchen', at: '21:02', says: 'The screen is so slow again that the minutes jump. We need it most at this time of the day!' },
    { who: 'Aziz, kitchen', at: '21:06', says: 'We have reloaded it, and now it flies. We do that every evening. Is that normal?' },
    { who: 'Lina, owner', at: '21:30', says: 'I can buy a new tablet, if that helps. This one is three years old.' },
  ],
  log: [
    '10:00:00 INFO Screen started, 5 orders: 7 timers, a tap waits 0.0 s',
    '12:00:00 INFO 5 orders: 36,007 timers, a tap waits 0.3 s',
    '21:00:00 WARN 5 orders: 198,007 timers, a tap waits 1.8 s',
    '21:04:12 INFO Page reloaded, 5 orders: 7 timers, a tap waits 0.0 s',
  ],
  problem: 'Watch the line `Timers that are running` for half a minute. There are never more than four orders on the screen.',
  suspects: [
    { name: 'The tablet is too old', why: 'It is as old at 21:04 as at 21:00. A reload makes the page younger, and not the tablet.' },
    { name: 'Too many orders in the evening', why: 'There are five in the morning, five at noon and five at nine. After the reload, the same five are no problem.' },
    { name: 'The Wi-Fi in the kitchen', why: 'A tap needs no network. And after the reload, the orders come through the same Wi-Fi.' },
    { name: 'Something starts again and again, and never ends', guilty: true, why: 'Five orders and 198,007 timers: every hour, 18,000 new ones, which is five for every second. Each of them still does its work every second, for cards that nobody sees any more.' },
  ],
  screen: [
    'For every open order an item of a list, with `Order {number}`, the dish, and how long it has been waiting, such as `1:05`.',
    'The checks use a clock of their own instead of `clock.js`. So every timer has to come from `every`.',
  ],
  requirements: [
    'However long the page is open and however often orders change: there are never more timers than orders on the screen, plus three.',
    'The time of every order still moves on every second.',
    'The open orders are still loaded again every `REFRESH` milliseconds.',
  ],
  constraints: ['`clock.js`, `kitchen.js` and `bell.js` belong to somebody else.', 'No reload by the page itself. That would hide it.'],
  edgeCases: ['Who stops something that you have started?', 'What still points to a card that is no longer on the screen?'],
  twist: {
    story: 'Since the repair, nobody has to reload the tablet in the evening any more, and it stays on for weeks. On the second morning, the bell is silent. The first forty orders come and nobody hears them. Wait until the numbers begin again: a day in this kitchen has only eight orders.',
    requirements: [
      'The bell rings once for every order that comes onto the screen, also if an order of yesterday had the same number.',
      'For an order that stays on the screen, it does not ring again.',
    ],
  },
  discovery: [
    'Every refresh builds new cards, and every card starts its own timer. The old card leaves the page, but its timer does not know that. It keeps running, and because it needs the card, the card cannot be thrown away either.',
    'Either the one who starts something also stops it, or there is only one timer for all cards. The second way is shorter here, and there is nothing to forget.',
    'The list of numbers that have already rung has the same illness, only more quietly. It grows and grows, and nobody ever takes something out. What it should know is not "Which numbers have I ever seen?" but "Which orders stand on the screen now?".',
    'The reload every evening was hiding the second mistake. A repair can wake up another one, so look at what people did to live with the first.',
  ],
  tradeoffs: [
    'To keep the cards, and only add and remove what changes, is even less work for the browser. For five cards, nobody would notice.',
    'A `WeakRef` or a `FinalizationRegistry` looks clever here. But when something is cleaned up is then up to the browser, and a timer that runs is not garbage.',
    'A reload every night is a fair net for a screen on a wall. But it is no repair, and it should stand next to it, not in its place.',
  ],
  production: [
    'In the DevTools, "Performance monitor" shows the number of nodes and listeners while the page runs. Two snapshots of the memory, some minutes apart, show what has been added.',
    'Every `addEventListener`, `setInterval`, observer and subscription has the same question: who ends it? With an `AbortSignal`, one call can end many listeners.',
    'Send the length of long tasks to your monitoring, together with how long the page has been open.',
  ],
  interview: [
    'How do you find out what grows in a page that gets slower?',
    'Why does a timer keep an element alive that is no longer in the document?',
    'Which things do you have to clean up yourself, and which ones does the browser clean up for you?',
    'How would you test this without waiting for eleven hours?',
  ],
  report: {
    level: 'Senior',
    q: 'For months, the kitchen reloaded the screen every evening and thought that this was normal. How do you find such a mistake before people get used to it?',
    a: 'In a test, with a clock that we move ourselves: open the page, let a whole day pass, and count. There may not be more timers, listeners and elements than in the first minute. That takes some milliseconds, and it would have been red from the first day.\n\nIn production, numbers per hour that a page has been open. An average over all visitors hides it, because most of them leave after two minutes. The kitchen is the only one that stays for eleven hours.\n\nAnd by asking. "Do you do anything so that it works?" brings more to light than "Is something broken?". A reload every evening is a bug report that nobody has written.\n\nIn code reviews, I look for pairs: whoever starts something shows in the same change where it ends.',
  },
} satisfies IncidentBrief
