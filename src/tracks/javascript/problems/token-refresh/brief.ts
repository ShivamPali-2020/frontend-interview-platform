import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 18,
  title: 'Everyone was logged out at nine',
  setting: 'At nine every morning, access tokens expire. Six requests notice at once, and people are thrown back to the login page.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['authentication', 'shared promises', 'interceptors'],
  exports: ['createClient'],
  story: [
    'Your banking dashboard uses short-lived tokens. When one expires, the server answers 401 and the app should quietly fetch a new one.',
    'Nobody built the quiet part. The first 401 of the day sends people to the login page with a half-finished transfer.',
  ],
  problem: 'An expired token is routine, not an error. The person using the app should never find out it happened.',
  api: `createClient({ request, refresh, token })
// request(path, token) resolves with a response: { status, ... }
// refresh() resolves with a new token
// returns { send(path) }`,
  example: `const { send } = createClient({ request, refresh, token: 'old' })
await send('/accounts')
// request('/accounts', 'old') -> { status: 401 }
// refresh()                   -> 'new'
// request('/accounts', 'new') -> { status: 200 }, returned to the caller`,
  requirements: [
    '`send` calls `request` with the current token and resolves with its response.',
    'On status 401, it calls `refresh`, repeats the request once with the new token, and resolves with that second response.',
    'If the second response is also 401, return it. Never loop.',
    'Later requests use the new token.',
    'Other statuses are returned untouched. If `request` rejects, `send` rejects with the same error.',
  ],
  constraints: ['No libraries.', 'Do not read the expiry time from the token.'],
  edgeCases: ['Where should the current token live?', 'What if the server rejects the new token as well?'],
  twist: {
    story: 'The dashboard loads six panels together, so six requests fail and six refreshes start. The server allows each refresh only once, so five of them fail and end the session. Logging out is now a race.',
    requirements: [
      'Requests that fail together share one `refresh`.',
      'A `send` that starts during a refresh waits for it, then uses the new token.',
      'If a 401 arrives for a token that has already been replaced, repeat the request with the current token without refreshing again.',
      'If `refresh` fails, every `send` waiting for it rejects with that error, and `onLogout()` is called once.',
      'After that, `send` rejects with the same error without calling `request`, until `setToken(token)` provides a new one.',
    ],
  },
  discovery: [
    'Sharing one promise is enough to share one refresh. Everybody waits for the same object, and the first to arrive creates it.',
    'The subtle case is the slow 401 that arrives after the refresh is over. Remembering which token each request used tells you whether the news is old.',
    'This is the same idea as request deduplication in a cache, with the token as the only entry.',
  ],
  tradeoffs: [
    'Refreshing shortly before expiry avoids the failed request but depends on the clock of the device.',
    'Repeating a request is only safe if the server did nothing the first time. A 401 normally guarantees that.',
    'Handling this in one client keeps screens simple. It also hides work, so log how often it happens.',
  ],
  production: [
    'Keep refresh tokens in `HttpOnly` cookies, where scripts cannot read them.',
    'Several tabs refresh independently. Use the Web Locks API or a `BroadcastChannel` to coordinate them.',
    'Save unfinished forms before sending someone to the login page.',
  ],
  interview: [
    'Where would you store tokens in a browser, and what are the risks of each place?',
    'What is refresh token rotation, and why does it make this harder?',
    'What is the difference between 401 and 403?',
    'How would you test the slow 401 case?',
  ],
} satisfies ProblemBrief
