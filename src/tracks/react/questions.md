# Advanced questions

Each question has a title, the chapter it belongs to, sometimes code to look at, and an answer. Questions about what a piece of
code prints stand in `output.md`.

## Urgent updates interrupt a transition again and again. Can it wait for ever?

[[transitions]]

### Answer

No. React gives each update a priority, which it calls a **lane**. It is one bit in a number. A click, a transition and a hidden `<Activity>` get different bits, so React sees at a glance what it has to do now and what may stay in the queue.

While a transition renders, React lets the browser work in between, about every five milliseconds. If something urgent has arrived, it throws the half-finished work away and starts it again later, with the newest state. So that this does not go on for ever, a waiting lane gets a deadline. After about five seconds React finishes the transition in one piece, without breaks.

These numbers come from the source code and not from the docs, so I would not build anything on them. What I take from it: if a transition is interrupted for seconds, the component is too slow, and priorities only hide it.

### And then they ask: can React interrupt a component that calculates for 200 milliseconds?

No, only between two components. A long loop inside of one blocks the page in a transition as well. I would split it, make it cheaper, or move it into a Web Worker.

## You find this in your bundle, and nobody in the team has written it. What is it?

[[profiling]]

```tsx
function Total(t0) {
  const $ = _c(4)
  const { lines } = t0
  let t1
  if ($[0] !== lines) {
    t1 = lines.reduce(_temp, 0)
    $[0] = lines
    $[1] = t1
  } else {
    t1 = $[1]
  }
  const total = t1
  let t2
  if ($[2] !== total) {
    t2 = <b>₹{total}</b>
    $[2] = total
    $[3] = t2
  } else {
    t2 = $[3]
  }
  return t2
}
function _temp(sum, line) {
  return sum + line.price
}
```

### Answer

The work of the React Compiler. `_c(4)` gives the component a list with four places, which React keeps between the renders, like a hidden Hook. Two pairs are in it: an input, and the result that belongs to it. If the input is the same as last time, the result comes from the list.

Somebody wrote only `lines.reduce(…)` and `<b>₹{total}</b>`. The first pair is what I would have written with `useMemo`. The second one is more interesting: it keeps the JSX itself. If a new list has the same total, the component returns the same element as before, and React skips everything below it. By hand, hardly anybody goes that far.

### And then they ask: why does the compiler leave some components alone?

Because it only touches code that it can prove to be safe. It skips a component that reads a ref while rendering, that has a comment to switch off the linter for Hooks, or that uses syntax it does not know yet, such as `try` with `finally`. There is no error, the component just stays as it was. The linter names the reason, and in the React DevTools a compiled component wears a badge.

## Friday evening: a critical hole in React Server Components becomes public. What do you do?

[[security]]

### Answer

First I find out whether it concerns us, and I look into the lockfile, not into my memory: `npm ls react-server-dom-webpack`, its relatives, and the framework. An app that runs only in the browser was not affected when this really happened, in December 2025.

If we are affected, I update tonight. That hole got ten out of ten points: one request, without a login, could run code on the server, even in apps that had no Server Function of their own. A filter at the hosting provider wins time, but it is not a repair. A small release with one changed number is quickly tested.

Then I assume the worst until I know better. I tell the people who are responsible for security, look through the logs, and change the keys and passwords that this server knew. On Monday we write down what took too long.

### And then they ask: what do you learn from it for your own code?

The server had taken data from a stranger and turned it back into something that it trusted. A Server Function looks like a local call, but it is a public address. So each one checks who is asking, and every value that arrives. And a team must be able to change one dependency within an hour. That needs small updates all the time, tests that run by themselves, and a way back.

## Signals change exactly one place on the page. Why does React call whole components instead?

[[internals]]

### Answer

With signals, a value knows who reads it. A change goes straight to these places, and a component runs only once. React does not know who reads what. It calls the component again and compares the result with the last one.

That is more work for a small change, and it buys something. A component stays an ordinary function from state to UI. Within one render, all values are fixed, and nothing changes halfway. And because rendering does not touch the page, React may pause it, throw it away or prepare it in the background. Transitions, `Suspense` and `<Activity>` are built on that.

The React Compiler makes the difference smaller, because it skips the parts whose input is the same. And most slow pages that I know of are slow for other reasons: too much data, too many elements, too much code. So I would not choose a framework by this point alone.

### And then they ask: can you use signals together with React?

Yes, as a store outside of React. A component subscribes to one value with `useSyncExternalStore`, and several libraries are built that way. One thing gets lost: such an update is always urgent. A store outside of React cannot take part in a transition.

## The screen in the kitchen is open all day, and in the evening its tab needs 2 GB. How do you find the reason?

[[profiling]]

### Answer

I make the day shorter. I pick one action, such as opening and closing an order, and repeat it twenty times. In the Memory panel of the browser I take a heap snapshot before and after, and compare them. What has grown by twenty, or by a multiple of it, is my suspect. The snapshot also shows who still holds it.

In React apps it is nearly always one of four things: a listener, a timer or a connection without a cleanup. A cache outside of the components, such as a `Map`, that only grows. A state that only grows, such as a list of messages that nobody shortens. Or elements that have left the page, while a variable still points at them.

Strict Mode finds the first kind early, because it starts every effect twice. For the others I set a limit: the last 200 messages, the last 50 entries of the cache.

### And then they ask: what is a detached element?

An element that is no longer on the page, but still in memory, because some code holds it. Often it is a listener on `window` whose function uses the element. One element holds its parents and children as well, so a forgotten button can keep a whole page alive.

## The page is faster on your laptop. How do you prove that it is faster for customers?

[[profiling]]

### Answer

