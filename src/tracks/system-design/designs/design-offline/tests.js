const CHILDREN = [
  { id: 'c1', name: 'Meera', weight: '10.8', phone: '555 0142', version: 4 },
  { id: 'c2', name: 'Kabir', weight: '7.9', phone: '555 0177', version: 2 },
]
/** A server that answers only when a check tells it to. `disk` is what an earlier page has left behind. */
function start({ disk = '', online = true, children = CHILDREN } = {}) {
  const listeners = new Set()
  const server = {
    online, saves: [], disk: { text: disk },
    /** What was sent for one child. */
    of: (id) => server.saves.filter((save) => save.id === id).map(({ changes, version }) => ({ changes, version })),
    back() { server.online = true; for (const listener of listeners) listener() },
  }
  class Conflict extends Error {
    constructor(child) { super('Somebody was faster.'); this.child = child }
  }
  mount({
    'api.ts': {
      Conflict,
      async load() {
        if (!server.online) throw new Error('No network')
        return structuredClone(children)
      },
      save(id, changes, version) {
        if (!server.online) return Promise.reject(new Error('No network'))
        return new Promise((resolve, reject) => {
          const child = children.find((child) => child.id === id)
          server.saves.push({
            id, changes: { ...changes }, version,
            ok: () => resolve({ ...child, ...changes, version: version + 1 }),
            fail: () => reject(new Error('No network')),
            faster: (theirs) => reject(new Conflict({ ...child, version: version + 1, ...theirs })),
          })
        })
      },
      onOnline(listener) { listeners.add(listener); return () => listeners.delete(listener) },
      disk: { read: () => server.disk.text, write: (text) => { server.disk.text = text } },
    },
  })
  return server
}
const settle = () => sleep(30)
const item = (name) => screen.getAllByRole('listitem').find((li) => li.textContent.includes(name))
const stateOf = (name) => ['Saved on the tablet', 'On the server'].filter((state) => item(name).textContent.includes(state)).join() || 'none'
const field = (label) => screen.getByLabelText(label)
const ready = () => screen.findByLabelText('Weight of Meera')
const write = (label, value) => fireEvent.change(field(label), { target: { value } })

test('a change is on the tablet first, and then on the server', async () => {
  const server = start()
  await ready()
  expect([field('Weight of Meera').value, stateOf('Meera')], 'the weight, and the state').toEqual(['10.8', 'On the server'])
  write('Weight of Meera', '11.2')
  await settle()
  expect([field('Weight of Meera').value, stateOf('Meera')], 'the weight, and the state after a change').toEqual(['11.2', 'Saved on the tablet'])
  expect(server.disk.text.includes('11.2'), 'the new weight on the disk').toBe(true)
  expect(server.of('c1'), 'what was sent').toEqual([{ changes: { weight: '11.2' }, version: 4 }])
  server.saves[0].ok()
  await waitFor(() => expect(stateOf('Meera'), 'the state after the confirmation').toBe('On the server'))
  expect([field('Weight of Meera').value, stateOf('Kabir')], 'the weight of Meera, and the state of Kabir').toEqual(['11.2', 'On the server'])
})

test('without a network, the changes wait', async () => {
  const server = start()
  await ready()
  server.online = false
  write('Weight of Meera', '11.2')
  write('Phone of Kabir', '555 0100')
  await settle()
  expect([stateOf('Meera'), stateOf('Kabir')], 'states without a network').toEqual(['Saved on the tablet', 'Saved on the tablet'])
  server.back()
  await waitFor(() => expect(server.saves.length, 'requests').toBe(2))
  expect([server.of('c1'), server.of('c2')], 'what was sent').toEqual([[{ changes: { weight: '11.2' }, version: 4 }], [{ changes: { phone: '555 0100' }, version: 2 }]])
  for (const save of server.saves) save.ok()
  await waitFor(() => expect([stateOf('Meera'), stateOf('Kabir')], 'states in the end').toEqual(['On the server', 'On the server']))
})

test('after a restart without a network, everything is still there', async () => {
  const first = start()
  await ready()
  first.online = false
  write('Weight of Meera', '11.2')
  await settle()
  const second = start({ disk: first.disk.text, online: false })
  await ready()
  expect([field('Weight of Meera').value, stateOf('Meera'), field('Weight of Kabir').value], 'Meera, her state, and Kabir').toEqual(['11.2', 'Saved on the tablet', '7.9'])
  second.back()
  await waitFor(() => expect(second.of('c1'), 'what was sent').toEqual([{ changes: { weight: '11.2' }, version: 4 }]))
})

test('one request at a time for each child', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '1')
  write('Weight of Meera', '11')
  write('Phone of Meera', '555 0100')
  write('Weight of Meera', '11.2')
  await settle()
  expect(server.of('c1'), 'requests before the first answer').toEqual([{ changes: { weight: '1' }, version: 4 }])
  server.saves[0].ok()
  await waitFor(() => expect(server.saves.length, 'requests after the first answer').toBe(2))
  expect(server.of('c1')[1], 'the second request').toEqual({ changes: { weight: '11.2', phone: '555 0100' }, version: 5 })
  server.saves[1].ok()
  await waitFor(() => expect(stateOf('Meera'), 'the state in the end').toBe('On the server'))
  await settle()
  expect(server.saves.length, 'requests in the end').toBe(2)
})

