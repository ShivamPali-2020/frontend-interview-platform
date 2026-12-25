import { getMigrations } from 'better-auth/db/migration'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { authOf, loginsOf, personOf } from './auth.ts'
import type { Change, Synced } from '../src/lib/api.ts'
import { openSite } from './testing.ts'

let gym: Awaited<ReturnType<typeof openSite>>
beforeAll(async () => void (gym = await openSite()))
afterAll(() => gym.close())

const change = (key: string, value: unknown, at: number, kind = 'drafts'): Change => ({ kind, key, value: value === null ? null : JSON.stringify(value), at })
const solved = (slug: string, code: string, at: number, passed = 3): Change => change(String(at), { missionId: slug, code, stage: 2, passed, total: 3, at }, at, 'attempts')
const summary = (open: string[], at: number, solved = {}): Change => change('', { open, solved }, at, 'summary')

test('the first requests create the tables, even at the same time', async () => {
  const { ask } = gym
  const answers = await Promise.all([1, 2, 3, 4].map(() => ask('GET', '/api/me')))
  expect(answers.map((a) => a.status)).toEqual([200, 200, 200, 200])
})

test('the tables fit to the login library, also after an update of it', async () => {
  const { env } = gym
  const { toBeAdded, toBeCreated } = await getMigrations(authOf(env, 'localhost').options)
  expect({ toBeAdded, toBeCreated }).toEqual({ toBeAdded: [], toBeCreated: [] })
})

test('without a login, only the question who you are gets an answer', async () => {
  const { ask } = gym
  expect((await ask('GET', '/api/me')).body).toEqual({ logins: ['test'], messages: true, services: [], partners: [], challenges: [] })
  expect(await ask('POST', '/api/sync', { body: { since: 0, changes: [] } })).toMatchObject({ status: 401, body: { error: 'Sign in first.' } })
  expect((await ask('POST', '/api/partners/invites')).status).toBe(401)
  expect((await ask('GET', '/api/nothing')).status).toBe(404)
  // These belong to the login library, and nobody needs them.
  expect((await ask('POST', '/api/auth/update-user', { body: { image: 'https://example.com/spy.png' } })).status).toBe(404)
})

test('other sites and practice code may not change anything', async () => {
  const { ask, person } = gym
  const { ask: asAda } = await person('ada')
  const cookie = (await ask('POST', '/api/auth/sign-in/email', { body: { email: 'ada@example.com', password: 'only-for-tests' } })).headers.getSetCookie()[0]!.split(';')[0]!
  for (const origin of ['https://evil.example', 'null']) {
    expect((await ask('DELETE', '/api/me', { cookie, origin })).status).toBe(403)
    expect((await ask('POST', '/api/sync', { cookie, origin, body: { since: 0, changes: [] } })).status).toBe(403)
    expect((await ask('POST', '/api/auth/sign-out', { cookie, origin })).status).toBe(403)
  }
  expect((await asAda('GET', '/api/me')).body.person.name).toBe('ada')
})

test('a login lasts for 60 days after the last visit', async () => {
  const { env, person } = gym
  const { ask, cookie, id } = await person('hedy')
  const day = 86_400_000
  const ends = async () => Math.round((Date.parse((await env.DB.prepare('SELECT expiresAt FROM session WHERE userId = ?').bind(id).first<string>('expiresAt'))!) - Date.now()) / day)
  const endIn = (days: number) => env.DB.prepare('UPDATE session SET expiresAt = ? WHERE userId = ?').bind(new Date(Date.now() + days * day).toISOString(), id).run()
  expect(await ends()).toBe(60)
  expect((await ask('GET', '/api/me')).headers.getSetCookie()).toEqual([])

  await endIn(20)
  const { headers } = await ask('GET', '/api/me')
  expect(headers.getSetCookie()).toEqual([expect.stringMatching(/^better-auth\.session_token=.*Max-Age=5184000;.*HttpOnly/)])
  expect(headers.getSetCookie()[0]).toContain(cookie)
  expect(await ends()).toBe(60)

  await endIn(-1)
  expect((await ask('GET', '/api/me')).body.person).toBeUndefined()
  expect((await ask('DELETE', '/api/me')).status).toBe(401)
})

