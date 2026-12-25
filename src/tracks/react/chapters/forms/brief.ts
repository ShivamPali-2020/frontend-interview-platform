import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 2,
  order: 3,
  title: 'The form that shouts first',
  setting: 'Half of all customers leave at checkout. The form calls them wrong before they have typed a letter.',
  minutes: 16,
  concepts: ['Controlled inputs', 'Validation', 'Accessible errors', 'FormData'],
  story: [
    'The checkout asks for a phone number and a pincode. Kabir added validation, and it is strict and correct.',
    'The numbers are bad: half the people who open the checkout leave. Zoya visits a customer and watches. The page opens, and everything is already red. "Did I do something wrong?"',
    'Another customer uses a screen reader. The button does nothing, and no voice says why.',
  ],
  observe: [
    'Look at the form before you type anything.',
    'Type one digit in the phone field. It still shouts.',
    'Press "Place order" with empty fields. Where is the focus? What would you hear with your eyes closed?',
  ],
  predict: {
    question: 'The errors are correct, but the timing is wrong. What state is missing?',
    options: [
      'A state for each error message.',
      'A state that remembers which fields the person has already visited.',
      'A state that counts key presses.',
    ],
    answer: 1,
    why: 'Whether a value is valid can be calculated from the value. What cannot be calculated is whether the person is finished with the field. That is a new fact, so it is state.',
  },
  discovery: [
    'In a controlled input, React state holds the text. The input shows `value`, and `onChange` reports every keystroke. The state is the truth, and the input is only its display.',
    { code: `<input\n  value={values.phone}\n  onChange={(e) => setValues({ ...values, phone: e.target.value })}\n/>` },
    'Errors are derived, exactly like the total in chapter [[derived]]. One function takes the values and returns the errors. Never store them.',
    'Then comes the human part. Good forms behave like a polite waiter. They do not correct you while you are still speaking. They wait until you finish the sentence (`onBlur`), and help you at once while you repair a mistake.',
    'So show an error when the field was visited or when the person tried to submit. Three attributes make it work for everybody:',
    { code: `<input\n  aria-invalid={!!error}\n  aria-describedby="phone-error"\n/>\n<span id="phone-error" className="error">{error}</span>` },
    'On a failed submit, move the focus to the first wrong field. A screen reader then reads the label and the error, and everyone else lands where the work is.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Stored: values', 'Stored: visited', 'Calculated: errors', 'Shown'],
    frames: [
      { note: 'The page opens. There are errors, but nobody has visited a field, so nothing is shown.', at: [['phone: ""'], [], ['phone: needs 10 digits'], ['+calm form']] },
      { note: 'The person is typing. Not finished, so still quiet.', at: [['phone: "98"'], [], ['phone: needs 10 digits'], ['+still calm']] },
      { note: 'They leave the field too early. Now it is fair to speak.', at: [['phone: "98"'], ['phone visited'], ['phone: needs 10 digits'], ['!error under phone']] },
      { note: 'They come back and fix it. The error is calculated from the value, so it goes away with the last digit.', at: [['phone: "9876543210"'], ['phone visited'], [], ['+calm again']] },
    ],
  },
  challenge: 'Show an error only after the person leaves the field or tries to submit. Connect each error to its input. On a failed submit, focus the first wrong field.',
  fix: [
    'Two states: `values` and `visited`. The errors come from a plain function, `validate(values)`. It has nothing to do with React, so it is easy to test, and the server can use the same rules.',
    'The submit handler lives on the `form`, not on the button. So Enter works too. `noValidate` switches off the browser bubbles, because you show your own messages.',
  ],
  twist: {
    story: 'The new partner form has 60 fields, and typing feels slow. Every keystroke renders all 60. What are your options?',
    answer: [
      'First, move state down. If each section owns its values, a keystroke renders one section.',
      'Second, let the browser own the text. An uncontrolled input uses `defaultValue`, and you read everything on submit.',
      { code: `function handleSubmit(event: SubmitEvent<HTMLFormElement>) {\n  event.preventDefault()\n  const data = Object.fromEntries(new FormData(event.currentTarget))\n}` },
      'Form libraries such as React Hook Form do the second for you, with validation. Good for large forms, too much for two fields.',
    ],
  },
  practices: {
    do: [
      'Use a real `form`, real `label` elements, and the right `type`, `inputMode` and `autoComplete`.',
      'Calculate errors from values. Store only what the person did.',
      'Keep what was typed when the server answers with an error.',
    ],
    avoid: [
      'Disabling the submit button until everything is valid. People cannot see what is missing.',
      'Errors shown only by colour.',
      'A `value` without `onChange`. The field cannot be edited. Use `defaultValue` or `readOnly`.',
    ],
  },
  review: [
    'Controlled inputs are right when the screen reacts to each keystroke: live search, formatting, dependent fields. If you need the values only on submit, uncontrolled is simpler and faster.',
    'Validation in the browser is help, not security. The server must check again.',
    'Switching between `value={undefined}` and a string turns an uncontrolled input into a controlled one, and React warns. Start with an empty string.',
  ],
  questions: [
    { level: 'Core', q: 'What is the difference between a controlled and an uncontrolled input?', a: 'Controlled: React state holds the value, through `value` and `onChange`. You can react to every keystroke. Uncontrolled: the DOM holds it, you give a `defaultValue` and read it with a ref or `FormData`. Less code and fewer renders, less control.' },
    { level: 'Core', q: 'When should a form show a validation error?', a: 'Not before the person had a chance. I show it when they leave the field, or on submit for all fields. While they fix it I check on each change, so the error disappears at once.' },
    { level: 'Senior', q: 'How do you make form errors accessible?', a: 'A visible label, `aria-invalid` on the field, and `aria-describedby` pointing to the message. On a failed submit I focus the first invalid field or a summary with links. Messages say how to fix the problem, and never depend on colour alone.' },
    { level: 'Senior', q: 'A form with 60 fields is slow while typing. How do you approach it?', a: 'I profile first. Usually one state at the top renders everything. I move state into sections, or make inputs uncontrolled and read them on submit, perhaps with React Hook Form. I also check for slow validation on each keystroke, and memoize heavy sections that do not depend on it.' },
    { level: 'Senior', q: 'Why is a disabled submit button often bad?', a: 'It does not explain what is missing, it cannot be focused, and it may stay disabled because of a bug or browser autofill. I keep it active, and on submit I show the errors and move the focus. I only block a second submit while the first is running.' },
  ],
  practice: ['react-login', 'react-form-builder', 'autosave'],
  docs: ['learn/reacting-to-input-with-state', 'reference/react-dom/components/input'],
} satisfies ChapterBrief
