import { createHash } from 'node:crypto'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { json } from 'node:stream/consumers'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { Interview } from '@/lib/db'
import { parseAnswer } from '@/lib/teaching'
import { ask, check, type Connection } from './ask'
import { PROVIDERS, providers, type Message, type Provider, type Question } from './config'
import { opening, withTurn } from '@/features/interview/interview'
import { readReport, reportSchema } from '@/features/interview/report'
import { account, disconnect, refresh, switchTo } from '@/lib/account'
import type { Me } from '@/lib/api'
import { forgetKey, forgetKeys, keyOf, withKey } from '@/lib/keys'
import { relay } from '../../../build/ai.ts'
import { fromOpenRouter, toOpenRouter } from './openrouter'
import { replayable } from './services'
import { completeSentences, isHuman, patience, writeDown } from './voice'

vi.hoisted(() => Object.assign(globalThis, { location: { hostname: 'localhost' }, localStorage: { getItem: () => null, setItem: () => {} } }))

const servers: Server[] = []
const listen = (handler: RequestListener) =>
  new Promise<string>((done) => {
    const server = createServer(handler).listen(0, 'localhost', () => done(`http://localhost:${(server.address() as AddressInfo).port}`))
    servers.push(server)
  })
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  for (const server of servers.splice(0)) server.closeAllConnections(), server.close()
})

type Reply = Parameters<RequestListener>[1]
type Keys = Partial<Record<Provider, string>>

/** What a browser keeps for a website. */
const storage = (kept: Record<string, string> = {}) => ({ getItem: (name: string) => kept[name] ?? null, setItem: (name: string, text: string) => void (kept[name] = text), removeItem: (name: string) => void delete kept[name] })

/**
 * The app and a pretend service. The libraries are the real ones. `keys` are in this browser, and those in `home` in
 * `.env.local`, with the relay of the dev server. `req.url` starts with the host that somebody wanted. Returns what our own
 * address was asked, except for who you are.
 */
async function open(service: RequestListener, { origin, keys = { claude: 'test' }, home = {}, me }: { origin?: string; keys?: Keys; home?: Keys; me?: Partial<Me> } = {}) {
  vi.unstubAllGlobals()
  const outside = await listen(service)
  const local = relay((provider) => home[provider])
  const ours: string[] = []
  const app = await listen((req, res) => {
    ours.push(`${req.method} ${req.url}`)
    req.url = req.url!.replace('/api/ai', '')
    void local(req as never, res, () => void res.writeHead(404).end())
  })
  const real = fetch
  vi.stubGlobal('localStorage', storage({ 'ai-keys': JSON.stringify(keys) }))
  vi.stubGlobal('location', { hostname: 'localhost', origin: app })
  vi.stubGlobal('fetch', (address: string, init: RequestInit = {}) => {
    if (address === '/api/me') return Promise.resolve(Response.json({ logins: [], partners: [], challenges: [], ...me }))
    const url = new URL(address, app)
    if (url.origin !== app) return real(address.replace('https:/', outside), init)
    const headers = new Headers(init.headers)
    headers.set('origin', origin ?? app)
    return real(url, { ...init, headers })
  })
  await refresh()
  return ours
}

const events = (res: Reply) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  return (event: { type?: string; [key: string]: unknown }) => res.write(`${event.type ? `event: ${event.type}\n` : ''}data: ${JSON.stringify(event)}\n\n`)
}
const refuse = (status: number, body: unknown): RequestListener => (_, res) => void res.writeHead(status, { 'content-type': 'application/json', 'x-should-retry': 'false' }).end(JSON.stringify(body))

const question: Question = { task: 'interview', system: 'Be brief.', messages: [{ role: 'user', content: 'Hi' }] }
const thinking = { type: 'thinking', thinking: '', signature: 'signed' }

