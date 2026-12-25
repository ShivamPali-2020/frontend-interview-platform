import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 6,
  title: 'Three dots and half a menu',
  setting: '"Cancel the order" is on the page. Nobody has ever seen it.',
  minutes: 16,
  concepts: ['Portals', 'Event bubbling', 'Top layer', 'popover'],
  story: [
    'Every order now has three dots. Behind them are three things that people used to call for: change the day, pause for a week, cancel the order.',
    'But they still call. "I press the dots, and there is a small white stripe." It is the upper edge of the menu. The rest of it is cut off, exactly where the card ends.',
    'Kabir has tried a `z-index` of 10, then 9999, then 2147483647. "A higher number does not exist," he says. "I looked it up."',
  ],
  observe: [
    'Press the three dots of the first order. Where does the menu end?',
    'Find the line in `OrderCard.tsx` that cuts it off. Why is it there?',
    'Look at how a click outside closes the menu. Which question does the code ask?',
  ],
  predict: {
    question: 'Suppose you move the menu to `document.body` with a portal, and change nothing else. Then somebody presses "Cancel the order". What happens?',
    options: [
      'The order is cancelled.',
      'The menu closes, and the order is still there.',
      'React shows an error, because the button is outside of the app.',
    ],
    answer: 1,
    why: 'The code for "a click outside" asks the **page**: is the target inside of my box? With a portal, the answer is no, also for the menu itself. So it closes at `pointerdown`, and when the finger goes up again, there is no button left to click.',
  },
  discovery: [
    'The card has `overflow: hidden`, so that the photo gets round corners. It cuts off everything that sticks out, and the menu has to stick out. `z-index` is about something else: who lies on top of whom.',
    'So the menu must not be inside of the card. `createPortal` draws it at the end of the page. There is nothing that could cut it off, but there is also nothing any more that tells it where to appear. You have to ask the button for its place.',
    'And then something breaks that was fine before. The menu closes before you can use it. The listener for clicks outside asks `box.contains(target)`, and that is a question to the page. There, the menu has moved out.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['On the page', 'In React'],
    frames: [
      { note: 'The menu is open, drawn with a portal. On the page, it stands at the very end. In React, it is still a child of the card.', at: [['body', '› the card', '› the menu'], ['App', '› Card', '› › Menu']] },
      { note: 'You click on the menu. On the page, the event goes from the menu straight to `body`. The card gets nothing.', at: [['+body', '› the card', '+› the menu'], ['App', '› Card', '› › Menu']] },
      { note: 'React follows **its own** tree. There, the click goes through the card, too. Its `onClick` runs, although nobody has touched the card.', at: [['body', '› the card', '› the menu'], ['+App', '+› Card', '+› › Menu']] },
      { note: 'The question "is the menu inside of the card?" has two answers. `contains()` asks the page: no. Context and events ask React: yes.', at: [['body', '› the card', '!› the menu'], ['App', '› Card', '+› › Menu']] },
    ],
  },
  challenge: 'All three entries of the menu must be visible, right at their button, and "Cancel the order" must cancel the order. A click outside still closes the menu. The cards keep their `overflow: hidden`, because Zoya loves her round corners.',
  fix: [
    'The button is asked for its place at the moment of the click, and a portal draws the menu there:',
    { code: `const { bottom, right } = button.current!.getBoundingClientRect()\n\n{place && createPortal(<div ref={menu} style={{ position: 'fixed', ...place }}>…</div>, document.body)}` },
    'The listener for clicks outside now asks two elements: the button and the menu. Both count as "inside".',
    'What is still missing for a real project: Escape, the focus that goes into the menu and back, and what happens when somebody scrolls.',
  ],
  twist: {
    story: 'Kabir looks at your code: "Forty lines for three dots? There must be something shorter." Is there?',
    answer: [
      'Yes, in the browser. With `popover`, there is no state, no effect, no portal and no listener:',
      { code: `const id = useId()\n\n<button popoverTarget={id} style={{ anchorName: '--dots' }}>⋯</button>\n<div id={id} popover="auto" style={{ positionAnchor: '--dots', positionArea: 'bottom span-left', margin: 0 }}>\n  …\n</div>` },
      'The browser puts it into the top layer, closes it with Escape or a click outside, and gives the focus back to the button. It passes the check of this chapter, too. Try it.',
      'Several cards on one page need different names for the anchor, or `anchorScope` on every card.',
      'The portal is not useless. You need it when something has to stand at **another** place in the page. But for most menus, the best code is the code that the browser already has.',
    ],
  },
  practices: {
    do: [
      'Ask first: `popover` for menus, `<dialog>` for questions, a portal for the rest.',
      'Draw a portal only when it is open.',
      'Move the focus into what you open, and back when it closes.',
      'Use a library for the place if the menu can hit the edge of the screen.',
    ],
    avoid: [
      'A race of `z-index` numbers. Write down a few levels for the project, or use the top layer.',
      'Asking `contains()` about something in a portal.',
      'A click on a whole card, if there are other buttons in it.',
    ],
  },
  review: [
    'A menu that nobody can see is worse than none, because the team believes that the problem is solved. Did somebody look at it on a phone after the round corners were added?',
    'If your app is one of several on a page, do not use `document.body`, but an element of your own. Otherwise your styles do not reach the menu.',
    'A test in jsdom does not find this. There, everything is visible, because nothing is really drawn. Such things need a real browser, or a comparison of pictures.',
  ],
  questions: [
    { level: 'Core', q: 'What is a portal in React, and when do you need one?', a: '`createPortal` draws children into another element of the page, while they stay children of their component in React. I need it when something must not be cut off or covered by its surroundings, or has to stand at a certain place, such as a list of messages. For menus and dialogs, I first look at `popover` and `<dialog>`.' },
    { level: 'Senior', q: 'You click on a button in a portal. Which handlers run?', a: 'Those of the React parents, although they are somewhere else on the page. React sends events through its own tree. A native listener on the same parent hears nothing, because on the page the button is not inside of it. This explains cards that open when somebody clicks in their dialog.' },
    { level: 'Senior', q: 'A menu lies below another element, although it has a `z-index` of 9999. Why?', a: 'The number only counts inside of its stacking context. If a parent has made one, for example with `transform`, `opacity` or its own `z-index`, the whole group has one place in the stack. I look for this parent. Or I leave the race and use the top layer, or a portal.' },
    { level: 'Senior', q: 'What do `<dialog>` and `popover` do for you that a portal does not?', a: 'Both appear in the top layer, above everything. `showModal()` keeps the focus inside, makes the rest of the page inert, and closes with Escape. A popover closes with Escape and a click outside, and only one of them is open at a time. With a portal, I have to write all of this, and test it.' },
    { level: 'Senior', q: 'Why does a menu in a portal lose its dark colours?', a: 'Because CSS follows the page. The menu does not inherit from the card any more, but from its new parent, usually `body`. So themes belong to the root element, or I pass the class on to the menu. React context is no help for CSS, but it can carry the name of the theme.' },
  ],
  practice: ['react-modal'],
  docs: ['reference/react-dom/createPortal', 'learn/responding-to-events', 'reference/react-dom/components/common', 'learn/manipulating-the-dom-with-refs'],
} satisfies ChapterBrief
