import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 3,
  title: 'The kitchen line that stays open',
  setting: 'You look at the Mumbai kitchen. Every second, Pune interrupts.',
  minutes: 17,
  concepts: ['useEffect', 'Synchronization', 'Cleanup', 'Dependencies'],
  story: [
    'Dabba has two kitchens now. Meera wants a live status on the wall screen: how many orders are waiting, right now.',
    'The backend offers a live line. You call `connect(city, onStatus)`, and messages start to arrive. You put it in an effect, choose Pune, and it works at the first try.',
    'Then Meera switches to Mumbai. The number flickers: Mumbai, Pune, Mumbai, Pune. After ten switches the wall screen looks like a slot machine, and the server reports 400 open lines from one browser.',
  ],
  observe: [
    'Watch the status for Pune.',
    'Switch to Mumbai and keep watching.',
    'Read the console. Count the lines "opened" and "closed".',
  ],
  predict: {
    question: 'The effect runs again when the city changes, as it should. What is missing?',
    options: [
      'The effect should run only once, with an empty dependency list.',
      'Nobody hangs up the old line before the new one is opened.',
      'The status should be reset to empty when the city changes.',
    ],
    answer: 1,
    why: 'The effect opens a line for each city, and the old one keeps talking. With an empty list, you would never connect to Mumbai at all. And clearing the text would not stop the messages.',
  },
  discovery: [
    'Rendering is pure: props in, screen out. But some things live outside React: a live connection, a timer, a map widget, the page title. An effect keeps such a thing in step with your component.',
    'An effect has two halves. One starts, the other stops. The function that you return is the stop.',
    { code: `useEffect(() => {\n  const disconnect = connect(city, setStatus)   // start\n  return () => disconnect()                      // stop\n}, [city])                                       // for this city` },
    'It is like a phone call. Before you call Mumbai, you hang up on Pune. React does this for you, if you tell it how to hang up. When `city` changes, it runs the old cleanup and then the new effect. When the component leaves the page, it runs the last cleanup.',
    'The dependency list is not a setting for "when to run". It is a list of facts: these are the values this effect uses. Every prop, state or function from the component that the effect reads belongs in it. The lint rule checks that. If you do not like the result, change the code, not the list.',
    'In development, Strict Mode does start, stop, start when a component appears. If that breaks something, your cleanup is incomplete. This is a free test.',
  ],
  visual: {
    kind: 'timeline',
    unit: 's',
    runs: [
      { label: 'Without cleanup', note: 'The Pune line is never closed. From second 3 on, two lines write to the same state.', mark: ['Meera picks Mumbai', 3], bars: [['Pune line', 0, 8, 'bad'], ['Mumbai line', 3, 8]] },
      { label: 'With cleanup', note: 'React closes Pune first and then opens Mumbai. There is always exactly one line.', mark: ['Meera picks Mumbai', 3], bars: [['Pune line', 0, 3, 'good'], ['Mumbai line', 3, 8, 'good']] },
      { label: 'Empty list []', note: 'The effect claims to use nothing, so it never learns about Mumbai.', mark: ['Meera picks Mumbai', 3], bars: [['Pune line', 0, 8, 'bad']] },
    ],
  },
  challenge: 'Make sure that only the chosen city is connected. After a switch, the console must show the old line being closed.',
  fix: [
    '`connect` already returned a function that hangs up. The fix is one word: `return connect(city, setStatus)`.',
    'Many browser APIs work in pairs like this: `addEventListener` and `removeEventListener`, `setInterval` and `clearInterval`, `observe` and `disconnect`. If your effect uses the first, it must return the second.',
  ],
  twist: {
    story: 'The wall screen should play a sound for each message, unless "Muted" is on. You read `muted` in the callback and add it to the list, as the rule demands. Now each press on "Muted" drops the line and connects again. What now?',
    answer: [
      'The effect uses two different things. `city` should cause a new connection. `muted` should only be looked up when a message arrives.',
      'React 19.2 has a hook for exactly this. An effect event always sees the latest values and is not a dependency.',
      { code: `const onStatus = useEffectEvent((text: string) => {\n  setStatus(text)\n  if (!muted) playSound()\n})\n\nuseEffect(() => connect(city, (text) => onStatus(text)), [city])` },
      'In older versions people keep the latest callback in a ref and update it in an effect. Removing `muted` from the list by hand is not a solution: the callback would remember the first value for ever.',
    ],
  },
  practices: {
    do: [
      'Describe an effect as start and stop, not as "on mount" and "on update".',
      'Return a cleanup for everything that goes on: lines, timers, listeners, observers.',
      'One effect per concern. The live line and the page title have nothing to do with each other.',
    ],
    avoid: [
      'Leaving a dependency out to stop an effect from running.',
      'Objects or functions made during render as dependencies. They are new every time. Create them inside the effect.',
      'An `async` effect function. It returns a promise, not a cleanup. Put the async function inside.',
    ],
  },
  review: [
    'Before you write an effect, ask what outside system it connects to. If there is none, you probably do not need one. Chapter [[no-effect]] is about that.',
    'Effects normally run after the browser has painted. `useLayoutEffect` always runs before, and blocks the paint. Use it only to measure and correct a position without flicker.',
    'Effects do not run on the server. What they load appears late. For data, frameworks and query libraries have better places.',
  ],
  questions: [
    { level: 'Core', q: 'What is `useEffect` for?', a: 'To keep something outside React in step with the component: a connection, a timer, a browser API, a non-React widget. It runs after the render is on the screen, and its cleanup undoes it before the next run and when the component goes away.' },
    { level: 'Core', q: 'What is the difference between no dependency list, an empty list, and `[city]`?', a: 'Without a list it runs after every render. With an empty list it runs once after mount. With `[city]` it runs after mount and whenever `city` changed, compared with `Object.is`. The list should follow from what the code uses, not from when I want it to run.' },
    { level: 'Senior', q: 'When exactly does the cleanup of an effect run, and which values does it see?', a: 'Before the effect runs again because a dependency changed, and on unmount. In development also once after the first mount. It sees the props and state of the render that created it, so it disconnects from the old city, not from the new one.' },
    { level: 'Senior', q: 'An effect needs a value, but must not run again when it changes. What do you do?', a: 'I separate the reactive from the non-reactive part. With `useEffectEvent` the callback reads the latest value without being a dependency. In older React I store the latest callback in a ref. I do not silence the lint rule, because that creates a stale closure.' },
    { level: 'Senior', q: 'What is the difference between `useEffect` and `useLayoutEffect`?', a: '`useLayoutEffect` runs after the DOM is changed and before the browser paints. It blocks painting, so I use it only for measuring and adjusting, such as placing a tooltip. `useEffect` normally runs after the paint and is the default. Neither runs during server rendering.' },
  ],
  practice: ['use-effect', 'pubsub', 'react-modal'],
  docs: ['learn/synchronizing-with-effects', 'learn/lifecycle-of-reactive-effects', 'learn/removing-effect-dependencies', 'learn/separating-events-from-effects', 'reference/react/useEffectEvent'],
} satisfies ChapterBrief
