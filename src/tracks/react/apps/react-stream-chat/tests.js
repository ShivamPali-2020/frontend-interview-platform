const event = (text) => `data: ${JSON.stringify({ text })}\n\n`
const DONE = 'data: [DONE]\n\n'
const bytes = (text) => new TextEncoder().encode(text)
/** A server under control: `push` sends a piece, `close` ends the line. */
function start(answer) {
  const calls = []
  mount({ 'api.ts': { ask: async (messages, signal) => {
    let push, close
    const stream = new ReadableStream({ start(c) {
      push = async (piece) => { try { c.enqueue(typeof piece === 'string' ? bytes(piece) : piece) } catch {} await sleep(40) }
      close = async () => { try { c.close() } catch {} await sleep(40) }
      signal.addEventListener('abort', () => { try { c.error(signal.reason) } catch {} })
    } })
    calls.push({ messages: messages.map((m) => ({ from: m.from, text: m.text })), signal, push, close })
    if (answer) for (const piece of answer(calls.length)) push(piece)
    return stream
  } } })
  return calls
}
const field = () => screen.getByLabelText('Your message')
const button = (name) => screen.getByRole('button', { name })
const send = async (text) => { await user.type(field(), text); await user.click(button('Send')); await sleep(40) }
const said = () => within(screen.getByRole('log')).queryAllByRole('article').map((a) => [a.getAttribute('aria-label'), (a.querySelector('p') ?? a).textContent.trim()])
const from = (from, text) => ({ from, text })

test('shows the answer while it is written', async () => {
  const [call] = [start(), await send('Hello')][0]
  expect([said(), field().value], 'conversation and field').toEqual([[['You', 'Hello']], ''])
  expect(call.messages, 'what the server gets').toEqual([from('you', 'Hello')])
  await call.push(event('Good '))
  await waitFor(() => expect(said()[1], 'after the first event').toEqual(['Assistant', 'Good']))
  expect(screen.queryByRole('button', { name: 'Send' }), '"Send" while writing').toBe(null)
  await call.push(event('morning') + DONE)
  await waitFor(() => button('Send'))
  expect(said()[1], 'the whole answer').toEqual(['Assistant', 'Good morning'])
})

test('pieces can be cut anywhere', async () => {
  const [call] = [start(), await send('Hi')][0]
  const text = `: hello\n\n${event('Pune, ')}${event('platform 4')}`
  for (const piece of [text.slice(0, 14), text.slice(14, 31), text.slice(31, 40), text.slice(40)]) await call.push(piece)
  await waitFor(() => expect(said()[1], 'answer').toEqual(['Assistant', 'Pune, platform 4']))
  await call.push('data: [DO')
  await call.push('NE]\n\n')
  await waitFor(() => button('Send'))
  expect(screen.queryByRole('alert'), 'alert').toBe(null)
})

test('sends the whole conversation', async () => {
  const calls = start((n) => [event(`Answer ${n}`) + DONE])
  await send('One')
  await waitFor(() => button('Send'))
  await send('Two')
  await waitFor(() => expect(said().length, 'messages').toBe(4))
  expect(calls[1].messages, 'second request').toEqual([from('you', 'One'), from('assistant', 'Answer 1'), from('you', 'Two')])
  await waitFor(() => button('Send'))
  await user.type(field(), '   ')
  await user.click(button('Send'))
  expect(calls.length, 'requests after sending only spaces').toBe(2)
})

test('Stop keeps what is there', async () => {
  const calls = start()
  await send('Hello')
  await calls[0].push(event('The first half'))
  await waitFor(() => expect(said().length, 'messages').toBe(2))
  await user.click(button('Stop'))
  expect(calls[0].signal.aborted, 'signal aborted').toBe(true)
  await waitFor(() => button('Send'))
  expect([said()[1], screen.queryByRole('alert')], 'answer and alert').toEqual([['Assistant', 'The first half'], null])
  await send('Go on')
  expect(calls[1].messages[1], 'in the next request').toEqual(from('assistant', 'The first half'))
})

