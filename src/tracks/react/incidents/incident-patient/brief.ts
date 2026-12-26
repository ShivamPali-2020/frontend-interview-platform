import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 4,
  title: 'The patient of a colleague',
  setting: 'In a clinic, two doctors share a tablet. One of them presses her name, and reads the blood test of a man who is not her patient.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['debugging', 'logging in and out', 'privacy'],
  locked: ['server.ts'],
  story: [
    'The doctors of a clinic carry tablets. The page says who comes next, and why. Until last month, everybody had a tablet of their own. Now they share them: whoever takes one presses their name.',
  ],
  reports: [
    { who: 'Dr. Iyer', at: '10:12', says: 'I went to room 4, as my tablet said. There sat a patient of Dr. Sen, and mine was still waiting in room 7. My name was on top of the page, but the patient below it was his.' },
    { who: 'Dr. Sen', at: '10:20', says: 'For me, everything was right. But I am always the first one in the morning.' },
    { who: 'Dr. Iyer', at: '10:31', says: 'After a reload, I see my own patient. That was the third time this week. I am not allowed to see these things at all!' },
  ],
  log: [
    '08:00:00 INFO Tablet 2: page opened',
    '08:01:10 INFO Tablet 2: Dr. Sen takes it',
    '08:01:12 INFO Tablet 2: GET /doctors/sen/next 200, Rohan Kapoor, room 4',
    '10:09:30 INFO Tablet 2: Dr. Iyer takes it',
    '10:30:02 INFO Tablet 2: page reloaded, Dr. Iyer takes it',
    '10:30:04 INFO Tablet 2: GET /doctors/iyer/next 200, Lena Fischer, room 7',
  ],
  problem: 'Take the tablet as Dr. Sen, wait for the patient, and then press `Dr. Iyer`. Try it once more with `Lock` in between.',
  suspects: [
    { name: 'The server sends the wrong patient', why: 'Both answers in the log are right. And at 10:09, when Dr. Iyer saw the wrong one, the server had not been asked at all.' },
    { name: 'Dr. Iyer had forgotten to press her name', why: 'The log shows it at 10:09:30, and she saw her own name on top of the page.' },
    { name: 'The page still knows somebody, and not for whom', guilty: true, why: 'Between Dr. Iyer’s turn and the wrong patient, there is no request. So he came from the page itself. It had kept him from the morning, without noting whose patient he is. A reload empties its memory.' },
    { name: 'Two tablets were mixed up', why: 'Everything happened on tablet 2, and a reload of the same tablet has repaired it.' },
  ],
  screen: [
    'Buttons with the names of the doctors, and a button `Lock`.',
    'Two tabs, `Next patient` and `Messages`. In the first one, the name of the patient.',
  ],
  requirements: [
    'Every doctor only ever sees their own patient, also not for a moment another one. That is true with and without `Lock` in between.',
    'With the end of a turn, the page forgets everything about it. Whoever takes the tablet again gets a new answer from the server.',
    'During one turn, the page asks only once: after a look at `Messages`, the patient is there at once.',
  ],
  constraints: ['`server.ts` belongs to somebody else.', 'No reload of the page by the code.'],
  edgeCases: ['Where does something live that is outside of every component? How long?', 'Which state survives when only a prop changes?'],
  twist: {
    story: 'In the cellar, the network is slow. Dr. Sen takes the tablet, waits, gets impatient, and passes it on to Dr. Iyer. She reads the name of her patient, and then it changes in front of her eyes: the answer for Dr. Sen has arrived.',
    requirements: [
      'An answer that arrives after the end of a turn does not appear, whoever has the tablet by then.',
      'It is not kept anywhere either.',
    ],
  },
  discovery: [
    'There are two places that remember too much. The `cache` stands outside of every component, so it lives as long as the page. Its key is `next-patient`, which was right as long as everybody had a tablet of their own.',
    'The state is the second one. From Dr. Sen to Dr. Iyer, only a prop changes. For React, it is the same component at the same place, so `patient` stays, and the effect sees that there is already one.',
    'Something that belongs to a turn should live and die with it. A component for the turn, with the doctor as its `key`, does exactly that. No code has to think of clearing anything.',
    'A request also belongs to a turn. It does not end by itself when the turn is over, so its answer needs to be ignored. That is what the cleanup of an effect is for.',
  ],
  tradeoffs: [
    'A key such as `sen/next-patient` and a `clear()` when somebody locks the tablet would also work. But then every new cache has to think of both, and a late answer fills it again.',
    'A reload with every change of the doctor empties everything for sure. For something as private as this, that is a fair choice. It costs some seconds each time.',
    'With a library such as TanStack Query, the user belongs into the key of every query, and `queryClient.clear()` to the end of a turn.',
  ],
  production: [
    'What the browser knows, a person can find. A shared device should only load what is needed right now, and lock itself.',
    'Also look at `localStorage`, at the cache of the browser and at a service worker. They live even longer than the page.',
    'Such an incident may have to be reported to an authority within a few days. In the EU, the time is 72 hours.',
  ],
  interview: [
    'Which data belongs to a person who is logged in? Where can it hide in a web app?',
    'What does a `key` do that a dependency of an effect does not?',
    'Why does an effect need a cleanup, if the component stays anyway?',
    'How do you test that something is NOT there any more?',
  ],
  report: {
    level: 'Senior',
    q: 'The code was right for two years, until the clinic began to share its tablets. How do you write the report, and what do you check everywhere else?',
    a: 'What happened: from the 1st on, two people use one page after each other. The code was written for one person for each page. That assumption stood nowhere, so nobody could notice that it was no longer true.\n\nThe effect: Dr. Iyer saw data of a patient who is not hers, three times this week. We search the log for every turn without a request after it, to know how often it really was. Whoever is responsible for data protection hears about it today.\n\nThe repair: everything that belongs to a turn lives in one component, which ends with the turn.\n\nEverywhere else: I look for every variable outside of a component and every key in a storage, and ask: whose is it? Does it end when somebody logs out? A test logs in as one person, looks at every page, logs out, logs in as another one, and searches the whole page for the name of the first patient.',
  },
} satisfies IncidentBrief
