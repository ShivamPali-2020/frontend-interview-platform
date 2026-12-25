const animals = ['#olive', '#bruno', '#flash', '#dot']
const el = (selector) => document.querySelector(selector)
/** Starts the page and waits for its photos. */
async function open(pixels) {
  await width(pixels)
  mount()
  await Promise.all([...document.images].map((photo) => photo.decode()))
}
const size = (selector) => [Math.round(box(selector).width), Math.round(box(selector).height)]
/** Swaps the photos for others. If nothing moves, their places do not depend on them, and are there before they arrive. */
async function swap([w, h]) {
  for (const photo of document.images) {
    photo.src = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'/>`
    await photo.decode()
  }
}
const SHAPES = [[8000, 300], [30, 900]]
/** Whether two sizes are the same, up to one pixel. */
const same = ([a, b], [c, d]) => Math.abs(a - c) <= 1 && Math.abs(b - d) <= 1

test('every photo has its place, in the ratio 4 to 3', async () => {
  await open(400)
  for (const animal of animals) {
    const wide = Math.round(box(animal).width)
    expect(same(size(`${animal} .photo`), [wide, Math.round(wide * 0.75)]), `whether the photo of ${animal} is ${wide} by ${Math.round(wide * 0.75)} (it is ${size(`${animal} .photo`).join(' by ')})`).toBe(true)
  }
})

test('nothing moves, whatever photo arrives', async () => {
  await open(400)
  const places = () => animals.map((animal) => Math.round(box(`${animal} button`).top))
  const before = places()
  for (const shape of SHAPES) {
    await swap(shape)
    expect(places(), `where the buttons are, with photos of ${shape.join(' by ')}`).toEqual(before)
  }
})

test('no photo is stretched, and each fills its place', async () => {
  for (const pixels of [300, 590]) {
    await open(pixels)
    for (const animal of animals) {
      expect(look(`${animal} img`, 'object-fit'), `object-fit of ${animal}`).toBe('cover')
      expect(same(size(`${animal} img`), size(`${animal} .photo`)), `whether the photo of ${animal} fills its place`).toBe(true)
      expect(Math.abs(box(`${animal} img`).top - box(`${animal} .photo`).top) <= 1, 'whether it begins where its place begins').toBe(true)
    }
  }
}, { hidden: true })

test('upright photos keep their upper edge, and the others their middle', async () => {
  await open(400)
  const vertical = (animal) => look(`${animal} img`, 'object-position').split(' ')[1]
  expect(['#olive', '#flash'].map((animal) => parseFloat(vertical(animal))), 'the vertical position of the upright photos').toEqual([0, 0])
  expect(['#bruno', '#dot'].map(vertical), 'the vertical position of the wide photos').toEqual(['50%', '50%'])
}, { hidden: true })

test('the place of a photo is grey until it arrives', async () => {
  await open(400)
  for (const animal of animals) expect(look(`${animal} .photo`, 'background-color'), `the place of ${animal}`).toBe('rgb(201, 209, 194)')
}, { hidden: true })

test('from 600 pixels, the photo is next to the text', async () => {
  await open(700)
  for (const animal of animals) {
    expect(size(`${animal} .photo`)[0], `the width of the photo of ${animal}`).toBe(160)
    expect(Math.round(box(`${animal} .photo`).left), 'where it begins').toBe(Math.round(box(animal).left))
    expect(box(`${animal} .name`).left >= box(`${animal} .photo`).right, 'whether the text is on its right').toBe(true)
  }
}, { stage: 2 })

test('the photo is as high as its card, and never makes it higher', async () => {
  await open(620)
  const cards = () => animals.map((animal) => Math.round(box(animal).height))
  const before = cards()
  for (const animal of animals) {
    expect(Math.abs(box(`${animal} .photo`).height - box(animal).height) <= 1, `whether the photo of ${animal} is as high as the card`).toBe(true)
    expect(same(size(`${animal} img`), size(`${animal} .photo`)), 'whether it fills its place').toBe(true)
    expect(box(animal).bottom - box(`${animal} button`).bottom < 30, `whether the card of ${animal} ends below its button`).toBe(true)
  }
  for (const shape of SHAPES) {
    await swap(shape)
    expect(cards(), `the heights of the cards, with photos of ${shape.join(' by ')}`).toEqual(before)
  }
}, { stage: 2, hidden: true })

test('below 600 pixels, the photo is above the text', async () => {
  await open(599)
  expect(box('#flash .name').top >= box('#flash .photo').bottom, 'whether the text is below the photo').toBe(true)
  expect(size('#flash .photo')[0], 'the width of the photo').toBe(Math.round(box('#flash').width))
}, { stage: 2, hidden: true })
