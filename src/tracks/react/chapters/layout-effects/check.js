/** Opens the bubble of a dish and waits for all that React does before the browser can paint. No timer, no frame. */
async function open(top) {
  mount({ 'measure.ts': { topOf: () => top }, 'phone.ts': { slowPhone() {} } })
  fireEvent.click(screen.getByRole('button', { name: 'Allergens of Rajma chawal' }))
  for (let i = 0; i < 5; i++) await null
  const { style } = screen.getByRole('tooltip')
  return style.top ? 'below' : 'above'
}

test('without room above, the bubble is below from the first moment', async () => {
  expect(await open(-40), 'the place of the bubble when people first see it').toBe('below')
})

test('with enough room, the bubble stays above', async () => {
  expect(await open(200), 'the place of the bubble').toBe('above')
})
