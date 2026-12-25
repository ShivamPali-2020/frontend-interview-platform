import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 5,
  roles: ['frontend'],
  setting: 'A doctor writes “Stop the old medicine” and sees a tick. The patient never gets the message.',
  difficulty: 'Intermediate',
  concepts: ['WebSockets and SSE', 'reconnecting', 'order'],
  plan: {
    label: 'The chat puts messages into the outbox. The line takes them to the gateway, which passes them to the message service. The message service saves them with a number, and wakes closed apps through a push service.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'chat', label: 'Chat', x: 0, y: 24, w: 110, colour: 'blue' },
      { id: 'outbox', label: 'Outbox (disk)', x: 0, y: 154, w: 140, colour: 'yellow' },
      { id: 'line', label: 'Line', x: 240, y: 24, w: 100, colour: 'blue' },
      { id: 'gateway', label: 'Gateway', x: 510, y: 24, w: 120, colour: 'pink' },
      { id: 'service', label: 'Message service', x: 480, y: 154, w: 160, colour: 'pink' },
      { id: 'messages', label: 'Messages', x: 495, y: 284, w: 130, colour: 'green' },
      { id: 'push', label: 'Push service', x: 225, y: 154, w: 130 },
    ],
    wires: [
      ['chat', 'outbox', 'id, text'],
      ['chat', 'line', 'send, got'],
      ['line', 'gateway', 'WebSocket'],
      ['gateway', 'service', 'saved: 18'],
      ['service', 'messages', 'next number'],
      ['service', 'push', 'app closed'],
    ],
    notes: [
      { text: 'send again until it is confirmed', x: 0, y: 262 },
      { text: 'after a break: what came after 17?', x: 0, y: 306 },
    ],
  },
  build: {
    title: 'The tick that lied',
    minutes: 60,
    locked: ['line.ts'],
    story: [
      'The app of the patients shows a tick as soon as somebody taps “Send”. In the lift, in the metro, in the basement of the clinic: always a tick.',
      'A patient wrote “I am allergic to penicillin” in the lift. The tick was there. The message was not.',
    ],
    problem: 'Build an outbox. A tick appears only when the server has said so, and until then the message is not forgotten.',
    screen: [
      'A field `Message` and a button `Send`.',
      'A list with the name `Messages`. Each item contains the text and, for your own messages, its state: `Waiting`, `Sent` or `Delivered`.',
      'While the line is closed: `Connecting…`.',
    ],
    requirements: [
      '`Send` puts the message into the list at once, as `Waiting`, and empties the field. Empty messages are not sent.',
      'Every message gets an id from `newId()`, and keeps it for ever.',
      'If the line is open, the message leaves at once. If not, it waits.',
      'Whenever a line opens, all messages that are not confirmed yet are sent again, in their old order and with their old ids.',
      '`saved` makes a message `Sent`, and `delivered` makes it `Delivered`. A confirmation that comes late never makes a state worse.',
      'Messages from the clinic stand in the same list, without a state. If the same id comes twice, it is there once.',
      'If the line closes, open a new one after `WAIT` milliseconds.',
      'Messages that are not confirmed survive a restart: they are on the `disk`, and after opening the page they are in the list again.',
    ],
    constraints: ['Only React.', 'The rules of the outbox stand in a file that knows nothing about React.'],
    edgeCases: [
      '`delivered` can arrive before `saved`. What do you show?',
      'What is on the disk after everything has been confirmed?',
      'The page closes while the line waits for its next try.',
    ],
    twist: {
      story: 'A patient reads “Take two of them” and never sees the sentence before it: “Not the red ones”. It got lost on the way down. The page had no chance to notice.',
      requirements: [
        'The server numbers all messages of the chat, without holes: `seq` is part of `saved` and `message`. The list is sorted by it. Messages without a number stand at the end.',
        'If a number is missing, there is a hint `A message is missing…`, and the page asks `since(seq)` for everything after the last message before the hole. For one hole, it asks only once.',
        'Whenever a line opens again, the page asks `since(seq)` as well, because a lost message at the end leaves no hole.',
        'When the answer is there, everything is in its place, and the hint is gone. `since` also returns your own messages. One that was waiting is confirmed by that.',
      ],
    },
    discovery: [
      'The screen shows the outbox, not hopes. If a message is in the outbox, it is waiting, and everything else follows from that.',
      'Sending again is only safe because the message keeps its id. The id turns “the same text” into “the same message”.',
      'A number without holes is a small check sum for a conversation. One look at it tells you whether you have everything.',
    ],
    tradeoffs: [
      'Sending everything again when a line opens is simple. A large outbox needs pieces, and a photo needs an upload that can go on where it stopped.',
      'A fixed time until the next try is fine for one phone. For thousands of them, it should grow and contain some chance, or they all come back in the same second.',
      'Only what is not confirmed is on the disk here. A real chat keeps the conversation there, too, and opens without any network.',
    ],
    production: [
      'Use IndexedDB for the disk. It holds more than `localStorage`, and a service worker can read it, too.',
      'Listen to `online` and to `visibilitychange`, and try at once instead of waiting.',
      'Send a heartbeat. A line that died in a tunnel often does not report that it is closed.',
    ],
    interview: [
      'Why does the id come from the phone, and the number from the server?',
      'What exactly does one tick promise in your design?',
      'How would you add “read”, the blue ticks?',
    ],
  },
  drawing: {
    task: 'Draw the way of one message from the doctor to the patient, and the way of its ticks back. Show where a message waits when there is no network.',
    checklist: [
      { ask: 'Where does a message wait before the server has it?', words: 'outbox|queue|pending|disk|indexeddb', why: 'In an outbox on the disk of the phone. It is only empty when everything is confirmed.' },
      { ask: 'What connects the phone with the server?', words: 'websocket|socket|sse|line|connection|poll', why: 'An open line. For a chat it goes in both directions.' },
      { ask: 'Who knows which phone hangs on which line?', words: 'gateway|connection|socket server|hub|presence', why: 'A gateway. It only passes on, so that it can restart without losing a message.' },
      { ask: 'Who decides that a message is safe?', words: 'message service|service|server|api|backend', why: 'The service that saves it. The first tick comes from there, and not one moment earlier.' },
      { ask: 'What tells you the order, and whether something is missing?', words: 'number|seq|order|18|17', why: 'A number for each message of the conversation, without holes.' },
      { ask: 'What happens with a message that nobody confirms?', words: 'again|retry|resend|until|backoff', why: 'It is sent again. The id prevents that it appears twice.' },
      { ask: 'How does a phone catch up after a break?', words: 'after|since|break|sync|missed|catch', why: 'It asks for everything after its last number.' },
      { ask: 'What if the app is closed?', words: 'push|closed|notification|fcm|apns', why: 'A push message wakes the phone. It does not contain the text.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'When do you choose polling, server-sent events or a WebSocket?',
      a: 'I ask who talks, and how often. If something changes every few minutes, polling is enough and needs nothing new. If only the server has news, such as prices or progress, server-sent events are the simplest line: normal HTTP, and the browser opens it again by itself. If both sides talk all the time, as in a chat or a game, I take a WebSocket. Then I have to do more myself: open it again, find dead lines, catch up after a break, and run servers that hold many connections.',
    },
    {
      level: 'Senior',
      q: 'Your chat sends a message, and no confirmation comes back. What does the page know?',
      a: 'Nothing certain. The message can be lost on the way, or the server has saved it and only the confirmation is lost. Waiting longer does not help. So the page keeps the message as “waiting” and sends it again, with the same id. The server recognises the id, does not save it a second time, and confirms again. This way the user never has to decide, and never sees the message twice. The worst thing would be an automatic retry without an id.',
    },
    {
      level: 'Senior',
      q: 'The chat server restarts, and thousands of phones reconnect. What can go wrong?',
      a: 'They all come in the same second, sign in, and ask for what they have missed. The fresh server breaks down again, and the circle begins anew. So a phone waits before it tries: longer after every failure, and with a random part, so that the wave gets flat. The question “what came after number 17” has to be cheap, with an index and a limit. During a planned restart, the server can close its lines in small groups. And while there is no line, the page still works: one can read and write, and the outbox fills up.',
    },
    {
      level: 'Senior',
      q: 'Why do you not sort the messages of a chat by time?',
      a: 'Because there is no common time. Every phone has its own clock, and some are wrong by minutes. An answer could stand above its question. The server sees all messages of a conversation, so it gives each one the next number, and everybody sorts by that. Until a message has its number, it stands at the end on the phone that wrote it. The time is still shown, because people want to know it, but it is only a label. The number has another advantage: a hole in it shows that something is missing.',
    },
    {
      level: 'Senior',
      q: 'How do you show “is typing” in this design?',
      a: 'Over the same line, but with other promises. It is worthless after a few seconds, so I do not save it, do not number it and do not send it again. The page sends it at most every few seconds while somebody types, and the other side hides it by itself if nothing new comes. If the line is slow, I drop it first. That is the point: not everything on one line needs the same guarantee, and the cheap things must not hold back the important ones.',
    },
    {
      level: 'Advanced',
      q: 'A doctor reads the same chat on a phone and on a laptop. What changes in your design?',
      a: 'A person is no longer one line, but several devices. The gateway sends each message to all of them, also the ones that this person has written, and the id prevents doubles on the device that wrote it. “Delivered” now needs a rule: I say it is delivered when the first device has it. Every device keeps its own last number and catches up on its own. “Read” belongs to the person: it is a number for each conversation, it only grows, and each device takes the larger one. That also puts out the badge on the phone when somebody has read the message on the laptop. The outbox stays local, so a message that waits on the phone is not visible on the laptop until the server has it. I would say that openly, because hiding it would be the tick that lies.',
    },
  ],
  call: 'the chat of a clinic. Doctors write to their patients. On Monday a doctor told a patient to stop a medicine and saw a tick, but the patient never got the message',
  videos: ['pOqO51M5FTU'],
} satisfies DesignBrief
