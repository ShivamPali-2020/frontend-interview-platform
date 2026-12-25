import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 6,
  title: 'The cart shows yesterday\'s number',
  setting: 'An office orders a party pack of five. The kitchen receives one lonely lunch.',
  minutes: 14,
  concepts: ['State snapshots', 'Batching', 'Updater functions'],
  story: [
    'The first big customer calls. They want lunch for the whole floor. You add a "Party pack" button that calls `addOne()` five times. Simple reuse.',
    'The office presses it once. The cart says 1.',
    'And there is something stranger. The confirmation message, written on the very next line, says "You have 0 lunches". You just added five. Where are they?',
  ],
  observe: [
    'Press "Party pack (5)" once. Look at the cart and at the message.',
    'Press it again. The message is always one step behind.',
    'Press "Add in 2 seconds", and quickly press "Add one" three times. Wait for the slow one.',
  ],
  predict: {
    question: '`setCount(count + 1)` runs five times in a row and `count` is 0. What does React receive?',
    options: [
      'Five requests to add one.',
      'The same request five times: "make it 1".',
      'One request. React ignores the other four.',
    ],
    answer: 1,
    why: 'Before the call, JavaScript calculates `count + 1`. In this render `count` is 0, on every one of the five lines. So React hears "make it 1" five times, and it does.',
  },
  discovery: [
    'State is not a variable that changes. It is a photo. Each render gets its own photo of the state, and every function created in that render keeps looking at that same photo, even two seconds later.',
    '`setCount` does not change your photo. It asks for a new one. The new value exists only in the next render, so the line after `setCount` still sees the old number.',
    'That also explains the slow button. Its timer was created in an older render. When it fires, it looks at an old photo, adds one to an old number, and wipes out the clicks that came later.',
    'If the next value depends on the previous one, do not send a value. Send an instruction.',
    { code: `setCount(count + 1)          // "make it 1"\nsetCount((c) => c + 1)       // "whatever it is, add one"` },
    'React puts the instructions in a queue and runs them in order before the next render. Five instructions, five lunches. It also waits until your handler has finished, so five updates cause one render. This is called batching.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['This render sees', 'Queue', 'Next render gets'],
    frames: [
      { note: 'The handler starts. In this render `count` is 0, and it stays 0.', at: [['count = 0'], [], []] },
      { note: 'Sending values: each line calculates 0 + 1 and says "make it 1".', at: [['count = 0'], ['make it 1 (a)', 'make it 1 (b)', 'make it 1 (c)'], []] },
      { note: 'React works through the queue. The last instruction wins, and it says 1.', at: [['count = 0'], [], ['!count = 1']] },
      { note: 'Sending functions: each one says "add one to whatever is there".', at: [['count = 0'], ['c => c + 1 (a)', 'c => c + 1 (b)', 'c => c + 1 (c)'], []] },
      { note: 'React passes the result of each function to the next: 0, 1, 2, 3.', at: [['count = 0'], [], ['+count = 3']] },
    ],
  },
  challenge: 'Make the party pack add five, make the message tell the truth, and make the slow button add one to the current number.',
  fix: [
    'The updates became instructions: `setCount((c) => c + amount)`. The slow button now works too, because its old photo no longer matters.',
    'The message needed a different idea. It does not wait for the state. It uses a value the handler already knows.',
    { code: `function addMany(amount: number) {\n  const next = count + amount\n  setCount((c) => c + amount)\n  setMessage(\`You have \${next} lunches\`)\n}` },
    'Better still: do not store the message at all. "You have 5 lunches" can be calculated from `count` while rendering, and then it can never be behind. Chapter [[derived]] is all about this.',
  ],
  twist: {
    story: 'A teammate writes `setCount(count + 1); setCount((c) => c * 2); setCount(count + 5)`, and the count is 3. What is the result, and how do you work it out calmly in an interview?',
    answer: [
      'Write the queue. "Make it 4", "times two", "make it 8". Start with 3: it becomes 4, then 8, then 8. The result is 8.',
      'A value replaces everything before it. A function uses what is there. `count` is 3 on every line, because it is a photo.',
    ],
  },
  practices: {
    do: [
      'Use an updater function when the next value depends on the previous one, above all in timers and promises.',
      'Calculate the next value into a `const` when you need it on the following line.',
      'Think in renders: "in which render was this function created?"',
    ],
    avoid: [
      'Reading state right after setting it and expecting the new value.',
      'Side effects inside an updater function. React may call it twice in development.',
      '`flushSync` as a cure for confusion. It is meant for rare cases, such as measuring the DOM right after an update.',
    ],
  },
  review: [
    'Updater functions everywhere? If the new value does not depend on the old one, such as `setOpen(false)`, send the value. It reads better.',
    'The snapshot is a feature. While a handler runs, nothing moves under your feet. The message you send belongs to the recipient you saw when you pressed the button.',
    'Since React 18, updates are also batched in timers, promises and native events.',
  ],
  questions: [
    { level: 'Core', q: 'Why does `console.log(count)` right after `setCount(count + 1)` print the old value?', a: '`count` is a constant of this render. The setter does not change it. It queues an update and asks for a new render, where a new `count` exists. If I need the value now, I calculate it first.' },
    { level: 'Core', q: 'When do you pass a function to a state setter?', a: 'When the next value depends on the previous one and several updates can happen before the next render, or when the code runs later in a timer, promise or subscription. React passes the latest queued value to the function.' },
    { level: 'Senior', q: 'What is a stale closure? Give an example in React.', a: 'A function that still sees the values of the render in which it was created. Example: an interval started in an effect with `[]` that calls `setCount(count + 1)`. It always adds to the first count. Fixes: an updater function, correct dependencies, or a ref for the latest value.' },
    { level: 'Senior', q: 'What is batching, and what changed in React 18?', a: 'React collects state updates and renders once after the current work. Before 18 this worked only inside React event handlers. Now it also happens in timers, promises and native events. `flushSync` opts out for one update.' },
    { level: 'Senior', q: 'Is `setState` asynchronous?', a: 'Not like a promise. The call returns at once and queues an update, and React processes the queue later, usually before the browser paints for clicks. What you notice is the snapshot: the variable in the current render never changes, however long you wait.' },
  ],
  practice: ['use-state', 'autosave', 'react-cart'],
  docs: ['learn/state-as-a-snapshot', 'learn/queueing-a-series-of-state-updates'],
} satisfies ChapterBrief
