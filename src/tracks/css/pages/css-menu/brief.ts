import type { PageBrief } from '@/kinds/pages'

export default {
  order: 4,
  title: 'The menu behind the video',
  setting: 'The menu has a z-index of 99999, and the video still lies above it.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['stacking contexts', 'z-index', 'position'],
  locked: ['page.html'],
  story: [
    'A free online school puts a new player on its page. Since then, the menu opens behind the video, and nobody reaches their notes.',
    'In the history of the file, you can follow how the others tried: first `z-index: 10`, then `999`, then `99999`. The menu has not moved.',
  ],
  problem: 'A number in the thousands loses against a number below five.',
  screen: [
    '`.top` with the box `.open` and the `.menu`. The `.player` with a `.picture`, the sign `.live` and the button `.play`. Tick "Menu" to open the menu.',
    'They ask the browser what lies on top at a certain place, just like a click does.',
    'The `z-index` of every element, and how transparent the bar is.',
  ],
  requirements: [
    'The open menu lies completely above the player. Every link can be clicked.',
    'When the menu is closed, the video can be started.',
    'In the player, the sign and the button lie above the picture.',
    'The bar stays as transparent as it is now. The designers want that.',
    'No `z-index` on the page is higher than 10. The next team should have a chance, too.',
  ],
  constraints: ['Only the CSS can be changed.'],
  edgeCases: ['With whom does the menu compare its number?', 'Which properties open a new level, without anybody writing `z-index`?'],
  twist: {
    story: 'The switch "Cinema" has been on the page for a year. It should make everything dark except for the video. In fact, the curtain covers the video, too, and the switch itself, so nobody can turn it off again.',
    requirements: [
      'When "Cinema" is ticked, the `.player` lies above the `.curtain`, and its button can be clicked.',
      'The `.switch` lies above the curtain, too.',
      'Everything else is behind the curtain: the bar, an open menu, the title and the text.',
      'Without "Cinema", everything works as before.',
    ],
  },
  discovery: [
    '`z-index` only compares elements in the same stacking context. The bar has an `opacity` below 1, and that opens one. From outside, the bar counts as one flat picture on level 0, and the menu with its 99999 is a part of that picture.',
    '`main` has level 1. So everything in it lies above everything in the bar, whatever the numbers inside say.',
    'The repair belongs to the bar and not to the menu: the bar gets a level that is higher than the one of `main`.',
    'For the cinema, `main` must not be a context any more. Otherwise the player can never come out in front of the curtain, because the curtain compares itself with `main`.',
  ],
  tradeoffs: [
    'The player gets a context of its own on purpose, with `isolation: isolate`. Then its numbers stay inside, and nobody outside has to know them.',
    'A few names for levels, such as `--level-menu: 4`, are easier to keep in order than numbers all over the files.',
    'A menu with the `popover` attribute, or a `dialog` opened with `showModal()`, is in the top layer. It lies above everything, without any number. That needs another HTML.',
  ],
  production: [
    'These open a stacking context, among others: `opacity` below 1, `transform`, `filter`, `backdrop-filter`, `will-change` for one of these, `position: fixed` and `sticky`, and children of a flexbox or grid with a `z-index`.',
    'An animation with `transform` or `opacity` opens one, too. Then the menu disappears only while something moves.',
    'If a number with more than two digits appears in a review, ask for the context first.',
  ],
  interview: [
    'In which order does the browser paint the elements of one stacking context?',
    'What does `isolation: isolate` do, and what does it not do?',
    'Why does a menu inside a box with `overflow: hidden` have a different problem, and what helps there?',
  ],
} satisfies PageBrief
