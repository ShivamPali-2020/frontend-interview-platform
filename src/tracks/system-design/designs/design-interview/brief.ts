import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 1,
  roles: ['frontend'],
  setting: 'Somebody says: “Please design a page for the bus stop.” Then it is quiet, and you hold the pen.',
  difficulty: 'Refresher',
  concepts: ['the seven stops', 'questions', 'time'],
  plan: {
    label: 'The page shows its own copy at once, and asks the CDN every 20 seconds. The CDN asks the bus server at most every 10 seconds. The buses send their position to the server. The timetable is a file that the page loads once a day into its own copy.',
    width: 640,
    height: 264,
    boxes: [
      { id: 'page', label: 'Page', x: 0, y: 24, w: 100, colour: 'blue' },
      { id: 'cdn', label: 'CDN', x: 268, y: 24, w: 90, colour: 'green' },
      { id: 'server', label: 'Bus server', x: 500, y: 24, w: 120, colour: 'pink' },
      { id: 'copy', label: 'Own copy', x: 0, y: 154, w: 120, colour: 'yellow' },
      { id: 'table', label: 'Timetable', x: 253, y: 154, w: 120, colour: 'green' },
      { id: 'buses', label: 'Buses', x: 510, y: 154, w: 100 },
    ],
    wires: [
      ['page', 'cdn', 'every 20 s'],
      ['cdn', 'server', '10 s old'],
      ['buses', 'server', 'position'],
      ['page', 'copy', 'at once'],
      ['copy', 'table', 'once a day'],
      ['cdn', 'table', 'a file'],
    ],
    notes: [
      { text: 'no network? the timetable', x: 0, y: 256 },
      { text: 'always say how old it is', x: 330, y: 256 },
    ],
  },
  drawing: {
    task: 'Draw the page for the next bus, and take only seven minutes. Speak aloud while you draw, as if somebody sat next to you.',
    checklist: [
      { ask: 'What does somebody see before the first answer arrives?', words: 'copy|at once|cache|stored', why: 'What the phone already has: the stop, the timetable, and the last answer.' },
      { ask: 'Who answers if a whole city looks at the same time?', words: 'cdn|cache|edge', why: 'A CDN. Everybody at one stop gets the same answer.' },
      { ask: 'How does the server know where a bus is?', words: 'position|buses|gps', why: 'Each bus sends its position.' },
      { ask: 'How often does the page ask again?', words: 'every|seconds|20 s|poll', why: 'Every 20 seconds. The buses do not know more themselves.' },
      { ask: 'How old may an answer be?', words: 'old|age|fresh', why: 'Some seconds. And the page says how old it is.' },
      { ask: 'What does one see without a network?', words: 'timetable|offline|no network', why: 'The timetable, and the words “according to the timetable”.' },
      { ask: 'Do your arrows say what travels on them?', words: 'position|file|once a day', why: 'An arrow without a word is only a line. The interviewer reads the arrows.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'The interviewer says: “Design a news feed”, and looks at you. What do you do in the first two minutes?',
      a: 'I do not draw. First I say in one sentence what I have understood, so that a wrong idea shows up at once. Then I tell my plan: a few questions, a few numbers, the big picture, and then one or two parts in depth. That gives the interviewer the chance to say what they care about. Then I ask about people and not about technology: who uses it, on which devices, and what is the most important thing they do there? What must never happen? What is not part of today? I write the answers in a corner of the board, because I will need them later as reasons. After four or five minutes I stop, also with open questions, and say what I assume.',
    },
    {
      level: 'Senior',
      q: 'How is a design interview for the frontend different from one for the backend?',
      a: 'In the backend, the talk is about many requests that meet in one place: data, load, and servers that fail. In the frontend, everything exists a million times, once on each device, and nobody controls them. So the questions are different: what is loaded first, and what can wait? Where does the state live, and which copy of the data is the true one? What does somebody see while something is missing, late or wrong? How does it feel on a cheap phone, with a keyboard, or with a screen reader? The server is one box in my picture, and I say what I need from it, for example the shape of an answer or a cursor for the next page. I would not spend ten minutes on its database, unless the interviewer asks me to.',
    },
    {
      level: 'Senior',
      q: 'The interviewer asks about a technology that you have never used. What do you say?',
      a: 'The truth, and then something useful. For example: “I have not used WebTransport. I know it is meant for connections where some messages may get lost. Here I would first look at whether late positions hurt us at all.” So I say what I know, what I do not know, and how I would find out. Then I go back to the problem, because the name of a tool is seldom the point. Guessing is dangerous. One wrong claim that I defend costs more trust than ten honest gaps, since afterwards nobody knows which of my other sentences were guesses, too.',
    },
    {
      level: 'Senior',
      q: 'You have chosen a way, and the interviewer says: “I would have done that differently.” How do you react?',
      a: 'I ask what they would do, and I mean it. Often they know something about the problem that I have not asked about. Then I compare both ways with the requirements on the board: “Yours is faster for the first visit. Mine works offline. You said that people stand in a tunnel, so I would stay with mine. Without the tunnel, I would take yours.” That is the whole skill: a decision has a reason, and with another reason it changes. I do not give in just to be polite, and I do not fight for my idea. Sometimes the sentence is only a test to see which of the two I do.',
    },
    {
      level: 'Senior',
      q: 'Ten minutes are left, and only the big picture is finished. What do you do?',
      a: 'I say it aloud: “We have ten minutes. I would like to go into one part, and keep three minutes for what can go wrong. Is that fine for you?” Then I choose the part that would hurt most if it were wrong, and not the one I know best. I explain two possible ways, choose one, and say why. For the other parts, one sentence each is enough: “For the images I would use a CDN and fixed sizes. I can go deeper, if you like.” The end has to stay: one thing that will break, and the price of my design. A small picture with a clear end is stronger than a large one that stops in the middle of a sentence.',
    },
    {
      level: 'Advanced',
      q: 'Two people draw almost the same picture. One gets an offer as a senior, and the other one does not. What was different?',
      a: 'What they said between the boxes. The senior asked questions whose answers changed the design, and pointed back to them later. They said early which part was hard, and spent the time there. For each large decision they named another way, and the moment at which they would change their mind. They talked about the life after the first release: how do we find out that it is slow for people in the train, how do we take a version back, what does it cost the team to look after this? They also left things out on purpose, and said so: “For 200 users, I would not build any of this.” And they led the talk without holding on to it. When the interviewer changed something, they first said what stays the same, and then what changes. All of that can be practised. The best way is to explain a design to somebody aloud, with a clock on the table.',
    },
  ],
  call: 'a page for the bus stops of a city. People stand in the rain and want to know when the next bus comes. Last week, the old page said “in four minutes” for half an hour, and the bus had left long ago',
  videos: ['HlonaoKQrJ4', 'MsKyeVbHRZs', 'BFtynL_k6s4'],
} satisfies DesignBrief
