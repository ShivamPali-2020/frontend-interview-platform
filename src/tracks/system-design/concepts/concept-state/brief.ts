import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 8,
  roles: ['frontend'],
  setting: 'They found the right shoes and sent the link to a friend. The friend sees 200 products. After a reload, they do, too.',
  difficulty: 'Intermediate',
  concepts: ['state management', 'URL state', 'server state'],
  plan: {
    label: 'The search word lives in the address, the open menu in its own component, the cart in a store, and the products in a cache that asks the server again.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'address', label: '?word=shoes', x: 0, y: 24, w: 150, colour: 'yellow' },
      { id: 'component', label: 'Component', x: 258, y: 154, w: 130 },
      { id: 'store', label: 'Store: the cart', x: 0, y: 284, w: 158, colour: 'pink' },
      { id: 'cache', label: 'Cache', x: 510, y: 154, w: 110, colour: 'green' },
      { id: 'server', label: 'Server', x: 510, y: 284, w: 110, colour: 'blue' },
    ],
    wires: [
      ['address', 'component', 'can be shared'],
      ['store', 'component', 'many need it'],
      ['cache', 'component', 'only a copy'],
      ['server', 'cache', 'again'],
    ],
    notes: [
      { text: 'the open menu lives here, alone', x: 344, y: 134 },
      { text: 'the owner', x: 420, y: 320 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What belongs into the address, and what does not?',
      a: 'Everything that somebody would want to share or to find again: what they search, filters, the tab, the page of a list, which item is open. Then a reload, the back button and a link work without extra code.\n\nWhat does not belong there: a half-typed form, whether a menu is open, and everything secret, because addresses land in histories and logs. Long things do not fit either.\n\nI use a new step for the back button only for things that feel like a step, such as another tab. For each letter of a search I replace the entry. And I read values from there like any input: checked, with a default if they make no sense.',
    },
    {
      level: 'Senior',
      q: 'Typing into a large form is slow. Every letter takes noticeably long. How do you find out why, and what do you do?',
      a: 'I record it in the Profiler of the React DevTools and look at who draws again with a letter. Usually the whole form is one object at the top, so all fields and everything around them draw themselves for each letter.\n\nThen I move the state down. Each field keeps its text itself and only tells the form when somebody leaves it or sends it. Or the browser keeps the text, and I read it when I need it.\n\nIf one part is really expensive, such as a preview, I let it run behind: with `useDeferredValue`, the letter appears at once, and the preview follows. `memo` comes last, because it hides the reason, and one new object in the props breaks it again.\n\nIn the end I check it with a slowed-down processor, because on my laptop it was never slow.',
    },
    {
      level: 'Advanced',
      q: 'In a large app, everything lives in one global store, also the answers of the server. What are the consequences, and how do you get out without a rewrite?',
      a: 'The team has built its own cache without noticing it. So everywhere there are flags for loading and errors, several copies of the same order, and code that has to remember to update all of them. The data is old, and nobody knows how old.\n\nI would not touch what works. For new screens, the data comes from a library for server state, and nothing of it is copied into the store. Then I take the screen with the most bugs of this type, move its requests over, and delete its part of the store. With each step there is less code.\n\nFilters and tabs move into the address when we touch their screens anyway. What is left at the end is small: who is signed in, the theme, perhaps a cart. Maybe the store is then not needed any more, but that is the result and not the goal.\n\nTo keep it that way, I write down one rule for reviews: whoever adds something to the store says why it does not belong to one of the other places.',
    },
  ],
  videos: ['HlPLAjjyMj4', 'Xk0hiub_5cg'],
  sources: [
    ['React: Sharing state between components', 'https://react.dev/learn/sharing-state-between-components'],
    ['React: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
    ['React: memo', 'https://react.dev/reference/react/memo'],
  ],
} satisfies ConceptBrief
