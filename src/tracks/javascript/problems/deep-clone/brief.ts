import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 9,
  title: 'The template that changed itself',
  setting: 'A customer edits a copy of a form. The original changes too, along with the forms of forty other customers.',
  difficulty: 'Intermediate',
  minutes: 40,
  concepts: ['references', 'recursion', 'prototypes'],
  exports: ['deepClone'],
  story: [
    'Your form builder has a "Duplicate" button. It copies the form with the spread operator, and the demo looked perfect.',
    'Spread copies one level. The list of questions inside is still shared, so editing the copy edits the template.',
  ],
  problem: 'Two forms look separate but share their insides. A real copy must share nothing that can change.',
  api: `deepClone(value)  // returns an independent copy`,
  example: `const template = { title: 'Survey', questions: [{ text: 'Name?' }] }
const copy = deepClone(template)
copy.questions[0].text = 'Age?'
template.questions[0].text  // still 'Name?'`,
  requirements: [
    'Copies plain objects and arrays at every depth.',
    'Returns primitives as they are, including `null` and `undefined`.',
    'Keeps keys whose value is `undefined`.',
    'Copies a `Date` as a new, equal `Date`.',
    'Functions are shared, not copied.',
    'Never changes the original.',
  ],
  constraints: ['Do not use `structuredClone` or `JSON`.', 'Copy only enumerable own properties.'],
  edgeCases: ['What does `typeof null` return?', 'Which values are safe to share?'],
  twist: {
    story: 'Questions now point back to their form, and Duplicate hangs the tab. Two questions that shared one style object end up with two different ones. The builder also uses `Map`, `Set` and its own `Question` class, which come back as empty or lifeless objects.',
    requirements: [
      'Circular references work: the copy points to itself, not to the original.',
      'If the same object appears in two places, the copy has one new object in both places.',
      'Copies `Map` (keys and values), `Set` and `RegExp`.',
      'Class instances keep their prototype, so methods and `instanceof` still work.',
      'Copies properties whose keys are symbols.',
      'An own key named `__proto__`, which `JSON.parse` can create, is copied as ordinary data and never changes a prototype.',
    ],
  },
  discovery: [
    'Objects are graphs, not trees. A `Map` from each original to its copy records where you have already been.',
    'The copy must be recorded before its contents are copied. Otherwise a circle returns before there is anything to find.',
    'The same record solves both problems in the twist: endless loops and lost sharing.',
  ],
  tradeoffs: [
    '`structuredClone` handles most of this and is the right default. It rejects functions and drops prototypes.',
    'A JSON round trip loses `undefined`, turns dates into text and fails on circles.',
    'Copying everything is often the wrong question. Copying only the path you change is faster and keeps the rest comparable by reference.',
  ],
  production: [
    'In React state, deep cloning makes every reference new and defeats memoization.',
    'Objects with private fields, DOM nodes and open connections cannot be copied from outside. Give such classes their own `clone` method.',
    'Careless merging of `__proto__` is a known security hole called prototype pollution.',
  ],
  interview: [
    'What exactly does the spread operator copy?',
    'Why use a `WeakMap` or `Map` here and not a plain object?',
    'How do Immer and structural sharing avoid deep copies?',
    'How would you clone something nested a hundred thousand levels deep?',
  ],
} satisfies ProblemBrief
