# Where a page is made

Somebody has to turn your data into HTML. It can happen on a server for every visit, in the browser, or long before anybody comes. Each of these is right for some pages and wrong for others. So you never choose for a site. You choose for a page.

## What goes wrong

A newspaper has a good server. On a normal day, the first words are there in 0.7 seconds. Then big news breaks, five times as many people come, and everybody waits. The server is making the same front page again and again, hundreds of times in every second.

“Then we make all pages in advance”, says somebody. Now the site is quick. But a correction needs eight minutes until people see it. And in “My letters”, a reader finds the letters of a stranger.

## The idea: the same work, at another time

[picture]

The work is always the same: get the data, make HTML, draw it. The question is when it happens, and for how many people at once.

| The page is made | People call it | The first words | It is as old as | Your server |
| --- | --- | --- | --- | --- |
| before anybody comes | static, SSG | early | the last build | rests |
| once, and again after a while | ISR, revalidation | early | you allow | works a little |
| for every visit | SSR | after the work is done | nothing, it is new | works every time |
| in the browser | CSR | late: page, script and data come one after the other | nothing, it is new | only sends data |

## How it works: three questions for every page

1. **Does everybody see the same?** Then make it once and give copies to everybody. If it is about one person, there must never be a copy that others can get.
2. **How old may it be?** For a front page, a minute is fine. For the price in a cart, a second is too much.
3. **How many pages are there?** With 200, a build makes all of them. With two million, make a page when somebody asks for it, and keep it for the next one.

One page can also be mixed. The article is a copy that everybody gets, and “3 new letters” at its top comes later, as a question from the browser.

## How it works: a copy that renews itself

```http
Cache-Control: s-maxage=60, stale-while-revalidate=600
```

For a minute, the CDN answers with its copy, and your server hears nothing. After that, the next reader still gets the old copy at once, and meanwhile the CDN asks for a new one. So your server makes this page about once a minute, however many people come.

If a minute is too long, turn it around: when an editor saves, your system tells the CDN to drop exactly this page.

## How it works: the page wakes up

HTML from a server is a picture of your page. For clicks, the scripts have to arrive and connect to it. React calls this **hydration**: your components run once on the server and once more in the browser, and both have to say the same.

This line does not:

```tsx
<p>Last change: {new Date().toLocaleTimeString()}</p>
```

The server wrote another second, maybe also another time zone and another language. React warns, and may have to draw this part again.

Two ideas make this step smaller. With **streaming**, the server sends the beginning of a page while it still works on the slow parts. With **Server Components**, the code of a part never travels to the browser, because nothing in it can be clicked.

## Choose

| Page | Take | It costs |
| --- | --- | --- |
| An article, a product, the docs | Made once, and dropped when it changes | Somebody has to tell the CDN |
| The front page of a newspaper | A copy that lives for a minute | Somebody sees yesterday’s news for a moment |
| A cart, letters, an account | The server, for every visit | Work for every visit, and a wait for the slowest question |
| A dashboard or an editor behind a login | The browser | Nothing to see until the scripts have run |

## Words to know

- **SSG:** static site generation. All pages are made during the build.
- **ISR:** incremental static regeneration. Next.js calls it that when a finished page is made again after a while.
- **SSR:** server-side rendering, for each visit.
- **CSR:** client-side rendering. The server sends an empty page and a script.
- **Hydration:** the scripts take over a page that came as HTML.
- **TTFB:** the time until the first byte. Work on the server makes it longer.

## Say it in one minute

“I do not choose for the whole site. For each page I ask: is it the same for everybody, how old may it be, and how many are there? What is the same for everybody is made once and copied by a CDN. It renews itself after a while, or when somebody changes it. So a rush does not reach my server. What is about one person is made for this visit, and never lands in a shared copy. Tools behind a login can be made in the browser, because nobody has to find them and people stay for hours. And I keep the scripts small, because until they have run, a page from the server is only a picture.”
