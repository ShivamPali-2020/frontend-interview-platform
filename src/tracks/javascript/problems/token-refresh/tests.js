const backend = ({ valid = 'new', delay = () => 5, refreshWork } = {}) => {
  const b = { requests: [], refreshes: 0, valid }
  b.request = async (path, token) => {
    b.requests.push([path, token])
    const ok = token === b.valid
    await sleep(delay(path, token))
    return { status: ok ? 200 : 401, path }
  }
  b.refresh = async () => {
    b.refreshes++
    await sleep(20)
    return refreshWork ? refreshWork(b.refreshes) : 'new'
  }
  return b
}

test('passes good responses through', async () => {
  const b = backend({ valid: 'ok' })
  const { send } = createClient({ ...b, token: 'ok' })
  expect(await send('/a')).toEqual({ status: 200, path: '/a' })
  expect(b.refreshes, 'refreshes').toBe(0)
})

test('refreshes and repeats the request after a 401', async () => {
  const b = backend()
  const { send } = createClient({ ...b, token: 'old' })
  expect((await send('/a')).status, 'status').toBe(200)
  await send('/b')
  expect(b.requests, 'requests').toEqual([['/a', 'old'], ['/a', 'new'], ['/b', 'new']])
  expect(b.refreshes, 'refreshes').toBe(1)
})

test('does not loop when the new token is rejected', async () => {
  const b = backend({ valid: 'never' })
  const { send } = createClient({ ...b, token: 'old' })
  expect((await send('/a')).status, 'status').toBe(401)
  expect([b.requests.length, b.refreshes], 'requests and refreshes').toEqual([2, 1])
})

test('other failures are untouched', async () => {
  let refreshes = 0
  const refresh = async () => { refreshes++; return 'new' }
  const forbidden = createClient({ request: async () => ({ status: 403 }), refresh, token: 't' })
  expect(await forbidden.send('/a')).toEqual({ status: 403 })
  const offline = createClient({ request: async () => { throw 'offline' }, refresh, token: 't' })
  expect(await rejection(offline.send('/a'))).toBe('offline')
  expect(refreshes).toBe(0)
}, { hidden: true })

test('requests that fail together share one refresh', async () => {
  const b = backend()
  const { send } = createClient({ ...b, token: 'old' })
  const responses = await Promise.all(['/a', '/b', '/c'].map(send))
  expect(responses.map((r) => r.status), 'statuses').toEqual([200, 200, 200])
  expect(b.refreshes, 'refreshes').toBe(1)
}, { stage: 2 })

test('new requests wait for a running refresh', async () => {
  const b = backend()
  const { send } = createClient({ ...b, token: 'old' })
  const first = send('/a')
  await sleep(15)
  await Promise.all([first, send('/late')])
  expect(b.requests.filter(([path]) => path === '/late'), 'late requests').toEqual([['/late', 'new']])
}, { stage: 2 })

test('a failed refresh rejects everyone and logs out once', async () => {
  let logouts = 0
  const b = backend({ refreshWork: () => { throw 'session ended' } })
  const { send } = createClient({ ...b, token: 'old', onLogout: () => logouts++ })
  const errors = await Promise.all([rejection(send('/a')), rejection(send('/b'))])
  expect(errors, 'errors').toEqual(['session ended', 'session ended'])
  expect([logouts, b.refreshes], 'logouts and refreshes').toEqual([1, 1])
}, { stage: 2 })

test('a slow 401 for an old token does not refresh again', async () => {
  const b = backend({ delay: (path, token) => (path === '/slow' && token === 'old' ? 80 : 5) })
  const { send } = createClient({ ...b, token: 'old' })
  const [slow] = await Promise.all([send('/slow'), send('/fast')])
  expect(slow.status).toBe(200)
  expect(b.refreshes).toBe(1)
}, { stage: 2, hidden: true })

test('stays logged out until a new token is set', async () => {
  const b = backend({ refreshWork: () => { throw 'ended' }, delay: (path) => (path === '/slow' ? 60 : 5) })
  let logouts = 0
  const { send, setToken } = createClient({ ...b, token: 'old', onLogout: () => logouts++ })
  const slow = rejection(send('/slow'))
  await rejection(send('/a'))
  const count = b.requests.length
  expect(await rejection(send('/b'))).toBe('ended')
  expect(b.requests.length).toBe(count)
  expect(await slow).toBe('ended')
  expect([logouts, b.refreshes]).toEqual([1, 1])
  setToken('new')
  expect((await send('/c')).status).toBe(200)
}, { stage: 2, hidden: true })

test('can refresh again later', async () => {
  const b = backend({ refreshWork: (n) => `t${n}` })
  b.valid = 't1'
  const { send } = createClient({ ...b, request: b.request, token: 'old' })
  expect((await send('/a')).status).toBe(200)
  b.valid = 't2'
  expect((await send('/b')).status).toBe(200)
  expect(b.refreshes).toBe(2)
}, { stage: 2, hidden: true })
