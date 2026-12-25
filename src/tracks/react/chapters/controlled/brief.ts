import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 27,
  title: 'Who holds the number?',
  setting: 'The page says "Party for ten". The quantity field smiles and says one.',
  minutes: 14,
  concepts: ['Controlled and uncontrolled components', 'State ownership', 'Reusable APIs'],
  story: [
    'The quantity stepper is the most loved component in the company: minus, number, plus. It keeps its own number and reports changes with `onChange`. Nine teams use it.',
    'The office team builds a "Make it 10" button next to it. The button sets the quantity on the page to ten. The stepper stays at one, because it has its own opinion.',
    'Someone "fixes" it with an effect inside the stepper that copies the prop into the state. Now the number sometimes jumps back while people click. Nobody trusts the stepper any more.',
  ],
  observe: [
    'Press + on both steppers. They work.',
    'Press "Make it 10". Compare the text of the page with the stepper.',
    'Count where the quantity of the thali is stored.',
  ],
  predict: {
    question: 'Eight teams want a stepper that takes care of itself. One team wants to control it. What do you build?',
    options: [
      'Two components, `Stepper` and `ControlledStepper`.',
      'One stepper that always needs `value` and `onChange`. The eight teams adapt.',
      'One stepper that uses the `value` from outside if there is one, and otherwise its own state.',
    ],
    answer: 2,
    why: 'It is what `<input>` has always done: `value` for control, `defaultValue` for independence. People know this convention already.',
  },
  discovery: [
    'Uncontrolled means: the component holds the state. You give it a start value and listen. Easy to use, hard to influence.',
    'Controlled means: the parent holds the state. The component shows what it is told and asks for changes. A little more to write, and full control.',
    'Think of driving. Uncontrolled is a taxi: you say where to start and are informed when you arrive. Controlled is driving yourself: nothing moves unless you move it.',
    { code: `<Stepper defaultValue={1} onChange={log} />        // taxi\n<Stepper value={count} onChange={setCount} />     // driving yourself` },
    'To support both, decide at one place which number is the truth, and never copy between them.',
    { code: `const [own, setOwn] = useState(defaultValue)\nconst isControlled = value !== undefined\nconst current = isControlled ? value : own\n\nfunction change(next: number) {\n  if (!isControlled) setOwn(next)\n  onChange?.(next)                  // always tell the parent\n}` },
    'If it is controlled, the component does not change its own state. It only asks. The parent may say no, for example because more than five are not allowed. Then the number simply does not move.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Page state', 'Stepper state', 'Shown'],
    frames: [
      { note: 'Uncontrolled: only the stepper has the number. The page is informed.', at: [[], ['own = 1'], ['shows 1']] },
      { note: 'The trouble: the page has its own number too, and sets it to 10.', at: [['!count = 10'], ['!own = 1'], ['!shows 1']] },
      { note: 'Controlled: the stepper has no opinion. `value` is the truth.', at: [['+count = 10'], [], ['+shows 10']] },
      { note: 'Plus was pressed. The stepper asks with `onChange(11)`. The page decides.', at: [['+count = 11'], [], ['+shows 11']] },
    ],
  },
  challenge: 'Let `Stepper` accept an optional `value`. With it, the page is in charge, and "Make it 10" works. Without it, the stepper works alone as before.',
  fix: [
    'One line decides who is in charge: `const current = isControlled ? value : own`. No effect, no copy.',
    'The page also shows what control is good for: it allows at most twelve. `onChange={(n) => setThalis(Math.min(n, 12))}`. The stepper has no idea of this rule.',
  ],
  twist: {
    story: 'A team passes `value={order?.quantity}`. While the order loads, `value` is undefined, so the stepper is independent. Then it arrives, and the stepper is suddenly controlled. What happens, and how should your component react?',
    answer: [
      'It switches sides during its life. What the person had clicked before disappears, or an old number returns later. React shows a warning for native inputs in this case.',
      'Do the same: warn in development when `isControlled` changes. The team should draw a skeleton while loading, or pass `value={order?.quantity ?? 1}`.',
    ],
  },
  practices: {
    do: [
      'Follow the names of the platform: `value`, `defaultValue`, `onChange`, and `open`, `defaultOpen`, `onOpenChange`.',
      'Start uncontrolled in small apps. Offer control when somebody needs it.',
      'Move the logic into a hook, `useControllable`, when a second component needs it.',
    ],
    avoid: [
      'Copying `value` into state with an effect.',
      'Calling `onChange` in an effect. It also fires at the start.',
      'A `value` without `onChange` and no hint that the component is read only.',
    ],
  },
  review: [
    'State belongs to whoever makes decisions about it. That is the whole question behind controlled and uncontrolled.',
    'Resetting an uncontrolled component from outside is still possible with a new `key`.',
    'For a component used in one place, supporting both is unnecessary work. It pays off in shared libraries.',
  ],
  questions: [
    { level: 'Core', q: 'What is the difference between a controlled and an uncontrolled component, beyond form inputs?', a: 'It is about who owns the state. A controlled component gets `value` or `open` from its parent and only asks for changes. An uncontrolled one keeps its own state and takes a default. Dialogs, tabs and steppers can be built either way.' },
    { level: 'Core', q: 'How do you reset an uncontrolled component?', a: 'Give it another `key`, so React mounts it anew with its default value. If the parent needs to influence it more often than that, it should be controlled.' },
    { level: 'Senior', q: 'How do you implement a component that supports both modes?', a: 'I check whether `value` is undefined. The current value is the prop if controlled, otherwise the own state. On change I set the own state only when uncontrolled, and always call `onChange`. I do not copy the prop into state, and I warn if the mode changes.' },
    { level: 'Senior', q: 'Why is syncing `value` into internal state with an effect a bad idea?', a: 'There are two sources of truth. The component first renders with the old value, then with the new one. If the parent refuses a change, the own state is already different. Fast clicks and late props can overwrite each other. Choosing one source during render avoids all this.' },
    { level: 'Senior', q: 'A parent passes `value` but ignores `onChange`. What should a controlled component show?', a: 'The old value. In controlled mode the parent decides, and by not updating it says no. This makes limits and validation possible. The component must not move first and correct itself later.' },
  ],
  practice: ['react-form-builder', 'react-autocomplete', 'use-state'],
  docs: ['learn/sharing-state-between-components#controlled-and-uncontrolled-components'],
} satisfies ChapterBrief
