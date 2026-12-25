const RATES = { 360: 0.4, 540: 2, 720: 3, 1080: 6 }
/** A line and a player that do only what a check tells them. */
function start() {
  const calls = []
  const listeners = new Set()
  let [stored, time] = [0, 0]
  let hear = () => {}
  const tell = () => [...listeners].forEach((listener) => listener())
  const player = {
    add() { stored += 2; tell() },
    stored: () => stored,
    time: () => time,
    lines: () => 360,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
  }
  mount({
    'player.ts': { createPlayer: () => player },
    'Picture.tsx': { Picture: () => null },
    'stream.ts': {
      load: (number, lines) => new Promise((done, fail) => {
        // `speed` is what this piece will find out about the line, in Mbit a second.
        calls.push({ number, lines, arrive: (speed) => done({ number, lines, seconds: (RATES[lines] * 2) / speed }), lose: () => fail(new Error('This piece got lost.')) })
      }),
      listen(listener) { hear = listener; return () => {} },
    },
  })
  return {
    calls,
    tell,
    news: (at, text) => hear({ at, text }),
    /** Somebody watches so many seconds. */
    play(seconds) { stored = Math.max(0, stored - seconds); time += seconds; tell() },
    seen(second) { time = second; tell() },
    async asked(count) {
      await waitFor(() => expect(calls.length, 'the number of pieces that were asked for').toBe(count))
      return calls.at(-1)
    },
    /** Every piece arrives with one of these speeds. After each, two seconds are played, as long as at least `keep` stay in store. */
    async arrive(speeds, keep = 6) {
      for (const speed of speeds) {
        const count = calls.length
        calls.at(-1).arrive(speed)
        await sleep(5)
        if (stored > keep) this.play(2)
        await this.asked(count + 1)
      }
    },
    sizes: () => calls.map(({ lines }) => lines),
  }
}
const settle = () => sleep(40)
const score = () => screen.getByRole('status', { name: 'Score' }).textContent.trim()

test('the first pieces are small, and they come one after the other', async () => {
  const match = start()
  await match.asked(1)
  match.tell()
  match.tell()
  await settle()
  expect(match.calls.length, 'the number of pieces that were asked for before the first one was there').toBe(1)
  await match.arrive([20])
  await match.arrive([20])
  expect(match.calls.map(({ number, lines }) => [number, lines]).slice(0, 2), 'the first two pieces, and their lines').toEqual([[0, 360], [1, 360]])
})

test('on a good line, the picture gets sharper step by step', async () => {
  const match = start()
  await match.asked(1)
  await match.arrive([20, 20, 20, 20, 20])
  expect(match.sizes(), 'the lines of the first six pieces').toEqual([360, 360, 540, 720, 1080, 1080])
})

test('with ten seconds in store, nothing is loaded', async () => {
  const match = start()
  await match.asked(1)
  for (let count = 1; count <= 5; count++) {
    (await match.asked(count)).arrive(20)
    await sleep(5)
  }
  await settle()
  match.tell()
  await settle()
  expect(match.calls.length, 'the number of pieces with ten seconds in store').toBe(5)
  match.play(1)
  await match.asked(6)
})

test('when the line gets slow, the picture gets small at once', async () => {
  const match = start()
  await match.asked(1)
  await match.arrive([20, 20, 20, 20, 1])
  expect(match.sizes(), 'the lines of the first six pieces').toEqual([360, 360, 540, 720, 1080, 360])
})

test('somebody chooses a size, and goes back to Auto', async () => {
  const match = start()
  await match.asked(1)
  const choice = screen.getByRole('combobox', { name: 'Picture' })
  expect(within(choice).getAllByRole('option').map((option) => option.textContent.trim()), 'what one can choose').toEqual(['Auto', '360', '540', '720', '1080'])
  await user.selectOptions(choice, '1080')
  await match.arrive([1, 1, 1])
  expect(match.sizes(), 'the lines, after somebody has chosen 1080').toEqual([360, 1080, 1080, 1080])
  await user.selectOptions(choice, 'Auto')
  await match.arrive([1])
  expect(match.sizes().at(-1), 'the lines, after somebody has chosen Auto again').toBe(360)
})

