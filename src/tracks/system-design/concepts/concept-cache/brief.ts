import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 5,
  roles: ['frontend'],
  setting: 'The new page is online, and it is perfect. Then customers write that everything stands on the left. In the office, nobody can see it.',
  difficulty: 'Intermediate',
  concepts: ['HTTP caching', 'CDN', 'Cache-Control and ETag'],
  plan: {
    label: 'The browser asks the CDN whether its page is still right. The CDN seldom asks your server. A new version goes to the server, and tells the CDN to drop the old page. Files with a fingerprint stay in the browser for a year.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'files', label: 'style.7f2c.css', x: 0, y: 24, w: 156, colour: 'violet' },
      { id: 'browser', label: 'Browser', x: 0, y: 154, w: 156, colour: 'pink' },
      { id: 'cdn', label: 'CDN', x: 270, y: 154, w: 110, colour: 'green' },
      { id: 'server', label: 'Your server', x: 500, y: 154, w: 140, colour: 'yellow' },
      { id: 'version', label: 'A new version', x: 500, y: 284, w: 140, colour: 'blue' },
    ],
    wires: [
      ['browser', 'files', 'for a year'],
      ['browser', 'cdn', 'still right?'],
      ['cdn', 'server', 'seldom'],
      ['version', 'server'],
      ['version', 'cdn', 'drop the page'],
    ],
    notes: [
      { text: 'never changes: a new version has a new name', x: 172, y: 60 },
      { text: 'nobody can tell a browser: drop it', x: 0, y: 250 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What is the difference between `no-cache`, `no-store` and `max-age=600`?',
      a: 'With `max-age=600`, a browser uses its copy for ten minutes and asks nobody. With `no-cache`, it also keeps a copy, but it asks before each use whether it is still right. Usually the answer is a 304, which has no content. With `no-store`, nobody may keep it at all, so it travels completely every time.\n\nThe name `no-cache` leads many people astray. For HTML it is usually what I want: always right, and still cheap. I take `no-store` for things that should not lie around on a computer that others use, too.',
    },
    {
      level: 'Senior',
      q: 'Some customers see a broken page after a release, for days. How do you help them today, and how do you prevent it?',
      a: 'They have an old file under a name that we still use, and their browser may keep it. I cannot reach into their browsers. But their browser asks for the HTML, so I can change the address in it: `style.css?v=2`, or better a new name. From the next visit on, they get the right file.\n\nThen I make it impossible. The build writes a fingerprint into each name, and these files may be kept for a year. The HTML is never kept without asking. The old files stay online for some days, because somebody may still have the old page open.\n\nI also check the rule itself after each release: a small test asks for the page and looks at the headers of everything that it names. A header that somebody changed at the CDN is easy to miss, and expensive.',
    },
    {
      level: 'Advanced',
      q: 'The team wants to keep pages of people who are signed in at the CDN, too, because they are slow. What do you say?',
      a: 'First I say what can go wrong: somebody sees the account of somebody else. It needs only one rule at the CDN that ignores cookies. So the default for everything behind a login is `private`, and shared copies need a list of addresses that somebody has approved.\n\nThen I look at what is slow. Often most of the page is the same for everybody: the frame, the product, the texts. This part can be a shared copy, and the few things about the person come from a request of their own, or are put in at the edge.\n\n`Vary: Cookie` does not help. Each person has another cookie, so there is one copy for each of them, and nearly nobody ever finds one.\n\nAnd I would test it with two accounts and the same address, automatically. If it ever happens, we drop everything at the CDN first and ask questions later.',
    },
  ],
  videos: ['c5TWBATfNgc', 'XSVkWiW-t4k'],
  sources: [
    ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
    ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
    ['Vite: Building for production', 'https://vite.dev/guide/build'],
  ],
} satisfies ConceptBrief
