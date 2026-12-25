import type Anthropic from '@anthropic-ai/sdk'
import type OpenAI from 'openai'
import { TASKS, textsOf, type Answer, type Message, type Question } from './config.ts'

/** `end` is the reason why the answer ended, in the words of the service. */
type Reply = { text: string; content: Answer['content']; end?: string; tokens: Record<'input' | 'cacheWrite' | 'cacheRead' | 'output', number> }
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

/** OpenAI, and Gemini, which understands the same requests. They call the role of the instructions differently. */
export const openai = (client: OpenAI, model: string, instructions: 'developer' | 'system'): Service => ({
  check: () => client.models.retrieve(model),
  async ask({ task, system, messages, schema }, onText, signal) {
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
      end,
      // Thinking is paid like the answer. The total has it for certain.
      tokens: { input: prompt_tokens - cacheRead - cacheWrite, cacheWrite, cacheRead, output: total_tokens - prompt_tokens },
    }
  },
})
