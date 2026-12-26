import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { account } from '@/lib/account'
import { keyOf } from '@/lib/keys'
import { AiError, nameOf, PROVIDERS, TASKS, textsOf, type Answer, type Message, type Provider, type Question, type Service } from './config'

// With a key of yours, a question goes from this browser straight to the service. Our own address answers only for the free AI
// of this site (`server/ai.ts`), and on your own computer for the keys in `.env.local` (`build/ai.ts`).
// The libraries are large, so `ask.ts` loads this file only when somebody asks something.

/** `end` is the reason why the answer ended, in the words of the service. */
type Reply = { text: string; content: Answer['content']; model: string; end?: string; tokens: Record<'input' | 'cacheWrite' | 'cacheRead' | 'output', number> }
type Line = {
  /** Free, and fails if the key does not work. */
  check: () => Promise<unknown>
  ask: (question: Question, onText: (more: string) => void, signal: AbortSignal) => Promise<Reply>
}

const NO_COST = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 }
const ofThisSite = (service: Service): service is 'free' | 'call' => service === 'free' || service === 'call'

/** Asks one service. `onText` receives every new piece. An answer that was refused or cut off does not count. */
export async function answer(service: Service, question: Question, onText: (more: string) => void, signal: AbortSignal): Promise<Answer> {
  const name = nameOf(service)
  const price = ofThisSite(service) ? NO_COST : PROVIDERS[service].price
  try {
    const reply = await (await connect(service)).ask(question, onText, signal)
    const { content, model, end = '', tokens } = reply
    // Some free models put words around the object that you asked for.
    const text = question.schema ? reply.text.slice(Math.max(0, reply.text.indexOf('{')), reply.text.lastIndexOf('}') + 1) : reply.text
    if (['refusal', 'content_filter'].includes(end)) throw new AiError(`${name} declined to answer this.`)
    if (!['end_turn', 'stop'].includes(end) || !text) throw new AiError('The answer was cut off.')
    if (question.schema) JSON.parse(text)
    question.check?.(text)
    const cost = (['input', 'cacheWrite', 'cacheRead', 'output'] as const).reduce((sum, kind) => sum + tokens[kind] * price[kind], 0) / 1e6
    return { text, content, cost, model }
  } catch (error) {
    throw explain(error, service)
  }
}

/** Free. It fails if the service cannot be reached, or does not accept your key. */
export const check = (provider: Provider) =>
  connect(provider).then((line) => line.check()).catch((error) => {
    throw explain(error, provider)
  })

/** The libraries describe themselves in some headers. Nobody needs them, and Google refuses a page that sends them. */
const plainly: typeof fetch = (address, init) =>
  fetch(address, { ...init, headers: [...new Headers(init?.headers)].filter(([name]) => !/^(x-stainless|user-agent)/.test(name)) })

async function connect(service: Service): Promise<Line> {
  const key = ofThisSite(service) ? undefined : keyOf(service)
  if (!key && !ofThisSite(service) && !(await account()).local.includes(service)) throw new AiError(`${nameOf(service)} is not connected in this browser.`, service)
  const way = { baseURL: key ? PROVIDERS[service as Provider].base : `${location.origin}/api/ai/relay/${service}`, apiKey: key ?? 'not here', dangerouslyAllowBrowser: true, fetch: plainly }
  if (service === 'claude') return claude(new Anthropic(way), PROVIDERS.claude.model)
  // `null`, or a test would send the OpenAI account that the library finds in the environment.
  const client = new OpenAI({ ...way, organization: null, project: null })
  if (ofThisSite(service)) return openai(client, [service])
  return openai(client, service === 'gemini' ? [PROVIDERS.gemini.model, ...PROVIDERS.gemini.backups] : [PROVIDERS[service].model], service)
}

/** What went wrong, in words that help. */
function explain(error: unknown, service: Service) {
  if (error instanceof AiError) return error
  const name = nameOf(service)
  const provider = ofThisSite(service) ? undefined : service
  const { status, words, gym } = reply(error)
  // Our own address answered, and not a service: it has no key, or does not know you.
  if (gym) return new AiError(words, gym === 412 || gym === 401 ? provider : undefined)
  // Google and xAI answer a wrong key with 400.
  // A few companies forbid their keys in browsers. Then Claude says so.
  if (status === 401 || (status === 400 && /(API|auth) key/i.test(words))) return new AiError(/^CORS/.test(words) ? words : `${name} does not accept this key.`, provider)
  if (status === 503 || status === 529 || /overloaded/i.test(words)) return new AiError(`${name} has too much to do at the moment.`)
  if (status === 429 && service === 'gemini') return new AiError('Your key has reached a limit of Gemini. Try again in a minute. If that does not help, the limit for today is used up: aistudio.google.com/rate-limit shows it.')
  return new AiError(words || `No answer from ${name}: ${error instanceof Error ? error.message : error}`)
}

