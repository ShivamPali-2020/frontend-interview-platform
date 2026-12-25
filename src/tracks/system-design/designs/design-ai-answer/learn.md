# The answer that types itself

An AI needs many seconds for a good answer. Nobody looks at an empty page for that long. So the text appears while it is written, as if somebody were typing it. It looks easy. But now the page has to work with a text that never holds still.

## The call

An association for tenants calls you. “On our website, people can ask an AI about their flat. They ask “When do I get my deposit back?”, and then nothing happens for fifteen seconds. Most of them leave. We tried to show every word at once. That was nice for short answers. With long ones, the laptop got hot, and “Stop” did not react any more.”

So there are two problems, and the second one is the price of the first solution.

## Ask: what is a good answer?

| You ask | They say | So |
| --- | --- | --- |
| How long are the answers? | Mostly 300 words, sometimes 2,000 | The page has to stay fast until the end |
| When should people see something? | At once, or they leave | Show the text while it is written |
| What do they do if it goes in the wrong direction? | They tap “Stop”, and ask again | “Stop” has to be fast, and it has to save money |
| What is inside of an answer? | Paragraphs, lists, bold words, links | Text with marks, and it can end in the middle of one |
| Where do people ask? | On the train, very often | The connection will break |
| What if the answer is wrong? | Then somebody loses money | Show the sources, and a way to a person |

## Count: who is slow here?

Say the model writes 50 words in a second.

- **A normal answer** of 300 words needs six seconds. A long one of 2,000 words needs 40.
- **A person** reads about four words in a second. So the model is always faster than the eye. Nobody needs every word in the same moment. People only need the first ones quickly.
- **The page** reads the whole text again for every new word. That is one word, then two, then three. For 2,000 words, it adds up to **two million** words.

The network is not the problem, and the size is not either. It is the work that the page does again and again.

## Draw: the big picture

[picture]

- **Question.** The field, “Ask” and “Stop”.
- **Answer service.** Your own server. It has the key for the model, and it counts how often somebody asks. The key never goes to a browser.
- **Articles.** What the association has written. The service gives the right ones to the model, so that the answer has sources.
- **Model.** It writes, and it takes money for every word.
- **Kept pieces.** Every piece of the answer, with a number, for a few minutes.
- **Reader.** Collects the pieces in the page.
- **View.** Draws, a few times a second.

## Follow: one question

1. Somebody asks. The page sends the question, and gets the name of the new answer: `a7`.
2. The service looks for the right articles, and asks the model.
3. The model begins to write. The service numbers each piece, keeps it, and sends it on.
4. The reader adds the piece to the text. Nothing is drawn yet.
5. Ten times a second, the view looks at the text. If there is more, it draws the last paragraph again.
6. At the end come the sources. The page says “Finished”, also to a screen reader.

```ts
// POST /answers  { question }        →  { id: 'a7' }
// GET  /answers/a7?after=41          →  a stream of these:
type Event =
  | { type: 'text'; n: number; text: string }  // can end in the middle of a word
  | { type: 'done'; sources: { title: string; url: string }[] }
  | { type: 'failed'; message: string }
// DELETE /answers/a7                 →  stop, also for the model
```

Why two requests, and not one? Because then the answer has an **address**. After a tunnel, the page asks for the rest. After a reload, it finds the same answer again.

## Dig: a piece is not a word

The network cuts a text wherever it likes: inside of a word, and even inside of a letter. An “ü” travels as two bytes, and a “ठ” as three.

```js run
const bytes = new TextEncoder().encode('Kündigung für die Wohnung: ठीक है, 850 € Kaution')
const pieces = []
for (let i = 0; i < bytes.length; i += 4) pieces.push(bytes.slice(i, i + 4))

// Every piece alone
const alone = pieces.map((piece) => new TextDecoder().decode(piece)).join('')

// One decoder for all of them. It keeps half a letter until the rest is there.
const decoder = new TextDecoder()
const together = pieces.map((piece) => decoder.decode(piece, { stream: true })).join('')

document.querySelector('#root').innerHTML = `<p>${alone}</p><p>${together}</p>`
console.log(`${pieces.length} pieces`)
```

The same happens one step later. The answer contains `**one month**`, and the text ends after `**one`. If the page takes that literally, people see two stars for a moment. Then the stars disappear, and the word jumps. The same is true for links, tables and code.

