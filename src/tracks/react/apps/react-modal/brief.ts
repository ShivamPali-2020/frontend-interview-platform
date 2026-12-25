import type { AppBrief } from '@/kinds/apps'

export default {
  order: 4,
  title: 'The dialog you could not leave',
  setting: 'Someone opens "Delete project", presses Tab, and their keyboard wanders off into the page behind it.',
  difficulty: 'Intermediate',
  minutes: 50,
  concepts: ['portals', 'focus management', 'effects'],
  locked: [],
  story: [
    'Your project tool has eleven dialogs, each written by a different person. Some close with Escape. Some are cut off by the sidebar. One cannot be closed at all.',
    'You are asked for one dialog that everybody can use, starting with the most dangerous: deleting a project.',
  ],
  problem: 'A dialog interrupts people. It has to take over cleanly, offer an obvious way out, and put everything back where it was.',
  screen: [
    'A button `Delete project` that opens an element with `role="dialog"`, `aria-modal="true"` and the name `Delete project?`.',
    'Buttons `Cancel` and `Delete` inside the dialog.',
    'The dark area around the dialog has `data-testid="backdrop"`. The dialog is inside it.',
    'After deleting: `Project deleted` in an element with `role="status"`.',
  ],
  requirements: [
    'The dialog appears only after pressing the button. It is rendered directly in `document.body` and not inside `#root`.',
    '`Cancel`, the Escape key and a click on the backdrop close it. A click inside the dialog does not.',
    'On opening, focus moves to `Cancel`, the safest choice.',
    'On closing, focus returns to the button that opened it.',
    '`Delete` closes the dialog and shows the message. The `Delete project` button stays on the page.',
  ],
  constraints: ['Only React, and no `<dialog>` element. This once, build what it does by yourself.', 'Write one reusable `Modal`. The twist will need it.'],
  edgeCases: ['Clicks inside a portal still travel up the React tree. What does your backdrop hear?', 'Who had the focus before the dialog did?'],
  twist: {
    story: 'The legal team wants an explanation, one click away from the decision. Now two dialogs are open. Escape closes both, the page scrolls behind them, and Tab still escapes to the sidebar.',
    requirements: [
      'Tab and Shift+Tab cycle through the controls of the top dialog and never leave it.',
      'Escape closes only the top dialog. Focus then returns to `Learn more`.',
      'While any dialog is open, `document.body.style.overflow` is `hidden`. When the last one closes, it returns to its earlier value.',
      'While any dialog is open, `#root` is `inert`, so nothing behind can be reached. Focus must still return to the opening button in the end.',
      'The checks look for a button `Learn more` in the dialog, opening a second one named `About deletion` with a button `Close`.',
    ],
  },
  discovery: [
    'A portal changes where elements live in the document, but not where they live in React. Context and events still follow the component tree.',
    'Opening and closing are a pair, so they belong in one effect: take the focus and give it back, lock the page and release it.',
    'Two dialogs cannot each manage the page alone. The shared stack knows who is on top and when the last one has left.',
  ],
  tradeoffs: [
    'The native `<dialog>` with `showModal()` gives you focus, Escape, inertness and the top layer. Prefer it in real projects.',
    'Closing on a backdrop click is convenient, and risky for a form with unsaved input.',
    'A route for each dialog makes it linkable and lets the back button close it.',
  ],
  production: [
    'Pressing the mouse inside, dragging out and releasing can count as a backdrop click. Remember where the press began.',
    'If the opening button is gone after closing, send focus somewhere sensible.',
    'For destructive actions, name the thing being deleted, or offer undo and skip the dialog.',
  ],
  interview: [
    'Why use a portal at all?',
    'What does `inert` do that a focus trap does not?',
    'How does Strict Mode test your effect, and does it pass?',
    'How would you animate the closing of a component that is already gone?',
  ],
} satisfies AppBrief
