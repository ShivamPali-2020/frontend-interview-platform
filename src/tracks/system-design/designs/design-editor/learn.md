# Four people in one sentence

Two people write in one document, and each of them sees the letters of the other one appear. This has become so normal that nobody thinks about it any more. But behind every single letter stands a question: where does it belong, if the text has changed in the meantime?

## The call

The editor of a newspaper calls you. “At two minutes to midnight, four of us are in the same headline. Somebody corrects a typing mistake, and somebody else makes it shorter. Yesterday, both of them were happy with what they saw. Then the newspaper was printed, and the mistake was back. How can that happen?”

It can happen because each of them saved a whole headline. The second one had never seen the correction, and wiped it away. Nobody did anything wrong. **The design did.**

## Ask: who writes where?

| You ask | They say | So |
| --- | --- | --- |
| What must never happen? | Words disappear, and nobody notices | Never replace what others have written |
| How many people write at once? | Four in an article, two in one sentence | Few people, but all in the same place |
| How fast must the others see it? | At once. We talk on the phone while we write | An open line, and small messages |
| May the page wait for the server? | No! Typing must feel like paper | Everybody has a copy of their own |
| What about people on the road? | They lose the network all the time | The copies have to come together later |
| What should “Undo” do? | Take back my last change. Mine! | Undo has to know who has written what |

## Count: how often is “at the same time”?

- **A fast writer** hits eight keys in a second. That is one every 125 ms.
- **From desk to desk**, a message needs about 100 ms.

So while two people write, there is almost always a letter on its way that the other one does not know yet. “At the same time” is not an accident that happens once a day. **It is the normal case.**

- **The messages:** four people, eight letters, three listeners make 96 messages in a second, with less than 100 bytes each. That is nothing.
- **The history:** an article has 6,000 letters. After a week of corrections, it has seen 50,000 changes. The history gets larger than the text.

## Draw: the big picture

[picture]

- **Field.** Where people write.
- **Own copy.** The whole text, on each desk. It changes at once.
- **Line.** An open connection. It carries small changes, never the whole text.
- **Room.** Everybody who has this article open. It saves each change, and passes it on.
- **Who is here.** Names and cursors. Nobody saves them.
- **All changes.** The history, in the order in which the room has heard it.
- **Snapshot.** The text at one moment, so that nobody has to begin at the very first letter.

## Follow: one letter

1. Meera types “r”. It is on her screen at once.
2. Her copy writes a message. It does not say “position 14”. It says: “An r, after the letter 7. Its name is 16-Meera.”
3. The line brings it to the room. The room saves it, and passes it on to the other three.
4. Each copy looks for the letter 7, wherever that one stands by now, and puts the “r” behind it.
5. The cursors of the others move along, because a cursor also stands “after a letter”.

```ts
type Change =
  | { type: 'insert'; id: string; after: string; letter: string }
  | { type: 'remove'; id: string }

// Nobody saves this one. After a few seconds without news, it disappears.
type Cursor = { person: string; colour: string; after: string }
```

## Dig: what does a message say?

The first idea is a position: “insert at 15”. It is short, and it is wrong as soon as two people write.

```js run
const start = 'Rain stops play'
const insert = (text, at, words) => text.slice(0, at) + words + text.slice(at)

// Both look at the old headline. Meera writes at the beginning, and Kabir at the end.
const meera = (text) => insert(text, 0, 'Heavy ')
const kabir = (text) => insert(text, 15, ' in Pune')

// Each desk does its own change first, and then hears the other one.
document.querySelector('#root').innerHTML = `
  <p>On the desk of Meera: <b>${kabir(meera(start))}</b></p>
  <p>On the desk of Kabir: <b>${meera(kabir(start))}</b></p>`
```

Position 15 was the end when Kabir wrote. On the desk of Meera, it is in the middle of a word. There are two good ways out:

