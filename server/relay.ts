import type { Provider } from '../src/features/ai/config.ts'
import { Stop } from './stop.ts'

/** Every service that the relay knows. It never asks any other address. */
const BASES: Record<Provider, string> = {
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai',
  openrouter: 'https://openrouter.ai/api/v1',
  groq: 'https://api.groq.com/openai/v1',
  claude: 'https://api.anthropic.com',
  openai: 'https://api.openai.com/v1',
  grok: 'https://api.grok.com/v1',
}
export const isService = (name: string): name is Provider => Object.hasOwn(BASES, name)

/** One path for questions, and free ones that only tell whether a key works. */
const ALLOWED = /^(POST (v1\/messages|chat\/completions)|GET (key|(v1\/)?models(\/[\w.:-]+)?))$/

/** Claude wants its key in a header of its own. */
export const loginFor = (service: Provider, key: string): [string, string] => (service === 'claude' ? ['x-api-key', key] : ['authorization', `Bearer ${key}`])

/** Passes a question on together with the key, and hands the answer back piece by piece. So the browser never sees the key. */
export async function forward(request: Request, service: Provider, path: string, login: [string, string]) {
  if (!ALLOWED.test(`${request.method} ${path}`)) throw new Stop(404, 'The relay does not know this address.')
  // Nothing else goes out: no cookies, and nothing about the browser.
  const headers = new Headers([login])
  for (const name of ['content-type', 'accept', 'anthropic-version', 'anthropic-beta']) if (request.headers.has(name)) headers.set(name, request.headers.get(name)!)
  // `manual`, because a redirect could carry the key to another address.
  const init = { method: request.method, headers, body: request.body, signal: request.signal, redirect: 'manual', duplex: 'half' } as RequestInit
  const answer = await fetch(`${BASES[service]}/${path}${new URL(request.url).search}`, init)
  const back = new Headers({ 'cache-control': 'no-store' })
  for (const name of ['content-type', 'retry-after', 'x-should-retry']) if (answer.headers.has(name)) back.set(name, answer.headers.get(name)!)
  return new Response(answer.body, { status: answer.status, headers: back })
}

/** A browser says which site asks. It leaves that out only when a page reads something from its own site. */
export const isForeign = (method: string, origin: string | null | undefined, site: string) => (origin ? origin !== site : method !== 'GET' && method !== 'HEAD')

/** Errors of the relay itself look like those of a service. `gym` tells them apart. */
export function refuse(error: unknown) {
  if (!(error instanceof Stop)) console.error(error)
  const { status, message } = error instanceof Stop ? error : { status: 502, message: 'The service does not answer.' }
  return Response.json({ error: { message, gym: status } }, { status, headers: { 'x-should-retry': 'false' } })
}
