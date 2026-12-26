import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 4,
  roles: ['frontend'],
  setting: 'A shop is a year older, and its start page needs four seconds. Nobody did anything wrong. It was “only 100 kB”, again and again.',
  difficulty: 'Refresher',
  concepts: ['code splitting', 'bundle size', 'performance budget'],
  plan: {
    label: 'The code of the shop goes through a bundler, which makes files with fingerprints. Libraries, start page and chart are apart. The start page loads now, the chart when somebody opens its page, and the chat after a tap.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'code', label: 'Your code', x: 0, y: 24, w: 124, colour: 'yellow' },
      { id: 'packages', label: 'Packages', x: 0, y: 224, w: 124, colour: 'blue' },
      { id: 'bundler', label: 'Bundler', x: 176, y: 124, w: 116 },
      { id: 'libraries', label: 'libraries.js', x: 372, y: 0, w: 130, colour: 'blue' },
      { id: 'start', label: 'start.js', x: 372, y: 94, w: 130, colour: 'yellow' },
      { id: 'sales', label: 'sales.js', x: 372, y: 188, w: 130, colour: 'violet' },
      { id: 'chat', label: 'chat.js', x: 372, y: 282, w: 130, colour: 'pink' },
    ],
    wires: [
      ['code', 'bundler'],
      ['packages', 'bundler'],
      ['bundler', 'libraries'],
      ['bundler', 'start'],
      ['bundler', 'sales', 'import()'],
    ],
    notes: [
      { text: 'now, and it stays', x: 512, y: 36 },
      { text: 'now', x: 512, y: 130 },
      { text: 'at its door', x: 512, y: 224 },
      { text: 'after a tap', x: 512, y: 318 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Why does 100 kB of JavaScript hurt more than a photo of 100 kB?',
      a: 'Both have to travel, and that takes the same time. But then a photo is unpacked and drawn, mostly beside the main thread. JavaScript has to be read, compiled and run, and running it happens on the main thread. While that goes on, nobody can tap or type.\n\nOn a cheap phone, the difference is large, because its processor is several times slower than the one of a laptop. And a page can show its text without the photo. If it is made in the browser, it shows nothing without the script.',
    },
    {
      level: 'Senior',
      q: 'You have cut the code page by page, and now changing between pages feels slow. What do you do?',
      a: 'The wait has moved from the start to the doors. First I look at the waterfall. If the file of the page only then asks for its chart, and the chart for its data, everything comes one after the other. I let the page ask for all of them at once.\n\nThen I load earlier: for the pages that most people open next, as soon as the first one is ready and the network is quiet, or when the pointer comes close to the link. On a connection with `Save-Data` I leave it.\n\nAnd I keep the old page on the screen until the new one is ready, instead of flashing a spinner for 200 ms. In React, that is what a transition is for. If a file is tiny, I put it back, because a trip costs more than its few kB.',
    },
    {
      level: 'Advanced',
      q: 'After a release, some people see an error when they open another page. A reload helps. What happened?',
      a: 'They had the old version open. Its code asks for `sales.3f9a.js`, and after the release, this file does not exist any more. Its new name has another fingerprint, which the old page cannot know.\n\nThree things help. The old files stay on the server for some days after a release. If loading fails anyway, the page notices it and loads itself again, once, and at a moment when nobody loses what they typed. Vite has an event for that, `vite:preloadError`. And the HTML is never kept in a cache without asking, because it is the only file that knows the new names.\n\nI would also count how often it happens, because nobody reports an error that a reload repairs.',
    },
  ],
  videos: ['Dz0Hj8k5qyU', 'c5TWBATfNgc', '9JDlZxR8gVw'],
  sources: [
    ['web.dev: Code splitting', 'https://web.dev/articles/reduce-javascript-payloads-with-code-splitting'],
    ['React: lazy', 'https://react.dev/reference/react/lazy'],
    ['web.dev: Best practices for fonts', 'https://web.dev/articles/font-best-practices'],
    ['Vite: Building for production', 'https://vite.dev/guide/build'],
  ],
} satisfies ConceptBrief
