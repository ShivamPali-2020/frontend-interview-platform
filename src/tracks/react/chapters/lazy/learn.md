# Code splitting: load code on demand

Before a person sees your page, the browser must download, read and run your JavaScript. Every library and every screen adds to it, also the ones that this person will never open. **Code splitting** sends the rest later, when it is needed.

## The concept

A build tool packs all your files into a **bundle**. With an ordinary `import`, everything travels together. It is like taking your winter clothes on a beach holiday, only because you own them. It is better to pack several suitcases, and to send for the others when you need them.

The cost is not only the download. JavaScript is the most expensive kind of file. An image of the same size only has to be decoded, but code must be read, compiled and run. On a cheap phone this takes longer than loading it.

## What you will learn

- Why JavaScript costs more than other files
- How a dynamic `import()` creates a separate file
- How to load a component on demand with `lazy`
- Where splitting helps, and where it hurts

## In plain JavaScript

This is not an invention of React. `import()` is part of **JavaScript**, and you can use it in any project. In this example a timer plays the download.

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Open the chart</button><div></div>'
const [button, place] = root.children

// Stands for: const { drawChart } = await import('./chart.js')
const loadChart = () => new Promise((done) => {
  console.log('downloading chart.js…')
  setTimeout(() => done({ drawChart: () => '<h1>▂▅▃▇▆</h1><p>Orders this week</p>' }), 1500)
})

button.onclick = async () => {
  place.textContent = 'Loading…'
  const { drawChart } = await loadChart()
  place.innerHTML = drawChart()
}
```

That works well. The small print is yours again: the waiting text for each place, a second click during the download, an error, and a person who is already somewhere else when the code arrives.

## How React solves it

`lazy` turns the download into a **component**. Everywhere else you write `<Chart />`, as if the code were already there. When React reaches it, it starts the download, shows the closest `<Suspense>` fallback, and continues when the code has arrived. It loads the code once and remembers it.

## A dynamic import makes a second file

```tsx
import { drawChart } from './chart'           // always in the bundle
const { drawChart } = await import('./chart') // loaded when this line runs
```

`import()` with parentheses returns a promise. Build tools such as Vite see it and put that file, and whatever only it needs, into a separate **chunk**.

You can use it in any event handler, for example for a library that exports a PDF.

## `lazy` does this for components

`lazy` takes a function that loads a component. React calls it the first time the component should appear. Until then you need something to show, and that is what `<Suspense fallback>` is for.

In this example a timer plays the slow network.

```tsx run
import { lazy, Suspense, useState } from 'react'

function Recipe() {
  return <p className="card">Soak the lentils for thirty minutes, then cook them slowly.</p>
}

const LazyRecipe = lazy(async () => {
  console.log('Loading the code of Recipe…')
  await new Promise((done) => setTimeout(done, 1500))
  return { default: Recipe } // a real app writes: lazy(() => import('./Recipe'))
})

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'} the recipe</button>
      {open && (
        <Suspense fallback={<p>Loading the recipe…</p>}>
          <LazyRecipe />
        </Suspense>
      )}
    </>
  )
}
```

Open it, close it, and open it again. The console shows one loading message only. React remembers the result.

## Two rules for `lazy`

- Call it at the **top level** of the file. Inside a component you would create a new lazy component on every render, and its state would be lost.
- The file needs a **default export**. For a named one, write `lazy(() => import('./Chart').then((m) => ({ default: m.Chart })))`.

## Where to split

- **By route:** the best first step. Nobody needs the code of the admin area on the home page.
- **By interaction:** dialogs, editors, maps, charts, that open after a click.
- **Not** what is visible at once. That would only add another trip to the server, and the page jumps.

Do not cut too small. Fifty tiny files are slower than five sensible ones.

## Take away the waiting

A split means waiting at the moment of the click. You can start earlier: when the pointer moves over the button, or when it gets the focus, call the same `import()`. The browser loads each file only once, so the click then finds it ready. For fonts, images and scripts, `react-dom` has `preload`, `preinit` and `preconnect`. They tell the browser early what the page is going to need.

And think of failure. A chunk can fail to load, for example when you released a new version and the old file is gone. Put an **error boundary** around it, with a button to load the page again. Chapter [[error-boundaries]] shows how.

The picture shows an app with a large finance report that few people open.

[picture]

## When it goes wrong

- **"Failed to fetch dynamically imported module."** You released a new version, and the old file is gone. Catch it with an error boundary, and offer to reload the page.
- **The main bundle did not get smaller.** Another file imports the same module in the ordinary way. One such import is enough to pull it back.
- **"Element type is invalid", and the component is lazy.** The file has no default export.
- **The state of the component is lost again and again.** You called `lazy` inside a component. Move it to the top level.

## Words to know

- **Bundle**: the file with your code and your libraries.
- **Chunk**: one part of a split bundle.
- **Dynamic import**: `import()` as a function call. It returns a promise.
- **Tree shaking**: the build tool leaves out exports that nobody uses.
- **Preload**: starting the download before it is needed.

## Try it yourself

1. In the React example, start loading when the pointer moves over the button. Hint: keep the promise in a variable, and let both the pointer and `lazy` use it.
2. Let the loading fail with `throw new Error('offline')`. What does the page show? Chapter [[error-boundaries]] has the answer to that.
3. Run the build of one of your projects and look at the sizes. Which file is the largest, and who needs it?

## Recap

- `import()` creates a separate file that loads later.
- `lazy` and `Suspense` do it for components.
- Split by route first, then by heavy interactions.
- Plan the loading state, the failure, and an early start.
