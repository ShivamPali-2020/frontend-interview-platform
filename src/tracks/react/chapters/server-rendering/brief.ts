import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 6,
  order: 4,
  title: 'A blank page with a loading bar',
  setting: 'Google sees an empty page. So does everybody on the 8:40 train.',
  minutes: 18,
  concepts: ['Server rendering', 'Hydration', 'Server Components', 'Streaming'],
  story: [
    'Dabba is fast in the office. On a train, the page is white for five seconds: download the JavaScript, start it, ask the server for dishes, draw. Search engines often do not wait that long.',
    'The team moves to a framework that renders on the server. The first dish now appears after one second. Champagne.',
    'Then a new message fills the logs: "Hydration failed because the server rendered text didn\'t match the client." The page flashes. And some customers press "Add" and nothing happens. The page looks ready, but it is not.',
  ],
  observe: [
    'Press Reset above the code. The lab plays the server: it draws the page to plain HTML, and React starts 1.5 seconds later.',
    'Press "Add" quickly, before React has started. Then press it again after that.',
    'Read the status line at the end. React has thrown something away.',
  ],
  predict: {
    question: 'The page shows the current time. Why does React complain?',
    options: [
      'The server is in another time zone, and React checks the zone.',
      'The server and the browser rendered at different moments and got different texts.',
      'Dates are not allowed in server rendering.',
    ],
    answer: 1,
    why: 'React expects the first render in the browser to give exactly the HTML that is already there. A time, a random number or a check for `window` gives something else.',
  },
  discovery: [
    'With server rendering, the browser first receives finished HTML. People can read at once. Then the JavaScript arrives, and React walks through the existing page and connects its handlers. This is hydration.',
    'Picture a piece of furniture in a shop window. The server delivers it assembled, so you can look at it. Hydration tightens the screws. If the instructions do not fit the furniture, React takes it apart and builds it again.',
    'So the first render in the browser must be the same as on the server. What only the browser knows comes one step later.',
    { code: `const [time, setTime] = useState<string>()\nuseEffect(() => setTime(new Date().toLocaleTimeString()), [])\n\n<p>{time ? \`It is \${time}\` : 'Order before 10:30'}</p>` },
    'Server rendering shows the page earlier, but all the JavaScript is still sent. Server Components go further. They run only on the server, and their code never reaches the browser. They can read the database directly, and they have no state and no handlers.',
    { code: `// Server Component (the default in Next.js)\nexport default async function MenuPage() {\n  const dishes = await db.dishes.today()\n  return dishes.map((dish) => <Dish key={dish.id} dish={dish}><AddButton id={dish.id} /></Dish>)\n}\n\n// AddButton.tsx\n'use client'\nexport function AddButton({ id }: { id: string }) { /* useState, onClick */ }` },
    '`\'use client\'` marks a door: from here on, the code also goes to the browser. Put the doors as far down as possible, at the button and not at the page. What passes through a door as a prop must be plain data, no functions, except server functions.',
    'And streaming: the server does not have to wait for the slowest part. It sends the page at once, with the fallbacks of your `Suspense` boundaries, and sends the slow parts later through the same connection.',
  ],
  visual: {
    kind: 'timeline',
    unit: 's',
    runs: [
      { label: 'Browser only', note: 'Nothing to see until the code is loaded, started, and has asked for data.', bars: [['empty HTML', 0, 0.4], ['load all JavaScript', 0.4, 3], ['ask for dishes', 3, 4], ['can read', 4, 6, 'good'], ['can click', 4, 6, 'good']] },
      { label: 'Server rendering', note: 'Readable after one second. In the gap until the code has started, the page looks ready but does not react.', bars: [['server draws', 0, 1], ['can read', 1, 6, 'good'], ['load all JavaScript', 1, 3.6], ['looks ready, is not', 1, 3.8, 'bad'], ['can click', 3.8, 6, 'good']] },
      { label: 'Server Components', note: 'Only the code for the interactive parts is sent. The gap becomes short. Slow parts follow by streaming.', bars: [['server draws', 0, 0.6], ['can read', 0.6, 6, 'good'], ['load small JavaScript', 0.6, 1.4], ['can click', 1.5, 6, 'good'], ['reviews follow', 1.8, 2.2]] },
    ],
  },
  challenge: 'The first render must be the same on the server and in the browser. The time may appear once React has started. The status line must then say "Hydrated", and "Add" must work.',
  fix: [
    'The first render shows a text that is the same everywhere. After hydration, the effect brings in the time. This is one of the few good reasons to set state in an effect.',
    'If you want it without an effect: `useSyncExternalStore` has a third argument, the value for the server. And for a single text that must differ, there is `suppressHydrationWarning`.',
    'A part that exists only in the browser, such as a saved note, can call `use(browser())` inside a `Suspense`. Then the server sends the fallback, and nobody compares anything.',
  ],
  twist: {
    story: 'A colleague gets the error "useState only works in Client Components" and writes `\'use client\'` at the top of the page. The error is gone. The bundle grows by 400 KB. What happened, and what would you do?',
    answer: [
      'The mark is contagious downwards: everything the page imports now goes to the browser too, including the Markdown library and the date library.',
      'Move the interactive part into its own small file with `\'use client\'`. If a client component must surround server content, pass the content as `children`. It stays on the server, because it is not imported but handed in. Composition again.',
    ],
  },
  practices: {
    do: [
      'Keep client components small and at the edges of the tree.',
      'Draw what does not change on the server, and load what is slow behind `Suspense`.',
      'Treat a hydration error as a bug, not as a warning.',
    ],
    avoid: [
      '`Date.now()`, `Math.random()`, `window` or `localStorage` in the first render.',
      'Secrets in props for client components. They are in the HTML, readable for everyone.',
      '`typeof window !== \'undefined\'` in JSX. It is the classic cause of a mismatch.',
    ],
  },
  review: [
    'Not every app needs this. An internal tool behind a login does well as a browser-only app: simpler to run, cheaper, easier to understand.',
    'Choose per page: built once for the blog, per request for the menu, browser only for the kitchen screen.',
    'Server functions, marked with `\'use server\'`, look like local calls and are public endpoints. Check permissions and input in each one.',
  ],
  questions: [
    { level: 'Core', q: 'What is hydration?', a: 'The server sends finished HTML. In the browser React renders the same components, matches them with the existing DOM and attaches the event handlers instead of creating new elements. The first render must give the same result as on the server.' },
    { level: 'Core', q: 'What is the difference between a Server Component and a Client Component?', a: 'A Server Component runs only on the server, can load data directly, sends no JavaScript, and has no state, effects or handlers. A Client Component is marked with `\'use client\'`, runs in the browser, and is also rendered on the server for the first HTML.' },
    { level: 'Senior', q: 'What causes hydration mismatches, and how do you fix them?', a: 'Values that differ between server and browser: time, locale, random ids, `window`, stored settings, invalid HTML nesting, browser extensions. I render the same first and add the browser value in an effect or with the server snapshot of `useSyncExternalStore`. A part that only the browser can draw calls `use(browser())` inside a Suspense boundary. For ids I use `useId`. For a theme, a small script or a cookie.' },
    { level: 'Senior', q: 'Is server rendering the same as Server Components?', a: 'No. Server rendering turns components into HTML for a fast first view, and their code is still sent for hydration. Server Components are never sent as code. The browser gets their result in a special format. They can also be loaded again later without losing client state. Frameworks combine both.' },
    { level: 'Senior', q: 'How do you choose between static generation, server rendering and browser rendering?', a: 'By who sees what, and how fresh it must be. The same for everyone and rarely changing: static, with revalidation. Personal or fresh and important for search or first view: on the server, with streaming. Behind a login and very interactive: the browser. I decide per route, and look at cost and operations too.' },
  ],
  practice: ['mini-react', 'store', 'cache'],
  docs: ['reference/react-dom/client/hydrateRoot', 'reference/react-dom/browser', 'reference/rsc/server-components', 'reference/rsc/use-client', 'reference/react-dom/server/renderToPipeableStream'],
} satisfies ChapterBrief
