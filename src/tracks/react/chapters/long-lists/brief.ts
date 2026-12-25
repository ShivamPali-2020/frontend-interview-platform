import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 5,
  title: 'Five thousand rows, and Lata sees six',
  setting: 'The accounts open the orders of a week. The laptop starts to hum.',
  minutes: 18,
  concepts: ['Windowing', 'Virtualization', 'content-visibility', 'Overscan'],
  story: [
    'Dabba has a new colleague. Lata does the accounts, and compares the orders of the week with the money in the bank every Friday, line by line.',
    'Lata presses "Open the week", and waits. You have made every row as cheap as possible, in chapter [[profiling]]. But now there are 5,000 of them. And while the page draws row 4,999, Lata looks at the first six.',
    'A search does not help this time. Lata really goes through all of them, and puts a tick at each one.',
  ],
  observe: [
    'Press "Open the week". The console says how long React needed for the list.',
    'Tick order 2, scroll far down, and come back. The tick is still there. Keep this in mind.',
    'How many rows can you see, and how many does the page have?',
  ],
  predict: {
    question: 'Suppose you wrap `Row` in `memo`. What does that change when Lata opens the week?',
    options: [
      'Nothing. All 5,000 rows are drawn for the first time, so there is nothing to skip.',
      'React only draws the rows that are visible.',
      'It takes half the time, because every row is only calculated once.',
    ],
    answer: 0,
    why: '`memo` compares with the last time, and here there is no last time. It also does not know what is visible. The only cure is to draw fewer rows.',
  },
  discovery: [
    'Six rows are visible, and 5,000 are drawn. Everybody has to work for the other 4,994: React, the browser and the memory.',
    'Which rows are visible is a simple question, because all have the same height: `Math.floor(scrollTop / 48)` is the number of the first one. A few more, and you have all of them.',
    'The tall empty box around them keeps the scrollbar honest. Every row gets its place in it by hand: number times height.',
    'And then the trap: the tick. Before, every row lived as long as the list, so its own state was a good place. Now a row disappears when it leaves the window, and its state goes with it. What has to survive must live above.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Only in the array', 'On the page', 'Only in the array, below'],
    frames: [
      { note: 'Lata opens the week. Five rows are on the page, and the others are only numbers in an array.', at: [[], ['order 1', 'order 2', 'order 3', 'order 4', 'order 5'], ['order 6', 'order 7', 'order 8', '… 4,992 more']] },
      { note: 'Lata scrolls by two rows. Orders 1 and 2 leave the page, and 6 and 7 arrive. The three in the middle keep their elements, because they keep their `key`.', at: [['order 1', 'order 2'], ['order 3', 'order 4', 'order 5', '+order 6', '+order 7'], ['order 8', '… 4,992 more']] },
      { note: 'If the tick lived in row 2, it has just disappeared with it.', at: [['order 1', '!order 2'], ['order 3', 'order 4', 'order 5', 'order 6', 'order 7'], ['order 8', '… 4,992 more']] },
      { note: 'Back at the top. Orders 1 and 2 are **new** rows. A tick that lives above the list is still there.', at: [[], ['+order 1', '+order 2', 'order 3', 'order 4', 'order 5'], ['order 6', 'order 7', 'order 8', '… 4,992 more']] },
    ],
  },
  challenge: 'Never more than 40 rows may be on the page. Scrolling must show the right orders at the right place, and the scrollbar must be as long as before. And a tick must still be there after scrolling away and back. `HEIGHT` and `ROW` already have the right values.',
  fix: [
    'The list only remembers the number of the first visible row. From that, it cuts out what is visible, and four rows more on each side:',
    { code: `const first = Math.max(0, top - EXTRA)\nconst visible = orders.slice(first, top + Math.ceil(HEIGHT / ROW) + 1 + EXTRA)` },
    'Every row stands in a tall box of `orders.length * ROW` pixels, at the place `(first + i) * ROW`.',
    'The ticks have moved out of the rows, into a `Set` of numbers above them. The row is now a controlled component: it shows what it is told, and reports what was clicked. Chapter [[controlled]] has more about this.',
  ],
  twist: {
    story: 'Lata presses Ctrl+F and types "4711". The browser says: nothing found. "But I have the invoice right here!" What do you offer?',
    answer: [
      'The browser searches the page, and order 4711 is not on the page. There are three honest ways.',
      '**A search field of your own.** It looks into the array and scrolls to the row, or shows only the matches. For somebody who does accounts, this is better than Ctrl+F anyway.',
      '**`content-visibility: auto`** instead of windowing. All rows are on the page, so the browser finds them. But React has to draw all 5,000 once.',
      '**Pages of 50 rows**, with a number in the address. Boring, and very good: it can be linked, it can be printed, and Lata can go on tomorrow at page 37.',
      'There is no best way without knowing the task. So ask the person who works with it.',
    ],
  },
  practices: {
    do: [
      'Ask first whether somebody needs the whole list.',
      'Keep the number of the first row in the state, not the pixels.',
      'Keep everything that must survive above the list, with the id of the row.',
      'Take a library as soon as rows have different heights.',
    ],
    avoid: [
      'Windowing for 100 rows. It costs more than it gives.',
      'The index as `key`. After scrolling, another order would sit in the same element.',
      'Forgetting people who do not scroll: keyboard, screen reader, printer, Ctrl+F.',
    ],
  },
  review: [
    'The server is a part of this, too. If you load 5,000 orders to show six, you have only moved the problem. Load in parts, with a cursor.',
    'A real `<table>` cannot place its rows freely. Libraries put an empty row above and below, with the height of what is missing.',
    'Browsers have a greatest height. In Chrome, an element ends at about 33 million pixels, so at rows of 48 pixels after some 700,000 rows. Then you need pages, or a trick.',
  ],
  questions: [
    { level: 'Core', q: 'What is windowing, and when do you use it?', a: 'I only draw the rows that are visible, plus a few above and below, inside a box that is as tall as the whole list. I use it when there are thousands of rows and scrolling itself is the task. Before that, I ask whether search, filters or pages would help people more.' },
    { level: 'Senior', q: 'What do you lose when you virtualize a list?', a: 'Everything that relied on the elements: state inside of rows, the focus, the search of the browser, the position for screen readers, and printing. So state moves above the list, I add `aria-setsize` and `aria-posinset`, offer my own search, and think about where the focus goes.' },
    { level: 'Senior', q: 'How do you virtualize rows whose heights you do not know?', a: 'With an estimate that is corrected. I guess the height of every row, draw the visible ones, measure them with a `ResizeObserver`, and remember the results. When something above the window turns out to be different, the scroll position is adjusted. That is hard to get right, so I use a library.' },
    { level: 'Senior', q: 'What does `content-visibility: auto` do, and how is it different from windowing?', a: 'It lets the browser skip layout and painting inside of elements that are far away. The elements stay in the page, so search and screen readers work. But React still renders every row, and they need memory. With `contain-intrinsic-size`, I give an estimated size for the scrollbar.' },
    { level: 'Senior', q: 'Why does `memo` not make the first display of 5,000 rows faster?', a: '`memo` skips a component if its props are the same as the last time. At the first render there is no last time, so all of them run, and the comparison comes on top. For the first display, only fewer rows help.' },
  ],
  practice: ['virtual-list', 'react-table'],
  docs: ['learn/rendering-lists', 'reference/react/Profiler', 'reference/react/useDeferredValue', 'learn/preserving-and-resetting-state'],
} satisfies ChapterBrief
