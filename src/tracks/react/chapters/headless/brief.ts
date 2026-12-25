import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 5,
  title: 'One dropdown, three designs',
  setting: 'The new city picker is gorgeous. It also cannot be used without a mouse.',
  minutes: 17,
  concepts: ['Headless hooks', 'Render props', 'Higher-order components'],
  story: [
    'The city picker is a good dropdown: arrow keys, Enter, the right roles. It took a week to get it right.',
    'The kitchen team needs the same thing, but as large tiles for a touch screen. The design is so different that they build it new, in an afternoon. It looks wonderful.',
    'A cook connects a keyboard, because hands with flour do not like touch screens. Nothing happens. The week of work was in the behaviour, and the behaviour was locked up inside the design.',
  ],
  observe: [
    'Click into the first list, "Customer app", and use the arrow keys and Enter.',
    'Do the same with the tiles of the kitchen.',
    'Compare the code of both. Which part is about design, and which about behaviour?',
  ],
  predict: {
    question: 'The two pickers share no HTML and no styles. How can they share the behaviour?',
    options: [
      'With a `design` prop: `<Picker design="tiles" />`.',
      'With a hook that knows the behaviour and leaves all drawing to the component.',
      'By copying the keyboard code and keeping both in step.',
    ],
    answer: 1,
    why: 'A `design` prop means that every new look is an `if` in the same file. You know from chapter [[composition]] where that ends. Behaviour without a look can be used by every look.',
  },
  discovery: [
    'This is called headless. The hook has a brain and no face. It holds the active item, handles the keys, and gives you the attributes. You decide on the elements and the styles.',
    { code: `const { listProps, optionProps } = useListbox({ options, value, onChange })\n\n<div {...listProps}>\n  {options.map((option, i) => (\n    <div key={option} {...optionProps(i)}>…</div>\n  ))}\n</div>` },
    'It is like buying an engine. The manufacturer builds one very good engine, and it runs in a car, a boat and a rickshaw.',
    'The return values are props that you spread onto your elements. So the hook can bring roles, ids, `aria-selected` and handlers along, and nobody forgets one.',
    'The same wish, sharing behaviour without a look, has a history. You will meet the older answers in existing code and in interviews.',
    { code: `// 2015: higher-order component. A function that wraps a component.\nexport default withAuth(OrdersPage)\n\n// 2017: render prop. A component that lets you draw.\n<Listbox options={cities}>\n  {({ active }) => <Tile highlighted={active} />}\n</Listbox>\n\n// since 2019: a hook\nconst { active } = useListbox(cities)` },
    'Wrappers hide where a prop comes from, and render props nest deeper and deeper. Hooks have neither problem, so they won. Render props are still useful when a component must control what is drawn, as in virtual lists. Higher-order components survive in `memo` and in a few libraries.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Customer dropdown', 'Kitchen tiles', 'useListbox'],
    frames: [
      { note: 'Two components, each with its own copy of the idea. One copy is incomplete.', at: [['look: small list', 'arrow keys', 'Enter', 'roles'], ['look: big tiles', '!only clicks'], []] },
      { note: 'The behaviour moves into a hook without any look.', at: [['look: small list'], ['look: big tiles'], ['arrow keys', 'Enter', 'roles']] },
      { note: 'Typing the first letter to jump to a city? Written once, and both can do it.', at: [['look: small list'], ['look: big tiles'], ['arrow keys', 'Enter', 'roles', '+first letter']] },
    ],
  },
  challenge: 'Take the behaviour out of `CustomerPicker` into a hook, `useListbox`, and use it for the kitchen tiles. Then the tiles must react to the arrow keys and Enter, and have the roles `listbox` and `option`.',
  fix: [
    '`useListbox` returns `listProps` and a function `optionProps(index)`. Both pickers are now only about looks. The kitchen got keyboard support without a line of keyboard code.',
    'The focus stays on the list, and `aria-activedescendant` tells screen readers which option is meant. The hook makes this decision once for everybody.',
  ],
  twist: {
    story: 'You find `export default withRouter(withTheme(withUser(Profile)))` in an old file. A colleague wants to know why `Profile` receives a prop called `data`, and nobody can say who passes it. What do you explain, and how do you modernise it?',
    answer: [
      'Each wrapper adds props invisibly. Two wrappers with the same prop name overwrite each other, and the source is not visible in `Profile`.',
      'Replace one at a time with a hook inside `Profile`: `const user = useUser()`. Now the origin is in the file, names can be chosen, and TypeScript understands it.',
      'If the wrapper decides whether something is drawn at all, such as `withAuth`, a small component is clearer: `<RequireUser><Profile /></RequireUser>`.',
    ],
  },
  practices: {
    do: [
      'Separate behaviour from look when a second design appears.',
      'Return spreadable props that include the accessibility.',
      'Take a proven headless library for difficult things such as date pickers and comboboxes.',
    ],
    avoid: [
      'New higher-order components for sharing data.',
      'Spreading `{...optionProps(i)}` and then setting `onClick` again. The later one wins. Offer to merge handlers.',
      'A headless hook for a component that has one design.',
    ],
  },
  review: [
    'Build or buy? For dropdowns, Radix, React Aria, Downshift and Headless UI have solved years of details with screen readers and touch. Building your own is an interview exercise, rarely a product decision.',
    'Three levels to offer in a design system: a hook without a look, compound parts with roles, and a finished component. Most teams need the third, a few need the first.',
  ],
  questions: [
    { level: 'Core', q: 'What does "headless" mean for a UI component?', a: 'It offers state, keyboard handling and accessibility, but no markup or styles of its own. I bring the look. The same behaviour can then serve very different designs.' },
    { level: 'Core', q: 'What is a higher-order component? Give a current example.', a: 'A function that takes a component and returns a new one with extra behaviour or props. `memo` is one. `withRouter` and `connect` are older examples. For sharing logic, hooks have replaced most of them.' },
    { level: 'Senior', q: 'Compare higher-order components, render props and hooks for sharing logic.', a: 'Wrappers hide where props come from, can collide in names, and add layers. Render props make the source visible, but nest deeply and create new functions. Hooks are plain calls, combine freely and have good types. Render props remain useful when a component controls what and when to draw.' },
    { level: 'Senior', q: 'What is the prop getter pattern, and which problem does it solve?', a: 'The hook returns functions such as `getOptionProps(index)`, which give all attributes and handlers for an element. The user spreads them. So roles, ids and events cannot be forgotten. Good versions accept own props and merge the handlers.' },
    { level: 'Senior', q: 'Would you build your own combobox or use a library?', a: 'For a product I use a headless library, because focus, screen readers, touch, scrolling and collisions with the window edge are hard. I build one only if the requirement is unusual or the bundle size is critical, and then plan for accessibility testing.' },
  ],
  practice: ['react-autocomplete', 'react-explorer', 'react-modal'],
  docs: ['learn/reusing-logic-with-custom-hooks#passing-event-handlers-to-custom-hooks', 'reference/react/useId'],
} satisfies ChapterBrief
