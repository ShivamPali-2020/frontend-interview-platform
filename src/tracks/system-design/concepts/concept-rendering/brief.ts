import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 2,
  roles: ['frontend'],
  setting: 'Big news breaks, five times as many people come, and a newspaper stands still. Its server is making the same page hundreds of times a second.',
  difficulty: 'Refresher',
  concepts: ['SSR, SSG, ISR and CSR', 'hydration', 'copies in a CDN'],
  plan: {
    label: 'The data goes to a build, to a server, or as data to the browser. The build and the server give their pages to a CDN, which gives copies to everybody. What is about one person goes from the server to this person only.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'data', label: 'Data', x: 0, y: 154, w: 100, colour: 'blue' },
      { id: 'build', label: 'Build', x: 196, y: 24, w: 110, colour: 'yellow' },
      { id: 'server', label: 'Server', x: 196, y: 154, w: 110, colour: 'yellow' },
      { id: 'cdn', label: 'CDN', x: 372, y: 24, w: 100, colour: 'green' },
      { id: 'reader', label: 'Reader', x: 530, y: 154, w: 110, colour: 'pink' },
    ],
    wires: [
      ['data', 'build', 'in advance'],
      ['data', 'server', 'for a visit'],
      ['build', 'cdn', 'all pages'],
      ['server', 'cdn', 'one copy'],
      ['cdn', 'reader', 'to everybody'],
      ['server', 'reader', 'only to you'],
    ],
    notes: [
      { text: 'or: an empty page, a script, and the data later', x: 120, y: 268 },
      { text: 'a new text: drop the copy', x: 372, y: 16 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'A page can be made in a build, on a server for each visit, or in the browser. What does the visitor notice?',
      a: 'From a build, the page is there first, because a copy waits close to the visitor. But it can be old. From a server, it is new, and the visitor waits until the slowest question behind it has an answer. In the browser, it is new as well, but it comes last: first an empty page, then the script, then the data.\n\nThe visitor also notices how it reacts. HTML from a server is on the screen before its script has run, so for a moment there are buttons that do nothing.',
    },
    {
      level: 'Senior',
      q: 'A news site is quick on normal days, and goes down when something big happens. What do you change first?',
      a: 'I look at what is made again for every visit, although everybody sees the same. Usually this is the front page and the article of the hour. I let the CDN keep them for a minute, or for ten seconds, and answer with the old copy while it asks for a new one. Then my server makes a page a few times a minute, whether one person comes or a million.\n\nWhat is personal must not be in this copy. If the name of the reader stands at the top, I take it out and let the browser ask for it. And the copy has to help on bad days, too: with `stale-if-error`, the CDN may go on showing the last good page when my server fails.\n\nThen I test it with five times the visits of our best day, before the next big news does it for me.',
    },
    {
      level: 'Advanced',
      q: 'React warns that the HTML from the server does not match. How do you find the reason, and what are typical ones?',
      a: 'Something was different between the two runs of the same component. I look for what a server cannot know, or knows differently: the time, the time zone, the language, a random number, `window` or `localStorage`, the width of the screen, or data that has changed in between. Browser extensions and invalid HTML, such as a `div` inside of a `p`, can also change the page before React comes.\n\nThe repair depends on it. Data travels with the HTML, so that both runs see the same. Something that only the browser knows is drawn after the first picture, in an effect, in a place that is kept free for it. For a single text such as a time, `suppressHydrationWarning` on this element is honest.\n\nWhat I avoid is to turn off the server for the whole page because of one line.',
    },
  ],
  videos: ['vUYlooUMPj8'],
  sources: [
    ['web.dev: Rendering on the Web', 'https://web.dev/articles/rendering-on-the-web'],
    ['React: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
    ['React: Server Components', 'https://react.dev/reference/rsc/server-components'],
    ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
  ],
} satisfies ConceptBrief
