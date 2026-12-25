# The product page with one second

Somebody sees a sari in an advertisement and taps on it. Now you have about a second. This design is about everything that happens between the tap and the moment when they can buy: servers, copies, photos, scripts, and the order in which they arrive.

## The call

A shop for hand-woven saris calls you. “Our advertisement works. A lot of people tap on it. But most of them are gone before they see the sari. On the laptop in our office, the page is fast. Can you find out what is wrong, and design it again?”

The most important words were “in our office”. The page was measured in the wrong place.

## Ask: who comes, and what do they want first?

| You ask | They say | So |
| --- | --- | --- |
| Where do people come from? | From an advertisement, for the first time | Nothing is in their cache. The first visit decides |
| Which devices? | Cheap phones on 4G | Every kB and every script costs time |
| What do they want to see first? | The sari, the price, the button | All the rest may come later |
| What must never happen? | A wrong price, or a button that does nothing | Fast is not enough. It has to be true, too |
| How often does it change? | The text almost never, price and stock several times a day | Parts of the page may have different ages |
| Should search engines find it? | Yes | The text belongs into the HTML, because not every crawler runs scripts |

Then agree on a number. **LCP** is the moment when the largest thing on the screen is there, and here that is the photo. It counts as good up to 2.5 seconds, for at least 75 of 100 visits.

## Count: where do the seconds go?

Take a slow 4G line, as Lighthouse does: 150 ms for a trip to the server and back, and about 200 kB in a second.

- **The first byte** needs three trips: connect, agree on a key, ask. That is 450 ms, and nobody has worked yet.
- **The photo from the camera** has 3,000 kB. That is 15 seconds. As wide as the phone, it has 300 kB, and as AVIF perhaps 120 kB: half a second.
- **500 kB of JavaScript** take 2.5 seconds to arrive. Then a cheap phone has to run them, and that can take just as long.

So the server is not the problem. The photo and the scripts are, and so is everything that waits for something else first.

## Draw: the big picture

[picture]

- **Browser.** It asks in the order in which it finds things. So the order is part of your design.
- **CDN.** Keeps copies of pages, photos and scripts close to the people.
- **Page server.** Makes the HTML, with text and price inside.
- **Image service.** Makes every photo as wide as the phone needs it.
- **Product service.** Knows the price. When a price changes, it tells the CDN to throw the old page away.
- **Real visits.** Phones report how long it really took.

## Follow: one tap on the advertisement

1. The phone connects to the CDN: two trips.
2. It asks for `/p/blue-banarasi`. The CDN has a copy that is less than a minute old, and sends it.
3. The HTML contains the name, the price, and the address of the photo. The browser finds this address while it is still reading, and asks for the photo at once.
4. The photo arrives in the right size.
5. The script arrives and runs. Now the button works.
6. Only then, the page asks for the stock and the reviews.

One line does most of the work:

```html
<img
  src="/img/7f3a-800.avif"
  srcset="/img/7f3a-400.avif 400w, /img/7f3a-800.avif 800w"
  sizes="100vw"
  width="800" height="1000"
  fetchpriority="high"
  alt="Blue Banarasi sari with a gold border"
>
```

`srcset` and `sizes` let the browser choose a width. `width` and `height` keep the place free until the photo is there. `fetchpriority` says that this one goes first.

And every answer says how long it may live:

```http
/p/blue-banarasi     Cache-Control: public, s-maxage=60, stale-while-revalidate=600
/img/7f3a-800.avif   Cache-Control: public, max-age=31536000, immutable
/api/stock/7f3a      Cache-Control: no-store
```

A photo may live for a year, because a new photo gets a new address. `s-maxage` is only for shared caches such as the CDN.

## Dig: four ways to make a page

Who puts the text into the page, and when?

| The page is made | The first text | The price | It costs |
| --- | --- | --- | --- |
| in the browser | Late. The page, the script and the data come one after the other | Right | Little for you, a lot for the visitor |
| on the server | After the slowest question | Right | A server works for every visit |
| on the server, bit by bit | Early. Slow parts follow | Right | The same, and an error can come when half of the page is already out |
| before anybody comes | The earliest | As old as the last build | Very little, but something has to refresh it |

