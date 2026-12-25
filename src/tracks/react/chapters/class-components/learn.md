# Class components: reading older code

Until 2019, a component with state had to be a class. Such components are still everywhere: in companies, in libraries, and in interviews. You do not have to write them any more. But you should be able to read them, repair them, and translate them.

## The concept

Think of an old recipe in your family. It measures in handfuls and cups, and the oven has no degrees, only "hot". The dish is the same as today. You only need to know how much a handful is.

A class component has the same ingredients that you know: props, state, rendering, and things that must start and stop. It only calls them by other names, and it keeps them in another place: in an object that is called `this`.

## What you will learn

- How to read a class component from top to bottom
- Why `this` gets lost, and what the old repairs mean
- Which mistake is hidden in half of all old classes
- How to translate a class into a function, and when to leave it alone

## In plain JavaScript

A class is a plan for objects. `this` means "the object that this method was called on". This works well until somebody takes the method away from its object.

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Call the method</button> <button class="quiet">Hand it over</button> <p></p>'
const [call, handOver, text] = root.children

class Counter {
  count = 0
  add() {
    this.count = this.count + 1
    text.textContent = `The count is ${this.count}`
  }
}
const counter = new Counter()

call.onclick = () => counter.add()

handOver.onclick = () => {
  const add = counter.add     // only the function, without its object
  try { add() } catch (error) { text.textContent = error.message }
}
```

The second button fails: "Cannot read properties of undefined (reading 'count')". The function is the same, but nobody has called it **on** the counter. Remember this message. In class components you meet it all the time, because React components hand their methods over to buttons.

## How React solves it

React makes one object from your class for each component on the page. The object lives as long as the component, and it carries the props and the state with it.

| In a function | In a class |
| --- | --- |
| the function itself | the method `render()` |
| `props` | `this.props` |
| `const [count, setCount] = useState(0)` | `state = { count: 0 }` |
| `setCount(1)` | `this.setState({ count: 1 })` |
| `useRef()` | a field, such as `this.timer` |
| effects | the lifecycle methods |

Here is a complete one:

```tsx run
import { Component } from 'react'

class Amount extends Component<{ dish: string }> {
  state = { lunches: 1, spice: 'mild' }

  add = () => {
    this.setState({ lunches: this.state.lunches + 1 })
  }

  render() {
    return (
      <p className="card">
        {this.state.lunches} × {this.props.dish}, {this.state.spice}{' '}
        <button onClick={this.add}>+</button>
      </p>
    )
  }
}

export default function App() {
  return <Amount dish="Rajma chawal" />
}
```

Two things are different from what you know:

- **`setState` merges.** You pass only `lunches`, and `spice` stays. A setter from `useState` replaces the whole value.
- **`add` is an arrow function.** An arrow function keeps the `this` of the place where it was made, so the button can call it alone. Change it to `add() { … }`, click, and read the error in the preview.

In older classes you will find another repair for the same problem, a line in the constructor: `this.add = this.add.bind(this)`. It means: "make a copy of this method that never forgets its object".

## The same life, sorted differently

Chapter [[lifecycle]] had the table: `componentDidMount` runs after the mount, `componentDidUpdate` after every update, and `componentWillUnmount` at the end. So a class is sorted by **moment**. Everything that starts is in one method, and everything that stops is in another one, no matter what it belongs to.

[picture]

With Hooks, you sort by **topic**. That is the real reason why they exist. It is not that they are shorter. What belongs together stands together.

## The mistake in half of all old classes

Here is a class with a live line to a kitchen. Everything looks tidy:

```tsx
componentDidMount() {
  this.line = connect(this.props.city)
}
componentWillUnmount() {
  this.line.close()
}
```

What happens when `city` changes from Pune to Mumbai? The component is not mounted again, only updated. The heading says Mumbai, and the line still goes to Pune. The third method is missing:

```tsx
componentDidUpdate(before) {
  if (before.city !== this.props.city) {
    this.line.close()
    this.line = connect(this.props.city)
  }
}
```

The comparison is important. `componentDidUpdate` runs after **every** update, also after those that have nothing to do with the city.

With an effect, you write start and stop once, and `[city]` does the rest. You cannot forget the update, because it is not a case of its own.

## From a class to a function

1. The content of `render()` becomes the content of the function. Every `this.props` becomes a parameter.
2. Each field of the state becomes its own `useState`. Fields that always change together become a reducer.
3. Methods become functions inside the component.
4. Do not translate the lifecycle methods one by one. Ask what they keep in step, and write **one effect for each thing**.
5. Fields such as `this.timer` often disappear, because the effect can keep them in a variable. What is left becomes a ref.

There is one trap. `this.props` always means the **newest** props. A function remembers the props of its own render. Click both buttons, and then change the dish within two seconds:

```tsx run
import { Component, useState } from 'react'

