import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 4,
  title: 'The kitchen that keeps saying hello',
  setting: 'One screen, one kitchen, and a thousand greetings in ten minutes.',
  minutes: 16,
  concepts: ['useEffect', 'Dependencies', 'Reactive values', 'useEffectEvent'],
  story: [
    'The live line works, and the kitchens want to use it in both directions. So the wall screen gets a field to write a message to the cook.',
    'On the first morning, the cook in Pune asks whether your screen has the hiccups. For every hello that the kitchen sends, the screen calls again, and the kitchen politely says hello again. After ten minutes it has greeted a thousand callers. All of them are you.',
    'Kabir finds something else. While somebody writes "We need more rice", the list grows faster. "It hangs up at every letter," Kabir says. "But look, the dependencies are complete. Even the linter is happy."',
  ],
  observe: [
    'Do nothing for a few seconds. Read which caller you are.',
    'Write a message to the kitchen, slowly, and keep an eye on the console.',
    'Find the two values in the list of dependencies. When does each of them change?',
  ],
  predict: {
    question: 'The list is complete, and the linter is happy. How do you stop the extra calls?',
    options: [
      'Use an empty list, so that the effect runs only once.',
      'Wrap the effect in a condition that checks whether a line is already open.',
      'Change the effect, so that it no longer needs these two values.',
    ],
    answer: 2,
    why: 'With an empty list, the screen would never switch to Mumbai. A condition leaves you with an old line and old values. The list is a description of the code. If you want another list, write other code.',
  },
  discovery: [
    'There are two loops, and each has its own reason.',
    '**The hello loop.** The effect adds a message with `[...messages, message]`. To do that, it reads `messages`, so `messages` is in the list. Every hello changes `messages`, so the effect stops and starts again. The new line gets a new hello.',
    '**The letter loop.** `options` is made in the body of the component. Every letter is a render, and every render makes a new object. It has the same content, but React compares by identity. So "options" has changed, 17 times in "We need more rice".',
    'The linter cannot see this. It checks whether the list matches the code, and it does. That the code asks for too much is for you to find.',
  ],
  visual: {
    kind: 'timeline',
    unit: 's',
    runs: [
      { label: 'Another city', note: 'One life of the component, two lives of the effect. React hangs up on Pune and calls Mumbai.', mark: ['You choose Mumbai', 4], bars: [['The component', 0, 10], ['Line to Pune', 0, 4, 'good'], ['Line to Mumbai', 4, 10, 'good']] },
      { label: 'Five letters', note: 'The list contains an object that is new in every render. Each letter ends one line and starts the next.', mark: ['You begin to type', 3], bars: [['The component', 0, 10], ['Line 1', 0, 3, 'bad'], ['Line 2', 3, 4, 'bad'], ['Line 3', 4, 5, 'bad'], ['Line 4', 5, 6, 'bad'], ['Line 5', 6, 7, 'bad'], ['Line 6', 7, 10, 'bad']] },
      { label: 'Two effects', note: 'Every effect has its own list and its own life. The new city does not touch the timer.', mark: ['You choose Mumbai', 4], bars: [['The component', 0, 10], ['Line to Pune', 0, 4, 'good'], ['Line to Mumbai', 4, 10, 'good'], ['Timer', 0, 10, 'good']] },
    ],
  },
  challenge: 'There must be one line for each city that you choose, and no other. Neither a hello nor a letter may open a new one. All messages must still arrive.',
  fix: [
    'Both values can leave the list, because the effect does not really need them.',
    { code: `useEffect(() => {\n  const line = connect({ city, retry: true }, (message) => {\n    setMessages((all) => [...all, message])\n  })\n  return () => line.close()\n}, [city])` },
    'The updater function gets the newest messages from React, so the effect does not have to read them. And the options are created inside the effect. They are still a new object, but nobody compares them.',
    'What remains is `city`. Read the list aloud: "This line belongs to a city." That is exactly what Meera had ordered.',
  ],
  twist: {
    story: 'Meera wants one line in the log each time somebody chooses another kitchen, together with the number of messages on the screen. You write a second effect with `logVisit(city, messages.length)`. Now every single message creates a visit. What now?',
    answer: [
      'The visit is about the city. The number of messages should only be written down at this moment. So one value is reactive, and the other one is not.',
      { code: `const onVisit = useEffectEvent((city: string) => {\n  logVisit(city, messages.length)\n})\n\nuseEffect(() => {\n  onVisit(city)\n}, [city])` },
      'The effect reacts to the city and passes it on. The Effect Event looks up the newest number and does not react to it.',
      'It is tempting to leave `messages` out and to silence the linter. Today that works. But next month somebody adds another value to this effect, and the linter, which would have warned them, has been told to be quiet.',
    ],
  },
  practices: {
    do: [
      'Read the list aloud: "This effect belongs to a city and a language." If that sounds wrong, the code is wrong.',
      'Create objects and functions that only an effect needs inside the effect.',
      'Write one effect for each thing that has to stay in step.',
    ],
    avoid: [
      '`// eslint-disable-next-line react-hooks/exhaustive-deps`. It hides the next bug, too.',
      '`useMemo` and `useCallback` only to calm an effect. Moving the code is simpler, and nobody can break it by accident.',
      'Effect Events for values that the effect should react to.',
    ],
  },
  review: [
    'Props can hide the same problem. A parent that writes `options={{ city }}` gives you a new object in every render. Take the simple values out of it first: `const { city } = options`, and put `city` in the list.',
    'Count the starts. One line in the console, or a number in the log of the server, shows more than reading the code. A thousand calls from one screen are visible in every chart.',
    'The React Compiler remembers objects and functions, which makes many of these loops disappear. The meaning of an effect should still not depend on an optimisation.',
  ],
  questions: [
    { level: 'Core', q: 'Why should you not think of an effect as "on mount" and "on update"?', a: 'Because an effect has its own life. It starts, and it stops and starts again whenever one of its dependencies changes, even while the component stays mounted. If I describe only how to start and how to stop, React can do that at any moment, and I need no special case for the first time.' },
    { level: 'Core', q: 'An effect has an object in its dependency list and runs after every render. Why, and what do you do?', a: 'The object is made in the component, so it is new in each render, and React compares by identity. I create it inside the effect, or outside the component if it is constant. If it comes from a prop, I read the simple values from it and depend on those.' },
    { level: 'Senior', q: 'Which values are reactive, and which do not need to be in the dependency list?', a: 'Reactive is everything that can change between renders: props, state, context, and whatever the component calculates from them. Constants outside the component are not, and setters and ref objects are always the same. `ref.current` and `location` can change, but without a render, so they cannot work as dependencies.' },
    { level: 'Senior', q: 'A colleague silences the linter to stop an effect from running. What do you say in the review?', a: 'That the effect now works with old values, and that the linter cannot warn us about the next mistake either. I ask why the effect needs this value. Usually the answer is one of these: it belongs in an event handler, it should be two effects, an updater is enough, the object can move, or it is an Effect Event.' },
    { level: 'Senior', q: 'What are the rules of `useEffectEvent`, and when is it the wrong tool?', a: 'I call it only from effects of the same component, I do not pass it on, and it is not in the dependency list. It is for the part of an effect that is really an event, such as writing a log entry with the newest values. It is the wrong tool if the effect should react to the value and I only want to have peace from the linter.' },
  ],
  practice: ['use-effect', 'react-autocomplete'],
  docs: ['learn/lifecycle-of-reactive-effects', 'learn/removing-effect-dependencies', 'learn/separating-events-from-effects', 'reference/react/useEffectEvent', 'reference/react/useEffect'],
} satisfies ChapterBrief