test('nobody can make a login up, not even with what is in the database', async () => {
  const { ask, env, person } = gym
  const { cookie, id } = await person('mallory')
  const token = (await env.DB.prepare('SELECT token FROM session WHERE userId = ?').bind(id).first<string>('token'))!
  const [name, value] = cookie.split('=') as [string, string]
  expect(decodeURIComponent(value).startsWith(`${token}.`)).toBe(true)
  for (const forged of ['', token, `${token}.`, `${token}.AAAA`, `${token}.%`, `.${value.split('.')[1]}`, `x${value}`]) {
    expect(await ask('DELETE', '/api/me', { cookie: `${name}=${forged}` }), forged).toMatchObject({ status: 401 })
  }
})

test('the login with GitHub works on the internet, and keeps no address, no browser and no tokens', async () => {
  const { env } = gym
  const host = 'gym-with-github.example.workers.dev'
  const site = `https://${host}`
  const secrets = { ...env, AUTH_SECRET: 'x'.repeat(40), GITHUB_CLIENT_ID: 'a', GITHUB_CLIENT_SECRET: 'b', OWNER: 'Octo@example.com ' }
  const auth = (path: string, init: RequestInit) => authOf(secrets, host).handler(new Request(`${site}/api/auth${path}`, { ...init, headers: { origin: site, 'cf-connecting-ip': '203.0.113.7', 'user-agent': 'Chrome', ...init.headers } }))
  const cookieOf = (answer: Response) => answer.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
  // GitHub, as its documentation describes it.
  const github: Record<string, object> = {
    'https://github.com/login/oauth/access_token': { access_token: 'a-secret-token', token_type: 'bearer', scope: 'user:email' },
    'https://api.github.com/user': { id: 7, login: 'octo', name: 'Octo Cat', email: null, avatar_url: 'https://avatars.githubusercontent.com/u/7' },
    'https://api.github.com/user/emails': [{ email: 'octo@example.com', primary: true, verified: true }],
  }
  vi.stubGlobal('fetch', async (input: string | URL | Request) => Response.json(github[String(input instanceof Request ? input.url : input)]))
  try {
    const start = await auth('/sign-in/social', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ provider: 'github', callbackURL: '/profile' }) })
    const state = new URL(((await start.json()) as { url: string }).url).searchParams.get('state')
    const back = await auth(`/callback/github?code=c&state=${state}`, { headers: { cookie: cookieOf(start) } })
    expect([back.status, back.headers.get('location')]).toEqual([302, '/profile'])
    expect(back.headers.getSetCookie().find((c) => c.startsWith('__Secure-better-auth.session_token='))).toMatch(/Max-Age=5184000;.*HttpOnly; Secure; SameSite=Lax/)
    const headers = new Headers({ host, cookie: cookieOf(back) })
    const { id, name, image, staff } = await personOf(secrets, headers)
    expect({ name, image, staff }).toEqual({ name: 'Octo Cat', image: 'https://avatars.githubusercontent.com/u/7', staff: 'owner' })
    // Only with a confirmed address, and only if it is the one in the secret.
    expect((await personOf({ ...secrets, OWNER: undefined }, headers)).staff).toBeUndefined()
    expect((await personOf({ ...secrets, OWNER: 'octo@example.co' }, headers)).staff).toBeUndefined()
    await env.DB.prepare('UPDATE user SET emailVerified = 0 WHERE id = ?').bind(id).run()
    expect((await personOf(secrets, headers)).staff).toBeUndefined()
    expect(await env.DB.prepare('SELECT ipAddress, userAgent FROM session WHERE userId = ?').bind(id).first()).toEqual({ ipAddress: null, userAgent: null })
    expect(await env.DB.prepare('SELECT providerId, accountId, accessToken, refreshToken, idToken FROM account WHERE userId = ?').bind(id).first()).toEqual({ providerId: 'github', accountId: '7', accessToken: null, refreshToken: null, idToken: null })
  } finally {
    vi.unstubAllGlobals()
  }
})

