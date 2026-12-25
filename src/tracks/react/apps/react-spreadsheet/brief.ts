import type { AppBrief } from '@/kinds/apps'

export default {
  order: 17,
  title: 'The sheet that went in circles',
  setting: 'One cell adds up a column, and somebody writes its own name into that column. The tab freezes, and half a day of numbers is gone.',
  difficulty: 'Advanced',
  minutes: 90,
  concepts: ['values that depend on values', 'finding circles', 'a grid for the keyboard'],
  locked: ['data.ts', 'formula.ts'],
  story: [
    'A school plans its trip in your app: the bus, the children, the price for each of them. The table saves the result of every formula next to its text. If somebody changes the number of children, half of the results are from before.',
    'So somebody has written a loop that repeats until nothing changes any more. Since yesterday, there is a sheet in which it never ends.',
  ],
  problem: 'In a sheet, a cell can depend on any other. A change must reach exactly the right ones, and nothing that people write may stop the page.',
  screen: [
    'An element with `role="grid"`. Each cell has `role="gridcell"` and its name as `aria-label`, such as `B3`. Its text is what the cell shows.',
    'While a cell is being edited, there is a field with the name `Edit B3` in it, with exactly what was typed there, for example the formula.',
  ],
  requirements: [
    'A text that begins with `=` is a formula. The cell shows the result of `calculate(text, valueOf)` from `formula.ts`. All other texts are shown as they are.',
    'A double click edits a cell. Enter saves, and so does leaving the field. Escape forgets what was typed.',
    'After a change, all cells that depend on it are right at once, also through other cells.',
    'For a formula, an empty cell is 0. A cell with a text that is no number is `#VALUE!`.',
    'Results are shown with at most two decimals. Other formulas go on calculating with the exact number.',
    '`calculate` fails with an error whose `message` belongs into the cell, for example `#DIV/0!`. A cell that needs a broken cell shows the same.',
    'Cells that need themselves, also through others, show `#CYCLE!`, and so do cells that need one of them. All others go on working.',
    'After a change, every formula is calculated at most once.',
  ],
  constraints: ['Only React.', '`data.ts` and `formula.ts` cannot be changed. You do not have to read formulas yourself.'],
  edgeCases: ['Which of these values belong into the state?', 'If B1 is `=A1+A1`, C1 is `=B1+B1` and so on, how often is A1 asked for?'],
  twist: {
    story: 'The school is happy, and the secretary asks for "only a few small things". She has worked with spreadsheets for twenty years, and never takes her hands off the keyboard.',
    requirements: [
      'Exactly one cell is chosen: it has `aria-selected="true"` and `tabindex="0"`, all others `false` and `-1`. At first it is `A1`. A click chooses a cell, and the focus goes with it.',
      'The arrow keys choose the next cell, and stop at the edges. Enter edits the chosen cell. A letter, a digit or `=` begins a new text with this sign.',
      'After Enter in the field, the text is saved and the cell below is chosen. After Escape, the same cell has the focus again. Delete empties a cell.',
      'Ctrl+Z or ⌘+Z takes back the last change of a text, step by step. With Shift, it comes again. After a new change, there is nothing to bring again.',
      'Ctrl+D or ⌘+D copies the cell above into the chosen one. In a formula, every name of a cell moves down one row: `=A1+B1` becomes `=A2+B2`.',
    ],
  },
  discovery: [
    'Only the texts are state. All results are calculated from them, and nothing can be from before.',
    'To calculate a cell, ask for the cells that it needs, and remember every answer until the next change. That is the whole trick, and it is called memoization.',
    'A circle is a question that comes back while it is still being answered. Mark a cell when you begin with it.',
  ],
  tradeoffs: [
    'To calculate the whole sheet again after each change is simple and enough for some hundred cells. Large ones remember who needs whom, and calculate only those.',
    'Undo with a list of old sheets costs almost nothing, because each one shares its texts with the one before.',
    'Every formula in one function at once is easy to test. Loading results from a server makes it asynchronous, and a different problem.',
  ],
  production: [
    'If somebody exports a sheet as CSV, texts that begin with `=` become formulas in Excel. That is a known way to attack people.',
    'With thousands of rows, draw only the cells that somebody sees.',
    'Two people in one sheet need rules for the same cell. The last one wins is a rule as well.',
  ],
  interview: [
    'Why is it dangerous to save results next to formulas?',
    'How would you calculate only what a change touches?',
    'How do you find out which cells belong to a circle, and which only look at it?',
    'What belongs into one step of undo, and what does not?',
  ],
} satisfies AppBrief
