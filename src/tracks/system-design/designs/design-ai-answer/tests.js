/** A model that writes only what a check tells it to. With `dead`, nobody gets a connection after the first one. */
function start({ dead, ...more } = {}) {
  const asked = []
  const formatted = []
  mount({
    'api.ts': {
      EVERY: 60,
      WAIT: 60,
      read(question, { signal, after = 0 }) {
        const items = []
        let wake = () => {}
        let n = after
        const add = (item) => { items.push(item); wake() }
        const it = {
          question, after, signal,
          write: (...texts) => texts.forEach((text) => add({ value: { n: ++n, text } })),
          piece: (n, text) => add({ value: { n, text } }),
          end: () => add({ done: true }),
          fail: () => add({ error: new Error('The connection broke.') }),
        }
        signal.addEventListener('abort', () => { items.length = 0; add({ error: new DOMException('Aborted', 'AbortError') }) })
        if (dead && asked.length) it.fail()
        asked.push(it)
        return (async function* () {
          while (true) {
            while (!items.length) await new Promise((resolve) => { wake = resolve })
            const { value, done, error } = items.shift()
            if (error) throw error
            if (done) return
            yield value
          }
        })()
      },
    },
    'format.tsx': { format: (text) => { formatted.push(text); return text } },
    ...more,
  })
  return { asked, formatted }
}
const region = () => screen.getByRole('region', { name: 'Answer' })
const paragraphs = () => [...region().querySelectorAll('p')].map((p) => p.textContent.trim()).filter(Boolean)
const shows = (...expected) => waitFor(() => expect(paragraphs(), 'the paragraphs').toEqual(expected))
const button = (name) => screen.queryByRole('button', { name })
const settle = () => sleep(150)
async function ask(asked, question = 'When do I get my deposit back?') {
  const count = asked.length
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: question } })
  fireEvent.click(button('Ask'))
  await waitFor(() => expect(asked.length, 'questions').toBe(count + 1))
  return asked[count]
}

test('the answer grows, and the page says when it is finished', async () => {
  const { asked } = start()
  const answer = await ask(asked)
  expect(answer.question, 'the question').toBe('When do I get my deposit back?')
  answer.write('Ask in wri', 'ting.')
  await shows('Ask in writing.')
  expect(!!screen.queryByText('Writing…'), 'Writing…').toBe(true)
  answer.write('\n\nKeep a copy.')
  await shows('Ask in writing.', 'Keep a copy.')
  answer.end()
  await screen.findByText('Finished')
  expect(button('Stop'), 'the button Stop').toBe(null)
})

test('a finished paragraph is read once', async () => {
  const { asked, formatted } = start()
  const answer = await ask(asked)
  answer.write('The contract.\n\nThe photos.\n\nThe letter')
  await shows('The contract.', 'The photos.', 'The letter')
  await settle()
  const before = formatted.length
  for (const text of [' has', ' a', ' date.']) { answer.write(text); await settle() }
  await shows('The contract.', 'The photos.', 'The letter has a date.')
  expect(formatted.slice(before).filter((text) => !text.startsWith('The letter')), 'finished paragraphs that were read again').toEqual([])
})

test('Stop reaches the server, and the text stays', async () => {
  const { asked } = start()
  const answer = await ask(asked)
  answer.write('Ask in writing')
  await shows('Ask in writing')
  expect(answer.signal.aborted, 'the signal before Stop').toBe(false)
  fireEvent.click(button('Stop'))
  await screen.findByText('Stopped')
  expect(answer.signal.aborted, 'the signal after Stop').toBe(true)
  await settle()
  expect(paragraphs(), 'the paragraphs').toEqual(['Ask in writing'])
  expect(!!screen.queryByText('Stopped'), 'Stopped, a moment later').toBe(true)
})

test('bold words are bold', async () => {
  const { asked } = start({ 'format.tsx': {} })
  const answer = await ask(asked)
  answer.write('Please **keep a')
  await shows('Please keep a')
  expect(region().querySelector('strong')?.textContent, 'the bold words before their end').toBe('keep a')
  answer.write(' copy** of it.')
  await shows('Please keep a copy of it.')
  expect(region().querySelector('strong')?.textContent, 'the bold words').toBe('keep a copy')
})

test('many small pieces are a few changes of the page', async () => {
  const { asked } = start()
  const answer = await ask(asked)
  await settle()
  let changes = 0
  const observer = new MutationObserver(() => { changes++ })
  observer.observe(region(), { childList: true, characterData: true, subtree: true })
  const from = performance.now()
  for (let i = 0; i < 60; i++) { answer.write(`${i} `); await sleep(4) }
  await settle()
  observer.disconnect()
  expect(changes, 'changes of the page').toBeAtMost(Math.ceil((performance.now() - from) / 60) + 2)
  expect(paragraphs()[0]?.endsWith('58 59'), 'the last piece is there').toBe(true)
}, { hidden: true })

