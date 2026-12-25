import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 6,
  order: 3,
  title: 'The rider who drives backwards',
  setting: 'On the map, the scooter goes forward, back, and forward again. The rider has only ever gone forward.',
  minutes: 18,
  concepts: ['Polling', 'Server-Sent Events', 'WebSockets', 'Order of messages'],
  story: [
    'Customers can watch their lunch come closer now. A small scooter drives from the kitchen to the door, and people love it more than the lunch.',
    'Then the messages begin. "Why is my lunch driving away from me?" "Did they forget something?" One customer has called the rider: turn around, you are going in the wrong direction. The rider was standing at the door.',
    'You ride along for a day. Not a single metre back. But on the phone in your hand, the scooter jumps.',
  ],
  observe: [
    'Watch the scooter for ten seconds. When does it jump back?',
    'Switch to order 8. What do you see for the first moment?',
    'Look into `feed.ts`. Every message has a number. Who counts it?',
  ],
  predict: {
    question: 'The connection to the browser keeps the order of all messages. Why do they arrive in the wrong one?',
    options: [
      'React renders the messages in the wrong order.',
      'They were already in the wrong order when they came to this connection.',
      'The effect runs again at every message, and so there are several connections.',
    ],
    answer: 1,
    why: 'The phone sends every place as a request of its own, and several servers work on them. A slow one passes its message on when newer ones have long gone through. The last connection only keeps the order in which it gets them.',
  },
  discovery: [
    'The code believes that the last message is the newest one. This is true for a phone call, and not for a post office. Messages can overtake each other wherever they do not all go through the same pipe.',
    'You know a relative of this mistake from chapter [[races]]: the answer to an old question arrives late, and overwrites the new one. There, the cure was to forget the old question. Here, there is no question. So the messages themselves have to say how new they are.',
    'The phone numbers its messages, and this is the right place. If a server numbered them on arrival, the late one would simply get a higher number.',
    'There is a second trap behind the first. The rider of order 8 begins at number 1. If your code still remembers number 12 of the other rider, it takes every message for old news, and the scooter never moves.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['The phone of the rider', 'Three servers', 'Your page'],
    frames: [
      { note: 'The phone sends its place, each time as a request of its own.', at: [['1: 100 m', '2: 200 m', '3: 300 m'], [], []] },
      { note: 'Three servers work on them at the same time. The one with number 2 has a bad day.', at: [[], ['1: 100 m', '!2: 200 m', '3: 300 m'], []] },
      { note: 'Number 1 and number 3 get through. The scooter stands at 300 metres, and that is right.', at: [[], ['!2: 200 m'], ['1: 100 m', '+3: 300 m']] },
      { note: 'Now number 2 arrives. Whoever believes the **last** message drives backwards.', at: [[], [], ['1: 100 m', '3: 300 m', '!2: 200 m']] },
      { note: 'Whoever compares the numbers puts it aside. 2 is less than 3, so it is old news.', at: [[], ['2: 200 m'], ['1: 100 m', '+3: 300 m']] },
    ],
  },
  challenge: 'The rider must never drive backwards, whatever arrives. After switching to another order, its rider must appear with the first message, and until then nobody may see the place of the other one.',
  fix: [
    'A message only counts if its number is higher than the one we know. The comparison stands in the updater, because only there you have the newest state for certain:',
    { code: `setPlace((known) => (known && known.number >= message.number ? known : message))` },
    'And every order gets a component of its own, with a `key`:',
    { code: `<Rider key={order} order={order} />` },
    'So nothing of the old rider stays: no place that is shown for a moment, and no number with which the new messages would be compared. You know this from chapter [[reset-state]].',
  ],
  twist: {
    story: 'The rider goes through a tunnel. For three minutes, no message comes. The scooter stands still on the page, and the customer calls: "Has there been an accident?" What do you change?',
    answer: [
      'The page must show the difference between "stands still" and "we do not know". So keep the time of the last message, and say it: "Last seen three minutes ago".',
      { code: `const [now, setNow] = useState(Date.now)\n\nuseEffect(() => {\n  const timer = setInterval(() => setNow(Date.now()), 5000)\n  return () => clearInterval(timer)\n}, [])\n\nconst silent = now - place.receivedAt > 20_000` },
      'You also have to find out whose fault it is. If the server sends a sign of life every few seconds and it does not come, your own connection is broken. If it comes, the rider is in the tunnel.',
      'After the tunnel, the phone will send everything that it has collected, perhaps thirty places at once. The numbers keep that in order, too.',
    ],
  },
  practices: {
    do: [
      'Begin with polling. Change only if it is really too slow or too expensive.',
      'Let the source count, and compare in the updater.',
      'After every new connection, load the state first, and then listen.',
      'Show how old the news is.',
    ],
    avoid: [
      'Believing that the last message is the newest one.',
      'A connection in every component.',
      'A WebSocket only because it sounds modern. You also have to run it.',
      'Setting state a hundred times per second.',
    ],
  },
  review: [
    'What do riders think about being watched? Show the scooter only on the way to this customer, and not before or after. This is a question for Meera, and you should ask it before you build.',
    'A phone that sends its place every second is empty at noon. Every ten seconds are enough, and the page can let the scooter glide in between.',
    'Test the bad cases on purpose: messages that are late, that come twice, and that never come. A pretend feed like the one in the check does this in milliseconds.',
  ],
  questions: [
    { level: 'Core', q: 'Polling, Server-Sent Events or WebSockets: how do you choose?', a: 'I ask how fast people need to know it, and who has to speak. If ten seconds are fine, polling: it is simple and repairs itself. If only the server has news, SSE: normal HTTP, and the browser connects again by itself. If both sides speak all the time, as in a chat or a game, a WebSocket.' },
    { level: 'Senior', q: 'How do you connect a WebSocket with a React app?', a: 'It lives outside of the components, one for the app, not one per component. An effect or a store with `useSyncExternalStore` subscribes, and the cleanup leaves. Messages go into the cache of the query library, or only mark something there as out of date. Connecting again, with growing pauses, belongs to the connection and not to the component.' },
    { level: 'Senior', q: 'Messages arrive in the wrong order, although one connection keeps the order. How can that be, and what do you do?', a: 'They were mixed up before: separate requests of a phone, several servers, or a queue. I number them at their source and ignore everything that is older than what I know. Or the message only says that something has changed, and I load the present state, which cannot be in the wrong order.' },
    { level: 'Senior', q: 'A live connection breaks for a minute. What has to happen when it is back?', a: 'I have missed messages, so listening again is not enough. I load the present state, and then go on with the news, or I tell the server the last number that I have seen. In the meantime, the page says that the data is old. And I wait a random time before connecting, so that not everybody comes back in the same second.' },
    { level: 'Senior', q: 'A feed sends 100 updates per second. How do you keep the page smooth?', a: 'I do not render every message. I write them into a ref or a store, and take over the newest state a few times per second, or once per frame. For lists, I collect the messages and add them together. If that is still too much, I draw on a canvas, or ask the server to send less.' },
  ],
  practice: ['retry', 'pubsub', 'store', 'latest-only'],
  docs: ['learn/synchronizing-with-effects', 'learn/lifecycle-of-reactive-effects', 'reference/react/useSyncExternalStore', 'learn/preserving-and-resetting-state'],
} satisfies ChapterBrief