test('an answer that breaks off can be repeated', async () => {
  const calls = start()
  await send('Hello')
  await calls[0].push(event('The first'))
  await calls[0].close()
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('The answer broke off')
  await user.click(button('Try again'))
  await sleep(40)
  expect(calls[1].messages, 'second request').toEqual([from('you', 'Hello')])
  await calls[1].push(event('Everything') + DONE)
  await waitFor(() => expect(said(), 'conversation').toEqual([['You', 'Hello'], ['Assistant', 'Everything']]))
  expect(screen.queryByRole('alert'), 'alert afterwards').toBe(null)
})

test('letters of several bytes, and many events in one piece', async () => {
  const [call] = [start(), await send('Hi')][0]
  const all = bytes(event('नमस्ते ') + event('🌅 "quoted"\n') + ': ping\n\n' + event('end') + DONE)
  for (let i = 0; i < all.length; i += 7) await call.push(all.slice(i, i + 7))
  await waitFor(() => button('Send'))
  expect(said()[1]).toEqual(['Assistant', 'नमस्ते 🌅 "quoted"\nend'])
}, { hidden: true })

test('ask itself can fail', async () => {
  let fail = true
  mount({ 'api.ts': { ask: async () => { if (fail) throw new Error('offline'); return new ReadableStream({ start(c) { c.enqueue(bytes(event('Hello') + DONE)); c.close() } }) } } })
  await send('Hi')
  await screen.findByRole('alert')
  expect(said()).toEqual([['You', 'Hi']])
  fail = false
  await user.click(button('Try again'))
  await waitFor(() => expect(said()).toEqual([['You', 'Hi'], ['Assistant', 'Hello']]))
}, { hidden: true })

test('an earlier message can be changed', async () => {
  const calls = start((n) => [event(`Answer ${n}`) + DONE])
  for (const text of ['One', 'Tow', 'Three']) { await send(text); await waitFor(() => button('Send')) }
  await user.click(button('Edit: Tow'))
  expect(field().value, 'field').toBe('Tow')
  await user.clear(field())
  await user.type(field(), 'Two')
  await user.click(button('Send again'))
  await waitFor(() => expect(said(), 'conversation').toEqual([['You', 'One'], ['Assistant', 'Answer 1'], ['You', 'Two'], ['Assistant', 'Answer 4']]))
  expect(calls[3].messages, 'request').toEqual([from('you', 'One'), from('assistant', 'Answer 1'), from('you', 'Two')])
  await user.click(button('Edit: One'))
  await user.click(button('Cancel'))
  expect([field().value, said().length, calls.length], 'field, messages and requests after "Cancel"').toEqual(['', 4, 4])
  button('Send')
}, { stage: 2 })

test('changing a message stops the answer', async () => {
  const calls = start()
  await send('Old')
  await calls[0].push(event('Old answer'))
  await waitFor(() => expect(said().length).toBe(2))
  await user.click(button('Edit: Old'))
  await user.clear(field())
  await user.type(field(), 'New')
  await user.click(button('Send again'))
  await sleep(40)
  expect(calls[0].signal.aborted, 'old signal aborted').toBe(true)
  await calls[0].push(event(' goes on'))
  await calls[1].push(event('New answer'))
  await waitFor(() => expect(said(), 'conversation').toEqual([['You', 'New'], ['Assistant', 'New answer']]))
  expect(screen.queryByRole('alert'), 'alert').toBe(null)
  button('Stop')
}, { stage: 2 })

test('scrolls only for people who are at the end', async () => {
  const calls = start()
  await send('Hello')
  const log = screen.getByRole('log')
  let height = 1000
  Object.defineProperties(log, { scrollHeight: { get: () => height }, clientHeight: { get: () => 300 }, scrollTop: { value: 690, writable: true } })
  fireEvent.scroll(log)
  height = 1100
  await calls[0].push(event('More'))
  await waitFor(() => expect(log.scrollTop >= 800, 'scrolled to the end').toBe(true))
  log.scrollTop = 200
  fireEvent.scroll(log)
  height = 1200
  await calls[0].push(event(' and more'))
  await waitFor(() => expect(said()[1][1]).toBe('More and more'))
  expect(log.scrollTop, 'place of somebody who has scrolled up').toBe(200)
}, { stage: 2, hidden: true })
