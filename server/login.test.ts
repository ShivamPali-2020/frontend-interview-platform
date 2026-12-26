import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { NAMELESS, type Ways } from '../src/lib/api.ts'
import { stretch } from '../src/lib/password.ts'
import { barcode } from './pass.ts'
import { decide } from './site.ts'
import { openSite } from './testing.ts'

type Letter = { from: string; to: string[]; subject: string; text: string; html: string }
let gym: Awaited<ReturnType<typeof openSite>>
let answers: Record<string, object> = {}
let sent: Letter[] = []
/** What the service for emails says when it does not want to. */
let refusal: { status: number; name: string } | undefined

// The real server and a real database. Only Google, GitHub and the service for emails are pretended.
beforeAll(async () => {
  const real = fetch
  gym = await openSite({ GITHUB_CLIENT_ID: 'a', GITHUB_CLIENT_SECRET: 'b', GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b', RESEND_API_KEY: 'r' })
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url.startsWith(gym.site)) return real(input, init)
    if (url !== 'https://api.resend.com/emails') return Response.json(answers[url])
    if (refusal) return Response.json(refusal, { status: refusal.status })
    expect(init?.headers).toMatchObject({ authorization: 'Bearer r' })
    sent.push(JSON.parse(String(init!.body)))
    return Response.json({ id: '1' })
  })
  await gym.ask('GET', '/api/me')
})
beforeEach(() => {
  sent = []
  refusal = undefined
})
afterAll(async () => {
  vi.unstubAllGlobals()
  await gym.close()
})

const signed = (claims: object) => ['{"alg":"RS256","typ":"JWT"}', JSON.stringify(claims), 'x'].map((part) => Buffer.from(part).toString('base64url')).join('.')
const cookieOf = (headers: Headers) => headers.getSetCookie().filter((c) => !/Max-Age=0/i.test(c)).map((c) => c.split(';')[0]).join('; ')
type Address = { email: string; primary?: boolean; verified?: boolean }

/** Somebody comes back from GitHub or Google. With a cookie, they are signed in already, and connect this login. */
async function come(provider: 'github' | 'google', id: number, first: string | Address, more: Address[] = [], cookie = '') {
  const { email, verified = true } = typeof first === 'string' ? { email: first } : first
  answers = {
    'https://github.com/login/oauth/access_token': { access_token: 'a-secret-token', token_type: 'bearer', scope: 'user:email' },
    'https://api.github.com/user': { id, login: 'octo', name: null, email: null, avatar_url: 'https://avatars.githubusercontent.com/u/7' },
    'https://api.github.com/user/emails': [...more.map((address) => ({ primary: false, verified: true, ...address })), { email, primary: true, verified }],
    'https://oauth2.googleapis.com/token': { access_token: 'a-secret-token', token_type: 'Bearer', expires_in: 3599, scope: 'openid', id_token: signed({ iss: 'https://accounts.google.com', aud: 'a', sub: String(id), email, email_verified: verified, name: 'Gita G', picture: 'https://lh3.googleusercontent.com/a/8', iat: 1766700000, exp: 4000000000 }) },
  }
  const start = await gym.ask('POST', `/api/auth/${cookie ? 'link-social' : 'sign-in/social'}`, { cookie, body: { provider, callbackURL: '/profile', errorCallbackURL: '/profile' } })
  const back = await gym.ask('GET', `/api/auth/callback/${provider}?code=c&state=${new URL(start.body.url).searchParams.get('state')}`, { cookie: [cookie, cookieOf(start.headers)].filter(Boolean).join('; ') })
  return { to: back.headers.get('location'), cookie: cookieOf(back.headers) }
}
const code = (email: string) => gym.ask('POST', '/api/code', { body: { email } })
const enter = async (email: string, otp: string) => {
  const { status, headers, body } = await gym.ask('POST', '/api/auth/sign-in/email-otp', { body: { email, otp } })
  return { status, body, cookie: cookieOf(headers) }
}
const newest = () => /^(\d{6}) is your code/.exec(sent.at(-1)!.subject)![1]!
const other = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, '0')
/** Signs in with a code. */
async function read(email: string) {
  expect((await code(email)).status).toBe(200)
  return enter(email.trim(), newest())
}
const all = async (cookie: string) => (await gym.ask('GET', '/api/me/ways', { cookie })).body as Ways
const waysOf = async (cookie: string) => {
  const { email, ways } = await all(cookie)
  return { email, ways }
}
const accounts = async (like: string) => (await gym.env.DB.prepare('SELECT count(*) AS count FROM user WHERE email LIKE ?').bind(like).first<number>('count'))!

