const el = (selector) => document.querySelector(selector)

/** Where every piece of text on the page is. */
function texts(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const found = []
  while (walker.nextNode()) {
    if (!walker.currentNode.data.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(walker.currentNode)
    found.push({ node: walker.currentNode, text: walker.currentNode.data.trim(), ...range.getBoundingClientRect().toJSON() })
  }
  return found
}
/** What does not fit into the window. The table may scroll, so it does not count. */
function tooWide() {
  const boxes = ['header', 'h1', '.ticket', '.beds', '.bed:last-child', '.stops', '.mail', 'form button'].filter((selector) => box(selector).right > innerWidth + 0.5 || box(selector).left < -0.5)
  const words = texts(document.body).filter(({ node, right, left }) => !node.parentElement.closest('table') && (right > innerWidth + 0.5 || left < -0.5)).map(({ text }) => text)
  return [...boxes, ...words]
}
const pageScrolls = () => document.documentElement.scrollWidth > innerWidth

test('on a phone, the page cannot be pushed sideways', async () => {
  await width(320)
  mount()
  expect(pageScrolls(), 'whether the page scrolls sideways').toBe(false)
})

test('every text outside of the table is inside the window', async () => {
  await width(320)
  mount()
  expect(tooWide(), 'what does not fit').toEqual([])
})

test('it holds from 280 to 1000 pixels', async () => {
  for (const pixels of [280, 360, 500, 700, 1000]) {
    await width(pixels)
    mount()
    expect(tooWide(), `what does not fit into ${pixels} pixels`).toEqual([])
    expect(pageScrolls(), `whether the page scrolls at ${pixels} pixels`).toBe(false)
  }
}, { hidden: true })

test('the table scrolls in its own box, up to the last column', async () => {
  await width(320)
  mount()
  const stops = el('.stops')
  expect(['auto', 'scroll'].includes(look('.stops', 'overflow-x')), 'whether .stops may scroll').toBe(true)
  stops.scrollLeft = 1e6
  await sleep(50)
  expect(stops.scrollLeft > 0, 'whether .stops scrolls').toBe(true)
  expect(box('tr:nth-child(2) > :last-child').right <= box('.stops').right + 1, 'whether the last column can be reached').toBe(true)
}, { hidden: true })

test('the lines of the table do not break', async () => {
  await width(280)
  mount()
  for (const row of document.querySelectorAll('tr')) {
    const heights = texts(row).map(({ height }) => height)
    expect(Math.max(...heights) < 40, 'whether every cell has one line').toBe(true)
  }
  expect(document.querySelectorAll('tr:nth-child(2) > *').length, 'columns').toBe(5)
  for (let i = 1; i <= 5; i++) expect(box(`tr:nth-child(2) > :nth-child(${i})`).width > 0, `whether column ${i} is visible`).toBe(true)
}, { hidden: true })

test('the bar reaches from edge to edge', async () => {
  for (const pixels of [280, 900]) {
    await width(pixels)
    mount()
    const [first, last] = texts(el('header'))
    expect([Math.round(box('header').left), Math.round(box('header').right)], 'the edges of the bar').toEqual([0, document.documentElement.clientWidth])
    expect([Math.round(first.left), Math.round(document.documentElement.clientWidth - last.right)], 'the space around its texts').toEqual([16, 16])
  }
}, { hidden: true })

const names = [1, 2, 3, 4, 5].map((i) => `tr:nth-child(${i}) > :first-child`)

test('the first column stays while the table scrolls', async () => {
  await width(320)
  mount()
  el('.stops').scrollLeft = 90
  await sleep(50)
  expect(el('.stops').scrollLeft, 'how far the table has moved').toBe(90)
  for (const name of names) expect(Math.round(box(name).left - box('.stops').left), `the distance of ${name} from the edge`).toBe(0)
}, { stage: 2 })

test('nothing shines through the first column', async () => {
  await width(320)
  mount()
  el('.stops').scrollIntoView()
  el('.stops').scrollLeft = 90
  await sleep(50)
  for (const name of names) {
    expect(onTop(name), `whether ${name} lies above the others`).toBe(true)
    const [, , , opacity = '1'] = look(name, 'background-color').match(/[\d.]+/g)
    const own = look(name, 'background-image') !== 'none' || Number(opacity) === 1
    expect(own, `whether ${name} has a background`).toBe(true)
  }
}, { stage: 2, hidden: true })

test('the other columns can still be reached', async () => {
  await width(280)
  mount()
  el('.stops').scrollLeft = 1e6
  await sleep(50)
  const last = box('tr:nth-child(2) > :last-child')
  expect(last.right <= box('.stops').right + 1, 'whether the last column can be reached').toBe(true)
  expect(last.left >= box(names[1]).right - 1, 'whether it is free').toBe(true)
}, { stage: 2, hidden: true })
