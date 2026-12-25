import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 7,
  title: 'You have 1 items',
  setting: 'The app launches in Poland on Monday. The cart says "You have 1 items", and there are eleven more languages to go.',
  difficulty: 'Intermediate',
  minutes: 40,
  concepts: ['string parsing', 'object lookup', 'Intl'],
  exports: ['createTranslator'],
  story: [
    'Your shop has its text written directly in components, glued together with plus signs. Translators cannot reach it, and word order differs in every language.',
    'You decide to move all text into message files, and give components one small function to read them.',
  ],
  problem: 'Text needs to live outside the code, still contain live values, and fail in a way that people can notice and fix.',
  api: `createTranslator(messages)  // returns t(key, params)`,
  example: `const t = createTranslator({
  cart: { title: 'Cart for {name}' },
})
t('cart.title', { name: 'Asha' })  // 'Cart for Asha'
t('cart.missing')                  // 'cart.missing'`,
  requirements: [
    'A dotted key such as `cart.title` reads nested messages.',
    'Every `{name}` in a message is replaced by `params.name`. The same one may appear more than once.',
    'Values are inserted exactly as given, even if they contain braces or characters such as `$&`.',
    '`0`, `false` and an empty string are valid values.',
    'If a parameter is missing, its placeholder stays visible.',
    'If the key is missing or points to a group of messages, return the key itself. Built-in names such as `cart.toString` count as missing.',
  ],
  constraints: ['No libraries.', 'Placeholder names use letters, digits and underscores.'],
  edgeCases: ['What happens if a customer is called `{total}`?', 'Why show the key instead of an empty string?'],
  twist: {
    story: 'Polish has different words for 1, 2 and 5 items, so adding an "s" will not do. Germans expect 1.234 where the English see 1,234. And half the Polish messages are not translated yet, so customers see raw keys.',
    requirements: [
      '`createTranslator(messages, { locale })` uses the given locale. The default is `en`.',
      'A message can be a group of plural forms such as `{ one, few, many, other }`. When `params.count` is a number, use the form that `Intl.PluralRules` picks for the locale.',
      'If that form is missing, use `other`. Without a numeric `count`, a plural message counts as missing.',
      'Number values are formatted with `Intl.NumberFormat` for the locale.',
      'The `fallback` option is another translator function. When a key is missing, return what it returns for the same key and params.',
    ],
  },
  discovery: [
    'The important step is one single pass over the message. Replacing parameters one after another lets a value be mistaken for a placeholder.',
    'Passing a function to `replace` avoids the special meaning of `$` in replacement strings.',
    'Plurals are a rule of the language, not of your code. The browser already ships those rules in `Intl`.',
  ],
  tradeoffs: [
    'Showing the key makes a missing message obvious in testing. In production, falling back to another language is kinder.',
    'Splitting keys on dots is convenient but means a key can never contain one.',
    'Plain strings are easy for translators. ICU message syntax is more powerful and harder to edit safely.',
  ],
  production: [
    'Load only the current language, or your bundle grows with every country.',
    'Create `Intl` formatters once and reuse them. Building one for every call is surprisingly slow.',
    'Never insert translated text as HTML. A parameter can carry a script.',
    'Allow for text that is 30 percent longer, and for languages written right to left.',
  ],
  interview: [
    'Why is joining translated fragments a mistake?',
    'How would you put a link in the middle of a translated sentence in React?',
    'How would you catch missing translations before release?',
    'How could TypeScript check the keys?',
  ],
} satisfies ProblemBrief
