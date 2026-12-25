const post = (id, bird, likes = 0, liked = false) => ({ id, bird, author: 'Asha', likes, liked })
const PAGES = [
  { posts: [post('a', 'Kingfisher', 12), post('b', 'Sunbird', 3)], next: 'b' },
  { posts: [post('c', 'Hoopoe', 5), post('d', 'Bulbul', 8)], next: 'd' },
  { posts: [post('e', 'Drongo', 1), post('f', 'Barbet', 2)], next: 'f' },
  { posts: [post('g', 'Roller', 4)] },
]

/** Every question stays open until the check answers it. With `quick`, birds come at once. */
function start({ pages = PAGES, quick, ...more } = {}) {
  const asked = []
  const saved = []
  mount({
    'api.ts': {
      getPosts: (after) => {
        const n = asked.push({ after }) - 1
        const page = pages[after === undefined ? 0 : pages.findIndex((p) => p.next === after) + 1]
        return quick ? Promise.resolve(structuredClone(page)) : new Promise((resolve, reject) => { asked[n].ok = (answer = page) => resolve(structuredClone(answer)); asked[n].fail = () => reject(new Error('down')) })
      },
      setLiked: (id, liked) => new Promise((resolve, reject) => { saved.push({ id, liked, ok: resolve, fail: () => reject(new Error('down')) }) }),
      ...more,
    },
  })
  return { asked, saved }
}
const birds = () => screen.queryAllByRole('article').map((article) => within(article).getByRole('heading').textContent)
const shows = (expected) => waitFor(() => expect(birds(), 'the birds').toEqual(expected))
const article = (bird) => screen.getAllByRole('article').find((a) => within(a).getByRole('heading').textContent === bird)
const like = (bird) => within(article(bird)).getByRole('button', { name: 'Like' })
const isLiked = (bird) => like(bird).getAttribute('aria-pressed') === 'true'
const likes = (bird) => Number(/(\d+) likes/.exec(article(bird).textContent)?.[1])
const more = () => screen.getByRole('button', { name: 'Show more' })
const settle = () => sleep(40)

test('the list goes on where the last answer ended', async () => {
  const { asked } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await waitFor(() => expect(asked.map((q) => q.after), 'questions').toEqual([undefined, 'b']))
  asked[1].ok()
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul'])
})

test('a bird that comes again keeps its place and gets the new number', async () => {
  const { asked } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  asked[1].ok({ posts: [post('a', 'Kingfisher', 15), post('c', 'Hoopoe', 5)], next: 'd' })
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe'])
  expect(likes('Kingfisher'), 'likes of the kingfisher').toBe(15)
})

test('a heart answers at once, and goes back if the server refuses', async () => {
  const { saved } = start({ quick: true })
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(like('Kingfisher'))
  await settle()
  expect([isLiked('Kingfisher'), likes('Kingfisher')], 'heart and number right after the tap').toEqual([true, 13])
  expect(saved.map(({ id, liked }) => ({ id, liked })), 'what the server was told').toEqual([{ id: 'a', liked: true }])
  saved[0].fail()
  await waitFor(() => expect([isLiked('Kingfisher'), likes('Kingfisher')], 'heart and number after the refusal').toEqual([false, 12]))
  expect(screen.getByRole('alert').textContent, 'the alert').toBe('Your like was not saved')
})

test('two quick taps are one question', async () => {
  const { asked } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  const button = more()
  button.click()
  button.click()
  await settle()
  expect(asked.length, 'questions').toBe(2)
  expect(more().disabled, 'disabled while it loads').toBe(true)
})

test('an answer that was asked before the tap does not undo it', async () => {
  const { asked, saved } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  fireEvent.click(like('Kingfisher'))
  await waitFor(() => expect(saved.length, 'likes that were sent').toBe(1))
  saved[0].ok()
  await settle()
  asked[1].ok({ posts: [post('a', 'Kingfisher', 12), post('c', 'Hoopoe', 5)], next: 'd' })
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe'])
  expect([isLiked('Kingfisher'), likes('Kingfisher')], 'heart and number after the old answer').toEqual([true, 13])
}, { hidden: true })

test('while a like is being saved, no answer changes it', async () => {
  const { asked, saved } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(like('Sunbird'))
  await settle()
  expect([like('Sunbird').disabled, like('Kingfisher').disabled], 'disabled while it is saved').toEqual([true, false])
  fireEvent.click(more())
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  asked[1].ok({ posts: [post('b', 'Sunbird', 3), post('c', 'Hoopoe', 5)], next: 'd' })
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe'])
  expect([isLiked('Sunbird'), likes('Sunbird')], 'heart and number').toEqual([true, 4])
  saved[0].ok()
  await waitFor(() => expect(like('Sunbird').disabled, 'disabled after it was saved').toBe(false))
}, { hidden: true })

