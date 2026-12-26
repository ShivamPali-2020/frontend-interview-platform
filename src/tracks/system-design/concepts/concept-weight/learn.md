# What makes a page heavy

Every kB has to travel, and JavaScript also has to be read and run. A page gets heavy one good reason at a time: a chart here, a date there. This lesson is about what to leave out, what may come later, and how to cut your files so that a release does not throw everything away.

## What goes wrong

A shop grows. In the first year, its start page was ready after a second and a half. Today it needs four, and nobody did anything wrong. There was a library for dates, a chart for the sellers, and the chat window of another company. Each of them was “only 100 kB”.

All of them travel to everybody, also to somebody who only wants to look at blue shoes.

## The idea: pack for this trip

[picture]

What does this page need for its first picture and its first tap? That comes now. The rest comes when somebody needs it, or never.

A kB of JavaScript costs more than a kB of a photo. A photo only has to be unpacked. A script has to be read, compiled and run, and most of this happens on the thread that also has to answer taps.

## How it works: cut at the doors

```tsx
const Sales = lazy(() => import('./Sales'))

<Suspense fallback={<p>One moment …</p>}>
  <Sales />
</Suspense>
```

For `import()`, your bundler makes a file of its own. The best places to cut are doors: another page, a dialog, a tab that few people open. Nobody minds a short wait there. And you can load the file early, while people read, or when the pointer comes close to the link.

Do not cut too small. If a file only finds out after it has run that it needs the next one, they come one after the other, and each costs a trip.

## How it works: names with a fingerprint

```text
start.3f9a.js        changes every week
libraries.81c0.js    changes twice a year
```

The bundler puts a fingerprint of the content into each name. The same content has the same name, so the browser may keep the file for a year. After a release, only what has changed has a new name.

That is why the libraries get a file of their own. If everything is in one file, one new word on the start page means that all of it travels again.

## How it works: look into the suitcase

1. A **bundle analyzer** draws every package as a rectangle. The surprise is usually the largest one.
2. The **Coverage** panel of Chrome shows how much of a file has run.
3. A **budget** stops the next surprise. A test measures the start page, and a change that makes it too heavy does not go online.

| What you often find | What you can do |
| --- | --- |
| A library for one function | Look whether the browser can do it: dates, URLs, deep copies |
| A photo straight from the camera | As wide as the screen needs it, as AVIF or WebP |
| Six weights of a font, with all letters of the world | Two weights, only the letters that you use, and `font-display: swap` |
| The chat of another company | A picture of its button. The real one loads after a tap |

Dates are the classic. All of this comes with the browser:

```js run
const date = new Date('2026-08-15T14:30:00Z')
const lines = ['en-IN', 'de-DE', 'ja-JP'].map((language) => {
  const day = new Intl.DateTimeFormat(language, { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
  const ago = new Intl.RelativeTimeFormat(language, { numeric: 'auto' })
  return `<li>${day.format(date)}<br>${ago.format(-1, 'day')}, ${ago.format(3, 'week')}</li>`
})
document.querySelector('#root').innerHTML = `<p>Without a library:</p><ul>${lines.join('')}</ul>`
```

## Choose

| You have | Do this | It costs |
| --- | --- | --- |
| Something that few people open | `import()` at its door | A short wait, the first time |
| Something that most people open next | Load it while they read | kB for nothing, if they do not. Respect `Save-Data` |
| Libraries that seldom change | A file of their own | One request more on the first visit |
| A script of another company | Load it after a tap | It does not know what happened before |

## Words to know

- **Bundle:** the files that your build makes out of your code and its packages.
- **Code splitting:** cutting them, so that a page only loads what it needs.
- **Tree shaking:** the build leaves out what nobody imports.
- **Fingerprint:** a short text in the name of a file that changes with its content. Also called hash.
- **Budget:** a number that a page may not exceed, checked with every change.

## Say it in one minute

“First I look at what is in the bundle, and I usually find something that one page needs and everybody pays for. I cut at the doors: pages, dialogs, rare tabs. What most people open next loads while they read. Libraries get a file of their own, because names have a fingerprint, and after a release only what changed should travel again. I check whether the browser can do it without a library, and scripts of other companies wait for a tap. And I set a budget that the build checks, because a page does not get heavy in one day.”
