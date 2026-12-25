# Components and JSX

A web page is made of pieces: a header, a menu, a card, a button. In React each piece is a **component**. Once you can write one, you can build a whole app, because an app is only components inside components.

## The concept

A component is one piece of the screen, together with everything that belongs to it: its markup, its data and its behaviour. A page then becomes a tree of pieces. `App` contains a `Menu`, and the `Menu` contains many `Dish` cards.

Behind it is a bigger idea, the most important one in React: **you describe the result, not the steps**. Compare two ways to get a coffee. "Grind the beans, heat the water, pour slowly" is a list of steps. "A cappuccino, please" is a description, and somebody else takes care of the steps. The first style is called **imperative**, the second **declarative**. React code is declarative.

## What you will learn

- What a component is, and how to write one
- What JSX is, and what it turns into
- What React does for you that plain JavaScript leaves to you
- When to split a component, and where to put the parts

## In plain JavaScript

Can you do this without React? **Yes.** React itself is written in JavaScript, so it has no secret powers. Here is a small menu without it.

```js run
const root = document.getElementById('root')

function createDish(name, price) {
  const card = document.createElement('div')
  card.className = 'card'
  const title = document.createElement('h3')
  title.textContent = name
  const cost = document.createElement('p')
  cost.textContent = '₹' + price
  card.append(title, cost)
  return card
}

root.append(createDish('Paneer thali', 190), createDish('Curd rice', 120))

// The price changes. Now you must find the right element and repair it.
setTimeout(() => {
  root.children[1].querySelector('p').textContent = '₹130'
}, 2000)
```

Creating the cards is fine. `createDish` can be used again and again, almost like a component. The trouble starts with the **change**. Look at the last lines: you have to know where the price is on the page, find it and repair it.

With two cards this is easy. Now add a cart, a search, a login and a "sold out" label. Every change must repair every place that shows the data. Forget one, and the page tells a lie. So it is not impossible in plain JavaScript. It becomes too much to keep in your head.

## How React solves it

React takes over the repairing. You only write a function that goes from data to markup. The rest happens like this:

1. React calls your component. The JSX creates small plain objects, such as `{ type: 'h3', props: { children: 'Paneer thali' } }`. They are only descriptions and are called **React elements**.
2. React builds the real page from these descriptions.
3. When the data changes, React calls your component again and gets a new description.
4. It compares the new description with the last one, and changes only what is different on the real page.

This comparison is called **reconciliation**. People often call the descriptions the **virtual DOM**. Chapter [[internals]] looks inside.

| Your task | Plain JavaScript | React |
| --- | --- | --- |
| Create something | `createElement`, `append` | Write JSX |
| Change something | Find the element and repair it | Change the data |
| Remove something | Remove the element and its listeners | Stop returning it |
| Show text from users | `innerHTML` can run foreign code | JSX makes text safe by itself |

One honest remark, because interviewers like to ask: React is **not faster** than perfect code written by hand. It does extra work for the comparison. It is fast enough, and your code stays understandable when the app grows. That is the deal.

The picture shows how React gets from your component names to a page.

[picture]

## A component is a function that returns markup

Think of a kitchen stamp. You carve it once, and then you can press it on every lunch box. A component is that stamp. You write it once and use it wherever you need it.

Three steps make a component: write a function, give it a name with a **capital letter**, and return some markup.

```tsx run
function Dish() {
  return (
    <div className="card">
      <h3>Paneer thali</h3>
      <p>Cooked by Asha, ready at 12:30</p>
    </div>
  )
}

export default function App() {
  return (
    <>
      <h1>Today</h1>
      <div className="grid">
        <Dish />
        <Dish />
        <Dish />
      </div>
    </>
  )
}
```

Run it, then change "Asha" to another name. You edit one place, and all three cards follow. That is the main reason why components exist.

## Why the capital letter matters

React looks at the first letter to decide what you mean.

- `<section>` is lowercase, so React creates the HTML tag.
- `<Dish />` starts with a capital, so React calls your function `Dish`.

If you name the function `dish` and write `<dish />`, React looks for an HTML tag called "dish". Your function never runs, and the page shows nothing.

## JSX looks like HTML, but it is stricter

The markup inside JavaScript is called **JSX**. A build tool turns it into plain function calls. That explains its three rules.

- **Return one parent.** A function can only return one value. Wrap several elements in a `<div>`, or in a **Fragment**, `<>…</>`, which adds nothing to the page.
- **Close every tag.** `<img />` and `<br />`, not `<img>` and `<br>`.
- **Use camelCase for most attributes.** `className`, not `class`, because `class` is a reserved word in JavaScript. `onClick`, not `onclick`. The exceptions are `aria-*` and `data-*`.

## Curly braces open a window to JavaScript

Inside JSX, `{ }` means "JavaScript from here". You can put any **expression** in it: a variable, a sum, a function call. You cannot put an `if` or a `for` there, because those are statements and have no value.

```tsx run
const chef = { name: 'Asha', city: 'Pune', since: 2019 }

export default function App() {
  const years = new Date().getFullYear() - chef.since
  return (
    <div className="card">
      <h2>{chef.name.toUpperCase()}</h2>
      <p>Cooks in {chef.city} for {years} years.</p>
      <p style={{ color: '#c2410c', fontWeight: 600 }}>Next lunch: {12 + 1}:00</p>
    </div>
  )
}
```

The double braces in `style={{ … }}` are nothing special. The outer pair opens JavaScript, and the inner pair is an ordinary object.

## Keep components at the top level

Never define a component inside another component.

```tsx
export default function App() {
  function Dish() { … }   // Wrong: a new Dish function on every render
  return <Dish />
}
```

On every render React sees a new function, believes it is a different component, and throws the old one away with its state. Define both at the top level, side by side.

## When to split, and into which file

There is no rule about the number of lines. Split when a piece has its own name in your head, such as "the header" or "the dish card", when it appears more than once, or when you must scroll to understand it.

Small components can share a file. When a component is used elsewhere, move it to its own file, `export` it there and `import` it here.

## When it goes wrong

- **The page stays empty, and the console says "The tag <dish> is unrecognized in this browser".** The name starts with a small letter, so React created an unknown HTML tag.
- **"Adjacent JSX elements must be wrapped in an enclosing tag."** You returned two elements side by side. Put `<>…</>` around them.
- **The component shows nothing, and there is no error.** The word `return` stands alone, and the JSX begins on the next line. JavaScript then returns `undefined`. Open a bracket on the same line: `return (`.
- **"Functions are not valid as a React child."** You wrote `{Dish}` instead of `<Dish />`.

## Words to know

- **Component**: a function with a capital letter that returns JSX.
- **JSX**: markup inside JavaScript. A build tool turns it into function calls.
- **React element**: the small object that JSX creates. It describes what should be on the page.
- **Virtual DOM**: a common name for the tree of these objects.
- **Reconciliation**: comparing the new tree with the old one to find what must change.
- **Declarative**: describing the result instead of the steps.

## Try it yourself

1. In the first React example, write a second component `Kitchen` that shows the name of a cook and a city. Use it twice.
2. Put `<Dish />` inside `Kitchen`, so that each kitchen shows a dish. You have built a tree with three levels.
3. In the example with the curly braces, add a line that says how many days are left until Sunday. Calculate it above the `return`.

## Recap

- A component is a function with a capital letter that returns JSX.
- You write it once and use it many times.
- JSX needs one parent, closed tags and camelCase.
- `{ }` takes any JavaScript expression.
- Define components at the top level of a file.
