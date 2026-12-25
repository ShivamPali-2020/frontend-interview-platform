import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 26,
  title: 'The counter with amnesia',
  setting: 'A component is only a function, and functions forget everything when they return. So where does the 3 in your counter live?',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['build your own useState', 'closures', 'batching'],
  exports: ['createReact'],
  story: [
    'A colleague moves a `useState` into an `if`, and the shopping list shows up in the search field. Nobody on the team can explain why. The answer in the chat is "it is a rule".',
    'You promise to show them on Friday, with a React small enough to fit on one slide.',
  ],
  problem: 'The function runs again from the top each time, yet its state is still there. Something outside must remember it, and must know which value belongs to which call.',
  api: `createReact()  // returns { useState, render }
// render(Component, props) calls Component(props) and returns a view:
//   view.output         what the last render returned
//   view.update(props)  renders again now, with new props
// useState(initial) returns [value, setValue]`,
  example: `const { useState, render } = createReact()
let add
function Counter({ label }) {
  const [count, setCount] = useState(0)
  add = () => setCount(count + 1)
  return \`\${label}: \${count}\`
}
const view = render(Counter, { label: 'Clicks' })
view.output  // 'Clicks: 0'
add()
view.output  // still 'Clicks: 0', the render comes in a microtask
await null
view.output  // 'Clicks: 1'`,
  requirements: [
    '`render` and `update` call the component immediately. State survives every later render, including `update`.',
    'A component can call `useState` several times. Each call keeps its own value.',
    '`setValue` does not change values that a render has already received. It schedules a new render in a microtask.',
    'Several `setValue` calls before that render cause only one render, and the last value wins.',
    '`setValue` is the same function on every render.',
  ],
  constraints: ['No libraries.', 'Components return ordinary values, such as strings. There is no DOM here.'],
  edgeCases: ['`useState` receives no name and no id. What is left to tell two calls apart?', 'Why does calling `setCount(count + 1)` twice add only one?'],
  twist: {
    story: 'The slide is a hit, and now everybody wants to try it. Two counters on one page share their number. Three quick clicks count as one. And someone finally puts a hook inside an `if`, which corrupts the state in silence.',
    requirements: [
      'Each `render` call creates a separate component with its own state, even for the same function.',
      '`setValue` accepts a function that receives the latest value. Updates run in the order they were made, so three times "plus one" adds three.',
      '`useState` accepts a function as the initial value. It is called only for the first render.',
      'If all updates together leave every value identical (`Object.is`), the component is not called.',
      'Calling a hook while no component is rendering throws an error. So does an `update` in which the component calls more or fewer hooks than before.',
      'Add `useReducer(reducer, initial)`, which returns `[state, dispatch]`. It follows the same rules, and can be mixed with `useState`.',
    ],
  },
  discovery: [
    'State lives in a list next to the component, and each hook call takes the next place in it. The order is the only name a hook has. That is the whole reason for the rule about conditions.',
    'A render sees a snapshot. `count` is a constant in that call, which is why an old closure keeps seeing an old number.',
    'Updates are a queue of instructions, and `useState` is just `useReducer` with a very simple reducer. React is built the same way.',
  ],
  tradeoffs: [
    'Identifying hooks by order keeps the code short and needs a lint rule. Names would remove the rule, and bring collisions between custom hooks.',
    'Waiting before rendering saves work, and means you cannot read the new value on the next line.',
    'Signals avoid running the whole function again, but reading a value is then no longer plain JavaScript.',
  ],
  production: [
    'React stores hooks as a linked list on a fiber, not in an array. The idea is the same.',
    'React may call your component once more before it notices that nothing changed. Never count on the number of renders.',
    'In development, Strict Mode calls components, initial functions and updaters twice to reveal side effects.',
  ],
  interview: [
    'Why can hooks not be called conditionally?',
    'What is the difference between `setCount(count + 1)` and `setCount((c) => c + 1)`?',
    'What is a stale closure, and how do you fix one?',
    'What changed about batching in React 18?',
    'How does a `key` reset state?',
  ],
} satisfies ProblemBrief
