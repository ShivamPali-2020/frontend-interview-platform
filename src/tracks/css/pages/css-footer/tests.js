const el = (selector) => document.querySelector(selector)
/** Shows the past visits, too. `more` adds copies, for very high windows. */
function many(more = 3) {
  el('.past').checked = true
  const all = [...document.querySelectorAll('.old')]
  for (let i = 0; i < more; i++) for (const visit of all) el('main').append(visit.cloneNode(true))
}
const last = () => [...document.querySelectorAll('.visit')].at(-1).getBoundingClientRect()
const windowScrolls = () => document.documentElement.scrollHeight > innerHeight + 1

test('with one visit, the footer ends at the lower edge of the window', async () => {
  await width(420)
  mount()
  expect(Math.round(box('footer').bottom), 'the end of the footer').toBe(innerHeight)
})

test('with many visits, the footer comes after the last one', async () => {
  await width(420)
  mount()
  many()
  expect(box('footer').top >= last().bottom, 'whether the footer begins below the last visit').toBe(true)
  expect(box('main').top >= box('header').bottom - 1, 'whether the list begins below the header').toBe(true)
})

test('with one visit, nothing can be scrolled', async () => {
  for (const pixels of [300, 420, 1000]) {
    await width(pixels)
    mount()
    expect(windowScrolls(), `whether the window scrolls at ${pixels} pixels`).toBe(false)
    expect(Math.round(box('footer').bottom), 'the end of the footer').toBe(innerHeight)
  }
}, { hidden: true })

test('the background reaches the end of a long page', async () => {
  await width(420)
  mount()
  many()
  expect(box('.page').bottom >= box('footer').bottom - 1, 'whether .page contains its footer').toBe(true)
  expect(box('.page').bottom >= last().bottom, 'whether .page contains all visits').toBe(true)
  expect(look('.page', 'background-color'), 'the background').toBe('rgb(220, 236, 230)')
}, { hidden: true })

test('header and footer keep their height', async () => {
  await width(420)
  mount()
  const heights = () => ['header', 'footer'].map((bar) => Math.round(box(bar).height))
  const [header, footer] = heights()
  // One line of text and the space around it.
  expect(header > 30 && header < 70 && footer > 30 && footer < 70, 'whether they are as high as their text').toBe(true)
  many()
  expect(heights(), 'the heights with many visits').toEqual([header, footer])
}, { hidden: true })

test('from 800 pixels, only the list scrolls', async () => {
  await width(900)
  mount()
  many(8)
  expect(windowScrolls(), 'whether the window scrolls').toBe(false)
  expect([Math.round(box('header').top), Math.round(box('footer').bottom)], 'the header and the footer').toEqual([0, innerHeight])
  el('main').scrollTop = 200
  await sleep(50)
  expect(el('main').scrollTop, 'how far the list has moved').toBe(200)
}, { stage: 2 })

test('one can scroll to the last visit', async () => {
  await width(800)
  mount()
  many(8)
  el('main').scrollTop = 1e6
  await sleep(50)
  expect(last().bottom <= box('footer').top + 1, 'whether the last visit is above the footer').toBe(true)
  expect(box('header').height < 80 && box('footer').height < 80, 'whether header and footer keep their height').toBe(true)
}, { stage: 2, hidden: true })

test('below 800 pixels, the whole page still scrolls', async () => {
  await width(790)
  mount()
  many(8)
  expect(windowScrolls(), 'whether the window scrolls').toBe(true)
  expect(box('footer').top >= last().bottom, 'whether the footer comes after the last visit').toBe(true)
}, { stage: 2, hidden: true })
