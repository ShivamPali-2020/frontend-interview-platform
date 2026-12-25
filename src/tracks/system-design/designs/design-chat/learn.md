# Two grey ticks

One tick: sent. Two ticks: arrived. Everybody understands them, and hardly anybody knows how much work is behind them. A chat has to survive tunnels, lost messages and closed apps, and still show the same conversation on two phones.

## The call

A clinic calls you. “Our doctors write to their patients in our app. On Monday, a doctor wrote “Stop the old medicine”, and saw a tick. The patient never got this message, and nobody noticed for three days. How can there be a tick?”

The answer is short: the tick came from the doctor's own phone. It only said “I have tried”. So this design begins with a promise: **a tick is an answer from somebody else.**

## Ask: what does the tick promise?

| You ask | They say | So |
| --- | --- | --- |
| What must never happen? | A message is lost, and nobody knows | Every message needs a confirmation |
| How fast must it be? | About a second, if both are online | The server has to tell the phone, not the other way round |
| What if the patient has no network? | Often. Then as soon as it is back | Somebody has to keep the message and try again |
| Can the order change? | No! “Stop it” and “take it” in the wrong order is dangerous | Messages need numbers |
| How many devices has a person? | Doctors have a phone and a laptop | Your own messages come from outside, too |
| Who may read it? | Only the two of them | No text in log files, and none on the lock screen |

## Count: is it large, or often?

In the evening, 5,000 patients have the app open, and all doctors together write about three messages in a second.

- **If every phone asks every five seconds** “is there something new?”, that is 1,000 requests in a second. Almost all answers are “no”, and a message still waits for up to five seconds.
- **If every phone keeps a line open**, the server holds 5,000 quiet lines, and sends three messages in a second.
- **One message** has a few hundred bytes. The size does not matter.

So the work is not the messages. It is the question whether there are any.

## Draw: the big picture

[picture]

- **Chat.** Shows the conversation, and the state of every message.
- **Outbox.** What you have written, and what nobody has confirmed yet. It is on the disk of the phone, so it survives a closed app.
- **Line.** Holds the connection, notices when it is gone, and opens it again.
- **Gateway.** The other end of all lines. It knows which person is on which line.
- **Message service.** Saves a message, gives it the next number, and only then says yes.
- **Push service.** Wakes the phone if the app is closed.

## Follow: one sentence from phone to phone

1. The doctor taps “Send”. The phone gives the message an id of its own, puts it into the outbox, and shows it with a small clock.
2. The line takes it to the server.
3. The server saves it and gives it the next number of this conversation. Then it confirms. The phone takes the message out of the outbox and shows **one tick**.
4. The server sends it down the line of the patient. If there is no line, it asks the push service to wake the phone.
5. The phone of the patient saves it and confirms. The doctor sees **two ticks**.

```ts
// from the phone
type Up =
  | { type: 'send'; id: string; text: string }  // the id comes from the phone
  | { type: 'got'; upTo: number }               // "I have everything until number 18"

// from the server
type Down =
  | { type: 'saved'; id: string; seq: number }      // one tick
  | { type: 'delivered'; upTo: number }             // two ticks
  | { type: 'message'; id: string; seq: number; text: string }

// after a break: what have I missed?
// GET /chats/42/messages?after=17
```

Look at the two names of a message. The **id** comes from the phone, because the phone has to name the message before the server knows it. The **number** (`seq`) comes from the server, because only the server sees what both people write.

## Dig: how does the phone hear about it?

| | How it works | Good for | It costs |
| --- | --- | --- | --- |
| Polling | The phone asks again and again | Something that changes every few minutes | Many empty answers, and it is late |
| Server-sent events | One answer that never ends. The browser opens it again by itself, and says what it has seen last | News, prices, progress: only the server talks | Only one direction. With HTTP/1.1, a browser allows only six for one site |
| WebSocket | One line, both directions | Chats, games, editing together | You open it again yourself, and you need a server that holds many lines |

