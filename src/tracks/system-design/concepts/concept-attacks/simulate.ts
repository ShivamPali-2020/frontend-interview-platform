import { simulation, type StageProps } from '@/kinds/designs/simulation'

type Settings = { show: 'text' | 'html'; csp: boolean; hidden: boolean; travels: 'none' | 'lax' | 'strict'; token: boolean }
export type Step = { at: number; name: string; wrong?: string; fine?: string }
/** When each part of the story begins. */
export const [WRITES, OPENS, RUNS, GAME, FORM, FRIEND] = [1, 4, 6, 12, 14, 20]

function evening({ show, csp, hidden, travels, token }: Settings) {
  const runs = show === 'html' && !csp
  const stolen = runs && !hidden
  // The cookie travels with a form of another site only without SameSite. The secret of your form is missing in any case.
  const sent = travels === 'none'
  const forged = sent && !token
  const known = travels !== 'strict'
  const steps: Step[] = [
    { at: WRITES, name: 'Somebody writes a comment with code in it.' },
    { at: OPENS, name: 'Anna is signed in, and reads the comments.' },
    { at: RUNS, name: runs ? 'The comment is a part of the page now, and its code runs.' : show === 'html' ? 'The comment is a part of the page, but the browser does not run its code.' : 'The comment is only text, and looks a bit strange.', ...(stolen ? { wrong: 'her cookie is gone' } : runs ? { wrong: 'it clicks in her name' } : { fine: 'nothing happens' }) },
    { at: GAME, name: 'In another tab, Anna opens a game. It hides a form for your site.' },
    { at: FORM, name: 'The form sends itself: “change the email address”.', ...(forged ? { wrong: 'your server believes it' } : { fine: sent ? 'the secret is missing: refused' : 'no cookie came along: refused' }) },
    { at: FRIEND, name: 'A friend sends Anna a link to your site, and she opens it.', ...(known ? { fine: 'she is signed in' } : { wrong: 'who are you?' }) },
  ]
  return { end: 25, steps, runs, stolen, sent, forged, known }
}
type Run = ReturnType<typeof evening>
export const stepAt = ({ steps }: Run, t: number) => steps.findLast(({ at }) => at <= t)

const it = simulation({
  knobs: {
    show: { label: 'Your page shows comments', value: 'text', options: { text: 'as text', html: 'as HTML' } },
    csp: { label: 'A CSP allows only scripts from your own files', value: false },
    hidden: { label: 'The cookie is HttpOnly', value: false },
    travels: { label: 'The cookie travels', value: 'lax', options: { none: 'with everything (SameSite=None)', lax: 'from your pages, and with links (Lax)', strict: 'only from your pages (Strict)' } },
    token: { label: 'Each form carries a secret from your page', value: false },
  },
  run: (settings) => evening(settings),
  pace: 1.6,
  clock: (t) => (t < GAME ? 'on your site' : t < FRIEND ? 'on another site' : 'a link'),
  meters: [
    { label: 'Stolen sessions', at: ({ stolen }, t) => (stolen && t >= RUNS + 1 ? 1 : 0), limit: { over: 0, what: 'Whoever has the cookie is Anna, on any computer.' } },
    { label: 'Done in her name', at: ({ runs, forged }, t) => (runs && t >= RUNS + 1 ? 1 : 0) + (forged && t >= FORM + 1 ? 1 : 0), limit: { over: 0, what: 'Your server thinks that Anna wanted this.' } },
    { label: 'Has to sign in again', at: ({ known }, t) => (!known && t >= FRIEND ? 1 : 0), show: (n) => (n ? 'yes' : 'no') },
  ],
  goals: {
    steal: {
      task: 'A comment steals Anna’s session.',
      why: 'As HTML, the comment is not a text any more. It is a part of your page, with all the rights of your page. That is XSS.',
      reached: ({ stolen }, t) => stolen && t >= RUNS + 1,
    },
    forge: {
      task: 'Another page changes Anna’s email address. No script has run on your site.',
      why: 'Anna’s browser sent the form, and it added her cookie by itself. The server saw a valid session and nothing else. That is CSRF.',
      reached: ({ forged, runs }, t) => forged && !runs && t >= FORM + 1,
    },
    deep: {
      task: 'Somebody in your team shows comments as HTML again. Still, no attack gets anything, and the link of the friend works as always.',
      why: 'One wall can always fall. Behind it stands the next one: the browser does not run code that is not from your files. And with Lax, the cookie stays at home when another page sends a form.',
      reached: ({ runs, forged, known, end }, t, { show }) => t === end && show === 'html' && !runs && !forged && known,
    },
  },
  moments: () => [{ at: RUNS, name: 'the comment' }, { at: FORM, name: 'the form' }, { at: FRIEND, name: 'the link' }],
  model: 'One evening of one person. Real attacks are quieter. There are also other kinds, such as a foreign package in your own build, and a CSP does not stop that one.',
})
export default it
export type Props = StageProps<typeof it>