/** What the service itself said about an error. `gym` is set if it came from our own address. */
function reply(error: unknown): { status?: number; words: string; gym?: number } {
  type Body = { message?: string; gym?: number }
  if (error instanceof Anthropic.APIError) {
    const { gym } = (error.error as { error?: Body } | undefined)?.error ?? {}
    return { status: error.status, words: error.apiMessage ?? '', gym }
  }
  if (!(error instanceof OpenAI.APIError)) return { words: '' }
  // Google puts some of its errors in a list, and xAI sends only a text.
  const body = error.error as string | Body | { error?: Body }[] | undefined
  const { message = '', gym } = (typeof body === 'string' ? { message: body } : Array.isArray(body) ? body[0]?.error : body) ?? {}
  return { status: error.status, words: message, gym }
}

const claude = (client: Anthropic, model: string): Line => ({
  check: () => client.models.retrieve(model),
  async ask({ task, system, messages, schema }, onText, signal) {
    const { effort, cache } = TASKS[task]
    const stream = client.beta.messages.stream(
      {
        model,
        max_tokens: 32000,
        system,
        messages,
        output_config: { effort, format: schema && { type: 'json_schema', schema } },
        cache_control: cache ? { type: 'ephemeral' } : undefined,
        // If a safety check declines a question, another Claude model answers it in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      },
      { signal },
    )
    stream.on('text', (more) => onText(more))
    const { content, stop_reason, usage } = await stream.finalMessage()
    const texts = content.flatMap((block) => (block.type === 'text' ? block.text : []))
    return {
      text: schema ? (texts.at(-1) ?? '') : texts.join(''),
      content: replayable(content),
      model,
      end: stop_reason ?? undefined,
      tokens: {
        input: usage.input_tokens,
        cacheWrite: usage.cache_creation_input_tokens ?? 0,
        cacheRead: usage.cache_read_input_tokens ?? 0,
        output: usage.output_tokens,
      },
    }
  },
})

/** When another model took over halfway, the thinking of the first one must not be sent back. */
export function replayable(content: Anthropic.Beta.BetaContentBlock[]) {
  const last = content.findLastIndex((block) => block.type === 'fallback')
  return content.filter((block, i) => i >= last || block.type === 'text' || block.type === 'fallback') as Answer['content']
}

/** A message in the format of OpenAI: text, and pictures if there are any. */
function translate(message: Message, blind: boolean): OpenAI.ChatCompletionMessageParam {
  const content = textsOf(message).join('\n\n')
  if (message.role !== 'user') return { role: 'assistant', content }
  if (blind) return { role: 'user', content }
  const pictures = Array.isArray(message.content) ? message.content.flatMap((block) => (block.type === 'image' && block.source.type === 'base64' ? block.source : [])) : []
  if (!pictures.length) return { role: 'user', content }
  return { role: 'user', content: [{ type: 'text', text: content }, ...pictures.map(({ media_type, data }) => ({ type: 'image_url' as const, image_url: { url: `data:${media_type};base64,${data}` } }))] }
}

/** How long a model may be silent before the next one is asked, too, in milliseconds. More effort means that it thinks longer. */
const PATIENCE = { medium: 5000, high: 40_000 }
/** The model that answered because the ones before it could not. In a conversation it is asked first, until the best one gets another try. */
let standIn = { model: '', until: 0 }

/** OpenAI, and all the services that understand the same requests. */
const openai = (client: OpenAI, models: string[], provider?: Provider): Line => ({
  // The names of the models at OpenRouter and Groq have a slash, so they are no part of an address.
  check: () => (provider === 'openrouter' ? client.get('/key') : provider === 'groq' ? client.models.list() : client.models.retrieve(models[0]!)),
  /** Asks one model. If it fails, or is silent for too long, the next one gets the same question. Whoever speaks first answers, and the others stop. */
  async ask(question, onText, signal) {
    const { effort } = TASKS[question.task]
    const first = effort === 'medium' && Date.now() < standIn.until ? standIn.model : models[0]
    // A look mostly ends in silence, so the simplest model is enough, and the free requests of the others are kept for your answers.
    const order = question.task === 'look' ? models.slice(-1) : models.toSorted((a, b) => Number(b === first) - Number(a === first))
    const calls: { reply: Promise<Reply>; stop: AbortController }[] = []
    let speaker: number | undefined
    let spoke = () => {}
    const someoneSpoke = new Promise<void>((done) => (spoke = done))
    for (const [i, model] of order.entries()) {
      const stop = new AbortController()
      const hear = (more: string) => {
        if (speaker === undefined) {
          speaker = i
          for (const call of calls) if (call.stop !== stop) call.stop.abort()
          if (i) standIn = { model, until: Date.now() + 15 * 60_000 }
          spoke()
        }
        if (speaker === i) onText(more)
      }
      // Only the last model tries again. Before that, the next one is faster.
      const patient = order[i + 1] ? client.withOptions({ maxRetries: 0 }) : client
      const reply = complete(patient, model, provider, question, hear, AbortSignal.any([signal, stop.signal]))
      calls.push({ reply, stop })
      await Promise.race([someoneSpoke, reply.catch(() => {}), new Promise((done) => setTimeout(done, PATIENCE[effort]))])
      if (speaker !== undefined || signal.aborted) break
    }
    const all = Promise.allSettled(calls.map((call) => call.reply))
    await Promise.race([someoneSpoke, all])
    // If nobody can answer, one that is only overloaded is worth another try, so its reason counts.
    const busy = speaker === undefined ? (await all).findIndex((call) => call.status === 'rejected' && call.reason instanceof OpenAI.APIError && call.reason.status === 503) : 0
    return calls[speaker ?? Math.max(0, busy)]!.reply
  },
})

async function complete(client: OpenAI, model: string, provider: Provider | undefined, { task, system, messages, schema }: Question, onText: (more: string) => void, signal: AbortSignal): Promise<Reply> {
  const blind = provider === 'groq' || !provider
  // Nobody says whether the model of this site follows a schema, so it gets the schema to read.
  const told = schema && !provider ? `${system}\n\nAnswer with one JSON object and nothing else. This is its schema:\n${JSON.stringify(schema)}` : system
  const request = {
    model,
    messages: [{ role: provider === 'openai' ? ('developer' as const) : ('system' as const), content: told }, ...messages.map((message) => translate(message, blind))],
    reasoning_effort: TASKS[task].effort,
    response_format: schema && { type: 'json_schema' as const, json_schema: { name: task, strict: true, schema } },
    // Among the free models, only some can follow a schema.
    ...(schema && provider === 'openrouter' && { provider: { require_parameters: true } }),
  }
  // Groq sends an answer with a schema only as a whole. Then it is the only piece.
  const pieces = schema && provider === 'groq'
    ? [await client.chat.completions.create(request, { signal })]
    : await client.chat.completions.create({ ...request, stream: true, stream_options: { include_usage: true } }, { signal })
  let text = ''
  let end: string | undefined
  let usage: OpenAI.CompletionUsage | null | undefined
  for await (const piece of pieces) {
    const choice = piece.choices?.[0]
    const part = choice && ('delta' in choice ? choice.delta : choice.message)
    // For some models, Cloudflare writes shorter pieces, and no reason at the end.
    const more = part?.content ?? (piece as { response?: string }).response
    if (more) {
      text += more
      onText(more)
    }
    end ??= part?.refusal ? 'refusal' : (choice?.finish_reason ?? undefined)
    usage = piece.usage ?? usage
  }
  if (!provider && text) end ??= 'stop'
  const { prompt_tokens = 0, total_tokens = 0, prompt_tokens_details } = usage ?? {}
  const { cached_tokens: cacheRead = 0, cache_write_tokens: cacheWrite = 0 } = prompt_tokens_details ?? {}
  return {
    text,
    content: [{ type: 'text', text }],
    model,
    end,
    // Thinking is paid like the answer. The total has it for certain.
    tokens: { input: prompt_tokens - cacheRead - cacheWrite, cacheWrite, cacheRead, output: total_tokens - prompt_tokens },
  }
}
