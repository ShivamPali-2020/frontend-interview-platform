import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 4,
  title: 'Nothing prints since 14:02',
  setting: 'The labels of a packing desk come out one after the other. Then no more come, and there is no message about it. A reload helps, until it happens again.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['debugging', 'queues', 'errors that nobody sees'],
  locked: ['orders.js', 'printer.js'],
  story: [
    'In the warehouse of a mail-order shop, every packed order gets a label. The page at the desk puts the labels into a queue, because the printer can only print one at a time.',
  ],
  reports: [
    { who: 'Kiran, desk 3', at: '14:20', says: 'No label has come out since 14:02. The page looks normal, and I can still press the button. The parcels are piling up here.' },
    { who: 'Kiran, desk 3', at: '14:33', says: 'I have reloaded the page and packed the last ones again. Now they come out.' },
    { who: 'Farah, desk 5', at: '16:10', says: 'Same here now. The printer is on, and it has paper. I have not reloaded yet, in case you want to look.' },
  ],
  log: [
    '13:30:00 INFO Release 214 is live: the preview of labels is faster',
    '13:41:20 INFO Desk 3: 19 labels in the queue',
    '13:49:02 INFO Desk 3: all 19 printed, the queue is empty',
    '14:02:09 INFO Desk 3: label 4103 printed',
    '14:02:11 ERROR Desk 3: unhandled rejection: The address does not fit on the label',
    '14:02:40 INFO Desk 3: label 4105 is in the queue, 1 waits',
    '14:03:05 INFO Desk 3: label 4106 is in the queue, 2 wait',
    '14:32:10 INFO Desk 3: page reloaded',
    '14:32:31 INFO Desk 3: label 4105 printed',
  ],
  problem: 'Pack one order after the other, and look at what the page says about each of them.',
  suspects: [
    { name: 'The printer lost the network', why: 'It answered at 14:02:11, with a clear no. And after the reload it printed at once, although nobody had touched it.' },
    { name: 'The release of 13:30', why: 'Nineteen labels came out after it. What everybody uses would have failed within a minute.' },
    { name: 'The queue waits for a label that has failed', guilty: true, why: 'The last thing before the silence is an error that nobody has caught. After it, labels are only added, and none begins. A reload forgets what the page remembers, and that is why it helps.' },
    { name: 'Too many labels at once', why: 'At 13:41 there were nineteen, and all of them came out. At 14:02 there was one.' },
  ],
  screen: [
    'A button `Pack next order`.',
    'For every packed order an item of a list, with its number and its state: `waits`, `prints`, `printed` or `failed`. The reason stands after `failed`.',
  ],
  requirements: [
    'If a label cannot be printed, it says `failed` and the reason, and the next ones still come out.',
    'That is also true for several bad labels, and for orders that are packed later.',
    'The printer gets one label at a time, in the order in which they were packed.',
  ],
  constraints: ['`printer.js` and `orders.js` belong to somebody else.', 'Repair the cause. A button "Start the queue again" would be a bandage.'],
  edgeCases: ['Which lines of a function still run after an `await` that fails?', 'What does the page remember that a reload forgets?', 'Who hears about an error in a function whose promise nobody looks at?'],
  twist: {
    story: 'For three weeks, everything is fine. Then the labels stop again, and this time there is no error in the log. Somebody has opened the lid of the printer to change the paper, and has forgotten to close it. Tick `The lid is open` to see it: the printer says neither yes nor no.',
    requirements: [
      'If the printer has not answered after `PATIENCE` milliseconds (`printer.js`), the label says `failed`, and the next one gets its turn.',
      'The job that hangs is taken back first, with the `signal` that `print` accepts. So the printer never gets two at once.',
    ],
  },
  discovery: [
    '`busy` goes up before the `await`, and down after it. If the promise rejects, the function ends right there, and the line below never runs. From then on, the page believes that the printer is working.',
    'What you switch on before something that can fail, you switch off in `finally`. It runs in both cases.',
    'Nobody saw the error, because `next()` was called without `await` and without `catch`. Such an error appears as "unhandled rejection" in the console of one browser, at a desk where nobody opens the console.',
    'A promise can also do a third thing: nothing at all. Neither `catch` nor `finally` helps then, only a clock does. `AbortSignal.timeout` is one, and it tells the other side to stop as well.',
  ],
  tradeoffs: [
    '`Promise.race` with a timer would also let the queue go on. But the old job would still be in the printer, and two of them would run at the same time.',
    'Trying a failed label again by itself helps when the network is weak. An address that is too long fails every time, so a person has to see it.',
    'A chain of promises, `last = last.then(print, print)`, needs no `busy` at all. It is shorter, but it is harder to say what is waiting.',
  ],
  production: [
    'Send errors that nobody caught to your monitoring, with the events `error` and `unhandledrejection`. Otherwise they stay in the browsers of others.',
    'The queue lives in the memory of the page. After a reload, everything that was waiting is gone. A real desk needs it on the server.',
  ],
  interview: [
    'What is the difference between `finally` and a line after `try` and `catch`?',
    'How do you find a mistake that disappears as soon as somebody reloads the page?',
    'An `async` function is called without `await`. What happens to its errors?',
    'When would you let a queue stop on purpose after a failure?',
  ],
  report: {
    level: 'Senior',
    q: 'The labels stood still for half an hour, and the first one to notice was a person at the desk. What do you write into the report, so that this does not happen again?',
    a: 'What happened: one label was refused, and the queue waited for it forever. The repair: the queue is free again in every case, also when there is no answer at all.\n\nWhat stops it next time: a test packs an order that the printer refuses, and expects the next label to come out. Until now, all tests only knew addresses that fit.\n\nHow we notice it earlier: errors that nobody catches go to our monitoring. And we watch what counts for the desk: if labels wait for more than two minutes and none comes out, somebody of us gets a message.\n\nFurther up: the shop checks the length of an address when the customer can still correct it. The report names no person. "Somebody typed a long address" is no cause.',
  },
} satisfies IncidentBrief