A chat goes in both directions, so it gets a WebSocket. But two things are easy to forget:

- **A dead line can look open.** In a tunnel, nobody says goodbye. So both sides send a small sign of life, for example every 30 seconds. If there is no answer, the line is dead.
- **If the server restarts, 5,000 phones come back in the same second.** So everybody waits a little: one second, two, four, and always with some chance in it.

## Dig: once, over a network that promises nothing

The phone sends a message, and no confirmation comes. What has happened? Perhaps the message was lost. Perhaps the message has arrived, and only the confirmation was lost. The phone **cannot know**. So it sends again, and then the message may be there twice.

```js run
// Half of everything is lost. Run it a few times.
const lost = () => Math.random() < 0.5
const patient = []
const known = new Set()

/** One try. It is true if the confirmation came back. */
function send(message) {
  if (lost()) return false
  // Take the condition away, and see what the patient reads.
  if (!known.has(message.id)) patient.push(message.text)
  known.add(message.id)
  return !lost()
}

const texts = ['Good morning', 'Stop the old medicine', 'Take the new one at 8']
texts.forEach((text, id) => {
  let tries = 1
  while (!send({ id, text })) tries++
  console.log(`“${text}” needed ${tries} tries`)
})
document.querySelector('#root').innerHTML = `<ol>${patient.map((text) => `<li>${text}</li>`).join('')}</ol>`
```

This is the most useful sentence of this design: **send it until it is confirmed, and let the other side recognise it.** The first half means “at least once”. The second half throws away what comes twice. Together it feels like “exactly once”.

## Dig: order, and holes

The clock of a phone can be wrong, so do not sort by it. Sort by the number that the server gives.

The number has a second use. If the patient has the messages 1, 2 and 4, then number 3 is **missing**. Without numbers, nobody can see a hole. With them, the phone asks: `?after=2`. The same question works after every tunnel, after every restart, and on a new laptop.

And the outbox sends its messages one after the other, or all of them in one go. Otherwise the second one could be saved before the first.

## Break: what can go wrong

- **The app is closed.** Then there is no line. A push message wakes the phone. It says “New message from your clinic”, and never the text, because others can read a lock screen.
- **The doctor also has the laptop open.** The own message comes down the line there. The id says that it is not a new one.
- **A message waits in the outbox until the next day.** “Take the tablet now” is dangerous then. After some hours, the app asks before it sends.
- **Two people write at the same moment.** Both see their own message at once at the end. When the numbers arrive, everybody has the same order.
- **Nobody notices that the lines are down.** Measure the time from “Send” to two ticks. And alert somebody when messages wait for a long time.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| An open line for every phone | Servers that hold connections, and a plan for restarts | people wrote once a week |
| The server gives the numbers | Without the server, there is no final order | people had to chat without any network |
| Everything is sent until it is confirmed | Sometimes a message travels twice | it were only “somebody is typing” |
| The outbox is on the disk | Text of patients is on the phone | several people shared one phone |

## Words to know

- **Outbox:** a list of what has to be sent, and is not confirmed yet.
- **Acknowledgement:** the answer “I have it”. A tick is nothing else.
- **At least once:** nothing is lost, but it can come twice.
- **Idempotent:** doing it twice has the same effect as doing it once.
- **Sequence number:** counts the messages of one conversation, without holes.
- **Backoff:** wait longer after every failure. With **jitter**, not everybody waits for the same time.
- **Heartbeat:** a small sign of life, to find dead lines.

## Say it in one minute

“A tick is a promise, so it must come from the other side. The phone gives each message an id, saves it in an outbox on the disk, and sends it until the server confirms. That can bring a message twice, so the server recognises the id. It also gives each message the next number of the conversation. The other phone sorts by it, throws away doubles, and sees when one is missing. Then it asks for everything after its last number, and it does the same after every break. Messages come over a WebSocket, with a heartbeat, and with random waiting when many phones come back at once. If the app is closed, a push message wakes the phone, without the text.”
