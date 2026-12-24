const row = (dish) => screen.getByText(dish).closest('li').textContent

test('nothing is "undefined"', () => {
  mount()
  expect(/undefined/.test(document.body.textContent), 'the word "undefined" on the page').toBe(false)
  expect(/Rider Sana is on the way/.test(row('Rajma chawal')), 'the rider of the rajma chawal').toBe(true)
})

test('a cancelled order shows its reason and nothing else', () => {
  mount()
  expect(/The kitchen is closed/.test(row('Paneer thali')), 'the reason').toBe(true)
  expect(/Rider|Delivered/.test(row('Paneer thali')), 'a rider or a delivery').toBe(false)
})