describe('Claude', () => {
  type Block = { type: string; text?: string; [key: string]: unknown }
  const usage = { input_tokens: 1000, cache_creation_input_tokens: 2000, cache_read_input_tokens: 10_000, output_tokens: 0 }
  const begin = { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, usage } }

  /** Streams every text in two pieces. */
  function write(res: Reply, blocks: Block[], stop_reason = 'end_turn') {
    const send = events(res)
    send(begin)
    blocks.forEach((block, index) => {
      const { text = '' } = block
      send({ type: 'content_block_start', index, content_block: block.type === 'text' ? { type: 'text', text: '' } : block })
      if (text) for (const part of [text.slice(0, 5), text.slice(5)]) send({ type: 'content_block_delta', index, delta: { type: 'text_delta', text: part } })
      send({ type: 'content_block_stop', index })
    })
    send({ type: 'message_delta', delta: { stop_reason }, usage: { output_tokens: 500 } })
    send({ type: 'message_stop' })
    res.end()
  }

  test('the answer arrives while it is written, with all that the next question needs', async () => {
    let sent: { url?: string; headers: Record<string, unknown>; body: Record<string, unknown> } | undefined
    await open(async (req, res) => {
      sent = { url: req.url, headers: req.headers, body: (await json(req)) as Record<string, unknown> }
      write(res, [thinking, { type: 'text', text: 'Hello there.' }])
    })
    const seen: string[] = []
    const answer = await ask(question, (text) => seen.push(text))
    expect(seen).toEqual(['Hello', 'Hello there.'])
    expect(answer.text).toBe('Hello there.')
    expect(answer.content).toMatchObject([thinking, { type: 'text', text: 'Hello there.' }])
    // 1,000 × $4 + 2,000 × $5 + 10,000 × $0.20 + 500 × $20, per million.
    expect(answer.cost).toBeCloseTo(0.026)
    expect(sent!.url).toContain('/api.anthropic.com/v1/messages')
    expect(sent!.body).toMatchObject({ model: 'claude-opus-5-6', system: 'Be brief.', stream: true, output_config: { effort: 'medium' }, cache_control: { type: 'ephemeral' }, fallbacks: 'default' })
    // Anthropic answers a page only if it says that it knows what it does with a key.
    expect(sent!.headers).toMatchObject({ authorization: 'Bearer test', 'anthropic-dangerous-direct-browser-access': 'true', 'anthropic-beta': expect.stringContaining('server-side-fallback-2026-07-01') })
  })

  test('problems are explained, and a wrong key leads to the setup', async () => {
    const error = (message: string) => ({ type: 'error', error: { type: 'some_error', message } })
    await open(refuse(401, error('invalid x-api-key')))
    await expect(ask(question)).rejects.toMatchObject({ message: 'Claude does not accept this key.', setup: 'claude' })
    await open(refuse(401, error('CORS requests are not allowed for this Organization.')))
    await expect(ask(question)).rejects.toMatchObject({ message: 'CORS requests are not allowed for this Organization.', setup: 'claude' })
    await open(refuse(529, error('Overloaded')))
    await expect(ask(question)).rejects.toMatchObject({ message: 'Claude has too much to do at the moment.', setup: undefined })
    await open(refuse(400, error('Your credit balance is too low to access the Anthropic API.')))
    await expect(ask(question)).rejects.toMatchObject({ message: 'Your credit balance is too low to access the Anthropic API.', setup: undefined })
  })

  test('a refused, cut off or broken answer is not treated as an answer', async () => {
    const outcomes: Record<string, string> = { refusal: 'Claude declined to answer this.', max_tokens: 'The answer was cut off.', schema_enforcement_failed: 'The answer was cut off.' }
    for (const [reason, message] of Object.entries(outcomes)) {
      await open((_, res) => write(res, [{ type: 'text', text: 'Half an ans' }], reason))
      await expect(ask(question)).rejects.toThrow(message)
    }
    await open((_, res) => {
      events(res)(begin)
      setTimeout(() => res.destroy(), 20)
    })
    await expect(ask(question)).rejects.toThrow('No answer from Claude: ')
    await open((_, res) => {
      const send = events(res)
      send(begin)
      send({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } })
      res.end()
    })
    await expect(ask(question)).rejects.toThrow('Claude has too much to do at the moment.')
  })

  test('after a change of model, the thinking before it is not sent back', () => {
    const [text, swap] = [{ type: 'text', text: 'a' }, { type: 'fallback' }]
    const kept = (...content: object[]) => replayable(content as Parameters<typeof replayable>[0])
    expect(kept(thinking, text)).toEqual([thinking, text])
    expect(kept(thinking, text, swap, thinking, text)).toEqual([text, swap, thinking, text])
  })
})

