const el = (selector) => document.querySelector(selector)
/** Scrolls the window, and waits until the page has moved. */
async function scroll(y) {
  scrollTo({ top: y, behavior: 'instant' })
  await sleep(60)
}
const place = (selector) => Math.round(box(selector).top)

test('the bar stays at the upper edge of the window', async () => {
  await width(420)
  mount()
  expect(place('.bar'), 'the bar at the beginning').toBe(0)
  await scroll(200)
  expect(scrollY > 0, 'whether the page has moved').toBe(true)
  expect(place('.bar'), 'the bar after scrolling').toBe(0)
})

test('on a large screen, the chapters stay 16 pixels below the bar', async () => {
  await width(800)
  mount()
  const start = place('.chapters')
  await scroll(150)
  expect(start, 'the chapters at the beginning').toBe(Math.round(box('.bar').height) + 16)
  expect(place('.chapters'), 'the chapters after scrolling').toBe(start)
})

test('the bar stays down to the end of the page, on every screen', async () => {
  for (const pixels of [280, 600, 1000]) {
    await width(pixels)
    mount()
    await scroll(1e6)
    expect(place('.bar'), `the bar at the end, at ${pixels} pixels`).toBe(0)
    expect(onTop('.bar b'), 'whether its text is visible').toBe(true)
  }
}, { hidden: true })

test('the chapters never cover the footer', async () => {
  await width(700)
  mount()
  await scroll(1e6)
  expect(box('.chapters').bottom <= box('footer').top + 1, 'whether the chapters end above the footer').toBe(true)
  expect(box('.chapters').bottom <= box('article').bottom + 1, 'whether the chapters leave with the article').toBe(true)
}, { hidden: true })

test('the shape is cut off, and the page does not scroll sideways', async () => {
  for (const pixels of [320, 900]) {
    await width(pixels)
    mount()
    // Nobody can scroll what the window hides.
    const hidden = ['html', 'body'].some((root) => ['hidden', 'clip'].includes(look(root, 'overflow-x')))
    expect(hidden || document.documentElement.scrollWidth <= innerWidth, 'whether nothing sticks out of the window').toBe(true)
    expect(look('.shape', 'display') !== 'none' && box('.shape').right > innerWidth && box('.shape').left < innerWidth, 'whether the shape is still there').toBe(true)
  }
}, { hidden: true })

test('nothing is fixed', async () => {
  await width(800)
  mount()
  expect([look('.bar', 'position'), look('.chapters', 'position')].includes('fixed'), 'whether something is fixed').toBe(false)
}, { hidden: true })

/** Waits until the page stands still, and says whether a title is where it should be. */
async function lands(chapter) {
  let last
  while (last !== scrollY) { last = scrollY; await sleep(120) }
  const distance = Math.round(box(`#${chapter}`).top - box('.bar').bottom)
  // What is close to the end of the page cannot go up to the bar.
  const isEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 1
  expect(distance >= 0 && (distance <= 40 || isEnd), `whether "${chapter}" is right below the bar (it is ${distance} pixels away)`).toBe(true)
}
const go = (chapter) => el(`.chapters a[href="#${chapter}"]`).click()

test('after a click, the title is visible', async () => {
  await width(420)
  mount()
  go('heating')
  await lands('heating')
}, { stage: 2 })

test('that holds for every chapter and every screen', async () => {
  for (const pixels of [280, 900]) {
    await width(pixels)
    mount()
    for (const chapter of ['keys', 'deposit', 'visits']) {
      go(chapter)
      await lands(chapter)
    }
  }
}, { stage: 2, hidden: true })

test('a link from outside lands there, too', async () => {
  await width(420)
  mount()
  el('#deposit').scrollIntoView()
  await lands('deposit')
}, { stage: 2, hidden: true })
