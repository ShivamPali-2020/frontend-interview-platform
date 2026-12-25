import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 9,
  title: 'The timer nobody can stop',
  setting: 'The cook presses "Stop". The egg timer keeps running, and the eggs are now very hard.',
  minutes: 13,
  concepts: ['useRef', 'DOM access', 'Memory without rendering'],
  story: [
    'The kitchen screen gets a timer. Start, stop. `setInterval` gives you an id, and `clearInterval` needs that id. You keep it in a variable.',
    '"Stop" does nothing. "Start" pressed twice makes the seconds run at double speed. You have met this bug before, in chapter [[events]]: a local variable does not survive a render.',
    'You could put the id in state. But the id is not shown anywhere. Why draw the screen again for a number that nobody sees?',
  ],
  observe: [
    'Press "Start", wait two seconds, press "Stop".',
    'Press "Start" a few more times and watch the speed.',
    'Press "Add a note". The field appears, and you must click again to type.',
  ],
  predict: {
    question: 'Where should the timer id live?',
    options: [
      'In a variable outside the component, at the top of the file.',
      'In something that survives renders like state, but does not cause one.',
      'In state, because everything that must survive belongs in state.',
    ],
    answer: 1,
    why: 'State works, but renders for nothing. A variable outside the component survives, but all timers on the page would share it, and with two timers one stops the other. React has a third kind of memory.',
  },
  discovery: [
    'A ref is a small box that React keeps for one component. You read and write `ref.current` whenever you like, and React does not react.',
    { code: `const timer = useRef<number>(undefined)\n\ntimer.current = window.setInterval(tick, 1000)\nwindow.clearInterval(timer.current)` },
    'State is the notice board in the restaurant: everyone looks at it, and changing it matters. A ref is the note in your own pocket. Useful for you, invisible for the guests.',
    'The second use is reaching a DOM element. Pass the ref to a tag, and React puts the element into the box when it is on the page.',
    { code: `const input = useRef<HTMLInputElement>(null)\n\n<input ref={input} />\n\ninput.current?.focus()` },
    'Use this for things React has no words for: focus, scrolling, measuring, playing a video. Do not use it to change text or classes. That is React\'s job, and it will overwrite you.',
    'One rule: do not read or write `ref.current` while rendering. The screen would depend on something React cannot see. Handlers and effects are the right place.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['let timer', 'useRef', 'useState'],
    frames: [
      { note: 'You press "Start". The id 42 is stored in each of the three.', at: [['let = 42'], ['ref.current = 42'], ['state = 42']] },
      { note: 'A second passes, and the component renders. The variable starts from nothing.', at: [['!let = undefined'], ['+ref.current = 42'], ['+state = 42']] },
      { note: 'What did storing it cost? Only the state caused an extra render, for a number nobody sees.', at: [['!let = undefined'], ['+ref.current = 42', '+no render'], ['+state = 42', '!one render too many']] },
    ],
  },
  challenge: 'Make "Stop" work, and make a second "Start" harmless. Then put the cursor in the note field as soon as it appears.',
  fix: [
    'The id moved into a ref. `start` first clears the old timer, so it can be pressed twice. An effect clears the timer when the component leaves the page.',
    'The field uses `autoFocus`, which is enough when the field appears after a click. For the other cases there is `ref.current.focus()`, as in the checkout form.',
  ],
  twist: {
    story: 'Zoya builds a beautiful `TextField` component. The checkout passes a `ref` to it, to focus it after an error. What must `TextField` do? And what if the page should only be able to focus it, and nothing else?',
    answer: [
      'Since React 19, `ref` is a normal prop. The component takes it and hands it to its input. Before, you needed `forwardRef`.',
      { code: `function TextField({ ref, ...props }: ComponentProps<'input'>) {\n  return <input ref={ref} {...props} />\n}` },
      'To offer less than the whole element, use `useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }))`. The parent then gets one method, and the inside stays private.',
    ],
  },
  practices: {
    do: [
      'Use a ref for ids, instances of libraries, and previous values that the screen does not show.',
      'Focus and scroll in handlers, right after what caused them.',
      'Clean up in an effect whatever the ref points to.',
    ],
    avoid: [
      'Reading or writing refs during render.',
      'A ref instead of state to "avoid renders". The screen then shows old values.',
      'Changing the DOM by hand where React renders.',
    ],
  },
  review: [
    'The question that decides: is it shown on the screen, or used to decide what is shown? Then it is state. Otherwise a ref.',
    'If an element appears only after a state change, the ref is still empty on the next line. Use `autoFocus`, an effect, a ref callback, or in rare cases `flushSync`.',
    'A ref callback, `ref={(node) => …}`, runs when the element appears, and in React 19 it can return a cleanup. It is good for observers and for lists of elements.',
  ],
  questions: [
    { level: 'Core', q: 'What is the difference between a ref and state?', a: 'Both survive renders. Changing state causes a render, and the value is fixed within a render. Changing `ref.current` causes nothing and takes effect at once. What the screen shows belongs in state, everything else can be a ref.' },
    { level: 'Core', q: 'Name three good uses of refs.', a: 'Reaching a DOM element to focus, scroll or measure. Keeping a timer id or a library instance. Remembering a value for a handler without a render, such as the last request id.' },
    { level: 'Senior', q: 'Why should you not read `ref.current` during render?', a: 'Rendering must depend only on props, state and context. React does not know when a ref changes, so the screen can be stale. With concurrent rendering, a render can be started, thrown away and repeated, and would then see different values.' },
    { level: 'Senior', q: 'How do you expose a method such as `focus` from your own component?', a: 'In React 19 I accept `ref` as a prop. I pass it to the DOM element, or use `useImperativeHandle` to offer only the methods I want. Before 19 it needed `forwardRef`. I keep this for actions such as focus, and use props for everything that can be described as state.' },
    { level: 'Senior', q: 'You set state to show an input and call `focus()` on the next line. Why does it fail, and how do you fix it?', a: 'The state update is only queued. The input does not exist yet, so the ref is null. I use `autoFocus`, or a ref callback or effect that runs when it appears. `flushSync` around the setter also works, but forces a synchronous render.' },
  ],
  practice: ['react-modal', 'use-state', 'react-autocomplete'],
  docs: ['learn/referencing-values-with-refs', 'learn/manipulating-the-dom-with-refs', 'reference/react/useImperativeHandle'],
} satisfies ChapterBrief
