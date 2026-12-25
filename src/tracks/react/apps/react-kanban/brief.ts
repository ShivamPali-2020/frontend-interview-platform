import type { AppBrief } from '@/kinds/apps'

export default {
  order: 13,
  title: 'The card that jumped back',
  setting: 'Somebody drags "Fix the login" to Done. Two seconds later it is in To do again, and three cards of other people with it.',
  difficulty: 'Advanced',
  minutes: 80,
  concepts: ['drag and drop', 'saving in the background', 'dragging without a mouse'],
  locked: ['data.ts', 'api.ts'],
  story: [
    'Your team plans its week on a board with three columns. Before every move, the board remembers how everything looked. If the server does not take the move, it brings back that picture.',
    'On Monday mornings, eight people move their cards. One failure is enough, and the last five minutes are gone.',
  ],
  problem: 'The board has to answer the hand at once, although the server is slow and sometimes says no. If it does, only one card may move back.',
  screen: [
    'Each column is a `list` with the name of the column. Each card in it is a `listitem` with its title as text.',
    'If a move cannot be saved: `Could not move {title}` in an element with `role="alert"`.',
  ],
  requirements: [
    'Cards can be dragged with the mouse, with the drag events of the browser: `dragstart` on the card, `dragover` and `drop` on the target.',
    'Whoever drops a card on another card puts it in front of that one. Whoever drops it on a free part of a column puts it at the end.',
    'The board changes at once. Then it calls `moveCard(id, column, index)` from `api.ts`. `index` is the place of the card in its new column, counted from 0.',
    'If a card is dropped where it was, nothing is sent.',
    'If saving fails, this card goes back to the column and the index that it had before the move. Moves of other cards stay. The alert disappears with the next move.',
    'While a card is being saved, it cannot be dragged: it has `aria-busy="true"` and `draggable="false"`.',
  ],
  constraints: ['Only React. No library for dragging.', '`data.ts` and `api.ts` cannot be changed.'],
  edgeCases: ['A card moves down in its own column. Which index does the target have, once the card is gone from its old place?', 'Why does `drop` never come if nobody handles `dragover`?'],
  twist: {
    story: 'A new colleague plans everything with the keyboard. On your board, she can read the cards and nothing else. On phones, by the way, the drag events of the browser do not come at all.',
    requirements: [
      'Every card can have the focus. The space bar picks it up: it then has `aria-grabbed="true"`.',
      'A card that is picked up follows the arrow keys: up and down in its column, left and right into the next column, to the same place there, or to the end if the column is shorter.',
      'The space bar puts it down, and only then it is saved, once. Escape brings it back to where it was, and nothing is sent.',
      'All the time, the focus stays on the card, also when it changes its column.',
      'An element with `role="status"` says what happens: `{title} picked up`, then for each step for example `{title}: Doing, 2 of 3`, and at the end `{title} put down` or `{title} is back`.',
    ],
  },
  discovery: [
    'Do not remember pictures of the whole board. Remember what one move has changed, then you can take back exactly that.',
    'Take the card out first, and look for the target afterwards. Then the index is right in every direction.',
    'With the keyboard, a card is on its way for a long time. This way is a state of its own, and the board that you see is calculated from both.',
  ],
  tradeoffs: [
    'Locking a card while it is being saved is honest and simple. To allow more moves meanwhile, you need a queue for each card.',
    'An index is right only as long as nobody else moves something. Saving "behind card 12" or a number between two neighbours survives that.',
    'The drag events of the browser are free, but they look different everywhere and do not exist for touch. Libraries use pointer events instead.',
  ],
  production: [
    'Others move cards, too. Send moves to everybody who is looking at the board, and decide what happens to the card in your hand.',
    'Scroll the column when somebody holds a card at its edge.',
    '`aria-grabbed` is old, and screen readers hardly use it. The messages in the status are what really helps.',
  ],
  interview: [
    'Why is it dangerous to restore the whole board after a failure?',
    'How do you save an order in a database, so that a move changes one row and not a hundred?',
    'React draws the card in another list. Why does it lose the focus, and what can you do?',
    'What has to change for phones?',
  ],
} satisfies AppBrief
