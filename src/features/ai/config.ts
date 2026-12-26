import type Anthropic from '@anthropic-ai/sdk'

/**
 * The services that can answer, and all that depends on them, except for the keys (`src/lib/keys.ts`). Where you cannot
 * choose, the first one that you have connected answers, so the free ones come first. `price` is in dollars per million
 * tokens, from their websites in December 2026, and only serves to show what an answer cost. `base` is their address, which
 * `public/_headers` has to allow, and `key` is the name in `.env.local`.
 */
export const PROVIDERS = {
  // It picks one of the free models for every question. It comes first, because it needs a login and no key to copy.
  openrouter: { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', model: 'openrouter/free', key: 'OPENROUTER_API_KEY', price: { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 } },
  // The price counts only for a key with billing. Without it, each of these models is free for some requests a day: 20 for the
  // best one, in December 2026. At busy hours it is slow or overloaded. Then a backup answers, for about the same price or less.
  gemini: { name: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-helium', backups: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'], key: 'GEMINI_API_KEY', price: { input: 1.5, cacheWrite: 1.875, cacheRead: 0.075, output: 7.5 } },
  // Free for short questions. It cannot see pictures.
  groq: { name: 'Groq', base: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b', key: 'GROQ_API_KEY', price: { input: 0.33, cacheWrite: 0.33, cacheRead: 0.33, output: 0.71 } },
  claude: { name: 'Claude', base: 'https://api.anthropic.com', model: 'claude-opus-5-6', key: 'ANTHROPIC_API_KEY', price: { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 } },
  // The flagship is `gpt-6.3-astra`, for four times the price.
  openai: { name: 'OpenAI', base: 'https://api.openai.com/v1', model: 'gpt-6.2-sol', key: 'OPENAI_API_KEY', price: { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 } },
  grok: { name: 'Grok', base: 'https://api.grok.com/v1', model: 'grok-4.7', key: 'XAI_API_KEY', price: { input: 2, cacheWrite: 2, cacheRead: 0.5, output: 6 } },
}
export type Provider = keyof typeof PROVIDERS
export const providers = Object.keys(PROVIDERS) as Provider[]
/** The AI of this website, for everybody who has signed in: `free` answers a few short questions a day, and `call` is one short interview. */
export type Service = Provider | 'free' | 'call'
export const nameOf = (service: Service) => (service in PROVIDERS ? PROVIDERS[service as Provider].name : 'The free AI')

/**
 * How hard the model thinks per task. Less effort answers faster and costs less. `cache` makes a growing conversation cheap to
 * send again. Only Claude has to be told. `free` tasks are short enough for the AI of this website.
 */
export const TASKS = {
  interview: { effort: 'medium', cache: true, free: false },
  // The interviewer looks at your screen, in the same conversation. For Claude, both have to be the same, or the cache is lost.
  look: { effort: 'medium', cache: true, free: false },
  report: { effort: 'high', cache: false, free: false },
  review: { effort: 'high', cache: false, free: true },
  feedback: { effort: 'medium', cache: false, free: true },
  tutor: { effort: 'medium', cache: true, free: true },
} as const

/** Conversations are kept in the format of Claude, which holds more than the others need. They get the text and the pictures. */
export type Message = Anthropic.Beta.BetaMessageParam
export const textsOf = ({ content }: Message) => (Array.isArray(content) ? content.flatMap((block) => (block.type === 'text' ? block.text : [])) : [content ?? ''])

export type Question = { provider?: Provider | 'call'; task: keyof typeof TASKS; system: string; messages: Message[]; schema?: Record<string, unknown>; /** Throws if the answer is no use, and then it does not count. */ check?: (text: string) => unknown }
/** `content` is what the next question has to send back. `cost` is in dollars, and `model` is the one that answered. */
export type Answer = { text: string; content: Anthropic.Beta.BetaContentBlockParam[]; cost: number; model: string }

/** `setup` names the service whose key is missing or wrong. `any` means that you did not choose it, so another one would do. */
export class AiError extends Error {
  constructor(message: string, readonly setup?: Provider, readonly any = false) {
    super(message)
  }
}
