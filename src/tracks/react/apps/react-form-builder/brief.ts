import type { AppBrief } from '@/kinds/apps'

export default {
  order: 8,
  title: 'The form that builds forms',
  setting: 'Every week, another team asks you for "just a small form". You are now maintaining forty of them.',
  difficulty: 'Advanced',
  minutes: 90,
  concepts: ['data-driven UI', 'state design', 'stable identity'],
  locked: [],
  story: [
    'HR needs a lunch survey, sales wants a feedback form, and somebody in legal needs both by tomorrow. Each one is a day of copying and renaming.',
    'You suggest a page where people build their own. The room goes quiet, and then everybody claps. Now you have to build it.',
  ],
  problem: 'The form itself has become data that people edit, while someone else is already filling it in.',
  screen: [
    'Buttons `Add text`, `Add number` and `Add choice`.',
    'A `region` named `Builder`. Each question in it is a `group` named `Question 1`, `Question 2` and so on.',
    'In each group: a field `Question` for its text, a checkbox `Required`, buttons `Move up`, `Move down` and `Remove`, and for choices a field `Options`.',
    'A `region` named `Preview` with the finished form. Each field is labelled with the text of its question and nothing else, or `Untitled question` if that is empty. Text and number questions are text fields, and choices are dropdowns.',
    'The messages `This question is required` and `Enter a number`, and a button `Submit`.',
    'After submitting: a `region` named `Answers` with one list item per answer, such as `Lunch: Soup`.',
  ],
  requirements: [
    'New questions are added at the end. The preview always follows the builder.',
    '`Options` is a list separated by commas. Spaces around an option are removed, and empty ones are ignored. The dropdown starts without a choice.',
    '`Move up` is disabled for the first question and `Move down` for the last.',
    'What was typed in the preview stays with its question when questions are moved, renamed or removed.',
    'Submitting shows a message for each required question without an answer, and for each number question whose answer is not a number. Spaces alone are no answer.',
    'Without errors, `Answers` shows the answers in the order of the questions, without spaces around them. Questions without an answer are left out.',
    'Submitting with errors shows no `Answers`.',
  ],
  constraints: ['Only React. No form library.'],
  edgeCases: ['What identifies a question when its text and its position can both change?', 'What happens to a chosen option that no longer exists?'],
  twist: {
    story: 'HR loves it. Then they ask: "Can we only ask about allergies if someone wants lunch?" You say yes before thinking about what happens when the lunch question moves, or disappears.',
    requirements: [
      'If there is a choice question above, a question offers `Show only if` with `Always` and the texts of those questions.',
      'With one chosen, `Is` lists its options and starts with the first.',
      'The question then appears in the preview only while the other one has that answer. If the other one is hidden itself, this one is hidden too.',
      'Hidden questions are neither checked nor listed in `Answers`. When they return, their text is still there.',
      'A condition only counts while its question is still above. If that question is removed or moved below, this one is always shown, and `Show only if` reads `Always`.',
      'The checks look for dropdowns `Show only if` and `Is` in the group of a question.',
    ],
  },
  discovery: [
    'There are two kinds of state: the questions, and the answers by question id. Keeping them apart lets either change without breaking the other.',
    'A stable id is what makes a question the same question after it was renamed and moved.',
    'Conditions can break when something else changes. Checking them when they are used means that nothing has to be repaired.',
  ],
  tradeoffs: [
    'A component for each type is easy to read. A table from type to component lets others add types without touching your code.',
    'Allowing only questions above rules out circles. Free references need a check for them.',
    'Forgetting hidden answers is cleaner for privacy. Remembering them is kinder to people who change their mind.',
  ],
  production: [
    'Store a version with each form. Old answers belong to old questions.',
    'The server must apply the same conditions and checks. Share the code or a schema such as JSON Schema.',
    'Warn before removing a question that already has answers.',
  ],
  interview: [
    'How would you add a new type of question?',
    'How do you avoid rendering 200 fields for every key pressed?',
    'How would undo and redo work here?',
    'Two people edit the same form. What happens?',
  ],
} satisfies AppBrief