describe.each([
  { provider: 'gemini', name: 'Gemini', url: '/generativelanguage.googleapis.com/v1beta/openai/chat/completions', role: 'system', cost: 0.00975 },
  { provider: 'openrouter', name: 'OpenRouter', url: '/openrouter.ai/api/v1/chat/completions', role: 'system', cost: 0 },
  { provider: 'openai', name: 'OpenAI', url: '/api.openai.com/v1/chat/completions', role: 'developer', cost: 0.013 },
  { provider: 'grok', name: 'Grok', url: '/api.grok.com/v1/chat/completions', role: 'system', cost: 0.014 },
] as const)('$name', ({ provider, name, url, role, cost }) => {
  const { model } = PROVIDERS[provider]
  const start = (service: RequestListener) => open(service, { keys: { [provider]: 'test' } })
  // 1,000 new tokens, 2,000 written to the cache, 10,000 read from it, and 500 of output, 200 of them thinking.
  const usage = { prompt_tokens: 13_000, completion_tokens: 300, total_tokens: 13_500, prompt_tokens_details: { cached_tokens: 10_000, cache_write_tokens: 2000 } }

  function write(res: Reply, deltas: object[], finish_reason: string | null = 'stop') {
    const send = events(res)
    for (const delta of [{ role: 'assistant', content: '' }, ...deltas]) send({ choices: [{ index: 0, delta, finish_reason: null }] })
    send({ choices: [{ index: 0, delta: {}, finish_reason }] })
    send({ choices: [], usage })
    res.end('data: [DONE]\n\n')
  }

  test('gets the conversation as text, and answers while it writes', async () => {
    let sent: { url?: string; headers: Record<string, unknown>; body: unknown } | undefined
    await start(async (req, res) => {
      sent = { url: req.url, headers: req.headers, body: await json(req) }
      write(res, [{ content: 'Hello' }, { content: ' there.' }])
    })
    const messages = [opening({ topic: 'React', code: '', minutes: 30 }, '')[0]!, { role: 'assistant', content: [thinking, { type: 'text', text: 'What is a key?' }] } as Message, { role: 'user', content: [{ type: 'text', text: 'Identity.' }, { type: 'text', text: '<clock>1 of 30 minutes</clock>' }] } as Message]
    const seen: string[] = []
    const answer = await ask({ ...question, messages }, (text) => seen.push(text))
    expect(seen).toEqual(['Hello', 'Hello there.'])
    expect(answer).toMatchObject({ text: 'Hello there.', content: [{ type: 'text', text: 'Hello there.' }] })
    expect(answer.cost).toBeCloseTo(cost, 8)
    expect(sent!.url).toBe(url)
    expect(sent!.headers).toMatchObject({ authorization: 'Bearer test' })
    // The library would describe itself, too, and Google refuses a page that sends such headers.
    expect(Object.keys(sent!.headers).filter((name) => /cookie|^x-/.test(name))).toEqual([])
    expect(sent!.body).toEqual({
      model,
      messages: [
        { role, content: 'Be brief.' },
        { role: 'user', content: 'The candidate has joined the call.\n\n<clock>0 of 30 minutes</clock>' },
        { role: 'assistant', content: 'What is a key?' },
        { role: 'user', content: 'Identity.\n\n<clock>1 of 30 minutes</clock>' },
      ],
      reasoning_effort: 'medium',
      stream: true,
      stream_options: { include_usage: true },
    })
  })

  test('sees a drawing by hand', async () => {
    let sent: { messages: unknown[] } | undefined
    await start(async (req, res) => {
      sent = (await json(req)) as typeof sent
      write(res, [{ content: 'I see.' }])
    })
    const [, turn] = withTurn({ topic: 'System design', code: '', minutes: 30, sketch: 'cGljdHVyZQ==', board: [{ id: 'k3Jd9', type: 'freedraw', x: 1, y: 2, width: 3, height: 4 }], messages: opening({ topic: 'System design', code: '', minutes: 30 }, 'Hello.') } as unknown as Interview, 'Like this.', 0).slice(1)
    await ask({ ...question, messages: [turn!] })
    expect(sent!.messages[1]).toEqual({
      role: 'user',
      content: [
        { type: 'text', text: 'Like this.\n\n<board>\nk3Jd sketch at 1,2 size 3x4\n</board>\n\n<clock>0 of 30 minutes</clock>' },
        { type: 'image_url', image_url: { url: 'data:image/png;base64,cGljdHVyZQ==' } },
      ],
    })
  })

  test('writes the report in the shape of the schema', async () => {
    let sent: { response_format: unknown; provider?: unknown } | undefined
    await start(async (req, res) => {
      sent = (await json(req)) as typeof sent
      write(res, [{ content: '{"verdict":' }, { content: '"Pass"}' }])
    })
    const report: Question = { ...question, task: 'report', schema: reportSchema }
    expect(JSON.parse((await ask(report)).text)).toEqual({ verdict: 'Pass' })
    expect(sent!.response_format).toEqual({ type: 'json_schema', json_schema: { name: 'report', strict: true, schema: reportSchema } })
    // Not every free model can follow a schema.
    expect(sent!.provider).toEqual(provider === 'openrouter' ? { require_parameters: true } : undefined)
    await start((_, res) => write(res, [{ content: '{"verdict":' }]))
    await expect(ask(report)).rejects.toThrow('The answer was cut off.')
    await start((_, res) => write(res, [{ content: '{"verdict": Pass}' }]))
    await expect(ask(report)).rejects.toThrow(`No answer from ${name}: `)
    // Some free models talk around it.
    await start((_, res) => write(res, [{ content: 'Here it is:\n```json\n{"verdict":"Pass"}\n```' }]))
    expect((await ask(report)).text).toBe('{"verdict":"Pass"}')
    await expect(ask({ ...report, check: readReport })).rejects.toThrow('The report is not complete.')
  })

  test('a refused, cut off or broken answer is not treated as an answer', async () => {
    const outcomes: [object[], string | null, string][] = [
      [[{ content: 'Half' }], 'content_filter', `${name} declined to answer this.`],
      [[{ refusal: 'I cannot help with that.' }], 'stop', `${name} declined to answer this.`],
      [[{ content: 'Half' }], 'length', 'The answer was cut off.'],
      [[{ content: 'Half' }], null, 'The answer was cut off.'],
      [[], 'stop', 'The answer was cut off.'],
    ]
    for (const [deltas, reason, message] of outcomes) {
      await start((_, res) => write(res, deltas, reason))
      await expect(ask(question)).rejects.toThrow(message)
    }
    await start((_, res) => {
      events(res)({ choices: [{ index: 0, delta: { content: 'Half' }, finish_reason: null }] })
      setTimeout(() => res.destroy(), 20)
    })
    await expect(ask(question)).rejects.toThrow(`No answer from ${name}: `)
    await start((_, res) => {
      events(res)({ error: { message: 'The model is overloaded.', code: 'server_is_overloaded' } })
      res.end()
    })
    await expect(ask(question)).rejects.toThrow(`${name} has too much to do at the moment.`)
  })
})

