import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 4,
  title: 'Three theories and no number',
  setting: 'The order page is slow. In the meeting, three people know exactly why.',
  minutes: 17,
  concepts: ['Profiling', 'Profiler', 'React Compiler', 'INP'],
  story: [
    'A thousand lunches on one day, for the first time. There is cake. Only Meera is not happy: when she searches the list of orders, every letter arrives late, and on the old laptop in the kitchen it is hardly usable.',
    'In the meeting, everybody knows the reason. Kabir: "A thousand rows are too many for React." Zoya: "The search goes through all orders, at every letter." Meera: "It is the summary at the top. It adds up everything, again and again."',
    'Three theories, three plans, and each one would take days. You ask only one question: who has measured it?',
  ],
  observe: [
    'Search for "curd", letter by letter. The console shows how long both parts of the page take.',
    'Which theory can you cross out already?',
    'Go deeper into the wide bar. Measure single lines with `performance.now()` or `console.time`, until you have found the one that costs so much.',
  ],
  predict: {
    question: 'Which of these will you find?',
    options: [
      'A thousand rows are simply too much for React.',
      'Searching through a thousand orders at every letter is slow.',
      'Something small inside each row is much more expensive than it looks.',
    ],
    answer: 2,
    why: 'Going through a thousand short texts takes less than a millisecond, and a thousand simple rows are no problem for React. But an expensive line inside a row runs a thousand times.',
  },
  discovery: [
    'The summary is out at once: it takes less than a millisecond. Then the search: `console.time` around `filter` shows nearly nothing. What remains are the rows.',
    'Take something out of the row, and measure again. On our laptop, the rows needed 74 milliseconds. Without the time of day it was 36, and without the price, too, 15. These 15 are React, in the development version, for a thousand rows. It was never the problem.',
    '`new Intl.DateTimeFormat(…)` looks like a small helper. But it loads the rules of a language, a calendar and a time zone. In Chrome on the same laptop, making one takes about 0.03 milliseconds, and using it takes a fiftieth of that. Two formatters were made in every row, at every letter.',
    'All three plans would have failed. A faster search would have saved less than a millisecond, and a simpler summary, too. Fewer rows would only have hidden the reason.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'ms',
    runs: [
      { label: 'Many small bars', note: 'One click on the menu. No bar is wide, but 300 dishes render again, although nothing has changed for them. Medicine: do it **less often**, with `memo`, or with the state further down.', bars: [['App', 0, 61], ['Header', 0, 1], ['Menu', 1, 61], ['Dish 1 to 100', 2, 21, 'bad'], ['Dish 101 to 200', 21, 41, 'bad'], ['Dish 201 to 300', 41, 61, 'bad']] },
      { label: 'One wide bar', note: 'One click on the statistics, and the same 61 milliseconds. But here a single function takes nearly all of them. Medicine: make it **cheaper**, or do it at another time. `memo` would only hide it until the next change.', bars: [['App', 0, 61], ['Header', 0, 1], ['Statistics', 1, 61], ['Title', 1, 2], ['forecast()', 2, 60, 'bad'], ['Chart', 60, 61]] },
    ],
  },
  challenge: 'Find the expensive line, and repair only that. Every row must look exactly as before. The slow work may happen a few times for the whole page, but not for every row.',
  fix: [
    'Both formatters are made once, when the file is loaded. All rows use the same two:',
    { code: `const clock = new Intl.DateTimeFormat('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })\n\nexport const time = (date: Date) => clock.format(date)` },
    'Measure again: on our laptop, the rows take 17 milliseconds instead of 74. No component has changed, no `memo` was added, and no row has disappeared.',
    '`toLocaleTimeString` and `toLocaleString` with options have the same problem, because they make a formatter inside, and you do not see it.',
  ],
  twist: {
    story: 'Kabir has read about the React Compiler: "With that, this would never have happened." Is that right?',
    answer: [
      'Half of it. We have built this very page with the compiler, and counted how often a formatter is made:',
      { code: `                      without    with the compiler\nfirst render            2,001    2,001\ntype "r"                1,201        1\ndelete the letter       2,001    1,601` },
      'When you type, the rows that stay are not calculated again. That is a great difference, and you get it for nothing.',
      'But the first render is as slow as before. And when you delete the letter, the rows that come back are new ones. For them, there is nothing to remember.',
      'So the compiler is good against "too often". Against "too slow", you still have to find the line.',
    ],
  },
  practices: {
    do: [
      'Write down the number before you change anything.',
      'Go from the outside to the inside: page, component, line.',
      'Make expensive helpers once, outside of the component.',
      'Measure with as much data as your biggest customer has.',
    ],
    avoid: [
      'Starting with the repair that you like best.',
      'Trusting numbers from the development build, except for comparing.',
      '`memo` around something that is slow by itself. The first render stays slow.',
    ],
  },
  review: [
    'Put a budget into the project: for example, no interaction over 200 milliseconds on a cheap phone. Then "slow" is no longer a matter of taste.',
    'Measure real people, too. The library `web-vitals` reports INP from their browsers, together with the element that was slow. A laboratory never has all devices.',
    'If you switch on the compiler in an old app, begin with one folder. Look at the lint warnings first, because code that breaks the rules of React may behave differently afterwards.',
  ],
  questions: [
    { level: 'Core', q: 'A page is slow, and your team has three theories. What do you do?', a: 'I measure. I record the slow interaction in the Performance panel, with a slowed-down processor and realistic data, and look for the widest bar. Then I go down to the component and to the line. I change one thing, and I measure again. The theories only help me to decide where I look first.' },
    { level: 'Senior', q: 'What do `actualDuration` and `baseDuration` of the `<Profiler>` tell you?', a: '`actualDuration` is the time that this update really needed for the wrapped part. `baseDuration` estimates what it would need if every component rendered. If both are similar on a small update, nothing was skipped, and memoization is missing or broken. If the actual one is small, it works.' },
    { level: 'Senior', q: 'React finishes in 5 milliseconds, but the click feels slow. Where do you look?', a: 'Outside of React. In the Performance panel I look for long tasks before the handler, for layout and painting after the commit, for effects that read sizes, and for foreign scripts. Many elements or complicated styles make the browser slow, although React has long finished.' },
    { level: 'Senior', q: 'Your team wants to switch on the React Compiler. How do you do it?', a: 'First the lint rules, because the compiler relies on the rules of React. Then I measure a few important interactions, so that I can compare. I switch it on for one folder or one route, run the tests, and look in the DevTools which components were optimised. Existing `useMemo` stays at first, because effects may depend on it.' },
    { level: 'Senior', q: 'Why can `memo` be the wrong answer for a slow component?', a: 'Because it only skips repetitions. If the component is slow by itself, the first render and every real change stay slow. I ask how often and how long. For "too often", memoization or moving state helps. For "too long", the work itself must become cheaper, smaller, or happen later.' },
  ],
  practice: ['cache', 'react-table'],
  docs: ['reference/react/Profiler', 'reference/dev-tools/react-performance-tracks', 'learn/react-compiler/introduction', 'reference/react/useMemo', 'learn/react-developer-tools'],
} satisfies ChapterBrief