So the end of a growing text needs a rule: **what is open gets closed for now, or it waits.** Bold words are bold at once. A link stays plain text until its address is complete.

## Dig: draw less

Now to the hot laptop. There are two questions: how often do you draw, and how much do you read for it? These are the numbers for 2,000 words in 40 seconds:

| | Pictures | Words that the page reads |
| --- | --- | --- |
| For every word, the whole text | 2,000 | 2,000,000 |
| Ten times a second, the whole text | 400 | 400,000 |
| Ten times a second, only the last paragraph | 400 | about 12,000 |

The first step is easy: collect, and draw when it is time. The second step needs an idea: **a finished paragraph never changes again.** So split the text, and let React keep what it has.

```tsx run
import { memo, useEffect, useState } from 'react'

const TEXT = 'Ask for the money in writing.\n\nName the amount and a date, and keep a copy.\n\nIf nothing happens, come to our office. We write the next letter together.'

let read = 0

// Take `memo` away, and look at the number.
const Paragraph = memo(function Paragraph({ text }: { text: string }) {
  read += text.length
  return <p>{text}</p>
})

export default function App() {
  const [length, setLength] = useState(1)
  useEffect(() => {
    if (length === TEXT.length) return console.log(`${read} letters read for ${TEXT.length}`)
    const timer = setTimeout(() => setLength(length + 1), 25)
    return () => clearTimeout(timer)
  }, [length])

  return TEXT.slice(0, length).split('\n\n').map((text, i) => <Paragraph key={i} text={text} />)
}
```

The number of a paragraph is a good `key` here. Paragraphs are only added at the end, so number 2 is always number 2.

## Dig: what “Stop” means

If the page hides the rest, it looks stopped. But the model does not know that. It writes until the end, and you pay for words that nobody sees.

So “Stop” has a long way: from the button to your server, and from there to the model. In the page, an `AbortController` does the first part. The server has to notice it, and do the second.

There is a trap. For the server, a tap on “Stop” and a tunnel look the same: the line is closed. In the first case, the model should stop. In the second one, it should go on, because the person will be back in a minute. Only the page knows the difference. That is why “Stop” gets a request of its own here.

## Break: what can go wrong

- **Everything arrives in one go.** Somewhere between your server and the page, something collects small pieces and sends them together. Often it is a proxy or the compression. Try it on the real way, not only on your computer.
- **The page moves while somebody reads.** Scroll along only if they are at the end of the text. If not, show a small button: “More below”.
- **A screen reader reads every piece.** Do not make the text itself a live region. Say “writing” and “finished” in a small status.
- **The answer ends in the middle of a sentence.** The model has a limit for the length, and it can fail. Say that something is missing, and never let it look finished.
- **The text is dangerous.** It comes from a machine that has read the words of strangers. Never put it into the page as HTML, and do not load pictures from unknown addresses.
- **Somebody asks a thousand times.** Every question costs money. Count per person, and say kindly when it is enough.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| People see the text while it is written | Half-finished text, and errors after the first half | somebody had to check an answer before it is shown |
| Ten pictures in a second | The page is a tenth of a second behind | people typed the text themselves |
| The server keeps the pieces for a while | Memory, and private questions lie on a server | the answers were short, and asking again were cheap |
| “Stop” is a request of its own | One more thing that can fail | nobody lost the connection |

## Words to know

- **Stream:** an answer that you can use before it is complete.
- **Token:** the unit in which a model counts, and in which you pay. It is often a part of a word.
- **Time to first token:** how long somebody looks at nothing. It is the most important number of an AI chat.
- **Buffer:** a place that collects something, so that two sides can have different speeds.
- **Backpressure:** the reader is too slow, so the writer has to wait.
- **Abort:** to end a request before the answer is complete.

## Say it in one minute

“The model needs many seconds, so I show the answer while it is written. The page asks my server, never the model itself, because of the key and the costs. The server gives every piece a number, keeps it for a few minutes, and streams it. In the page, a reader collects the pieces, and the view draws about ten times a second. Finished paragraphs are never read again, so the page stays fast after two thousand words. The end of the text can be half finished, so open marks are closed for now. “Stop” goes through my server to the model, because every word costs money. After a tunnel, the page asks for the pieces after its last number. The text comes from a machine, so it never becomes HTML, and it always shows its sources.”
