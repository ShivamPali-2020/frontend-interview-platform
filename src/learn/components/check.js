test('all three notices show the same time', () => {
  mount()
  const notices = screen.getAllByText(/^Order before/).map((n) => n.textContent)
  expect(notices.length, 'number of notices').toBe(3)
  expect(new Set(notices).size, 'number of different texts').toBe(1)
})
