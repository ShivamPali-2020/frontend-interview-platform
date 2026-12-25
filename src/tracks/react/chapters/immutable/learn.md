# Immutable updates: objects and arrays

State can hold any value, also objects and arrays. JavaScript lets you change those in place. In React you must not. You make a **new** object and set that one. Here is why, and how to do it without pain.

## The concept

To **mutate** means to change a thing itself. To treat data as **immutable** means: once it is made, it never changes. If you need something different, you make a new version and leave the old one as it is.

Numbers and strings are like this by nature. You cannot change the number 5. You can only use 6 instead. Objects and arrays can be changed, so for them it is a decision. For React state the decision is always the same: never.

## What you will learn

- How React notices that something has changed
- How to add, change and remove things without mutation
- Why a copy can still share its inner parts with the original
- What you gain: speed, undo and fewer surprises

## In plain JavaScript

```js run
const root = document.getElementById('root')
const line = (text) => { root.innerHTML += `<p class="card">${text}</p>` }

const dish = { name: 'Paneer thali', price: 190 }

const changed = dish // not a copy, only a second name
changed.price = 200
line(`changed === dish: <b>${changed === dish}</b>. The old price is lost: ${dish.price}`)

const copy = { ...dish, price: 210 } // a new object
line(`copy === dish: <b>${copy === dish}</b>. Copy ${copy.price}, original ${dish.price}`)
```

In plain JavaScript you change an object and then call your own function to update the page. That works, because **you** know that something has changed. The object itself tells nobody. No bell rings when you write `dish.price = 200`.

## How React solves it

A library has three ways to find out that data has changed:

- **Compare everything:** field by field. That is slow for large data.
- **Watch every access:** with getters or proxies. Vue, MobX and signals work like this.
- **Ask for a new object:** then one question is enough. Is it the same object as before?

React chose the third way. The check is a single comparison, `Object.is(old, new)`, no matter how large the object is. The price is that you must make the copies. The rest of this chapter shows how to do that without pain.

[picture]

## Treat state as read-only

Numbers and strings cannot be changed. `5` stays `5`; you can only replace it. Treat objects in state the same way, although JavaScript would allow more.

Think of a printed menu in a restaurant. When a price changes, you do not write on the copies that lie on the tables. You print a new menu and hand it out. Everybody sees at once that it is new.

React works like the guest who only checks: is this the same sheet of paper as before? It compares with `Object.is`, which looks at **identity**, not at the content. The same object means "nothing changed", and React does not render.

## Copy an object with spread

`{ ...form, city: 'Pune' }` means: a new object, all fields of `form`, but with this `city`.

```tsx run
import { useState } from 'react'

export default function App() {
  const [form, setForm] = useState({ name: 'Asha', city: 'Pune' })
  return (
    <>
      <label>
        Name
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <label>
        City
        <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
      </label>
      <p className="card">{form.name} cooks in {form.city}.</p>
    </>
  )
}
```

Remove `...form` from the first field and type a name. The city disappears, because `set` **replaces** the whole object. It does not merge.

## Nested objects: copy every level on the way

Spread copies one level only. Deeper objects are still shared. So copy each level from the top to the place you change.

```tsx
setPerson({
  ...person,
  address: {
    ...person.address,
    city: 'Mumbai',
  },
})
```

If this gets long, the state is probably too deep. Make it flatter, or use the library **Immer**, which lets you write `draft.address.city = 'Mumbai'` and makes the copies for you.

## Arrays: choose the methods that return a new one

- **Add:** `[...items, item]`, not `push`
- **Remove:** `items.filter(…)`, not `splice`
- **Replace:** `items.map(…)`, not `items[0] = …`
- **Sort or reverse:** `toSorted()` and `toReversed()`, not `sort()` and `reverse()`

```tsx run
import { useState } from 'react'

type Task = { id: number; text: string; done: boolean }
let nextId = 3

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, text: 'Soak the lentils', done: true },
    { id: 2, text: 'Pack 40 boxes', done: false },
  ])

  const add = () => setTasks([...tasks, { id: nextId++, text: 'Call the rider', done: false }])
  const remove = (id: number) => setTasks(tasks.filter((task) => task.id !== id))
  const toggle = (id: number) =>
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))

  return (
    <>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <span>{task.done ? '✓' : '○'} {task.text}</span>
            <span className="row">
              <button className="quiet" onClick={() => toggle(task.id)}>{task.done ? 'Undo' : 'Done'}</button>
              <button className="quiet" onClick={() => remove(task.id)}>Remove</button>
            </span>
          </li>
        ))}
      </ul>
      <button onClick={add}>Add a task</button>
    </>
  )
}
```

Look at `toggle`. It makes a new array **and** a new object for the one task that changed. The other tasks stay the very same objects.

## A copied array still holds the old objects

`const next = [...tasks]` is a new list with the **same** tasks in it. `next[0].done = true` changes an object that the old state also uses. The list looks new, but you wrote on the printed menu.

## What you gain

- Rendering can be skipped safely: same object, same content.
- Old states stay intact, so undo and history become easy.
- Photographs from earlier renders never change behind your back.

## When it goes wrong

- **A change appears only after you click something else.** You mutated the state. React did not notice, and a later render for another reason showed it.
- **Undo brings back the new version.** The old and the new state share an inner object, and you changed that one. Copy each level on the way.
- **Three rows change at once.** They are the same object, for example from `Array(3).fill({ count: 0 })`. Make one for each row: `Array.from({ length: 3 }, () => ({ count: 0 }))`.
- **Every row renders after a tiny change.** You copied everything, for example with `structuredClone`. Now each part is new, and React can no longer skip what stayed the same. Copy only the path to the change.

## Words to know

- **Mutation**: changing an object or array in place.
- **Reference**: the address of an object. `===` compares addresses, not contents.
- **Shallow copy**: a new outer object with the old inner ones. Spread makes one.
- **Structural sharing**: the new version reuses all parts that did not change.
- **Immer**: a library that lets you write mutations and makes the copies for you.

## Try it yourself

1. In the example with the tasks, add a button "To the top" that moves a task to the first place.
2. Give each task a nested object, `who: { name: 'Ravi' }`, and a button that changes the name. Count the levels that you have to copy.
3. Add "Undo". Keep the previous list in a second state. Why is that so easy here?

## Recap

- Replace objects and arrays in state, never change them.
- Spread copies one level. Copy each level down to the change.
- `map`, `filter` and `[...]` instead of `push`, `splice` and assignment.
- React only asks: is it the same object?
