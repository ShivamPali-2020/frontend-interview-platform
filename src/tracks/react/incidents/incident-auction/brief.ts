import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 5,
  title: 'The auction that went backwards',
  setting: 'The price is 42,000, then 41,000. Somebody offers 42,000, and it does not count. In an auction, a price can only rise.',
  difficulty: 'Advanced',
  minutes: 40,
  concepts: ['debugging', 'live data', 'order of messages'],
  locked: ['auction.ts'],
  story: [
    'An auction house sells online as well. The page shows the price live: every change arrives as a message. In the last minute, there are several of them in every second.',
  ],
  reports: [
    { who: 'Vikram, bidder', at: '21:01', says: 'I saw 42,000, and then 41,000. I offered 42,000, and nothing happened. And then it was over. I want that bat!' },
    { who: 'Ines, bidder', at: '21:05', says: 'For me the price jumped back twice, for a second or so. I thought that somebody had taken back an offer.' },
    { who: 'Mr Rao, auction house', at: '21:20', says: 'One cannot take back an offer. Here in the room, the price has never gone down.' },
  ],
  log: [
    '20:59:57.900 INFO Vikram opens the page: GET /auction/7',
    '20:59:58.120 INFO live to Vikram: version 18, 42,000',
    '20:59:58.340 INFO Vikram gets the answer to GET /auction/7: version 17, 41,000',
    '20:59:59.010 WARN Vikram offers 42,000: refused, the price is 42,000',
    '20:59:59.700 INFO live to Ines: version 20, 44,000',
    '20:59:59.910 INFO live to Ines: version 19, 43,000 (sent 0.8 s ago)',
  ],
  problem: 'Watch the price for half a minute. Make an offer yourself, and go on watching.',
  suspects: [
    { name: 'Somebody has taken back an offer', why: 'There is no such thing, says Mr Rao. And the server has refused Vikram’s 42,000, so for the server, that was the price the whole time.' },
    { name: 'The clock of the phone is wrong', why: 'No clock of a phone plays a part. The server counts the changes with a version.' },
    { name: 'Something older has arrived after something newer', guilty: true, why: 'Version 17 comes after 18 for Vikram, and 19 after 20 for Ines. The page shows whatever arrives last. The network does not promise that this is also the newest.' },
    { name: 'The server sends wrong prices', why: 'Every price fits its version: 41,000 for 17, 42,000 for 18, 43,000 for 19. Only the order in which they arrive is wrong.' },
  ],
  screen: [
    'An element with `role="status"` that shows the price, such as `₹ 42,000`.',
    'The name of the person with the highest offer.',
    'A button whose name begins with `Offer`.',
    'The type `Auction` in `auction.ts` says what the server sends.',
  ],
  requirements: [
    'Of two states of the auction, the page shows the one with the higher `version`, in whatever order they arrive.',
    'That is true for all three ways: the first answer, the live messages, and the answer to an own offer.',
    'The version decides, and not the price. The auction house can correct a price downwards.',
  ],
  constraints: ['`auction.ts` belongs to somebody else.', 'The page must not wait: whatever is new appears at once.'],
  edgeCases: ['How many ways lead to `setAuction`?', 'What do you compare with, if several messages arrive before the next render?'],
  twist: {
    story: 'The next auction runs well until ten past nine. Then the server starts again, which takes a second, and nobody notices. But on every page that was open before, the price stands still. Press `For us: start the server again` to see it. If you see nothing wrong, look at `Auction` once more.',
    requirements: [
      'After a start of the server (a higher `session`), the versions count from 1 again. The state of the newer session is shown, whatever its version is.',
      'What still arrives from an older session does not count.',
    ],
  },
  discovery: [
    'Three ways lead to the same state: the answer to `load`, the live messages, and the answer to an own offer. Each of them is right on its own. Together, they are a race, and the last one to arrive wins.',
    'The time of arrival says nothing. Whoever knows the order has to write it into the message, and here the server does that with `version`. The page only has to look at it.',
    'The comparison belongs into the update function, `setAuction((now) => …)`. There, `now` is the newest state for sure. A variable from the render can be old when several messages arrive together.',
    'A number that counts is only good as long as the same one counts. After a start, version 1 of the new session is newer than version 31 of the old one. So two things have to be compared: first the session, then the version.',
  ],
  tradeoffs: [
    'To subscribe first and load after that is a good habit, but no repair. The answer can still arrive after a newer message.',
    'If the messages only said "plus 1,000", a missing one would be a disaster. Then one has to notice the gap and load everything again. Here, every message holds the whole state, so a gap does no harm.',
    'With the time of the server instead of a counter, no session would be needed. But two servers never have exactly the same time, and two changes can fall into the same millisecond.',
  ],
  production: [
    'After a lost connection, load the state again. What was sent in between does not come back by itself. Chapter [[live-data]] has more about it.',
    'The server decides about offers. The page shows the price, and may be behind it by a moment, so a refused offer needs a friendly answer with the new price.',
    'Send to your monitoring how often a message arrives too late. If it is suddenly every second one, something is wrong with the network.',
  ],
  interview: [
    'Why can messages overtake each other, even with a good network?',
    'What is the difference between "arrived last" and "happened last"?',
    'Where would you compare the versions: in the hook, in a reducer, or in the server?',
    'How would you test this without waiting for bad luck?',
  ],
  report: {
    level: 'Advanced',
    q: 'Vikram lost the auction because of this mistake. What does the report say about the cause, about Vikram, and about what you build differently from now on?',
    a: 'The cause: the page showed what arrived last, and took it for the newest. It had all it needed to know better, because a version stood in every message, and nobody read it.\n\nVikram: he offered 42,000 because our page told him 41,000. We can prove that with the log. The auction house decides what it offers him, but it hears it from us, today, and not from him.\n\nFrom now on: state from a server has one entrance. Whether it comes from a request, a live message or an answer, it goes through one function that compares and decides. Nobody else calls the setter.\n\nThe test does not wait for bad luck. It is the network itself: it sends version 20 before 19, holds back the first answer, and starts the server again. We keep this pretend server, because every page with live data needs the same three cases.',
  },
} satisfies IncidentBrief
