import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 3,
  title: 'The cake came a day too early',
  setting: 'In New York, everybody was born one day earlier than in Delhi. The data is the same, and one of the two teams eats its cake on the wrong day.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['debugging', 'dates', 'time zones'],
  locked: ['people.js', 'clock.js'],
  story: [
    'A company with offices around the world has a small page with everybody’s birthday. The offices order their cakes by it.',
    'The select `Seen from` shows the page as somebody at another place sees it. Without it, nobody in Delhi could understand the complaint.',
  ],
  reports: [
    { who: 'Grace, New York', at: '09:12', says: 'The cake for Lena has come today. Very nice, but she was born on the 15th, and that is tomorrow. The page says 14 March.' },
    { who: 'Vikram, Delhi', at: '18:50', says: 'Here it says 15 March. Did somebody just change it?' },
    { who: 'Grace, New York', at: '09:31', says: 'I looked myself up: born on 29 February, and the page says 28. Ravi was born on New Year’s Day, and it says 31 December.' },
  ],
  log: [
    '18:48:03 INFO GET /people from Delhi 200: Lena Fischer, born 1994-03-15',
    '18:49:40 INFO GET /people from New_York 200: Lena Fischer, born 1994-03-15',
    '18:52:10 INFO No changes to the table "people" in the last 30 days',
  ],
  problem: 'Choose another place in `Seen from`, and compare the birthdays with the ones in `people.js`.',
  suspects: [
    { name: 'The data is wrong', why: 'The server sends 1994-03-15 to both of them, and nobody has changed it.' },
    { name: 'Leap years', why: 'Grace was born in one, Lena and Ravi were not. And all three are one day early.' },
    { name: 'A day turns into a moment on the way', guilty: true, why: 'The server sends days without a time. For everybody west of London, they arrive one day earlier. So somewhere the day gets a time, midnight in London, and at that moment it is still the evening before in New York.' },
    { name: 'The clocks have just gone forward in New York', why: 'That is one hour, and only in summer. Ravi’s birthday is in January, when both are on winter time, and his is wrong as well.' },
  ],
  screen: [
    'A select `Seen from` with the places of `people.js`.',
    'For every person an item of a list, with the name and the birthday, such as `15 March`.',
    'An element with `role="status"`: `Happy birthday, {name}!`, or `No birthday today`.',
  ],
  requirements: [
    'Everybody sees the day that stands in the data, from wherever they look.',
    'It is still written like `15 March`.',
  ],
  constraints: ['`people.js` and `clock.js` belong to somebody else.', 'The page has to work for every time zone, not only for the four in the list.'],
  edgeCases: ['Is a birthday a moment? In which zone does it begin?', 'Adding twelve hours seems to help. For whom does it not?'],
  twist: {
    story: 'The list is right now. But on the evening of 14 March, the screen in the kitchen in New York says: "Happy birthday, Lena Fischer!" People begin to sing, and Lena explains for the second time that it is tomorrow. The clock of this page stands at exactly that moment.',
    requirements: [
      '`Happy birthday` appears as long as it is that day at the chosen place: from midnight to midnight there.',
      'What counts as now is `now()` from `clock.js`.',
    ],
  },
  discovery: [
    '`new Date("1994-03-15")` is a moment, not a day: midnight in UTC. In New York it is 19:00 on the 14th then. `toLocaleDateString` with the zone of New York is right about that, only the question was wrong.',
    'A birthday has no time and no place. So it must not travel through a zone at all: read it and write it in the same one, for example in UTC.',
    'It is a trap with a trap in it: a text with only a date is read as UTC, but with a time, such as `1994-03-15T00:00`, it is read in the zone of the computer.',
    '"Today" is the other way around. It comes from a moment, and which day that is depends on where one stands. `toISOString` always gives the day in London, more or less.',
  ],
  tradeoffs: [
    'Cutting the text into pieces, `born.split("-")`, needs no `Date` at all. Only the name of the month then needs a list, or `Intl` again.',
    'Adding twelve hours moves the mistake to the other side of the world: in Auckland, everybody is a day too late then.',
    '`Temporal.PlainDate` is made for exactly this: a day without a time and without a zone. Look at which browsers your visitors use before you rely on it.',
  ],
  production: [
    'In a database, a day belongs into a column of the type `date`, and not into a timestamp. Otherwise the server makes the same mistake once more.',
    'Let your tests run in a zone far away from yours, with `TZ=America/New_York` for Node. In Delhi and in London, this mistake is invisible.',
    'Who was born on 29 February? Ask them when they want their cake.',
  ],
  interview: [
    'What is the difference between a moment and a day in the calendar? Name two examples of each.',
    'How does JavaScript read `2026-03-15`, and how `2026-03-15T00:00`?',
    'A meeting is every Monday at 9:00 in Berlin. What do you save?',
    'Why is storing everything in UTC not always the answer?',
  ],
  report: {
    level: 'Senior',
    q: 'The team that wrote the birthdays sits in Delhi, and for them everything was right. How could the mistake live for so long, and how do you make it visible for everybody who writes code here?',
    a: 'It could live because it is only visible west of London, and nobody of us sits there. Delhi is ahead of UTC, so midnight in UTC is already the right day.\n\nTo make it visible: our tests run twice, once with `TZ=America/New_York` and once with `TZ=Pacific/Auckland`. One behind and one far ahead of UTC, so a mistake in either direction turns red, wherever we sit.\n\nIn the code, a day and a moment get different names and types: `born` is a text such as "1994-03-15", and nobody may put it into `new Date` outside of one small file. That file has the two functions, and the comment that explains the difference.\n\nAnd I would search for the same thing elsewhere: holidays, the due date of invoices, the first day of a job. Whoever reads one day wrongly, reads all of them wrongly.',
  },
} satisfies IncidentBrief
