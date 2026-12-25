# Forty-five minutes and a blank board

“Please design a page for the bus stop.” Then it is quiet. There is no list of requirements, no example, and no right answer. Many people fear this interview more than any other. But it has a shape, and you can practise it like a song.

## What is this about?

It is not about the perfect solution, because nobody has one after 45 minutes. It is about the **way**. Do you ask before you build? Do you notice what is hard? And do you know what your decision costs?

In a frontend interview, the server is only one box. You talk about what happens on the screen, and between the page and the network:

- What does somebody see first, and what can wait?
- Where does the data live, and who is right if two copies are different?
- What does one see while something is missing, late or broken?

## Seven stops

| Stop | Minutes | You | A sentence to begin with |
| --- | --- | --- | --- |
| Ask | 5 | find out what is wanted | “Before I draw: who uses it?” |
| Count | 3 | find out what is large | “How many is that in a second?” |
| Draw | 7 | show the parts | “This is the page, and this is what it talks to.” |
| Follow | 7 | walk through it with one click | “Somebody opens the page. Then …” |
| Dig | 12 | go into one or two parts | “This part is hard. May I go deeper?” |
| Break | 7 | let something fail | “What if the network is gone?” |
| Close | 4 | say what it costs | “With this design, we give up …” |

All ten designs in this course go through these seven stops. After the third one, you will not think about them any more. Here is a very small example.

## The call

Somebody from the city calls you. “People stand at the bus stop in the rain, and do not know whether the bus has left already. The old page said ‘in four minutes’ for half an hour! Can you design a better one?”

## Ask: what does somebody at the stop need?

| You ask | They say | So |
| --- | --- | --- |
| Who uses it? | Everybody. In the rain, with one hand, on old phones | Large letters, few things, quickly there |
| What must never happen? | It promises a bus that has already left | Say how old the information is |
| How do you know where a bus is? | Each one sends its position every 20 seconds | Asking more often brings nothing |
| How many people are there? | Three lakh, most of them between 8 and 9 | Count it |
| What about the network? | At some stops, there is none | The timetable has to be on the phone |

Users, the worst case, the data, the amount, the conditions. These five questions fit almost every problem. Look at the third column. **A question is good if its answer changes your design.**

## Count: is that much?

- Three lakh people look four times, all in one hour. That makes 1,200,000 requests in 3,600 seconds, so **333 in a second**.
- But everybody at one stop asks for the same thing. 2,000 stops with a new answer every 20 seconds are only **100 different answers in a second**, however many people there are.

The second number is the interesting one. It says: put something in front of the server that repeats the answers.

You do not have to calculate exactly. You want to know whether it is ten or ten thousand. Try your own numbers.

```js run
const root = document.querySelector('#root')
root.innerHTML = `
  <label>People <input type="number" value="300000"></label>
  <label>Requests for each of them <input type="number" value="4"></label>
  <label>Within how many hours? <input type="number" value="1"></label>
  <label>kB for each answer <input type="number" value="1"></label>
  <h2></h2>`

function show() {
  const [people, requests, hours, size] = [...root.querySelectorAll('input')].map((input) => Number(input.value))
  const inOneSecond = (people * requests) / (hours * 3600)
  root.querySelector('h2').textContent = `${Math.ceil(inOneSecond).toLocaleString('en')} requests and ${Math.ceil(inOneSecond * size).toLocaleString('en')} kB in a second`
}
root.oninput = show
show()
```

## Draw: the big picture

[picture]

Six boxes are enough. Give each arrow a word, because the arrows tell the story. And do not make it beautiful. You have seven minutes.

## Follow: one look at the phone

1. Somebody opens the page. The stop and the timetable are on the phone already, so they appear at once.
2. The page asks the CDN for the next buses. The answer is at most ten seconds old.
3. “Bus 42, in 4 minutes”. Below it, in small letters: “from 8:14”.
4. After 20 seconds, the page asks again. If it is in the pocket, it does not.

```http
GET /stops/1204/next
200  Cache-Control: max-age=10
{ "at": "08:14:20", "buses": [{ "line": "42", "arrives": "08:18:30", "live": true }] }
```

The answer says **when** the bus arrives, and not “in 4 minutes”. Otherwise an old answer would lie. You notice such things only if you walk through your picture. That is why this stop exists.

## Dig: where is it hard?

Many interviewers ask: “Where would you like to go deeper?” Do not take the part that you know best. Take the one that **hurts most if it is wrong**. Here, that is the question whether “4 minutes” is true.

Then name two ways, choose one, and say why:

| | Good | Bad |
| --- | --- | --- |
| Ask every 20 seconds | Simple, and the CDN does the work | Up to 30 seconds old |
| An open line to each phone | Always new | 300,000 open lines, for a bus that reports every 20 seconds |

“I ask every 20 seconds, because the buses do not know more themselves. If they sent their position every second, I would think again.” In this sentence is everything that an interviewer wants to hear: a decision, a reason, and the moment when you would change it.

## Break: what can go wrong

- **No network.** The page shows the timetable, and says clearly that it is only the timetable.
- **A bus sends nothing.** After two minutes, it is not “live” any more.
- **The clock of the phone is wrong.** So the answer contains the time of the server.
- **Somebody cannot see the screen.** A sentence, “bus 42 in 4 minutes”, is better than a map.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| Ask again and again | Answers are a little old | people had to catch a train within seconds |
| The timetable is on the phone | It can be old, too | the timetable changed every day |

Nobody expects a design without a price. If you do not name it, the interviewer will.

## If you are stuck

- **Speak.** “I see two ways, and I do not know yet which one is better.” Silence cannot be judged.
- **You do not know something.** Say so, and say how you would find out.
- **“Why?”** is an invitation, not an attack.
- **A surprise in the middle** belongs to the game. First say what stays the same. Then say what changes.
- **Look at the clock** after “Follow”. About half of the time should be left.

## Numbers worth knowing

| What | About |
| --- | --- |
| One million in a day | 12 in a second |
| One frame at 60 Hz | 16.7 ms |
| Good vitals | LCP 2.5 s, INP 200 ms, CLS 0.1 |
| There and back on a slow phone line | 150 ms |
| React with `react-dom`, zipped | 67 kB |
| Video with 720 lines | 3 Mbit in a second |
| A person reads | 4 words in a second |

## The ten designs

| Design | You practise |
| --- | --- |
| [[design-search]] | requirements, a cache, answers in the wrong order |
| [[design-product]] | rendering, images, a budget for time |
| [[design-feed]] | long lists, memory, pages that move |
| [[design-chat]] | live connections, order, nothing gets lost |
| [[design-ai-answer]] | streams, stopping, half-finished text |
| [[design-offline]] | working without a network, conflicts |
| [[design-tickets]] | a huge crowd, holding things, paying once |
| [[design-editor]] | writing together, undo |
| [[design-match]] | live video, heavy drawing |
| [[design-teams]] | many teams, releases, languages, rights |

## Words to know

- **Requirement:** what it must do, or how well it must do it.
- **Trade-off:** you get something, and pay with something else.
- **Bottleneck:** the one part that is full first.
- **Latency:** how long one answer takes.
- **Load:** how many come at the same time.

## Say it in one minute

“Thank you. I would like to say how I understand it: people at a bus stop want to know when the next bus really comes. My plan is this. First, a few questions, then some numbers. Then I draw the big picture and follow one click through it. After that, I go into the part that I find hardest, and at the end we look at what can go wrong. Please stop me whenever you want to go somewhere else. My first question: who stands at these stops, and what must never happen?”
