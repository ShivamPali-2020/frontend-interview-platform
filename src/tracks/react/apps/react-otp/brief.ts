import type { AppBrief } from '@/kinds/apps'

export default {
  order: 9,
  title: 'Six boxes, one code',
  setting: 'A bank sends a code with six digits. People copy it, paste it, and exactly one digit arrives.',
  difficulty: 'Refresher',
  minutes: 35,
  concepts: ['focus between fields', 'pasting', 'controlled inputs'],
  locked: ['api.ts'],
  story: [
    'Whoever signs in at your bank gets an SMS with six digits. The design team has drawn six beautiful boxes for them. Every fourth person now calls the hotline instead.',
    'They type a wrong digit and cannot get back to it. They paste the code and see a single 4. Then the code has expired.',
  ],
  problem: 'Six fields have to feel like one. Whatever people do with a code, it ends up in the right boxes.',
  screen: [
    'A `group` with the name `Code`, and in it six fields with the names `Digit 1` to `Digit 6`.',
    '`Checking…` while the bank looks at the code, and `Welcome back` if it was right, both in an element with `role="status"`.',
    '`This code is not right` in an element with `role="alert"`.',
  ],
  requirements: [
    'A field holds one digit, and nothing else. After a digit, the focus is in the next field.',
    'Whoever types into a field that is full replaces its digit.',
    'Backspace empties the field. If the field is empty already, it goes one field back and empties that one.',
    'The arrow keys left and right move between the fields.',
    'A code that is pasted into any field fills all six. Everything in it that is no digit is left out, as in `428-913`.',
    'As soon as all six digits are there, call `verify(code)` from `api.ts`, once. Until the answer, the fields are disabled.',
    'If the code is wrong, show the alert, empty the fields and put the focus into the first one. The alert disappears with the next digit.',
  ],
  constraints: ['Only React.', '`api.ts` cannot be changed. The right code is 428913. Leave `sendCode` alone for now, the twist needs it.'],
  edgeCases: ['Somebody clicks behind a digit and types another one. What stands in the field for a moment?', 'Can a field that is disabled take the focus?'],
  twist: {
    story: 'The hotline is quiet again, until the first people try it on a phone. The keyboard offers the code from the SMS, one tap is enough, and again there is only one digit. Meanwhile, others ask for a new code again and again, and the bank pays for every SMS.',
    requirements: [
      'The first field has `autocomplete="one-time-code"`, and all fields have `inputmode="numeric"`.',
      'A phone puts the whole code into the first field, like somebody who types very fast. It has to end up in all six. So no field may have a `maxlength` that cuts it.',
      'A button `Send a new code` calls `sendCode()`. Then it is disabled for `PAUSE` seconds and counts them down in its name: `Send a new code (30)`, `Send a new code (29)`, and so on.',
      'With a new SMS, the old code is worth nothing. The fields are empty, the focus is in the first one, and an answer about the old code changes nothing any more.',
    ],
  },
  discovery: [
    'The code is one value, and the fields only show it. As soon as every way in (typing, pasting, autofill) ends in the same function, the special cases disappear.',
    'A field without `maxlength` briefly holds two digits. That is an advantage: you see what was there and what is new.',
    'Focus is not state. It moves after React has drawn, because a disabled field cannot take it.',
  ],
  tradeoffs: [
    'One single field with wide letter spacing looks almost the same, and pasting, autofill and screen readers work without any code. Suggest it before you build six.',
    'Sending the code by itself saves a click. Whoever has mistyped the last digit pays with one attempt.',
    'A countdown in the browser is polite, but no protection. The server has to limit the SMS as well.',
  ],
  production: [
    'A lost connection is not a wrong code. Keep the digits and offer to try again.',
    'The WebOTP API reads the SMS without a tap, in Chrome on Android.',
    'Count wrong attempts on the server, and lock the code after a few of them.',
    'Listen to it once with a screen reader. Six fields are six stops.',
  ],
  interview: [
    'Why six fields at all? What would you say to the designer?',
    'Where does the focus go, and at which moment is that allowed?',
    'How would your component work for codes with four digits, or with letters?',
    'What happens if somebody has slow internet and types faster than the page is ready?',
  ],
} satisfies AppBrief
