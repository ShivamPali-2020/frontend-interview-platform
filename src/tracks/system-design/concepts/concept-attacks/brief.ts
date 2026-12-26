import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 10,
  roles: ['frontend'],
  setting: 'Under a recipe stands a comment that looks like a broken picture. Since then, an account is used from another continent.',
  difficulty: 'Intermediate',
  concepts: ['XSS', 'CSRF and SameSite', 'Content Security Policy'],
  plan: {
    label: 'Two ways to the server. A comment with code gets into your page and speaks from there. Another page sends a form, and the browser would add the cookie. A CSP stands in the first way, SameSite and a token in the second one.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'comment', label: 'A comment', x: 0, y: 24, w: 126, colour: 'orange' },
      { id: 'page', label: 'Your page', x: 256, y: 24, w: 126, colour: 'yellow' },
      { id: 'game', label: 'Another page', x: 0, y: 224, w: 146, colour: 'violet' },
      { id: 'server', label: 'Your server', x: 500, y: 124, w: 140, colour: 'green' },
    ],
    wires: [
      ['comment', 'page', 'XSS'],
      ['page', 'server', 'in her name'],
      ['game', 'server', 'CSRF: a form'],
    ],
    notes: [
      { text: 'walls: show it as text, a CSP', x: 140, y: 116 },
      { text: 'walls: SameSite, a token in each form', x: 200, y: 310 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What is the difference between XSS and CSRF?',
      a: 'With XSS, the attacker’s code runs inside of my page. It can read what is on the page, call my API and click in the name of the person. The reason is that I have treated a text as HTML or as code.\n\nWith CSRF, no foreign code runs on my site. Another page makes the browser send a request to me, and the browser adds the cookie by itself. The attacker cannot read the answer, but the request has done its work.\n\nSo the walls are different, too. Against XSS: show text as text, and a CSP behind it. Against CSRF: `SameSite` cookies, and a token in everything that changes something. If I have XSS, the walls against CSRF do not help any more.',
    },
    {
      level: 'Senior',
      q: 'The marketing team wants to write HTML for the start page in a tool, with videos and small widgets of other companies. How do you make that safe?',
      a: 'First I ask what they really need. Often it is five blocks: a headline, a photo, a video, a button, a quote. Then the tool offers these blocks, and nobody writes HTML at all.\n\nIf it has to be HTML, I treat it like a comment from a stranger, because one stolen password in marketing would be enough. It is cleaned with an allow list each time before it is shown.\n\nWidgets of other companies go into an `iframe` with `sandbox`, from another origin. There they may do what they like, and cannot reach my page.\n\nAnd the CSP lists the few addresses that we have approved. If something new is needed, it is one line and one review, and not a surprise.',
    },
    {
      level: 'Advanced',
      q: 'A package that your app uses has been hacked, and the new version is in your build. What can it do, and what would have helped?',
      a: 'It runs as my own code. A CSP that allows my own files does not stop it, because it is in my own files. It can read the page, `localStorage` and everything that people type, and call my API as them. An HttpOnly cookie it cannot read, but while the page is open, it does not need to.\n\nBefore: fewer packages, a lock file, no install scripts, and no new versions on their first day, because many of these cases are found quickly. The build has no secrets that it does not need.\n\nIn the browser, `connect-src` in the CSP limits where data can be sent. That is not perfect, but it makes it harder, and the reports tell me that somebody tries.\n\nAfterwards: back to the last good build at once, end all sessions if tickets could have been read, find out from when until when it was online, and tell the people who are affected. This plan should exist before we need it.',
    },
  ],
  videos: ['kWyO6-OzaHg', 'JfZ0pUgK-sQ', 'CH8D6f9_u6I'],
  sources: [
    ['OWASP: Cross-site scripting prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],
    ['OWASP: CSRF prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html'],
    ['OWASP: Content Security Policy', 'https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html'],
    ['MDN: innerHTML', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML'],
  ],
} satisfies ConceptBrief
