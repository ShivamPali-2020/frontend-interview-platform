import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 11,
  roles: ['frontend'],
  setting: 'Anna has pressed “Sign out everywhere”, and the site has said: done. Two days later, the stranger still reads her messages.',
  difficulty: 'Advanced',
  concepts: ['sessions and JWT', 'refresh tokens', 'OAuth and PKCE'],
  plan: {
    label: 'The browser holds a ticket in a cookie and shows it with each request. The server looks up who that is. Google only tells the server once who somebody is, and after that the server gives out its own ticket.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'browser', label: 'Browser', x: 0, y: 154, w: 120, colour: 'pink' },
      { id: 'server', label: 'Your server', x: 270, y: 154, w: 136, colour: 'yellow' },
      { id: 'store', label: 'Sessions', x: 524, y: 154, w: 116, colour: 'blue' },
      { id: 'google', label: 'Google', x: 270, y: 24, w: 136, colour: 'green' },
    ],
    wires: [
      ['browser', 'google', 'the password'],
      ['google', 'server', 'a code, once'],
      ['browser', 'server', 'the ticket'],
      ['server', 'store', 'who is it?'],
    ],
    notes: [
      { text: 'HttpOnly: no script can read it', x: 0, y: 246 },
      { text: 'delete the entry: signed out', x: 420, y: 246 },
      { text: 'or a signed text: nobody has to look it up,', x: 0, y: 300 },
      { text: 'and nobody can take it back', x: 0, y: 326 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'A session or a JWT? What do you take for a normal web app, and why?',
      a: 'For one web app with its own server, I take a session. The browser gets a random number in an `HttpOnly` cookie, and the server knows who that is. I can end it at any moment, and nothing about the person stands on the ticket.\n\nA JWT is useful when several services have to know somebody without asking a common store. The price is that I cannot take it back before its time is over. So it has to be short, and I need a second token that renews it. That is much more to build.\n\nThe usual reason against sessions is the look into the store with each request. For most apps, that is a millisecond in a cache, and I would measure it before I give up so much for it.',
    },
    {
      level: 'Senior',
      q: 'The access token has run out, and your page sends six requests at once. What happens, and what should happen?',
      a: 'All six come back with a 401. If each of them now renews the token, there are six renewals. With refresh tokens that work only once, the first one wins, and the other five show an old token. For the server that looks like a theft, so it ends everything, and the person is signed out for no reason.\n\nIt should be like this: the first 401 starts one renewal, and everybody else waits for the same promise. After that, all six are sent again with the new token. If the renewal fails, there is one message and one way to the login, and not six.\n\nWith several tabs it is the same problem again. There, a lock helps, or the server accepts the last token for a few more seconds.\n\nAnd a request is repeated only once. Otherwise a wrong clock turns into an endless loop.',
    },
    {
      level: 'Advanced',
      q: 'You have a single-page app that uses the API of another provider with OAuth tokens. Where do the tokens live?',
      a: 'Best not in the browser at all. A small server of our own does the login, keeps the tokens, and gives the browser only a session cookie. All calls go through this server, and it adds the token. If somebody gets code into the page, they can misuse it while it is open, but they cannot carry the token away.\n\nIf there must be no server, the token only lives in memory, and it is short. The refresh token has to change with each use, or be bound to this one client. That is what the current rules for OAuth ask for. `localStorage` is no place for either of them, because every script can read it.\n\nIn both cases I use the code flow with PKCE, and a library that many people use. And I say what is left: against code inside of my page, no place in the browser is really safe. So the work against XSS is a part of the login.',
    },
  ],
  videos: ['VjWl1GqaXTw', '1m5C_7J87Vo'],
  sources: [
    ['OWASP: Session management', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
    ['OWASP: JSON Web Tokens', 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html'],
    ['RFC 9700: Security for OAuth 2.0', 'https://datatracker.ietf.org/doc/html/rfc9700'],
    ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
  ],
} satisfies ConceptBrief
