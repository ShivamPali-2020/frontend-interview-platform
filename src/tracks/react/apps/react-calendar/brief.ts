import type { AppBrief } from '@/kinds/apps'

export default {
  order: 12,
  title: 'Two families, one key',
  setting: 'Saturday, three o’clock: two families stand in front of the same house by the sea. Both have a confirmation.',
  difficulty: 'Advanced',
  minutes: 80,
  concepts: ['dates without time zones', 'choosing a range', 'a grid for the keyboard'],
  locked: ['data.ts', 'api.ts'],
  story: [
    'You work for somebody who rents out a house by the sea. The old calendar asks: is this day free? So nobody can arrive on the day on which others leave, and the house is empty every other weekend.',
    'Somebody has loosened this rule. Now two families can book the same Saturday to Saturday.',
  ],
  problem: 'People choose days, but a house is rented by the night. The calendar must allow exactly the stays that are possible.',
  screen: [
    'The month as a heading, such as `December 2026`, and the buttons `Previous month` and `Next month`.',
    'An element with `role="grid"`: a row with seven elements `columnheader`, then the weeks as rows with seven elements `gridcell`. Weeks begin on Monday, and only days of this month are shown.',
    'In its cell, each day is a button. Its name comes from `nameOf(day)` in `data.ts`, such as `7 December 2026`. Chosen days have `aria-pressed="true"`.',
    'Days that cannot be chosen are disabled, with `disabled` or with `aria-disabled="true"`.',
    'In an element with `role="status"`: `Choose the day you arrive`, then `Choose the day you leave`, then for example `7 December 2026 to 10 December 2026, 3 nights`.',
    'A button `Book`, which is disabled until both days are chosen. After booking, the status says `The house is yours`.',
  ],
  requirements: [
    'The calendar begins with the month of `TODAY`. Before that, there is nothing to choose, and `Previous month` is disabled in this month.',
    '`takenNights` names nights by the day on which they begin. `2026-12-12` is the night from the 12th to the 13th.',
    'The first click chooses the day of arrival, the second one the day of departure. All days from the one to the other are chosen, at both ends.',
    'Nobody can stay for a taken night. But one can leave on the day on which others arrive, and arrive on the day on which others leave.',
    'While somebody chooses the departure, days behind a taken night are disabled. A click on a day before the arrival makes it the new arrival.',
    'When both days are chosen, the next click begins a new stay.',
    'A stay may go over the end of a month. `Book` calls `book(arrival, departure)` from `api.ts`. One night is `1 night`.',
  ],
  constraints: ['Only React. No library for dates.', '`data.ts` and `api.ts` cannot be changed.'],
  edgeCases: ['How do you add one day to a day, if one day in March has only 23 hours?', 'Is a taken day the same as a taken night?'],
  twist: {
    story: 'A guest writes that she cannot use a mouse, and that it takes her thirty-one presses of Tab to get through December. And since the house stands in a magazine, two people often book in the same minute.',
    requirements: [
      'Exactly one day can be reached with Tab (`tabindex="0"`), all others have `-1`. At first it is `TODAY`, then the day that had the focus last. In a month without it, it is the first day that is not in the past.',
      'The arrow keys left and right go one day back and forth, up and down one week. Home and End go to the Monday and the Sunday of the week.',
      'Page Up and Page Down go to the same day in the month before or after. If that month is shorter, they go to its last day.',
      'The month on the screen follows the focus. The focus never goes to a day before `TODAY`, and stays where it is instead.',
      'Days that cannot be chosen can still have the focus, so they need `aria-disabled` instead of `disabled`.',
      'If somebody was faster, `book` fails with an error that has a list `nights`. Then those nights are taken, the stay is empty again, and `Somebody was faster` stands in an element with `role="alert"` until the next day is chosen.',
    ],
  },
  discovery: [
    'The question is never "is this day free?", but "are all nights between these two days free?". With one function for that, both ends of a stay behave by themselves.',
    'A text such as `2026-12-07` can be compared and sorted, and it means the same day everywhere. `new Date("2026-12-07")` is midnight in London, and in New York it is still the evening before.',
    'The month that you see follows from the day with the focus. Two separate values for them would drift apart.',
  ],
  tradeoffs: [
    'Two fields with `type="date"` cost nothing, and every phone has a good calendar for them. They only cannot show which nights are taken.',
    'Moving through months with the keyboard and with the buttons at the same time needs rules. Write them down before you write code.',
    'Showing two months next to each other helps with stays over the end of a month, but only on wide screens.',
  ],
  production: [
    'The database decides: one row for each house and night, with a unique key. Then two bookings of the same night cannot exist.',
    '`Temporal.PlainDate` is made for days without a time. Look at which browsers have it before you rely on it.',
    'Prices, shortest stays and days on which one can arrive are rules for nights as well.',
  ],
  interview: [
    'Why is a day the wrong unit for this problem?',
    'How would you test that your calendar works in every time zone?',
    'What does a screen reader say in your grid, and what would you still add?',
    'How would you show that nights are being taken while somebody is looking?',
  ],
} satisfies AppBrief
