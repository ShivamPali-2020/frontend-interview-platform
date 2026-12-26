import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 7,
  title: 'The Cancel button that does nothing',
  setting: 'The school office has chosen the wrong file and presses "Cancel", five times. Nothing happens, and then all 1,500 wrong pupils are in the system.',
  difficulty: 'Advanced',
  minutes: 40,
  concepts: ['debugging', 'a page that freezes', 'long work'],
  locked: ['school.js'],
  story: [
    'At the beginning of the year, the office of a school imports a file with all new pupils. The page compares every row with the pupils who are already there. That happens in the browser, and it is a lot of computing.',
  ],
  reports: [
    { who: 'Mrs Weber, office', at: '09:15', says: 'I took the file of last year by mistake. I pressed "Cancel" right away, five times! The page was like frozen. Then it said that everything was imported.' },
    { who: 'Mrs Weber, office', at: '09:16', says: 'I did not see the bar move either. It was empty, and then it was full.' },
    { who: 'Dev, who wrote it', at: '09:40', says: 'I do not understand it. The code asks before every single row whether somebody has cancelled. There is even a test for it, and it is green.' },
  ],
  log: [
    '09:14:02 INFO Import of pupils-2024.csv begins, 1,500 rows',
    '09:14:04 WARN Long task: the page was busy for 1,640 ms',
    '09:14:04 INFO 1,500 pupils imported',
    '09:14:04 INFO Click on "Cancel", handled 1,480 ms after it happened',
  ],
  problem: 'Press `Import`, and then `Cancel` as fast as you can. Watch the bar, too.',
  suspects: [
    { name: 'The button is not connected', why: 'The click stands in the log, and it was handled. Only much too late, when there was nothing left to cancel.' },
    { name: 'The server is too slow', why: 'There is no server in it. Between the beginning and the end, there is no request in the log, only a page that is busy.' },
    { name: 'The page never stops for a moment, so it hears no click', guilty: true, why: 'Everything happens in one long task of 1,640 ms. Clicks and drawing have to wait until it is over. That is why the bar did not move either.' },
    { name: 'The code does not ask whether somebody has cancelled', why: 'It asks 1,500 times. And each time the answer is no, and that is right: the click has not arrived yet.' },
  ],
  screen: [
    'Two buttons, `Import` and `Cancel`.',
    'An element with `role="status"`. While it runs: `{n} of 1,500 rows`. Then `1,500 pupils imported`, or `Cancelled. Nothing was imported`.',
  ],
  requirements: [
    '`Cancel` ends the import within 0.2 seconds. After it, one can import again.',
    'While it runs, one sees how far it is.',
    'Without `Cancel`, all rows arrive.',
  ],
  constraints: ['`school.js` belongs to somebody else. How long a row takes, you cannot change.', 'No worker. The question is how the page itself can stay awake.'],
  edgeCases: ['There is an `await` in the loop. What does the browser do at that moment?', 'Why is the test of Dev green?'],
  twist: {
    story: 'The office is happy. Then the administration of the whole district calls: "Since your repair, our import takes more than a minute. It used to be there at once!" They have 20,000 rows, and each of them is quick. Choose `whole-district.csv` and try it.',
    requirements: [
      '20,000 quick rows are imported in less than two seconds.',
      '`Cancel` is still quick, also in files in which a row takes 20 ms.',
    ],
  },
  discovery: [
    '`await` stops the function, but not the page. If the promise is already settled, the rest runs as a microtask, and the browser does all of those before it looks at a click or draws anything. 1,500 of them after each other are one long task.',
    'A turn for the browser needs a new task, for example with `setTimeout`. Then the click is handled, `abort` is called, and the next question gets the answer yes.',
    'A pause after every row is too much of a good thing. After a few of them, browsers wait at least 4 ms for each `setTimeout`, so 20,000 rows cost more than a minute, almost all of it waiting.',
    'A pause after every hundred rows would be fast here and too slow in a file with slow rows. What people notice is time, not rows. So look at the clock: work for up to 40 ms, then let the browser have its turn.',
  ],
  tradeoffs: [
    '`scheduler.yield()` is made for this. It lets the browser have its turn without the 4 ms, and your work goes on before other tasks that wait. Not every browser has it yet, so it needs a way around.',
    'A worker takes the work away from the page completely. That is the best answer for real files. But then the pupils have to be copied there, and one more file has to be built and loaded.',
    'Best of all: the server compares. It has all pupils anyway, and nobody has to keep the tab open.',
  ],
  production: [
    'A task of more than 50 ms counts as long. The number that Google measures for how quickly a page answers is called INP, and 200 ms or less are good.',
    'If you import into a database, "Cancel" also has to take back what has already arrived. Here, nothing leaves the function before the end, so there is nothing to clean up.',
    'Show what will happen before the import: "1,500 rows, 1,488 of them are already there". Then nobody needs "Cancel".',
  ],
  interview: [
    'What is the difference between a task and a microtask? What happens between two tasks, and what does not happen between two microtasks?',
    'How do you find out which code blocks a page of your users?',
    'When do you take a worker, and when is a pause enough?',
    'Why can a loop with `await` still freeze the page?',
  ],
  report: {
    level: 'Senior',
    q: 'There was a test for "Cancel", and it was green all the time. What did it test, and what would a test look like that finds this mistake?',
    a: 'It cancelled before it began: it called `abort()`, then started the import, and expected an error. That proves that the code asks. It does not prove that anybody can answer while it runs.\n\nA better test behaves like Mrs Weber: start the import, wait for a tenth of a second, press "Cancel", and measure how long it takes. With the old code, the test does not even get to press the button before everything is over.\n\nA second test counts how often the number of rows changes on the way. If it jumps from 0 to 1,500, the page was frozen.\n\nAnd for the live site: we send how long clicks wait until they are handled, with the page and the button. "Cancel, 1,480 ms" would have been on top of that list, without a phone call from the office.',
  },
} satisfies IncidentBrief
