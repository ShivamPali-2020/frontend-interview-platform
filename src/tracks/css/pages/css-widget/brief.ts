import type { PageBrief } from '@/kinds/pages'

export default {
  order: 8,
  title: 'The widget that repainted our shop',
  setting: 'You add a small chat at the bottom, and every button of the shop turns yellow.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['cascade layers', 'specificity', '!important'],
  locked: ['page.html'],
  story: [
    'Your shop sells bicycles that somebody else has ridden before. Since this morning it has a chat from a partner. You have copied their `chat.css` to the end of your file, as their guide says.',
    'The chat is beautiful. The shop is not any more: yellow titles in capital letters, buttons over the whole width, tiny texts. The partner writes that every customer is different, that they cannot change it, and that a new version of the file comes every Monday.',
  ],
  problem: 'A foreign file has rules for `body h2` and `body button`, and it is stronger than yours.',
  screen: [
    'The shop is in `.shop`, with a `.bike` for each offer. The chat is in `.chat`.',
    'They compare the shop with and without the file of the partner, for every property of every element.',
    'They replace everything between the lines `chat.css, begin` and `chat.css, end`, just like on a Monday.',
  ],
  requirements: [
    'Everything in `.shop` looks as if the chat did not exist, down to the last property.',
    'Your own rules still hold there: titles with 18 pixels, orange buttons with a radius of 8 pixels, only as wide as their text.',
    'The chat keeps the look that it has now.',
    'Between `chat.css, begin` and `chat.css, end` stands their file, and nothing of yours. It is replaced every Monday. The next version may have stronger selectors, and properties that you have never thought of. The shop does not change then, and the chat does.',
  ],
  constraints: ['Only the CSS can be changed.', 'You may write something before their first and after their last line, but both lines stay.'],
  edgeCases: ['You could make your selectors stronger. Who wins on Monday?', 'Their file sets properties that yours does not mention. Who brings those back?', 'If your rules win everywhere, what happens to the chat?'],
  twist: {
    story: 'The owner of the shop likes the chat, but not its yellow button. It should be as orange as the others. You add `!important`, because their file has one, too, and nothing happens.',
    requirements: [
      'The button in the chat is `#e4572e` with white text, although their file sets its colours with `!important`.',
      'That also holds after a Monday on which their selector gets stronger.',
      'Everything else in the chat stays as they built it, and the shop stays as it is.',
    ],
  },
  discovery: [
    'Specificity is a race that you cannot win against a file that changes every week. Layers end it: what stands in `@layer` loses against everything outside, whatever its selector is.',
    'Then your rules win in the chat as well. So they need a border, too: `h2` and `button` only within `.shop`.',
    'One thing is left. Their capital letters stay, because you have never said anything about them. `all: revert` on everything in `.shop` takes back what the page says, and leaves only the look of the browser. Your rules come after it.',
    'With `!important`, the order of the layers is turned around: the first one wins, and layers win against everything outside. So the orange needs a layer of its own, before the one of the chat.',
  ],
  tradeoffs: [
    'With `@import url("chat.css") layer(chat)`, their file can stay a file, and nobody has to copy it.',
    'A shadow root or an `iframe` separates the two completely, in both directions. That is what a good widget does by itself, and it is worth asking for it.',
    '`@scope (.chat)` looks like the perfect answer. But a selector such as `body h2` then finds nothing any more, because it looks for a `body` inside the chat.',
  ],
  production: [
    'Reset, library, components, exceptions: with a line such as `@layer reset, library, components, exceptions;` at the top, the order holds, however the files are loaded.',
    'Take pictures of the most important pages in a test, and compare them. Nobody sees by eye that a title has lost two pixels.',
    'Before you add foreign code: read which selectors it uses, how large it is, and what it sends to whom.',
  ],
  interview: [
    'In which order does the browser compare origin, importance, layers, specificity and position in the file?',
    'What is the difference between `initial`, `unset`, `revert` and `revert-layer`?',
    'When is `!important` the right answer?',
  ],
} satisfies PageBrief
