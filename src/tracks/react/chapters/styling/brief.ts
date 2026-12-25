import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 7,
  title: 'A towel on the wall',
  setting: 'At five in the morning, the kitchen screen is as bright as a lamp. The dark version hides the allergies.',
  minutes: 16,
  concepts: ['CSS variables', 'Design tokens', 'Themes', 'Variants'],
  story: [
    'At five in the morning, it is dark in the kitchen. On the wall hangs your screen with the next lunches, as white as a lamp. The cooks have put a towel over it.',
    'Kabir builds a dark version. Every component gets a prop `dark` and chooses its colours. It takes three days, because it is the same decision in a hundred places.',
    'The towel is gone, and everybody is happy, until somebody stands in front of the wall and asks: "Where does it say who is allergic?" It is still there. Dark red on dark brown.',
  ],
  observe: [
    'Tick "It is dark in the kitchen". Which texts can you hardly read?',
    'Find their colours in the code. What did Kabir forget there?',
    'Count how many places you would have to change for a third theme, for example for the summer.',
  ],
  predict: {
    question: 'What is the best way to make sure that nobody forgets a colour again?',
    options: [
      'Give the prop `dark` a type without a default, so that TypeScript demands it everywhere.',
      'Put `dark` into a context, so that every component can ask for it.',
      'Give colours names by their purpose, and change the values at one place.',
    ],
    answer: 2,
    why: 'With the first two, every component still has to decide, and every new one can forget it. If a component only says "the colour for warnings", there is nothing left to forget.',
  },
  discovery: [
    'Two texts have a fixed colour. In the light they look good, so nobody has noticed. The rest asks `dark ? … : …`, and each of these questions is a chance to forget something.',
    'The real mistake is not a forgotten prop. It is that a **component decides about colours**. It knows two things that are none of its business: which themes there are, and which brown belongs to which.',
    'If it says `var(--warning)` instead, it says what it means. What that looks like stands in a list, once per theme. In this list you see at a glance whether something is missing.',
    'The theme is then a single attribute at the top. No component needs a prop for it, and none has to render when it changes.',
  ],
  visual: {
    kind: 'tree',
    nodes: [['Page'], ['ThemeSwitch', 'Page'], ['Board', 'Page'], ['Lunch 1', 'Board'], ['Lunch 2', 'Board'], ['Lunch 3', 'Board']],
    events: [
      { label: 'Theme as a prop or context', state: 'Page', renders: ['Page', 'ThemeSwitch', 'Board', 'Lunch 1', 'Lunch 2', 'Lunch 3'], note: 'Everything that knows the theme has to run again, only to say another colour.' },
      { label: 'Theme as CSS variables', state: 'ThemeSwitch', renders: ['ThemeSwitch'], note: 'It changes one attribute. The browser does the rest, and it is very good at it.' },
    ],
  },
  challenge: 'Every text must be readable, in the light and in the dark, with a contrast of at least 4.5 to 1. `Board` and `Lunch` must know neither the theme nor a colour. They may only use names. Your list of names can stand in a new file, and React can render it with `<style>{theme}</style>`.',
  fix: [
    'The colours moved into `theme.ts`, with names for their purpose, once for each theme:',
    { code: `[data-theme='dark'] {\n  --paper: #211a14;\n  --card: #33291f;\n  --ink: #fdf8f1;\n  --soft: #cdb9a2;\n  --warning: #fdba74;\n}` },
    '`App` sets one attribute, `data-theme`. `Board` and `Lunch` have lost their prop, and all of their questions with it.',
    'The warning has two values now: dark red on white, light orange on brown. The same **meaning** needs another colour, and that is exactly what names are good for.',
  ],
  twist: {
    story: 'The office opens the same page at home, and wants what the computer is set to: light by day, dark in the evening. And whoever has chosen something by hand wants to keep it. What do you do?',
    answer: [
      'Three states, not two: "light", "dark" and "like the system". The third is the default.',
      { code: `:root { color-scheme: light dark; --paper: light-dark(#fdf8f1, #211a14); }\n:root[data-theme='light'] { color-scheme: light; }\n:root[data-theme='dark'] { color-scheme: dark; }` },
      '`light-dark()` takes the first value in a light surrounding, and the second in a dark one. Without an attribute, the computer decides, also in the evening, while the page is open.',
      'The choice by hand is saved in `localStorage` or in a cookie, and has to be set **before** the first drawing, with a small script in the head. Otherwise the page flashes.',
    ],
  },
  practices: {
    do: [
      'Name colours by their purpose: `--ink`, `--warning`.',
      'Set the theme at the top, on `<html>`, so that menus in portals get it, too.',
      'Offer a few variants, and give them types.',
      'Check the contrast in every theme. The browser shows it in the colour picker.',
    ],
    avoid: [
      '`dark ? … : …` in components.',
      'Class names that are put together from pieces.',
      'Mixing three ways of styling in one project.',
    ],
  },
  review: [
    'Test it where it is used. A screen in a dark kitchen, seen from four metres, needs other colours and sizes than a laptop.',
    'A colour alone is not enough for a warning. Some people do not see red. "No peanuts!" in words is good, and a symbol helps, too.',
    'If a component library lets everybody pass a `className`, people will build things that you never planned. That is fine for distances, and annoying for colours. Decide it once, and write it down.',
  ],
  questions: [
    { level: 'Core', q: 'When do you use `style`, and when `className`?', a: '`className` for everything that is fixed when I write the code. It can have hover, focus and media queries, and it can be cached. `style` for values that only exist while the program runs, such as a width in percent or a position. I often pass such a value as a CSS variable, and the class does the rest.' },
    { level: 'Senior', q: 'How do you build a dark theme in a React app?', a: 'With CSS variables that are named by their purpose, one list of values per theme, and an attribute on `<html>`. Components only use the names, and nothing renders when the theme changes. The choice is applied before the first drawing, by a small script or a cookie. Without a choice, `prefers-color-scheme` decides.' },
    { level: 'Senior', q: 'What does CSS-in-JS cost while the page is running?', a: 'Every render creates styles, and new rules make the browser calculate all styles again. It also needs a client component, so it does not fit Server Components. Therefore I prefer something that produces CSS files at build time: CSS Modules, utility classes, or CSS-in-JS with a compiler.' },
    { level: 'Senior', q: 'What is a design token, and why is `--red-500` not enough?', a: 'A named value of the design. `--red-500` only says how it looks. If a component uses it for a warning, I cannot change warnings without changing everything that is red, and in the dark it may be unreadable. So I add a second layer such as `--danger`, which points to the first one, and components only use that.' },
    { level: 'Senior', q: 'A page flashes white, although somebody has chosen the dark theme. Why?', a: 'The HTML arrives without the theme, the browser draws it, and only then the JavaScript reads the choice. An effect is even later. The theme must be known before the first drawing: the server reads a cookie and sets the attribute, or a small blocking script in the head does it.' },
  ],
  practice: ['store'],
  docs: ['reference/react-dom/components/style', 'reference/react-dom/components/common', 'reference/react/useInsertionEffect', 'learn/passing-data-deeply-with-context'],
} satisfies ChapterBrief
