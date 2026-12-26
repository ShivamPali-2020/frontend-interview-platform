const PEOPLE = [{ name: 'Lena', born: '1994-03-15' }, { name: 'Ravi', born: '1988-01-01' }, { name: 'Grace', born: '1996-02-29' }]
const RIGHT = ['Lena 15 March', 'Ravi 1 January', 'Grace 29 February']
const PLACES = { Delhi: 'Asia/Kolkata', 'New York': 'America/New_York', Auckland: 'Pacific/Auckland', Honolulu: 'Pacific/Honolulu', Kathmandu: 'Asia/Kathmandu' }
const start = (time = '2026-06-10T12:00:00Z') => mount({ 'people.js': { people: PEOPLE, places: PLACES }, 'clock.js': { now: () => new Date(time) } })
const go = (place) => user.selectOptions(screen.getByRole('combobox', { name: 'Seen from' }), place)
const birthdays = () => screen.getAllByRole('listitem').map((item) => item.textContent.replace(/(\D)\s*(\d)/, '$1 $2'))
const banner = () => screen.getByRole('status').textContent

test('shows the right day in Delhi', () => {
  start()
  expect(birthdays(), 'birthdays').toEqual(RIGHT)
})

test('shows the same day in New York', async () => {
  start()
  await go('New York')
  expect(birthdays(), 'birthdays').toEqual(RIGHT)
})

test('shows the same day everywhere in the world', async () => {
  start()
  for (const place of ['Auckland', 'Honolulu', 'Kathmandu']) {
    await go(place)
    expect(birthdays()).toEqual(RIGHT)
  }
}, { hidden: true })

test('nobody sings on the evening before', async () => {
  start('2026-03-15T00:30:00Z')
  expect(banner(), 'the banner in Delhi').toBe('Happy birthday, Lena!')
  await go('New York')
  expect(banner(), 'the banner in New York, at half past eight in the evening').toBe('No birthday today')
}, { stage: 2 })

test('the day begins and ends at midnight there', async () => {
  const seen = async (time, place) => {
    start(time)
    await go(place)
    return banner()
  }
  expect(await seen('2026-03-14T11:30:00Z', 'Auckland')).toBe('Happy birthday, Lena!')
  expect(await seen('2026-03-15T11:30:00Z', 'Auckland')).toBe('No birthday today')
  expect(await seen('2026-03-16T03:30:00Z', 'New York')).toBe('Happy birthday, Lena!')
  expect(await seen('2026-03-16T04:30:00Z', 'New York')).toBe('No birthday today')
  expect(await seen('2026-01-01T09:30:00Z', 'Honolulu')).toBe('No birthday today')
  expect(birthdays()).toEqual(RIGHT)
}, { stage: 2, hidden: true })
