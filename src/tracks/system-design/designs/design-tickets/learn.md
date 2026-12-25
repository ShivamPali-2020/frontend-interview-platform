# Fifteen lakh fans, forty thousand seats

A concert, one evening, 40,000 seats. At twelve o'clock, fifteen lakh people press the same button. That is 1.5 million. Whatever you build, almost all of them go home without a ticket. Your design decides whether they go home sad, or angry.

## The call

An organiser of concerts calls you. “Last time, our shop was down after eleven seconds. When it came back, some people had paid twice, and two families stood before the same row in the hall. This time the band is larger. Can you design the sale?”

There are two problems in this call, and they need different answers. One is the **crowd**. The other one is the **truth**: one seat, one owner, one payment.

## Ask: what is fair?

| You ask | They say | So |
| --- | --- | --- |
| What must never happen? | One seat with two owners. Or the money is gone, and there is no ticket | Seat and money need one place that decides |
| How many people come at once? | Fifteen lakh, most of them before twelve | They cannot all be in the shop |
| How many can the shop bear? | We tested it: 6,000 new buyers in a minute | Somebody has to stand at the door |
| Who may enter first? | It should be fair | A random place for all who are there at twelve |
| Do people choose their seats? | Yes, on a map | The map is always a little old |
| How long does paying take? | Two minutes. With the bank app, sometimes four | A seat has to be held, but not for ever |

## Count: a wave and a door

- **The wave.** Fifteen lakh people in the first minute are 25,000 in a second.
- **The door.** The shop bears 6,000 new buyers in a minute. That is 100 in a second. So the wave is **250 times** too large.
- **The sale.** 40,000 seats at 6,000 a minute take seven minutes, if nobody changes their mind.
- **The people who wait.** If each page asks every five seconds “is it my turn?”, that makes 300,000 questions in a second. The waiting room would need more servers than the shop.

You cannot buy enough servers for twelve o'clock. And at one minute past one, you would not need them any more. So do not make the shop larger. **Make the wave flat.**

## Draw: the big picture

[picture]

- **Waiting page.** A simple page. It shows how long it will take, and it costs almost nothing.
- **CDN.** Delivers the waiting page, and one tiny file with the number that is being served.
- **Doorman.** Gives out the numbers, and decides how many people go in.
- **Booking page.** The map, your seat, the countdown and “Pay”.
- **Booking service.** Asks the database for a seat, and starts the payment.
- **Seats.** One row for each seat. Here, and only here, is the truth.
- **Payment service.** Belongs to somebody else. It can be slow, and it can be silent.

## Follow: one fan

1. At ten to twelve, somebody opens the waiting page. It comes from the CDN.
2. At twelve, everybody who is there gets a random number, for example 31,204. It is signed, so that nobody can invent one.
3. The page asks the CDN every few seconds: “who may enter?” The answer is the same for all: “up to 28,000”.
4. Three minutes later it says “up to 34,000”. The page gets a pass for ten minutes, and opens the map.
5. A tap on seat A12. The server holds it for five minutes, and the countdown begins.
6. “Pay”. The payment service takes the money, and tells the **server** about it, not the page.
7. The seat is sold. The page asks for the order, and shows the ticket.

```http
POST /holds            { "seat": "A12" }
201  { "id": "h-81", "seat": "A12", "until": 1767250800000, "now": 1767250500000 }
409  { "taken": ["A12"] }

POST /orders           { "hold": "h-81" }
Idempotency-Key: 7c1e-44
202  { "order": "o-31", "state": "pending" }

GET  /orders/o-31
200  { "state": "paid" }   // or pending, refused, expired
```

## Dig: a waiting room for almost nothing

The trick is one number for everybody. If the server had to tell each person their place, it would have to speak with fifteen lakh people. But everybody knows their own number, and **what they need to know is the same for all**. So it is one small file, and the CDN keeps it for a few seconds.

The rest is politeness:

- **A random place for all who are there at twelve.** Otherwise the fastest connection wins, and that is a program in a data centre.
- **The number survives a reload.** People reload when they are nervous.
- **Honest news.** “About 12 minutes”. And “sold out” in the same second in which it is true. Waiting for nothing is worse than losing.
- **The door can get narrower.** If the bank is slow, people stay longer inside. Then fewer may come in.

## Dig: one seat, two taps

Two people see that A12 is free, and tap in the same second. Many programs do this: look whether it is free, then take it. Between the two steps, there is a gap.

