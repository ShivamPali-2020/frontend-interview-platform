import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 7,
  roles: ['frontend'],
  setting: 'Platform 4 becomes platform 9, and the page knows it ten seconds too late. So it asks every second now, like 100,000 others.',
  difficulty: 'Intermediate',
  concepts: ['WebSocket, SSE and polling', 'reconnecting', 'heartbeats'],
  plan: {
    label: 'News goes from the timetable to the servers, which keep a line open to each page. Every piece of news has a number and is also stored. After a gap, a page asks for everything that came after the last number it has seen.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'table', label: 'Timetable', x: 0, y: 124, w: 126, colour: 'yellow' },
      { id: 'servers', label: 'Servers', x: 262, y: 124, w: 116, colour: 'green' },
      { id: 'log', label: 'The last news', x: 246, y: 284, w: 148, colour: 'blue' },
      { id: 'first', label: 'A page', x: 526, y: 24, w: 114, colour: 'pink' },
      { id: 'second', label: 'A page', x: 526, y: 224, w: 114, colour: 'pink' },
    ],
    wires: [
      ['table', 'servers', 'platform 9'],
      ['servers', 'log', 'number 8'],
      ['servers', 'first', '8'],
      ['second', 'servers', 'after 5?'],
    ],
    notes: [
      { text: 'it was in a tunnel', x: 500, y: 306 },
      { text: 'one line for each page', x: 410, y: 16 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'When do you take server-sent events, and when a WebSocket?',
      a: 'I ask who speaks. If only the server has something to say, such as scores, a progress bar or the answer of an AI, I take server-sent events. It is a normal HTTP answer that stays open. So the login, the logs and the CDN work as always, and the browser connects again by itself.\n\nIf both sides speak often, I take a WebSocket: a chat, a game, people who write in the same document. For a few messages from the page, SSE together with normal requests is also fine.\n\nAnd I say it openly if polling is enough. A number that may be a minute late does not need an open line.',
    },
    {
      level: 'Senior',
      q: 'You release a new version of the server, and 100,000 pages lose their line at the same moment. What happens, and what do you prepare?',
      a: 'Without preparation, all of them come back in the same second, and each asks for what it has missed. The new servers fall over, the pages try again, and it goes on like that.\n\nSo in the page, I wait before I come back: longer after each failure, and always with some chance in it. On the server, I do not close all lines at once. Old servers take no new pages, and ask their pages in small groups to move.\n\nIt must not matter which server a page gets. So no server is the only one that knows something about a person, and the last news lies in a store that all of them can read.\n\nThe page shows nothing for the first seconds, because usually it is over by then. After that it says that it is offline, and how old its data is. And I would practise it on a normal Tuesday.',
    },
    {
      level: 'Advanced',
      q: 'A phone was in a tunnel. The page says “connected”, but for minutes nothing new arrives. How can that be, and how do you notice it?',
      a: 'Nobody has told the phone that the line is dead. The network is simply gone, or the phone has changed from Wi-Fi to mobile. For the browser, silence looks the same as a quiet day.\n\nSo silence must mean something. The server sends a small message every 20 seconds, even if there is no news. If the page hears nothing for twice as long, it closes the line and opens a new one. It has to be a normal message, because JavaScript in the browser cannot see the pings of the protocol.\n\nI also look when it is likely: when the page comes to the front again, and when the browser says that it is online. Then I check at once and do not wait for the next heartbeat.\n\nAnd I am honest on the screen. “As of 14:02” helps more than a green dot that is wrong.',
    },
  ],
  videos: ['pOqO51M5FTU'],
  sources: [
    ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
    ['HTML Standard: Last-Event-ID', 'https://html.spec.whatwg.org/multipage/server-sent-events.html'],
    ['MDN: The WebSocket API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'],
  ],
} satisfies ConceptBrief
