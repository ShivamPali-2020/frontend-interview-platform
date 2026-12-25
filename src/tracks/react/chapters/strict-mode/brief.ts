import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 5,
  title: 'The pickle that multiplies',
  setting: 'Every order gets one free pickle. On your laptop there are two.',
  minutes: 15,
  concepts: ['StrictMode', 'Pure rendering', 'Cleanup', 'Development checks'],
  story: [
    'It has been raining for a week, and Meera wants to cheer people up: every order gets a free pickle. Kabir adds one line to the bill, and next to it a small countdown to the end of the order time.',
    'You start the branch on your laptop. There are two pickles on the bill, and the countdown loses two seconds every second. On Kabir\'s laptop, both are right. "Strict Mode," says Kabir. "It does everything twice. I took it out last month."',
    'It goes online without you. At noon the kitchen calls. An office has ordered six lunches, and their bill says six pickles. "Is that right?", asks the cook. "We have packed them already."',
  ],
  observe: [
    'You see Kabir\'s laptop. Count the pickles, and watch the countdown.',
    'Press "One more lunch" three times. Count again.',
    'Switch to your laptop. What is different, and what is the same?',
  ],
  predict: {
    question: 'Two pickles on your laptop, one on Kabir\'s. Where is the bug?',
    options: [
      'On your laptop. Strict Mode calls components twice, and that never happens to a customer.',
      'On both. Strict Mode only shows it earlier.',
      'Nowhere. It is a difference between development and production.',
    ],
    answer: 1,
    why: 'Press the button on Kabir\'s laptop: each render adds a pickle there, too. Strict Mode renders twice at the start, so you see on the first day what the customer sees after the first click.',
  },
  discovery: [
    'Read the line that Kabir has added:',
    { code: `order.extras.push('Free pickle')` },
    'It stands in the body of `Bill`, so it runs at every render. And it changes a list that belongs to somebody else: `extras` is part of the state of `Checkout`. The list never forgets. One render, one pickle.',
    'Kabir tested the first render. That is one call, so it looked right. Strict Mode makes two calls, and suddenly the mistake has a face.',
    'The countdown is the same story with an effect. `everySecond` gives back a function that stops the timer, and nobody uses it. Start, stop, start leaves two timers behind.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['The list in the state', 'First call', 'Second call'],
    frames: [
      { note: 'The order comes with a spoon. `Bill` should show it, and a free pickle.', at: [['Spoon'], [], []] },
      { note: '**With `push`.** The first call writes the pickle into the list of the state, and shows two lines.', at: [['Spoon', 'Pickle'], ['shows 2 lines'], []] },
      { note: 'Strict Mode calls the component again. The list still has the pickle from the first call, and gets another one.', at: [['Spoon', 'Pickle', '!Pickle again'], ['shows 2 lines'], ['!shows 3 lines']] },
      { note: '**With a copy.** The first call makes a list of its own. The state stays as it was.', at: [['Spoon'], ['+Spoon, Pickle'], []] },
      { note: 'The second call does the same and gets the same. It does not matter how often React calls it.', at: [['Spoon'], ['+Spoon, Pickle'], ['+Spoon, Pickle, too']] },
    ],
  },
  challenge: 'On both laptops there must be one free pickle, no matter how many lunches somebody orders, and the countdown must lose one second every second. Leave the laptops as they are: one with Strict Mode and one without.',
  fix: [
    'The bill makes its own list and leaves the order alone:',
    { code: `const extras = [...order.extras, 'Free pickle']` },
    'And the effect gives the stop function back to React:',
    { code: `useEffect(() => {\n  return everySecond(() => setLeft((s) => s - 1))\n}, [])` },
    'Both laptops now show the same, and Kabir puts Strict Mode back into the start file. It finds two more places on the same afternoon.',
  ],
  twist: {
    story: 'With Strict Mode back in place, the database shows two empty orders whenever a developer opens the checkout. The effect calls `createOrder()` as soon as the page appears, so that the order number is ready. Kabir suggests a ref: `if (created.current) return`. What do you say?',
    answer: [
      'The ref hides the sign and keeps the mistake. Somebody who opens the checkout, goes back to the menu and opens it again also gets two orders, in production, without any Strict Mode.',
      'Creating an order is not something that has to be in step with the page. It happens because a person wants to order. So it belongs in the handler of the button "Place order".',
      'If the number really must be there earlier, ask another question of the server: not "create an order", but "give me the open order of this customer, and create it only if there is none". You can ask that as often as you like. Such a request is called **idempotent**, and it survives Strict Mode, a second visit and a bad connection.',
    ],
  },
  practices: {
    do: [
      'Put `<StrictMode>` at the top of the app, on the first day of a project.',
      'Read "two of something" as a hint, and look for the line that changes what it should only read.',
      'Give every effect that starts something a cleanup, also when it "runs only once anyway".',
    ],
    avoid: [
      'Changing props, state or variables of the module while rendering.',
      'A ref as a flag to stop the second start of an effect.',
      'Removing Strict Mode because a library has trouble with it. Look for a newer version of the library first.',
    ],
  },
  review: [
    'Bringing Strict Mode into an old project can be a shock. Begin with a small part of the page, repair it, and move `<StrictMode>` up step by step. There is no way to switch it off again further inside.',
    'The React Compiler relies on the same rules. A component that changes its props while rendering is skipped by it, or was never safe to begin with.',
    'Changing something during the render is allowed if you have made it in the same render. Fill a new list with `push` as much as you like.',
  ],
  questions: [
    { level: 'Core', q: 'What does Strict Mode run twice, and what does each of it test?', a: 'In development, it calls components, state initialisers, updater functions and reducers twice, to show impure rendering. When a component appears, it starts, stops and starts its effects and ref callbacks, to show a missing cleanup. In production it does nothing of this.' },
    { level: 'Core', q: 'How do you recognise that a render is not pure?', a: 'It gives another result for the same props and state, or it changes something that existed before: a prop, the state, a variable of the module, the page. In Strict Mode I see it as doubled entries. `Math.random()` and `Date.now()` in the body are not pure either, and the linter reports them.' },
    { level: 'Senior', q: 'Why is a ref like `didRun.current` a bad way to stop an effect from starting twice?', a: 'It hides the sign. The effect has no working cleanup, and the same thing happens to real people when they leave the page and come back, or when a dependency changes. It can even break the effect, because React stops it once and the flag prevents the new start. I write the cleanup, or move the code to an event.' },
    { level: 'Senior', q: 'Which mistakes does Strict Mode not find?', a: 'It repeats, but it does not compare. If a component shows a random number, nobody sees the difference. It also does not find race conditions, wrong dependencies or slow code, and it says nothing in production. The rules of `eslint-plugin-react-hooks` cover a part of that, tests and monitoring the rest.' },
    { level: 'Senior', q: 'How would you introduce Strict Mode into a large old application?', a: 'Step by step. I put it around one small area, repair what appears, and then move it up. It cannot be switched off again inside, so I begin with the leaves. On an area that is there from the start, the effects are not repeated until it stands at the root, so I plan a second look at that point.' },
  ],
  practice: ['use-effect', 'deep-clone'],
  docs: ['reference/react/StrictMode', 'learn/keeping-components-pure', 'reference/rules/components-and-hooks-must-be-pure', 'learn/synchronizing-with-effects', 'reference/eslint-plugin-react-hooks'],
} satisfies ChapterBrief
