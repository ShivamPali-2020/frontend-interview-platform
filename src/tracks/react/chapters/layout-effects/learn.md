# Layout effects: measure before anyone looks

Sometimes a component has to know how large it is before it knows where it belongs: a bubble next to a button, a menu at the edge of the window. If you measure too late, everybody sees it jump. `useLayoutEffect` lets you measure and correct **before** the browser shows the page.

## The concept

Think of a theatre between two scenes. The curtain is closed. People carry the furniture onto the stage, notice that the sofa blocks the door, and move it. Then the curtain opens, and the audience sees a finished room.

- `useLayoutEffect` works **behind the closed curtain**.
- `useEffect` usually starts when the curtain is open. If you move the sofa now, everybody watches.

So why not do everything behind the curtain? Because the audience is waiting. As long as you work there, nobody sees anything.

## What you will learn

- What the browser does between your code and the picture on the screen
- Why something jumps, and how to stop it
- Why a component sometimes renders twice, on purpose
- What you should try first, because layout effects have a price

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Correct at once</button> <button class="quiet">Correct a moment later</button><div class="card" style="position:relative;height:150px;margin-top:16px"></div>'
const [atOnce, later, box] = root.children

function open(when) {
  box.innerHTML = '<p style="position:absolute;top:0;margin:0;padding:10px;background:#7c2d12;color:#fff">Contains peanuts</p>'
  const bubble = box.firstChild
  // It belongs at the bottom. For that, we need to know its height.
  when(() => { bubble.style.top = `${box.clientHeight - bubble.offsetHeight}px` })
}

atOnce.onclick = () => open((correct) => correct())
later.onclick = () => open((correct) => setTimeout(correct, 100))
```

Both buttons do the same: create the bubble at the top, measure it, move it down. With the first one, you never see it at the top. With the second one, you do.

The browser cannot draw while JavaScript is running. Whatever you change in one go appears in one go. In plain JavaScript this is easy, because you decide when the page changes. In React you do not: React changes the page **after** your function has returned.

## How React solves it

React gives you a moment that lies exactly in between. When it has changed the page, and before it lets the browser draw, it calls your layout effects.

| | `useEffect` | `useLayoutEffect` |
| --- | --- | --- |
| Runs | usually after the browser has painted | before the browser paints |
| Does somebody see the state before? | often, yes | never |
| Does the page wait for it? | no | yes |
| Good for | almost everything | measuring, and correcting what you have measured |

You write both in the same way, with a dependency list and a cleanup.

## From your code to the screen

After a change, the browser works in three steps:

1. **Style**: which rules apply to which element?
2. **Layout**: how large is everything, and where does it stand?
3. **Paint**: draw it.

React only changes elements. It does not know sizes, because the browser works them out in step 2. If you ask an element for its size, for example with `getBoundingClientRect()`, the browser does steps 1 and 2 immediately and answers. It does not paint for that. So you can measure behind the curtain.

[picture]

## Render, measure, render again

How can a component use its own height, if there is no height before the first render? It renders twice. The first render is a guess, and nobody sees it.

```tsx run
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

function Bubble({ hook }: { hook: typeof useEffect }) {
  const bubble = useRef<HTMLParagraphElement>(null)
  const [height, setHeight] = useState(0)

  hook(() => {
    setHeight(bubble.current!.offsetHeight)
  }, [])

  // An old phone: rendering takes a while.
  const end = performance.now() + 150
  while (performance.now() < end) {}

  return (
    <p ref={bubble} className="card" style={{ position: 'relative', top: 150 - height }}>
      I am {height} pixels high.
    </p>
  )
}

export default function App() {
  const [hook, setHook] = useState<'useEffect' | 'useLayoutEffect'>()
  return (
    <>
      <button onClick={() => setHook('useEffect')}>useEffect</button>{' '}
      <button onClick={() => setHook('useLayoutEffect')}>useLayoutEffect</button>
      {hook && <Bubble key={hook} hook={hook === 'useEffect' ? useEffect : useLayoutEffect} />}
    </>
  )
}
```

Switch between the two. With `useEffect` you can read "0 pixels" for a moment, at the wrong place. With `useLayoutEffect` you never do. The component still renders twice, but React does both renders before the curtain opens.

There is a detail that confuses people. After a click, React may run `useEffect` early, too, so that sometimes nothing seems to jump. Do not rely on it. If the person must not see the first version, use `useLayoutEffect`.

## Keep the place in a list

Measuring is not the only use. Scrolling is another: a chat should show the newest message, without a moment in which it is still further up.

```tsx run
import { useLayoutEffect, useRef, useState } from 'react'

export default function App() {
  const [messages, setMessages] = useState(['Namaste!', 'Is lunch on its way?', 'Yes.', 'With extra pickle?'])
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    box.current!.scrollTop = box.current!.scrollHeight
  }, [messages])

  return (
    <>
      <div ref={box} style={{ height: 170, overflow: 'auto' }}>
        {messages.map((text, i) => <p key={i} className="card">{text}</p>)}
      </div>
      <button onClick={() => setMessages([...messages, `Message ${messages.length + 1}`])}>Send</button>
    </>
  )
}
```

## Try something else first

A layout effect holds the whole page back, and it lets the component render twice. So ask first:

- **Can CSS do it?** Sizes, columns, "never wider than the window": this is what CSS is for. All current browsers can even place a bubble next to its button and turn it round when there is no room. This is called **anchor positioning**.
- **Do you need the number at all?** If you know the size, because it is always 40 pixels, write it down.
- **Must it happen before painting?** Saving, loading, counting visits, connecting: nobody sees these. They belong in `useEffect`.

What remains is small: measure, correct, and scroll.

## When it goes wrong

- **Something jumps when it appears.** You measure in `useEffect`. Use `useLayoutEffect`.
- **Typing or opening feels heavy.** There is too much work in a layout effect. Only measuring belongs there.
- **"Maximum update depth exceeded."** The layout effect sets a state after every render. Give it a dependency list, or set the state only if the number is really different.
- **The height is 0.** The element is hidden, or its content arrives later, such as a picture. A `ResizeObserver` tells you when the size changes.
- **The page from the server looks different for a moment.** Neither kind of effect runs on a server, because there is nothing to measure. Send a version that looks right without the measurement.

## Words to know

- **Layout**: the browser works out sizes and positions.
- **Paint**: the browser draws the picture that people see.
- **Layout effect**: an effect that runs after React has changed the page, and before the paint.
- **Insertion effect**: `useInsertionEffect` runs even earlier. It is made for libraries that add CSS. You will hardly ever need it.

## Try it yourself

1. In the example with the chat, replace `useLayoutEffect` with `useEffect` and send a few messages. Can you see a difference on your computer? Would you trust it?
2. Write a line that shows its own width: "I am 312 pixels wide". Then make it correct when the window changes, with a `ResizeObserver` and a cleanup.
3. Add `while` with 300 milliseconds to the layout effect of the chat. What happens to the button when you click it?

## Recap

- The browser does not draw while JavaScript is running.
- `useLayoutEffect` runs in the moment between "React has changed the page" and "people see it".
- Render, measure, render again: nobody sees the first version.
- It holds the page back. Try CSS first, and use `useEffect` for everything that nobody sees.
