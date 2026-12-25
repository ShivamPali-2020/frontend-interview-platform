import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 27,
  title: 'The chat that never hung up',
  setting: 'You visit five chat rooms. You leave four of them. All five keep sending you messages.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['build your own useEffect', 'cleanup', 'dependencies'],
  exports: ['createReact'],
  story: [
    'Your chat connects when a room opens. After an hour of switching rooms, the laptop fan is loud and every message arrives five times.',
    'The fix is one line, a cleanup function. But in the review, nobody can say when exactly it runs, or with which room. You decide to find out by building it.',
  ],
  problem: 'A component describes what the screen looks like. A connection is not part of that picture, but it has to start, follow and stop with it.',
  api: `createReact()  // returns { useEffect, render }
// render(Component, props) calls Component(props) and returns a view:
//   view.output         what the last render returned
//   view.update(props)  renders again, with new props
//   view.unmount()      ends the component
// useEffect(effect, dependencies)`,
  example: `const { useEffect, render } = createReact()
function Chat({ room }) {
  useEffect(() => {
    console.log('join', room)
    return () => console.log('leave', room)
  }, [room])
  return room
}
const view = render(Chat, { room: 'cats' })  // join cats
view.update({ room: 'cats' })                // nothing
view.update({ room: 'dogs' })                // leave cats, join dogs
view.unmount()                               // leave dogs`,
  requirements: [
    'Effects run after the component has returned, in the order they were written, and before `render` or `update` returns.',
    'Without a second argument, an effect runs after every render.',
    'With a list, it runs after the first render, and again only when a value in the list is different (`Object.is`). With an empty list it runs once.',
    'If an effect returns a function, that is its cleanup. It runs before the same effect runs again, and on `unmount`.',
    'A cleanup sees the values of the render it came from.',
    'A component can have several effects, which are independent.',
  ],
  constraints: ['No libraries.', 'There is no state here. New renders come from `update`.'],
  edgeCases: ['What has to be remembered for each effect between two renders?', 'Is `undefined` the same as an empty list?'],
  twist: {
    story: 'The chat is quiet at last. Then two effects trade places: one joins the new room before the other has left the old one, and the server counts a person twice. A colleague writes an `async` effect. And in development, React seems to connect twice for no reason.',
    requirements: [
      'After a render, all cleanups that are due run first, in order. Only then do the new effects run.',
      'If an effect returns anything other than a function, such as a promise, it is ignored.',
      'After `unmount`, nothing runs any more. Calling `unmount` or `update` again does nothing.',
      '`render(Component, props, { strict: true })` tests your cleanups. After the first render, all effects run, then all cleanups, then all effects again. Later renders are normal.',
      'Add `useRef(initial)`, which returns the same `{ current }` object on every render.',
      'Add `useMemo(calculate, dependencies)` and `useCallback(fn, dependencies)`. They keep their result until a dependency is different. `calculate` runs during the render.',
    ],
  },
  discovery: [
    'An effect is remembered as two things: the dependencies it last ran with, and the cleanup it left behind.',
    'Cleanup is not only for leaving. It ends one round of synchronising before the next begins, which is why it sees the old values.',
    'Strict Mode asks a fair question: can you stop and start again without anyone noticing? If not, cleanup is missing something.',
  ],
  tradeoffs: [
    'Listing dependencies by hand is easy to get wrong, so a lint rule checks them. Signals track them automatically.',
    'Comparing with `Object.is` is fast, but an object created during the render is always new.',
    '`useMemo` costs memory and reading time. Use it for slow calculations and stable references, not by default.',
  ],
  production: [
    'React usually runs effects after the browser has painted. `useLayoutEffect` runs before, for measuring.',
    'Most effects that only set state can be deleted. Calculate the value while rendering.',
    'Fetching in an effect needs an ignore flag or an `AbortController` in its cleanup, or old answers win.',
    '`useEffectEvent` reads the latest values without making them dependencies.',
  ],
  interview: [
    'In what order do render, effects and cleanups happen?',
    'Why can an effect function not be `async`?',
    'Why does an effect run twice in development?',
    'When do you not need an effect?',
    '`useEffect` or `useLayoutEffect`: how do you choose?',
  ],
} satisfies ProblemBrief
