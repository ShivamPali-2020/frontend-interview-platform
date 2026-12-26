import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 9,
  roles: ['frontend'],
  setting: 'In a lift shaft, a mechanic takes three photos, and the app says “saved”. Outside, two of them are gone. The phone is nearly empty.',
  difficulty: 'Refresher',
  concepts: ['localStorage and IndexedDB', 'cookies', 'storage limits'],
  plan: {
    label: 'The page keeps small settings in localStorage and photos in IndexedDB. The ticket lies in a cookie that no script can read. As soon as there is a network, the photos go to the server.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'page', label: 'Your page', x: 0, y: 154, w: 124, colour: 'pink' },
      { id: 'local', label: 'localStorage', x: 250, y: 24, w: 148, colour: 'yellow' },
      { id: 'idb', label: 'IndexedDB', x: 250, y: 154, w: 148, colour: 'blue' },
      { id: 'cookie', label: 'Cookie', x: 250, y: 284, w: 148 },
      { id: 'server', label: 'Server', x: 530, y: 154, w: 110, colour: 'green' },
    ],
    wires: [
      ['page', 'local', 'the theme'],
      ['page', 'idb', 'photos'],
      ['idb', 'server', 'soon'],
      ['server', 'cookie', 'HttpOnly'],
    ],
    notes: [
      { text: 'text only, about 5 MB', x: 410, y: 60 },
      { text: 'no script can read this one', x: 0, y: 330 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: '`localStorage`, IndexedDB or a cookie? How do you decide?',
      a: 'By size, by who may read it, and by who needs it. `localStorage` is for small settings, such as a theme. It holds about 5 MB of text, blocks the page while it works, and throws an error when it is full.\n\nIndexedDB is for real data: drafts, photos, lists for a time without network. It works in the background and stores files as they are.\n\nA cookie travels with each request to the server. So it has to be tiny, and it is right for one thing above all: the session. With `HttpOnly`, no script can read it, and that is something that the other two cannot offer.',
    },
    {
      level: 'Senior',
      q: 'Your app saves drafts in `localStorage`. Some people write that their drafts disappear. What could be the reasons, and how do you find out?',
      a: 'Several things come to my mind. The place is full, and nobody catches the error. Two tabs are open, and the one that saves last wins. Somebody was in a private window, or cleaned up. In Safari, data that scripts have stored is deleted after seven days of use without a visit. Or the address has changed, for example from `www` to the one without, and that is another storage.\n\nIt can also be us: a release reads the drafts in a new format and throws the old ones away.\n\nTo find out, I count: errors while saving, how old a draft is when somebody opens it, and how often a draft is expected and not there, with browser and version. In the meantime, I show the state honestly, next to the text: saved here, sent, or not saved.\n\nIn the end, a draft that matters belongs to the server, and the browser is only the first place where it lands.',
    },
    {
      level: 'Advanced',
      q: 'The same draft is open in two tabs, and somebody writes in both. What happens, and what do you do about it?',
      a: 'Without a plan, each tab saves its whole version, and the last one wins. The other text is gone, and nobody has seen an error.\n\nThe smallest repair is that the tabs know about each other. With the `storage` event or a `BroadcastChannel`, the second tab hears about each change and shows it, as long as nobody has typed there.\n\nFor real safety, each version gets a number. Before a tab saves, it checks whether the stored number is still the one that it began with. If not, it does not write, and asks: keep this one, or the other one?\n\nOr only one tab may write. With the Web Locks API, one of them holds the lock, and the other says “open in another tab”. That is honest and easy, and for long texts it is often the best answer. Joining both versions by itself is only worth it if several people really write together.',
    },
  ],
  videos: ['MEimgScBTGw'],
  sources: [
    ['MDN: Storage quotas and eviction', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
    ['MDN: The Web Storage API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API'],
    ['MDN: Using HTTP cookies', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies'],
  ],
} satisfies ConceptBrief
