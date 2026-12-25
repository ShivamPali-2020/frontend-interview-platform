function start({ today = '2026-12-07', taken = ['2026-12-12', '2026-12-13'], book = async () => {} } = {}) {
  const booked = []
  mount({ 'data.ts': { TODAY: today, takenNights: taken }, 'api.ts': { book: (...stay) => { booked.push(stay); return book(...stay) } } })
  return booked
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const named = (date, month = 12, year = 2026) => `${date} ${MONTHS[month - 1]} ${year}`
const day = (...date) => screen.getByRole('button', { name: named(...date) })
const off = (...date) => day(...date).disabled || day(...date).getAttribute('aria-disabled') === 'true'
const choose = async (...dates) => { for (const date of dates) await user.click(day(...[date].flat())) }
const button = (name) => screen.getByRole('button', { name })
const status = () => screen.getByRole('status').textContent
const pressed = () => screen.queryAllByRole('button', { pressed: true }).map((b) => b.getAttribute('aria-label') ?? b.textContent)
const focused = (...date) => expect(document.activeElement?.getAttribute('aria-label'), 'day with the focus').toBe(named(...date))

test('shows a month, and weeks begin on Monday', async () => {
  start()
  screen.getByRole('heading', { name: 'December 2026' })
  const columnOf = (...date) => { const cell = day(...date).closest('[role=gridcell]'); return [...cell.parentElement.children].indexOf(cell) }
  expect([columnOf(1), columnOf(7), columnOf(13)], 'columns of the 1st, 7th and 13th of December').toEqual([1, 0, 6])
  expect([off(6), off(7), button('Previous month').disabled], 'the 6th, the 7th and "Previous month" disabled').toEqual([true, false, true])
  await user.click(button('Next month'))
  screen.getByRole('heading', { name: 'January 2027' })
  expect([columnOf(1, 1, 2027), button('Previous month').disabled], 'the 1st of January').toEqual([4, false])
  expect(screen.queryByRole('button', { name: named(31) }), 'a day of another month').toBe(null)
})

test('chooses a stay', async () => {
  const booked = start()
  expect([status(), button('Book').disabled], 'at first').toEqual(['Choose the day you arrive', true])
  await choose(7)
  expect(status(), 'after the arrival').toBe('Choose the day you leave')
  await choose(10)
  expect(status(), 'after the departure').toBe('7 December 2026 to 10 December 2026, 3 nights')
  expect(pressed(), 'chosen days').toEqual([7, 8, 9, 10].map((d) => named(d)))
  await user.click(button('Book'))
  await waitFor(() => expect(status(), 'after booking').toBe('The house is yours'))
  expect(booked, 'calls of book').toEqual([['2026-12-07', '2026-12-10']])
})

test('nights are taken, not days', async () => {
  start()
  expect([off(11), off(12), off(13), off(14)], 'as arrival: 11, 12, 13, 14 disabled').toEqual([false, true, true, false])
  await choose(10)
  expect([off(11), off(12), off(13), off(14)], 'as departure: 11, 12, 13, 14 disabled').toEqual([false, false, true, true])
  await choose(12)
  expect(status(), 'status').toBe('10 December 2026 to 12 December 2026, 2 nights')
  await choose(14, 15)
  expect(status(), 'a new stay').toBe('14 December 2026 to 15 December 2026, 1 night')
})

test('an earlier day is a new arrival', async () => {
  start()
  await choose(10, 8)
  expect([status(), pressed()], 'status and chosen days').toEqual(['Choose the day you leave', [named(8)]])
  await choose(9)
  expect(status(), 'status').toBe('8 December 2026 to 9 December 2026, 1 night')
})

test('a stay over the end of the year', async () => {
  const booked = start({ taken: ['2026-12-29', '2027-01-03'] })
  await choose(30)
  await user.click(button('Next month'))
  expect([off(3, 1, 2027), off(4, 1, 2027)]).toEqual([false, true])
  await choose([3, 1, 2027])
  expect([status(), pressed().length]).toEqual(['30 December 2026 to 3 January 2027, 4 nights', 3])
  await user.click(button('Previous month'))
  expect(pressed()).toEqual([named(30), named(31)])
  await user.click(button('Book'))
  await waitFor(() => expect(booked).toEqual([['2026-12-30', '2027-01-03']]))
}, { hidden: true })

test('arrow keys move through days and months', async () => {
  start()
  const inTabOrder = () => within(screen.getByRole('grid')).getAllByRole('button').filter((b) => b.tabIndex === 0).map((b) => b.getAttribute('aria-label'))
  expect(inTabOrder(), 'days with tabindex 0').toEqual([named(7)])
  day(7).focus()
  await user.keyboard('{ArrowRight}{ArrowDown}')
  focused(15)
  expect(inTabOrder(), 'days with tabindex 0').toEqual([named(15)])
  await user.keyboard('{Home}')
  focused(14)
  await user.keyboard('{End}{ArrowDown}{ArrowDown}')
  focused(3, 1, 2027)
  screen.getByRole('heading', { name: 'January 2027' })
  await user.keyboard('{ArrowUp}{ArrowLeft}')
  focused(26)
}, { stage: 2 })

test('days that are taken can have the focus, but not be chosen', async () => {
  start()
  day(7).focus()
  await user.keyboard('{ArrowLeft}')
  focused(7)
  await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')
  focused(12)
  await user.keyboard('{Enter}')
  expect(status(), 'status').toBe('Choose the day you arrive')
  await user.keyboard('{ArrowLeft}{Enter}{ArrowRight}{Enter}')
  expect(status(), 'status').toBe('11 December 2026 to 12 December 2026, 1 night')
}, { stage: 2 })

test('somebody else was faster', async () => {
  start({ book: async () => { throw Object.assign(new Error('Taken'), { nights: ['2026-12-08'] }) } })
  await choose(7, 10)
  await user.click(button('Book'))
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('Somebody was faster')
  expect([status(), pressed(), off(8), off(9)], 'status, chosen days, the 8th and the 9th disabled').toEqual(['Choose the day you arrive', [], true, false])
  await choose(9)
  expect(screen.queryByRole('alert'), 'alert after the next choice').toBe(null)
}, { stage: 2 })

test('months have different lengths', async () => {
  start({ today: '2027-01-05', taken: [] })
  day(5, 1, 2027).focus()
  await user.keyboard('{End}{ArrowDown}{ArrowDown}{ArrowDown}')
  focused(31, 1, 2027)
  await user.keyboard('{PageDown}')
  focused(28, 2, 2027)
  await user.keyboard('{PageUp}{PageUp}')
  focused(28, 1, 2027)
  await user.click(button('Next month'))
  expect(day(1, 2, 2027).tabIndex).toBe(0)
  await user.click(button('Previous month'))
  expect([day(5, 1, 2027).tabIndex, day(1, 1, 2027).tabIndex]).toEqual([0, -1])
}, { stage: 2, hidden: true })