describe('who answers', () => {
  const say = (res: Reply, text: string) => {
    events(res)({ choices: [{ index: 0, delta: { content: text }, finish_reason: 'stop' }] })
    res.end('data: [DONE]\n\n')
  }

  test('Groq cannot stream a report, and cannot see a drawing', async () => {
    const sent: Record<string, unknown>[] = []
    await open(async (req, res) => {
      const body = (await json(req)) as Record<string, unknown>
      sent.push(body)
      if (body.stream) return say(res, 'I see.')
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: '{"verdict":"Pass"}' }, finish_reason: 'stop' }] }))
    }, { keys: { groq: 'test' } })
    const seen: string[] = []
    const report = await ask({ ...question, task: 'report', schema: reportSchema }, (text) => seen.push(text))
    expect([report.text, seen]).toEqual(['{"verdict":"Pass"}', ['{"verdict":"Pass"}']])
    const picture = { type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/png' as const, data: 'cGljdHVyZQ==' } }
    await ask({ ...question, messages: [{ role: 'user', content: [picture, { type: 'text', text: 'Like this.' }] }] })
    expect(sent[1]!.messages).toEqual([{ role: 'system', content: 'Be brief.' }, { role: 'user', content: 'Like this.' }])
  })

  test('without an AI of your own, this site answers short questions', async () => {
    const asked: string[] = []
    const site = async (me: Partial<Me>) => {
      await open(() => {}, { keys: {}, me })
      const real = fetch
      vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
        if (!address.includes('/relay/free/')) return real(address, init)
        asked.push(address.slice(address.indexOf('/api')))
        // Cloudflare writes in one of these two ways. It depends on the model.
        const piece = asked.length % 2 ? '{"choices":[{"index":0,"delta":{"content":"Think of the cache."},"finish_reason":"stop"}]}' : '{"response":"Think of the cache."}'
        return new Response(`data: ${piece}\n\ndata: [DONE]\n\n`, { headers: { 'content-type': 'text/event-stream' } })
      })
    }
    const person = { id: 'me', name: 'Me' }
    await site({ person, free: 3 })
    for (const task of ['tutor', 'review', 'feedback'] as const) expect(await ask({ ...question, task })).toMatchObject({ text: 'Think of the cache.', cost: 0 })
    expect(asked).toEqual(Array(3).fill('/api/ai/relay/free/chat/completions'))
    // An interview is far too long for it.
    for (const task of ['interview', 'look', 'report'] as const) await expect(ask({ ...question, task })).rejects.toMatchObject({ setup: 'openrouter' })
    await site({ person, free: 0 })
    await expect(ask({ ...question, task: 'tutor' })).rejects.toMatchObject({ message: 'Your free answers for today are used up.', setup: 'openrouter' })
    // Without a login, there are none, but the page can say how many there would be.
    await site({ free: 10 })
    await expect(ask({ ...question, task: 'tutor' })).rejects.toMatchObject({ message: 'No AI is connected yet.' })
    expect(asked).toHaveLength(3)
  })

  test('the free call goes to the AI of this site, which gets the schema of the report to read', async () => {
    const sent: { address: string; body: { messages: { role: string; content: string }[] } }[] = []
    await open(() => {}, { keys: {}, me: { person: { id: 'me', name: 'Me' }, call: 'free' } })
    const real = fetch
    vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
      if (!address.includes('/relay/call/')) return real(address, init)
      sent.push({ address: address.slice(address.indexOf('/api')), body: JSON.parse(String(init!.body)) })
      return new Response('data: {"response":"Sure: {\\"verdict\\":\\"Pass\\"}"}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } })
    })
    const call = { ...question, call: true }
    expect(await ask(call)).toMatchObject({ text: 'Sure: {"verdict":"Pass"}', cost: 0 })
    expect((await ask({ ...call, task: 'report', schema: reportSchema })).text).toBe('{"verdict":"Pass"}')
    expect(sent.map(({ address }) => address)).toEqual(Array(2).fill('/api/ai/relay/call/chat/completions'))
    expect(sent.map(({ body }) => body.messages[0]!.content.includes(JSON.stringify(reportSchema)))).toEqual([false, true])
  })

  test('the one in use answers everything, until you switch or disconnect it', async () => {
    let asked: string[] = []
    await open((req, res) => (asked.push(req.url!.split('/')[1]!), say(res, 'Hello.')), { keys: { openai: 'test', grok: 'test', groq: 'test' }, me: { person: { id: 'me', name: 'Me' }, free: 3, call: 'free' } })
    const askAll = async () => {
      asked = []
      // Whoever has an AI needs neither the free answers nor the free call of this site.
      for (const more of [{}, { task: 'tutor' }, { call: true }] as const) await ask({ ...question, ...more })
      return [...new Set(asked)]
    }
    expect(await askAll()).toEqual(['api.openai.com'])
    switchTo('groq')
    expect(await askAll()).toEqual(['api.groq.com'])
    // It stays like this, also after you load the page again.
    expect((await refresh()).services).toEqual(['groq', 'openai', 'grok'])
    disconnect('openai')
    expect(await askAll()).toEqual(['api.groq.com'])
    disconnect('groq')
    expect(await askAll()).toEqual(['api.grok.com'])
    expect(withKey()).toEqual(['grok'])
  })
})

