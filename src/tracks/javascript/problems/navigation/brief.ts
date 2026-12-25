import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 29,
  title: 'The back button that lied',
  setting: 'Press Back, and the address changes. The page does not.',
  difficulty: 'Advanced',
  minutes: 60,
  concepts: ['build your own router', 'History API', 'race conditions'],
  exports: ['createBrowserRouter'],
  story: [
    'Your shop reloads completely for every link, with a white flash each time. A colleague replaces the links with buttons that swap the page, and it feels wonderful.',
    'By noon, support is on the phone. Back does nothing. Opening a product in a new tab is impossible. Reloading always leads to the start page.',
  ],
  problem: 'For twenty years, people have relied on links and the Back button. If you take navigation away from the browser, you have to give all of that back.',
  api: `createBrowserRouter(window, render)
// render(url) draws the page for an address such as '/shop?page=2#top'
// returns { navigate(url, { replace }), handleClick(event), stop() }
//
// Use only this window, because the checks bring their own. It offers
//   location: pathname, search, hash, origin, href
//   history:  state, pushState, replaceState, back, forward, go
//   scrollY, scrollTo(x, y), addEventListener, removeEventListener`,
  example: `// The address is /shop
const router = createBrowserRouter(window, render)  // render('/shop')
router.navigate('/shop/mug?color=red')              // render('/shop/mug?color=red')
window.history.back()                               // render('/shop')

document.addEventListener('click', router.handleClick)`,
  requirements: [
    'Creating the router renders the current address: path, query and hash.',
    '`navigate(url)` adds a history entry and renders. With `{ replace: true }`, it replaces the current entry instead.',
    'Going to the address that is already shown renders again, but adds no entry.',
    'Back and forward arrive as `popstate` events on `window`, and render the address that is shown then.',
    '`handleClick` looks for a link with `event.target.closest(\'a\')`. For a normal click on a link of this site, it calls `event.preventDefault()` and navigates.',
    'It leaves everything else to the browser: other buttons than the main one (`event.button` is not 0), Ctrl, Cmd (`metaKey`), Shift or Alt, events that were already prevented, links to another origin, links with a `target` other than `_self`, and links with a `download` attribute.',
    'After `stop()`, back and forward render nothing.',
  ],
  constraints: ['No libraries.', '`link.href` is always the complete address, as in browsers. Check attributes with `link.hasAttribute`.'],
  edgeCases: ['Does `pushState` cause a `popstate` event?', '`handleClick` is passed on as a plain function. Does yours survive that?'],
  twist: {
    story: 'Pages now need data. Someone clicks "Lamps", then quickly "Mugs", and a second later the lamps appear under the address of the mugs. And whoever returns from a product to a long list starts at the top again, every single time.',
    requirements: [
      'A third argument, `{ load }`, supplies data. The address changes immediately, then `load(url, signal)` is called, and the page is drawn when it is done, with `render(url, { data })`, or `render(url, { error })` if it fails. This includes the first page.',
      'If another navigation starts first, including back and forward, the `signal` of the older one is aborted and its page is never drawn.',
      '`navigate` returns a promise: `true` once the page has been drawn, or `false` if another navigation replaced it.',
      'After drawing a page reached with `navigate`, scroll to the top. After back or forward, return to the `scrollY` at which that history entry was left.',
      'The same address may appear several times in the history. Each entry has its own position.',
      '`stop()` also aborts a running load. Its page is never drawn.',
    ],
  },
  discovery: [
    'The address is the state, and the page follows from it. `navigate` and Back differ only in who changed the address.',
    '`pushState` tells nobody, and `popstate` fires only when someone moves through the history. That asymmetry explains most router bugs.',
    'A history entry can carry a small state object. An id in there is all you need to recognise it later.',
  ],
  tradeoffs: [
    'Changing the address first gives instant feedback. Waiting for the data avoids an address without its page, but a click then seems to do nothing.',
    'Loading in the router can start before any component exists. Loading in components keeps data close to its use, and tends to create waterfalls.',
    'A single page app feels faster after the first page. Separate pages with view transitions now come close, with far less code.',
  ],
  production: [
    'Set `history.scrollRestoration` to `manual`, or the browser scrolls as well.',
    'Keep positions in `sessionStorage`, so that they survive a reload.',
    'After navigating, update the title and move focus to the main heading for screen readers.',
    'The server must answer every address with the app, or reloading ends in a 404.',
    'The Navigation API replaces most of this with one event, where it is supported.',
  ],
  interview: [
    'What happens from the click on a link until the new page is visible?',
    'How does hash routing differ from history routing?',
    'How would you warn someone about unsaved changes when they press Back?',
    'How would you load the code of each page only when it is needed?',
  ],
} satisfies ProblemBrief