test.each([['github', 'google'], ['google', 'github']] as const)('the same address is the same person: %s first, then %s, then a code', async (first, second) => {
  const email = `${first}@example.com`
  const one = await come(first, 1, email)
  // Services write an address as somebody typed it once.
  const two = await come(second, 2, `${first.toUpperCase()}@Example.com`)
  const three = await read(` ${email} `)
  expect([one.to, two.to, three.status]).toEqual(['/profile', '/profile', 200])
  for (const { cookie } of [one, two, three]) expect(await waysOf(cookie)).toEqual({ email, ways: [first, second] })
  expect(await accounts(email)).toBe(1)
})

test('a code first, then Google and GitHub', async () => {
  const { cookie, body } = await read('ada@example.com')
  expect(body.user).toMatchObject({ name: NAMELESS })
  expect(await waysOf(cookie)).toEqual({ email: 'ada@example.com', ways: [] })
  await come('google', 11, 'ada@example.com')
  await come('github', 12, 'ada@example.com')
  expect(await waysOf(cookie)).toEqual({ email: 'ada@example.com', ways: ['google', 'github'] })
})

test('GitHub knows all addresses of somebody, and a confirmed one is enough', async () => {
  await come('google', 21, 'home@example.com')
  const { cookie } = await come('github', 22, 'me@work.example', [{ email: 'Home@example.com' }])
  expect(await waysOf(cookie)).toEqual({ email: 'home@example.com', ways: ['google', 'github'] })
  expect(await accounts('me@work.example')).toBe(0)
  // Anybody can write an address into their profile. Only a confirmed one counts.
  const stranger = await come('github', 23, 'stranger@example.com', [{ email: 'home@example.com', verified: false }])
  expect(await waysOf(stranger.cookie)).toEqual({ email: 'stranger@example.com', ways: ['github'] })
})

test('an address that is not confirmed opens nothing', async () => {
  await come('google', 31, 'victim@example.com')
  expect((await come('github', 32, { email: 'victim@example.com', verified: false })).to).toBe('/profile?error=account_not_linked')
  // The other way round: whoever was here first with an address that is not theirs loses it to the one who can read its emails.
  const early = await come('github', 33, { email: 'late@example.com', verified: false })
  expect((await come('google', 34, 'late@example.com')).to).toBe('/profile?error=account_not_linked')
  const owner = await read('late@example.com')
  expect(await waysOf(owner.cookie)).toEqual({ email: 'late@example.com', ways: [] })
  expect((await gym.ask('GET', '/api/me', { cookie: early.cookie })).body.person).toBeUndefined()
})

test('a login with another address can be connected, but only by its owner, and only once', async () => {
  const { cookie } = await come('google', 41, 'gita@example.com')
  expect((await come('github', 42, 'gita@work.example', [], cookie)).to).toBe('/profile')
  expect(await waysOf(cookie)).toEqual({ email: 'gita@example.com', ways: ['google', 'github'] })
  const later = await come('github', 42, 'gita@work.example')
  expect(await waysOf(later.cookie)).toEqual({ email: 'gita@example.com', ways: ['google', 'github'] })
  const friend = await come('google', 43, 'friend@example.com')
  expect((await come('github', 42, 'gita@work.example', [], friend.cookie)).to).toMatch(/^\/profile\?error=account_already_linked_to_different_user/)
  expect(await waysOf(friend.cookie)).toEqual({ email: 'friend@example.com', ways: ['google'] })
  // Again, although it is connected: nothing that could act for somebody at GitHub may stay here.
  await come('github', 42, 'gita@work.example', [], cookie)
  expect(await gym.env.DB.prepare('SELECT count(*) AS count FROM account WHERE accessToken IS NOT NULL OR refreshToken IS NOT NULL OR idToken IS NOT NULL').first('count')).toBe(0)
  expect((await gym.ask('POST', '/api/auth/link-social', { body: { provider: 'github', callbackURL: '/profile' } })).status).toBe(401)
})

