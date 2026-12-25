import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 3,
  roles: ['frontend'],
  setting: 'An advertisement sends thousands of people to one sari. Most of them leave before its photo has arrived.',
  difficulty: 'Refresher',
  concepts: ['rendering', 'images and CDN', 'Core Web Vitals'],
  plan: {
    label: 'The browser asks the CDN for the page, the photo and the script. The CDN gets pages from the page server and photos from the image service. The page server asks the product service, which also tells the CDN when a price changes. The browser reports real visits.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'browser', label: 'Browser', x: 0, y: 24, w: 120, colour: 'blue' },
      { id: 'cdn', label: 'CDN', x: 256, y: 24, w: 110, colour: 'yellow' },
      { id: 'page', label: 'Page server', x: 490, y: 24, w: 150, colour: 'pink' },
      { id: 'image', label: 'Image service', x: 236, y: 154, w: 150 },
      { id: 'product', label: 'Product service', x: 480, y: 154, w: 160, colour: 'green' },
      { id: 'real', label: 'Real visits', x: 0, y: 284, w: 130 },
    ],
    wires: [
      ['browser', 'cdn', 'HTML first'],
      ['cdn', 'page', 'if too old'],
      ['cdn', 'image', 'fitting sizes'],
      ['page', 'product', 'price, text'],
      ['browser', 'real', 'LCP, INP, CLS'],
    ],
    notes: [
      { text: 'photo before script', x: 150, y: 254 },
      { text: 'a new price: drop the old page', x: 376, y: 272 },
      { text: 'stock and reviews: later', x: 376, y: 316 },
    ],
  },
  build: {
    title: 'Four answers, one after the other',
    minutes: 45,
    locked: ['api.ts'],
    story: [
      'The new product page needs four answers: the product, the delivery time, the offers and the reviews. The page asks for them one after the other. It shows a single “Loading…” until the last one is there.',
      'On a phone, that is a long time. And last Sunday, the service for the offers was down. For six hours, nobody could buy a sari, because a discount was missing.',
    ],
    problem: 'Give every part of the page its own life. The important ones come first, and none of them can hold back or break the others.',
    screen: [
      'Four regions with the accessible names `Product`, `Delivery`, `Offers` and `Reviews`, in this order (for example `<section aria-label="Product">`).',
      'A region that waits has `aria-busy="true"`. Otherwise it does not.',
      '`Product`: the name as a heading and the price, such as `₹4,999`. `Delivery`: `Arrives in 3 days`. `Offers` and `Reviews`: one list item each.',
      'After a failure: `role="alert"` with `Not available`, and a button `Try again`, both in the region.',
      'A button `Add to cart`.',
    ],
    requirements: [
      'All four regions are there from the first moment, so that nothing moves later.',
      'Product, delivery and offers are asked at the same time, as soon as the page opens.',
      'Every region shows its answer as soon as it is there. It does not wait for the others.',
      'The reviews are asked last: once each of the other three has an answer or has failed.',
      'If a question fails, only its own region says so. `Try again` asks this one question again, and the region waits as before.',
      '`Add to cart` is disabled until the product is there. The other parts do not matter for it.',
      'Unless somebody taps `Try again`, every question is asked exactly once.',
    ],
    constraints: ['Only React.', 'Write the logic of a part once, not four times.'],
    edgeCases: [
      'The delivery fails, and the reviews are already there. Somebody taps `Try again`. What happens to the reviews?',
      'What does a region show while it waits for the second time?',
    ],
    twist: {
      story: 'It is the week before Diwali, and the offers are slow. An offer arrives after four seconds, the price changes, and people feel cheated. The shop decides: an offer has to be on time, or it does not exist.',
      requirements: [
        '`api.ts` exports `OFFER_BUDGET`, in milliseconds. If the offers are not there by then, the region says `No offers right now`.',
        'An offer that arrives later changes nothing any more.',
        'If the offers fail, the region says the same. There is no alert, and nothing to try again.',
        'The reviews do not wait longer than that for the offers, either.',
      ],
    },
    discovery: [
      'A page is a few questions with different ranks. Whoever asks one after the other adds up their times. Whoever asks all at once lets unimportant answers fight with important ones for the same slow line.',
      'Each part has the same three states: it waits, it has an answer, or it has failed. Written once as a hook, the page is only a list of parts.',
      '“Too late” is an answer, too. Time belongs into the contract of a part, just like its data.',
    ],
    tradeoffs: [
      'Four parts that appear one by one can look restless. With `<Suspense>`, you can reveal some of them together.',
      'Asking for the reviews later makes them later still. For a shop in which people read reviews first, that is the wrong order.',
      'A server that streams the page can do the same without a single request from the browser. The ranks and the budgets stay.',
    ],
    production: [
      'Let the reviews load when somebody scrolls close to them, with an `IntersectionObserver`.',
      'Cancel a request that is too late with an `AbortSignal`, so that it does not use the line any more.',
      'Count how often the offers miss their budget. That number belongs to the team of the offers.',
    ],
    interview: [
      'What is wrong with three `await` in a row, and when is it right?',
      'Why does this page have no spinner for the whole page?',
      'Who decides how long an offer may take?',
    ],
  },
  drawing: {
    task: 'Draw the product page, from the phone to the price. Show what comes first, and what has to be thrown away when a price changes.',
    checklist: [
      { ask: 'Where does the visit begin, and with which device?', words: 'browser|phone|mobile|client|visitor', why: 'With a cheap phone on a slow line, for the first time. The cache is empty.' },
      { ask: 'What stands between the phone and your servers?', words: 'cdn|edge|cloudflare|akamai|fastly', why: 'A CDN. It saves long trips, and most visits never reach your own servers.' },
      { ask: 'Who puts the text into the page?', words: 'page server|ssr|server|render|next|html|build|static', why: 'A server or a build, so that the first answer already has the name, the price and the address of the photo.' },
      { ask: 'Who makes a photo as wide as the phone?', words: 'image|photo|resize|sizes|srcset|avif|webp', why: 'An image service. Nobody has to remember it, and every phone gets the size that it needs.' },
      { ask: 'Who knows the price?', words: 'product|price|catalog|database|\\bdb\\b', why: 'One service. All others have only copies.' },
      { ask: 'What happens to the copies when the price changes?', words: 'drop|purge|invalidat|revalidat|expire|old|ttl|stale', why: 'The page is dropped from the CDN, or it is very short-lived. And the cart asks for the price again.' },
      { ask: 'What comes first, and what later?', words: 'first|later|lazy|before|after|priority|defer|preload', why: 'HTML, photo, script, and then the rest. If you write the order on the board, you can talk about it.' },
      { ask: 'How do you find out whether it is fast for real people?', words: 'lcp|inp|cls|vitals|rum|measure|monitor|analytics|visits', why: 'Phones report their real times. You look at the slowest quarter.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What are LCP, INP and CLS, in the words of a visitor?',
      a: 'LCP: “When can I see what I came for?” It is the moment when the largest thing on the screen is there, and good is up to 2.5 seconds. INP: “Does it react when I tap?” It is the time until the page shows a reaction, and good is up to 200 milliseconds. CLS: “Does it hold still?” It adds up how much things jump, and good is up to 0.1. All three count for three quarters of the visits, not for the average.',
    },
    {
      level: 'Senior',
      q: 'Your photo is small, and your LCP is still bad. Where do you look?',
      a: 'I split the time into four parts. First, how long until the first byte: slow server, no CDN, redirects from an advertisement. Second, how long until the browser asks for the photo: if a script has to run before the address is known, nothing else helps, and `loading="lazy"` on this photo is a mistake, too. Third, the download: does something else use the line at the same time? Fourth, the time until it is painted: a style sheet, a font or a busy main thread can hold it back. Most of the time should go into the first and the third part.',
    },
    {
      level: 'Senior',
      q: 'When is rendering in the browser the right choice?',
      a: 'When nobody waits for the first view, and nobody has to find it. A dashboard behind a login is open for hours, its data is personal, and the script comes from the cache from the second visit on. Then a server that renders every view only costs money. For a page that strangers open from a search or an advertisement, it is the slowest choice, because the page, the script and the data come one after the other.',
    },
    {
      level: 'Senior',
      q: 'The CDN keeps the product page for a minute. The price was wrong for 40 seconds. What do you tell the shop?',
      a: 'That this is a decision, and not an accident. A copy saves time for everybody, and it can be old for a moment. I can make the moment shorter: when a price changes, the shop tells the CDN to drop exactly this page. It never becomes zero, because a page can already be open on a phone. So the price that counts is asked again in the cart, and if it has changed, we say so before anybody pays.',
    },
    {
      level: 'Senior',
      q: 'How do you keep a page fast after you have made it fast once?',
      a: 'With a budget that a machine checks. For example 200 kB of scripts and an LCP of 2.5 seconds on a slow profile, for every pull request. The check says which package has added how much. From real visits I collect the three vitals per page and per release, and compare the slowest quarter. And somebody has to own the number, or every team adds “only one small script”.',
    },
    {
      level: 'Advanced',
      q: 'Streaming sends the page before all data is there. What becomes harder because of that?',
      a: 'Everything that stands at the beginning. The status code and the headers are out with the first byte. If the product turns out to be missing after that, I cannot answer with 404 or redirect any more, so I wait with the first byte until I know that the page exists. An error in a slow part has to be shown inside of the page, in its own boundary. Every part that follows needs its place from the start, or the page jumps. And proxies or compression that wait for the whole answer destroy the effect silently, so I check on a real phone that the first piece really arrives early.',
    },
  ],
  call: 'the product page of a shop for hand-woven saris. An advertisement brings a lot of people to it, mostly on cheap phones, and most of them leave before they have seen the sari',
  videos: ['vUYlooUMPj8', '755UyQX1N6E', 'Dz0Hj8k5qyU', 'c5TWBATfNgc', '7JdggRsOui8'],
} satisfies DesignBrief
