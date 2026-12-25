const items = ['#bread', '#cheese', '#jam']
const el = (selector) => document.querySelector(selector)
/** How many lines a text takes. */
const lines = (selector) => Math.round(box(selector).height / parseFloat(look(selector, 'line-height')))
const isCut = (selector) => el(selector).scrollWidth > el(selector).clientWidth || el(selector).scrollHeight > el(selector).clientHeight + 1

function priceIsInside(item) {
  const gap = box(item).right - box(`${item} .price`).right
  expect(Math.round(gap), `pixels between the price and the edge of ${item}`).toBe(12)
}
function photoIsSquare(item) {
  const { width, height } = box(`${item} .photo`)
  expect([Math.round(width), Math.round(height)], `the photo of ${item}`).toEqual([48, 48])
}

test('every price is inside its card, 12 pixels from the edge', async () => {
  await width(420)
  mount()
  items.forEach(priceIsInside)
})

test('every photo is 48 by 48 pixels', async () => {
  await width(420)
  mount()
  items.forEach(photoIsSquare)
})

test('the long name stays on one line and ends with …', async () => {
  await width(440)
  mount()
  expect(lines('#cheese .name'), 'lines of the name').toBe(1)
  expect(look('#cheese .name', 'text-overflow'), 'text-overflow of the name').toBe('ellipsis')
  expect(isCut('#cheese .name'), 'whether a part of the name is hidden').toBe(true)
  expect(box('#cheese .name').right <= box('#cheese .price').left, 'whether the name ends before the price').toBe(true)
})

test('it holds at 280, 600 and 1000 pixels', async () => {
  for (const pixels of [280, 600, 1000]) {
    await width(pixels)
    mount()
    items.forEach(priceIsInside)
    items.forEach(photoIsSquare)
    expect(box('#cheese').right <= innerWidth, `whether the card fits into ${pixels} pixels`).toBe(true)
  }
}, { hidden: true })

test('the long maker ends before the price, too', async () => {
  for (const pixels of [280, 440]) {
    await width(pixels)
    mount()
    expect(lines('#cheese .maker'), 'lines of the maker').toBe(1)
    expect(box('#cheese .maker').right <= box('#cheese .price').left, 'whether the maker ends before the price').toBe(true)
    expect(isCut('#cheese .maker') && look('#cheese .maker', 'text-overflow'), 'text-overflow of the maker').toBe('ellipsis')
  }
}, { hidden: true })

test('short texts are complete', async () => {
  await width(360)
  mount()
  for (const text of ['#bread .name', '#bread .maker', '#jam .name', '#jam .maker']) expect(isCut(text), `whether ${text} is cut off`).toBe(false)
}, { hidden: true })

test('below 400 pixels, the long name takes two lines', async () => {
  for (const pixels of [320, 399]) {
    await width(pixels)
    mount()
    expect(lines('#cheese .name'), `lines of the name at ${pixels} pixels`).toBe(2)
  }
  await width(400)
  mount()
  expect(lines('#cheese .name'), 'lines of the name at 400 pixels').toBe(1)
}, { stage: 2 })

test('after two lines, the name ends with …', async () => {
  await width(300)
  mount()
  expect(isCut('#cheese .name'), 'whether a part is hidden').toBe(true)
  expect([look('#cheese .name', '-webkit-line-clamp'), look('#cheese .name', 'line-clamp')].includes('2'), 'whether the lines are limited to two').toBe(true)
  expect(box('#cheese .maker').top >= box('#cheese .name').bottom - 1, 'whether the maker stands below the name').toBe(true)
}, { stage: 2, hidden: true })

test('short names still take one line on a phone, and nothing else moves', async () => {
  await width(320)
  mount()
  expect([lines('#bread .name'), lines('#jam .name')], 'lines').toEqual([1, 1])
  items.forEach(priceIsInside)
  items.forEach(photoIsSquare)
}, { stage: 2, hidden: true })