describe('the backups of Gemini', () => {
  const [best, second, third, last] = ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'] as const
  const chunk = (res: Reply, content: string, finish_reason?: string) => res.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content }, finish_reason }] })}\n\n`)
  const say = (res: Reply, content: string) => void chunk(res.writeHead(200, { 'content-type': 'text/event-stream' }), content)
  const finish = (res: Reply) => (chunk(res, '', 'stop'), void res.end())
  const answers = (res: Reply) => (say(res, 'Hello.'), finish(res))
  const fails = (status: number) => (res: Reply) => refuse(status, [{ error: { code: status, message: 'Not now.' } }])(undefined!, res)
  const silent = () => {}

  // The app remembers for a while who answered, so every test gets an hour of its own.
  let hour = 0
  const real = setTimeout
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'Date'], now: Date.UTC(2020, 0, 1, hour++) }))
  afterEach(() => void vi.useRealTimers())
  const arrive = () => new Promise((done) => real(done, 40))
  /** Moves the time. Before and after that, everything arrives that is on its way. */
  const pass = async (ms: number) => {
    await arrive()
    vi.advanceTimersByTime(ms)
    await arrive()
  }

  /** Every model does what it is told. `asked` has the models in the order of the requests, and `left` those whose request was stopped. */
  async function models(behaviour: Record<string, (res: Reply) => void>) {
    const asked: string[] = []
    const left: string[] = []
    const replies: Record<string, Reply> = {}
    await open(async (req, res) => {
      const { model } = (await json(req)) as { model: string }
      res.on('close', () => res.writableFinished || left.push(model))
      asked.push(model)
      replies[model] = res
      behaviour[model]!(res)
    }, { keys: { gemini: 'test' } })
    return { asked, left, res: replies }
  }

  test('an overloaded model is not asked twice, the next one answers at once', async () => {
    const { asked } = await models({ [best]: fails(503), [second]: fails(429), [third]: fails(503), [last]: answers })
    expect(await ask(question)).toMatchObject({ text: 'Hello.', model: last })
    expect(asked).toEqual([best, second, third, last])
  })

  test.each([[second, best], [best, second]])('after five silent seconds the next one is asked, too: %s speaks first and answers alone', async (fastest, other) => {
    const { asked, left, res } = await models({ [best]: silent, [second]: silent })
    const seen: string[] = []
    const reply = ask(question, (text) => seen.push(text))
    await pass(4900)
    expect(asked).toEqual([best])
    await pass(100)
    expect(asked).toEqual([best, second])
    say(res[fastest]!, 'Hello.')
    await arrive()
    expect(left).toEqual([other])
    await pass(60_000)
    finish(res[fastest]!)
    expect((await reply).text).toBe('Hello.')
    expect(seen).toEqual(['Hello.'])
    expect(asked).toEqual([best, second])
  })

  test('a look asks only the simplest one, so that the free requests of the others last longer', async () => {
    const { asked } = await models({ [last]: fails(429) })
    await expect(ask({ ...question, task: 'look' })).rejects.toThrow('Your key has reached a limit of Gemini.')
    expect(asked).toEqual([last])
  })

  test('who answered is asked first for a quarter of an hour, and then the best one gets another try', async () => {
    const { asked } = await models({ [best]: fails(503), [second]: fails(503), [third]: answers })
    const order = async (question: Question) => {
      await ask(question)
      return asked.splice(0)
    }
    expect(await order(question)).toEqual([best, second, third])
    await pass(14 * 60_000)
    expect(await order(question)).toEqual([third])
    // The report always starts with the best one, because nobody is on the phone.
    expect(await order({ ...question, task: 'review' })).toEqual([best, second, third])
    await pass(15 * 60_000)
    expect(await order(question)).toEqual([best, second, third])
  })

  test('if the stand-in is silent, too, the best one can take over again', async () => {
    const behaviour: Record<string, (res: Reply) => void> = { [best]: fails(503), [second]: answers, [third]: silent }
    const { asked } = await models(behaviour)
    await ask(question)
    Object.assign(behaviour, { [best]: answers, [second]: silent })
    const reply = ask(question)
    await pass(5000)
    await reply
    await ask(question)
    expect(asked).toEqual([best, second, second, best, best])
  })

  test('the report gets more time, because the model thinks longer', async () => {
    const { asked, res } = await models({ [best]: silent, [second]: silent })
    const reply = ask({ ...question, task: 'report', schema: reportSchema })
    await pass(39_000)
    expect(asked).toEqual([best])
    say(res[best]!, '{}')
    finish(res[best]!)
    expect((await reply).text).toBe('{}')
  })

  test.each([
    { when: 'one of them is only overloaded', codes: [429, 429, 503, 429], says: 'Gemini has too much to do at the moment.' },
    { when: 'the limits of all are reached', codes: [429, 429, 429, 429], says: 'Your key has reached a limit of Gemini.' },
  ])('if nobody can answer and $when, you read that', async ({ codes, says }) => {
    const all = [best, second, third, last]
    const { asked } = await models(Object.fromEntries(all.map((model, i) => [model, fails(codes[i]!)])))
    await expect(ask(question)).rejects.toThrow(says)
    expect(asked).toEqual(all)
  })

  test('an answer that breaks off is not continued by another model', async () => {
    const { asked } = await models({ [best]: (res) => (say(res, 'Half'), void real(() => res.destroy(), 20)) })
    await expect(ask(question)).rejects.toThrow('No answer from Gemini: ')
    expect(asked).toEqual([best])
  })

  test('who leaves the page does not reach the next model', async () => {
    const { asked, left } = await models({ [best]: silent, [second]: silent })
    const leaving = new AbortController()
    const reply = ask(question, undefined, leaving.signal)
    await pass(1000)
    leaving.abort()
    await expect(reply).rejects.toThrow()
    await pass(60_000)
    expect([asked, left]).toEqual([[best], [best]])
  })
})

describe('your key', () => {
  const hello: RequestListener = (_, res) => {
    events(res)({ choices: [{ index: 0, delta: { content: 'Hello.' }, finish_reason: 'stop' }] })
    res.end('data: [DONE]\n\n')
  }

  test('goes from this browser straight to its own service, and never to this site', async () => {
    const sent: { url?: string; headers: string }[] = []
    const listen: RequestListener = (req, res) => (sent.push({ url: req.url, headers: JSON.stringify(req.headers) }), hello(req, res))
    // The one in the browser counts, also on your own computer.
    const ours = await open(listen, { keys: { groq: 'key-for-groq', grok: 'key-for-grok' }, home: { groq: 'key-at-home' } })
    for (const provider of ['groq', 'grok'] as const) {
      switchTo(provider)
      expect(await ask(question)).toMatchObject({ text: 'Hello.' })
    }
    expect(sent.map(({ url }) => url)).toEqual(['/api.groq.com/openai/v1/chat/completions', '/api.grok.com/v1/chat/completions'])
    expect(sent.map(({ headers }) => headers.match(/key-\w+-\w+/g))).toEqual([['key-for-groq'], ['key-for-grok']])
    // Which keys there are at home, and nothing else.
    expect(ours).toEqual(['GET /api/ai/local'])
  })

  test('can be removed, and then nobody is asked', async () => {
    const service = vi.fn(hello)
    await open(service, { keys: { groq: 'one', grok: 'two' } })
    forgetKey('groq')
    expect([withKey(), keyOf('groq'), keyOf('grok')]).toEqual([['grok'], undefined, 'two'])
    // As if another tab had done it, so this one does not know yet.
    await expect(ask(question)).rejects.toMatchObject({ message: 'Groq is not connected in this browser.', setup: 'groq' })
    switchTo('grok')
    forgetKeys()
    await refresh()
    await expect(ask(question)).rejects.toThrow('No AI is connected yet.')
    expect([withKey(), localStorage.getItem('ai-keys'), localStorage.getItem('ai')]).toEqual([[], null, null])
    expect(service).not.toHaveBeenCalled()
  })

  test('comes from OpenRouter after a login there, and only to who has begun it', async () => {
    const exchange = vi.fn<(body: Record<string, string>) => object>(() => ({ key: 'from-openrouter', user_id: 'somebody' }))
    const ours = await open(async (req, res) => {
      expect(`${req.method} ${req.url}`).toBe('POST /openrouter.ai/api/v1/auth/keys')
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(exchange((await json(req)) as Record<string, string>)))
    }, { keys: { groq: 'one' } })
    vi.stubGlobal('sessionStorage', storage())
    const leave = async () => {
      Object.assign(location, { pathname: '/interview', search: '?round=React' })
      await toOpenRouter()
      return new URL(location.href).searchParams
    }
    const away = await leave()
    expect(away.get('callback_url')).toBe(`${location.origin}/connect`)
    expect(await fromOpenRouter(new URLSearchParams({ code: 'once', state: away.get('state')! }))).toBe('/interview?round=React')
    // Only this browser knows the secret behind the fingerprint, so a stolen code is useless.
    const { code, code_verifier } = exchange.mock.calls[0]![0]
    expect([code, createHash('sha256').update(code_verifier!).digest('base64url')]).toEqual(['once', away.get('code_challenge')])
    expect([withKey(), keyOf('openrouter')]).toEqual([['groq', 'openrouter'], 'from-openrouter'])
    // Whoever connects an AI wants to use it.
    expect((await account()).services).toEqual(['openrouter', 'groq'])
    expect(ours).not.toContainEqual(expect.stringContaining('POST'))

    // The same answer again, one that nobody asked for, and somebody who said no.
    forgetKey('openrouter')
    await expect(fromOpenRouter(new URLSearchParams({ code: 'once', state: away.get('state')! }))).rejects.toThrow('did not confirm')
    await leave()
    await expect(fromOpenRouter(new URLSearchParams({ code: 'foreign', state: 'invented' }))).rejects.toThrow('did not confirm')
    expect(exchange).toHaveBeenCalledTimes(1)
    exchange.mockReturnValue({ error: { message: 'Invalid code' } })
    const again = await leave()
    await expect(fromOpenRouter(new URLSearchParams({ code: 'old', state: again.get('state')! }))).rejects.toThrow('Please try once more.')
    expect(withKey()).toEqual(['groq'])
  })
})

describe('the keys in .env.local', () => {
  const home = { claude: 'key-at-home', openai: 'key-at-home' }

  test('work without connecting anything, and the browser never sees one', async () => {
    let headers: Record<string, unknown> = {}
    const ours = await open((req, res) => {
      headers = req.headers
      events(res)({ choices: [{ index: 0, delta: { content: 'Hello.' }, finish_reason: 'stop' }] })
      res.end('data: [DONE]\n\n')
    }, { keys: {}, home })
    switchTo('openai')
    expect((await ask(question)).text).toBe('Hello.')
    expect(ours).toEqual(['GET /api/ai/local', 'POST /api/ai/relay/openai/chat/completions'])
    expect(await (await fetch('/api/ai/local')).json()).toEqual(['claude', 'openai'])
    expect(headers).toMatchObject({ authorization: 'Bearer key-at-home' })
    // The relay passes on only what the service needs.
    expect(Object.keys(headers).filter((name) => /cookie|origin|referer|^x-/.test(name))).toEqual([])
  })

  test('only the app itself may use them', async () => {
    const service = vi.fn<RequestListener>((_, res) => void res.end('{}'))
    for (const origin of ['https://evil.example', 'http://preview1.localhost:5173', 'http://localhost:1', 'null']) {
      await open(service, { origin, keys: {}, home })
      const answer = await fetch('/api/ai/relay/claude/v1/messages', { method: 'POST', body: '{}' })
      expect([answer.status, await answer.json()]).toEqual([403, { error: { message: 'Only this site may ask.', gym: 403 } }])
      // It does not even tell which keys there are.
      await expect(ask(question)).rejects.toThrow('No AI is connected yet.')
    }
    expect(service).not.toHaveBeenCalled()
  })

  test('go only to a short list of addresses', async () => {
    const service = vi.fn<RequestListener>((_, res) => void res.end('{}'))
    await open(service, { keys: {}, home })
    const get = async (path: string) => (await fetch(`/api/ai/relay/${path}`)).status
    for (const path of ['openai/files', 'openai/models/x/../../files', 'claude/v1/files', 'openai//evil.example/chat/completions', 'nothing/models/x', 'constructor/models/x']) expect(await get(path), path).toBe(404)
    expect(await get('grok/models/x')).toBe(412)
    expect(service).not.toHaveBeenCalled()
    expect(await get('openai/models/x')).toBe(200)
  })
})

describe('what a service says', () => {
  test('every service tells whether its key works', async () => {
    const results: Partial<Record<Provider, Connection>> = {}
    const lookUp = () => check((provider, connection) => (results[provider] = connection))
    const asked: string[] = []
    const all = Object.fromEntries(providers.map((provider) => [provider, 'test'])) as Keys
    await open((req, res) => {
      asked.push(`${req.method} ${req.url}`)
      if (req.url!.includes('openai.com')) return refuse(401, { error: { message: 'Incorrect API key provided: test.', code: 'invalid_api_key' } })(req, res)
      res.writeHead(200, { 'content-type': 'application/json' }).end('{}')
    }, { keys: { ...all, gemini: undefined } })
    await lookUp()
    expect(results).toMatchObject({
      claude: 'ready', groq: 'ready', openrouter: 'ready', grok: 'ready',
      gemini: { message: 'Gemini is not connected yet.', setup: 'gemini' },
      openai: { message: 'OpenAI does not accept this key.', setup: 'openai' },
    })
    expect(asked.toSorted()).toEqual([
      'GET /api.anthropic.com/v1/models/claude-opus-5-6',
      'GET /api.grok.com/v1/models/grok-4.7',
      'GET /api.groq.com/openai/v1/models',
      'GET /api.openai.com/v1/models/gpt-6.2-sol',
      // Both kinds of keys that you can have at OpenRouter answer here.
      'GET /openrouter.ai/api/v1/key',
    ])
  })

  test('Google explains its errors differently', async () => {
    // Recorded in December 2026, with made-up keys: a list for questions, an object for the status.
    const wrong = { error: { code: 400, message: 'Please pass a valid API key', status: 'INVALID_ARGUMENT' } }
    const errors: [number, unknown, object][] = [
      [400, [wrong], { message: 'Gemini does not accept this key.', setup: 'gemini' }],
      [400, wrong, { message: 'Gemini does not accept this key.', setup: 'gemini' }],
      [400, [{ error: { code: 400, message: 'Invalid Auth key.', status: 'INVALID_ARGUMENT' } }], { message: 'Gemini does not accept this key.', setup: 'gemini' }],
      [400, [{ error: { code: 400, message: 'The schema is too complex.' } }], { message: 'The schema is too complex.', setup: undefined }],
      [403, [{ error: { code: 403, message: 'Your API key was reported as leaked. Please use another API key.' } }], { message: 'Your API key was reported as leaked. Please use another API key.', setup: undefined }],
      [429, [{ error: { code: 429, message: 'You exceeded your current quota.', status: 'RESOURCE_EXHAUSTED' } }], { message: expect.stringContaining('Your key has reached a limit of Gemini.'), setup: undefined }],
      [503, [{ error: { code: 503, message: 'Unavailable.' } }], { message: 'Gemini has too much to do at the moment.', setup: undefined }],
    ]
    for (const [status, body, problem] of errors) {
      await open(refuse(status, body), { keys: { gemini: 'test' } })
      await expect(ask(question)).rejects.toMatchObject(problem)
    }
  })

  test('OpenAI says it when the credit is used up', async () => {
    await open(refuse(429, { error: { message: 'You have no credit left.', type: 'insufficient_quota', code: 'credit_balance_exhausted' } }), { keys: { openai: 'test' } })
    await expect(ask(question)).rejects.toMatchObject({ message: 'You have no credit left.', setup: undefined })
  })

  test('xAI answers a wrong key with a text', async () => {
    await open(refuse(400, { code: 'Client specified an invalid argument', error: 'Incorrect API key provided: te***st. You can obtain an API key from https://console.x.ai.' }), { keys: { grok: 'test' } })
    await expect(ask(question)).rejects.toMatchObject({ message: 'Grok does not accept this key.', setup: 'grok' })
  })

  test.each(['claude', 'gemini', 'openai'] as const)('leaving the page also stops the request to %s', async (provider) => {
    let close = () => {}
    const closed = new Promise<void>((done) => (close = done))
    await open((_, res) => {
      res.on('close', close)
      events(res)(provider === 'claude' ? { type: 'ping' } : { choices: [{ index: 0, delta: { content: 'Hel' }, finish_reason: null }] })
    }, { keys: { [provider]: 'test' } })
    const leaving = new AbortController()
    const answer = ask(question, undefined, leaving.signal)
    setTimeout(() => leaving.abort(), 50)
    await expect(answer).rejects.toThrow()
    await closed
  })
})

describe('voice', () => {
  const heard = (...results: string[]) => results.map((r) => ({ isFinal: r.startsWith('F:'), 0: { transcript: r.slice(2) } }))

  test('phrases that Chrome drops stay in the answer', () => {
    // Recorded in Chrome 159: the first phrase never becomes final, and the next one takes its place.
    const paper = writeDown('')
    paper.hear(heard('i:I would check'))
    paper.hear(heard('i:I would check what changes on every'))
    expect(paper.hear(heard('i:then'))).toBe('I would check what changes on every then')
    expect(paper.hear(heard('i:then I would measure it'))).toBe('I would check what changes on every then I would measure it')
  })

  test('corrections replace words, and nothing is written twice', () => {
    const paper = writeDown('Typed before.')
    paper.hear(heard('i:promise is going'))
    expect(paper.hear(heard('i:promises go into', 'i: the micro'))).toBe('Typed before. promises go into the micro')
    expect(paper.hear(heard('F:Promises go into the microtask queue.'))).toBe('Typed before. Promises go into the microtask queue.')
    expect(paper.hear(heard('F:Promises go into the microtask queue.', 'i: so they'))).toBe('Typed before. Promises go into the microtask queue. so they')
    // Chrome ends the session, and the next one starts with an empty list.
    paper.restart()
    expect(paper.hear(heard('i:run first'))).toBe('Typed before. Promises go into the microtask queue. so they run first')
  })

  test('a dropped phrase after a finished one keeps its place', () => {
    const paper = writeDown('')
    paper.hear(heard('F:One is done.', 'i: and this long phrase will be dropped'))
    expect(paper.hear(heard('F:One is done.', 'i: next'))).toBe('One is done. and this long phrase will be dropped next')
    expect(paper.hear(heard('F:One is done.', 'F: next one.'))).toBe('One is done. and this long phrase will be dropped next one.')
  })

  test('bells and robots are no voices', () => {
    const voices = ['Bells', 'Eddy (English (UK))', 'Grandma (English (US))', 'Zarvox', 'Rishi', 'Flora', 'Microsoft Neerja Online (Natural) - English (India)']
    expect(voices.filter(isHuman)).toEqual(voices.slice(4))
  })

  test('only complete sentences are read out loud', () => {
    expect(completeSentences('Okay. What does mem')).toBe('Okay.')
    expect(completeSentences('What does memo')).toBe('')
    expect(completeSentences('Is it 1.5 seconds? Why')).toBe('Is it 1.5 seconds?')
  })

  test('silence means that you are done, unless you clearly are not', () => {
    for (const done of ['I would memoize the row.', 'I would measure it first', 'It renders sixty times a second', 'That lets me skip the request', 'The others have to wait']) expect([done, patience(done, false)]).toEqual([done, 4])
    for (const open of ['I would memoize the row because', 'First the client and', 'Um', 'I put it in the', 'It depends, but...']) expect([open, patience(open, false)]).toEqual([open, 8])
    for (const asked of ['Good question. Let me think', 'let me just draw this first', 'Give me a second', 'Hold on', 'Okay, just a moment please']) expect([asked, patience(asked, false)]).toEqual([asked, 20])
    expect(patience('I would measure it first', true)).toBe(8)
    expect(patience('Let me think about it. I would measure first.', false)).toBe(4)
  })
})

test('answers are read even if they do not follow the format', () => {
  expect(parseAnswer('## The **idea**\nTwo things:\n* one\n  - two\n\n1) first\n2) second\n```tsx run\nexport default 1\n```\nDone')).toEqual([
    '**The idea**',
    'Two things:',
    { list: ['one', 'two'] },
    { list: ['first', 'second'], ordered: true },
    { run: 'export default 1', file: 'App.tsx' },
    'Done',
  ])
  // Half a code block, while the answer is still arriving. The text in it stays as it is.
  expect(parseAnswer('Look:\n```js\n# not a title\n* not a list')).toEqual(['Look:', { code: '# not a title\n* not a list' }])
})