```js run
// Run it a few times. Then close the gap: look and take in one step.
const seats = { A12: null }
const network = () => new Promise((done) => setTimeout(done, Math.random() * 100))

async function book(name) {
  const isFree = seats.A12 === null
  await network()
  if (!isFree) return `${name}: somebody was faster`
  seats.A12 = name
  return `${name}: the seat is yours`
}

Promise.all([book('Meera'), book('Kabir')]).then((answers) => {
  document.querySelector('#root').innerHTML = `${answers.map((answer) => `<p>${answer}</p>`).join('')}<p>In the hall sits <b>${seats.A12}</b>.</p>`
})
```

In a database, one single command looks and takes:

```sql
UPDATE seats SET holder = 'h-81', held_until = now() + interval '5 minutes'
WHERE id = 'A12' AND (holder IS NULL OR held_until < now())
```

If it changes one row, the seat is yours. If it changes none, somebody was faster. Look at the last line: a hold that is over needs no cleaning. It simply does not count any more.

For the page this means: **the map is a hint, and only the answer is the truth.** So it never shows “yours” before the answer.

## Dig: the countdown

The seat is held for five minutes, and the page shows how many are left. That is harder than it looks. Two clocks do not agree, and timers sleep.

```js run
let counted = 8
const end = Date.now() + 8000

const timer = setInterval(() => {
  counted--
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
  document.querySelector('#root').innerHTML = `<p>I count: ${counted}</p><p>I look at the clock: ${left}</p>`
  if (left === 0) clearInterval(timer)
}, 1000)

// After two seconds, the page is busy for a moment. In a background tab or a pocket, it is much worse.
setTimeout(() => {
  const until = Date.now() + 2200
  while (Date.now() < until) { /* busy */ }
}, 2100)
```

So keep the **moment** when it ends, and look at the clock again and again. The moment comes from the server. But the clock of the phone can be wrong by an hour, so the server sends two times: `until` and `now`. Only the distance between them counts.

## Dig: pay once

The page sends the payment, and no answer comes. Is the money gone? You do not know. If the page says “failed”, people tap again, and pay twice. If it says “thank you”, perhaps they have no ticket.

- **A key for each payment.** The page creates it before the first try, and sends the same one with every repeat. The server knows it already, and answers with the old result.
- **A third state.** `pending` means “we do not know yet”. Say it openly, and ask again.
- **The bank tells the server.** After the bank app, the browser comes back with “success” in the address. Anybody can type that. The server hears it from the payment service itself. This message is called a **webhook**.

## Break: what can go wrong

- **The time ends while somebody is paying.** When the payment begins, extend the hold once. If the money still comes too late, give it back without being asked, and say so.
- **Seats come back.** One of five people changes their mind. So “everything is held” is not “sold out”. Say: “Stay here, some seats may come back.”
- **A map with 40,000 seats is too much for a phone.** Show blocks first, and then the seats of one block.
- **Somebody cannot see the map.** Colours are not enough. Offer a list: “Row 12, two seats next to each other”.
- **Programs buy everything.** A few seats for each account, a pass that works once, and no prize for being the first.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| A waiting room | People wait, and see it | the shop could bear the whole wave |
| A random place at twelve | Nobody is rewarded for being early | the same few hundred fans came every time |
| A seat is held for five minutes | Some seats are blocked for nothing | paying took ten seconds |
| “Yours” only after the answer | The tap feels slower | there were many more seats than people |

## Words to know

- **Waiting room:** a cheap page before an expensive one.
- **Hold:** something is reserved for you until a certain moment.
- **Race condition:** the result depends on who arrives first.
- **Atomic:** one step that nobody can interrupt.
- **Idempotency key:** the name of one attempt. With the same key, doing it again changes nothing.
- **Webhook:** another service calls your server when something has happened.
- **Load test:** pretend visitors, before the real ones come.

## Say it in one minute

“The shop can serve only a small part of the crowd, so I put a waiting room in front of it. It is a static page from a CDN. Everybody has a number, and one tiny file says which numbers may enter, so waiting costs almost nothing. Inside, the map is only a hint. The database decides about a seat in one step, and holds it for five minutes. The page shows it as “yours” only after the answer, and its countdown follows the time of the server. A payment has a key, so the page can ask again until it knows the result, and nobody pays twice. The payment service tells my server directly. The price is that people wait, and that some seats are blocked for a few minutes by people who have already left.”
