import type Anthropic from '@anthropic-ai/sdk'
import type OpenAI from 'openai'
import { TASKS, textsOf, type Answer, type Message, type Question } from './config.ts'

/** `end` is the reason why the answer ended, in the words of the service. */
type Reply = { text: string; content: Answer['content']; model: string; end?: string; tokens: Record<'input' | 'cacheWrite' | 'cacheRead' | 'output', number> }
export type Service = {
  /** Free, and fails if the key does not work. */
  check: () => Promise<unknown>
  ask: (question: Question, onText: (more: string) => void, signal: AbortSignal) => Promise<Reply>
}

export const claude = (client: Anthropic, model: string): Service => ({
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
function translate(message: Message): OpenAI.ChatCompletionMessageParam {
  const content = textsOf(message).join('\n\n')
  if (message.role !== 'user') return { role: 'assistant', content }
  const pictures = Array.isArray(message.content) ? message.content.flatMap((block) => (block.type === 'image' && block.source.type === 'base64' ? block.source : [])) : []
  if (!pictures.length) return { role: 'user', content }
  return { role: 'user', content: [{ type: 'text', text: content }, ...pictures.map(({ media_type, data }) => ({ type: 'image_url' as const, image_url: { url: `data:${media_type};base64,${data}` } }))] }
}

/** How long a model may be silent before the next one is asked, too, in milliseconds. More effort means that it thinks longer. */
const PATIENCE = { medium: 5000, high: 40_000 }
/** The model that answered because the ones before it could not. In a conversation it is asked first, until the best one gets another try. */
let standIn = { model: '', until: 0 }

/** OpenAI, and Gemini, which understands the same requests. They call the role of the instructions differently. */
export const openai = (client: OpenAI, models: string[], instructions: 'developer' | 'system'): Service => ({
  check: () => client.models.retrieve(models[0]!),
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
      const reply = complete(patient, model, instructions, question, hear, AbortSignal.any([signal, stop.signal]))
      calls.push({ reply, stop })
      await Promise.race([someoneSpoke, reply.catch(() => {}), new Promise((done) => setTimeout(done, PATIENCE[effort]))])
      if (speaker !== undefined || signal.aborted) break
    }
    await Promise.race([someoneSpoke, Promise.allSettled(calls.map((call) => call.reply))])
    return calls[speaker ?? 0]!.reply
  },
})

async function complete(client: OpenAI, model: string, instructions: 'developer' | 'system', { task, system, messages, schema }: Question, onText: (more: string) => void, signal: AbortSignal): Promise<Reply> {
  const stream = await client.chat.completions.create(
    {
      model,
      messages: [{ role: instructions, content: system }, ...messages.map(translate)],
      reasoning_effort: TASKS[task].effort,
      response_format: schema && { type: 'json_schema', json_schema: { name: task, strict: true, schema } },
      stream: true,
      stream_options: { include_usage: true },
    },
    { signal },
  )
  let text = ''
  let end: string | undefined
  let usage: OpenAI.CompletionUsage | undefined
  for await (const chunk of stream) {
    const choice = chunk.choices?.[0]
    const more = choice?.delta?.content
    if (more) {
      text += more
      onText(more)
    }
    end ??= choice?.delta?.refusal ? 'refusal' : (choice?.finish_reason ?? undefined)
    usage = chunk.usage ?? usage
  }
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
