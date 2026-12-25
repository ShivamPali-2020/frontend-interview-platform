// A browser window with a history, small enough to read.
function browser(url = '/shop') {
  let entries = [{ url: new URL(url, 'https://shop.test').href, state: null }]
  let index = 0
  const listeners = new Set()
  const href = (next) => new URL(next ?? '', entries[index].url).href
  const window = {
    scrollY: 0,
    scrollTo(x, y) { window.scrollY = typeof x === 'object' ? x.top : y },
    get location() { return new URL(entries[index].url) },
    history: {
      scrollRestoration: 'auto',
      get state() { return entries[index].state },
      get length() { return entries.length },
      pushState(state, _title, next) {
        const full = next === undefined ? entries[index].url : href(next)
        entries = [...entries.slice(0, index + 1), { url: full, state: structuredClone(state) }]
        index++
      },
      replaceState(state, _title, next) { entries[index] = { url: next === undefined ? entries[index].url : href(next), state: structuredClone(state) } },
      back: () => window.history.go(-1),
      forward: () => window.history.go(1),
      go(steps) {
        if (!entries[index + steps]) return
        index += steps
        for (const listener of [...listeners]) listener({ type: 'popstate', state: window.history.state })
      },
    },
    addEventListener: (type, listener) => type === 'popstate' && listeners.add(listener),
    removeEventListener: (type, listener) => type === 'popstate' && listeners.delete(listener),
  }
  return { window, urls: () => entries.map((e) => e.url.replace('https://shop.test', '')) }
}
function setup(url, load) {
  const { window, urls } = browser(url)
  const pages = []
  const router = createBrowserRouter(window, (...args) => pages.push(load ? args : args[0]), load && { load })
  return { window, urls, pages, router }
}
function click(router, link, event = {}) {
  let prevented = false
  const { download, ...rest } = link ?? {}
  const anchor = link && { target: '', ...rest, hasAttribute: (name) => name === 'download' && !!download }
  const { handleClick } = router
  handleClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false, preventDefault: () => { prevented = true }, target: { closest: () => anchor }, ...event })
  return prevented
}

test('draws the current address, then others', () => {
  const { router, pages, urls } = setup('/shop?page=2#top')
  router.navigate('/shop/mug')
  expect(pages, 'pages').toEqual(['/shop?page=2#top', '/shop/mug'])
  expect(urls(), 'history').toEqual(['/shop?page=2#top', '/shop/mug'])
})

test('follows back and forward', () => {
  const { window, router, pages } = setup()
  router.navigate('/a')
  router.navigate('/b')
  window.history.back()
  window.history.back()
  window.history.forward()
  expect(pages, 'pages').toEqual(['/shop', '/a', '/b', '/a', '/shop', '/a'])
})

test('replaces entries when asked, or when already there', () => {
  const { router, pages, urls } = setup()
  router.navigate('/login')
  router.navigate('/account', { replace: true })
  router.navigate('/account')
  expect(urls(), 'history').toEqual(['/shop', '/account'])
  expect(pages, 'pages').toEqual(['/shop', '/login', '/account', '/account'])
})

test('takes over normal clicks on own links', () => {
  const { router, pages } = setup()
  expect(click(router, { href: 'https://shop.test/mug?x=1' }), 'default prevented').toBe(true)
  expect(pages, 'pages').toEqual(['/shop', '/mug?x=1'])
})

test('leaves other clicks to the browser', () => {
  const { router, pages } = setup()
  const own = { href: 'https://shop.test/mug' }
  const prevented = [
    click(router, own, { metaKey: true }),
    click(router, own, { button: 1 }),
    click(router, { ...own, target: '_blank' }),
    click(router, { href: 'https://other.test/mug' }),
    click(router, null),
  ]
  expect(prevented, 'prevented for Cmd, middle button, new tab, other site, no link').toEqual([false, false, false, false, false])
  expect(pages, 'pages').toEqual(['/shop'])
})

test('the remaining kinds of clicks', () => {
  const { router, pages } = setup()
  const own = { href: 'https://shop.test/mug' }
  for (const event of [{ ctrlKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }]) expect(click(router, own, event)).toBe(false)
  expect(click(router, { ...own, download: true })).toBe(false)
  expect(click(router, { href: 'https://shop.test.evil.test/mug' })).toBe(false)
  expect(pages).toEqual(['/shop'])
  expect(click(router, { ...own, target: '_self' })).toBe(true)
}, { hidden: true })

test('stops listening', () => {
  const { window, router, pages } = setup()
  router.navigate('/a')
  router.stop()
  window.history.back()
  expect(pages).toEqual(['/shop', '/a'])
}, { hidden: true })

test('draws pages with their data', async () => {
  const { router, pages } = setup('/shop', async (url) => { await sleep(5); if (url === '/bad') throw 'broken'; return `data of ${url}` })
  await sleep(15)
  expect(await router.navigate('/a'), 'navigate resolves with').toBe(true)
  await router.navigate('/bad')
  expect(pages, 'render calls').toEqual([['/shop', { data: 'data of /shop' }], ['/a', { data: 'data of /a' }], ['/bad', { error: 'broken' }]])
}, { stage: 2 })

test('the latest navigation wins', async () => {
  const signals = {}
  const { window, router, pages } = setup('/shop', async (url, signal) => { signals[url] = signal; await sleep(url === '/lamps' ? 40 : 5) })
  await sleep(10)
  const slow = router.navigate('/lamps')
  expect(window.location.pathname, 'address while loading').toBe('/lamps')
  const fast = router.navigate('/mugs')
  expect(signals['/lamps'].aborted, 'lamps aborted').toBe(true)
  expect([await slow, await fast], 'results').toEqual([false, true])
  expect(pages.map(([url]) => url), 'pages').toEqual(['/shop', '/mugs'])
}, { stage: 2 })

test('returns to the scroll position', async () => {
  const { window, router } = setup('/list', async () => sleep(2))
  await sleep(10)
  window.scrollY = 800
  await router.navigate('/mug')
  expect(window.scrollY, 'new page').toBe(0)
  window.scrollY = 50
  window.history.back()
  await sleep(10)
  expect(window.scrollY, 'after back').toBe(800)
  window.history.forward()
  await sleep(10)
  expect(window.scrollY, 'after forward').toBe(50)
}, { stage: 2 })

test('each entry has its own position', async () => {
  const { window, router } = setup('/list')
  window.scrollY = 100
  await router.navigate('/mug')
  await router.navigate('/list')
  window.scrollY = 300
  await router.navigate('/lamp')
  window.history.back()
  expect(window.scrollY).toBe(300)
  window.history.go(-2)
  expect(window.scrollY).toBe(100)
}, { stage: 2, hidden: true })

test('back and stop also cancel a running load', async () => {
  const signals = {}
  const { window, router, pages } = setup('/shop', async (url, signal) => { signals[url] = signal; await sleep(url === '/shop' ? 2 : 30) })
  await sleep(10)
  const slow = router.navigate('/slow')
  window.history.back()
  expect(await slow).toBe(false)
  const stopped = router.navigate('/late')
  router.stop()
  await Promise.race([stopped, sleep(50)])
  expect([signals['/slow'].aborted, signals['/late'].aborted]).toEqual([true, true])
  expect(pages.map(([url]) => url)).toEqual(['/shop', '/shop'])
}, { stage: 2, hidden: true })