class OldButton extends Component<{ dish: string }> {
  order = () => {
    setTimeout(() => console.log('class: you have ordered', this.props.dish), 2000)
  }
  render() {
    return <button onClick={this.order}>Order (class)</button>
  }
}

function NewButton({ dish }: { dish: string }) {
  function order() {
    setTimeout(() => console.log('function: you have ordered', dish), 2000)
  }
  return <button onClick={order}>Order (function)</button>
}

export default function App() {
  const [dish, setDish] = useState('Rajma')
  return (
    <>
      <OldButton dish={dish} /> <NewButton dish={dish} />
      <h2>{dish}</h2>
      <button className="quiet" onClick={() => setDish(dish === 'Rajma' ? 'Biryani' : 'Rajma')}>Other dish</button>
    </>
  )
}
```

The class names a dish that nobody ordered. The function names the right one. Usually the function repairs a bug that nobody had noticed. But sometimes the old code needs the newest value, and then you have to say so, with a ref or an Effect Event.

## More from the same time

Older code contains a few other things that you hardly write today:

| In old code | Today |
| --- | --- |
| `createRef()` | `useRef()` |
| `forwardRef(…)` | `ref` is a prop like any other (chapter [[refs]]) |
| `static getDerivedStateFromProps` | calculate while rendering, or use a `key` (chapter [[reset-state]]) |
| `defaultProps` | a default value: `{ spice = 'mild' }` |
| `propTypes` | TypeScript (chapter [[typescript]]) |

Be careful with the last two. React 19 ignores `propTypes` everywhere, and `defaultProps` on functions. It does not warn you.

## Must everything be rewritten?

No. React still supports classes, and both kinds work side by side. The docs only advise against writing new ones. Translate a class when you have to change it anyway, and when you have a test that tells you whether it still does the same.

One class will stay: the **error boundary**. There is no Hook for catching the errors of other components. Chapter [[error-boundaries]] shows it.

## When it goes wrong

- **"Cannot read properties of undefined (reading 'setState')."** A method was handed over without its object. Make it an arrow function.
- **The heading is new, the data is old.** Something was started in `componentDidMount`, and `componentDidUpdate` is missing.
- **"Maximum update depth exceeded."** `componentDidUpdate` sets the state without comparing. Each update causes the next one.
- **Two `setState` calls add only one.** Both read the same `this.state`. Pass a function: `this.setState((s) => ({ count: s.count + 1 }))`.
- **"Invalid hook call."** Hooks do not work in classes. Write a small function component that uses the Hook, and render it inside the class.

## Words to know

- **Class component**: a class that extends `Component` and has a `render` method.
- **Instance**: the object that React makes from the class, one for each component on the page.
- **Lifecycle method**: a method that React calls at a certain moment, such as `componentDidMount`.
- **`PureComponent`**: a class that skips its render if props and state are the same. Functions use `memo`.

## Try it yourself

1. Translate `Amount` into a function, with two states. Which lines disappear?
2. In the example with the two buttons, change the class so that it names the dish that was ordered. You need one more line.
3. Find a class component on the internet that is older than 2018. Where does it start something, and does it survive a change of its props?

## Recap

- A class component has the same parts as a function. They hang on `this`.
- Classes are sorted by moment, Hooks by topic.
- Look for a missing `componentDidUpdate` first.
- Translate when you touch it, not all at once. Keep the error boundary.
