import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 1,
  title: 'The note that did not survive',
  setting: 'One step forward, one step back. What Asha wrote to the rider is gone.',
  minutes: 14,
  concepts: ['Mount', 'Update', 'Unmount', 'Lifecycle'],
  story: [
    'Dabba has eight people now, and riders of its own. So the checkout gets a second step: first the delivery, with a note for the rider, and then the payment.',
    'Asha chooses Baner and writes: "Please ring only once, my baby is asleep." They press "Next", are suddenly not sure about the area, and press "Back". Baner is still there. The note is not.',
    'Asha writes it again. Most people do not even notice. That week, the riders ring many bells, and wake up many babies.',
  ],
  observe: [
    'Choose Baner and write a note for the rider.',
    'Press "Next", and then "Back". What is still there?',
    'Read the console. Which line tells you when the note was lost?',
  ],
  predict: {
    question: 'The area survives the way to the payment and back. The note does not. Why?',
    options: [
      'React empties text fields when they leave the screen, but not menus.',
      'The note is the state of a component that was unmounted. The area belongs to one that stayed.',
      '"Next" was pressed before the last letter was saved.',
    ],
    answer: 1,
    why: 'React treats both fields in the same way, and every letter was saved. The difference is where the state lives. `App` holds the area and stays on the page. `Delivery` holds the note, and it is removed when the payment appears.',
  },
  discovery: [
    'Look at the line that chooses the step:',
    { code: `{step === 1 ? <Delivery … /> : <Payment />}` },
    'In step 2, there is no `Delivery` on the page. React unmounts it, and a component that is unmounted takes its state with it. "Back" does not bring the old form back. It mounts a new one, and a new one begins with `useState(\'\')`.',
    'React has made no mistake. In most cases, forgetting is what you want: you close a dialog, and the next time it opens clean. The mistake was to keep something in the step that has to live longer than the step.',
  ],
  visual: {
    kind: 'life',
    moments: [
      {
        label: 'Mount',
        note: 'A new life: a fresh state, new elements, and the effects start. This happens once.',
        steps: [
          { what: 'The state gets its first value', hooks: 'useState(first)', classes: 'constructor()' },
          { what: 'React asks how the component looks', hooks: 'your function', classes: 'render()' },
          { what: 'The elements appear on the page', page: true },
          { what: 'Before the browser paints', hooks: 'useLayoutEffect', classes: 'componentDidMount()' },
          { what: 'After painting', hooks: 'useEffect' },
        ],
      },
      {
        label: 'Update',
        note: 'The same life goes on, with the same state. An effect only takes part if one of its dependencies has changed.',
        steps: [
          { what: 'React asks again. The state is still there', hooks: 'your function', classes: 'render()' },
          { what: 'Only what is different changes on the page', page: true },
          { what: 'The old layout effect stops', hooks: 'cleanup of useLayoutEffect' },
          { what: 'The new one starts, before the browser paints', hooks: 'useLayoutEffect', classes: 'componentDidUpdate()' },
          { what: 'After painting, the old effect stops', hooks: 'cleanup of useEffect' },
          { what: 'The new one starts', hooks: 'useEffect' },
        ],
      },
      {
        label: 'Unmount',
        note: 'The end of this life. Its state is gone. If you mount the component again, a new life begins.',
        steps: [
          { what: 'Just before the elements go', hooks: 'cleanup of useLayoutEffect', classes: 'componentWillUnmount()' },
          { what: 'The elements leave the page', page: true },
          { what: 'After that, the last effect stops', hooks: 'cleanup of useEffect' },
        ],
      },
    ],
  },
  challenge: 'The note must survive the way to the payment and back. The two steps should still be two components, and only one of them on the page.',
  fix: [
    'The note moves to where the area already is. `App` stays on the page during the whole checkout, so its state lives long enough. `Delivery` receives the note and reports every change.',
    { code: `const [note, setNote] = useState('')\n…\n<Delivery area={area} onArea={setArea} note={note} onNote={setNote} />` },
    '`Delivery` is still mounted and unmounted, as the console shows. It does not matter any more, because it has nothing left to lose.',
    'There is one more advantage. The payment step, and later the button that sends the order, can now read the note. While it lived in `Delivery`, nobody else could.',
  ],
  twist: {
    story: 'The payment step gets a form for cards. It comes from the bank and needs three seconds to appear. Whoever goes back and forth waits three seconds each time. You cannot move its state up, because it belongs to the bank. What now?',
    answer: [
      'If a state cannot leave its component, let the component stay. Do not remove the step, only hide it.',
      { code: `<div hidden={step !== 2}>\n  <Payment />\n</div>` },
      'Now the payment is mounted once and keeps everything, also what others have put into it. The price: it is there from the beginning, renders with every update of `App`, and its effects run although nobody sees it.',
      '`<Activity>` is the same idea with less of this price. It hides the elements and keeps the state, but stops the effects and lets updates wait. Chapter [[activity]] is about it.',
    ],
  },
  practices: {
    do: [
      'Ask of every state how long it must live, and place it in a component that lives as long.',
      'Say "mount" and "render" when you mean them. They are different things.',
      'Use the unmount. A dialog that is removed on closing opens clean the next time, without any code.',
    ],
    avoid: [
      'Saving something in `localStorage` only because its component goes away too early.',
      'Copying a prop into state and expecting it to follow. The first value counts only at the mount.',
      'Starting something in the body of the function. It would start again with every render.',
    ],
  },
  review: [
    'Removing and hiding are two tools. Removing saves memory and work and forgets everything. Hiding keeps the state and costs something all the time.',
    'State that is too high lives too long. A note in the store of the whole app is still there tomorrow, in the next order. Then somebody has to remember to delete it.',
    'A reload unmounts everything. If a long form must survive that, it needs a draft in the browser or on the server, and a decision about when to delete it.',
  ],
  questions: [
    { level: 'Core', q: 'What are mount, update and unmount?', a: 'Mount is when a component appears on the page for the first time, with fresh state. Update is every later render while it stays there, and its state is kept. Unmount is when React removes it, runs the cleanup of its effects and throws its state away. If it appears again, that is a new mount.' },
    { level: 'Core', q: 'What is the difference between rendering and mounting?', a: 'Rendering means that React calls the component to learn how the page should look. Mounting means that the component is put on the page for the first time. It mounts once in its life and can render hundreds of times. That is why the initial value of `useState` is used only once.' },
    { level: 'Core', q: 'Which Hooks correspond to `componentDidMount`, `componentDidUpdate` and `componentWillUnmount`?', a: 'All three belong to `useEffect`: the effect itself, its dependencies, and the cleanup that it returns. It is not an exact match. The class methods run before the browser paints, like `useLayoutEffect`. And I do not translate one to one: I write one effect for each thing that must stay in step, not one for each moment.' },
    { level: 'Senior', q: 'A user switches between two tabs and loses what they typed. What are your options?', a: 'The tab is unmounted, so its state is gone. I can lift the state into the parent, which is my default, because other parts can use it, too. I can keep the tab mounted and hide it with `hidden` or `<Activity>`, if the state cannot be moved or the tab is slow to build. If it must survive a reload, I store a draft.' },
    { level: 'Senior', q: 'In which order do these run on an update: render, DOM change, `useLayoutEffect`, `useEffect`, and their cleanups?', a: 'First the render, without touching the page. Then React changes the DOM. Then the cleanup of the old layout effect, with the old values, and the new layout effect, both before the browser paints. After that usually comes the paint, and then the cleanup and the start of `useEffect`. After a click, React may run them before the paint.' },
    { level: 'Senior', q: 'What happens if you set state after a component has unmounted?', a: 'Nothing. React ignores the update, and since React 18 it does not warn about it any more. A late response is therefore harmless. But a timer or a subscription without cleanup still runs and uses memory, so I clean it up for that reason, not because of the update.' },
  ],
  practice: ['use-state', 'react-form-builder'],
  docs: ['learn/render-and-commit', 'learn/preserving-and-resetting-state', 'reference/react/useEffect', 'reference/react/Component'],
} satisfies ChapterBrief
