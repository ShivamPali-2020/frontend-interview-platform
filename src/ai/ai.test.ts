import Anthropic from '@anthropic-ai/sdk'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { json } from 'node:stream/consumers'
import { afterEach, describe, expect, test, vi } from 'vitest'
import type { Interview } from '../db'
import { parseAnswer } from '../learn/teaching'
import { ask, checkClaude, replayable } from './ask'
import type { Question } from './config'
import { editorOf, interviewer, material, opening, reportQuestion, reportSchema, spoken, turns, withAnswer, type Report, type Setup } from './interview'
import { relay } from './server.ts'
import { completeSentences, writeDown } from './voice'

const servers: Server[] = []
const listen = (handler: RequestListener) =>
  new Promise<string>((done) => {
    const server = createServer(handler).listen(0, 'localhost', () => done(`http://localhost:${(server.address() as AddressInfo).port}`))
    servers.push(server)
  })
afterEach(() => {
  vi.unstubAllGlobals()
  for (const server of servers.splice(0)) server.closeAllConnections(), server.close()
})

/** The app, the relay and a pretend Claude API. The SDK in between is the real one. */
async function connect(api: RequestListener, origin?: string) {
  const baseURL = await listen(api)
  const app = await listen(relay(() => new Anthropic({ apiKey: 'test', baseURL, maxRetries: 0 })))
  const real = fetch
  vi.stubGlobal('fetch', (path: string, init: RequestInit) =>
    path.startsWith('/api/claude') ? real(app + (path.slice('/api/claude'.length) || '/'), { ...init, headers: { origin: origin ?? app } }) : real(path, init))
}

type Block = { type: string; text?: string; [key: string]: unknown }
const usage = { input_tokens: 1000, cache_creation_input_tokens: 2000, cache_read_input_tokens: 10_000, output_tokens: 0 }

/** Streams a message in the format of the API, with every text in two pieces. */
function stream(res: Parameters<RequestListener>[1], blocks: Block[], stop_reason = 'end_turn') {
  const send = (event: { type: string; [key: string]: unknown }) => res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  send({ type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, usage } })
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

const question: Question = { task: 'interview', system: 'Be brief.', messages: [{ role: 'user', content: 'Hi' }] }
const thinking = { type: 'thinking', thinking: '', signature: 'signed' }

describe('asking Claude', () => {
  test('the answer arrives while it is written, with all that the next question needs', async () => {
    let sent: { headers: Record<string, unknown>; body: Record<string, unknown> } | undefined
    await connect(async (req, res) => {
      sent = { headers: req.headers, body: (await json(req)) as Record<string, unknown> }
      stream(res, [thinking, { type: 'text', text: 'Hello there.' }])
    })
    const seen: string[] = []
    const answer = await ask(question, (text) => seen.push(text))
    expect(seen).toEqual(['Hello', 'Hello there.'])
    expect(answer.text).toBe('Hello there.')
    expect(answer.content).toMatchObject([thinking, { type: 'text', text: 'Hello there.' }])
    // 1,000 × $4 + 2,000 × $5 + 10,000 × $0.20 + 500 × $20, per million.
    expect(answer.cost).toBeCloseTo(0.026)
    expect(sent!.body).toMatchObject({ model: 'claude-opus-5-6', system: 'Be brief.', stream: true, output_config: { effort: 'medium' }, cache_control: { type: 'ephemeral' }, fallbacks: 'default' })
    expect(sent!.headers['anthropic-beta']).toContain('server-side-fallback-2026-07-01')
  })

  test('only the app itself may spend credit', async () => {
    const api = vi.fn<RequestListener>((_, res) => void res.end('{}'))
    for (const origin of ['https://evil.example', 'http://preview1.localhost:5173', 'http://localhost:1', 'null']) {
      await connect(api, origin)
      await expect(ask(question)).rejects.toThrow('Only the app may ask.')
      vi.unstubAllGlobals()
    }
    expect(api).not.toHaveBeenCalled()
  })

  test('problems are explained, and a wrong key leads to the setup', async () => {
    const refuse = (status: number, message: string): RequestListener => (_, res) => void res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ type: 'error', error: { type: 'some_error', message } }))
    await connect(refuse(401, 'invalid x-api-key'))
    await expect(checkClaude()).rejects.toMatchObject({ message: 'Claude does not accept this key.', setup: true })
    await expect(ask(question)).rejects.toMatchObject({ message: 'Claude does not accept this key.', setup: true })
    vi.unstubAllGlobals()
    await connect(refuse(529, 'Overloaded'))
    await expect(ask(question)).rejects.toMatchObject({ message: 'Claude has too much to do at the moment.', setup: false })
    vi.unstubAllGlobals()
    await connect(refuse(400, 'Your credit balance is too low to access the Anthropic API.'))
    await expect(ask(question)).rejects.toMatchObject({ message: 'Your credit balance is too low to access the Anthropic API.', setup: false })
  })

  test('a new key or sign-in counts at the next try, and then stays', async () => {
    const keys = ['wrong', 'right']
    const baseURL = await listen((req, res) => void res.writeHead(req.headers.authorization === 'Bearer right' ? 200 : 401).end('{}'))
    const app = await listen(relay(() => new Anthropic({ apiKey: keys.shift()!, baseURL, maxRetries: 0 })))
    const status = async () => (await fetch(`${app}/status`, { method: 'POST', headers: { origin: app } })).status
    expect([await status(), await status(), await status()]).toEqual([401, 200, 200])
  })

  test('a refused, cut off or broken answer is not treated as an answer', async () => {
    const outcomes: Record<string, string> = { refusal: 'Claude declined to answer this.', max_tokens: 'The answer was cut off.', schema_enforcement_failed: 'The answer was cut off.' }
    for (const [reason, message] of Object.entries(outcomes)) {
      await connect((_, res) => stream(res, [{ type: 'text', text: 'Half an ans' }], reason))
      await expect(ask(question)).rejects.toThrow(message)
      vi.unstubAllGlobals()
    }
    await connect((_, res) => {
      res.writeHead(200, { 'content-type': 'text/event-stream' })
      res.write(`event: message_start\ndata: ${JSON.stringify({ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', content: [], usage } })}\n\n`)
      setTimeout(() => res.destroy(), 20)
    })
    await expect(ask(question)).rejects.toThrow('The connection to Claude broke off.')
  })

  test('leaving the page also stops the request to the API', async () => {
    let close = () => {}
    const closed = new Promise<void>((done) => (close = done))
    await connect((_, res) => {
      res.on('close', close)
      res.writeHead(200, { 'content-type': 'text/event-stream' })
      res.write(`event: message_start\ndata: ${JSON.stringify({ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', content: [], usage } })}\n\n`)
    })
    const leaving = new AbortController()
    const answer = ask(question, undefined, leaving.signal)
    setTimeout(() => leaving.abort(), 50)
    await expect(answer).rejects.toThrow()
    await closed
  })

  test('after a change of model, the thinking before it is not sent back', () => {
    const [text, swap] = [{ type: 'text', text: 'a' }, { type: 'fallback' }]
    const kept = (...content: object[]) => replayable(content as Parameters<typeof replayable>[0])
    expect(kept(thinking, text)).toEqual([thinking, text])
    expect(kept(thinking, text, swap, thinking, text)).toEqual([text, swap, thinking, text])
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

  test('only complete sentences are read out loud', () => {
    expect(completeSentences('Okay. What does mem')).toBe('Okay.')
    expect(completeSentences('What does memo')).toBe('')
    expect(completeSentences('Is it 1.5 seconds? Why')).toBe('Is it 1.5 seconds?')
  })
})