test('nobody ever sees a star', async () => {
  const { asked } = start({ 'format.tsx': {} })
  const answer = await ask(asked)
  const seen = new Set()
  const observer = new MutationObserver(() => seen.add(region().textContent))
  observer.observe(region(), { childList: true, characterData: true, subtree: true })
  for (const letter of '**Now** and **here**') { answer.write(letter); await sleep(75) }
  answer.end()
  await shows('Now and here')
  observer.disconnect()
  expect([...seen].filter((text) => text.includes('*')), 'texts with a star').toEqual([])
}, { hidden: true })

test('a new question ends the old answer', async () => {
  const { asked } = start()
  const first = await ask(asked, 'May I paint the door?')
  first.write('Yes, but')
  await shows('Yes, but')
  const second = await ask(asked, 'May I keep a dog?')
  expect(first.signal.aborted, 'the signal of the first answer').toBe(true)
  first.write(' only in white.')
  second.write('Ask first.')
  await shows('Ask first.')
  second.end()
  await screen.findByText('Finished')
  await settle()
  expect(paragraphs(), 'the paragraphs').toEqual(['Ask first.'])
}, { hidden: true })

test('if the connection is gone for good, the text stays', async () => {
  const { asked } = start({ dead: true })
  const answer = await ask(asked)
  answer.write('You do not have to')
  await shows('You do not have to')
  answer.fail()
  const alert = await screen.findByRole('alert')
  expect(alert.textContent.includes('The answer broke off'), 'the alert').toBe(true)
  expect(paragraphs(), 'the paragraphs').toEqual(['You do not have to'])
}, { hidden: true })

test('after a break, it goes on with the next piece', async () => {
  const { asked } = start()
  const first = await ask(asked)
  first.write('You do ', 'not have to')
  await shows('You do not have to')
  first.fail()
  await screen.findByText('Connecting again…')
  expect(paragraphs(), 'the paragraphs during the break').toEqual(['You do not have to'])
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  expect([asked[1].question, asked[1].after], 'the second question, and `after`').toEqual(['When do I get my deposit back?', 2])
  asked[1].write(' pay twice.')
  asked[1].end()
  await screen.findByText('Finished')
  await shows('You do not have to pay twice.')
}, { stage: 2 })

test('a piece that comes twice is there once', async () => {
  const { asked } = start()
  const first = await ask(asked)
  first.write('One ', 'two ', 'three ')
  await shows('One two three')
  first.fail()
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  asked[1].piece(2, 'two ')
  asked[1].piece(3, 'three ')
  asked[1].piece(4, 'four')
  asked[1].end()
  await screen.findByText('Finished')
  expect(paragraphs(), 'the paragraphs').toEqual(['One two three four'])
}, { stage: 2 })

test('it gives up after three failures, and goes on when you say so', async () => {
  const { asked } = start()
  const first = await ask(asked)
  first.write('Half of')
  await shows('Half of')
  for (let i = 0; i < 3; i++) {
    await waitFor(() => expect(asked.length, 'questions').toBe(i + 1))
    expect(screen.queryByRole('alert'), `an alert after ${i} failures`).toBe(null)
    asked[i].fail()
  }
  await screen.findByRole('alert')
  await settle()
  expect(asked.length, 'questions after three failures').toBe(3)
  fireEvent.click(button('Go on'))
  await waitFor(() => expect(asked.length, 'questions after Go on').toBe(4))
  expect(asked[3].after, '`after`').toBe(1)
  asked[3].write(' a sentence.')
  asked[3].end()
  await screen.findByText('Finished')
  await shows('Half of a sentence.')
}, { stage: 2, hidden: true })

test('a piece that arrives starts the count again', async () => {
  const { asked } = start()
  await ask(asked)
  for (let i = 0; i < 4; i++) {
    await waitFor(() => expect(asked.length, 'questions').toBe(i + 1))
    asked[i].write(`${i}`)
    await sleep(40)
    asked[i].fail()
  }
  await waitFor(() => expect(asked.length, 'questions after four single failures').toBe(5))
  expect([screen.queryByRole('alert'), asked[4].after], 'an alert, and `after`').toEqual([null, 4])
}, { stage: 2, hidden: true })

test('Stop also works while it waits', async () => {
  const { asked } = start()
  const first = await ask(asked)
  first.write('Enough')
  await shows('Enough')
  first.fail()
  await screen.findByText('Connecting again…')
  fireEvent.click(button('Stop'))
  await screen.findByText('Stopped')
  await settle()
  expect(asked.length, 'questions').toBe(1)
  expect(paragraphs(), 'the paragraphs').toEqual(['Enough'])
}, { stage: 2, hidden: true })
