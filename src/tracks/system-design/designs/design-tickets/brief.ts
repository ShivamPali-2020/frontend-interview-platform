import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 8,
  roles: ['frontend'],
  setting: 'At twelve o’clock, fifteen lakh people want one of forty thousand seats. At eleven seconds past twelve, the shop is down.',
  difficulty: 'Advanced',
  concepts: ['waiting room', 'holding a seat', 'paying once'],
  plan: {
    label: 'The waiting page and the file with the current number come from the CDN. The doorman gives everybody a number, and says which numbers may enter. The booking page holds a seat in the booking service, which decides in the database. The payment service tells the booking service directly whether somebody has paid.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'waiting', label: 'Waiting page', x: 0, y: 24, w: 130, colour: 'blue' },
      { id: 'cdn', label: 'CDN', x: 270, y: 24, w: 90, colour: 'yellow' },
      { id: 'doorman', label: 'Doorman', x: 510, y: 24, w: 120, colour: 'pink' },
      { id: 'booking', label: 'Booking page', x: 0, y: 154, w: 130, colour: 'blue' },
      { id: 'service', label: 'Booking service', x: 240, y: 154, w: 150, colour: 'pink' },
      { id: 'seats', label: 'Seats', x: 520, y: 154, w: 100, colour: 'green' },
      { id: 'payment', label: 'Payment service', x: 240, y: 284, w: 150 },
    ],
    wires: [
      ['waiting', 'cdn', 'whose turn?'],
      ['cdn', 'doorman', 'up to 48,000'],
      ['waiting', 'booking', 'your turn'],
      ['booking', 'service', 'hold A12'],
      ['service', 'seats', 'if it is free'],
      ['service', 'payment', 'key, paid'],
    ],
    notes: [
      { text: 'one number for everybody', x: 392, y: 118 },
      { text: 'held for 5 minutes', x: 430, y: 262 },
      { text: 'no answer? same key again', x: 412, y: 322 },
    ],
  },
  build: {
    title: 'Four minutes and eleven seconds',
    minutes: 70,
    locked: ['api.ts'],
    story: [
      'Somebody taps on seat A12, reads “Your seat”, and looks for the card. The page counts down from five minutes. At four minutes and eleven seconds, somebody else is sitting on A12.',
      'The page had never waited for the answer of the server. And the phone had slept in a pocket for a while, together with its countdown.',
    ],
    problem: 'Build the booking page for people who already have their turn. It never promises a seat that is not held, and its countdown tells the truth.',
    screen: [
      'A group with the name `Seats`, with one button for each seat, named like the seat: `A1`. A seat that is taken is disabled, and yours has `aria-pressed="true"`.',
      'If you have a seat: `Your seat: A1`, the time that is left as `m:ss` in an element with `role="timer"`, and a button `Give it back`.',
      'Bad news stands in an element with `role="alert"`.',
    ],
    requirements: [
      'A tap on a free seat asks `hold()`. The seat is yours only when the answer is there. Until then, all seats are disabled.',
      'If somebody was faster, `hold()` throws `Taken`. Then the alert says `Somebody was faster`, and the map is loaded again. The next tap on a seat takes the alert away.',
      'The time that is left comes from the server: `until` minus `now`, from the moment of the answer. The clock of the phone can be wrong by hours. Seconds are rounded up.',
      'The countdown is also right after the page was asleep and its timers stood still.',
      'At zero, the seat is not yours any more. The alert says `Your time is over`, and the map is loaded again.',
      'You can tap another seat while you have one. The old one is given back with `release()` as soon as the new one is yours, and not before. If the new one is taken, you keep the old one.',
      '`Give it back` releases your seat, and then loads the map again.',
    ],
    constraints: ['Only React.', 'The countdown is a hook of its own, and knows nothing about seats.'],
    edgeCases: [
      'What do people see between the tap and the answer?',
      'The phone sleeps for ten minutes. What stands on the screen when it wakes up?',
      'The time runs out while you wait for another seat.',
    ],
    twist: {
      story: 'On big evenings, the bank answers slowly, or not at all. Some people tapped “Pay” three times and paid three times. Others paid once, and then the page told them that their time was over.',
      requirements: [
        'If you have a seat, there is a button `Pay`. It calls `pay()` with the id of the hold and a key from `newKey()`. Until the answer, the element with `role="status"` says `Paying…`, and all buttons are disabled.',
        'If `pay()` throws, no answer has arrived, and nobody knows whether the money is gone. The status says `We do not know yet…`. After `WAIT` milliseconds, the page asks again with the same key, until there is an answer.',
        'After `paid`, the status says `A1 is paid`, and the timer and the button `Pay` are gone.',
        'After `refused`, the alert says `The payment was refused`. The seat is still yours. The next tap on `Pay` is a new payment, with a new key.',
        'While a payment is on its way, the end of the time changes nothing, because only the answer decides. After `expired`, the alert says `Your time is over. You have not paid.`, the seat is gone, and the map is loaded again.',
      ],
    },
    discovery: [
      'A countdown is not a number that gets smaller. It is a moment in the future, and a look at the clock.',
      'The server tells you two times, so that you do not have to believe in any clock. Only the distance between them counts.',
      '“It failed” and “I do not know” are different answers. If the page mixes them up, people pay twice.',
    ],
    tradeoffs: [
      'All seats are disabled during a question. That is honest and simple. Marking the seat at once would feel faster, and on an evening like this it would often be a lie.',
      'The countdown ignores the way of the answer, so it is up to a second too optimistic. A careful page subtracts that way.',
      'The page asks again for ever if the bank stays silent. In a real one, after some minutes, the server takes over and sends a mail.',
    ],
    production: [
      'The state of an order lives on the server. After a reload, the page asks for it instead of beginning anew.',
      'Announce the last minute once in a live region. An element with `role="timer"` is not read out by itself.',
      'Test the evening before the evening, with pretend visitors, and find out how many people the shop can bear.',
    ],
    interview: [
      'Why does `hold()` return two times, and not one?',
      'The tab was in the background for three minutes. What exactly happens in your code when it comes back?',
      'When do you create a new key for a payment, and when not?',
    ],
  },
  drawing: {
    task: 'Draw the evening of one fan: from the waiting page to a paid seat. Show who decides about the seat, and how the page learns whether the money has arrived.',
    checklist: [
      { ask: 'What stands between the crowd and the shop?', words: 'waiting|queue|doorman|room|gate', why: 'A waiting page and somebody who lets people in, as many as the shop can bear.' },
      { ask: 'Who answers fifteen lakh waiting pages?', words: 'cdn|static|edge|cache', why: 'A CDN. The answer is the same for everybody, so the shop does not notice them.' },
      { ask: 'How does a page know that it is its turn?', words: 'number|turn|token|48,000|position', why: 'It has a number, and compares it with the one that is being served.' },
      { ask: 'Who decides whether a seat is free?', words: 'if it is free|seats|database|service|lock', why: 'Only the database, in one step. What the page shows is always a little old.' },
      { ask: 'How long does somebody keep a seat without paying?', words: 'held|hold|minutes|expire|until', why: 'A few minutes. Then it is free again, without anybody doing something.' },
      { ask: 'What happens if the payment gives no answer?', words: 'same key|key|idempot|again|retry', why: 'The page asks again with the same key. So nobody pays twice.' },
      { ask: 'Who tells you that the money has arrived?', words: 'payment service|paid|webhook|bank|provider', why: 'The payment service tells your server. What the browser says after the way back from the bank is only a hint.' },
      { ask: 'What does the page show at zero?', words: 'free|held for|expire|minutes|over', why: 'That the time is over, and a fresh map. The countdown follows the clock of the server.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Two people tap on the same seat in the same second. Who gets it, and how do both pages learn about it?',
      a: 'The database decides, not a page. Both pages show the seat as free, because their map is a little old. Both send “hold this seat”, and the server changes the row only if the seat is still free. This is one single step, so only one of them can win. The winner gets a hold with an end time. The other one gets a clear answer, such as 409, and the page says that somebody was faster and loads the map again. A page that marks the seat as “yours” before the answer has already lied to one of them.',
    },
    {
      level: 'Senior',
      q: 'How would you build a waiting room for a million people without building a second system that breaks?',
      a: 'It must cost almost nothing for each person who waits. The page is static and comes from a CDN. Everybody gets a number once, signed, so that nobody can invent one, and a reload does not lose it. Then there is only one question, “which numbers may enter?”, and the answer is the same for everybody. So it is a tiny file on the CDN, kept for a few seconds, and my servers hardly see these requests. The pages ask every few seconds, with a random part, so that they do not all come at once. The number that is served grows as fast as the shop can bear it, and I can slow it down at any time.',
    },
    {
      level: 'Senior',
      q: 'How long should a shop hold a seat for somebody who is paying? How do you decide?',
      a: 'I look at how long people really need, and take a value that almost all of them reach, for example the 95th percentile plus some reserve. If it is too short, honest people lose their seat with the card in their hand. If it is too long, seats are blocked by people who have closed the page long ago, and the sale takes longer. Two details help more than the perfect number: when a payment begins, the hold is extended once, and when somebody leaves the page or gives the seat back, it is free at once. I show the time from the start, because a surprise at the end feels like theft.',
    },
    {
      level: 'Senior',
      q: 'After “Pay”, the browser waits, and then the connection breaks. What do you show, and what do you do?',
      a: 'I do not know whether the money is gone, so I say exactly that: “We are checking your payment”. Neither “failed” nor “thank you” would be honest. Before the first try, the page has created a key for this payment and has kept it, so it can ask again as often as it wants, and the server recognises it. The server gets the truth from the payment service directly, usually with a webhook, and the page asks for the state of the order until it is final. After a reload, it finds the same order again. If it takes longer, people may close the page, and get a mail.',
    },
    {
      level: 'Senior',
      q: 'Why is `setInterval` with “minus one second” a bad countdown, and what do you do instead?',
      a: 'Because an interval promises no exact time. If the page is busy, ticks are late. In a background tab, browsers slow timers down, and when the phone sleeps, they stop. After some minutes, the countdown shows a time that does not exist. So I store the moment of the end, and at each tick I look at the clock and work out what is left. The interval only decides how often I look. When the page becomes visible again, I look at once. The end itself comes from the server as a distance, “300 seconds from now”, because the clock of the phone can be wrong. And at zero I ask the server, since only it knows whether the time is really over.',
    },
    {
      level: 'Advanced',
      q: 'The sale is fair only if people win, and not programs. What can the frontend do against bots, and where does it end?',
      a: 'The honest answer first: nothing in the browser stops a program, because a program can send the same requests without my page. So the frontend can only make it more expensive, and the rules have to live on the server. I take away the prize for speed: whoever is there before the start gets a random place, so arriving in the first millisecond is worth nothing. I bind the number and the hold to an account with a confirmed phone number, and limit seats for each account and card. The entry pass is signed, short, and works only once. A check like a captcha belongs to the entrance, not to the payment, because there it would cost honest people their seat, and it needs a way for people who cannot see or hear it. The rest is watching: many accounts with one card, or a map that is never looked at before a hold. And I would tell the organiser what no code can do: tickets with a name on them are stronger than anything I can build into a page.',
    },
  ],
  call: 'the ticket sale for a concert. Fifteen lakh people come at twelve o’clock, and there are 40,000 seats. Last time, the shop was down after eleven seconds. When it came back, some people had paid twice, and two families had the same seats',
  videos: ['prV9eDJ1k1M', 'X0OZ1WtFCuY'],
} satisfies DesignBrief
