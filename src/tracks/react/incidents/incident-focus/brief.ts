import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 1,
  title: 'One letter, then nothing',
  setting: 'Somebody writes the names of 140 wedding guests. After every letter, one has to click into the field again.',
  difficulty: 'Refresher',
  minutes: 25,
  concepts: ['debugging', 'forms', 'components'],
  locked: ['plan.ts'],
  story: [
    'With this page, couples plan their wedding: who comes, and who sits at which table. Until last week, one could only look at the lists. Now one can also write in them.',
  ],
  reports: [
    { who: 'Divya, bride', at: '20:15', says: 'I type "P", and then the field is asleep. Click, "r", click, "i". At this speed, we marry next year.' },
    { who: 'Arnav, groom', at: '20:19', says: 'Same on my laptop and on my phone. With the names of the tables, too.' },
    { who: 'Kiran, support', at: '20:40', says: 'The letter itself always arrives. Only the cursor is gone after it.' },
  ],
  log: [
    '20:14:03 INFO focus is in "Guest 3"',
    '20:14:04 INFO "Guest 3" has changed: "P"',
    '20:14:04 INFO focus is nowhere (document.activeElement is body)',
    '20:14:06 INFO click on "Guest 3", focus is in "Guest 3"',
    '20:14:07 INFO "Guest 3" has changed: "Pr"',
    '20:14:07 INFO focus is nowhere (document.activeElement is body)',
    '20:15:00 INFO focus() and blur() have not been called since the page was opened',
  ],
  problem: 'Click into the name of a guest, and write a word. Then do the same with the name of a table.',
  suspects: [
    { name: 'The keyboard of the phone', why: 'Arnav has the same on his laptop, with a real one.' },
    { name: 'Some code moves the focus away', why: 'Nobody has called `focus` or `blur`. And if somebody had moved it, it would be somewhere else now, and not nowhere.' },
    { name: 'After every letter, it is another field', guilty: true, why: 'The focus belongs to one element of the page. If that element is thrown away and a new one is put in its place, it looks the same, but the focus is gone, and nobody had to call `blur` for it.' },
    { name: 'The page is too slow', why: 'Every letter arrives, and at once. A slow page would swallow letters or show them late.' },
  ],
  screen: [
    'Text fields `Guest {n}` and `Table {n}`, counted from 1.',
    'For a name with more than 20 letters: `Too long for the card`.',
  ],
  requirements: [
    'One can write a name without a pause, for guests and for tables. The focus stays in the field.',
    'The field stays the same element of the page while somebody writes.',
  ],
  constraints: ['Do not put the focus back by hand. That would hide the cause, and the keyboard of a phone would jump.', '`plan.ts` cannot be changed.'],
  edgeCases: ['How does React decide whether something is still the same component?', 'What does a `key` promise?'],
  twist: {
    story: 'Everybody can write again. Then the aunt from Thiruvananthapuram gets her place: "Lakshmi Venkataraman Subramanian". In the middle of her name, the cursor is gone once more. Only for long names, and always at the same letter.',
    requirements: ['The focus also stays when the hint `Too long for the card` appears, and when it goes away again.'],
  },
  discovery: [
    'React compares the page before and after. At the same place, it asks: is it the same component, with the same `key`? If not, it throws the old one away, with its state, its element and the focus in it.',
    '`Row` is defined inside of `App`. Every render makes a new function, and a new function is a new component. So after every letter, all rows are thrown away and built again. Define components at the top of a file, and pass what they need as props.',
    'The `key` of a table is its name, and the name changes while one writes it. A `key` has to belong to the thing for as long as the thing exists. An `id` does, a text in a field does not.',
    'With the hint, the field moves into another parent. For React, that is another place, and so another field. If the frame is always there and only the hint comes and goes, the field stays where it is. Chapter [[reset-state]] has more about it.',
  ],
  tradeoffs: [
    'Calling `Row({ … })` like a function instead of using it as a component also helps, because React then sees no component at all. But then it can have no hooks of its own, and the next person will not understand why.',
    '`defaultValue`, and saving only in `onBlur`, would hide the mistake, because the page is not rendered while somebody writes. With the next thing that renders it, such as a clock, the half-written name is gone.',
  ],
  production: [
    'The official rules of ESLint for React have one against components inside of components: `react-hooks/static-components`.',
    'If the state of a row is lost, one notices it at once. If a row is only rebuilt, one does not. The Profiler of the React DevTools shows "This is the first time the component rendered" for it, again and again.',
  ],
  interview: [
    'When does React keep a component, and when does it build a new one?',
    'Why is a name a bad key, even if every name is unique?',
    'When do you change a `key` on purpose?',
    'What is lost when an element is built again? Name three things.',
  ],
  report: {
    level: 'Core',
    q: 'Everybody who opened the page saw this mistake at the first letter, and still it went live. What was missing, and what stops it next time?',
    a: 'What was missing is one minute with the keyboard. We had tests, but they set the value of the field in one go: `fireEvent.change(field, …)`. That works also if the field is replaced afterwards.\n\nThe new test writes like a person: a click, then letter by letter with `user.keyboard`, and at the end the whole word has to stand there, and the focus still has to be in the field.\n\nA lint rule finds components that are defined inside of others. It is on now, and it has found two more places.\n\nAnd whoever changes a form shows it in the pull request with a short recording. For something that one feels with the hands, this is quicker than any discussion.',
  },
} satisfies IncidentBrief
