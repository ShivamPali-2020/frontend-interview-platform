import Anthropic from '@anthropic-ai/sdk'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { json } from 'node:stream/consumers'
import OpenAI from 'openai'
import { loadEnv, type PreviewServer, type ViteDevServer } from 'vite'
import { PROVIDERS, providers, type Line, type Provider, type Question } from './config.ts'
import { claude, openai, type Service } from './services.ts'

class NoKey extends Error {}
/** An answer arrived, but it does not count. */
class NoAnswer extends Error {}

/** Passes questions from the app to Claude, Gemini or OpenAI. It runs in the dev server, so the browser never sees a key. */
export function ai() {
  const install = ({ config, middlewares }: ViteDevServer | PreviewServer) => {
    const env = loadEnv(config.mode, config.root, ['ANTHROPIC_', 'GEMINI_', 'OPENAI_'])
    const keyOf = (provider: Provider) => env[PROVIDERS[provider].key] || undefined
    middlewares.use('/api/ai', relay((provider) => connect(provider, keyOf(provider)), providers.find(keyOf) ?? 'claude'))
  }
  return { name: 'ai', configureServer: install, configurePreviewServer: install }
}

export function connect(provider: Provider, apiKey?: string): Service {
  const { model } = PROVIDERS[provider]
  // Without a key, the SDK looks for a sign-in of the `ant` command line tool.
  if (provider === 'claude') return claude(new Anthropic({ apiKey }), model)
  if (!apiKey) throw new NoKey()
  if (provider === 'openai') return openai(new OpenAI({ apiKey }), [model], 'developer')
  // `null`, or Google would get the OpenAI account that the SDK finds in the environment.
  return openai(new OpenAI({ apiKey, baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', organization: null, project: null }), [model, ...PROVIDERS.gemini.backups], 'system')
}

/** `connect` runs for every request, so a new sign-in counts at once. `first` answers if a question names no service. */
export function relay(connect: (provider: Provider) => Service, first: Provider) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    // Requests can cost money. Only the app may send one: no other website, and no practice code in the preview.
    const { host = '', origin } = req.headers
    if (req.method !== 'POST' || !/^localhost:\d+$/.test(host) || origin !== `http://${host}`) return void res.writeHead(403).end('Only the app may ask.')

    const send = (line: Line) => res.write(`${JSON.stringify(line)}\n`)
    // Leaving the page stops the answer, and with it the cost.
    const leaving = new AbortController()
    res.on('close', () => leaving.abort())
    const run = async (provider: Provider, work: (service: Service) => Promise<Line>) => {
      try {
        send(await work(connect(provider)))
      } catch (error) {
        send({ ...explain(error, provider), provider })
      }
    }

    const question = (await json(req).catch(() => ({}))) as Question
    if (req.url === '/status') {
      await Promise.all(providers.map((provider) => run(provider, async (service) => ({ provider, ready: await service.check().then(() => true) }))))
    } else {
      const provider = providers.find((p) => p === question.provider) ?? first
      const { name, price } = PROVIDERS[provider]
      await run(provider, async (service) => {
        const { text, content, model, end = '', tokens } = await service.ask(question, (text) => send({ text }), leaving.signal)
        if (['refusal', 'content_filter'].includes(end)) throw new NoAnswer(`${name} declined to answer this.`)
        if (!['end_turn', 'stop'].includes(end) || !text) throw new NoAnswer('The answer was cut off.')
        if (question.schema) JSON.parse(text)
        const cost = (['input', 'cacheWrite', 'cacheRead', 'output'] as const).reduce((sum, kind) => sum + tokens[kind] * price[kind], 0) / 1e6
        return { answer: { text, content, cost, model } }
      })
    }
    res.end()
  }
}

/** What went wrong, in words that help. */
function explain(error: unknown, provider: Provider): Line {
  const { name } = PROVIDERS[provider]
  if (error instanceof NoAnswer) return { error: error.message }
  if (error instanceof NoKey || error instanceof Anthropic.CredentialsError) return { error: 'There is no key yet.', setup: true }
  const { status, words } = reply(error)
  // Google answers a wrong key with 400.
  if (status === 401 || (status === 400 && /(API|auth) key/i.test(words))) return { error: `${name} does not accept this key.`, setup: true }
  if (status === 503 || status === 529 || /overloaded/i.test(words)) return { error: `${name} has too much to do at the moment.` }
  if (status === 429 && provider === 'gemini') return { error: 'Your key has reached a limit of Gemini. Try again in a minute. If that does not help, the limit for today is used up: aistudio.google.com/rate-limit shows it.' }
  return { error: words || `No answer from ${name}: ${error instanceof Error ? error.message : error}` }
}

/** What the service itself said about an error. */
function reply(error: unknown): { status?: number; words: string } {
  if (error instanceof Anthropic.APIError) return { status: error.status, words: error.apiMessage ?? '' }
  if (!(error instanceof OpenAI.APIError)) return { words: '' }
  // Google puts some of its errors in a list.
  const body = error.error as { message?: string } | { error?: { message?: string } }[] | undefined
  return { status: error.status, words: (Array.isArray(body) ? body[0]?.error : body)?.message ?? '' }
}
