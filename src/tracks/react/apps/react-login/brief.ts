import type { AppBrief } from '@/kinds/apps'

export default {
  order: 1,
  title: 'The login nobody could finish',
  setting: 'One in five people gives up on your login form. The recordings show them typing the right password.',
  difficulty: 'Refresher',
  minutes: 35,
  concepts: ['controlled inputs', 'form validation', 'accessibility'],
  locked: ['api.ts'],
  story: [
    'You join a health app a week before launch. The login form was written on the first day and never looked at again.',
    'In the recordings, people press Enter and nothing happens. Red errors appear while they are still typing. When the server says no, the whole form goes blank.',
  ],
  problem: 'A form is a conversation. This one interrupts, forgets what you said and never explains what went wrong.',
  screen: [
    'Fields labelled `Email` and `Password`, and a button `Log in`.',
    'Field errors `Enter a valid email` and `Enter your password`. The field has `aria-invalid="true"` and points to its message with `aria-describedby`.',
    'Server errors in an element with `role="alert"`.',
    'After success: the text `Welcome, {name}`.',
  ],
  requirements: [
    'The form can be submitted with the button or by pressing Enter.',
    'A valid login calls `login(email, password)` from `api.ts`, with spaces around the email removed.',
    'An email needs some text, an `@`, and a dot somewhere after it. The password must not be empty.',
    'Errors first appear on submit, not while someone is still typing. With errors, `login` is not called.',
    'Once an error is shown, it disappears as soon as the field is correct.',
    'On success, the form is replaced by the welcome text.',
    'If `login` rejects, show the message of the error. The email stays filled in.',
  ],
  constraints: ['Only React. No form library.', '`api.ts` cannot be changed. Try the password `letmein`.'],
  edgeCases: ['Browsers validate email fields on their own. Does that help you or get in the way?', 'Which of these values need state, and which can be calculated?'],
  twist: {
    story: 'The launch works, but the server log shows double logins from impatient fingers. A blind tester reports that after an error, "nothing happens". And on phones, people mistype passwords they cannot see.',
    requirements: [
      'While waiting, the button is disabled and reads `Logging in…`. Submitting again does not call `login` a second time.',
      'A button switches the password between hidden and visible. It keeps the text and does not submit the form.',
      'After a submit with errors, focus moves to the first field that has one.',
      'After the server refuses, the password is cleared and focused.',
      'The checks look for a button named `Show password` or `Hide password`, and the login button reads `Logging in…` while waiting.',
    ],
  },
  discovery: [
    'The state is small: two values, whether someone has tried to submit, and what the server said. The field errors are calculated from those, so they can never be out of date.',
    'A real `form` element gives you Enter, submit buttons and password managers for free. Click handlers on a button give you none of that.',
    'Moving focus is how a screen says "look here" to someone who cannot see it.',
  ],
  tradeoffs: [
    'Controlled inputs make live validation easy. Uncontrolled inputs with `FormData` need less code and no render for each key.',
    'Form libraries pay off with many fields and nested data. For two fields they are mostly configuration.',
    'React 19 offers `useActionState` and form actions, which track the waiting state for you.',
  ],
  production: [
    'Add `autocomplete="email"` and `autocomplete="current-password"`, and never block pasting.',
    'Do not reveal whether the email or the password was wrong.',
    'Validation in the browser is a courtesy. The server must check everything again.',
  ],
  interview: [
    'Controlled or uncontrolled: how do you decide?',
    'Why are the errors not stored in state here?',
    'How would you validate that an email is not taken, while someone types?',
    'What makes a form accessible?',
  ],
} satisfies AppBrief
