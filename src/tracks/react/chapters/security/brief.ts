import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 4,
  order: 9,
  title: 'Closed today, says a customer',
  setting: 'The website says that the kitchen is closed. The kitchen is not closed.',
  minutes: 18,
  concepts: ['XSS', 'dangerouslySetInnerHTML', 'Sanitizing', 'Content Security Policy'],
  story: [
    'Customers can write reviews now. It was a small job for a Friday afternoon, with one nice extra: words between stars become bold, as in "*very* good".',
    'On Tuesday at ten, the orders stop. All of them. The website says: "Closed today. Please order somewhere else." In the kitchen, forty people are cooking, and nobody has written that.',
    'The database is fine. The server is fine. The last change is four days old. Then Zoya scrolls down to the reviews, and stops at the newest one.',
  ],
  observe: [
    'Look at the line under the name, and find the text for it in `App.tsx`. They do not say the same.',
    'Open `reviews.ts`. One of the reviews is not only a review.',
    'Find the line that turned a text into a program.',
  ],
  predict: {
    question: 'React escapes texts. Why did this one get through?',
    options: [
      'React only escapes `<script>`, and this is a picture.',
      'The text goes around JSX: `dangerouslySetInnerHTML` lets the browser parse it as HTML.',
      'The review was stored in the database before React could check it.',
    ],
    answer: 1,
    why: 'React escapes everything in curly braces, whatever it is. But here the text was never in curly braces. Somebody wanted bold words, and took the only property that lets HTML through.',
  },
  discovery: [
    'The function for the bold words builds a text with `<b>` in it. So that `<b>` works, the whole text has to be parsed as HTML. And with it, everything that the customer has written.',
    'The picture does not exist, so its `onerror` runs. It looks for the line at the top, and writes something else into it. React does not notice, because it trusts its own notes. You know that from chapter [[internals]].',
    'It was only a bad joke by somebody. The same three lines could have read the addresses of all customers who are signed in.',
    'And the idea "then we remove `<img`" does not help. There are `<svg onload>`, `<b onclick>`, `<a href="javascript:…">`, and hundreds more.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['The text of a stranger', 'Your page', 'What it does'],
    frames: [
      { note: 'Somebody writes a review. It is a text like any other, stored in the database.', at: [['Great! <img onerror=…>'], [], []] },
      { note: '`{review}` in JSX: React makes a **piece of text** out of it. The strange letters can be read, and nothing happens.', at: [[], ['+Great! <img onerror=…>'], ['nothing']] },
      { note: 'The same text with `dangerouslySetInnerHTML`: the browser **parses** it. There is no text any more, but elements.', at: [[], ['Great!', '!img with onerror'], []] },
      { note: 'The picture cannot be loaded, so its program runs, with all rights of the person who looks at the page.', at: [[], ['Great!', 'img with onerror'], ['!reads and changes everything']] },
      { note: 'With a strict Content Security Policy, the browser refuses to run it. The mistake is still there, but it costs you nothing.', at: [[], ['Great!', 'img with onerror'], ['+refused by the CSP']] },
    ],
  },
  challenge: 'Reviews must show exactly what people have written, letter by letter, only that `*words*` between stars are bold and the stars disappear. Whatever somebody writes, it must never become more than text. You do not need a library.',
  fix: [
    'The text is cut into pieces at the stars. Every second piece was between two of them, and gets a `<b>`. All pieces go through JSX, so React escapes them:',
    { code: `const formatted = (text: string) =>\n  text.split(/\\*(.+?)\\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))` },
    'The difference is small and decisive. Before, you wrote HTML and hoped that the rest was harmless. Now **you** create the elements, and the text of the customer can only be inside of them.',
    'The strange review now shows what it is. You can read every letter of it, and nothing happens.',
  ],
  twist: {
    story: 'Marketing wants more: headings, pictures and links, from an editor that produces HTML. "And please no stars, that is not professional." How do you do this?',
    answer: [
      'Now you need real HTML, so it has to be cleaned, with a library and a list of what is allowed:',
      { code: `DOMPurify.sanitize(html, {\n  ALLOWED_TAGS: ['h2', 'h3', 'p', 'b', 'a', 'img', 'ul', 'li'],\n  ALLOWED_ATTR: ['href', 'src', 'alt'],\n})` },
      'Clean it when you **show** it, close to `dangerouslySetInnerHTML`, best in one single component. Then nobody can forget it, and when the library gets an update, old articles are safe, too.',
      'And add a CSP. The library may have a mistake one day, or somebody uses the property without it.',
      'A last question for Marketing: who may use this editor? If it is three colleagues, the risk is small. If it is all customers, stay with the stars.',
    ],
  },
  practices: {
    do: [
      'Build elements from a text, instead of HTML.',
      'Keep `dangerouslySetInnerHTML` in one component that cleans, and forbid it everywhere else with a lint rule.',
      'Check addresses from people: only `https:`, and `mailto:` if you want.',
      'Ask at every review: who can write into this value?',
    ],
    avoid: [
      'Your own filter with `replace`.',
      'Secrets in the code of the browser, also in environment variables.',
      'Believing that a hidden button protects something.',
      'Spreading an object from a server into an element.',
    ],
  },
  review: [
    'There is a lint rule for this: `react/no-danger`. An exception then needs a comment, and somebody who reads it.',
    'Write down who gets a message when a security update appears, and how fast it goes online. Practise it once with a harmless one.',
    'The kitchen lost a morning. A sum such as "orders in the last ten minutes" with an alarm would have told you after ten minutes.',
  ],
  questions: [
    { level: 'Core', q: 'What is XSS, and how does React protect you from it?', a: 'Cross-site scripting: a text from a stranger runs as a program in my page, with the rights of the person who is signed in. React treats everything in curly braces as text and never parses it as HTML. Since version 19 it also blocks addresses that begin with `javascript:`.' },
    { level: 'Senior', q: 'Where can XSS still get into a React app?', a: 'Where text goes around JSX: `dangerouslySetInnerHTML`, `innerHTML` through a ref or a library, `srcDoc`, an object from outside that is spread into an element, and data that the server writes into a script tag without escaping. I search for these places, allow them in one component only, and add a CSP.' },
    { level: 'Senior', q: 'Where do you keep the login: in `localStorage` or in a cookie?', a: 'In a cookie with `HttpOnly`, `Secure` and `SameSite`. A script cannot read it, so XSS cannot carry it away. The other side is that the browser sends cookies by itself, so I have to think about CSRF. `SameSite` and a check of the origin help. With XSS, both are in danger while the page is open.' },
    { level: 'Senior', q: 'You show the delete button only to admins. Is that enough?', a: 'No. That is only good for the design. Everybody can call the address of the server without my page, or change the state in the browser. The server must check at every request who is asking and whether this person may do it. The same is true for Server Functions.' },
    { level: 'Senior', q: 'What does a Content Security Policy do, if the code is already safe?', a: 'It is for the day when the code is not. The server lists where scripts may come from, and the browser refuses everything else, also handlers inside of HTML. So a mistake often stays without damage. I begin with `Content-Security-Policy-Report-Only`, look at the reports, and then switch it on.' },
    { level: 'Senior', q: 'Why can a piece of JSON from your server not pretend to be a React element?', a: 'Real elements have a field `$$typeof` with a `Symbol`, and JSON cannot contain symbols. If somebody stores an object that looks like an element, React refuses to render it: "Objects are not valid as a React child". It does not help if I spread the object into the props of an element.' },
  ],
  practice: ['translator', 'token-refresh', 'react-login'],
  docs: ['reference/react-dom/components/common#dangerously-setting-the-inner-html', 'reference/rsc/server-functions', 'reference/rsc/use-server'],
} satisfies ChapterBrief