With numbers from their browsers. I collect the Core Web Vitals in production, for example with the small library `web-vitals`: LCP for loading, INP for the reaction to a click, CLS for a page that jumps. I look at the 75th percentile and not at the average, for phones and computers separately, and only for the pages that I have changed. Good values there are 2.5 seconds, 200 milliseconds and 0.1.

Before the release I say which number should move, and by how much. Then half of the visitors get the new version, and I compare both groups on the same days. Otherwise a holiday looks like my success.

At the end I translate it. "Three more of a hundred visitors finish their order" convinces more people than "180 milliseconds less".

### And then they ask: how do you keep it fast?

With a limit that somebody notices. The build fails if the JavaScript of the start page grows over an agreed size, and an alarm goes off if the numbers of real visitors get worse for some days. Without that, a page gets slower a little with each release, and nobody has done it.

## "Invalid hook call", but only in the package that you have just moved out of the app. What is wrong?

[[folders]]

### Answer

Most likely there are two copies of React on the page. React DOM tells its own copy of `react` which component is rendering at the moment. The Hook in the package asks the other copy, and that one knows nothing about it.

I look with `npm ls react`. The usual reasons: the package lists `react` under `dependencies` and not under `peerDependencies`. Or its build has packed React into its own files. Or it is linked on my computer and brings its own `node_modules`. React belongs in the `peerDependencies` of a package, and stays outside of its bundle. Until that is repaired, the bundler of the app can be told to use one copy, in Vite with `resolve.dedupe`.

### And then they ask: are two versions of React on one page always a mistake?

No. Each tree works with its own copy, for example an old app and a new widget next to it. It breaks only when a component of one copy is rendered by the React DOM of the other. The price is a second download, and context does not reach across.

## A test passes, but it says "not wrapped in act(…)". What does React want to tell you?

[[testing]]

### Answer

That the component changed while the test was not looking. `act` runs some code and then waits until React has finished everything that follows from it. Testing Library does this for me around `render` and around every click. If a request answers later, nobody has waited for it, and React says so.

So the message is mostly a hint at a missing expectation. The test ends at "Loading…" and never sees the dish. I do not write `act` myself. I wait for what a person would see: `await screen.findByText('Paneer thali')`. If this answer does not matter for the test, I still wait for it. Otherwise it arrives during the next test.

### And then they ask: why not simply wait for half a second?

Because that is too long on my laptop, and too short on a busy server. `findBy…` looks again and again and goes on as soon as the text is there. So the test is fast when the app is fast, and it fails only when the text really does not come.

## A large app still runs on React 17. How do you bring it to 19 without stopping the work?

[[class-components]]

### Answer

In steps that can each be released.

1. Look at the libraries first. An old test library or UI kit that reaches into the inside of React can block everything, so its replacement comes first.
2. Go to 18.3. It behaves like 18.2, and it warns about everything that is gone in 19: `ReactDOM.render`, string refs, `defaultProps` on functions, `findDOMNode`.
3. Replace `render` with `createRoot`. This is the step with the real bugs, because now React collects updates everywhere, and Strict Mode starts each effect twice. If the app has several roots, I do it page by page.
4. Let the official codemods do the typing: `npx codemod react/19/migration-recipe`.
5. Release 19 to a few visitors, watch the errors, and then go on to all.

New features go on all the time. A branch that lives for three months is the most expensive way.

### And then they ask: do you replace every `forwardRef` at once?

No, it still works in 19. New components take `ref` as an ordinary prop, and the old ones change when somebody touches them. A library that also supports React 18 has to keep `forwardRef`, because there a `ref` does not arrive in the props.

## `<Button as="a" href="/menu">`: how do you type a component that can become another element? And would you build it?

[[typescript]]

### Answer

With a type parameter for the element. `ComponentProps` brings the props that belong to it:

```tsx
type ButtonProps<T extends ElementType> = { as?: T; tone?: 'loud' | 'quiet' } & Omit<ComponentProps<T>, 'as' | 'tone'>

function Button<T extends ElementType = 'button'>({ as, tone = 'loud', ...rest }: ButtonProps<T>) {
  const Tag: ElementType = as ?? 'button'
  return <Tag className={tone} {...rest} />
}
```

Now `href` is allowed for `as="a"`, and it is a mistake without it. `as={Link}` demands a `to`.

Still, I would think twice. The messages of TypeScript become long, the editor becomes slower, and inside the component the types hardly help. It also invites people to write `as="div"`, and then the keyboard does not work. For a design system I would rather offer two components, `Button` and `ButtonLink`, which share their styles.

### And then they ask: what is `asChild`, which some libraries use for this?

The button does not draw an element of its own. It hands its props to its only child: `<Button asChild><Link to="/menu">Menu</Link></Button>`. The types stay simple, because the link keeps its own props. The price is some magic: class names, handlers and refs of both have to be merged.

## A list from a Server Component is loaded again, and the text in an open form survives. How is that possible?

[[server-rendering]]

### Answer

The server does not send HTML for this, but a description of the tree. It contains the finished output of the Server Components. For each Client Component there is only a reference: this file, this name, these props. React in the browser compares it with the tree that is already there, by the same rules as always: same place, same type, same key. So the form stays, with its text, its focus and its state.

With plain HTML, somebody would have to replace the elements, and everything in them would be lost.

It also explains what may cross the border: everything that can be written down as data. Text, numbers, dates, lists, promises, JSX, and references to Server Functions. An ordinary function or an instance of a class cannot travel.

### And then they ask: why do you see the data twice in the first answer of the server?

Once as HTML, for the eyes. And once as the description, because React needs the tree for hydration, and the code of the Server Components is not in the browser. So I pass on only what a component shows. A whole customer from the database costs twice, and everybody can read it.
