import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 10,
  title: 'The bubble that jumps',
  setting: 'You ask what is in the dish. The answer appears, disappears, and appears somewhere else.',
  minutes: 14,
  concepts: ['useLayoutEffect', 'Measuring', 'Layout and paint', 'Refs'],
  story: [
    'Since the morning with the peanuts, nobody at Dabba jokes about allergies. Every dish on the menu gets a small "i". You press it, and a bubble says what is inside.',
    'The bubble stands above its button. For the first dish there is no room above, so your code measures this and puts the bubble below. You test it on your laptop, and it is perfect.',
    'Zoya tries it on an old phone and films the screen. The bubble appears half outside the window, stays there for a moment, and then jumps under the button. "It looks as if I had frightened it," says Zoya.',
  ],
  observe: [
    'Press the "i" next to Rajma chawal, and look at the upper edge of the preview.',
    'Close it and open it a few times.',
    'Press the "i" next to Veg biryani. Why does this one not jump?',
  ],
  predict: {
    question: 'The bubble is first in the wrong place and then in the right one. Why does anybody see the wrong one?',
    options: [
      'React renders twice, and every render is shown on the screen.',
      'The correction runs in an effect, and by then the browser may have painted.',
      'An old phone needs a long time to measure an element.',
    ],
    answer: 1,
    why: 'Rendering twice is not the problem, and measuring takes no time worth mentioning. What counts is whether the browser paints between the two renders. An effect gives it the chance to do so.',
  },
  discovery: [
    'The bubble cannot know its place before it exists. So it has to appear somewhere, measure itself, and move. There is no way around these two renders.',
    'But who said that people must watch? The browser does not paint while JavaScript is running. If you measure and correct **before** you give the control back, the first version never reaches the screen.',
    '`useEffect` is the wrong moment for this. It is made for things that may happen later, so React lets the browser paint first whenever it can. After a click it sometimes hurries, and that is why your fast laptop shows nothing.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'steps',
    runs: [
      { label: 'useEffect', note: 'The browser paints before you have measured. People see the bubble in the wrong place, and then it jumps.', mark: ['first picture', 3], bars: [['Render', 0, 2], ['Change the page', 2, 3], ['Paint: wrong place', 3, 5, 'bad'], ['Effect: measure', 5, 6], ['Render again', 6, 8], ['Paint: right place', 8, 10, 'good']] },
      { label: 'useLayoutEffect', note: 'You measure behind the closed curtain. The first picture comes a little later, but it is the right one.', mark: ['first picture', 6], bars: [['Render', 0, 2], ['Change the page', 2, 3], ['Layout effect: measure', 3, 4], ['Render again', 4, 6], ['Paint: right place', 6, 8, 'good']] },
    ],
  },
  challenge: 'If there is no room above the button, the bubble must be below it from the first moment. With enough room, it stays above. Keep measuring: every dish has another text, and every window another height.',
  fix: [
    'It is one word: `useLayoutEffect` instead of `useEffect`.',
    { code: `useLayoutEffect(() => {\n  if (topOf(bubble.current!) < 0) setSide('below')\n}, [])` },
    'The order is now: render, change the page, measure, render again, paint. The component still renders twice, and on Zoya\'s phone it still needs its time. But the first thing that people see is right.',
    'The rest of the code stays as it is. The two Hooks look the same, on purpose. They differ only in their moment.',
  ],
  twist: {
    story: 'Zoya adds a small picture of the dish to the bubble. Now the bubble of the second dish is in the right place at first, and half a second later it sticks out at the top. What has happened, and what do you do?',
    answer: [
      'The picture arrives after you have measured. The bubble grows upwards, and nobody measures again.',
      'The simple answer is to reserve the space: give the `<img>` its `width` and `height`. Then the bubble has its final size before the picture is there, and nothing around it moves either.',
      'If the size is really unknown, let the browser tell you when it changes:',
      { code: `useLayoutEffect(() => {\n  const observer = new ResizeObserver(() => setSide(topOf(…) < 0 ? 'below' : 'above'))\n  observer.observe(bubble.current!)\n  return () => observer.disconnect()\n}, [])` },
      'Be careful here: below, the bubble does not stick out, so the next measurement would send it back up. Measure the space above the **button** instead, because the button does not move.',
    ],
  },
  practices: {
    do: [
      'Use `useEffect` by default, and change to `useLayoutEffect` when you see something jump.',
      'Measure, correct, and nothing else. Everything in a layout effect makes people wait.',
      'Reserve space for pictures and texts that arrive later.',
    ],
    avoid: [
      'Loading data or saving in a layout effect.',
      'Measuring with JavaScript what CSS can do by itself.',
      'Trusting your own computer. Look at it with a slowed-down processor in the DevTools.',
    ],
  },
  review: [
    'Reading a size forces the browser to calculate the layout at once. Reading and writing in turns, a hundred times in a loop, is called layout thrashing. First read everything, then write everything.',
    'On a server there is nothing to measure, and layout effects do not run. The first HTML shows the guess. Choose a guess that is not embarrassing, or show the measured part only in the browser.',
    'Bubbles, menus and dialogs have many more edges: scrolling, small windows, zoom. For a design system, use anchor positioning in CSS or a library such as Floating UI, and not your own mathematics.',
  ],
  questions: [
    { level: 'Core', q: 'When do you need `useLayoutEffect`?', a: 'When I have to measure or correct something on the page before people see it, for example the position of a tooltip or the scroll position of a chat. It runs after React has changed the DOM and before the browser paints. For everything else I use `useEffect`, because a layout effect holds the page back.' },
    { level: 'Core', q: 'What does the browser do between a change of the DOM and the picture on the screen?', a: 'It works out which styles apply, then the size and position of every element, which is the layout, and then it paints. It does not paint while JavaScript is running, so several changes in one go appear as one.' },
    { level: 'Senior', q: 'Why does a tooltip often have to render twice, and why is that acceptable?', a: 'It can only be measured when it exists. So the first render is a guess, a layout effect measures it, and the second render puts it in the right place. React does both before the paint, so nobody sees the first one. It costs one extra render of a small component.' },
    { level: 'Senior', q: 'What are the costs of `useLayoutEffect`, and what do you try first?', a: 'It runs synchronously, and the state that it sets is rendered synchronously, too. So it delays the next picture, and heavy work in it feels like a frozen page. First I ask whether CSS can do it, for example with anchor positioning, or whether I can reserve a fixed size.' },
    { level: 'Senior', q: 'What is layout thrashing, and how do you avoid it?', a: 'If I change a style and then read a size, the browser must calculate the layout immediately. Doing that in turns inside a loop means one layout for every round. I read all sizes first, then write all changes, and I do not measure what I do not need.' },
  ],
  practice: ['react-modal', 'virtual-list'],
  docs: ['reference/react/useLayoutEffect', 'learn/manipulating-the-dom-with-refs', 'learn/render-and-commit', 'reference/react/useInsertionEffect'],
} satisfies ChapterBrief