test('an answer never takes back what somebody has typed', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11')
  await settle()
  write('Weight of Meera', '11.2')
  server.saves[0].ok()
  await settle()
  expect([field('Weight of Meera').value, stateOf('Meera')], 'the weight, and the state after the first answer').toEqual(['11.2', 'Saved on the tablet'])
}, { hidden: true })

test('what comes from the server does not replace what waits', async () => {
  const first = start()
  await ready()
  first.online = false
  write('Weight of Meera', '11.2')
  await settle()
  start({ disk: first.disk.text, children: [CHILDREN[0], { ...CHILDREN[1], weight: '8.3', version: 3 }] })
  await waitFor(() => expect(field('Weight of Kabir').value, 'the new weight of Kabir').toBe('8.3'))
  expect([field('Weight of Meera').value, stateOf('Meera')], 'the weight of Meera, and her state').toEqual(['11.2', 'Saved on the tablet'])
}, { hidden: true })

test('a request that fails is sent again', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  server.online = false
  server.saves[0].fail()
  await settle()
  expect([field('Weight of Meera').value, stateOf('Meera')], 'the weight, and the state after a failure').toEqual(['11.2', 'Saved on the tablet'])
  server.back()
  await waitFor(() => expect(server.of('c1')[1], 'the second request').toEqual({ changes: { weight: '11.2' }, version: 4 }))
}, { hidden: true })

test('the network comes back while an old request is still failing', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  server.back()
  await settle()
  server.saves[0].fail()
  await waitFor(() => expect(server.saves.length, 'requests').toBe(2))
}, { hidden: true })

test('the first page of all waits for the network', async () => {
  const server = start({ online: false })
  await settle()
  expect(!!screen.queryByText('Loading…'), 'Loading…').toBe(true)
  server.back()
  await ready()
  expect(screen.queryByText('Loading…'), 'Loading…, with a network').toBe(null)
}, { hidden: true })

test('different fields: both changes stay', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  server.saves[0].faster({ phone: '555 0199' })
  await waitFor(() => expect(server.of('c1')[1], 'the second request').toEqual({ changes: { weight: '11.2' }, version: 5 }))
  expect([field('Weight of Meera').value, field('Phone of Meera').value], 'the weight and the phone').toEqual(['11.2', '555 0199'])
  expect(screen.queryByText(/The clinic has written/), 'a question').toBe(null)
}, { stage: 2 })

test('the same field: somebody has to decide', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  server.saves[0].faster({ weight: '11.4' })
  await screen.findByText(/The clinic has written 11\.4/)
  await settle()
  expect([server.saves.length, field('Weight of Meera').value], 'requests, and the weight, before the decision').toEqual([1, '11.2'])
  fireEvent.click(screen.getByRole('button', { name: 'Keep mine' }))
  await waitFor(() => expect(server.of('c1')[1], 'the second request').toEqual({ changes: { weight: '11.2' }, version: 5 }))
  expect(screen.queryByText(/The clinic has written/), 'the question after the decision').toBe(null)
}, { stage: 2 })

test('“Take theirs” forgets only this field', async () => {
  const server = start()
  await ready()
  server.online = false
  write('Weight of Meera', '11.2')
  write('Phone of Meera', '555 0100')
  await settle()
  server.back()
  await waitFor(() => expect(server.saves.length, 'requests').toBe(1))
  server.saves[0].faster({ weight: '11.4' })
  fireEvent.click(await screen.findByRole('button', { name: 'Take theirs' }))
  await waitFor(() => expect(server.of('c1')[1], 'the second request').toEqual({ changes: { phone: '555 0100' }, version: 5 }))
  expect(field('Weight of Meera').value, 'the weight').toBe('11.4')
}, { stage: 2, hidden: true })

test('a question survives a restart, and other children do not wait for it', async () => {
  const first = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  first.saves[0].faster({ weight: '11.4' })
  await screen.findByText(/The clinic has written 11\.4/)
  write('Weight of Kabir', '8.3')
  await waitFor(() => expect(first.of('c2').length, 'requests for Kabir').toBe(1))
  const second = start({ disk: first.disk.text })
  await screen.findByText(/The clinic has written 11\.4/)
  await settle()
  expect(second.of('c1'), 'requests for Meera').toEqual([])
}, { stage: 2, hidden: true })

test('if both have written the same, there is nothing to ask', async () => {
  const server = start()
  await ready()
  write('Weight of Meera', '11.2')
  await settle()
  server.saves[0].faster({ weight: '11.2' })
  await waitFor(() => expect(stateOf('Meera'), 'the state').toBe('On the server'))
  await settle()
  expect([server.saves.length, screen.queryByText(/The clinic has written/)], 'requests, and a question').toEqual([1, null])
}, { stage: 2, hidden: true })