test('only the newest code works, and only for some tries', async () => {
  await code('bob@example.com')
  const old = newest()
  await code('bob@example.com')
  const now = newest()
  expect(sent.map(({ from, to }) => [from, to])).toEqual(Array(2).fill([`Engineering Gym <login@${new URL(gym.site).host}>`, ['bob@example.com']]))
  expect(sent[1]!.text).toContain(now)
  expect(sent[1]!.html).toContain(`>${now}<`) // In one piece, so that phones offer it above the keyboard.
  if (old !== now) expect((await enter('bob@example.com', old)).status).toBe(400)
  expect((await enter('eve@example.com', now)).status).toBe(400)
  expect((await enter('bob@example.com', now)).status).toBe(200)
  expect((await enter('bob@example.com', now)).status).toBe(400) // It works once.
  await code('bob@example.com')
  for (const status of [400, 400, 400, 403]) expect((await enter('bob@example.com', other(newest()))).status).toBe(status)
  expect((await enter('bob@example.com', newest())).status).toBe(400)
})

test('the letter loads nothing from outside, and has a barcode that a reader understands', async () => {
  await code('ada@example.com')
  expect(sent[0]!.html).not.toMatch(/https?:|<img|<link|url\(/)
  // The reader of Chrome read exactly these bars as 0123456789.
  expect(barcode('0123456789').join('')).toBe('333338338383383888333383383388338333838338388338338833833')
})

test('nobody can fill a mailbox, and the database does not show who asked', async () => {
  for (let i = 0; i < 5; i++) expect((await code('quiet@example.com')).status).toBe(200)
  expect(await code('QUIET@example.com')).toMatchObject({ status: 429, body: { error: expect.stringContaining('5 codes today') } })
  expect(sent).toHaveLength(5)
  const { results } = await gym.env.DB.prepare('SELECT address AS a, count AS b FROM code UNION ALL SELECT identifier, value FROM verification').all()
  expect(JSON.stringify(results)).not.toMatch(/quiet/i)
  expect(JSON.stringify(results)).not.toContain(newest())
  await gym.env.DB.prepare('UPDATE code SET day = day - 1').run() // The next morning
  expect((await code('quiet@example.com')).status).toBe(200)
  expect(await gym.env.DB.prepare('SELECT count(*) AS count FROM code').first('count')).toBe(1)
})

test('what is no address gets nothing', async () => {
  for (const email of ['', 'ada', 'ada@localhost', 'a@example.com,b@example.com', 'Ada <ada@example.com>', 'a b@example.com', 'ada@example.com\nbcc: b@example.com', `${'a'.repeat(250)}@example.com`, { $ne: '' }])
    expect((await gym.ask('POST', '/api/code', { body: { email } })).status).toBe(400)
  expect((await gym.ask('POST', '/api/code', { body: { email: 'ada@example.com' }, origin: 'https://evil.example' })).status).toBe(403)
  expect(sent).toEqual([])
})

test('when the service for emails refuses, people hear what to do', async () => {
  refusal = { status: 429, name: 'daily_quota_exceeded' }
  expect(await code('full@example.com')).toMatchObject({ status: 503, body: { error: expect.stringContaining('come back tomorrow') } })
  refusal = { status: 403, name: 'validation_error' }
  const told = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(await code('full@example.com')).toMatchObject({ status: 502, body: { error: expect.stringContaining('could not be sent') } })
  // The log is for the owner, and nobody's address belongs into it.
  expect(told.mock.calls).toEqual([['The email with a code was refused: 403 validation_error']])
  told.mockRestore()
})

const PASSWORD = await stretch('three quick foxes'), OTHER = await stretch('three slow foxes')
const enterWith = async (login: string, password = PASSWORD) => {
  const { status, headers, body } = await gym.ask('POST', '/api/password', { body: { login, password } })
  return { status, body, cookie: cookieOf(headers) }
}
const me = async (cookie: string) => (await gym.ask('GET', '/api/me', { cookie })).body.person
const put = (cookie: string, path: string, body: object) => gym.ask('PUT', path, { cookie, body })
/** Somebody creates an account: a code, a username, a password and a name. */
async function join(email: string, username: string, name = 'Asha') {
  const { cookie } = await read(email)
  expect((await me(cookie)).username).toBeUndefined()
  for (const [path, body] of [['/api/me/username', { username }], ['/api/me/password', { password: PASSWORD }], ['/api/me', { name }]] as const) expect((await put(cookie, path, body)).status).toBe(200)
  return cookie
}

test('an account of our own: username or address, and a password', async () => {
  const first = await join('asha@example.com', 'asha')
  expect(await all(first)).toEqual({ email: 'asha@example.com', ways: [], password: true, renamed: false })
  for (const login of ['asha', '@Asha', ' ASHA@example.com ']) {
    const { status, cookie } = await enterWith(login)
    expect([status, (await me(cookie))?.username]).toEqual([200, 'asha'])
  }
  // Wrong is wrong, and nobody learns whether the account exists.
  const answers = await Promise.all([enterWith('asha', OTHER), enterWith('asha@example.com', OTHER), enterWith('nobody', OTHER), enterWith('nobody@example.com', OTHER)])
  expect(new Set(answers.map(({ status, body }) => `${status} ${body.error}`)).size).toBe(1)
  expect(answers[0]).toMatchObject({ status: 401, cookie: '' })
  // The same address is still the same person.
  expect((await me((await come('google', 61, 'asha@example.com')).cookie)).username).toBe('asha')
})

test('wrong passwords are counted, also for somebody who does not exist, and a code still works', async () => {
  await join('ravi@example.com', 'ravi')
  for (const login of ['ravi', 'nobody-at-all']) {
    for (let i = 0; i < 10; i++) expect((await enterWith(login, OTHER)).status).toBe(401)
    expect(await enterWith(login)).toMatchObject({ status: 429, body: { error: expect.stringContaining('code by email') } })
  }
  expect((await read('ravi@example.com')).status).toBe(200)
  // The right one begins to count anew.
  await gym.env.DB.prepare('UPDATE code SET day = day - 1').run()
  for (let i = 0; i < 9; i++) await enterWith('ravi', OTHER)
  expect((await enterWith('ravi')).status).toBe(200)
  expect((await enterWith('ravi', OTHER)).status).toBe(401)
})

test('a new password needs a new login, and signs out everybody else', async () => {
  const cookie = await join('tara@example.com', 'tara')
  const thief = (await enterWith('tara')).cookie
  await gym.env.DB.prepare("UPDATE session SET createdAt = '2026-01-01T00:00:00.000Z'").run()
  for (const old of [cookie, thief]) expect((await put(old, '/api/me/password', { password: OTHER })).status).toBe(403)
  const fresh = (await read('tara@example.com')).cookie
  expect((await put(fresh, '/api/me/password', { password: OTHER })).status).toBe(200)
  expect([await me(thief), await me(cookie), (await me(fresh)).username]).toEqual([undefined, undefined, 'tara'])
  expect([(await enterWith('tara')).status, (await enterWith('tara', OTHER)).status]).toEqual([401, 200])
  // The first password of somebody who came another way signs out nobody.
  const phone = (await come('google', 62, 'uma@example.com')).cookie, laptop = (await come('google', 62, 'uma@example.com')).cookie
  expect((await put(laptop, '/api/me/password', { password: PASSWORD })).status).toBe(200)
  expect((await me(phone)).username).toBe('gita-g')
})

test('the database shows no password, and a password that was not made slow is refused', async () => {
  const cookie = await join('vik@example.com', 'vik')
  const { results } = await gym.env.DB.prepare('SELECT password FROM account WHERE password IS NOT NULL').all()
  expect(JSON.stringify(results)).not.toContain(PASSWORD)
  expect(new Set(results.map(({ password }) => password)).size).toBe(results.length) // Equal passwords look different.
  for (const password of ['three quick foxes', '', 7, null]) {
    expect((await put(cookie, '/api/me/password', { password })).status).toBe(400)
    expect((await gym.ask('POST', '/api/password', { body: { login: 'vik', password } })).status).toBe(400)
  }
  expect((await put('', '/api/me/password', { password: PASSWORD })).status).toBe(401)
})

test('whoever gets their address back also gets rid of a password that somebody else has set', async () => {
  const early = await come('github', 63, { email: 'mine@example.com', verified: false })
  expect((await put(early.cookie, '/api/me/password', { password: OTHER })).status).toBe(200)
  await read('mine@example.com')
  expect((await enterWith('mine@example.com', OTHER)).status).toBe(401)
})

test('everybody has a username, and can change it once', async () => {
  const names: string[] = []
  for (const id of [71, 72]) names.push((await me((await come('google', id, `g${id}@example.com`)).cookie)).username)
  for (const name of names) expect(name).toMatch(/^gita-g(-\d{4})?$/)
  expect(new Set(names).size).toBe(2)

  const wim = await join('wim@example.com', 'wim', 'Wim')
  const choose = async (cookie: string, username: unknown) => { const { status, body } = await put(cookie, '/api/me/username', { username: username as string }); return body.error ?? status }
  for (const username of ['', 'ab', 'a'.repeat(21), '-wim', 'wim-', 'wi--m', 'w im', 'wim@example.com', 'wïm', null]) expect(await choose(wim, username)).toMatch(/^A username has/)
  for (const username of ['admin', 'ad-min', 'Engineering-Gym']) expect(await choose(wim, username)).toMatch(/belongs to the team/)
  expect(await choose(wim, names[0])).toMatch(/Somebody has/)
  expect(await choose(wim, 'wim')).toBe(200) // The same one is no change.
  expect((await all(wim)).renamed).toBe(false)
  expect(await choose(wim, 'Wim_2')).toBe(200)
  expect([(await me(wim)).username, (await all(wim)).renamed]).toEqual(['wim_2', true])
  expect(await choose(wim, 'wim3')).toMatch(/changed your username once/)
  // Nobody can pretend to be who Wim was.
  const xia = await join('xia@example.com', 'xia')
  expect(await choose(xia, 'wim')).toMatch(/Somebody has/)
  expect((await enterWith('wim_2')).status).toBe(200)
  expect((await enterWith('wim')).status).toBe(401)
})

test('two people cannot get the same username at the same moment', async () => {
  const cookies = [(await read('one@example.com')).cookie, (await read('two@example.com')).cookie]
  const answers = await Promise.all(cookies.map((cookie) => put(cookie, '/api/me/username', { username: 'same' })))
  expect(answers.map(({ status }) => status).toSorted()).toEqual([200, 409])
})

test('while new accounts are switched off, codes go only to people who have one', async () => {
  await read('member@example.com')
  await decide(gym.env, 'rules', { accounts: false })
  expect(await code('somebody@example.com')).toMatchObject({ status: 403, body: { error: expect.stringContaining('New accounts') } })
  expect((await read('member@example.com')).status).toBe(200)
  expect((await come('google', 51, 'somebody@example.com')).to).toBe('/profile?error=unable_to_create_user')
})
