import type { Provider } from '@/features/ai/config'

// What the browser and the server say to each other. The server uses the same types.

export type Login = 'google' | 'github' | 'test'
export type Person = { id: string; name: string; image?: string | null }
/**
 * The ways to sign in on this site, who you are, which AI you have connected, and who practises with you. `free` is how many
 * free answers are left today, or would be after signing in. `call` says the same about the one interview that everybody gets
 * for free: it is there, you had it, or all of today are taken (`full`). Both are missing if this site has no AI of its own.
 */
export type Me = { logins: Login[]; person?: Person; services: Provider[]; free?: number; call?: 'free' | 'used' | 'full'; partners: Partner[]; challenges: Challenge[] }

/** One row that changed. `value` is the row in the browser as JSON, or null if it was deleted. */
export type Change = { kind: string; key: string; value: string | null; at: number }
/** `cursor` is what the device sends the next time. With `more`, it should ask again at once. */
export type Synced = { changes: Change[]; cursor: number; more: boolean }

/** `summary` is what the browser of this person wrote about their progress, as JSON (`src/lib/summary.ts`). */
export type Partner = Person & { since: number; summary: string | null }
/** `sender` and `receiver` are the ids of two partners. */
export type Challenge = { sender: string; receiver: string; slug: string; at: number }

/** `status` is 0 if the server could not be reached. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

/** Asks our own server (`server/app.ts`). Its errors are sentences that you can show. */
export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => undefined)
  const answer = (await response?.json().catch(() => undefined)) as (T & { error?: string; message?: string }) | undefined
  if (!response?.ok || !answer) throw new ApiError(answer?.error ?? answer?.message ?? 'The server does not answer. Are you offline?', response?.status ?? 0)
  return answer
}