test('a second device gets what the first one saved, and the last change wins', async () => {
  const { person } = gym
  const { sync } = await person('grace')
  const first = await sync(0, change('debounce', 'v1', 1000), change('props', 'v1', 1000))
  expect(first).toMatchObject({ changes: [], more: false })

  const second = await sync(0)
  expect(second.changes).toEqual([change('debounce', 'v1', 1000), change('props', 'v1', 1000)])

  // The second device was offline: one of its changes is older, one is newer, and one row is gone.
  expect(await sync(second.cursor, change('debounce', 'old', 900), change('props', 'v2', 1100), change('memo', 'new', 1100))).toMatchObject({ changes: [] })
  const news = await sync(first.cursor)
  expect(news.changes).toEqual([change('props', 'v2', 1100), change('memo', 'new', 1100)])
  await sync(news.cursor, change('memo', null, 1200))
  expect((await sync(news.cursor)).changes).toEqual([change('memo', null, 1200)])
})

test('a clock that is ahead does not win forever', async () => {
  const { person } = gym
  const { sync } = await person('alan')
  await sync(0, change('debounce', 'from the future', Date.now() + 1e9))
  await new Promise((done) => setTimeout(done, 5))
  await sync(0, change('debounce', 'now', Date.now()))
  expect((await sync(0)).changes[0]!.value).toBe('"now"')
})

test('a lot of progress comes in pages', async () => {
  const { person } = gym
  const { sync } = await person('barbara')
  const all = Array.from({ length: 250 }, (_, i) => change(`key-${i}`, i, 1000))
  await sync(0, ...all)
  const got: Change[] = []
  let page: Synced = { changes: [], cursor: 0, more: true }
  while (page.more) got.push(...(page = await sync(page.cursor)).changes)
  expect(got).toEqual(all)
})

test('what does not fit is refused, and nothing of it is saved', async () => {
  const { person } = gym
  const { ask, sync } = await person('edsger')
  const send = (changes: unknown[]) => ask('POST', '/api/sync', { since: 0, changes })
  expect((await send([change('fine', 1, 1000), { kind: 'drafts' }])).status).toBe(400)
  expect((await send([change('x'.repeat(501), 1, 1000)])).status).toBe(400)
  expect((await send([change('long', 'x'.repeat(300_000), 1000)])).status).toBe(400)
  // Otherwise, a broken summary would break the page of a partner.
  expect((await send([change('fine', 1, 1000), { ...summary([], 1000), value: 'not even JSON' }])).status).toBe(400)
  expect((await sync(0)).changes).toEqual([])
  expect((await send(Array.from({ length: 4000 }, (_, i) => change(`a${i}`, 1, 1)))).status).toBe(200)
  expect(await send(Array.from({ length: 1001 }, (_, i) => change(`b${i}`, 1, 1)))).toMatchObject({ status: 429 })
  expect((await send([change('last', 1, 1)])).status).toBe(200)
})

test('people see nothing of each other, until one invites the other', async () => {
  const { ask, person } = gym
  const ann = await person('ann')
  const bob = await person('bob')
  const eve = await person('eve')
  await ann.sync(0, solved('debounce', 'first try', 1000, 1), solved('debounce', 'the way of ann', 2000), solved('retry', 'only started', 3000, 2), change('q', 'a private answer', 1000, 'answers'), summary(['debounce', 'gave-up'], 2000, { debounce: 2000 }))
  expect((await bob.sync(0)).changes).toEqual([])
  expect((await bob.ask('GET', `/api/partners/${ann.id}/solutions/debounce`)).status).toBe(404)

  const { token } = (await ann.ask('POST', '/api/partners/invites')).body
  expect((await ask('GET', `/api/partners/invites/${token}`)).body).toEqual({ id: ann.id, name: 'ann', image: null })
  expect((await ann.ask('POST', `/api/partners/invites/${token}`)).status).toBe(400)
  expect((await bob.ask('POST', `/api/partners/invites/${token}`)).body).toEqual({ id: ann.id, name: 'ann' })
  // It works once.
  expect((await eve.ask('POST', `/api/partners/invites/${token}`)).status).toBe(404)
  expect((await eve.ask('GET', '/api/me')).body).toMatchObject({ partners: [], challenges: [] })

  const { partners } = (await bob.ask('GET', '/api/me')).body
  expect(partners).toEqual([{ id: ann.id, name: 'ann', image: null, since: expect.any(Number), summary: '{"solved":{"debounce":2000}}' }])
  expect((await ann.ask('GET', '/api/me')).body.partners).toMatchObject([{ id: bob.id, summary: null }])

  // The code stays closed until bob has solved or revealed the problem, too.
  expect((await bob.ask('GET', `/api/partners/${ann.id}/solutions/debounce`)).status).toBe(403)
  await bob.sync(0, summary(['debounce', 'retry'], 3000))
  expect((await bob.ask('GET', `/api/partners/${ann.id}/solutions/debounce`)).body).toEqual({ code: 'the way of ann', at: 2000 })
  // A failed try stays private.
  expect(await bob.ask('GET', `/api/partners/${ann.id}/solutions/retry`)).toMatchObject({ status: 404, body: { error: 'There is no solution yet.' } })
  expect((await eve.ask('GET', `/api/partners/${ann.id}/solutions/debounce`)).status).toBe(404)

  // A challenge goes to partners only, and both may take it away.
  expect((await eve.ask('PUT', `/api/partners/${bob.id}/challenges/retry`)).status).toBe(404)
  await ann.ask('PUT', `/api/partners/${bob.id}/challenges/retry`)
  expect((await bob.ask('GET', '/api/me')).body.challenges).toEqual([{ sender: ann.id, receiver: bob.id, slug: 'retry', at: expect.any(Number) }])
  expect((await ann.ask('PUT', `/api/partners/${bob.id}/challenges/${encodeURIComponent('<b>')}`)).status).toBe(400)
  await bob.ask('DELETE', `/api/partners/${ann.id}/challenges/retry`)
  expect((await ann.ask('GET', '/api/me')).body.challenges).toEqual([])

  await bob.ask('DELETE', `/api/partners/${ann.id}`)
  expect((await ann.ask('GET', '/api/me')).body.partners).toEqual([])
  expect((await bob.ask('GET', `/api/partners/${ann.id}/solutions/debounce`)).status).toBe(404)
})

