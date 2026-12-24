# Testing what people see

Good tests let you change code without fear. Bad tests break at every change and miss the real bugs. The difference is not how many you have, but **what** they look at.

## The concept

A test is a small program that uses your code and checks the result. Its value is not the green tick. Its value is **the freedom to change your code** without fear. A good test fails when something is broken for the user, and stays green in all other cases.

## What you will learn

- What makes a test valuable, and what makes it a burden
- How to find elements the way a person does
- What to replace with a fake, and what to leave real
- How many tests of which kind you need

## In plain JavaScript

Testing is not a topic of React. A test runner is a few lines: call the code, compare, report.

```js run
const root = document.getElementById('root')

// The code that we want to check
const total = (prices, coupon) => prices.reduce((sum, price) => sum + price, 0) - coupon

// A tiny test runner
function test(name, run) {
  try {
    run()
    root.innerHTML += `<p class="ok">PASS ${name}</p>`
  } catch (error) {
    root.innerHTML += `<p class="error">FAIL ${name}: ${error.message}</p>`
  }
}
const expectEqual = (got, want) => {
  if (got !== want) throw new Error(`expected ${want}, got ${got}`)
}

test('adds the prices', () => expectEqual(total([90, 40], 0), 130))
test('takes off the coupon', () => expectEqual(total([90, 40], 50), 80))
test('never goes below zero', () => expectEqual(total([40], 50), 0))
```

One of them fails. Is the test wrong, or the code? Without the test you would hear about it from the accountant.

For functions like `total` this is all you need. For a component two things are missing: a page to put it on, and a way to look at that page like a person.

## How Testing Library solves it

**Testing Library** adds these two things. `render` puts your component on a page, usually a simulated one. `screen` finds elements by their role, their label and their text. `userEvent` presses and types.

It deliberately offers no way to look into the state or to call a handler. So you cannot test the wrong thing by accident.

## Test like a user

A driver who tests a car does not count the screws. They turn the key, press the brake, and see whether the car stops. You may replace the whole brake system, and the test still makes sense.

The guiding principle of Testing Library says it in one sentence: "The more your tests resemble the way your software is used, the more confidence they can give you."

- **Behaviour:** "I press Order, and the cart shows one lunch."
- **Implementation:** "The state `count` is 1", "the element has the class `badge-v2`", "`handleClick` was called".

Tests of the second kind fail when you tidy up, and stay green when the page is broken.

The picture follows two tests of the same component through three changes.

[picture]

## Arrange, act, assert

Every test has three parts: prepare, do something, compare. This example shows the idea without any library, on the page itself.

```tsx run
import { useState } from 'react'

function Counter() {
  const [n, setN] = useState(0)
  return <p className="card"><button onClick={() => setN(n + 1)}>Add a lunch</button> <output>{n} lunches</output></p>
}

async function test() {
  // Arrange: find what a person would find
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Add a lunch')!
  const before = document.querySelector('output')!.textContent
  // Act: do what a person would do
  button.click()
  await new Promise((done) => setTimeout(done)) // let React update
  // Assert: look at what a person would see
  const after = document.querySelector('output')!.textContent
  console.log(after !== before ? 'PASS' : 'FAIL', `${before} -> ${after}`)
}

export default function App() {
  return <><Counter /><button className="quiet" onClick={test}>Run the test</button></>
}
```

Run the test. Then break the counter, for example with `setN(n)`, and run it again. Then rewrite the counter with `useReducer`. The test does not mind.

## The same with Testing Library

```tsx
test('adds a lunch', async () => {
  const user = userEvent.setup()
  render(<Counter />)

  await user.click(screen.getByRole('button', { name: 'Add a lunch' }))

  expect(screen.getByText('1 lunches')).toBeVisible()
})
```

`userEvent` behaves like a person: it moves, presses, releases, and types letter by letter. Prefer it to `fireEvent`, which sends one single event.

## Find elements as people do

Use the first one that fits:

- `getByRole('button', { name: 'Order' })`: how screen readers see the page. If you cannot find it like this, perhaps some users cannot either.
- `getByLabelText('Phone')`: for form fields.
- `getByText('1 lunch')`: for ordinary text.
- `getByTestId`: only if nothing else works.

Three families, three questions:

- `getBy…` must be there now, otherwise the test fails.
- `queryBy…` may be missing. Use it for "is **not** there".
- `findBy…` waits until it appears. Use it after loading something.

## What to replace, and what not

Let your own components, hooks and state be real. Replace only the borders: the network, the clock, the payment service. For the network, Mock Service Worker answers the requests, so that your fetching code is tested too.

If you replace every child component, you test that your mocks work.

## What is worth a test?

- **Rules and calculations:** quick tests of plain functions, many cases.
- **Screens with behaviour:** the largest part, as above.
- **The two or three ways that earn the money:** in a real browser, with Playwright.

Do not aim for 100 percent. Ask: "If this breaks, who notices, and what does it cost?" And for every bug you repair, first write a test that fails because of it.

## When it goes wrong

- **"An update to App inside a test was not wrapped in act(…)."** Something changed after your test had finished looking. Wait for it: `await screen.findByText(…)`.
- **A test passes alone, and fails together with others.** They share something: a store, a timer, or a mock that was never reset.
- **"Unable to find an element with the text."** The text arrives later, or it is split across several elements. Use `findBy`, or search by role and name. `screen.debug()` shows you the page.
- **A test fails every twentieth time.** It depends on time. Do not wait for a fixed number of milliseconds. Wait for something visible.

## Words to know

- **Unit test**: checks one function or one component.
- **Integration test**: checks several parts together.
- **End-to-end test**: checks the whole app in a real browser.
- **Mock**: a stand-in for something real.
- **Accessible name**: what a screen reader calls an element. `getByRole` uses it.
- **Regression**: something that used to work is broken.
- **Flaky**: a test that sometimes fails without a reason.

## Try it yourself

1. Repair `total` in the plain JavaScript example, so that the third test passes.
2. In the React example, write a second test: after two clicks the text says "2 lunches".
3. Think of a feature that you built last month. Which single test would have been worth the most?

## Recap

- Test what a person sees and does, not how the code is built.
- Find elements by role and label.
- Replace the borders, not your own parts.
- A test that never fails for a real bug has no value.
