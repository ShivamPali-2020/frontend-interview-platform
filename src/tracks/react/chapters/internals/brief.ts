import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 2,
  title: 'The page that only breaks in Marathi',
  setting: 'One message a day: "I press the button, and your website is gone." Nobody can repeat it.',
  minutes: 18,
  concepts: ['Reconciliation', 'Fiber', 'Virtual DOM', 'Order of Hooks'],
  story: [
    'Since Dabba cooks in Mumbai, there is one message a day that nobody understands: "I press the button, and your website is gone." Fourteen people have tried it, on every phone in the office. The button works.',
    'You collect the screenshots and put them next to each other. They have one thing in common. All of them are in Marathi. But Dabba speaks English and Hindi. Nobody has ever built a Marathi version.',
    'Then you see it. The customers have not chosen a language on your page. Their browser has translated it.',
  ],
  observe: [
    'Order one or two lunches. Everything works.',
    'Press "Reset". Let the browser translate the page, and then order again.',
    'Read the error. What does React want to do, and what does it not find?',
  ],
  predict: {
    question: 'The translation only changes words. Why does the page disappear?',
    options: [
      'The translation removes the click handler, and React stops because of that.',
      'React wants to change pieces of text that it has built. They are no longer on the page.',
      'React cannot show letters that were not in the first render.',
    ],
    answer: 1,
    why: 'The click works, or there would be no error. To translate a text, the browser takes it out and puts a new element in its place. React does not know this. Its notes still say that the old pieces are there.',
  },
  discovery: [
    'A translator has to replace the texts of a page. It cannot change your components, so it changes the page: it takes out each piece of text and puts a `<font>` element with the translation in its place.',
    'After the first order, "Thank you!" should appear. React looks at its notes: put a new text **before** the piece "You have ordered". But this piece has been taken out. The browser refuses: "The node before which the new node is to be inserted is not a child of this node."',
    'That is an error in the middle of the commit. React cannot know what the page looks like now, so it removes everything. That is the white page.',
    'There is a quieter version of the same mistake. If only the number changes, React writes it into the old piece of text, which lies somewhere in memory. No error, no white page, just a number that stands still.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Your description', 'The notes of React', 'The page'],
    frames: [
      { note: 'The first render. React writes everything into its notes and builds the page.', at: [['div', 'h3 Rajma', 'b ₹120'], ['div, noted', 'h3 Rajma, noted', 'b ₹120, noted'], ['div, built', 'h3 Rajma, built', 'b ₹120, built']] },
      { note: 'The price changes. Your component describes **everything** again.', at: [['div', 'h3 Rajma', 'b ₹130'], ['div, noted', 'h3 Rajma, noted', 'b ₹120, noted'], ['div, built', 'h3 Rajma, built', 'b ₹120, built']] },
      { note: 'React compares with its notes: the same, the same, another text. Only one thing goes on the list for the builders.', at: [['div', 'h3 Rajma', 'b ₹130'], ['div, the same', 'h3 Rajma, the same', '+b ₹130, different'], ['div, built', 'h3 Rajma, built', 'b ₹120, built']] },
      { note: 'The commit. One piece of text changes on the page. Everything else has not been touched.', at: [['div', 'h3 Rajma', 'b ₹130'], ['div, noted', 'h3 Rajma, noted', 'b ₹130, noted'], ['div, built', 'h3 Rajma, built', '+b ₹130, built']] },
      { note: 'Now the `div` becomes a `section`. Another type: React does not compare any further and builds everything new.', at: [['section', 'h3 Rajma', 'b ₹130'], ['!section, different', '!h3 Rajma, new', '!b ₹130, new'], ['!section, built', '!h3 Rajma, built again', '!b ₹130, built again']] },
    ],
  },
  challenge: 'Ordering must work on a translated page, too: the page stays, and the number is right. You cannot forbid the translation, because these customers need it. Look for the texts that stand next to something that changes.',
  fix: [
    'Give every text that stands next to something changing an element of its own:',
    { code: `{lunches > 0 && <span>Thank you! </span>}\n<span>You have ordered </span>\n<b>{lunches}</b>\n<span> lunches. </span>` },
    'The translator still takes out the texts. But now each text is **inside** an element, and the elements stay where React has put them. "Put this `span` before that `span`" works again.',
    'And the number is right, because it is alone in its `<b>`. React replaces the whole content of the element, no matter what somebody has put there.',
    'This looks strange in the code, so write a comment, or make a small component out of it. The next person who tidies up would otherwise remove your `span`s.',
  ],
  twist: {
    story: 'Zoya has found a library that draws a beautiful map of all riders. It needs an element, and then it fills it by itself, with hundreds of others. How do you keep React and the map from getting in each other\'s way?',
    answer: [
      'Give the map an element that is empty for React, and never put anything into it yourself.',
      { code: `function RiderMap() {\n  const place = useRef<HTMLDivElement>(null)\n  useEffect(() => {\n    const map = drawMap(place.current!)\n    return () => map.remove()\n  }, [])\n  return <div ref={place} />\n}` },
      'React compares its notes: before, the `div` was empty, and now it is empty. Nothing to do. What the map has put there does not matter, because React does not look.',
      'The cleanup is part of the agreement. When the component goes, React removes its `div`, but only the library knows how to end its timers and listeners.',
    ],
  },
  practices: {
    do: [
      'Give a text an element of its own if something next to it comes, goes or changes.',
      'Give other libraries an empty element, and let an effect start and stop them.',
      'Read an error with `removeChild` or `insertBefore` as "somebody else was here".',
    ],
    avoid: [
      'Changing elements with `innerHTML` or `appendChild` that React has built.',
      'Hooks in conditions, in loops, or after a `return`.',
      'Explaining React with "the virtual DOM is fast". Say what it saves: your work, and unnecessary changes of the page.',
    ],
  },
  review: [
    'You cannot test every browser extension. Catch errors in production with an error boundary, and send the language of the page and a list of recent clicks along. The Marathi would have been visible on the first day.',
    '`translate="no"` forbids the translation of a part. That is right for a name or a code, and wrong for a page that somebody cannot read otherwise.',
    'The translated customers are also a piece of information about the product. Perhaps Dabba should speak Marathi.',
  ],
  questions: [
    { level: 'Core', q: 'What does JSX become, and is that a DOM element?', a: 'It becomes a call that returns a plain object, a React element, with a type and props. It is a description and not a DOM element. React creates or changes the DOM later, in the commit, if the comparison says that it is necessary.' },
    { level: 'Senior', q: 'How does reconciliation work, and which assumptions does it make?', a: 'React compares the new tree with the last one, level by level. If the type at a place is different, it throws the old subtree away and builds a new one. If it is the same, it updates the attributes and goes on with the children. In lists, keys say which child is which. This makes it linear, instead of cubic for an exact comparison.' },
    { level: 'Senior', q: 'What is a fiber?', a: 'The object in which React remembers one component or element: its type, props, state and Hooks, its place in the tree, and what must be done with it. Because the work is split into such units, React can stop between two of them, do something more urgent, and go on later.' },
    { level: 'Senior', q: 'Is the virtual DOM faster than changing the DOM directly?', a: 'No. The best hand-written change is always faster, because comparing is extra work. The gain is another one: I describe the result, and React finds a small set of changes and does them together. Frameworks such as Svelte or Solid show that it also works without it.' },
    { level: 'Senior', q: 'A React page crashes with "Failed to execute \'removeChild\' on \'Node\'". What could be the reason?', a: 'React wants to remove something that is no longer where it had put it. So somebody else has changed the DOM: a browser translation, an extension, or a library that works in the same element. I look for text next to conditional content, wrap it in elements, and give foreign code an element of its own.' },
    { level: 'Senior', q: 'How does React know which state belongs to which `useState` call?', a: 'Only by the order of the calls. The fiber has a list of Hooks, and in every render the first call gets the first entry, the second call the second one. That is why the order must not change, and why Hooks are not allowed in conditions or loops.' },
  ],
  practice: ['mini-react', 'use-state'],
  docs: ['learn/render-and-commit', 'learn/understanding-your-ui-as-a-tree', 'learn/preserving-and-resetting-state', 'reference/rules/rules-of-hooks', 'reference/react/createElement'],
} satisfies ChapterBrief
