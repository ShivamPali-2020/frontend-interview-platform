const PARTS = ['.title', '.text', '.price', 'button']
const all = () => [...document.querySelectorAll('.course')]
const round = Math.round
const near = (a, b) => Math.abs(a - b) <= 1
const named = (card) => `"${card.querySelector('.title').textContent.slice(0, 20)}"`

/** The cards, sorted into the rows that people see. */
function rows() {
  const found = new Map()
  for (const card of all()) {
    const top = [...found.keys()].find((known) => near(known, card.getBoundingClientRect().top)) ?? card.getBoundingClientRect().top
    found.set(top, [...(found.get(top) ?? []), card])
  }
  return [...found.entries()].sort(([a], [b]) => a - b).map(([, cards]) => cards.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left))
}
/** How many columns of at least 200 pixels fit, with 16 pixels between them. */
const columns = () => Math.max(1, Math.floor((box('.courses').width + 16) / 216))
const cardWidth = () => (box('.courses').width - (columns() - 1) * 16) / columns()

/** What is not in line, in the words of the page. */
function outOfLine() {
  const found = []
  for (const cards of rows()) {
    for (const part of PARTS) {
      const tops = cards.map((card) => card.querySelector(part).getBoundingClientRect().top)
      if (!near(Math.min(...tops), Math.max(...tops))) found.push(`${part} in the row of ${named(cards[0])}`)
    }
    const ends = cards.map((card) => card.getBoundingClientRect().bottom)
    if (!near(Math.min(...ends), Math.max(...ends))) found.push(`the end of the row of ${named(cards[0])}`)
  }
  return found
}
/** Parts that cover each other, leave their card, or are cut off. */
function broken() {
  const found = []
  for (const card of all()) {
    const parts = PARTS.map((part) => card.querySelector(part))
    parts.forEach((part, i) => {
      const { top, bottom, right } = part.getBoundingClientRect()
      const next = parts[i + 1]?.getBoundingClientRect().top ?? card.getBoundingClientRect().bottom
      if (bottom > next + 1 || right > card.getBoundingClientRect().right + 1 || top < card.getBoundingClientRect().top) found.push(`${PARTS[i]} of ${named(card)}`)
      if (part.scrollHeight > part.clientHeight + 4 && getComputedStyle(part).overflow !== 'visible') found.push(`${PARTS[i]} of ${named(card)} is cut off`)
    })
  }
  return found
}

test('all cards but the course of the month are equally wide', async () => {
  await width(760)
  mount()
  const widths = all().filter((card) => !card.matches('.month')).map((card) => round(card.getBoundingClientRect().width))
  expect(Math.max(...widths) - Math.min(...widths) <= 1, `whether they are equally wide (${[...new Set(widths)].join(', ')})`).toBe(true)
})

test('in each row, titles, texts, prices and buttons begin at the same height', async () => {
  await width(760)
  mount()
  expect(outOfLine(), 'what is not in line').toEqual([])
})

test('there are as many columns as fit', async () => {
  for (const pixels of [280, 460, 700, 1000]) {
    await width(pixels)
    mount()
    const lefts = new Set(all().map((card) => round(card.getBoundingClientRect().left)))
    expect(lefts.size, `columns in a window of ${pixels} pixels`).toBe(columns())
    for (const card of all()) if (!card.matches('.month')) expect(near(card.getBoundingClientRect().width, cardWidth()), `whether ${named(card)} is as wide as a column`).toBe(true)
  }
}, { hidden: true })

test('everything stays in line with other texts', async () => {
  for (const pixels of [500, 1000]) {
    await width(pixels)
    mount()
    const [first, , third, fourth] = all()
    first.querySelector('.text').textContent = 'A very long text, because somebody had a lot of time. '.repeat(6)
    third.querySelector('.title').textContent = 'Polish for the wedding of a cousin whom you have met twice, and for her grandmother'
    fourth.querySelector('.text').textContent = ''
    expect(outOfLine(), `what is not in line at ${pixels} pixels`).toEqual([])
    expect(broken(), 'what is covered or cut off').toEqual([])
  }
}, { hidden: true })

test('there are 16 pixels between the cards, and a single column does not stick out', async () => {
  await width(700)
  mount()
  const [first, second] = rows()
  const [a, b] = first.map((card) => card.getBoundingClientRect())
  expect(round(b.left - a.right), 'pixels between two cards of a row').toBe(16)
  expect(round(second[0].getBoundingClientRect().top - a.bottom), 'pixels between two rows').toBe(16)
  await width(280)
  document.querySelector('.courses').style.width = '170px'
  await sleep(50)
  expect(all().every((card) => near(card.getBoundingClientRect().width, 170)), 'whether a card gets narrower than 200 pixels, if it has to').toBe(true)
}, { hidden: true })

test('the course of the month takes two columns', async () => {
  for (const pixels of [500, 760]) {
    await width(pixels)
    mount()
    expect(near(box('.month').width, 2 * cardWidth() + 16), `whether it is two columns wide at ${pixels} pixels`).toBe(true)
  }
}, { stage: 2 })

test('there are no holes', async () => {
  for (const pixels of [450, 760, 1000]) {
    await width(pixels)
    mount()
    expect(near(box('.month').width, 2 * cardWidth() + 16), `whether the course of the month is two columns wide at ${pixels} pixels`).toBe(true)
    const free = rows().slice(0, -1).map((cards) => columns() - cards.reduce((sum, card) => sum + round((card.getBoundingClientRect().width + 16) / (cardWidth() + 16)), 0))
    expect(free, `free places in each row but the last, at ${pixels} pixels`).toEqual(free.map(() => 0))
    expect(outOfLine(), 'what is not in line').toEqual([])
  }
}, { stage: 2, hidden: true })

test('with one column, it is like the others', async () => {
  for (const pixels of [280, 440]) {
    await width(pixels)
    mount()
    expect(near(box('.month').width, box('.courses').width), 'whether it is as wide as the list').toBe(true)
    expect(new Set(all().map((card) => round(card.getBoundingClientRect().width))).size, 'different widths').toBe(1)
    expect(document.documentElement.scrollWidth <= innerWidth, 'whether nothing sticks out').toBe(true)
  }
}, { stage: 2, hidden: true })
