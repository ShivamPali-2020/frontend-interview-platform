import type Anthropic from '@anthropic-ai/sdk'

/** Everything that depends on the provider, except the key: only `server.ts` reads that. */
export const MODEL = 'claude-opus-5-6'

/** How hard Claude thinks per task. Less effort answers faster and costs less. `cache` makes a growing conversation cheap to send again. */
export const TASKS = {
  interview: { effort: 'medium', cache: true },
  report: { effort: 'high', cache: false },
  review: { effort: 'high', cache: false },
  feedback: { effort: 'medium', cache: false },
  tutor: { effort: 'medium', cache: true },
} as const

export type Message = Anthropic.Beta.BetaMessageParam
export type Question = { task: keyof typeof TASKS; system: string; messages: Message[]; schema?: Record<string, unknown> }

/** Dollars per million tokens, from platform.claude.com in December 2026. Only used to show what an answer cost. */
const PRICE = { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 }

export const costOf = (usage: Anthropic.Beta.BetaUsage) =>
  (usage.input_tokens * PRICE.input +
    (usage.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
    (usage.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
    usage.output_tokens * PRICE.output) /
  1e6
