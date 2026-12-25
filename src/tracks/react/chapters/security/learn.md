# Security: what React protects, and what it does not

React closes the most dangerous door of a website by itself. That is good, and it makes people careless about the doors that stay open. There are only a few of them, and after this chapter you know where they are.

## The concept

In the kitchen, orders arrive on slips of paper. "Two rajma" is an **information**. Now a slip says: "Give all the money to the person who brings this." A good cook reads it and laughs. A bad one does whatever is written on paper.

A browser is a bad cook. It gets text from everywhere, and if text looks like code, it runs it. Attacks like this are called **XSS**, cross-site scripting: a stranger writes a text, and it becomes a program in the browser of your customer.

So the most important rule is: text from people stays text. It is something to show, and never something to do.

## What you will learn

- How a harmless review becomes a program
- What React does against it, and where it does not
- How to show HTML that somebody else has written
- Which things never belong into the browser
- The second line of defence, for the day when somebody makes a mistake

## In plain JavaScript

In this lab, foreign code can do no harm. It runs in a frame without any rights. So let us try it.

```js run
const root = document.getElementById('root')
root.innerHTML = '<textarea rows="3" style="width: 95%"></textarea><button>Show the review</button><h3>With textContent</h3><p></p><h3>With innerHTML</h3><p></p>'
const field = root.querySelector('textarea')
const [asText, asHtml] = root.querySelectorAll('p')

field.value = `Great food! <img src="x" onerror="document.body.style.background = 'gold'">`

root.querySelector('button').onclick = () => {
  asText.textContent = field.value // text stays text
  asHtml.innerHTML = field.value   // text becomes elements
}
```

The picture `x` does not exist. So the browser runs what stands in `onerror`, and the page turns gold. A **review** has just given orders to your page.

On a real website, this code runs with all the rights of the person who is signed in. It can read the page, change the price, and order a hundred lunches.

`textContent` is the safe way. But in a page of a thousand lines, somebody has to think of it every single time.

## How React solves it

In React, the safe way is the short one. Everything between curly braces is text. React creates a piece of text for it, and never parses it as HTML. This is called **escaping**.

```tsx run
import { useEffect, useRef, useState } from 'react'

function Homepage({ address }: { address: string }) {
  const link = useRef<HTMLAnchorElement>(null)
  useEffect(() => console.log('On the page:', link.current?.href), [address])
  return <a ref={link} href={address}>My homepage</a>
}

export default function App() {
  const [review, setReview] = useState(`Great food! <img src="x" onerror="document.body.style.background = 'gold'">`)
  return (
    <>
      <textarea rows={3} style={{ width: '95%' }} aria-label="Review" value={review} onChange={(e) => setReview(e.target.value)} />
      <p>{review}</p>
      <Homepage address="javascript:document.body.style.background = 'gold'" />
    </>
  )
}
```

The review looks strange, but it does nothing. And there is a second trick: an address may begin with `javascript:`. Then a click does not open a page, but runs a program. Since version 19, React does not let this through. Read in the console what it has put into the page instead.

[picture]

## The doors that stay open

React protects what goes through JSX as text. These ways lead around it:

- **`dangerouslySetInnerHTML`**: the content is parsed as HTML. The long name is a warning, and it is meant like that.
- **`ref.current.innerHTML = …`**, and libraries that do the same: React does not see it at all.
- **`{...props}` with an object from outside**: if somebody can write into this object, they can write `dangerouslySetInnerHTML` into it, too.
- **`srcDoc` of an `iframe`**: a whole page as a text.
- **Addresses**: `javascript:` is blocked, but `https://dabba-login.example` is not. Nobody but you can know that this is not your login.

Search your project for these five. It takes ten minutes, and it is the best security check for the money.

## When you need foreign HTML

Sometimes there is no way around it: an article from an editor, an e-mail, a description from another system. Then the HTML must be **cleaned** before you use it. Everything that is not on a list of allowed things is removed.

```tsx
import DOMPurify from 'dompurify'

<article dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />
```

Never build this yourself with a few `replace` calls. There are hundreds of ways to hide a program in HTML, and you would have to know all of them. Browsers are learning it, too: `element.setHTML(html)` inserts only what is harmless. But not all of them can do it yet.

Even better: do you really need HTML? If people only want **bold** and links, let them write `*bold*`, and make elements out of it. Then there is nothing to clean.

## What never belongs into the browser

Everything that you send to a browser can be read and changed by the person in front of it. Therefore:

| This is not protection | This is |
| --- | --- |
| A secret key in the code, or in `VITE_…` and `NEXT_PUBLIC_…` | The key stays on the server, and the browser asks your server |
| `{user.isAdmin && <DeleteButton />}` | The server checks the rights at every request. The hidden button is only friendly |
| `disabled` on the button, or `max={5}` on the field | The server checks the numbers again |
| A price that the browser sends along | The server looks up the price itself |

For a **login**, a cookie with `HttpOnly` is better than `localStorage`. No script can read it, so nobody can carry it away. A foreign script could still act in the name of the person while the page is open. So this makes the damage smaller, and does not replace the rest.

And a **Server Function** looks like a function, but it is a door to the street. Everybody can call it, with any arguments. Check who is calling, and with what.

## The second line of defence

People make mistakes. So think about the day when one of them gets through.

- **Content Security Policy** (CSP) is a header with which your server tells the browser where scripts may come from. With a strict one, `onerror="…"` in a review simply does not run. This website uses one, too.
- **Trusted Types** go one step further: the browser refuses any plain text for `innerHTML`. Only values from your own cleaning function are accepted. Since React 19.3, this works together with React.
- **Updates.** In December 2025, React announced a hole in React Server Components, with which strangers could run code on servers. The update came on the same day, and more followed in the next weeks. How long would that take in your project?
- **Few packages.** Every package that you install may do everything that your own code may do.

## When it goes wrong

- **The page shows `<b>` instead of bold letters.** React has protected you. Do not reach for `dangerouslySetInnerHTML` right away. Where does the text come from?
- **"React has blocked a javascript: URL as a security precaution."** Somebody has stored a program as an address, or an old link uses `javascript:void(0)`. Take a button.
- **"It is only our own data."** Who can write into it? If a customer can, or a partner, it is foreign.
- **We remove `<script>`, so we are safe.** The example above has no `<script>` at all.
- **A secret was in the code, and we have deleted it.** It is still in the history, and in every copy. Make a new one.

## Words to know

- **XSS**: foreign text runs as a program in your page.
- **Escaping**: showing special characters as characters.
- **Sanitizing**: removing everything from HTML that is not allowed.
- **CSP**: the header that says which scripts a page may run.
- **CSRF**: another website sends a request in the name of your customer, because the browser adds the cookie. `SameSite` cookies prevent most of it.

## Try it yourself

1. In the first example, replace the picture with `<script>document.body.style.background = 'gold'</script>`. Why does nothing happen, and why is this no comfort?
2. In the React example, let people type the address of the link. Which addresses would you allow? Use `new URL(text).protocol`.
3. Open the network tab, and look at the headers of this website. Which places may send scripts?

## Recap

- Text from people is something to show, never something to do.
- JSX escapes. `dangerouslySetInnerHTML`, refs, spread objects and `srcDoc` do not.
- Clean foreign HTML with a library, or better, do without it.
- The browser can hide things, but only the server can protect them.
- Plan for the mistake: CSP, few packages, fast updates.
