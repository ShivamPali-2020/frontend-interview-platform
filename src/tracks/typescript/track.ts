import type { Track } from '@/lib/registry'

export default {
  title: 'TypeScript',
  order: 2,
  roles: ['frontend', 'backend', 'testing'],
  colour: 'violet',
  promise: 'Types that find the mistake before your users do.',
  doodle: ['M58 26L26 55L58 84', 'M142 26L174 55L142 84', 'M80 32H120', 'M100 32V82'],
  soon: [
    'Puzzles: make a type say exactly what you mean',
    'Types for real code: the answer of a server, the props of a component, a store',
    'Rapid fire about generics, narrowing, conditional and mapped types',
  ],
  resources: [
    { tab: 'learn', title: 'The TypeScript handbook', about: 'The official way through the language. Begin here if you know JavaScript.', to: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
    { tab: 'learn', title: 'Narrowing', about: 'How a check in your code makes a type smaller, and what “never” is for.', to: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' },
    { tab: 'learn', title: 'Generics', about: 'Types that take a type, such as a list of anything.', to: 'https://www.typescriptlang.org/docs/handbook/2/generics.html' },
    { tab: 'learn', title: 'Types from types', about: 'keyof, conditional and mapped types. Interviewers like them.', to: 'https://www.typescriptlang.org/docs/handbook/2/types-from-types.html' },
    { tab: 'learn', title: 'Utility types', about: 'Partial, Pick, Omit and the others that come with the language.', to: 'https://www.typescriptlang.org/docs/handbook/utility-types.html' },
    { tab: 'learn', title: 'The playground', about: 'Write a type, and see at once what the compiler thinks of it.', to: 'https://www.typescriptlang.org/play/' },
  ],
} satisfies Track