Do not choose one for the whole shop. The cart is personal, so the browser or the server makes it. The page “About us” is made once. And a product page can mix: a copy for the text, and a question for the stock.

## Dig: things that move

The photo is late, and nobody kept its place. When it arrives, it pushes everything down, just when somebody taps. This is called **layout shift**.

```js run
// Tap "Save for later" as soon as you can.
const root = document.querySelector('#root')
root.innerHTML = `
  <div class="banner"></div>
  <p>Banarasi sari, blue</p>
  <p><button>Buy now for ₹4,999</button></p>
  <p><button>Save for later</button></p>`

const [buy, save] = root.querySelectorAll('button')
const banner = root.querySelector('.banner')
const height = save.offsetTop - buy.offsetTop

setTimeout(() => {
  banner.innerHTML = '<b>Free delivery today!</b>'
  // Repair it: move this line out of the timer.
  banner.style.height = `${height}px`
}, 1500)

buy.onclick = () => console.log('Oh no. You have bought it.')
save.onclick = () => console.log('Saved for later.')
```

The rule is simple: everything that comes later gets its place from the start.

## Dig: the button that does nothing

If a server makes the page, the button is on the screen before its script has arrived. React then connects the HTML with the script. That is called **hydration**. Until then, it is a picture of a button.

```js run
// Tap at once, and again, until something happens.
document.querySelector('#root').innerHTML = '<p>Banarasi sari, blue</p><button>Add to cart</button><p class="result"></p>'
const button = document.querySelector('button')
const result = document.querySelector('.result')

let works = false
button.addEventListener('pointerdown', () => {
  if (!works) console.log('A tap that nobody heard')
})

// The script is still on its way.
setTimeout(() => {
  works = true
  button.onclick = () => { result.textContent = 'In your cart' }
  console.log('Now the button works')
}, 4000)
```

The faster the HTML arrives, the longer this gap gets. Three things help:

- **Send less JavaScript.** Reviews, zoom and size table load when somebody wants them.
- **Leave it on the server.** Text that never changes needs no script on the phone.
- **Make the button a real form.** `<form method="post" action="/cart">` works without any script.

## Break: what can go wrong

- **The price changes, and a copy still has the old one.** The product service tells the CDN to drop this page. And the cart asks for the price again, and says so if it has changed.
- **Somebody uploads a photo with 9 MB.** The image service makes it small. People never have to think about it.
- **The reviews are down.** Their place stays, with a short message. The sari can still be bought.
- **The page gets heavier every month.** Set a budget, such as 200 kB of scripts. A change that breaks it does not go online.
- **It is fast in the office again.** Measure on the phones of your visitors, and look at the slowest quarter, not at the average.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| A copy of the page lives for a minute | Somebody can see an old price for a moment | prices changed every few seconds |
| The stock is asked from the browser | It appears later than the rest | almost everything were sold out |
| Photos in many sizes | A service, and more storage | there were only ten photos |
| 200 kB of scripts, not more | Some nice things are left out | people came back every day, with a full cache |

## Words to know

- **Round trip:** the way to the server and back. The fastest line does not make it shorter.
- **LCP:** when the largest thing on the screen is there. Good is up to 2.5 seconds.
- **INP:** how long the page takes to answer a tap. Good is up to 200 ms.
- **CLS:** how much the page jumps while it loads. Good is up to 0.1.
- **Hydration:** a script takes over a page that came as HTML.
- **Streaming:** the server sends the beginning of a page while it still works on the rest.
- **Budget:** a number that a page may not exceed, checked with every change.

## Say it in one minute

“Most people come for the first time, on a cheap phone, so I design for an empty cache and a slow line. The HTML comes from a CDN and already has the name, the price and the address of the photo, so the browser can ask for it at once. The photo is made for the width of the phone and goes first. Scripts stay small, because until they run, the button is only a picture. Stock and reviews come later, in a place that is kept free for them. A copy of the page can be a minute old, so the cart asks for the price again. And I measure on real phones, at the slowest quarter of the visits.”