describe('interview', () => {
  const setup: Setup = { topic: 'React', level: 'Senior', minutes: 30, byVoice: true, accent: 'en-US' }
  const interview = (changes: Partial<Interview> = {}): Interview => ({ ...setup, id: 1, startedAt: 0, used: 0, system: '', messages: [opening(30), { role: 'assistant', content: [thinking as never, { type: 'text', text: 'What is a key?' }] }], code: '', cost: 0, ...changes })

  test('answers carry the clock, and the editor only when it changed', () => {
    let call = interview({ code: 'const a = 1' })
    call = interview({ code: call.code, messages: withAnswer(call, ' Identity. ', 12 * 60_000) })
    expect(call.messages.at(-1)).toEqual({ role: 'user', content: [{ type: 'text', text: 'Identity.' }, { type: 'text', text: '<editor>\nconst a = 1\n</editor>' }, { type: 'text', text: '<clock>12 of 30 minutes</clock>' }] })
    const next = withAnswer(call, 'More.', 31 * 60_000).at(-1)!
    expect(next.content).toEqual([{ type: 'text', text: 'More.' }, { type: 'text', text: '<clock>31 of 30 minutes. Time is up.</clock>' }])
    // An emptied editor is a change, too.
    expect(editorOf(withAnswer({ ...call, code: '' }, 'Gone.', 0).at(-1)!)).toBe('')
    expect(turns(call.messages)).toEqual([{ who: 'Interviewer', text: 'What is a key?', code: undefined }, { who: 'You', text: 'Identity.', code: 'const a = 1' }])
    expect(spoken(next)).toBe('More.')
  })

  test('earlier messages never change, because Claude refuses an edited conversation', () => {
    const before = interview({ code: 'x' })
    const copy = structuredClone(before.messages)
    expect(withAnswer(before, 'Answer', 5).slice(0, -1)).toEqual(copy)
  })

  test('the next interview knows what was asked and what was hard', () => {
    const report = { questions: [{ question: 'What is hydration?' }], missed: [{ concept: 'Stale closures' }] } as Report
    const prompt = interviewer(setup, [interview({ report }), interview({ topic: 'JavaScript', report: { questions: [{ question: 'What is a promise?' }], missed: [] } as unknown as Report })])
    expect(prompt).toContain('- What is hydration?')
    expect(prompt).toContain('- Stale closures')
    expect(prompt).not.toContain('What is a promise?')
    expect(interviewer(setup, [])).not.toContain('practised this topic before')
    for (const topic of ['JavaScript', 'React', 'System design'] as const) expect(interviewer({ ...setup, topic }, [])).not.toMatch(/undefined|\[object/)
  })

  test('the report sees the transcript without notes, and its schema is valid for the API', () => {
    const [message] = reportQuestion(interview({ messages: withAnswer(interview({ code: 'x()' }), 'It gives identity.', 0), used: 65_000 })).messages
    expect(message!.content).toContain('Interviewer: What is a key?\n\nCandidate: It gives identity.\n[Now in the editor]\nx()')
    expect(message!.content).toContain('Time: 1 of 30 minutes')
    expect(message!.content).not.toMatch(/<clock>|undefined/)
    expect(new Set(material.map((m) => m.path)).size).toBe(material.length)

    // Structured outputs need every property listed, and no others allowed.
    const visit = (node: unknown): void => {
      if (typeof node !== 'object' || node === null) return
      if ('properties' in node && 'required' in node) {
        expect(node).toMatchObject({ type: 'object', additionalProperties: false, required: Object.keys(node.properties as object) })
      }
      Object.values(node).forEach(visit)
    }
    visit(reportSchema)
  })
})

test('answers from Claude are read even if they do not follow the format', () => {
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
