# Context: passing data deeply

Props are wonderful as long as the way is short. When ten layers pass on a value that only the last one needs, it becomes a burden. **Context** lets a parent offer a value to everything below it, without passing it by hand.

## The concept

Some values belong to a whole **area** of the page: the language, the theme, the signed-in person. Passing them as props means handing them through every layer in between. It is like a letter for somebody on the tenth floor, handed from floor to floor by people it does not concern. This is called **prop drilling**.

Context works like the radio station of the building. One sends, and whoever needs it switches on. You know the idea from CSS too. Set `color` on a box, and all text inside has this colour, however deep it is, until an inner box sets another.

## What you will learn

- What prop drilling is, and when it is really a problem
- How to create, provide and read a context
- Why context is not a state manager
- What to try before you use it

## In plain JavaScript

The usual way is a global variable. Everyone can reach it. But nobody hears when it changes.

```js run
const root = document.getElementById('root')
let language = 'en' // one value for the whole page

const title = () => (language === 'en' ? 'Menu for today' : 'आज का मेनू')
const footer = () => (language === 'en' ? 'See you tomorrow' : 'कल मिलते हैं')

root.innerHTML = `<h2>${title()}</h2><p>${footer()}</p><button>हिन्दी</button>`
root.querySelector('button').onclick = () => {
  language = 'hi'
  root.querySelector('h2').textContent = title()
  // The footer reads the same variable, but nobody told it.
}
```

There is a second limit. A global variable has only **one** value. You cannot say: "The preview on the right is in Hindi, and the rest in English." And on a server, all visitors would share it.

## How React solves it

`useContext(LanguageContext)` does two things. It walks up the tree to the closest provider and reads its value. And it **subscribes** the component: when the provider gets a new value, React renders all readers, even if nothing between them was rendered.

Because the provider is part of the tree, each area can have its own value. Put a second provider around the preview, and only the preview changes.

For colours and spacing there is often something even simpler. CSS variables are inherited in the same way, and they need no render at all. Chapter [[styling]] builds a dark theme with them.

[picture]

## Three steps

- **Create** the context, usually in its own file.
- **Provide** a value around a part of the tree.
- **Use** it in any component below.

```tsx run
import { createContext, useContext, useState } from 'react'

const ThemeContext = createContext('light')

function Card() {
  return <Title /> // knows nothing about the theme
}

function Title() {
  const theme = useContext(ThemeContext)
  return <h2 className={theme === 'dark' ? 'badge off' : 'badge'}>The theme is {theme}</h2>
}

export default function App() {
  const [theme, setTheme] = useState('light')
  return (
    <ThemeContext value={theme}>
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>Switch</button>
      <Card />
      <ThemeContext value="dark">
        <Card />
      </ThemeContext>
    </ThemeContext>
  )
}
```

`useContext` finds the **closest** provider above. That is why the second card always says "dark". The value given to `createContext` is only used when there is no provider at all.

In older code you will see `<ThemeContext.Provider value={…}>`. It means the same.

## Context carries, it does not store

Context is not a state manager. The state still lives in `useState` or `useReducer` in some component. Context only transports it. When the value changes, every component that reads this context renders again.

## Try two other things first

The official docs are clear about this: context is tempting, and easily used too much.

- **Just pass the props.** It is not elegant, but everybody can see where the data comes from.
- **Pass components as `children`.** Often the layers in between do not need the data at all. `<Layout><Posts posts={posts} /></Layout>` is better than `<Layout posts={posts} />`.

## Good uses

- Theme and language
- The signed-in user
- The current route, inside a router
- A reducer whose state is needed in many places of one area

They have one thing in common: many distant components need the value, and it does not change all the time.

## Reducer and context together

For a larger area, put both in one file: the state, `dispatch`, and small hooks to read them. The components then only see `useTasks()`.

```tsx run
import { createContext, useContext, useReducer, type ReactNode } from 'react'

type Action = { type: 'added'; dish: string } | { type: 'emptied' }
const OrderContext = createContext<{ dishes: string[]; dispatch: (action: Action) => void } | null>(null)

function reducer(dishes: string[], action: Action) {
  return action.type === 'added' ? [...dishes, action.dish] : []
}

function OrderProvider({ children }: { children: ReactNode }) {
  const [dishes, dispatch] = useReducer(reducer, [])
  return <OrderContext value={{ dishes, dispatch }}>{children}</OrderContext>
}

function useOrder() {
  const order = useContext(OrderContext)
  if (!order) throw new Error('useOrder needs an OrderProvider above it')
  return order
}

function Buttons() {
  const { dispatch } = useOrder()
  return (
    <div className="row">
      <button onClick={() => dispatch({ type: 'added', dish: 'Dal' })}>Add dal</button>
      <button className="quiet" onClick={() => dispatch({ type: 'emptied' })}>Empty</button>
    </div>
  )
}

const Summary = () => <p>Order: {useOrder().dishes.join(', ') || 'nothing yet'}</p>

export default function App() {
  return <OrderProvider><Buttons /><Summary /></OrderProvider>
}
```

The error in `useOrder` is worth its one line. It turns "cannot read properties of null" into a sentence that tells you what to do.

## When it goes wrong

- **You always get the default value.** There is no provider **above** the component. A component also cannot read the provider that it renders itself.
- **All readers render, although nothing changed.** `value={{ user, logout }}` is a new object at each render of the provider. Keep it stable with `useMemo`, or split the context. The React Compiler can do this for you.
- **Nobody knows who changed the value.** You passed the raw `setState` down. Offer functions with a meaning instead, such as `signOut()`.
- **A component cannot be used alone, for example in a test.** It needs the provider. That is the price of context, so do not use it for everything.

## Words to know

- **Provider**: the component that offers a value to everything below it.
- **Consumer**: a component that reads the value.
- **Prop drilling**: passing props through layers that do not need them.
- **Default value**: used only if there is no provider above.
- **Subscription**: the reader is rendered when the value changes.

## Try it yourself

1. In the first React example, wrap a third `Card` in two providers with different themes. Which one wins?
2. In the second example, show the number of dishes next to the buttons. You need no new prop.
3. Split `OrderContext` into two, one for `dishes` and one for `dispatch`, and log the renders of `Buttons`. Why is it silent now?

## Recap

- Create, provide, use. The closest provider wins.
- Context transports a value. It does not hold the state.
- Try props and `children` first.
- Good for values that many need and that change rarely.
