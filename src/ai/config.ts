import type Anthropic from '@anthropic-ai/sdk'

/**
 * The services that can answer, and all that depends on them, except the keys: only `server.ts` reads those.
 * Where you cannot choose, the first one with a key answers, so the free one comes first. `price` is in dollars per
 * million tokens, from their websites in December 2026, and only serves to show what an answer cost.
 */
export const PROVIDERS = {
  // The price counts only for a key with billing. Without it, these models are free up to a limit. At busy hours, the best one
  // keeps you waiting for minutes, or says that it is overloaded. Then a backup answers, for about the same price or less.
  gemini: { name: 'Gemini', model: 'gemini-helium', backups: ['gemini-3.8-flash', 'gemini-3.5-flash-lite'], key: 'GEMINI_API_KEY', price: { input: 1.5, cacheWrite: 1.875, cacheRead: 0.075, output: 7.5 } },
  claude: { name: 'Claude', model: 'claude-opus-5-6', key: 'ANTHROPIC_API_KEY', price: { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 } },
  // The flagship is `gpt-6.3-astra`, for four times the price.
  openai: { name: 'OpenAI', model: 'gpt-6.2-sol', key: 'OPENAI_API_KEY', price: { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 } },
}
export type Provider = keyof typeof PROVIDERS
export const providers = Object.keys(PROVIDERS) as Provider[]

/** How hard the model thinks per task. Less effort answers faster and costs less. `cache` makes a growing conversation cheap to send again. Only Claude has to be told. */
export const TASKS = {
  interview: { effort: 'medium', cache: true },
  report: { effort: 'high', cache: false },
  review: { effort: 'high', cache: false },
  feedback: { effort: 'medium', cache: false },
  tutor: { effort: 'medium', cache: true },
} as const

/** Conversations are kept in the format of Claude, which holds more than the others need. They get the text and the pictures. */
export type Message = Anthropic.Beta.BetaMessageParam
export const textsOf = ({ content }: Message) => (Array.isArray(content) ? content.flatMap((block) => (block.type === 'text' ? block.text : [])) : [content ?? ''])

export type Question = { provider?: Provider; task: keyof typeof TASKS; system: string; messages: Message[]; schema?: Record<string, unknown> }
/** `content` is what the next question has to send back. `cost` is in dollars. */
export type Answer = { text: string; content: Anthropic.Beta.BetaContentBlockParam[]; cost: number }

/** The relay answers with one JSON object per line: pieces of text, and at the end the answer or an error. `setup` means that the key is missing or wrong. */
export type Line = { text?: string; answer?: Answer; error?: string; setup?: boolean; provider?: Provider; ready?: boolean }
