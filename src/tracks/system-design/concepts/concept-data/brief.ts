import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 6,
  roles: ['frontend'],
  setting: 'Every service answers in 40 ms. Still, a customer far away waits for nine seconds, until “My orders” is there.',
  difficulty: 'Intermediate',
  concepts: ['request waterfalls', 'REST, GraphQL and BFF', 'N+1 requests'],
  plan: {
    label: 'The browser makes one long trip to a BFF. The BFF stands next to the services for orders, products and parcels, and asks all of them at the same time. The slow service gets a question of its own.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'browser', label: 'Browser', x: 0, y: 124, w: 116, colour: 'pink' },
      { id: 'bff', label: 'BFF', x: 292, y: 124, w: 100, colour: 'green' },
      { id: 'orders', label: 'Orders', x: 520, y: 24, w: 120, colour: 'yellow' },
      { id: 'products', label: 'Products', x: 520, y: 124, w: 120, colour: 'blue' },
      { id: 'parcels', label: 'Parcels', x: 520, y: 224, w: 120, colour: 'orange' },
    ],
    wires: [
      ['browser', 'bff', 'one long trip'],
      ['bff', 'orders', 'short'],
      ['bff', 'products', 'short'],
      ['bff', 'parcels', 'slow today'],
    ],
    notes: [
      { text: 'a second question only for the parcel,', x: 0, y: 250 },
      { text: 'so that nobody waits for it', x: 0, y: 276 },
      { text: 'all at the same time', x: 400, y: 16 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: '`await` in a loop, or `Promise.all`? When is the loop right?',
      a: 'If the answers do not depend on each other, I start all of them and wait for all of them together. Then it takes as long as the slowest one, and not as long as the sum.\n\nThe loop is right when one answer is needed for the next question, or when the order matters, such as for payments. It is also right when I would overload somebody: a thousand uploads at once are no good idea. Then I send them in small groups.\n\nAnd I remember that `Promise.all` fails as soon as one of them fails. If the others are useful alone, I take `Promise.allSettled`.',
    },
    {
      level: 'Senior',
      q: 'A dashboard with eight widgets shows nothing for five seconds. How do you go about it?',
      a: 'I open the waterfall and look for two things: stairs, and one long bar.\n\nStairs mean that something waits without a reason. Often the page first loads the person, then their settings, and only then the widgets. I ask for what I can at the same time, already when the route opens.\n\nOne long bar means that everything waits for the slowest widget. So each widget gets its own boundary, for loading and for errors. The frame of the page is there at once, and the important numbers come first. If a widget fails, seven others still work.\n\nThen I look for questions that are asked twice, because two widgets need the same thing. A cache for server data shares the answer. Only if many trips are left and people are far away do I talk about a BFF.',
    },
    {
      level: 'Advanced',
      q: 'Somebody suggests to move everything to GraphQL. What do you ask before you say yes or no?',
      a: 'I ask which problem it should solve. If several apps need different fields of the same things, and the teams wait for each other because of every new field, GraphQL can really help. If one web app makes too many trips, a BFF does the same with much less.\n\nThen I ask who pays. Caches of the web work with addresses, and most GraphQL questions go to one address with POST. Somebody has to limit expensive questions, check rights for each field, and prevent that one question becomes a hundred at the database. Errors can come with status 200, so our monitoring has to learn that.\n\nIf it still makes sense, I would try it with one screen that hurts, next to the old API, and measure: trips, kB, and how long a new field takes. After that we decide with numbers.',
    },
  ],
  videos: ['9EHTOPvmC0Y', 'jWGSVN_4atk'],
  sources: [
    ['MDN: Connection management in HTTP/1.x', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Connection_management_in_HTTP_1.x'],
    ['GraphQL: Performance', 'https://graphql.org/learn/performance/'],
    ['React: Suspense', 'https://react.dev/reference/react/Suspense'],
  ],
} satisfies ConceptBrief
