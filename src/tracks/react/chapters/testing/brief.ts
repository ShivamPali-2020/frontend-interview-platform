import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 10,
  title: 'Forty red tests and one real bug',
  setting: 'The redesign breaks forty tests and no feature. The bill is wrong, and every test is green about it.',
  minutes: 16,
  concepts: ['Testing behaviour', 'Queries by role', 'What to test'],
  story: [
    'Zoya renames some CSS classes. The app looks better and works the same. Forty tests turn red.',
    'You spend a day changing selectors in tests, without reading them any more. "Make it green" is the only goal.',
    'That evening, a customer with two dishes pays for one. The total was wrong for a week. There is a test called "the total is shown". It is green.',
  ],
  observe: [
    'Press "Run the tests" and look at the red one.',
    'Use the app: add one dish. Does the counter work? So what is the red test complaining about?',
    'Add a second dish and check the total. Then read the second test, in `tests.js`.',
  ],
  predict: {
    question: 'One test fails although the app works. One passes although the app is broken. What do both have in common?',
    options: [
      'They are too slow and should run in a real browser.',
      'They look at how the code is built and not at what a person experiences.',
      'They need more assertions.',
    ],
    answer: 1,
    why: 'A person does not know the class `.cart-count`. A person sees "Cart: 1". The second test only asks whether an element exists. It never asks whether the number is right.',
  },
  discovery: [
    'A good test fails for one reason: something is worse for the user. Everything else is noise, and noise teaches a team to ignore red.',
    'So write tests as a person who uses the page, step by step. Find things the way they do: by role and name, by label, by text.',
    { code: `await user.click(screen.getByRole('button', { name: 'Add Paneer thali' }))\nscreen.getByText('Total: ₹180')` },
    'Imagine a car inspection. The inspector presses the brake and measures whether the car stops. Nobody takes the wheel off to check the serial number of the brake.',
    '`getByRole` gives you a second test for free. If the test cannot find the button by its name, a screen reader cannot either.',
    'What should you test? Ask what would hurt: the total, the checkout, the coupon. Rules without a screen, like `withCoupon`, get small fast tests. A few complete journeys run in a real browser. And replace only what is outside your app, the network, and not your own components.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['What changes', 'Test by class name', 'Test by role and text'],
    frames: [
      { note: 'Everything is new and green.', at: [['nothing yet'], ['green (class)'], ['green (role)']] },
      { note: 'The redesign renames `.cart-count` to `.badge`. The user notices nothing.', at: [['new class names'], ['!red, false alarm'], ['+green (role)']] },
      { note: 'The state moves from `useState` to a reducer. The user notices nothing.', at: [['new internals'], ['!red, false alarm'], ['+green (role)']] },
      { note: 'The total only counts the last dish. The user pays too little, and you notice.', at: [['a real bug'], ['!green, silent'], ['+red, and right']] },
    ],
  },
  challenge: 'Rewrite `tests.js`. The first test must pass again without knowing any class. The second must check the total for two dishes, and it should fail, because the app is wrong. Then repair the app.',
  fix: [
    'Both tests now read like instructions for a person. The second one adds two dishes and expects ₹300. It found the bug at the first run.',
    'And the bug: `items.at(-1)?.price` is the price of the last dish, not the sum. With one dish, both are the same. That is why "it works on my machine" was even true.',
  ],
  twist: {
    story: 'The checkout calls the server. A colleague replaces the hook `useCheckout` with a fake one in the test. All green. In production the checkout sends the wrong field name. Why did the test not notice, and what do you replace instead?',
    answer: [
      'The fake replaced the very code that contained the bug. The test checked the fake.',
      'Replace at the border: the network. With MSW, the test answers the real request, so your hook, your parsing and your error handling all run. The test can also check what was sent.',
      'And ask for a contract with the server: a schema or generated types. No frontend test can notice that the other side has changed.',
    ],
  },
  practices: {
    do: [
      'Query in this order: role with name, label, text. A test id only if nothing else works.',
      'Write the test for a bug before you fix it. You will know that it can fail.',
      'One journey per test, with a name that says what the user gets.',
    ],
    avoid: [
      'Checking state, props or how often a function was called, if the screen shows the result.',
      'Large snapshots. Nobody reads them, everybody updates them.',
      'Fixed waiting times. Use `findBy…` or `waitFor`.',
    ],
  },
  review: [
    'Coverage tells you what was executed, not what was checked. The green test in this chapter covered the line with the bug.',
    'Component tests with a fake network give the most confidence for the time they take. Browser tests are for the few journeys that earn the money.',
    'Tests that are red without a reason, now and then, are worse than none. Repair or delete them.',
  ],
  questions: [
    { level: 'Core', q: 'What does "test behaviour, not implementation" mean?', a: 'The test uses the component as a person would: finds elements by role and text, clicks, types, and checks what is visible. It does not look at state, class names or internal functions. So it survives refactoring and fails when something is really broken.' },
    { level: 'Core', q: 'Why is `getByRole` the preferred query?', a: 'It finds elements the way assistive technology does, by role and accessible name. The test is independent of markup and classes, and it also notices when a button has no name.' },
    { level: 'Senior', q: 'How do you test a component that loads data?', a: 'I render the real component with its real hooks, and answer at the network border, for example with MSW. I check loading, success, empty and error, and that a retry works. I use `findBy` to wait for results. I do not replace my own hooks, because they are part of what I test.' },
    { level: 'Senior', q: 'How do you divide tests between unit, component and end to end?', a: 'By risk and cost. Pure rules such as prices get many fast unit tests. Most screens get component tests with a fake network. A few critical journeys, such as login and checkout, run end to end in a real browser. If one level already proves something, I do not repeat it on the next.' },
    { level: 'Senior', q: 'A team has 90% coverage and still many bugs in production. What do you look at?', a: 'Whether the tests check results or only execute code. I look at recent bugs and ask which test should have found each. Often own code is mocked, error cases are missing, or integration is untested. I add tests for real incidents and delete those that cannot fail.' },
  ],
  practice: ['react-login', 'react-cart', 'react-search'],
  docs: ['https://testing-library.com/docs/guiding-principles/', 'reference/react/act'],
} satisfies ChapterBrief