test('an answer that was asked later knows better', async () => {
  const { asked, saved } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(like('Kingfisher'))
  await waitFor(() => expect(saved.length, 'likes that were sent').toBe(1))
  saved[0].ok()
  await waitFor(() => expect(like('Kingfisher').disabled, 'disabled after it was saved').toBe(false))
  fireEvent.click(more())
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  asked[1].ok({ posts: [post('a', 'Kingfisher', 20, true), post('c', 'Hoopoe', 5)], next: 'd' })
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe'])
  expect([isLiked('Kingfisher'), likes('Kingfisher')], 'heart and number').toEqual([true, 20])
}, { hidden: true })

test('after a failure, the list stays and can go on', async () => {
  const { asked } = start()
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  asked[0].ok()
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  asked[1].fail()
  expect((await screen.findByRole('alert')).textContent, 'the alert').toBe('Could not load more birds')
  expect(birds(), 'the birds').toEqual(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await waitFor(() => expect(asked.map((q) => q.after), 'questions').toEqual([undefined, 'b', 'b']))
  await settle()
  expect(screen.queryByRole('alert'), 'the alert during the next try').toBe(null)
}, { hidden: true })

test('every list has an end', async () => {
  start({ pages: [PAGES[0], { posts: [post('c', 'Hoopoe', 5)] }], quick: true })
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await screen.findByText('You have seen everything')
  expect(screen.queryByRole('button', { name: 'Show more' }), 'Show more').toBe(null)
}, { hidden: true })

test('only a few answers are in the page', async () => {
  const { asked } = start({ quick: true, MAX_PAGES: 2 })
  await shows(['Kingfisher', 'Sunbird'])
  expect(screen.queryByRole('button', { name: 'Show earlier' }), 'Show earlier').toBe(null)
  fireEvent.click(more())
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul'])
  fireEvent.click(more())
  await shows(['Hoopoe', 'Bulbul', 'Drongo', 'Barbet'])
  fireEvent.click(screen.getByRole('button', { name: 'Show earlier' }))
  await shows(['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul'])
  expect(screen.queryByRole('button', { name: 'Show earlier' }), 'Show earlier at the top').toBe(null)
  expect(asked.length, 'questions').toBe(3)
}, { stage: 2 })

test('on the way down, memory comes before the server', async () => {
  const { asked } = start({ quick: true, MAX_PAGES: 1 })
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await shows(['Hoopoe', 'Bulbul'])
  fireEvent.click(screen.getByRole('button', { name: 'Show earlier' }))
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(more())
  await shows(['Hoopoe', 'Bulbul'])
  expect(asked.length, 'questions').toBe(2)
  fireEvent.click(more())
  await shows(['Drongo', 'Barbet'])
  expect(asked.map((q) => q.after), 'questions').toEqual([undefined, 'b', 'd'])
}, { stage: 2 })

test('at the end of the list, one can still go up and down', async () => {
  const { asked } = start({ quick: true, MAX_PAGES: 2 })
  await shows(['Kingfisher', 'Sunbird'])
  for (const expected of [['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul'], ['Hoopoe', 'Bulbul', 'Drongo', 'Barbet'], ['Drongo', 'Barbet', 'Roller']]) {
    fireEvent.click(more())
    await shows(expected)
  }
  expect(!!screen.queryByText('You have seen everything'), 'You have seen everything').toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Show earlier' }))
  await shows(['Hoopoe', 'Bulbul', 'Drongo', 'Barbet'])
  fireEvent.click(more())
  await shows(['Drongo', 'Barbet', 'Roller'])
  expect(asked.length, 'questions').toBe(4)
}, { stage: 2, hidden: true })

test('a heart is still there when its bird comes back', async () => {
  const { saved } = start({ quick: true, MAX_PAGES: 1 })
  await shows(['Kingfisher', 'Sunbird'])
  fireEvent.click(like('Sunbird'))
  await waitFor(() => expect(saved.length, 'likes that were sent').toBe(1))
  fireEvent.click(more())
  await shows(['Hoopoe', 'Bulbul'])
  saved[0].ok()
  await settle()
  fireEvent.click(screen.getByRole('button', { name: 'Show earlier' }))
  await shows(['Kingfisher', 'Sunbird'])
  expect([isLiked('Sunbird'), likes('Sunbird'), like('Sunbird').disabled], 'heart, number, disabled').toEqual([true, 4, false])
}, { stage: 2, hidden: true })
