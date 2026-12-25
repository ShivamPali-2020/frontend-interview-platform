import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 3,
  title: 'Forty names and one look at the menu',
  setting: 'Ravi orders for the whole office. One look at the menu, and everybody is gone.',
  minutes: 15,
  concepts: ['Activity', 'ViewTransition', 'Pre-rendering', 'Keeping state'],
  story: [
    'Whole offices order at Dabba now. Ravi collects the names in the office, types them in, one by one, and then a question comes across the room: "What was the second dish again?"',
    'So Ravi opens the tab "Menu", looks, and goes back to "Your order". "0 people: nobody yet." Forty names, twenty minutes.',
    'Kabir has a quick idea: hide the tabs with CSS instead of removing them. It works. An hour later, the kitchen writes: "Why do 300 people look at the menu all the time? Our server is getting hot."',
  ],
  observe: [
    'Add two names, write a note, and look at the menu. What is left when you come back?',
    'Read the console while the menu is open, and after you have left it.',
    'Try Kabir\'s idea: draw both parts, each in a `<div hidden={…}>`. What does the console say now?',
  ],
  predict: {
    question: 'You could also lift the names up into `App`. What would still be lost?',
    options: [
      'Nothing. All state of the page lives in `App` then.',
      'The note for the kitchen, because React does not hold its text.',
      'The names, because `App` renders again when the tab changes.',
    ],
    answer: 1,
    why: 'The note is an uncontrolled field: its text only lives in the element on the page. When the element goes, the text goes with it. The same is true for the scroll position, a selection, or an open `<details>`.',
  },
  discovery: [
    'The condition `tab === \'order\' && …` removes the component. Its state goes, and its elements go with everything that they knew. This is chapter [[reset-state]] at the wrong moment.',
    'Kabir\'s idea keeps everything. But it also keeps everything **running**. The menu that nobody sees is still connected to the kitchen, for every visitor who has ever opened it.',
    'What you want lies in between: keep the state and the elements, but stop the effects. This is what `<Activity>` was made for. It has been part of React since version 19.2.',
    'It only works so easily because the effect in `Menu` has a proper cleanup. If it had none, a hidden menu would stay connected, too.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['With a condition', 'With hidden', 'With Activity'],
    frames: [
      { note: 'The menu is visible. All three ways are the same: there are elements, there is state, and the effect listens to the kitchen.', at: [['a: elements', 'a: state', 'a: effect runs'], ['b: elements', 'b: state', 'b: effect runs'], ['c: elements', 'c: state', 'c: effect runs']] },
      { note: 'The menu disappears. The **condition** takes everything away. `hidden` changes nothing except the look.', at: [[], ['b: elements', 'b: state', '!b: effect runs'], ['c: elements', 'c: state', 'c: effect runs']] },
      { note: '`<Activity>` runs the cleanups. The elements and the state wait behind the stage.', at: [[], ['b: elements', 'b: state', '!b: effect runs'], ['+c: elements', '+c: state']] },
      { note: 'The menu comes back. The first way begins with nothing. The third one goes on where it stopped, and its effect starts anew.', at: [['!a: new elements', '!a: new state', 'a: effect runs'], ['b: elements', 'b: state', 'b: effect runs'], ['+c: elements', '+c: state', '+c: effect runs']] },
    ],
  },
  challenge: 'Whoever changes between the two tabs must find everything as they left it: the names, the note for the kitchen, and the filter of the menu. But nobody may be connected to the kitchen while the menu is not visible, also not at the start.',
  fix: [
    'Both tabs are always there, and `<Activity>` decides which one is awake:',
    { code: `<Activity mode={tab === 'order' ? 'visible' : 'hidden'}><BigOrder /></Activity>\n<Activity mode={tab === 'menu' ? 'visible' : 'hidden'}><Menu /></Activity>` },
    'The names, the note and the filter stay, because neither state nor elements are thrown away. The connection ends, because React runs the cleanup when a part is hidden.',
    'At the start, the menu is rendered in the background, but its effect does not run. So it is ready before somebody opens it, and costs the kitchen nothing.',
  ],
  twist: {
    story: 'Zoya wants the change of the tabs to be softer: "It is like a slap in the face." But the names must still be there afterwards. How do you do it?',
    answer: [
      'Two steps. The change becomes a transition, and a `<ViewTransition>` goes into each `<Activity>`:',
      { code: `const open = (tab) => startTransition(() => setTab(tab))\n\n<Activity mode={tab === 'order' ? 'visible' : 'hidden'}>\n  <ViewTransition enter="auto" exit="auto"><BigOrder /></ViewTransition>\n</Activity>` },
      'When a part becomes visible, that counts as coming, and when it is hidden, as going. The state stays, because nothing was unmounted.',
      'Then set the duration to something short, 150 milliseconds or so. People change tabs a hundred times a day. An animation that is nice once is in the way at the tenth time. And for those who have switched off motion in their system, it must not move at all.',
    ],
  },
  practices: {
    do: [
      'Keep what people come back to: tabs, a sidebar, the last step of a form.',
      'Write cleanups as if every part could be hidden at any time.',
      'Pause video and sound in the cleanup of a layout effect.',
      'Respect `prefers-reduced-motion`.',
    ],
    avoid: [
      '`<Activity>` around everything. Hidden parts cost memory, and still render when their props change.',
      'Hiding with CSS and forgetting the effects.',
      'Long animations for things that people do often.',
    ],
  },
  review: [
    'Even the best tab does not survive a reload. Forty names are work. Save a draft, on the server or in `localStorage`, and say when it was saved.',
    'For real pages, the address should say which tab is open. Chapter [[routes]] has more about this. Whether the old page stays alive is then a question for your router.',
    'How much do hidden parts cost? Measure it with the Profiler. A hidden part with a big table renders in the background each time its data changes.',
  ],
  questions: [
    { level: 'Core', q: 'A condition, the attribute `hidden` and `<Activity>`: what is the difference?', a: 'A condition removes the component with its state and elements, and stops its effects. `hidden` only changes the look, so everything goes on, also the effects. `<Activity>` hides the elements and keeps the state, but runs all cleanups. When it becomes visible again, the effects start anew.' },
    { level: 'Senior', q: 'What happens in a hidden `<Activity>` when its props change?', a: 'React renders it with a low priority, after everything visible, so that it is up to date when it comes back. Its effects do not run. If the part is expensive, this costs time in the background. Then I keep fewer parts, or pass the data only while it is visible.' },
    { level: 'Senior', q: 'When is `<Activity>` the wrong choice?', a: 'When nobody comes back, because hidden elements need memory. When the state should be new every time, such as a form for another customer. And when effects have no proper cleanup, or a video would go on playing. For state that must survive a reload, I need a draft on the server or in the storage.' },
    { level: 'Senior', q: 'What must be true so that a `<ViewTransition>` animates something?', a: 'The update must be a transition, such as `startTransition`, a deferred value or a Suspense boundary that reveals its content. For coming and going, it must stand around the outermost element. A list needs stable keys, so that React recognises what has moved. And the browser has to support view transitions. Otherwise the change simply happens.' },
    { level: 'Senior', q: 'How can React prepare a tab that nobody has opened yet?', a: 'I render it in an `<Activity mode="hidden">`. React does it in the background, after the visible content. Code from `lazy` and data that is read with `use` are loaded in advance. Effects do not run, so fetching in an effect is not prepared. I only do this for what people will probably open next.' },
  ],
  practice: ['react-form-builder', 'undo-history'],
  docs: ['reference/react/Activity', 'reference/react/ViewTransition', 'reference/react/startTransition', 'learn/preserving-and-resetting-state'],
} satisfies ChapterBrief
