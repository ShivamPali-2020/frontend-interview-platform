import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 2,
  title: 'Forty requests a second',
  setting: 'Since the release at eleven, the server has been sweating. There are 28 people on the site, and they ask 1,120 times a second for the same rooms.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['debugging', 'effects', 'traffic'],
  locked: ['api.ts', 'Counter.tsx'],
  story: [
    'On this page, people look for a room for the weekend. Since the release of today, they can also filter by price. The list loads itself again from time to time, because rooms come and go.',
  ],
  reports: [
    { who: 'Noor, who looks after the servers', at: '11:06', says: 'What have you released? /rooms has 1,120 requests a second, and yesterday at this time there were three.' },
    { who: 'Ines, looking for a room', at: '11:20', says: 'Your page says "One moment …", and the fan of my laptop is louder than my music.' },
    { who: 'Noor, who looks after the servers', at: '11:24', says: 'It is no attack. They are all real visitors, and each of them asks the same thing about forty times a second. Also those who don’t touch anything.' },
  ],
  log: [
    '11:00:00 INFO Release 73 is live: filter by price',
    '11:05:00 WARN GET /rooms: 1,120 requests a second from 28 open pages',
    '11:05:00 INFO one page, one second: 40 times /rooms?city=Goa&guests=2&price=0-5000',
    '11:05:00 INFO an answer takes 25 ms',
    '11:20:00 ERROR GET /rooms: no free connection',
  ],
  problem: 'Open the page, touch nothing, and look at the counter at the bottom.',
  suspects: [
    { name: 'A button that sends twice', why: 'Nobody clicks forty times a second. And it also happens to people who do nothing.' },
    { name: 'The clock that loads the list again', why: 'It is set to ten seconds, and nobody has changed it. That would be one request in ten seconds, and not four hundred.' },
    { name: 'Every answer causes the next request', guilty: true, why: 'An answer takes 25 ms, and there are forty requests a second: 40 times 25 is a thousand. So the next one starts exactly when an answer arrives. The page runs in circles, as fast as the server lets it.' },
    { name: 'Too many visitors', why: 'There are 28 of them. Yesterday, as many of them made three requests a second.' },
  ],
  screen: [
    'Three selects: `City`, `Guests` and `Up to`. A text field `Notes for the trip`.',
    'For every room its name.',
    'The checks count how often `findRooms` is called. The preview runs in Strict Mode, so there you see one request more at the beginning.',
  ],
  requirements: [
    'One request when the page opens, one for every change of a filter, and one every `REFRESH` milliseconds. Nothing else.',
    'Whatever else happens on the page, such as writing a note, sends none.',
    'The list belongs to the filters that are chosen now, also if an older answer arrives late.',
  ],
  constraints: ['`api.ts` and `Counter.tsx` cannot be changed.', '`useRooms` still gets all filters as one object. Other pages use it like that, too.'],
  edgeCases: ['When does React think that a dependency has changed?', 'What does `{ a: 1 } === { a: 1 }` say?'],
  twist: {
    story: 'The server is calm again. But at night there are more requests than on some days, with nobody on the site. Noor finds the reason: hundreds of people have left the page open in a tab, somewhere behind twenty others, and it goes on asking. A browser slows down the clock of a hidden page, but does not stop it.',
    requirements: [
      'While the page is hidden (`document.visibilityState`), it asks nobody.',
      'When somebody comes back, it asks at once, and then every `REFRESH` milliseconds again.',
    ],
  },
  discovery: [
    '`useRooms({ city, guests, price })` makes a new object in every render. React compares dependencies with `Object.is`, and two objects are never the same, whatever is in them. So the effect runs after every render.',
    'That alone would only be a waste. It becomes a circle because the effect changes the state: the answer calls `setRooms`, that causes a render, the render makes a new object, and the effect starts the next request.',
    'What decides is inside of the object: a city and three numbers. Take them out, and use them as dependencies. The array with the price has to be taken apart as well, because it is also new every time.',
    'An open page is not a page that somebody sees. `visibilitychange` tells you the difference, and it is just one more thing on which the effect depends. Chapter [[effect-life]] has more about it.',
  ],
  tradeoffs: [
    '`useMemo` around the object in `App` also breaks the circle. But then every page that uses the hook has to think of it, and the next one will forget it.',
    'The React Compiler would remember the object by itself in many cases. An effect should still not depend on that.',
    '`JSON.stringify(filters)` as a dependency works for any filters. It is short, but the order of the keys counts, and the types are gone.',
    'A library for server data compares keys by their content and stops in hidden tabs, too. For more than one list, take one. Chapter [[server-state]] shows why.',
  ],
  production: [
    'The server needs a limit for each visitor. A mistake in one page must not take the site away from everybody.',
    'Watch the number of requests for each open page after a release. In a test, count the calls after half a second.',
    'If you can, release to one person in twenty first.',
  ],
  interview: [
    'How does React compare dependencies? Which types are dangerous there?',
    'Name three ways to stop such a circle, and say which one you would choose here.',
    'Why did nobody see it on their own computer?',
    'What should a page do that nobody is looking at?',
  ],
  report: {
    level: 'Senior',
    q: 'The change was small, two people had looked at it, and it took the server down within twenty minutes. How do you make sure that such a circle never reaches everybody again?',
    a: 'First a net, then the cause. The net: the server answers one visitor at most ten times a second, and after that with 429. Then a mistake in our page hurts one person and not all of them.\n\nThe release: it goes to a few visitors first, and somebody looks at one number, the requests for each open page. It had jumped from 0.1 to 40 within a minute. With an alarm on it, the release takes itself back.\n\nThe test: open the page, wait for half a second, count the requests. This test belongs to every hook that loads something.\n\nThe code: the hook takes its object apart itself, so that nobody who uses it can do it wrong. And in reviews, I ask about every effect: which of its dependencies is new in every render?',
  },
} satisfies IncidentBrief
