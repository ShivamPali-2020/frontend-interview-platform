import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { FREE, relay } from './ai.ts'
import type { Env } from './env.ts'
import { migrate } from './migrate.ts'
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

/** Asks through the relay, as the library in the browser does. */
async function throughRelay(who: Pick<Person, 'cookie'>, path: string, { body, origin = gym.site }: { body: unknown; origin?: string }) {
  const request = new Request(`${gym.site}/api/ai/relay/${path}`, { method: 'POST', headers: { host: new URL(gym.site).host, cookie: who.cookie, origin, 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const answer = await relay(request, gym.env)
  const text = await answer.text()
  return { status: answer.status, headers: answer.headers, text, error: text.startsWith('{') ? JSON.parse(text).error : undefined }
}

test('no key gets here, and no question for the AI of somebody', async () => {
  const ann = await gym.person('ann')
  const real = fetch
  const outside = vi.fn(async () => Response.json({}))
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => (String(url).startsWith(gym.site) ? real(url, init) : outside()))
  // A page that was opened before the keys moved into the browser still tries it.
  expect((await ann.ask('PUT', '/api/ai/keys/gemini', { key: KEY })).status).toBe(404)
  expect((await ann.ask('POST', '/api/ai/openrouter', { code: 'from the address', verifier: 'the secret of the browser' })).status).toBe(404)
  expect(await throughRelay(ann, 'gemini/chat/completions', { body: { model: 'any' } })).toMatchObject({ status: 404, error: { gym: 404, message: expect.stringContaining('Load it again') } })
  // It takes the list for granted.
  expect((await ann.ask('GET', '/api/me')).body.services).toEqual([])
  expect(outside).not.toHaveBeenCalled()
})

test('the keys that this site kept in its first days are deleted', async () => {
  const { DB } = gym.env
  const bob = await gym.person('bob')
  // The database as an older version left it.
  await DB.batch([DB.prepare("INSERT INTO ai_key VALUES (?, 'claude', 'locked')").bind(bob.id), DB.prepare("DELETE FROM migration WHERE name LIKE '%no_keys%'")])
  await migrate(gym.env)
  expect((await DB.prepare('SELECT * FROM ai_key').all()).results).toEqual([])
})

test('the free AI answers only this site, people who signed in, and one kind of question', async () => {
  const kim = await gym.person('kim')
  const body = { messages: [{ role: 'user', content: 'Why?' }] }
  for (const origin of ['https://evil.example', 'null']) expect(await throughRelay(kim, 'free/chat/completions', { body, origin })).toMatchObject({ status: 403, error: { gym: 403 } })
  expect(await throughRelay({ cookie: '' }, 'free/chat/completions', { body })).toMatchObject({ status: 401, error: { message: 'Sign in first.' } })
  for (const path of ['free/files', 'call/models', 'free/chat/completions/more', 'nothing/chat/completions', 'constructor/chat/completions']) expect((await throughRelay(kim, path, { body })).status, path).toBe(404)
  expect(model).not.toHaveBeenCalled()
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
  expect(await aiOf({ DB } as Env, USUAL)).toEqual({})
  // The same when the team has switched the free answers off.
  expect(await aiOf(gym.env, { ...USUAL, free: false })).toEqual({})
})
