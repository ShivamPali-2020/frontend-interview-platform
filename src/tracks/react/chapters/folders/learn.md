# Folder structure: from a design to files

You can write components. Now: how do you get from a picture to a component tree, and from many components to folders in which twelve people can work? React has a clear recipe for the first part. For the second it deliberately has no rule, so you need principles.

## The concept

Structure is not about beauty. It is about **change**. A good structure puts things that change together in one place, and keeps things apart that have nothing to do with each other. Programmers call this high **cohesion** and low **coupling**.

The test is simple. Take a typical wish, such as "a coupon may take off at most 100 rupees". How many folders do you have to open? And how sure are you that nothing else breaks?

## What you will learn

- How to turn a design into components in five steps
- When folders by type are enough, and when to group by feature
- What the public door of a feature is
- Which three rules keep a large project healthy

## In plain JavaScript

Before we get to folders: React changes the **order** in which you think. In plain JavaScript you start with the events.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <label>Search <input></label>
  <table><tr><td>Paneer thali</td></tr><tr><td>Dal tadka</td></tr><tr><td>Curd rice</td></tr></table>
  <p>3 dishes</p>`

// "When this happens, which parts of the page do I have to change?"
root.querySelector('input').oninput = (event) => {
  let count = 0
  for (const row of root.querySelectorAll('tr')) {
    const match = row.textContent.toLowerCase().includes(event.target.value.toLowerCase())
    row.hidden = !match
    if (match) count++
  }
  root.querySelector('p').textContent = `${count} dishes`
}
```

It is short, and it works. But look closely: the **page itself is the database**. To find out which dishes exist, the code reads the table. Now add sorting, stock and a second filter, and every function has to understand the HTML of the others.

## How React solves it

React makes you start from the other end. First comes the data, then the components, then the smallest state. The events come last. The next section shows these five steps.

About **folders**, React deliberately says nothing. There is no official structure. Frameworks such as Next.js bring rules for routes, and the rest is up to you and your team. That is why interviewers ask about it. They want to hear reasons, and not a list of names.

## Thinking in React: five steps

This is the method from the official docs. Say it aloud in an interview, and you will never sit in front of an empty editor.

- **Break the design into components.** Draw boxes. If the data has a good shape, the boxes often follow it.
- **Build a static version.** Only props, no state. A lot of typing, little thinking.
- **Find the smallest state.** Everything you can calculate is not state.
- **Decide where the state lives.** The closest common parent of everyone who needs it.
- **Add the way back up.** Pass functions down, so that children can report events.

```tsx run
import { useState } from 'react'

const DISHES = [
  { name: 'Paneer thali', kitchen: 'Asha', stock: 4 },
  { name: 'Dal tadka', kitchen: 'Asha', stock: 0 },
  { name: 'Curd rice', kitchen: 'Ravi', stock: 9 },
]

export default function DishTable() {
  // Step 3: two states are enough. The visible dishes are calculated.
  const [query, setQuery] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  return (
    <>
      <SearchBar query={query} onQuery={setQuery} onlyAvailable={onlyAvailable} onOnlyAvailable={setOnlyAvailable} />
      <Rows query={query} onlyAvailable={onlyAvailable} />
    </>
  )
}

type SearchBarProps = { query: string; onQuery: (q: string) => void; onlyAvailable: boolean; onOnlyAvailable: (v: boolean) => void }

function SearchBar({ query, onQuery, onlyAvailable, onOnlyAvailable }: SearchBarProps) {
  return (
    <>
      <label>Search <input value={query} onChange={(e) => onQuery(e.target.value)} /></label>
      <label><input type="checkbox" checked={onlyAvailable} onChange={(e) => onOnlyAvailable(e.target.checked)} /> Only available</label>
    </>
  )
}

function Rows({ query, onlyAvailable }: { query: string; onlyAvailable: boolean }) {
  const visible = DISHES.filter((d) => d.name.toLowerCase().includes(query.toLowerCase()) && (!onlyAvailable || d.stock > 0))
  return <ul>{visible.map((d) => <li key={d.name}><span>{d.name}, {d.kitchen}</span><span className={d.stock ? 'badge' : 'badge off'}>{d.stock}</span></li>)}</ul>
}
```

Find the five steps in this code before you go on.

## Folders by type: tidy, until it grows

Most projects start like this:

```
components/  hooks/  utils/  types/  api/
```

With twenty files that is perfect. With four hundred, one small change touches five folders, and `components/` is a drawer in which everything lies next to everything. Knives, batteries and birthday candles, all in one drawer called "things".

## Folders by feature: what changes together lives together

```
app/        routes, providers, the start of the app
features/
  cart/     CartPage.tsx  useCart.ts  cart.api.ts  index.ts
  menu/     …
shared/     Button, formatPrice: used by many, knows no feature
```

A kitchen is organised like this: there is a corner for baking, with the flour, the scales and the tins. You do not walk across the room for each thing.

- A new developer finds the cart by looking at the folder names.
- A feature can be removed by deleting one folder.
- Two teams rarely change the same files.

[picture]

## Three rules that keep it healthy

- **One door per feature.** `index.ts` exports what others may use. Nobody imports `features/cart/internal/…`.
- **One direction.** `app` may use `features`, `features` may use `shared`. Never the other way round.
- **Features do not know each other,** or only through their door. If two need the same thing, `app` connects them, or the thing moves to `shared`.

Rules that are only in a document are forgotten. Let the linter check them (`no-restricted-imports`, or a plugin for boundaries).

## Start small

Do not build empty folders for a future that may not come. One file, then a few files, then folders by type, and folders by feature when you start searching. Moving files is cheap.

And leave copies alone for a while. The wrong shared component, with a new option for each user, is more expensive than two similar ones.

## When it goes wrong

- **Nobody knows where a new file belongs.** There is no rule, or only a rule by file type. Ask: "With which feature would this file be deleted?"
- **A component is `undefined` when the app starts.** Two files import each other in a circle. Connect the two features one level higher.
- **`shared` becomes the new drawer for everything.** Move only things there that at least two features use, and that know nothing about your business.
- **The dev server gets slow, or splitting does not work.** Huge `index.ts` files that export everything again pull in too much. Have one small door per feature, and not one in each folder.

## Words to know

- **Cohesion**: things that belong together are together.
- **Coupling**: how strongly parts depend on each other.
- **Colocation**: a file lives next to the code that uses it, together with its test and its styles.
- **Barrel file**: an `index.ts` that only exports things from other files.
- **Monorepo**: several apps and packages in one repository.

## Try it yourself

1. Add a filter by kitchen to the React example. Go through the five steps. Which state is new, and where does it live?
2. Split the example into three files with "New file". Which of them would you export from an `index.ts`?
3. Take a page that you use every day, draw boxes on a screenshot, and name the components.

## Recap

- Boxes, static version, smallest state, its place, the way back up.
- Group by feature when the project grows.
- One door per feature, and imports in one direction.
- Move something to `shared` only when it is really shared.
