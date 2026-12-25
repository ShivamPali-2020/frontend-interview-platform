const el = (selector) => document.querySelector(selector)
const tick = (selector) => { el(selector).checked = true }
const links = [1, 2, 3, 4].map((i) => `.menu a:nth-child(${i})`)

/** What lies on top at several places of an element: near its corners and in its middle. */
function covered(selector) {
  const { left, top, width, height } = box(selector)
  return [[0.1, 0.1], [0.9, 0.1], [0.5, 0.5], [0.1, 0.9], [0.9, 0.9]]
    .map(([x, y]) => document.elementFromPoint(left + width * x, top + height * y))
    .filter((found) => found && !el(selector).contains(found))
    .map((found) => `.${found.className}`)
}

test('every link of the open menu can be clicked', async () => {
  await width(420)
  mount()
  tick('.open')
  for (const link of links) expect(onTop(link), `whether ${link} lies on top`).toBe(true)
})

test('when the menu is closed, the video can be started', async () => {
  await width(420)
  mount()
  expect(onTop('.play'), 'whether the button lies on top').toBe(true)
})

test('no part of the player covers the menu, on any screen', async () => {
  for (const pixels of [280, 600, 1000]) {
    await width(pixels)
    mount()
    tick('.open')
    expect(box('.menu').bottom > box('.player').top + 40, 'whether the menu opens above the player').toBe(true)
    expect(covered('.menu'), `what covers the menu at ${pixels} pixels`).toEqual([])
  }
}, { hidden: true })

test('the sign and the button lie above the picture', async () => {
  await width(420)
  mount()
  expect([onTop('.live'), onTop('.play')], 'whether the sign and the button lie on top').toEqual([true, true])
  expect([Math.round(box('.picture').width), Math.round(box('.picture').height)], 'the size of the picture').toEqual([Math.round(box('.player').width), 180])
}, { hidden: true })

test('no z-index is higher than 10, and the bar is as transparent as before', async () => {
  mount()
  tick('.open')
  const high = [...document.body.querySelectorAll('*')].filter((one) => Number(getComputedStyle(one).zIndex) > 10).map((one) => `.${one.className}`)
  expect(high, 'elements with a z-index above 10').toEqual([])
  expect(look('.top', 'opacity'), 'the opacity of the bar').toBe('0.96')
}, { hidden: true })

test('in the cinema, the video lies above the curtain', async () => {
  await width(420)
  mount()
  tick('.cinema')
  expect(look('.curtain', 'display') !== 'none', 'whether the curtain is there').toBe(true)
  expect(covered('.player'), 'what covers the player').toEqual([])
  expect(onTop('.play'), 'whether the button lies on top').toBe(true)
}, { stage: 2 })

test('the switch can be reached, to turn it off again', async () => {
  for (const pixels of [280, 900]) {
    await width(pixels)
    mount()
    tick('.cinema')
    el('.switch').scrollIntoView({ block: 'center' })
    await sleep(50)
    expect(onTop('.cinema'), 'whether the box lies on top').toBe(true)
  }
}, { stage: 2, hidden: true })

test('everything else is behind the curtain', async () => {
  await width(420)
  mount()
  tick('.cinema')
  tick('.open')
  const shown = []
  for (const selector of ['.logo', '.menu a:last-child', '.menu', 'main h1', 'main p']) {
    el(selector).scrollIntoView({ block: 'nearest' })
    await sleep(30)
    if (onTop(selector)) shown.push(selector)
  }
  expect(shown, 'what lies above the curtain').toEqual([])
}, { stage: 2, hidden: true })
