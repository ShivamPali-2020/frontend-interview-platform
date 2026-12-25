import type { AppBrief } from '@/kinds/apps'

export default {
  order: 10,
  title: 'The message nobody could read',
  setting: '"Order 4711 could not be s…" says the corner of the screen. Then the message is gone, and nobody knows how it ended.',
  difficulty: 'Intermediate',
  minutes: 45,
  concepts: ['state outside of components', 'timers', 'live regions'],
  locked: ['App.tsx', 'orders.ts', 'settings.ts'],
  story: [
    'In the warehouse of a mail-order shop, small messages appear in the corner of the screen. Whenever a new one arrives, the clock of all the others starts again. On busy days, forty of them stand there, and nothing goes away.',
    'So somebody has built a second version. It takes all of them away together, also the one from half a second ago.',
  ],
  problem: 'Any code of the app wants to say something, even code that knows no component. Every message has its own life, and people have to be able to read it.',
  screen: [
    'An element with `role="status"`. It is there from the start, also while there is no message, because screen readers only announce what changes inside of it.',
    'In it, the text of every message, and for each of them a button with the name `Close: {text}`, for example `Close: Order 1 is on its way`.',
  ],
  requirements: [
    '`toast(text)` in `toasts.ts` shows a message. It can be called from everywhere: `orders.ts` does it, and that is no component.',
    'Every message goes by itself, `STAY` milliseconds after it appeared. What happens to other messages does not change that.',
    'New messages stand below the older ones.',
    '`Close` takes away this message only.',
    'The same text twice is two messages.',
  ],
  constraints: ['Only React. No library for messages.', '`App.tsx`, `orders.ts` and `settings.ts` cannot be changed.', 'Leave the parameter `action` alone for now. The twist needs it.'],
  edgeCases: ['Who owns the list, if everybody may add to it?', 'What starts the clock of a message, and what could start it again by accident?'],
  twist: {
    story: 'Now everybody can read. Then somebody deletes the wrong order, sees the message, moves the mouse to it, and it vanishes under the hand. And on Mondays, a wall of messages covers half of the screen.',
    requirements: [
      'As long as the pointer is over a message or the focus is inside of it, it stays. Afterwards, the rest of its time goes on.',
      'At most three messages at the same time. The others wait, and appear as soon as there is room. Their time begins only then.',
      '`toast(text, action)` also shows a button with `action.label`. A click calls `action.run()` and takes the message away. `App.tsx` uses it for `Undo` after deleting.',
    ],
  },
  discovery: [
    'The list lives in a normal module, and React only listens to it. `useSyncExternalStore` is made for exactly that.',
    'A message is a component with an effect of its own. As long as its key stays the same, its clock does not care about the others.',
    'To pause means to remember how much is left. A timer cannot tell you, so you have to look at the clock when it starts.',
  ],
  tradeoffs: [
    'A context would also work, but then only components can speak. Code that talks to a server would need a detour.',
    'Messages that go by themselves are fine for good news. What people must not miss belongs next to the place where it happened, and stays there.',
    'A hidden timer for the messages that wait would be wrong: nobody has seen them yet.',
  ],
  production: [
    'WCAG asks that people can stop or extend time limits. Offer a setting for messages that stay.',
    'Move the focus to the button only if somebody asks for it. A message that grabs the focus interrupts whoever is typing.',
    'Count how often "Undo" is used. If it is a lot, the button for deleting is in the wrong place.',
  ],
  interview: [
    'How does a component notice that a variable in a module has changed?',
    'What goes wrong if you use the index as key here?',
    'How would you show the messages of two open tabs only once?',
    'When is such a message the wrong tool?',
  ],
} satisfies AppBrief
