import type { Provider } from '@/features/ai/config'

// What the browser and the server say to each other. The server uses the same types.

export type Login = 'google' | 'github' | 'email' | 'test'
/** Only you, your partners and the front desk see a username. It is missing until somebody has a name. */
export type Person = { id: string; name: string; username?: string | null; image?: string | null }
/** Who comes with a code has no name yet. Partners read this one until then. */
export const NAMELESS = 'Somebody new'
/** The address of your account, and what opens it, too. Whoever has `renamed` themselves cannot do it again. */
export type Ways = { email: string; ways: Login[]; password: boolean; renamed: boolean }
/**
 * The ways to sign in on this site, who you are, which AI you have connected, and who practises with you. `free` is how many
 * free answers are left today, or would be after signing in. `call` says the same about the one interview that everybody gets
 * for free: it is there, you had it, or all of today are taken (`full`). Both are missing if this site has no AI of its own.
 */
export type Me = {
  logins: Login[]
  person?: Person
  services: Provider[]
  free?: number
  call?: 'free' | 'used' | 'full'
  partners: Partner[]
  challenges: Challenge[]
  asks: Ask[]
  news?: News
  /** Whether people can write to the team at the moment. */
  messages: boolean
  /** Only if you help at the front desk, together with how many messages are waiting there. */
  staff?: Staff
  waiting?: number
}

/** One row that changed. `value` is the row in the browser as JSON, or null if it was deleted. */
export type Change = { kind: string; key: string; value: string | null; at: number }
/** `cursor` is what the device sends the next time. With `more`, it should ask again at once. */
export type Synced = { changes: Change[]; cursor: number; more: boolean }

/** `summary` is what the browser of this person wrote about their progress, as JSON (`src/lib/summary.ts`). */
export type Partner = Person & { since: number; summary: string | null }
/** Somebody typed a username to practise together. With a `name`, they ask you. Without one, you ask them, and see nothing of them yet. */
export type Ask = { id: string; username: string | null; name: string | null; image: string | null }
/** `sender` and `receiver` are the ids of two partners. */
export type Challenge = { sender: string; receiver: string; slug: string; at: number }

// The front desk (`server/desk.ts`)

/** A member sees the numbers, answers messages and writes news. An admin does everything else, too. Nobody can change the owner. */
export type Staff = 'member' | 'admin' | 'owner'
/** What is switched on. `calls` is how many people can have their free interview on one day. */
export type Rules = { free: boolean; calls: number; messages: boolean; accounts: boolean }
/** A note at the entrance, for everybody. `to` is an address of this site or a whole one. */
export type News = { id: number; text: string; to?: string; until: number }
/** What somebody wrote to the team. The writer sees all of it, except for the page and what the team ticked off. */
export type Letter = {
  id: string
  kind: 'mistake' | 'idea' | 'thanks'
  text: string
  at: number
  answer: string | null
  name: string | null
  page: string | null
  /** What came along with a thank-you, such as "Chai,Coffee". */
  things: string | null
  /** Whether it may hang on the wall, and whether it does. */
  wall: 0 | 1
  pinned: 0 | 1
  done: 0 | 1
}
/** What stands or hangs on the wall. */
export type Thanks = Pick<Letter, 'text' | 'name' | 'things'>
/** Somebody with an account, as an admin sees them. The dates are texts. */
export type Member = Person & { email: string; staff?: Staff | null; since: string; seen: string | null; summary: string | null; called: 0 | 1 }

type Sum = { count: number }
/**
 * What was counted since the day `from`. Days are numbered since 1970, and begin at midnight in UTC. In `days`, there are also
 * the days before, as many again. `people` are those who came for the first time in their part, so their sum is how many
 * different people there were.
 */
export type Numbers = {
  from: number
  days: { day: number; fresh: number; back: number; people: number }[]
  names: ({ kind: 'page' | 'corner' | 'from' | 'country' | 'hour' | 'device' | 'error'; name: string; last: number } & Sum)[]
  /** Accounts: all of them, the new ones, and those who practised in this time. */
  people: { total: number; fresh: number; active: number }
  /** How many people with an account ever solved an exercise, or solved or revealed it. */
  solved: ({ slug: string } & Sum)[]
  open: ({ slug: string } & Sum)[]
  interviews: ({ topic: string; verdict: string | null } & Sum)[]
  /** The free interviews: today, and on how many days all of them were taken. */
  calls: { today: number; limit: number }
  fullDays: number
}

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
