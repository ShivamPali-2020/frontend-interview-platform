# From HTML to pixels

A page is text when it arrives. Before anybody sees it, the browser reads it, finds out how it should look, and draws it. This lesson is about the steps in between, and about the two kinds of files that can stop all of them.

## What goes wrong

A newspaper calls. “Our article has 40 kB. We can see that it reaches the phone in less than a second. But the screen stays white for three. Then everything appears at once.”

Nothing is broken, and no server is slow. One line near the top of the page is enough:

```html
<script src="/statistics.js"></script>
```

The text is there, and nobody may draw it.

## The idea: two trees, then a picture

[picture]

1. The browser reads the HTML from top to bottom and builds a tree of elements, the **DOM**.
2. It reads the CSS and gets the rules, the **CSSOM**.
3. Both together say what is visible, and how it looks.
4. **Layout** works out where everything is, and how large.
5. **Paint** draws text, colours, borders and shadows.
6. The painted layers are put together. This is called **composite**, and now you see something.

It does not wait for the end of the page. As soon as the first lines and all rules are there, it draws what it has.

## How it works: who may stop whom

- **CSS stops the picture.** Until its rules are there, the browser draws nothing. Otherwise you would see the page without any style for a moment.
- **A script stops the reading.** It could change the page, so the browser waits until the file has arrived and has run. What stands below it does not exist yet.
- **CSS stops scripts.** A script may ask for a colour or a width. So it also waits for the CSS above it.

One word in the line changes this:

| In the HTML | It loads | It runs |
| --- | --- | --- |
| `<script src>` | while the reading stands still | at once, before the rest is read |
| `<script defer src>` | next to the reading | when the whole page has been read, in the order of the lines |
| `<script async src>` | next to the reading | as soon as it is there, in any order |
| `<script type="module" src>` | next to the reading | like `defer` |

While the reading stands still, a second reader looks ahead and asks for the files that it finds, the **preload scanner**. It only knows what stands in the HTML. A photo that comes from a script or from the CSS is invisible to it, so it starts late.

## How it works: when something changes

After the first picture, a class changes, or a text, or a width. Then the browser takes the same way again, but only from the step that it needs:

| You change | Then it has to do |
| --- | --- |
| `width`, `top`, a text | layout, paint, composite |
| `color`, `box-shadow` | paint, composite |
| `transform`, `opacity` | only composite, if the element has a layer of its own |

Layout and paint share one thread with your JavaScript. Composite does not need it. You can see the difference: both boxes move, and the button keeps the page busy.

```js run
document.querySelector('#root').innerHTML = `
  <style>
    .box { position: relative; width: 48px; height: 48px; border-radius: 12px; background: #2f6fed; margin: 6px 0 14px }
    .left { left: 0; animation: left 1.4s infinite alternate ease-in-out }
    .transform { animation: transform 1.4s infinite alternate ease-in-out; background: #0f8a5f }
    @keyframes left { to { left: 220px } }
    @keyframes transform { to { transform: translateX(220px) } }
  </style>
  <code>left</code><div class="box left"></div>
  <code>transform</code><div class="box transform"></div>
  <button>Be busy for two seconds</button>`

document.querySelector('button').onclick = () => {
  const end = performance.now() + 2000
  while (performance.now() < end) { /* No layout and no paint is possible now. */ }
  console.log('Finished')
}
```

There is one more trap. If you write and read in turns, the browser has to do the layout again and again:

```js
for (const row of rows) row.style.width = `${list.offsetWidth}px`
```

`offsetWidth` needs a layout that is right, and the row before has just made it wrong. Read once, then write everything.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| A script that belongs to the page | `defer`, or a module | It runs only when everything has been read |
| A script that needs nobody, such as statistics | `async` | It can run at any moment, and before the page is complete |
| The few rules for the top of the page | A `<style>` in the HTML | They travel again with every page |
| Something that moves | `transform` and `opacity` | Every layer needs memory, so not everywhere |

## Words to know

- **DOM:** the elements of a page, as a tree.
- **CSSOM:** the rules from all style sheets.
- **Render blocking:** nothing is drawn until this file is there. All CSS in the head is like that.
- **Parser blocking:** nothing is read until this file has run. A script without `defer` or `async` is like that.
- **Layout:** where everything is, and how large. Many people call it reflow.
- **Composite:** putting the finished layers together. It can go on while the page is busy.

## Say it in one minute

“The browser builds a tree from the HTML and rules from the CSS. It needs both for the first picture, so CSS blocks drawing. A normal script blocks the reading, because it could change the page. So I put scripts into the head with `defer`: they load early, run after the reading, and find all elements. The few rules for the top of the page can stand in the HTML and save a trip. When something changes later, layout is the most expensive step. For movement, I use `transform` and `opacity`, because they can skip layout and paint, and go on even if my JavaScript is busy.”
