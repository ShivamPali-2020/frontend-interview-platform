# Core Web Vitals

“The page is slow” can mean three things. I see nothing. Nothing happens when I tap. Everything jumps. Google has given each of them a name and a number. This lesson is about what they measure, and about the most common mistake: measuring on your own laptop.

## What goes wrong

A travel shop calls. “We have measured. On my laptop, the page needs half a second, and the report is green. But people leave, and in the numbers of Google we are red. One of the two must be wrong.”

Both are right. One has measured a new laptop in an office. The other has measured the people.

## The idea: three questions of a visitor

[picture]

| They ask | It is called | It measures | Good | Poor |
| --- | --- | --- | --- | --- |
| When do I see what I came for? | **LCP**, Largest Contentful Paint | until the largest picture or text on the screen is there | up to 2.5 s | over 4 s |
| Does it react? | **INP**, Interaction to Next Paint | from a tap until the screen changes | up to 200 ms | over 500 ms |
| Does it hold still? | **CLS**, Cumulative Layout Shift | how much jumps, and how far | up to 0.1 | over 0.25 |

The visit that counts stands at **place 75 of 100**. If it is good, then at least three of four people have a good page. Phones and computers are counted apart.

An average would lie. Eighty quick visits and twenty terrible ones look fine together, and the twenty are the ones who leave.

## How it works: LCP has four parts

1. The server answers. About 40 of 100 parts of the time.
2. The browser finds out that it needs this photo. Less than 10.
3. The photo travels. About 40.
4. It is drawn. Less than 10.

The second and the fourth part should be nearly nothing. If they are not, something stands in the way. The address of the photo is hidden in a script, or somebody wrote `loading="lazy"` on the most important picture of the page.

## How it works: INP and the work that is too long

INP takes nearly the slowest tap of a whole visit. A tap waits for three things: for work that is running already, for your own code, and for the drawing. So it does not help to be quick on average. One long piece of work is enough.

```js run
// Tap both, and watch the button. How long until something changes?
const root = document.querySelector('#root')
root.innerHTML = `
  <p><button>Search</button> <span></span></p>
  <p><button>Say something, then search</button> <span></span></p>`
const [first, second] = root.querySelectorAll('button')
const [one, two] = root.querySelectorAll('span')

/** As much work as an old phone has with a long list. */
function search() {
  const end = performance.now() + 700
  while (performance.now() < end) { /* Nobody can tap now. */ }
}

first.onclick = () => {
  search()
  one.textContent = '12 journeys'
}

second.onclick = () => {
  two.textContent = 'Searching …'
  // After the next picture, and not before it.
  requestAnimationFrame(() => setTimeout(() => {
    search()
    two.textContent = '12 journeys'
  }))
}

// The browser can tell how long a tap took.
if (PerformanceObserver.supportedEntryTypes?.includes('event')) {
  new PerformanceObserver((list) => {
    for (const { name, duration } of list.getEntries()) if (name === 'click') console.log(`This tap took ${duration} ms`)
  }).observe({ type: 'event', durationThreshold: 16 })
}
```

The work is the same. Only the second button says that it has heard you. For the rest, cut the work into pieces, do less of it, or do it in a worker.

## How it works: CLS and what comes late

Everything that arrives later and has no place pushes the rest away: a photo without a size, an advertisement, a banner, a font with wider letters. What moves within half a second after a tap does not count, because people expect it.

```html
<img src="beach.avif" width="800" height="500" alt="A beach at low tide">
<div class="ad" style="min-height: 250px"></div>
```

## Choose

| You want to know | Take | But |
| --- | --- | --- |
| What is wrong on this page? | Lighthouse, or the Performance panel with a slow phone | It is one invented visit |
| How is it for our people? | The library `web-vitals`, which sends the numbers of real visits | You need a place for them, and some days |
| How does Google see us? | The Chrome UX Report | Only from Chrome, over 28 days, and only with enough visits |

## Words to know

- **p75:** the value that 75 of 100 visits stay below.
- **Lab data:** one visit that a tool has played, always under the same conditions.
- **Field data:** the numbers of real people.
- **Long task:** work that keeps the page busy for more than 50 ms.
- **Interaction:** a tap, a click or a key. Scrolling is none.

## Say it in one minute

“Three numbers. LCP says when people see what they came for, INP how quickly the page reacts, and CLS whether it holds still. They count at the 75th percentile of real visits, so my own laptop says little. For LCP, the photo has to stand in the HTML and must not wait for a script. For INP, no piece of work may be long, and the page says something before it begins. For CLS, everything that comes later gets its place from the start. A tool in the lab helps me to find the reason. Whether it is better, only the people can tell me.”
