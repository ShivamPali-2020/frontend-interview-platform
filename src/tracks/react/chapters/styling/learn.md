# Styling and themes

React has no opinion about CSS. This is why every project does it differently, and why the discussions about it never end. This chapter gives you a map of the ways, and one idea that survives all of them: **give a style a name that says what it is for.**

## The concept

A recipe says: "two spoons of salt". It does not say: "two spoons from the third jar on the left". So you can tidy up your kitchen, and all recipes still work.

In many projects, the components say `#2b2118`. That is the third jar on the left. When somebody wants a dark version, every recipe has to be written again. If they say "the colour of text" instead, you only change what is in the jar.

## What you will learn

- When to use `className`, and when `style`
- Variants: a few words instead of many classes
- Themes that switch without rendering anything
- Which tools there are, and what each of them costs
- Why some websites flash white in the night

## In plain JavaScript

CSS has names for values, the **custom properties**, also called CSS variables. They begin with two dashes, and everything inside of an element inherits them.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <style>
    .shop { --paper: #ffffff; --ink: #2b2118; }
    .shop[data-light="off"] { --paper: #2b2118; --ink: #fdf8f1; }

    .shop { background: var(--paper); color: var(--ink); padding: 16px; border-radius: 12px; }
    .shop hr { border: 0; border-top: 2px solid var(--ink); }
  </style>
  <div class="shop"><h2>Rajma chawal</h2><hr><p>Rice, beans and patience.</p></div>
  <p><button>Switch the light</button></p>`

const shop = root.querySelector('.shop')

root.querySelector('button').onclick = () => {
  shop.dataset.light = shop.dataset.light === 'off' ? 'on' : 'off'
}
```

One attribute changes, and everything follows. The JavaScript does not know a single colour. This is a great strength of CSS, and in React you should not give it away.

## How React solves it

React does not solve it. It only gives you two doors to CSS, and the component as a place where style and meaning come together.

- **`className`** for everything that you know in advance. Only a class can have a state such as `:hover`, or change with the size of the screen.
- **`style`** for values that are only known while the program runs: how full a bar is, where a menu stands.

And a component can hide its style. Outside, nobody needs to know how a button is made. They only say what they mean:

```tsx run
import type { ComponentProps } from 'react'

const css = `
  .btn { background: var(--button, #c2410c); }
  .btn[data-look='quiet'] { --button: #6b5a4a; }
  .btn[data-look='danger'] { --button: #b91c1c; }
`

function Button({ look = 'main', ...props }: ComponentProps<'button'> & { look?: 'main' | 'quiet' | 'danger' }) {
  return (
    <>
      <style href="button" precedence="medium">{css}</style>
      <button className="btn" data-look={look} {...props} />
    </>
  )
}

export default function App() {
  const eaten = 0.7
  return (
    <>
      <p className="row"><Button>Order</Button> <Button look="quiet">Later</Button> <Button look="danger">Cancel all</Button></p>
      <div style={{ height: 8, width: `${eaten * 100}%`, background: '#15803d', borderRadius: 4 }} />
    </>
  )
}
```

`look` is a **variant**. There are three, and TypeScript knows them. Nobody has to remember which five classes make a dangerous button, and if Zoya changes it, there is one place.

The green bar uses `style`, because nobody can write a class for every percentage. By the way: the three buttons bring the same `<style>` three times. Because it has an `href` and a `precedence`, React moves it into the head of the page, and only once.

## Names in two layers

The names of values are called **design tokens**. A good system has two kinds of them:

1. **What it is:** `--brown-900`, `--orange-600`. The jars on the shelf.
2. **What it is for:** `--ink`, `--paper`, `--danger`. The recipe.

Components only use the second kind. In a theme, only the connection between the two changes. If a component says `--brown-900`, it has the wrong kind of name: in the dark, it stays brown.

## A theme does not need to render

You know context from chapter [[context]], and a theme is the classic example for it. It works. But every component that reads the theme has to render when it changes, only to tell the browser another colour. With CSS variables, the browser does that alone.

[picture]

```tsx run
import { useState } from 'react'

const css = `
  .shop { --paper: #ffffff; --ink: #2b2118; }
  .shop[data-theme='dark'] { --paper: #2b2118; --ink: #fdf8f1; }
`

function Dish({ name }: { name: string }) {
  console.log('rendered:', name)
  return <p style={{ background: 'var(--paper)', color: 'var(--ink)', padding: 12, borderRadius: 12 }}>{name}</p>
}

function Shop({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState('light')
  return (
    <div className="shop" data-theme={theme}>
      <style>{css}</style>
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>Switch the light</button>
      {children}
    </div>
  )
}

export default function App() {
  return <Shop><Dish name="Rajma chawal" /><Dish name="Curd rice" /></Shop>
}
```

The dishes change their colours, and the console stays silent. A context is still useful, for the few places that must **know** the theme in JavaScript: a map, a chart, a picture that exists in two versions.

## Which tool?

| Way | Good | Price |
| --- | --- | --- |
| CSS files with your own rules for names | nothing to learn | Two people use the same name. Nobody dares to delete anything |
| CSS Modules | every class belongs to one file | two files for each component |
| Utility classes, such as Tailwind | fast, no names, no dead CSS | long lines, so you need components to hide them |
| CSS-in-JS while the page runs, such as styled-components | styles that depend on props | work at every render, and not in Server Components |
| CSS-in-JS at build time, such as vanilla-extract or StyleX | types, and normal CSS files at the end | one more tool in the build |

The React docs recommend normal CSS files for what is fixed, and `style` for what changes. They advise against creating `<style>` tags while the page is running, because the browser then has to calculate all styles again and again.

But the most important rule is not in the table: **one** way per project. A page with three of them is worse than any of the three.

## The white flash in the night

Somebody has chosen the dark theme. They open the page, and for a blink it is white. Why? The server has sent the page without knowing the theme. Only when your JavaScript runs, it reads the choice and makes it dark. That is too late.

The theme has to be there before the first pixel. Either the server knows it from a cookie. Or a tiny script in the `<head>` sets the attribute, before anything is drawn. This website does it like that.

And tell the browser, too, with `color-scheme: dark`. Then its own things, such as scrollbars and form fields, are dark as well.

## When it goes wrong

- **One card stays white in the dark.** It has a colour of its own. Search the components for `#`.
- **The class is there, but nothing changes.** Another rule wins. The order in the CSS file decides, not the order in `className`. With `@layer`, you decide it yourself.
- **It works on your computer, but the colour is missing online.** The class was put together, as in `bg-${colour}-500`. Tailwind reads your code as text, and never sees the complete name.
- **Grey text can hardly be read in the dark.** The same grey was used for both. Check the contrast: at least 4.5 to 1 for normal text.

## Words to know

- **Design token**: a named value of a design, such as a colour or a distance.
- **Variant**: one of a few looks of a component, chosen by a prop.
- **CSS Modules**: CSS files whose class names are only valid in one component.
- **Cascade layer**: a group of rules, with `@layer`. A later layer wins against an earlier one.

## Try it yourself

1. Add a third theme to the last example: dark blue paper with yellow text. How many components do you have to change?
2. In the example with the buttons, add a look `success`. What does TypeScript need to know?
3. Look at this website in the developer tools, switch the theme at the top, and watch the `<html>` element.

## Recap

- `className` for what is fixed, `style` for what only the running program knows.
- Name things by what they are for. Themes are then only another list of values.
- A theme is an attribute at the top. Nothing has to render.
- One way of styling per project.
