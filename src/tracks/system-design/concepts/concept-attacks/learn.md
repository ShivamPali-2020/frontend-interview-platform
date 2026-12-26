# XSS and CSRF

These two attacks sound alike, and they are opposites. With **XSS**, somebody gets their code into your page. With **CSRF**, they stay outside, and use the browser of somebody who is signed in. This lesson shows both, and builds a second wall behind the first one.

## What goes wrong

A site with recipes has comments. People ask for bold words, so somebody shows the comments as HTML. Some weeks later, an account is used from another continent. The password was never stolen.

One of the comments looked like a broken picture.

## The idea: who is speaking to your server?

[picture]

Your server knows Anna by her cookie. So for everything that arrives, there is one question: does Anna want this, or does somebody speak for her?

| | XSS | CSRF |
| --- | --- | --- |
| Where is the attacker’s code? | Inside of your page | On another page |
| What does it use? | All the rights of your page | The cookie that the browser adds by itself |
| The first wall | Show text as text | A cookie that stays at home |
| The second wall | A CSP | A secret in each form |

## How it works: a text becomes code

Write a comment, and look at both boxes. This runs in a locked frame, so nothing can happen to you.

```js run
const root = document.querySelector('#root')
root.innerHTML = `
  <p><textarea rows="3" cols="34"></textarea></p>
  <p>As text: <output class="text"></output></p>
  <p>As HTML: <output class="html"></output></p>`
const box = root.querySelector('textarea')
const [text, html] = root.querySelectorAll('output')

function show() {
  text.textContent = box.value
  html.innerHTML = box.value
}
box.oninput = show
box.value = `Lovely! <img src="x" onerror="this.replaceWith('My code runs on your page.')">`
show()
```

A `<script>` in `innerHTML` does not run. That sounds safe, and it is not, because a picture that fails can run code as well.

React shows `{comment}` as text by itself. So look for the doors that go around it: `dangerouslySetInnerHTML`, `innerHTML` in an effect, and links that people may enter. If you really need HTML from people, clean it with a library that does nothing else, such as DOMPurify.

## How it works: the second wall against XSS

One day, somebody forgets it. So the browser should also know what may run:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'
```

With this header, it runs scripts only from your own files. The code in the comment above does nothing then. A CSP is the second wall, never the only one. Begin with `Content-Security-Policy-Report-Only`: it stops nothing and tells you what it would stop.

And with `HttpOnly`, no script can read the cookie. The attacker cannot carry it away. But as long as their code runs in Anna’s page, it can still click in her name.

## How it works: the form of somebody else

```html
<!-- On a page with a free game -->
<form action="https://recipes.example/email" method="post">
  <input type="hidden" name="email" value="evil@example.com">
</form>
<script>document.forms[0].submit()</script>
```

The browser sends it, like every form. If Anna’s cookie travels with it, your server sees a valid session.

```http
Set-Cookie: session=…; HttpOnly; Secure; SameSite=Lax; Path=/
```

With `SameSite=Lax`, the cookie stays at home when another site sends a form. If Anna follows a link to you, it comes along, so she is still signed in. That is why a link, a `GET`, must never change anything.

Write it down, and do not trust the default. When we tried it in Chrome, a new cookie without `SameSite` still travelled with such a form.

The second wall is a **CSRF token**: your page puts a secret into each form, and your server refuses every form without it. The other page cannot read your page, so it does not know the secret. Many frameworks do this for you.

But the walls have an order. Code that runs inside of your page can read this secret, too. So XSS opens the door for everything else.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| Text from people | Show it as text | No bold words |
| HTML from people | A library that cleans it, each time you show it | Rules that somebody has to look after |
| A login with a cookie | `HttpOnly`, `Secure`, `SameSite=Lax`, and a token for everything that changes something | A little work for each form |
| Any site at all | A CSP, at first only as a report | Scripts in the HTML have to move into files |

## Words to know

- **XSS:** cross-site scripting. The code can come from your database, from a link, or from your own script that trusts an address.
- **CSRF:** cross-site request forgery.
- **Same-origin policy:** a page can send to other sites, but it cannot read what they answer, unless they allow it.
- **Sanitise:** take everything dangerous out of HTML.
- **Defence in depth:** a second wall, in case the first one falls.

## Say it in one minute

“With XSS, foreign code runs in my page and may do everything that my page may do. So I show what people write as text, and if I need HTML, I clean it. Behind that stands a CSP that only allows my own files, and the session lies in an HttpOnly cookie. With CSRF, another page sends a request, and the browser adds the cookie. So the cookie is SameSite Lax, nothing changes with a GET, and forms carry a token. I treat XSS as the more serious one, because it can go around all the protection against CSRF.”
