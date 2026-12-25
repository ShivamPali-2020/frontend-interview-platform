import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 6,
  title: 'Two megabytes before the first dish',
  setting: 'Every customer downloads the finance charts. Two people in the company can open them.',
  minutes: 13,
  concepts: ['Code splitting', 'lazy', 'Loading states'],
  story: [
    'The finance team wanted charts. Someone added a chart library, a date library and an export to Excel. The report page is very good.',
    'Since then, the start page takes six seconds on a cheap phone. Nobody touched the start page.',
    'You open the network tab. One file, 2.1 MB. It contains the whole company: menu, checkout, kitchen, finance. A hungry student in Lucknow downloads the balance sheet before seeing a single dish.',
  ],
  observe: [
    'Look at the console right after the start. Which code was loaded?',
    'Nobody has pressed "Open the report" yet.',
    'Find the line that is responsible. It is at the very top.',
  ],
  predict: {
    question: 'The report is drawn only after a click. Why is its code loaded at the start?',
    options: [
      'Because the browser loads all files of a website.',
      'Because a normal `import` at the top belongs to the file, whether it is used or not.',
      'Because React prepares all components in advance.',
    ],
    answer: 1,
    why: 'The bundler follows every `import … from` and packs it into the same file. The condition in your JSX decides what is drawn, not what is downloaded.',
  },
  discovery: [
    'There is a second form of import. `import(\'./Report\')` is a function call. It runs when you call it and returns a promise. The bundler sees it and makes a separate file, a chunk.',
    { code: `import { lazy, Suspense } from 'react'\n\nconst Report = lazy(() => import('./Report'))\n\n<Suspense fallback={<p>Loading the report…</p>}>\n  <Report />\n</Suspense>` },
    '`lazy` turns this promise into a component. When React wants to draw it for the first time, it starts the download. Until the code is there, the closest `Suspense` shows its fallback.',
    'Think of a restaurant menu. The kitchen does not cook all dishes when you enter. It starts when you order, and brings bread in the meantime.',
    'Where to split? First by page, because people expect a short wait when they change the page. Then heavy things behind a click: charts, editors, maps, dialogs with large libraries.',
  ],
  visual: {
    kind: 'timeline',
    unit: 's',
    runs: [
      { label: 'One bundle', note: 'Everybody waits for everything. The first dish appears after 6 seconds.', bars: [['menu + finance code', 0, 5, 'bad'], ['start the app', 5, 6], ['menu is visible', 6, 9, 'good']] },
      { label: 'Split', note: 'The menu needs only its own code. Those who open the report wait a moment there, with a clear message.', mark: ['opens the report', 5], bars: [['menu code', 0, 1.2], ['start the app', 1.2, 1.6], ['menu is visible', 1.6, 9, 'good'], ['finance code', 5, 7]] },
      { label: 'Split + preload', note: 'The download starts when the pointer reaches the button. By the time of the click, half the wait is over.', mark: ['points at the button', 4], bars: [['menu code', 0, 1.2], ['start the app', 1.2, 1.6], ['menu is visible', 1.6, 9, 'good'], ['finance code', 4, 6]] },
    ],
  },
  challenge: 'The code of the report must load only when someone opens it. While it loads, show a text that contains "Loading".',
  fix: [
    'One import changed its form, and `Suspense` got a place around the report. The network in the lab is slowed down on purpose, so that you see the fallback.',
    'Note where `lazy` is called: at the top of the file, not inside the component. Inside, each render would create a new component type and load again.',
  ],
  twist: {
    story: 'You deploy on Friday at 18:00. A customer has had the page open since noon. They click on "Report" and see a white page. The server has a new chunk with a new name, and the old one is gone. What do you do?',
    answer: [
      'The import fails, `lazy` throws, and without an error boundary the page dies. So put a boundary around it (chapter [[error-boundaries]]), with a button that reloads the page.',
      'Keep the chunks of the last few releases on the server, so that open pages can finish their work.',
      'Never reload automatically without limit. If the chunk is really missing, that is an endless loop.',
    ],
  },
  practices: {
    do: [
      'Split by route first. It gives the most for the least work.',
      'Look at the bundle with an analyzer before and after.',
      'Start loading on hover or focus, or when the page is idle.',
    ],
    avoid: [
      'Splitting small components. A request costs more than two kilobytes.',
      'Lazy loading what is visible at the start. It makes the start slower.',
      'Calling `lazy` inside a component.',
    ],
  },
  review: [
    'Before splitting, ask whether you need the library at all. A 300 KB date library for one format can be replaced by `Intl`.',
    'Set a size budget in CI. Otherwise the bundle grows back, a little every week.',
    '`lazy` expects a default export. For a named one: `import(\'./x\').then((m) => ({ default: m.Report }))`.',
  ],
  questions: [
    { level: 'Core', q: 'What is code splitting, and how do you do it in React?', a: 'Dividing the bundle into chunks that load when needed. With `lazy(() => import(\'./Page\'))` and a `Suspense` boundary for the waiting time. Routers can do it for each route.' },
    { level: 'Core', q: 'What does the `fallback` of `Suspense` show, and for how long?', a: 'What to draw while something inside is not ready, such as lazy code or data read with `use`. React shows it in place of the whole content of the boundary, until everything inside can be drawn.' },
    { level: 'Senior', q: 'How do you find out why a bundle is large, and what do you do about it?', a: 'I use a bundle analyzer and the coverage tab. I look for large or duplicate libraries, imports that prevent tree shaking, and code for other pages. Then I remove or replace, split by route, load heavy features on demand, and set a budget in CI.' },
    { level: 'Senior', q: 'After a deployment some users get "Failed to fetch dynamically imported module". Why, and what is your fix?', a: 'Their open page asks for a chunk with an old hash that no longer exists. I keep old assets for some time, catch the error in a boundary, and offer a reload, automatically at most once. I also make sure that the HTML itself is not cached for long.' },
    { level: 'Senior', q: 'When does lazy loading make an app slower?', a: 'When it splits what is needed at once, because code is discovered late and in sequence. When chunks are tiny. And when nested lazy components create a waterfall. I preload what will surely be needed.' },
  ],
  practice: ['router', 'navigation', 'concurrency'],
  docs: ['reference/react/lazy', 'reference/react-dom/preload'],
} satisfies ChapterBrief