test('you can change your name, and a deleted account leaves nothing behind', async () => {
  const { env, person } = gym
  const kay = await person('kay')
  const max = await person('max')
  expect((await kay.ask('PUT', '/api/me', { name: '  ' })).status).toBe(400)
  await kay.ask('PUT', '/api/me', { name: ' Kay M. ' })
  expect((await kay.ask('GET', '/api/me')).body.person.name).toBe('Kay M.')

  await kay.sync(0, change('debounce', 'mine', 1000))
  const { token } = (await kay.ask('POST', '/api/partners/invites')).body
  await max.ask('POST', `/api/partners/invites/${token}`)
  await max.ask('PUT', `/api/partners/${kay.id}/challenges/retry`)
  await kay.ask('POST', '/api/partners/invites')
  await env.DB.prepare('INSERT INTO ai_key VALUES (?, ?, ?)').bind(kay.id, 'gemini', 'locked').run()
  await kay.ask('POST', '/api/messages', { kind: 'idea', text: 'More about grids' })

  expect((await kay.ask('DELETE', '/api/me')).status).toBe(200)
  expect((await kay.ask('GET', '/api/me')).body).toEqual({ logins: ['test'], messages: true, services: [], partners: [], challenges: [] })
  const { results } = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite%'").all<{ name: string }>()
  expect(results.map((r) => r.name)).toContain('progress')
  for (const { name } of results) {
    const rows = (await env.DB.prepare(`SELECT * FROM "${name}"`).all()).results
    expect(JSON.stringify(rows), name).not.toContain(kay.id)
  }
})

test('on the internet, there is no test login, and no login at all without a secret', async () => {
  const { env } = gym
  const host = 'engineering-gym.example.workers.dev'
  expect(loginsOf(env, host)).toEqual([])
  expect(() => authOf(env, host)).toThrow('no login yet')
  const secrets = { ...env, AUTH_SECRET: 'x'.repeat(40), GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' }
  expect(loginsOf(secrets, host)).toEqual(['google'])
  const post = (path: string, body: object) => authOf(secrets, host).handler(new Request(`https://${host}/api/auth${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: `https://${host}` }, body: JSON.stringify(body) }))
  expect((await post('/sign-up/email', { name: 'x', email: 'x@example.com', password: 'only-for-tests' })).status).toBe(400)
  const { url } = (await (await post('/sign-in/social', { provider: 'google', callbackURL: '/profile' })).json()) as { url: string }
  expect(new URL(url).searchParams.get('redirect_uri')).toBe(`https://${host}/api/auth/callback/google`)
  expect((await post('/sign-in/social', { provider: 'google', callbackURL: 'https://evil.example' })).status).toBe(403)
})