test('the slowest of the last three pieces counts', async () => {
  const match = start()
  await match.asked(1)
  await match.arrive([20, 20, 20, 20, 1, 20, 20, 20, 20])
  expect(match.sizes().slice(4), 'the lines, beginning with the piece that is slow').toEqual([1080, 360, 360, 360, 540, 720])
}, { hidden: true })

test('30 percent of the line stay free', async () => {
  const match = start()
  await match.asked(1)
  // 70 percent of 4 are 2.8. That is enough for 540, and not for 720.
  await match.arrive([4, 4, 4, 4, 4])
  expect(match.sizes(), 'the lines on a line with 4 Mbit a second').toEqual([360, 360, 540, 540, 540, 540])
}, { hidden: true })

test('with less than four seconds in store, the smallest picture comes', async () => {
  const match = start()
  await match.asked(1)
  await match.arrive([20, 20, 20, 20])
  const last = match.calls.at(-1)
  match.play(5)
  last.arrive(20)
  await sleep(5)
  await match.asked(6)
  expect(match.sizes().at(-1), 'the lines with three seconds in store').toBe(360)
}, { hidden: true })

test('a piece that got lost comes again, after a second', async () => {
  const match = start()
  await match.asked(1)
  await match.arrive([20, 20, 20])
  match.calls.at(-1).lose()
  await sleep(400)
  match.tell()
  await settle()
  expect(match.calls.length, 'the number of pieces after half a second').toBe(4)
  await waitFor(() => expect(match.calls.length, 'the number of pieces after more than a second').toBe(5), { timeout: 2000 })
  const [lost, again] = match.calls.slice(-2)
  expect([lost.number, lost.lines, again.number, again.lines], 'number and lines of the lost piece, and of the next one').toEqual([3, 720, 3, 360])
  await match.arrive([20])
  expect(match.calls.at(-1).number, 'the number of the piece after that').toBe(4)
}, { hidden: true })

test('whoever chooses during a load does not lose a piece', async () => {
  const match = start()
  await match.asked(1)
  await user.selectOptions(screen.getByRole('combobox', { name: 'Picture' }), '720')
  await settle()
  expect(match.calls.length, 'the number of pieces, while the first one is still on its way').toBe(1)
  await match.arrive([20, 20])
  expect(match.calls.map(({ number, lines }) => [number, lines]), 'the pieces, and their lines').toEqual([[0, 360], [1, 720], [2, 720]])
}, { hidden: true })

test('the score waits for the picture', async () => {
  const match = start()
  match.news(0, 'Pune 150')
  await waitFor(() => expect(score(), 'the score at the beginning').toBe('Pune 150'))
  match.seen(5)
  match.news(14, 'Pune 156')
  await settle()
  expect(score(), 'the score in second 5').toBe('Pune 150')
  match.seen(14)
  await waitFor(() => expect(score(), 'the score in second 14').toBe('Pune 156'))
}, { stage: 2 })

test('scores come in the wrong order, and twice', async () => {
  const match = start()
  match.news(0, 'Pune 150')
  match.seen(20)
  match.news(14, 'Pune 156')
  match.news(2, 'Pune 151')
  match.news(26, 'Pune 157')
  match.news(0, 'Pune 150')
  await waitFor(() => expect(score(), 'the score in second 20').toBe('Pune 156'))
  await settle()
  expect(score(), 'the score in second 20').toBe('Pune 156')
}, { stage: 2, hidden: true })

test('after a jump, only the latest score counts', async () => {
  const match = start()
  match.news(14, 'Pune 156')
  match.news(38, 'Pune 161')
  match.news(26, 'Pune 157')
  await settle()
  expect(score(), 'the score before the first one is due').toBe('')
  match.seen(30)
  await waitFor(() => expect(score(), 'the score in second 30').toBe('Pune 157'))
}, { stage: 2, hidden: true })
