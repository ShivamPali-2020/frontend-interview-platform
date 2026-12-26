import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 5,
  title: 'A white page for old friends',
  setting: 'A page for learning words opens for everybody who is new, and stays white for those who were already here last year. They are the ones with hundreds of words in it.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['debugging', 'data in the browser', 'releases'],
  locked: ['visitors.js'],
  story: [
    'On this page, people collect words of a new language. There is no account: everything is saved in their own browser. Since the release of this morning, every word also has a level from 0 to 5.',
    'With the select `The browser of` you can open the page as one of three people does.',
  ],
  reports: [
    { who: 'Oscar', at: '08:40', says: 'The page is completely white. No message, nothing. I have been learning here every day since last winter!' },
    { who: 'Mira', at: '09:05', says: 'Works for me, and I love it. I found you yesterday.' },
    { who: 'Oscar', at: '09:12', says: 'I have reloaded, and restarted the computer. On my phone, where I had never opened it, the page works. But without my words, of course.' },
  ],
  log: [
    '08:00:00 INFO Release 40 is live: every word has a level',
    '08:31:12 ERROR 14 visitors: TypeError: Cannot read properties of undefined (reading \'map\')',
    '08:40:55 INFO These 14 have been here for more than 300 days',
    '09:10:20 INFO 212 new visitors since the release, no error',
    '09:15:02 ERROR 51 visitors: TypeError: Cannot read properties of undefined (reading \'map\')',
  ],
  problem: 'Open the page with the browser of Mira, and then with the one of Oscar. In `visitors.js` you see what each of them has saved, word for word.',
  suspects: [
    { name: 'The server is too slow for so many visitors', why: 'Then it would hit everybody, and a new visitor as often as an old one. And the page of Oscar’s phone opens.' },
    { name: 'Oscar has an old browser', why: 'Restarting did not help, and the error speaks of missing data, not of an unknown command. What the 14 have in common is not their browser, but how long they have been here.' },
    { name: 'His browser still has the files of the old release', why: 'The old files would work with his old data. And the error comes from the new code: only that one asks for a list with levels.' },
    { name: 'His words are saved in a form that the new code does not know', guilty: true, why: 'Whoever is new gets the new form from the beginning. Whoever has been here for long still has the old one in the browser, and no release can reach it there. The code expects something in it that is not there.' },
  ],
  screen: [
    'A select `The browser of` with the names of `visitors.js`. It is part of our tools, and it is there also when the page stays white.',
    'For every word an item of a list, with the word and `Level {n}`.',
    'A text field `New word` and a button `Add`.',
  ],
  requirements: [
    'Whoever has words from last year sees all of them again, in the same order and with level 0.',
    'What the page saves has the new form: `{ "version": 2, "words": [{ "text", "level" }] }`. With it, the page still opens the next time.',
    'Whatever is saved there, the page opens. If nobody can read it, it begins without words.',
  ],
  constraints: ['`visitors.js` stands for the browsers of other people. You cannot go there and repair it.', 'Nobody loses a word.'],
  edgeCases: ['How long does something live that you have saved in the browser of somebody else?', 'Which forms have you ever saved there?'],
  twist: {
    story: 'In the evening, release 41 goes live with a third form, has a mistake, and is taken back after ten minutes. Vera opened it in these ten minutes. Now her browser has data from the future, and your page cannot read it. She sees an empty list, adds a word, and with that she has overwritten 300 others.',
    requirements: [
      'If something was saved by a newer version, the page says `A newer version has saved your words`, in an element with `role="alert"`.',
      'It leaves everything as it is: one cannot add a word, and nothing is written.',
    ],
  },
  discovery: [
    'Your code is new for everybody at the same moment. The data in the browsers is not: it is as old as the last visit. So the code meets every form that you have ever saved.',
    'Whoever saves something for later writes a version next to it, and whoever reads it brings it up to date first, step by step: from 1 to 2, and later from 2 to 3. After that, the rest of the code knows only one form.',
    'A `catch` that begins with an empty list looks like a repair. The page opens, and with the first new word, the old ones are gone for good.',
    'The way back is part of a release. If you may have to take it back, the version before has to cope with what the new one has saved, at least by leaving it alone.',
  ],
  tradeoffs: [
    'Bringing everything up to date only when something is saved keeps the old text for longer. Then every visit does the work again.',
    'A new key for every form, such as `words.v3`, leaves the old data untouched, so that a way back is easy. But then somebody has to clean up.',
    'With an account, the server could bring the data up to date for everybody. But then it needs an account.',
  ],
  production: [
    'Saving can fail, too: the space is limited, and some people block it. Then the page should say so, instead of losing words silently.',
    'Keep a text that nobody can read under another key before you overwrite it. Maybe you can read it tomorrow.',
    'Watch errors right after a release, and separately for people who are new and those who are not.',
  ],
  interview: [
    'Which data does a release not reach? Name three places.',
    'How do you test code with data that was saved a year ago?',
    'When do you delete the code that reads the oldest form?',
    'What has to be true so that you can take a release back at any time?',
  ],
  report: {
    level: 'Advanced',
    q: 'All your tests were green, and the first 51 people who saw the error were your most loyal ones. What do you change about how you save, test and release?',
    a: 'Save: next to everything that lives longer than a page stands a version. One function reads it, and brings every old form up to the newest one. Nothing else in the code touches the storage.\n\nTest: our tests always began with an empty browser, so they were all "new". Now there is a small folder with real texts from every version that we have ever saved, and every one of them has to open. Whoever changes the form adds the last one to it.\n\nRelease: a new form goes live in two steps. First a release that can read it, and later one that writes it. So we can always go back by one step without anybody losing something.\n\nNotice: the page sent the errors, but nobody looked for 75 minutes. An alarm compares the error rate before and after a release. And a white page gets a net: a sentence that says what has happened and that the words are still there.',
  },
} satisfies IncidentBrief
