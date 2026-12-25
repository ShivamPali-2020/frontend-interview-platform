import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 2,
  roles: ['frontend'],
  setting: 'A pharmacy goes online. People type three letters, expect the rest, and sometimes the list belongs to another medicine.',
  difficulty: 'Refresher',
  concepts: ['requirements', 'caching', 'late answers'],
  plan: {
    label: 'The field and its list send letters to the suggestion client. It looks into the kept answers, and only then asks the CDN. The CDN asks the search service, which reads the catalogue.',
    width: 600,
    height: 344,
    boxes: [
      { id: 'field', label: 'Field and list', x: 0, y: 24, w: 170, colour: 'blue' },
      { id: 'client', label: 'Suggestion client', x: 0, y: 154, w: 170 },
      { id: 'kept', label: 'Kept answers', x: 0, y: 284, w: 170, colour: 'yellow' },
      { id: 'cdn', label: 'CDN', x: 266, y: 154, w: 90, colour: 'yellow' },
      { id: 'search', label: 'Search service', x: 450, y: 154, w: 150, colour: 'pink' },
      { id: 'names', label: 'Catalogue', x: 450, y: 284, w: 150, colour: 'green' },
    ],
    wires: [
      ['field', 'client', 'letters'],
      ['client', 'kept', 'known?'],
      ['client', 'cdn', 'GET ?q=par'],
      ['cdn', 'search', 'new ones'],
      ['search', 'names', 'names'],
    ],
    notes: [
      { text: 'asks after a short pause', x: 190, y: 62 },
      { text: 'answers can come late', x: 232, y: 262 },
    ],
  },
  build: {
    title: 'The same question, all day long',
    minutes: 40,
    locked: ['api.ts'],
    story: [
      'The first version of the search box is online. It asks the server after every single letter, and it forgets every answer at once.',
      'The server team has looked at one evening. Most questions had been answered for the same phone a few seconds before. Many others did not need a server at all: whoever has all medicines with “par” also has those with “para”.',
    ],
    problem: 'Put a small memory between the field and the server. It decides whether a question has to travel.',
    screen: [
      'A field labelled `Medicine`.',
      'A list with the accessible name `Suggestions`, and in it one list item for each medicine, with its name.',
      'While an answer is on its way: `Searching…`, and no list.',
      'Without a match: `No medicine found`.',
      'After a failure: `role="alert"` with `Suggestions are not available`.',
    ],
    requirements: [
      'It asks with `suggest(text)`, once the letters have rested for 200 ms.',
      'Upper and lower case and spaces at the ends make no difference: “ Para” and “para” are the same question, asked as `para`.',
      'An empty field shows no list and no message, and asks nothing.',
      'What you see always belongs to the letters in the field. An answer for other letters is kept, but not shown.',
      'A question that was answered is not asked again. Its list is there at once, without a pause.',
      'An answer with `complete: true` holds every match. For a longer text that begins with the same letters, the list comes out of this answer, at once and without a question.',
      'A failure is not kept. The next time somebody types these letters, the question goes out again.',
    ],
    constraints: ['Only React.', 'The memory stands in a file of its own that knows nothing about React.'],
    edgeCases: [
      'Which older answers may you use for a longer text, and which ones not?',
      'What does `complete` say about an answer without any medicine?',
      'Two answers are on their way. Which one may change the screen?',
    ],
    twist: {
      story: 'On Monday at nine, a medicine is recalled. The pharmacy takes it out of the catalogue within a minute. At half past nine, phones still suggest it, because their memory never ends.',
      requirements: [
        '`api.ts` exports `FRESH_FOR`, in milliseconds. An answer that is older is still shown at once, but the letters in the field are asked again, after the usual pause.',
        'The new answer replaces the old one, on the screen and in the memory. Until then the old list stays, without `Searching…`.',
        'If the question fails this time, the old list stays, too, and nobody sees an error.',
      ],
    },
    discovery: [
      'The list on the screen does not need a state of its own. It follows from two things: the letters in the field, and the memory. Then a late answer cannot do any harm. It goes into the memory, and the screen still asks the memory for the letters in the field.',
      'A memory of answers can answer more than was asked. A complete answer for “par” contains the one for every longer text. An incomplete one does not, because the server has cut it off.',
      'Old and wrong are not the same. Showing the old list while the new one is on its way gives you both: speed now, and the truth a moment later.',
    ],
    tradeoffs: [
      'The filter on the phone has to find the same things as the server. If the server also finds words in the middle, or forgives typing errors, narrowing gives a different list than asking.',
      'A memory in the page is gone after a reload. The HTTP cache of the browser survives it, and needs only a header. But it knows only equal addresses, and cannot narrow.',
      'A pause of 200 ms is a guess. Measure how fast people type on phones, and how long an answer takes.',
    ],
    production: [
      'Limit the memory, for example to a hundred answers, and throw away the one that was not used for the longest time.',
      'Keep it in memory only. On a shared phone, a list of searched medicines in `localStorage` tells too much.',
      'For keyboards and screen readers, build a combobox: arrow keys, `aria-expanded`, `aria-activedescendant`, and a number of results that is announced.',
    ],
    interview: [
      'Why does this version need no rule for late answers?',
      'When is it wrong to narrow an answer on the phone?',
      'What does stale-while-revalidate mean, and where would you never use it?',
    ],
  },
  drawing: {
    task: 'Put the search box of the pharmacy on the board, from the finger to the catalogue. Write on the arrows what travels, as you would in an interview.',
    checklist: [
      { ask: 'What do people see and touch?', words: 'field|input|list|suggestions', why: 'The field and its list. The field shows every letter at once and never waits for the rest.' },
      { ask: 'Who decides whether a question has to travel at all?', words: 'client|debounce|pause|hook|controller|logic', why: 'A small piece of code of its own. It pauses, remembers, and puts answers in order. If it lives inside the field, every team writes it again.' },
      { ask: 'Where do answers wait that you may need again?', words: 'kept|cache|memory|store|map', why: 'In the memory of the page. Going back one letter then costs nothing.' },
      { ask: 'Where can one answer serve many people?', words: 'cdn|edge|proxy', why: 'In a CDN, close to them. Everybody begins with the same few letters, and the list is the same for all.' },
      { ask: 'Who finds the names?', words: 'search|service|server|api|backend', why: 'A search service. The catalogue is too large for a phone, and it changes.' },
      { ask: 'Where do the names come from?', words: 'catalog|database|\\bdb\\b|index', why: 'From the catalogue. Say who changes it, and how long an old name may live on.' },
      { ask: 'What travels? Write it on an arrow.', words: 'get|\\?|query|letters|json|/', why: 'A GET with the letters in the address. Only then can the browser and the CDN keep the answer.' },
      { ask: 'What can come late or fail? Write it where it happens.', words: 'late|fail|down|offline|error|timeout|slow|retry', why: 'Answers overtake each other. Say it before the interviewer does.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Why is a debounce not enough for a search box?',
      a: 'A debounce only makes requests rarer. As soon as an answer takes longer than the pause, two of them can still overlap, and the older one can arrive last. So I also need a rule for late answers: every request gets a number, and the page never goes back to a lower one. And a pause costs time. I keep it short, and save requests elsewhere: with answers that are already in the page, and with copies in a CDN.',
    },
    {
      level: 'Senior',
      q: 'Your search box aborts the old request with every new letter. What do people on a slow network see?',
      a: 'Nothing, as long as they type. Every letter cancels the answer that was on its way, so the first list appears one full round trip after the last letter. Aborting is right when an old answer is worthless, for example after leaving the page. Here, a list for “par” still helps somebody who has typed “para”. I would let it arrive, show it if nothing newer is on the screen, and narrow it to the letters in the field.',
    },
    {
      level: 'Senior',
      q: 'Suggestions can be kept in a variable, in the HTTP cache or in a CDN. Which one do you choose?',
      a: 'They solve different problems, so usually more than one. A variable in the page answers without any delay, and it can even narrow an old answer, but it is gone after a reload. The HTTP cache survives the reload and needs only a GET and a Cache-Control header. The CDN shares answers between people, so the first letters are fast for everybody. It only works if the list is the same for all of them. A personal list is `private`, and never belongs into a shared cache.',
    },
    {
      level: 'Senior',
      q: 'The service behind the suggestions is down. What happens to the search?',
      a: 'It goes on, because suggestions are a help and not a gate. The field keeps working, and Enter opens the normal page of results, which does not depend on this service. I show no big error, and I do not repeat the question on every key, or I keep the service down. After a few failures I pause for a while, and then try once. And I want to hear about it from my monitoring, because nobody complains about a list that is simply missing.',
    },
    {
      level: 'Senior',
      q: 'How does somebody use your suggestions without seeing them?',
      a: 'The field is a combobox. The focus stays in it, `aria-expanded` says whether the list is open, and `aria-activedescendant` points to the suggestion that the arrow keys have reached. Enter takes it, and Escape closes the list. A polite live region says how many suggestions there are, but only after typing has stopped, or it talks over every letter. Then I try it with a real screen reader, because correct attributes alone prove nothing.',
    },
    {
      level: 'Advanced',
      q: 'What is private about a search box, and what does that change in your design?',
      a: 'The letters. In a pharmacy they say what somebody suffers from. With GET they stand in the address, so they land in the log files of servers and proxies, and in every monitoring tool that records addresses. I would keep these logs short and without a user, send no search texts to analytics, and keep answers in memory only, because phones are shared. If the letters must not be in an address at all, I use POST, and I say what that costs: the HTTP cache and the CDN no longer help.',
    },
  ],
  call: 'the search box of an online pharmacy. Customers type the name of a medicine, mostly on cheap phones, and get suggestions while they type. The suggestions are slow, and last week somebody ordered the wrong medicine because of them',
  videos: ['MvKYv-yVUdI', '9EHTOPvmC0Y', '7JdggRsOui8'],
} satisfies DesignBrief
