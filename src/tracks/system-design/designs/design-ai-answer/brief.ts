import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 6,
  roles: ['frontend'],
  setting: 'A tenant asks an AI about the deposit, looks at an empty page for fifteen seconds, and leaves.',
  difficulty: 'Intermediate',
  concepts: ['streaming', 'drawing less', 'stopping'],
  plan: {
    label: 'The question goes to the answer service. It looks for articles, asks the model, numbers the pieces of the answer and keeps them. The reader in the page collects the pieces, and the view draws them ten times a second.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'question', label: 'Question', x: 0, y: 24, w: 120, colour: 'blue' },
      { id: 'reader', label: 'Reader', x: 0, y: 154, w: 120, colour: 'yellow' },
      { id: 'view', label: 'View', x: 0, y: 284, w: 120, colour: 'blue' },
      { id: 'service', label: 'Answer service', x: 262, y: 24, w: 160, colour: 'pink' },
      { id: 'model', label: 'Model', x: 530, y: 24, w: 110 },
      { id: 'pieces', label: 'Kept pieces', x: 272, y: 154, w: 140, colour: 'green' },
      { id: 'articles', label: 'Articles', x: 520, y: 154, w: 120, colour: 'green' },
    ],
    wires: [
      ['question', 'service', 'ask, stop'],
      ['service', 'model', 'ask, stop'],
      ['service', 'articles', 'sources'],
      ['service', 'pieces', '1, 2, 3 …'],
      ['pieces', 'reader', 'stream'],
      ['reader', 'view', '10 × a second'],
    ],
    notes: [
      { text: 'after a break: what came after 41?', x: 172, y: 262 },
      { text: 'only the last paragraph is read again', x: 172, y: 316 },
    ],
  },
  build: {
    title: 'Two thousand words later',
    minutes: 60,
    locked: ['api.ts', 'format.tsx'],
    story: [
      'The website of the association now shows the answer while it is written. For short answers, that is lovely.',
      'Then somebody asked for a complete plan. After half of the text, the page began to jump. The button “Stop” reacted seconds later, and the invoice at the end of the month showed that it had never stopped anything.',
    ],
    problem: 'Build the view for an answer that is still growing. It stays fast until the last word, and “Stop” means stop.',
    screen: [
      'A field labelled `Your question` and a button `Ask`, which is always there.',
      'While an answer is written, there is also a button `Stop`.',
      'A `<section>` with the accessible name `Answer`. Each paragraph is a `<p>` of its own. An empty line separates them.',
      'Below it, with `role="status"`: `Writing…`, `Finished` or `Stopped`.',
      'If the connection is gone: `role="alert"` with `The answer broke off`, instead of the status.',
    ],
    requirements: [
      '`Ask` reads the answer with `read()`, and the text grows while it comes.',
      'The page changes at most once in `EVERY` milliseconds, however fast the pieces arrive. The last piece is always shown.',
      'Every paragraph goes through `format()`. A paragraph that is finished is not read again.',
      'The text can end anywhere, also in the middle of `**bold**`. Nobody ever sees a star: words after `**` are bold at once, even if the end of the bold part is not there yet.',
      '`Stop` aborts the `signal`, so that the server hears about it. The text that is there stays.',
      'A new question ends the old answer in the same way. Nothing of the old one appears afterwards.',
      'If the connection breaks, the text that is there stays.',
    ],
    constraints: ['Only React.', '`api.ts` and `format.tsx` are locked. `format()` is slow on purpose, like a real Markdown reader on a cheap laptop.'],
    edgeCases: [
      'A piece ends after the first of two stars. What do you show?',
      '`Stop`, and right after it one more piece arrives.',
      'Somebody closes the page in the middle of an answer. Who tells the server?',
    ],
    twist: {
      story: 'Many tenants read on the train. In every tunnel, the answer breaks off, they ask again, and the association pays for the same words twice. But the server still has every piece.',
      requirements: [
        'If the connection breaks, the status says `Connecting again…`. After `WAIT` milliseconds, `read()` gets the same question again, with `after`: the number of the last piece that you have.',
        'The text goes on where it was. A piece that comes twice is there once.',
        '`Stop` also works while it waits.',
        'After three failures in a row, the alert appears, with a button `Go on` that continues in the same way. A piece that arrives starts the count again.',
      ],
    },
    discovery: [
      'The network and the screen have different speeds. As soon as something stands between them that collects, each of them can go at its own.',
      'Text that is finished does not change any more. That small fact turns work that grows with every word into work that stays the same.',
      'Half-finished text needs a rule of its own. The end of the text is a guess, and it is replaced a moment later.',
    ],
    tradeoffs: [
      'Drawing ten times a second makes the page a little late. Nobody can read that fast. For letters that somebody types themselves, it would be far too slow.',
      'Splitting at empty lines is simple. A long table or a piece of code can contain empty lines, so a real Markdown reader has to say where a block ends.',
      'Showing bold words before the end of the bold part is a guess. If the end never comes, the rest of the paragraph stays bold.',
    ],
    production: [
      'Scroll along only while somebody is at the end of the text. If they have scrolled up, they are reading.',
      'Test with a pretend model that cuts the text at every possible place. A real one costs money, and never cuts at the same place twice.',
      'Measure the time to the first word, and how many answers are stopped. The second number tells you whether the answers are any good.',
    ],
    interview: [
      'Why does `Stop` have to reach the server?',
      'What would you do if the pieces came faster than `format()` can read one single paragraph?',
      'How would you show a piece of code that is half finished?',
    ],
  },
  drawing: {
    task: 'Draw the way of a question to the model, and the way of the answer back to the screen. Show how far “Stop” goes, and what happens in a tunnel.',
    checklist: [
      { ask: 'Who talks to the model?', words: 'service|server|backend|api|proxy', why: 'Your own server. The key of the model never reaches a browser, and somebody can count the questions.' },
      { ask: 'How do the words come to the page?', words: 'stream|sse|chunk|pieces', why: 'As a stream: one answer that is sent in many pieces.' },
      { ask: 'What stands between the network and the screen?', words: 'reader|buffer|collect|queue', why: 'Something that collects the pieces, so that the page does not draw for each of them.' },
      { ask: 'How often does the page draw?', words: 'a second|frame|every|throttle|ms', why: 'A few times a second. That is faster than anybody reads.' },
      { ask: 'What has to be read again for each picture?', words: 'paragraph|block|last|memo', why: 'Only the last paragraph. The others are finished.' },
      { ask: 'How far does “Stop” go?', words: 'stop|abort|cancel', why: 'Through your server to the model. Otherwise it writes for nobody, and you pay.' },
      { ask: 'What happens in a tunnel?', words: 'after|resume|kept|again|number', why: 'The server has numbered the pieces and kept them. The page asks for those that it has not seen.' },
      { ask: 'Why should anybody believe the answer?', words: 'source|article|document|search|person', why: 'Because it shows where it comes from. The service gives articles to the model, and the page links to them.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Why do most AI chats show an answer while it is still being written?',
      a: 'Because the model needs many seconds for the whole text, but only a moment for the first words. People judge a page by the time in which nothing happens. If the first words come after half a second, they begin to read, and they usually read more slowly than the model writes. So they hardly wait at all. They also see early whether the answer goes in the wrong direction, and can stop it. The price is a page that has to live with half-finished text, and with errors after the first half.',
    },
    {
      level: 'Senior',
      q: 'A long answer from a model makes the page slower and slower. Where do you look first?',
      a: 'I record it in the Performance panel and look at one update. Usually, every piece from the network causes a render, and every render reads the whole Markdown text again. Then the work for one piece grows with the length of the answer. I change two things. First, I collect the pieces and draw a few times a second. Second, I split the text into blocks and memoize them, so that only the last block is read again. Then an update costs the same after ten words and after two thousand. If one single block is still too much, such as a very long table, I would read it in a worker.',
    },
    {
      level: 'Senior',
      q: 'Somebody taps “Stop” in the middle of an AI answer. What has to happen, from the button to the model?',
      a: 'The page changes at once: the button is gone, the text stays, and pieces that arrive later are ignored. It also aborts the request, or sends a message of its own to the server. The server has to notice that and abort its request to the model, because the model writes on if nobody tells it, and I pay for it. There is one trap: a closed connection can be a tap on “Stop”, or a tunnel. If the answer should survive a tunnel, the server cannot treat both in the same way. Then “Stop” needs a message of its own, and a closed connection only means that nobody is listening at the moment.',
    },
    {
      level: 'Senior',
      q: 'Server-sent events, a WebSocket or `fetch`: how do you bring the answer of a model to the browser?',
      a: 'The question goes up once, and then only the server talks. So I do not need a WebSocket. Between the other two, I look at the details. `EventSource` opens a broken line again by itself and says which event it saw last, but it can only send a GET, without a body and without headers of my own. `fetch` can send a POST with a long question, and I read the body as a stream, but reconnecting is my job. A good mixture is two requests: a POST creates the answer and returns its id, and a GET streams it. Then a reload, a second tab or a tunnel is no problem, because the answer has an address.',
    },
    {
      level: 'Senior',
      q: 'How do you make a text that is still growing pleasant to read, also with a screen reader?',
      a: 'The page must not move under the eyes of somebody who reads. It scrolls along only while they are at the end. If they scroll up, it stays, and a small button says that there is more below. What is finished never jumps, so I reserve space for pictures, and do not turn plain text into a table afterwards. For a screen reader, I do not make the text itself a live region, because it would read hundreds of tiny pieces. I announce “writing” and “finished” in a small status, and then the text can be read like any other. And I respect the wish for less motion.',
    },
    {
      level: 'Advanced',
      q: 'The text on your page was written by a model. Which dangers does that bring, and what do you do about them?',
      a: 'I treat it like text from a stranger, because that is what it is. The model reads questions and documents, and somebody can hide instructions in them. So the text never becomes HTML without a filter: I read the Markdown into elements, and allow only a few of them. Links are the second danger. I show where they lead, and allow only http and https. Pictures are worse, because the browser loads them without a click, and the address of a picture can carry something private out of the conversation to a foreign server. So I load pictures only from addresses that I know, and a Content Security Policy enforces the same rule. The third danger is an answer that is simply wrong. I show the sources next to it, say that a machine wrote it, and offer a way to a person. And nothing that a model suggests happens without a click by a person, above all not a payment or a deletion.',
    },
  ],
  call: 'the website of a tenants’ association. People ask an AI about their flat. They look at an empty page for fifteen seconds, and many leave before the answer comes',
  videos: ['E9hgm2UKhqE'],
} satisfies DesignBrief
