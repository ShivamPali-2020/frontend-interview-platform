import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 9,
  roles: ['frontend'],
  setting: 'Two minutes to midnight, four people in one headline. In the printed newspaper, the typing mistake is back.',
  difficulty: 'Advanced',
  concepts: ['editing together', 'order without a clock', 'undo'],
  plan: {
    label: 'The field changes the own copy at once. The copy sends each letter with the name of the letter before it over the line to the room. The room saves all changes and passes them on, and it knows who is here. From time to time, all changes become one snapshot.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'field', label: 'Field', x: 0, y: 24, w: 100, colour: 'blue' },
      { id: 'copy', label: 'Own copy', x: 0, y: 154, w: 120, colour: 'yellow' },
      { id: 'line', label: 'Line', x: 250, y: 154, w: 90, colour: 'blue' },
      { id: 'room', label: 'Room', x: 490, y: 154, w: 110, colour: 'pink' },
      { id: 'presence', label: 'Who is here', x: 475, y: 24, w: 140 },
      { id: 'changes', label: 'All changes', x: 480, y: 284, w: 130, colour: 'green' },
      { id: 'snapshot', label: 'Snapshot', x: 235, y: 284, w: 120, colour: 'green' },
    ],
    wires: [
      ['field', 'copy', 'at once'],
      ['copy', 'line', '“r” after 7'],
      ['line', 'room', 'WebSocket'],
      ['room', 'presence', 'cursors'],
      ['room', 'changes', 'saves'],
      ['changes', 'snapshot', 'now and then'],
    ],
    notes: [
      { text: 'same place? one rule for everybody', x: 126, y: 60 },
      { text: 'undo: only mine', x: 0, y: 262 },
    ],
  },
  build: {
    title: 'Two minutes to midnight',
    minutes: 90,
    locked: ['line.ts'],
    story: [
      'Meera corrects a mistake in the headline, and at the same moment Kabir adds a word. Each of them sees something good. At midnight, the machine prints a third version that nobody has ever seen.',
      'Until now, whatever others wrote landed at the end of the line. And two desks never agreed on a text for longer than a minute.',
    ],
    problem: 'Build a headline that two people can write at the same time. Whatever happens on the way, both desks have the same text in the end.',
    screen: [
      'For each person a text field, for example `Headline of Meera`. The page shows two of them, so that you can be both.',
    ],
    requirements: [
      'What you write or take away is on your own screen at once. For every letter, one message goes out with `send()`.',
      'Every letter has a name that never changes, such as `16-Meera`: a number, and the person who has written it. The number is one larger than the largest one that this screen has heard so far, whoever has written it.',
      '`insert` says after which letter the new one stands (`after`). At the beginning of the text, `after` is empty. `remove` names the letter that is taken away.',
      'If several letters stand after the same one, the letter with the larger number comes first. For the same number, it is the person who comes later in the alphabet.',
      'The messages of the others can arrive in any order, and twice. A letter whose neighbour is not there yet waits, and nobody sees it. A letter that was taken away never comes back, even if the removal arrives first.',
      'The cursor stays after the letter where it was, whatever the others write.',
    ],
    constraints: ['Only React.', 'The rules of the text are pure functions in a file of their own. They know neither React nor the line.'],
    edgeCases: [
      'Somebody takes a letter away, and at the same moment somebody else writes after it.',
      'You replace a word in the middle. Which messages go out?',
      'How do you find out what has changed, if a field only tells you its new value?',
    ],
    twist: {
      story: 'At one minute to midnight, Kabir presses “Undo”, and the word that Meera has just written is gone.',
      requirements: [
        'Next to each field, there is a button with the accessible name `Undo of Meera`. It takes back what this person has done last, also if others have written in the meantime. It is disabled if there is nothing to take back.',
        'Undo is a change like any other: the letters that you have written are taken away, and the letters that you have taken away are written again, in their old place. They get new names.',
        'One change of the field is one step, also if a whole word was replaced. Several undos go back step by step.',
        'If somebody else has already taken your letters away, there is nothing to do for them.',
      ],
    },
    discovery: [
      'A position is a statement about a moment. A neighbour is a statement about the text, and it stays true.',
      'If you only collect, and never throw anything away, the order in which things arrive cannot matter. The text is worked out from the collection.',
      'Undo in a shared text does not go back in time. It goes forward, with the opposite.',
    ],
    tradeoffs: [
      'Working out the whole order after every letter is simple, and fast enough for a headline. A book needs a list that is only changed at one place.',
      'Letters that are gone stay in the collection for ever. Real libraries put them together, and throw them away when everybody has seen them.',
      'One message for each letter is easy to understand. A pasted page would send thousands. Then neighbours travel together as one run.',
    ],
    production: [
      'Take a library such as Yjs. Many people have found the rare mistakes in it already.',
      'Do not touch the field while a keyboard is composing a letter, as for Hindi or Japanese. Wait for `compositionend`.',
      'Compare a check sum of the text between the desks from time to time. A difference is an alarm.',
    ],
    interview: [
      'Why is the number in a name larger than all numbers that you have heard, and not just a counter for each person?',
      'What happens in your design to a letter that stands after one that was taken away?',
      'Where would this design get slow in a document with a million letters?',
    ],
  },
  drawing: {
    task: 'Draw the way of one letter from Meera’s keyboard to three other screens. Show where the text is when everybody has gone home, and where the cursors are.',
    checklist: [
      { ask: 'Does a letter wait for the server before you see it?', words: 'own copy|local|copy|at once', why: 'No. Everybody has a copy of their own, and changes it at once.' },
      { ask: 'What connects the desks?', words: 'websocket|socket|line|connection', why: 'An open line in both directions.' },
      { ask: 'What does a message say?', words: 'after|insert|operation|letter|name', why: 'What was done, and next to which letter. Not the whole text, and not a position.' },
      { ask: 'Who passes the messages on?', words: 'room|server|hub|service', why: 'A room. Everybody who has this article open is in the same one.' },
      { ask: 'Where is the text when everybody has gone home?', words: 'changes|log|database|saves', why: 'The room saves every change before it passes it on.' },
      { ask: 'How does somebody start who opens the article late?', words: 'snapshot|history|since', why: 'With a snapshot, and the changes that came after it. Not with every letter of the last year.' },
      { ask: 'Where are the cursors of the others?', words: 'who is here|presence|cursor', why: 'Next to the text, and not in it. They are not saved, and an old one disappears by itself.' },
      { ask: 'Two people write at the same place. What decides?', words: 'rule|same order|merge|same place', why: 'A rule that is the same on every desk. Which one it is hardly matters.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Two people edit the same document. Why is it not enough to save the whole text whenever somebody changes it?',
      a: 'Because each of them saves a text in which the letters of the other one are missing. Whoever saves last wins, and the work of the other person disappears without an error. A version number would at least notice it, but then somebody has to repair a conflict by hand, every few seconds. For writing at the same time, the pages have to send what has changed, and not how everything looks afterwards. Small changes can be put together, whole texts can only replace each other. For a form that two people rarely open at once, the version number is enough, and much cheaper.',
    },
    {
      level: 'Senior',
      q: 'What is the difference between operational transformation and a CRDT, and how do you choose?',
      a: 'Both let people change their own copy at once, and bring the copies together afterwards. With operational transformation, a change says “insert at position 14”, and because the text may have moved, a server puts all changes into one order and recalculates the positions. The data stays small, but it needs that server, and the rules for all pairs of changes are hard to get right. In a CRDT, every letter has a name of its own, and a change says after which name it belongs. The copies can hear the changes in any order and still end up the same. That is made for working offline, but it costs memory, because names and removed letters have to be kept. For a new product I would take a proven CRDT library, and I would only write my own for learning.',
    },
    {
      level: 'Senior',
      q: 'How does “Undo” work in an editor where other people write at the same time?',
      a: 'It must only take back what I have done. So I cannot go back to an older text, because that one does not contain the letters that others have written since. I keep a list of my own steps. Undo takes the last one and creates a new change that does the opposite: remove what I have written, or write again what I have removed, next to the same neighbours. This change travels like any other. It has to accept that the world has moved on: if somebody else has already deleted my word, nothing is left to do. Redo works in the same way, and a new change of mine empties the list for redo.',
    },
    {
      level: 'Senior',
      q: 'How do you show the cursors of other people in a shared document without flooding the network and the screen?',
      a: 'Cursors are worth something only at this moment, so they get weaker promises than the text. I do not save them, I do not number them, and if one gets lost, the next one repairs it. Each page sends its own cursor at most about ten times a second, and only when it has moved. The position is “after this letter”, so it stays right when somebody writes above. If nothing has come from a person for some seconds, the cursor disappears. On the screen, I draw them in a layer above the text, so that a moving cursor does not render the document again. Next to the colour stands a name, because not everybody can tell colours apart, and for screen readers there is a list of people instead of a report about every movement.',
    },
    {
      level: 'Senior',
      q: 'Somebody edits a shared document on a flight without a network. Three hours later, they are online again. What happens?',
      a: 'Technically it is simple, if every change names its neighbours: the page sends its changes, asks for everything that it has missed, and all copies become the same. The hard part is the meaning. Both sides may have rewritten the same sentence, and then the result contains both, letter by letter correct and still nonsense. No algorithm can repair that. So after a long break I do not mix silently. I show what others have changed since then, mark the places where both have worked, and keep the version from before the flight. For structured data, such as a price or a status, I would rather ask than mix, because half of one price and half of another one is worse than a question.',
    },
    {
      level: 'Advanced',
      q: 'A shared document is a year old and has seen a million changes. Opening it takes twenty seconds. What do you do?',
      a: 'First I measure where the time goes: download, applying the changes, or drawing. Usually it is the history. A page does not need a million changes to show a text, it needs the text. So the server regularly works out a snapshot, and a page loads that one and only the changes after it. The snapshot also keeps the names of the letters, or old changes could not find their neighbours any more. Letters that were removed long ago can be thrown away as soon as nobody can have an older copy, for example after 30 days. A page that was offline for longer has to begin with the snapshot and hand in its own changes for review. Then I look at the format: runs of letters that were typed one after the other share one name and a length, which makes the data much smaller than one object for each letter. The history itself stays on the server, and loads only when somebody opens it. In the page, I draw only the paragraphs that one can see, and apply the changes in a worker, so that typing stays smooth. And from then on, the time until the first letter can be typed is a number on my dashboard.',
    },
  ],
  call: 'the editor for a newspaper. Four people write in the same article until two minutes before midnight. Yesterday, somebody corrected a typing mistake in the headline while somebody else made it shorter, and in the printed newspaper the mistake was back',
  videos: ['pOqO51M5FTU'],
} satisfies DesignBrief
