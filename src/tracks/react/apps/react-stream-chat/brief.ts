import type { AppBrief } from '@/kinds/apps'

export default {
  order: 15,
  title: 'The answer with holes',
  setting: 'The assistant of a travel shop writes "The train to Pu e leaves at 8". Sometimes it writes nothing, and the console says "Unexpected end of JSON input".',
  difficulty: 'Advanced',
  minutes: 80,
  concepts: ['reading a stream', 'pieces that are cut anywhere', 'state of a conversation'],
  locked: ['api.ts'],
  story: [
    'The server sends the answer while it is being written, as events. On your laptop, every event arrives in one piece. On a train, the network cuts them wherever it likes: in the middle of a line, and even in the middle of a letter.',
    'The first version turns every piece into text and into JSON at once. In the office, nobody has ever seen a mistake.',
  ],
  problem: 'Read a stream as it really comes, and show a conversation in which nothing is missing, doubled or mixed up.',
  screen: [
    'A field `Your message` and a button `Send`. While an answer is being written, there is a button `Stop` instead of `Send`.',
    'An element with `role="log"` and the name `Conversation`. In it, each message is an element `<article>` with the name `You` or `Assistant`, and with the text.',
    'If an answer fails: `The answer broke off` in an element with `role="alert"`, and a button `Try again`.',
  ],
  requirements: [
    '`Send` puts your message into the conversation, empties the field, and calls `ask(messages, signal)` from `api.ts` with the whole conversation. Messages of only spaces are not sent.',
    '`ask` resolves with a `ReadableStream` of bytes (UTF-8). Every event is one line `data: {"text":"…"}`, followed by an empty line. The last one is `data: [DONE]`.',
    'Lines that do not begin with `data: ` are left out. Servers use them to keep the connection open.',
    'The pieces of the stream can be cut anywhere, also in the middle of a letter. The text of all events together is the answer, and it grows on the screen while it arrives.',
    '`Stop` aborts the signal. What has arrived stays, and belongs to the conversation.',
    'If `ask` fails, or if the stream breaks off before `[DONE]`, the alert appears. `Try again` asks the same question again and replaces the unfinished answer.',
  ],
  constraints: ['Only React. No library for streams.', '`api.ts` cannot be changed. The message "break" makes an answer break off.'],
  edgeCases: ['What do you do with the end of a piece that is no complete line?', 'How many bytes does the letter "न" have?'],
  twist: {
    story: 'People use the assistant, and now they see their own typing mistakes. They ask again further down, and the assistant answers both. Whoever reads an old answer is pulled down to the newest word again and again.',
    requirements: [
      'Each of your own messages has a button `Edit: {text}`. It puts the text into the field `Your message`, and `Send` is then called `Send again`. The checks look for exactly these names.',
      '`Send again` replaces this message, and removes everything below it. Then the assistant answers the shorter conversation. If an answer is being written at that moment, it is stopped first, and nothing of it appears anywhere.',
      'A button `Cancel` ends editing without changing anything, and empties the field.',
      'The conversation scrolls to the end while the answer grows, but only if somebody is at the end already (within 40 pixels). Whoever has scrolled up stays there.',
    ],
  },
  discovery: [
    'A stream knows bytes, not lines. Everything after the last line break belongs to the next piece.',
    '`TextDecoder` with `{ stream: true }` keeps half a letter until the rest arrives.',
    'An answer has a state: it is being written, finished, stopped or broken. The conversation is a list, and the last entry is the one that grows.',
  ],
  tradeoffs: [
    '`EventSource` does all of this by itself, and connects again. But it can only send GET requests without a body, so chats read the stream by hand.',
    'One state change for each event is simple. With hundreds of events per second, collect them and draw once per frame.',
    'Removing everything below an edited message is easy to understand. To keep the old branch, you need a tree instead of a list.',
  ],
  production: [
    'Long conversations cost more with each message. Shorten the old part, or let the server remember it.',
    'A stopped answer has to stop at the server and at the model as well. Otherwise you pay for words that nobody reads.',
    'The answer is text from outside. If you show it as HTML or Markdown, clean it first.',
  ],
  interview: [
    'How would you test your parser against every possible cut?',
    'Why not WebSockets?',
    'What happens if somebody presses Send twice very quickly?',
    'How would you go on writing an answer after the connection was gone?',
  ],
} satisfies AppBrief