| | How it works | It needs |
| --- | --- | --- |
| Operational transformation | A server puts all changes into one order, and recalculates each position | A server that sees everything. The messages stay small |
| CRDT | Every letter has a name. A change says after which name it stands | Memory for the names. It also works without a server in the middle |

Both are used in real products. Names are easier to understand, and they are made for people who lose their network. So we take them.

## Dig: the same place in the same moment

Meera and Kabir both write after the last letter. Who stands first? There is no right answer. But every desk has to give **the same** answer, without asking anybody.

So there is a rule. For example: the later letter stands first. “Later” cannot come from a clock, because clocks are wrong. Instead, every new letter gets a number that is larger than all numbers its writer has seen. If both have the same number, the name of the person decides. It is not fair, and nobody cares, as long as it is the same everywhere.

And what if somebody takes a letter away, while somebody else writes after it? Then the new letter would lose its neighbour. So a letter that is taken away does not disappear. It becomes invisible, and keeps its place. This is called a **tombstone**.

## Dig: undo

A normal editor remembers old texts, and goes back to the last one. In a shared text, this is a disaster. The old text does not contain what the others have written since then. One tap on “Undo”, and their words are gone.

So undo does not go back. It goes **forward, with the opposite**:

| My last change | Undo does this |
| --- | --- |
| I have written letters | Take exactly these letters away, wherever they stand now |
| I have taken letters away | Write them again, next to their old neighbours |

For everybody else, this is a change like any other.

## Dig: who is here?

Seeing the others prevents more conflicts than any algorithm. If you see a cursor with a name in the same word, you wait for a moment.

Cursors use the same line, but with weaker promises. Nobody saves them, and if one gets lost, the next one repairs it. Ten times in a second is enough. A colour alone does not say who it is, so the name stands next to it. And for people with a screen reader, there is a list: “Three people are here”.

## Break: what can go wrong

- **Somebody comes back after three hours.** All letters find their place. But if both have rewritten the same sentence, the result is nonsense, and it is the same nonsense on every desk. Show what has changed, and let a person read it.
- **The document gets heavy.** After a year, most letters are tombstones. The room writes a snapshot from time to time, and old changes stay on the server.
- **A keyboard composes a letter.** In Hindi or Japanese, one letter needs several keys. If the page changes the field in the middle of that, the word breaks. Wait until the letter is finished.
- **Somebody may not write any more.** The room checks the rights for each change. A field that is only hidden protects nothing.
- **“Print” at one minute to midnight.** Which version? The button sends the number of the version that this person has seen, and exactly that one is printed.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| Your own letters are there at once | For a moment, every desk has a different text | it were about money, and not about words |
| Every letter has a name | Memory, and a history that grows | everybody were always online |
| A room that passes everything on | It has to be found, and it can fail | only one person wrote at a time. Then a lock is enough |
| Cursors are not saved | After a reload, they are missing for a second | never |

Look at the third line. If two people rarely meet, “Meera is writing at the moment” is a complete design. Say that first in an interview, before you build something large.

## Words to know

- **Concurrent:** two changes, and neither of them knew about the other one.
- **Convergence:** in the end, all copies are the same.
- **Operational transformation:** positions, and a server that recalculates them.
- **CRDT:** data that can hear all changes in any order, and still ends up the same.
- **Tombstone:** something that was removed, and keeps its place.
- **Presence:** who is here at this moment, and where.

## Say it in one minute

“Typing must never wait, so everybody has a copy of the text, and changes it at once. Then the copies have to come together. I do not send whole texts, because the last one would erase the others. And I do not send positions, because they are different on every desk. Every letter has a name, and a change says after which letter it belongs. If two people write at the same place, a rule decides that is the same everywhere. Letters that are removed keep their place invisibly. A room saves each change, and passes it on over a WebSocket. Cursors use the same line, but nobody saves them. Undo is a new change that does the opposite of my last one. The price is memory, so there are snapshots. And if people seldom write at the same time, a simple lock would be the better design.”
