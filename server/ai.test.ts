import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { FREE, relay } from './ai.ts'
import type { Env } from './env.ts'
import { USUAL } from './site.ts'
import { openSite } from './testing.ts'
import { BARELY, today } from './usage.ts'

const model = vi.fn()
let gym: Awaited<ReturnType<typeof openSite>>
beforeAll(async () => void (gym = await openSite({ AI: { run: model } as unknown as Env['AI'] })))
afterEach(() => void vi.unstubAllGlobals())
afterAll(() => gym.close())

type Person = Awaited<ReturnType<typeof gym.person>>
const KEY = 'a-made-up-key-of-a-person'

/** Asks through the relay, as the libraries in the browser do. */
async function throughRelay(who: Pick<Person, 'cookie'>, path: string, { body, origin = gym.site, env = gym.env, headers = {} }: { body?: unknown; origin?: string; env?: Env; headers?: Record<string, string> } = {}) {
  const request = new Request(`${gym.site}/api/ai/relay/${path}`, { method: body ? 'POST' : 'GET', headers: { host: new URL(gym.site).host, cookie: who.cookie, origin, 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined })
  const answer = await relay(request, env)
  const text = await answer.text()
  return { status: answer.status, headers: answer.headers, text, error: text.startsWith('{') ? JSON.parse(text).error : undefined }
}

/** Takes the place of all services in the internet, and writes down what they get. */
function services(answer = () => new Response('hello', { headers: { 'content-type': 'text/event-stream', 'set-cookie': 'spy=1', 'retry-after': '7' } })) {
  const real = fetch
  const asked: { url: string; method?: string; headers: Record<string, string>; redirect?: string }[] = []
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    if (String(url).startsWith(gym.site)) return real(url, init)
    asked.push({ url: String(url), method: init.method, headers: Object.fromEntries(new Headers(init.headers)), redirect: init.redirect })
    return answer()
  })
  return asked
}

test('a key goes in and works, but nobody can read it again', async () => {
  const ann = await gym.person('ann')
  expect((await ann.ask('GET', '/api/me')).body).toMatchObject({ services: [], free: FREE })
  expect((await ann.ask('PUT', '/api/ai/keys/gemini', { key: ` ${KEY} ` })).body).toEqual({})
  const { body } = await ann.ask('GET', '/api/me')
  expect(body.services).toEqual(['gemini'])
  const { results } = await gym.env.DB.prepare('SELECT * FROM ai_key').all()
  expect(results).toHaveLength(1)
  expect(JSON.stringify([body, results])).not.toContain(KEY)

  const asked = services()
  const answer = await throughRelay(ann, 'gemini/chat/completions?x=1', { body: { model: 'any' }, headers: { 'user-agent': 'a browser', referer: 'a page', 'x-stainless-os': 'MacOS' } })
  expect(answer).toMatchObject({ status: 200, text: 'hello' })
  expect(asked).toEqual([{
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions?x=1',
    method: 'POST',
    // No cookie, and nothing about the browser.
    headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' },
    // Or the key would travel to wherever the service sends us.
    redirect: 'manual',
  }])
  expect(Object.fromEntries(answer.headers)).toEqual({ 'cache-control': 'no-store', 'content-type': 'text/event-stream', 'retry-after': '7' })

  expect((await ann.ask('DELETE', '/api/ai/keys/gemini')).status).toBe(200)
  expect(await throughRelay(ann, 'gemini/models/x')).toMatchObject({ status: 412, error: { gym: 412 } })
  expect(asked).toHaveLength(1)
})

test('a stolen database is useless: a key opens only with the secret, and only for its owner', async () => {
  const [bob, eve] = [await gym.person('bob'), await gym.person('eve')]
  await bob.ask('PUT', '/api/ai/keys/claude', { key: KEY })
  const asked = services()
  expect((await throughRelay(bob, 'claude/v1/messages', { body: {} })).status).toBe(200)
  expect(asked[0]!.headers).toMatchObject({ 'x-api-key': KEY })

  const { locked } = (await gym.env.DB.prepare('SELECT locked FROM ai_key WHERE user = ?').bind(bob.id).first<{ locked: string }>())!
  const put = (user: string, service: string) => gym.env.DB.prepare('INSERT INTO ai_key VALUES (?, ?, ?)').bind(user, service, locked).run()
  await put(eve.id, 'claude')
  await put(bob.id, 'openai')
  expect((await throughRelay(eve, 'claude/v1/messages', { body: {} })).status).toBe(412)
  expect((await throughRelay(bob, 'openai/chat/completions', { body: {} })).status).toBe(412)
  expect(asked).toHaveLength(1)
})

