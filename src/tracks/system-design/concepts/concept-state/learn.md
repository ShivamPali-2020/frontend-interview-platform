# Where state lives

Most people ask which library is best for state. The better question comes before: where does this value belong? If it lives in the wrong place, a reload loses it, a friend does not see it, or two hundred components work for one letter. This lesson is about five places, and one question for each.

## What goes wrong

In a shop, somebody looks for shoes. They type a word, find the right ones and send the link to a friend. The friend opens it and sees 200 products. Then they reload the page themselves, and the word is gone. In the evening, they come back to the open tab and buy something for the price of the afternoon.

And with each letter that they typed, the header, the menu and the footer drew themselves again, although nothing in them has changed.

## The idea: ask the value where it wants to live

[picture]

| Ask | If yes, it lives in |
| --- | --- |
| Does it belong to the server? | A cache, which knows that it is only a copy |
| Should a reload, the back button or a friend see the same? | The address |
| Does only one component need it? | This component |
| Do some neighbours need it? | The parent that is closest to all of them |
| Do many need it who are far away from each other? | Context, or a store |

Go through it from top to bottom. The first yes wins.

## How it works: the address

What somebody would send to a friend belongs into the address: a search, filters, a tab, a page number.

```tsx
const [params, setParams] = useSearchParams()
const word = params.get('word') ?? ''

<input value={word} onChange={(event) => setParams({ word: event.target.value }, { replace: true })} />
```

With `replace`, a letter is not a step for the back button. And remember that everybody can write into an address. So check what you read there, like every input.

## How it works: who draws again

React normally draws a component again when its parent draws again. So the higher a value lives, the more work each change makes. Move it down, as close as possible to those who need it.

`memo` skips components whose props are the same, and the React Compiler does this by itself. That saves work. But it does not bring back the word after a reload, and it does not make an old price new.

## How it works: the server’s data is only borrowed

Products, messages and prices do not belong to your page. You have a copy, and it gets older while somebody looks at it.

A cache for server data takes care of that. It shares one answer between all components that need it, and asks again when the copy is old, for example when somebody comes back to the tab. If you also put the products into a store, there are two truths, and one of them is wrong.

## How it works: what you can work out is no state

```js
const shown = products.filter((product) => product.name.includes(word))
const total = cart.reduce((sum, { price, count }) => sum + price * count, 0)
```

A filtered list, a sum, “is the form valid”: work it out while you draw. If you save it, you have to keep it in step for ever, and one day somebody forgets it.

## Choose

| You have | Put it into | It costs |
| --- | --- | --- |
| A search, a filter, a tab | The address | Everything is text there, so check it when you read it |
| An open menu, a half-typed word | The component | After a reload it is gone, and that is fine |
| A cart, a theme, who is signed in | A store or context, saved if it should survive | Everybody can reach it, so allow only a few named changes |
| Products, messages, prices | A cache for server data | You decide how old they may be |

## Words to know

- **Lifting state up:** move it to the parent that is closest to everybody who needs it.
- **Server state:** a copy of something that belongs to the server.
- **Derived state:** something that you can work out from other values.
- **Prop drilling:** handing a value through components that do not need it.
- **Source of truth:** the one place that is right if two places disagree.

## Say it in one minute

“For each value I ask who owns it. What belongs to the server lives in a cache that knows how old it is. What belongs into a link lives in the address, so that a reload, the back button and a friend see the same. Everything else begins in the component that needs it, and only moves up when somebody else needs it, too. A store is for the few things that many need who are far away from each other. And what I can work out, I do not save. If something is slow then, I look at who draws again, before I add `memo`.”
