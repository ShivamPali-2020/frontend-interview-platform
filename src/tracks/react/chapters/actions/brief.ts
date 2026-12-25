import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 35,
  title: 'One lunch, pressed three times',
  setting: 'The button gives no sign of life. So people press it again. And again.',
  minutes: 16,
  concepts: ['Actions', 'useActionState', 'useOptimistic', 'Pending and error states'],
  story: [
    'It is the last month of your first year. Dabba delivers nine thousand lunches a day, and the checkout has one last secret.',
    'On a slow network, "Place order" needs two seconds. The button looks as if nothing had happened. People press it three times and receive three lunches.',
    'And when the server says no, the form says nothing at all. You have written the same three states in every form of this app: pending, error, result. You have forgotten one of them in every second form.',
  ],
  observe: [
    'Type an address, for example "Lane 7", and press "Place order" three times quickly.',
    'Wait, and count the orders.',
    'Type "closed" as the address and send it. The server refuses. What do you see?',
  ],
  predict: {
    question: 'What does this form need to know, which it does not know now?',
    options: [
      'How fast the network is.',
      'That a request is running, and how it ended.',
      'How often the button was pressed.',
    ],
    answer: 1,
    why: 'Every request has a life: it starts, it runs, it ends well or badly. If the form follows this life, the button can wait, and the error can be shown.',
  },
  discovery: [
    'Since React 19, you can give a `form` a function instead of a URL. React calls it with the form data, and knows from start to end that something is running. Such a function is called an action.',
    { code: `const [state, submit, isPending] = useActionState(\n  async (previous: State, form: FormData): Promise<State> => {\n    try {\n      await placeOrder(form.get('address'))\n      return { error: '' }\n    } catch {\n      return { error: 'The kitchen is closed. Nothing was ordered.' }\n    }\n  },\n  { error: '' },\n)\n\n<form action={submit}>\n  <button disabled={isPending}>{isPending ? 'Ordering…' : 'Place order'}</button>\n</form>` },
    '`useActionState` looks like a reducer that is allowed to wait. It gets the previous state and the form, and returns the next state. In return, you get the state, the function for the form, and `isPending`.',
    'It is like a good waiter: takes the order, says "one moment", and comes back either with food or with an explanation. Never does the waiter simply leave.',
    'If an answer is almost certain, you can show the result at once. `useOptimistic` holds a preliminary value while the action runs, and drops it by itself at the end, whether it went well or not.',
    { code: `const [shown, addShown] = useOptimistic(orders, (all, address: string) => [...all, \`\${address} (sending)\`])` },
    'A button deep inside a form can ask with `useFormStatus` whether the form is being sent. So a `SubmitButton` of your design system works in every form, without props.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Form', 'Button', 'Server'],
    frames: [
      { note: 'You press "Place order". The action starts, and React knows it.', at: [['address: Lane 7'], ['Ordering…'], ['order arrives']] },
      { note: 'The second and third press meet a button that is waiting.', at: [['address: Lane 7'], ['Ordering… (disabled)'], ['+still one order']] },
      { note: 'It went well. The action returns the new state, and React clears the form.', at: [['empty again'], ['Place order'], ['+one lunch']] },
      { note: 'Or it did not. The action returns an error, and the form explains.', at: [['!The kitchen is closed', '+address: Lane 7 (kept)'], ['Place order'], ['refused']] },
    ],
  },
  challenge: 'Pressing three times must place one order. After a refusal, show an error with `role="alert"`, and keep the address that was typed. You can use `useActionState`, or your own states.',
  fix: [
    'One hook replaced three states, and none of them can be forgotten: the types demand that the action returns a complete state in each case.',
    'One detail costs everybody an hour: after an action, React resets the form, also after an error that you returned. So the address goes back into the state, and the input gets it as `defaultValue`.',
  ],
  twist: {
    story: 'One order in ten thousand is still double. The button was disabled correctly. The customer was in a tunnel, the request had arrived, the answer had not, and the customer sent it again. What now?',
    answer: [
      'The browser can never be sure whether the server has received something. A disabled button is a comfort, not a guarantee.',
      'Create a key for the order when the form is opened, and send it along. If the server sees the same key twice, it returns the first order again. This is an idempotency key, and it is the real solution to the problem.',
    ],
  },
  practices: {
    do: [
      'Show within a tenth of a second that something is happening.',
      'Return expected errors as state. Let unexpected ones go to the error boundary.',
      'Keep what was typed.',
    ],
    avoid: [
      'Optimistic success for payments and other things that people rely on.',
      'A spinner without a text for screen readers.',
      'Relying on a disabled button to protect your data.',
    ],
  },
  review: [
    'Actions are transitions. The page stays usable, and React waits for new data before it shows the result.',
    'With a framework, the same action can run on the server, and the form works even before the JavaScript has loaded.',
    'For large forms with validation in each field, a form library is still useful. Actions handle sending, not every keystroke.',
  ],
  questions: [
    { level: 'Core', q: 'What does `useActionState` do?', a: 'It connects an async function with state. The function gets the previous state and the form data, and returns the next state. The hook gives back the state, a function for the `action` of the form, and whether it is pending.' },
    { level: 'Core', q: 'How do you prevent a form from being submitted twice?', a: 'In the browser I disable the button while the request is running and show that it is working. That is not enough, because of retries and lost answers. The server must recognise repeated orders, for example by an idempotency key.' },
    { level: 'Senior', q: 'How does `useOptimistic` work, and when do you avoid it?', a: 'It shows a preliminary value while an action is pending. When the action ends, React shows the real state again, so an error rolls back by itself. I avoid it when failure is likely or serious, such as payments, or when the real result cannot be predicted.' },
    { level: 'Senior', q: 'What is the difference between an expected and an unexpected error in an action?', a: 'Expected errors belong to the business: sold out, wrong code. I return them as state and show them next to the form. Unexpected ones, such as a bug or a dead server, I throw, so that the error boundary shows them and they are reported.' },
    { level: 'Senior', q: 'What happens if a user submits a `useActionState` form several times while the first action is still running?', a: 'React queues the calls and runs them one after the other, because each needs the previous state. If one of them throws, the waiting ones are cancelled and the error boundary is shown, so I return expected errors as state. If only one should run, I disable the button or check inside the action, and make the server idempotent.' },
  ],
  practice: ['optimistic', 'react-login', 'retry'],
  docs: ['reference/react/useActionState', 'reference/react/useOptimistic', 'reference/react-dom/hooks/useFormStatus', 'reference/react-dom/components/form'],
} satisfies ChapterBrief
