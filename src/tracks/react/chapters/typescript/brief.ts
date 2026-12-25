import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 31,
  title: 'Rider undefined is on the way',
  setting: 'The order was cancelled. A rider called "undefined" is bringing it anyway.',
  minutes: 15,
  concepts: ['Discriminated unions', 'Typing props', 'Generic components'],
  story: [
    'Customers can follow their order now. The type was written in one minute: a `status`, and some optional fields, because "not every order has a rider".',
    'TypeScript is happy, and every file is green. On the first evening, support gets a screenshot: "Rider undefined is on the way."',
    'Another customer sees "Cancelled" and below it "Delivered at 12:40". Nobody wrote a wrong type. The type just allowed everything.',
  ],
  observe: [
    'Read the three orders in the preview.',
    'Look at the type `Order` at the top of the code. Which combinations does it allow?',
    'The lab does not check types. In your editor, this file would show no error. That is the problem.',
  ],
  predict: {
    question: 'All the optional fields have a `?`. What does the type say to the reader?',
    options: [
      '"A picked-up order has a rider, a cancelled one has a reason."',
      '"Everything may be missing, at any time. Good luck."',
      '"These fields are filled in later."',
    ],
    answer: 1,
    why: 'The rule "only a picked-up order has a rider" exists in the head of the author, and nowhere else. With one status and three optional fields, the type allows dozens of combinations. Four of them exist.',
  },
  discovery: [
    'Describe the situations, not the fields. For each situation, write down exactly what it has. Join them with "or".',
    { code: `type Order =\n  | { status: 'cooking' }\n  | { status: 'riding'; rider: string }\n  | { status: 'delivered'; at: string }\n  | { status: 'cancelled'; reason: string }` },
    'This is a discriminated union. The common field, `status`, is the label on the box. If you check the label, TypeScript knows the contents.',
    { code: `if (order.status === 'riding') order.rider   // string, certainly\norder.rider                                    // error: not every order has one` },
    'It is like a set of forms at an office. The form for a cancellation has a field "reason". The form for a delivery does not even have such a field, so nobody can fill it in by mistake.',
    'And if a new status is added? End your `switch` with a check that nothing is left. The compiler then shows you every place that has to change.',
    { code: `default:\n  return order satisfies never   // an error as soon as a case is missing` },
    'For components: write the type of the props and leave the rest to inference. For wrappers around HTML elements, `ComponentProps<\'button\'>` gives you all native props. And a component that works for any kind of item can be generic.',
    { code: `type ListProps<T> = { items: T[]; getKey: (item: T) => string; children: (item: T) => ReactNode }\n\nfunction List<T>({ items, getKey, children }: ListProps<T>) { … }` },
  ],
  visual: {
    kind: 'steps',
    lanes: ['The type allows', 'Reality', 'Result'],
    frames: [
      { note: 'One status, three optional fields: each may be there or not, in all four statuses. That makes 32 combinations.', at: [['4 x 2 x 2 x 2 = 32'], ['4 situations'], ['!28 ways to be wrong']] },
      { note: 'A riding order without a rider is one of the 28. The compiler has no reason to complain.', at: [['riding, no rider'], ['does not exist'], ['!"Rider undefined"']] },
      { note: 'As a union, the type allows exactly what exists.', at: [['cooking', 'riding + rider', 'delivered + time', 'cancelled + reason'], ['4 situations'], ['+nothing left to forget']] },
    ],
  },
  challenge: 'Rewrite `Order` as a union with one member for each status, then correct the data and the component. No order may show "undefined", and a cancelled order must show its reason and nothing else.',
  fix: [
    'After the type was rewritten, the editor marked three lines in red: two wrong orders and one careless component. The type found the bugs before the customer did.',
    'The `switch` in `StatusLine` has one line per situation. Each line can use only the fields that exist there.',
  ],
  twist: {
    story: 'The types are perfect. Then the server sends `{ status: "riding", rider: null }`, and the app crashes. How is that possible, if TypeScript guarantees that `rider` is a string?',
    answer: [
      'Types disappear when the code is built. `const order = await response.json() as Order` is not a check, but a promise that you make to the compiler.',
      'Check data where it enters your app: requests, `localStorage`, URL parameters. A schema library such as Zod checks at runtime and gives you the type for free: `type Order = z.infer<typeof orderSchema>`.',
    ],
  },
  practices: {
    do: [
      'Model situations as a union with a common label.',
      'Make wrong combinations of props impossible too: `{ href: string } | { onClick: () => void }`.',
      'Switch on `strict` and `noUncheckedIndexedAccess`.',
    ],
    avoid: [
      '`any`, and `as` to silence an error. Use `unknown` and check.',
      'Typing everything by hand. Let TypeScript infer state and return values where it is clear.',
      '`React.FC`. A normal function with typed props is simpler, and generics work.',
    ],
  },
  review: [
    'Many optional fields next to a status are a signal in a review. So are `!` and `as`: each says "I know more than the compiler". Sometimes that is true, and then it deserves a comment.',
    'Unions pay off with reducers as well. Actions are unions already.',
    'Types can become puzzles. If a colleague needs ten minutes to read a type, a simpler one with a small duplication is better.',
  ],
  questions: [
    { level: 'Core', q: 'What is a discriminated union, and where do you use it in React?', a: 'A union of object types with a common literal field, such as `status`. Checking the field narrows the type. I use it for request states, reducer actions, and props that exclude each other. Impossible states can then not be written.' },
    { level: 'Core', q: 'How do you type a component that wraps a native button?', a: '`type Props = ComponentProps<\'button\'> & { variant?: \'primary\' | \'quiet\' }`. I take out my own props and spread the rest onto the element. In React 19, `ref` is included as a normal prop.' },
    { level: 'Senior', q: 'How do you make sure that a new status is handled everywhere?', a: 'With an exhaustive `switch`: in the default case I assign the value to `never`, for example with `satisfies never`. If a case is missing, it does not compile. For lookups I use `Record<Status, …>`, which requires every key.' },
    { level: 'Senior', q: 'Why is `as Order` after `response.json()` dangerous?', a: 'It is a claim, not a check. Types do not exist at runtime, so wrong data flows in and fails far from its source. I validate at the border with a schema, derive the type from it, and handle a failed validation like a failed request.' },
    { level: 'Senior', q: 'When would you write a generic component?', a: 'When the component does not care about the kind of item, but callers need the connection between props: a `Select<T>` whose `onChange` returns the same `T` as in `options`. If there is only one kind of item, I stay with a concrete type.' },
  ],
  practice: ['react-form-builder', 'react-table', 'redux-tools'],
  docs: ['learn/typescript'],
} satisfies ChapterBrief