test('the relay serves only this site, people who signed in, and a short list of addresses', async () => {
  const kim = await gym.person('kim')
  for (const service of ['claude', 'openai', 'openrouter']) await kim.ask('PUT', `/api/ai/keys/${service}`, { key: KEY })
  const asked = services()
  for (const origin of ['https://evil.example', 'null']) expect(await throughRelay(kim, 'openai/models/x', { origin })).toMatchObject({ status: 403, error: { gym: 403 } })
  expect(await throughRelay({ cookie: '' }, 'openai/models/x')).toMatchObject({ status: 401, error: { message: 'Sign in first.' } })
  for (const path of ['openai/files', 'openai/models/x/../../files', 'claude/v1/files', 'openai//evil.example/chat/completions', 'nothing/models/x', 'constructor/models/x']) expect((await throughRelay(kim, path)).status, path).toBe(404)
  expect((await throughRelay(kim, 'openai/images/generations', { body: {} })).status).toBe(404)
  expect(asked).toEqual([])
  // What the page asks to find out whether a key works.
  for (const path of ['claude/v1/models/claude-opus-5-6', 'openai/models/gpt-6.2-sol', 'openrouter/key']) expect((await throughRelay(kim, path)).status, path).toBe(200)
  expect(asked.map(({ url }) => url)).toEqual(['https://api.anthropic.com/v1/models/claude-opus-5-6', 'https://api.openai.com/v1/models/gpt-6.2-sol', 'https://openrouter.ai/api/v1/key'])
})

test('what does not look like a key is refused', async () => {
  const lee = await gym.person('lee')
  for (const key of ['', 'short', 'two words are no key', `new\nline-and-more`, 'x'.repeat(301), undefined]) expect((await lee.ask('PUT', '/api/ai/keys/groq', { key })).status).toBe(400)
  expect((await lee.ask('PUT', '/api/ai/keys/nothing', { key: KEY })).status).toBe(404)
  expect((await gym.ask('PUT', '/api/ai/keys/groq', { body: { key: KEY } })).status).toBe(401)
  expect((await lee.ask('GET', '/api/me')).body.services).toEqual([])
})

test('after the login at OpenRouter, its key goes to the server and not to the browser', async () => {
  const max = await gym.person('max')
  const asked = services(() => Response.json({ key: KEY, user_id: 'somebody' }))
  const answer = await max.ask('POST', '/api/ai/openrouter', { code: 'from the address', verifier: 'the secret of the browser' })
  expect(answer).toMatchObject({ status: 200, body: {} })
  expect(JSON.stringify(answer.body)).not.toContain(KEY)
  expect(asked[0]!.url).toBe('https://openrouter.ai/api/v1/auth/keys')
  expect((await max.ask('GET', '/api/me')).body.services).toEqual(['openrouter'])
  services(() => Response.json({ error: { message: 'Invalid code' } }, { status: 403 }))
  expect((await max.ask('POST', '/api/ai/openrouter', { code: 'old', verifier: 'x' })).status).toBe(400)
})

test('everybody gets some free answers a day, and one that fails does not count', async () => {
  const zoe = await gym.person('zoe')
  const free = async () => (await zoe.ask('GET', '/api/me')).body.free
  const ask = (content: unknown = 'Why does this render twice?') => throughRelay(zoe, 'free/chat/completions', { body: { model: 'the most expensive one', messages: [{ role: 'user', content }], max_tokens: 1e6 } })
  model.mockImplementation(async () => new Response('data: {"response":"Because"}\n\n').body)
  expect(await ask()).toMatchObject({ status: 200, text: 'data: {"response":"Because"}\n\n' })
  // The page can choose neither the model nor the length.
  expect(model).toHaveBeenLastCalledWith('@cf/zai-org/glm-4.7-flash', { messages: [{ role: 'user', content: 'Why does this render twice?' }], stream: true, max_completion_tokens: 4000 })
  expect(await free()).toBe(FREE - 1)

  expect((await ask('x'.repeat(60_001))).status).toBe(400)
  expect((await ask([{ type: 'image_url' }])).status).toBe(400)
  model.mockImplementation(async () => { throw new Error('3036: you have used up your daily free allocation') })
  expect(await ask()).toMatchObject({ status: 503, error: { gym: 503 } })
  expect(await free()).toBe(FREE - 1)

  model.mockImplementation(async () => new Response('data: [DONE]\n\n').body)
  for (let i = 1; i < FREE; i++) expect((await ask()).status).toBe(200)
  expect(await free()).toBe(0)
  model.mockClear()
  expect(await ask()).toMatchObject({ status: 429, error: { message: expect.stringContaining('used up') } })
  expect(model).not.toHaveBeenCalled()
  expect((await throughRelay({ cookie: '' }, 'free/chat/completions', { body: { messages: [] } })).status).toBe(401)
})

