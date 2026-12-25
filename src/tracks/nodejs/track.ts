import type { Track } from '@/lib/registry'

export default {
  title: 'Node.js',
  order: 5,
  roles: ['backend'],
  colour: 'green',
  promise: 'Servers that stay calm when everybody comes at once.',
  doodle: ['M100 10L141 33V79L100 102L59 79V33z', 'M84 47a19 19 0 1 1 -2 17', 'M74 57l7 9l9 -6'],
  soon: [
    'Lessons: how Node runs your code, streams, HTTP and Express, login and safety, and life in production',
    'Problems from real nights on call, such as a payment that must not run twice',
    'A mock interview about Node.js and APIs',
  ],
  resources: [
    { tab: 'learn', title: 'Introduction to Node.js', about: 'The official first steps. Begin here if you only know JavaScript in the browser.', to: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs' },
    { tab: 'learn', title: 'The event loop of Node', about: 'Its phases, its timers, and why nextTick comes before all of them.', to: 'https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick' },
    { tab: 'learn', title: 'How to use streams', about: 'Large files with little memory, and what back pressure is.', to: 'https://nodejs.org/learn/modules/how-to-use-streams' },
    { tab: 'learn', title: 'Routing in Express', about: 'How a request finds its code, from the official guide.', to: 'https://expressjs.com/en/guide/routing/' },
    { tab: 'learn', title: 'Node.js security', about: 'A list from OWASP that is worth reading before the first deployment.', to: 'https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html' },
  ],
} satisfies Track
