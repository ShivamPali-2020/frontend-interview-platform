# Storage in the browser

A browser has several places for your data, and each of them makes another promise. This lesson asks three questions about each: how much fits, who can read it, and how long does it really stay?

## What goes wrong

A mechanic stands in a lift shaft, without a network. They write a report and take three photos. The app says “saved”. Outside, they open it again. The text is there, and one photo. Where are the other two?

Nobody has seen the red line in the console: `QuotaExceededError`. The phone was nearly empty. The place that the app had chosen was full.

## The idea: what may be lost, and what may be read?

[picture]

| Place | Room | Who can read it | How long |
| --- | --- | --- | --- |
| A variable in the page | Much | This page | Until it is closed |
| `sessionStorage` | About 5 MB | Every script on your site, in this tab | Until the tab is closed |
| `localStorage` | About 5 MB | Every script on your site | Until somebody deletes it |
| IndexedDB | A large part of the disk | Every script on your site | Until somebody deletes it |
| A cookie | About 4 KB | The server, and scripts, too, unless it is `HttpOnly` | As long as the server says |

## How it works: a small drawer for text

`localStorage` only knows text. Everything else has to become text first, and that changes it:

```js run
const report = { lift: 3, written: new Date('2026-08-15'), parts: new Set(['door', 'cable']), note: undefined }

// This is what a trip through localStorage does.
const back = JSON.parse(JSON.stringify(report))

document.querySelector('#root').innerHTML = `
  <p>The date is a <b>${typeof back.written}</b> now.</p>
  <p>The parts are <b>${JSON.stringify(back.parts)}</b>.</p>
  <p>Is there still a note? <b>${'note' in back}</b></p>`
```

It is also **synchronous**. While it reads or writes, the page does nothing else. For a theme or a language, nobody notices that. And when it is full, `setItem` throws an error. So always catch it, and tell people the truth.

It has one nice extra. If one tab writes, all other tabs of your site hear the event `storage`. The tab that has written hears nothing.

## How it works: a real store

**IndexedDB** takes things as they are: dates, sets, and photos as files. It works in the background, holds far more, and has versions for its tables. Its own commands are old and long, so most people use a small library. This site keeps your progress there, too.

## How it works: only borrowed

What is stored in a browser is not yours. It is borrowed.

- When the disk gets full, browsers delete the data of sites that nobody has used for a long time. With `navigator.storage.persist()` you can ask them not to.
- Safari deletes everything that scripts have stored, if somebody uses the browser for seven days without coming to your site. Cookies that your server has set may stay.
- People clean up, use a private window, or lose their phone.

So send what matters to your server as soon as you can. Until then, say it openly: “Only on this phone, not sent yet.”

## How it works: who reads along

Every script on your page can read all of `localStorage` and IndexedDB. That is your code, but also the chat of another company, and a package that was hacked last night.

For a draft, that may be acceptable. For the ticket that says who somebody is, it is not. That one belongs into a cookie with `HttpOnly`, which no script can read.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| A theme, a language, a closed banner | `localStorage` | A `try`, and the page has to work without it |
| Drafts, photos, lists for a trip without network | IndexedDB | A library, and a new version when a table changes |
| Who is signed in | A cookie with `HttpOnly`, `Secure` and `SameSite` | Only the server can set it |
| Anything that must not be lost | Your server, and the browser only until then | Sending it later, and saying what is not sent yet |

You need all of this in [[design-offline]]. In [[autosave]], you build a small part of it.

## Words to know

- **Origin:** protocol, name and port. Every origin has its own storage, so `www.` and the address without it do not share.
- **Quota:** how much your site may store.
- **Eviction:** the browser deletes data to make room.
- **Blob:** a file in JavaScript, such as a photo.

## Say it in one minute

“I ask three things: how large is it, who may read it, and what happens if it is gone? Small settings go into localStorage, inside of a try. Drafts, photos and everything for working offline go into IndexedDB, because it takes real files and does not block the page. The session goes into an HttpOnly cookie, because every script on the page can read the other two. And I treat the browser as a borrowed place: what matters goes to the server as soon as possible, and the app shows what has not been sent yet.”