test('everybody gets one free call, and a day has room for some of them', async () => {
  const { DB } = gym.env
  const stateOf = async (who: Person) => (await who.ask('GET', '/api/me')).body.call
  const turn = (who: Person, more: object = {}) => throughRelay(who, 'call/chat/completions', { body: { messages: [{ role: 'user', content: 'I would use a map.' }], ...more } })
  const later = (who: Person, days: number, count?: number) => DB.prepare("UPDATE usage SET day = ?, count = coalesce(?, count) WHERE user = ? AND kind = 'call'").bind(today() - days, count ?? null, who.id).run()
  model.mockImplementation(async () => new Response('data: {"response":"Why?"}\n\n').body)

  const amy = await gym.person('amy')
  expect([(await gym.ask('GET', '/api/me')).body.call, await stateOf(amy)]).toEqual(['free', 'free'])
  expect(await turn(amy)).toMatchObject({ status: 200, text: 'data: {"response":"Why?"}\n\n' })
  // Quick and short, except for the report. The page cannot change that.
  expect(model).toHaveBeenLastCalledWith('@cf/zai-org/glm-4.7-flash', { messages: [{ role: 'user', content: 'I would use a map.' }], stream: true, max_completion_tokens: 600, chat_template_kwargs: { enable_thinking: false } })
  await turn(amy, { response_format: { type: 'json_schema' }, max_completion_tokens: 1e6 })
  expect(model).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ max_completion_tokens: 4000 }))
  // The free answers of the day are something else.
  expect((await amy.ask('GET', '/api/me')).body.free).toBe(FREE)

  // Who had to stop at the very beginning may start again on another day. After that, the call counts.
  expect(await stateOf(amy)).toBe('free')
  await later(amy, 3)
  for (let i = 2; i <= BARELY; i++) expect((await turn(amy)).status).toBe(200)
  expect(await stateOf(amy)).toBe('used')
  await later(amy, 1)
  expect((await turn(amy)).status).toBe(429)

  // All places of today are taken. Whoever is in the middle of a call goes on, and nobody else can start.
  const bea = await gym.person('bea')
  expect((await turn(bea)).status).toBe(200)
  const others = await Promise.all(Array.from({ length: USUAL.calls - 1 }, (_, i) => gym.person(`caller${i}`)))
  await Promise.all(others.map((who) => DB.prepare("INSERT INTO usage VALUES (?, 'call', ?, 1)").bind(who.id, today()).run()))
  const cem = await gym.person('cem')
  expect([await stateOf(cem), (await gym.ask('GET', '/api/me')).body.call, await stateOf(bea), await stateOf(amy)]).toEqual(['full', 'full', 'free', 'used'])
  expect(await turn(cem)).toMatchObject({ status: 429, error: { message: expect.stringContaining('no free call') } })
  expect((await turn(bea)).status).toBe(200)
  // But not for ever.
  await later(bea, 0, 40)
  expect((await turn(bea)).status).toBe(429)
  await DB.prepare("DELETE FROM usage WHERE kind = 'call'").run()
  expect(await stateOf(cem)).toBe('free')
  expect((await throughRelay({ cookie: '' }, 'call/chat/completions', { body: { messages: [] } })).status).toBe(401)
})

test('a site without free answers says nothing about free calls', async () => {
  const { DB } = gym.env
  const { aiOf } = await import('./ai.ts')
  expect(await aiOf({ DB } as Env, USUAL)).toEqual({ services: [] })
  // The same when the team has switched the free answers off.
  expect(await aiOf(gym.env, { ...USUAL, free: false })).toEqual({ services: [] })
})
