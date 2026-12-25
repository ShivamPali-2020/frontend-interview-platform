import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 2,
  title: 'The filter that got lost on the way',
  setting: 'Meera sends a school the vegetarian menu. The school opens it and sees butter chicken.',
  minutes: 18,
  concepts: ['Loaders', 'Search parameters', 'Route actions', 'Request waterfalls'],
  story: [
    'A school in Pune wants to order for 200 children, all of them vegetarian. Meera opens the menu, ticks "Only vegetarian", copies the address and sends it. Ten minutes later the headteacher is on the phone, and is not amused.',
    'While you look for the reason, you notice a second thing. The page needs almost a second and a half. First it says "Loading the city…", then "Loading the menu…". On the server, each of the two answers takes only 0.7 seconds.',
    'Nobody has made a mistake, really. Each component does what chapter [[races]] taught it. Together they are slow and forgetful.',
  ],
  observe: [
    'Press "Reload" and read the console. When does the app ask for the dishes?',
    'Tick "Only vegetarian" and look at the address.',
    'Press "Reload" again. Where is the filter?',
  ],
  predict: {
    question: 'The dishes do not need any information about the city. Why does the app still wait for the city before it asks for them?',
    options: [
      'A browser sends only one request at a time.',
      '`Menu` asks when it is drawn, and it is not drawn before the city is there.',
      'The effects run in the wrong order.',
    ],
    answer: 1,
    why: '`CityLayout` returns early while it is loading, so `Menu` does not exist yet. Its effect cannot run. Data that is tied to drawing waits for everything that is above it in the tree.',
  },
  discovery: [
    'Two symptoms, one question: what does the address know? It knows the city. It could know the filter as well. Together that is everything you need to load this page, and you have it at the moment of the click.',
    'So the loading should not belong to the component, but to the route. The router compares the address with the list, finds the frame and the page, and calls both loaders at once.',
    { code: `{\n  path: '/:city',\n  loader: ({ params }) => fetchCity(params.city),\n  Component: CityLayout,\n  children: [\n    { index: true, loader: ({ params }) => fetchDishes(params.city), Component: Menu },\n  ],\n}` },
    'The components become smaller. They no longer know the word "loading", because they are drawn when the data is there.',
    { code: `const dishes = useLoaderData()\nconst [params, setParams] = useSearchParams()\nconst onlyVeg = params.get('diet') === 'veg'` },
    'And the filter? Ask the question from chapter [[state-tools]]: if I send this page to somebody, what should they see? The filter is part of the answer, so it goes into the address. The checkbox does not remember anything. It reads the address, and writes to it.',
  ],
  visual: {
    kind: 'timeline',
    unit: 'ms',
    runs: [
      { label: 'Data in effects', note: 'You click at 0. The menu cannot ask before it is drawn, and it is not drawn before the city is there. Two answers of 700 ms become 1400 ms.', bars: [['city', 0, 700], ['dishes', 700, 1400, 'bad'], ['page complete', 1400, 2400, 'good']] },
      { label: 'Loaders', note: 'The router reads the address, finds both routes and asks both questions at once. The page is complete after the slowest answer.', bars: [['city', 0, 700], ['dishes', 0, 700], ['page complete', 700, 2400, 'good']] },
      { label: 'One part is slow', note: 'The reviews take long, and nobody came for them. Their loader returns the promise without waiting for it. The page appears, and the reviews follow inside a `Suspense`.', bars: [['city', 0, 700], ['dishes', 0, 700], ['page usable', 700, 2400, 'good'], ['reviews', 0, 1900], ['reviews visible', 1900, 2400, 'good']] },
    ],
  },
  challenge: 'Load the city and the dishes with a `loader` on each route, so that both requests start at once. Keep the filter in the address as `?diet=veg`, so that it survives Reload. Without the filter, the address has no `diet`. `Browser.tsx` already starts a router with your `routes`.',
  fix: [
    'Two states, two effects and two loading texts are gone. What remains reads like a description of the page.',
    '`HydrateFallback` appears during the very first load. Later the old page stays until the new one is ready, so it is not needed.',
    'Without a filter, the address is `/pune` and not `/pune?diet=all`. Leave out what is normal, and the addresses stay short.',
    'One thing is not nice yet. Tick the checkbox slowly, and watch it closely. This is the twist.',
  ],
  twist: {
    story: 'After your change, the checkbox reacts more than half a second late. And the console shows that each click asks for the city and the dishes again, although the answers are the same. Why, and what do you do?',
    answer: [
      'The address has changed, so the router runs the loaders again. It cannot know that they do not use the filter. And because the checkbox shows the address, it waits until the new address is valid, which is after the loaders.',
      'Tell the route when its data really depends on the address:',
      { code: `shouldRevalidate: ({ currentParams, nextParams }) => currentParams.city !== nextParams.city` },
      'Be careful, because this also switches off the refresh after an action. In React Router 8 you can decide at the place of the change instead: `setParams({ diet: \'veg\' }, { defaultShouldRevalidate: false })`.',
      'If the server does the filtering, the loader must run. Then show the goal at once: `useNavigation().location` contains the address that is on its way, and the checkbox can read its parameters from there.',
    ],
  },
  practices: {
    do: [
      'Load what a page needs in its loader, and start everything together.',
      'Put filters, sorting, tabs and page numbers into the address.',
      'Show that a click has arrived, with `useNavigation` or the pending state of `NavLink`.',
      'Check every parameter. It is text that a stranger can write.',
    ],
    avoid: [
      'Copying the address into state, and keeping both equal with an effect.',
      'One loader for everything. Give each route what it needs.',
      'Trusting a check in the browser. The server decides who may see what.',
    ],
  },
  review: [
    'Loaders couple the data to a route. That is good for pages. For a widget that appears everywhere, a query cache fits better.',
    'Waiting for the loader is a decision about design: a complete page a little later, or a frame at once and content that arrives in parts. Decide this for each page.',
    'Code can be a waterfall as well. If the page is loaded with `lazy` and asks for its data only then, you have two rounds. Give only the component to `lazy` and keep the loader on the route object. Then code and data load at the same time.',
    'The framework mode moves loaders to the server, close to the database. The model stays the same, and that is why it is worth learning.',
  ],
  questions: [
    { level: 'Core', q: 'What is a route loader, and what is better than fetching in an effect?', a: 'A function on the route that gets the data when a navigation starts. An effect starts only after the component is drawn, so nested components create a waterfall. Loaders of all matching routes start together, the component gets finished data, and an interrupted navigation is cancelled.' },
    { level: 'Core', q: 'How do you keep a filter in the URL with React Router?', a: 'With `useSearchParams`. I read the value from the parameters and do not copy it into state. When it changes, I set the parameters and keep the others. I leave out default values, check what I read, and replace the history entry while somebody types.' },
    { level: 'Core', q: 'What happens after a route action has finished?', a: 'The router runs the loaders of the page again, so the screen shows the new data without extra code. It skips this if the action answered with an error status such as 400. The result of the action is available in `useActionData`. If the action returns a `redirect`, the router goes there instead.' },
    { level: 'Senior', q: 'How do you protect routes that need a login? What does this not protect?', a: 'In middleware or a loader, before any data is loaded: without a session it throws a redirect to the login, with the wanted address as a parameter. When I return there, I accept only addresses of my own site. All of this only guides the visitor. The code is in the browser and can be changed, so the server must check every request.' },
    { level: 'Senior', q: 'When do you use `useFetcher` instead of `<Form>`?', a: 'When the page should not change. `<Form>` is a navigation: it has one global state and adds an entry to the history. A fetcher has its own state, so many can run at once, such as a heart or a quantity in each row. Both run the action, and both lead to revalidation.' },
    { level: 'Senior', q: 'Do route loaders replace a query library such as TanStack Query?', a: 'They solve different problems. The loader decides when to load: early, at the click. The library decides how long an answer stays valid, shares it between pages and refreshes it. For simple apps the loader is enough. In larger ones the loader calls `ensureQueryData`, and the component uses `useQuery`, so I get the early start and the cache.' },
  ],
  practice: ['latest-only', 'react-table', 'token-refresh'],
  docs: ['https://reactrouter.com/start/data/data-loading', 'https://reactrouter.com/start/data/actions', 'https://reactrouter.com/start/data/route-object', 'https://reactrouter.com/how-to/error-boundary'],
} satisfies ChapterBrief
