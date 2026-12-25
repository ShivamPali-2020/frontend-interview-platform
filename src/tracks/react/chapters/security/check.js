const texts = () => screen.getAllByRole('listitem').map((item) => item.querySelector('p').textContent)
const show = (...all) => mount({ 'reviews.ts': { reviews: all.map((text, id) => ({ id, name: `Customer ${id}`, text })) } })

test('reviews show what people have written, letter by letter', () => {
  const written = ['5 < 6 & 7 > 6', '<i>not</i> an element', '<svg onload="1">', '<b onclick="1">free lunch</b>', '&lt;', '<a href="https://example.com">my page</a>']
  show(...written)
  expect(texts(), 'the reviews on the page').toEqual(written)
})

test('words between stars are bold', () => {
  show('The dal is *very* good, the rice is *not bad*.', 'no stars', '*<u>both</u>*')
  expect(texts(), 'the reviews on the page').toEqual(['The dal is very good, the rice is not bad.', 'no stars', '<u>both</u>'])
  const bold = [...document.querySelectorAll('li p *')]
  expect(bold.map((element) => element.textContent), 'the bold words').toEqual(['very', 'not bad', '<u>both</u>'])
  expect(bold.every((element) => ['B', 'STRONG'].includes(element.tagName)), 'they are bold').toBe(true)
})

test('nobody closes the kitchen', async () => {
  mount()
  await sleep(150)
  expect(document.getElementById('banner').textContent, 'the line at the top').toBe('We cook today. Order until half past ten.')
})
