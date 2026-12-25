import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 30,
  title: 'The form that swallowed words',
  setting: 'Every five seconds the prices refresh. Every five seconds, whatever you were typing is gone.',
  difficulty: 'Advanced',
  minutes: 75,
  concepts: ['build your own React renderer', 'reconciliation', 'keys'],
  exports: ['createElement', 'render'],
  story: [
    'Your trading page is written without a framework. When a price changes, it builds the whole page as one long string and assigns it to `innerHTML`.',
    'It is beautifully simple: describe the page, and there it is. It also destroys every field, focus and scroll position on the way. You want to keep the first half of that sentence and lose the second.',
  ],
  problem: 'Describing the whole page each time is pleasant to write. The browser, however, needs to hear only what is different.',
  api: `createElement(type, props, ...children)  // describes an element; its shape is up to you
render(element, container)               // makes the container show it
//
// The checks bring a small DOM. Create nodes with
//   container.ownerDocument.createElement(tag) and .createTextNode(text)
// Nodes offer
//   childNodes, firstChild, nextSibling, parentNode, textContent, nodeValue,
//   appendChild, insertBefore, removeChild, replaceChild, replaceWith, remove
// Elements also offer
//   setAttribute, removeAttribute, addEventListener, removeEventListener`,
  example: `const h = createElement
const Price = ({ value, children }) => h('p', { className: 'price' }, children, value)

render(h('main', null, h(Price, { value: 42 }, 'Gold: ')), container)
// <main><p class="price">Gold: 42</p></main>`,
  requirements: [
    'A string as `type` creates that element. Strings and numbers as children become text.',
    '`null`, `undefined`, `true` and `false` show nothing. Arrays of children, also nested ones, are shown in order.',
    'Props become attributes with `setAttribute`. `className` becomes `class`. `true` becomes an empty attribute. With `null`, `undefined` or `false`, there is no attribute.',
    'Props such as `onClick` become event listeners, here for `click`.',
    'A function as `type` is a component. It is called with its props and `children`, which is always an array. It may return anything that is allowed as a child, including an array.',
    'Rendering into the same container again shows the new description instead of the old one. `null` empties it.',
  ],
  constraints: ['No libraries, and no `innerHTML`.', 'Containers are empty at first, and only `render` changes them.'],
  edgeCases: ['Why does `0` need special attention?', 'A component has no DOM node of its own. Where do its children go?'],
  twist: {
    story: 'The first version throws everything away and starts again, so words still disappear. You teach it to compare. Then someone sorts the watch list, and the note written next to Gold is suddenly next to Silver.',
    requirements: [
      'If the type at a place is the same as before, the DOM node stays, and so does everything inside that is still described. With another type, it is replaced.',
      'Only what differs is changed. Rendering the same content again does not touch the DOM at all. When a text changes, its text node stays.',
      'Attributes and listeners that are no longer described are removed. After a change, only the newest listener is called.',
      'An empty child such as `null` keeps its place. In `cond && a, b`, the element `b` stays when `cond` changes.',
      'Siblings with a `key` in their props are recognised by it, wherever they move. Their nodes move along instead of being changed or created again. The same key with another type is a new element.',
      '`key` never becomes an attribute, and components do not receive it.',
      'All this also applies inside components, and to each container separately.',
    ],
  },
  discovery: [
    'The description is cheap, so it can be thrown away each time. What must survive is a second tree that remembers which description belongs to which node.',
    'Comparing two trees perfectly is very slow. Two assumptions make it fast: another type means another tree, and siblings keep their place unless keys say otherwise.',
    'A key answers one question: "Is this the same thing as before?" An index answers "Is it in the same place?", which is a different question.',
  ],
  tradeoffs: [
    'Comparing descriptions costs time even if nothing changed. Compilers such as those of Svelte and Solid know in advance which parts can change.',
    'Moving nodes with a simple walk is short, and sometimes moves more than needed. Vue calculates the smallest number of moves.',
    'React gives each array a place of its own. Flattening them is simpler, but a growing list shifts the siblings without keys behind it.',
  ],
  production: [
    'React works in small steps, so that typing can interrupt a long render, and then applies all changes at once.',
    'React listens for events at the root instead of on each element.',
    'Never create a component inside another one. It is a new type on each render, so its whole tree is rebuilt.',
  ],
  interview: [
    'What is the virtual DOM, and is it fast?',
    'Why is the index a bad key for a list that can be sorted?',
    'How can you use a key to reset a form on purpose?',
    'What did Fiber change?',
    'What is the difference between the render and the commit phase?',
  ],
} satisfies ProblemBrief
