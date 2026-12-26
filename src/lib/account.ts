import { useSyncExternalStore } from 'react'
import type { Provider } from '@/features/ai/config'
import { api, ApiError, NAMELESS, type Me } from './api'
import { choose, chosen, forgetKey, withKey } from './keys'

/** On your own computer, AI keys in `.env.local` work without a login (`build/ai.ts`). */
export const atHome = globalThis.location?.hostname === 'localhost'

/**
 * `services` has every AI that can answer here: those with a key in this browser, and the `local` ones, with a key in
 * `.env.local`. The first one is yours at the moment, and answers everything.
 */
export type Account = Me & { services: Provider[]; local: Provider[] }
const NOBODY: Account = { logins: [], services: [], partners: [], challenges: [], asks: [], messages: false, local: [] }
function withServices(me: Me, local: Provider[]): Account {
  const first = chosen()
  return { ...me, services: [...new Set([...withKey(), ...local])].sort((a, b) => Number(b === first) - Number(a === first)), local }
}
const saved = () => {
  try {
    const last = { ...NOBODY, ...JSON.parse(localStorage.getItem('account') ?? '{}') } as Account
    return withServices(last, last.local)
  } catch {
    return NOBODY
  }
}

// The last known state, so that nothing jumps while the page starts, and so that you are still yourself without a connection.
let me = saved()
let asked: Promise<Account> | undefined
const listeners = new Set<() => void>()
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Who you are, which AI you have connected, and what this site offers. */
export const useAccount = () => useSyncExternalStore(listen, () => me)

function show(next: Account) {
  me = next
  localStorage.setItem('account', JSON.stringify(me))
  for (const tell of listeners) tell()
  return me
}

/** Asks the server again, for example after you have invited somebody. */
export function refresh() {
  asked = Promise.all([api<Me>('GET', '/me').catch(() => me), atHome ? api<Provider[]>('GET', '/ai/local').catch(() => []) : []]).then(([account, local]) => show(withServices(account, local)))
  return asked
}
/** The same, but the server is asked only once for each page. */
export const account = () => (asked ?? refresh()).then(() => me)

/** From now on, this AI answers everything. The server has no part in it, and neither in the next one. */
export function switchTo(provider: Provider) {
  choose(provider)
  show(withServices(me, me.local))
}
/** Removes the key from this browser. Nobody else has it. */
export function disconnect(provider: Provider) {
  forgetKey(provider)
  show(withServices(me, me.local))
}

export type Service = 'google' | 'github'
/** This page, without what went wrong the last time. */
const here = () => {
  const url = new URL(location.href)
  for (const name of ['error', 'error_description']) url.searchParams.delete(name)
  return url.pathname + url.search
}
async function leaveFor(service: Service, path: string) {
  const { url } = await api<{ url: string }>('POST', path, { provider: service, callbackURL: here(), errorCallbackURL: '/profile' })
  location.href = url
}
/** Loads the page again, as the person who is signed in now. */
export const comeIn = () => location.assign(here())

/** Leaves the page, and comes back signed in. */
export const signIn = (service: Service) => leaveFor(service, '/auth/sign-in/social')
/** From then on, this login opens the account of whoever is signed in now. */
export const connect = (service: Service) => leaveFor(service, '/auth/link-social')

export const askForCode = (email: string) => api('POST', '/code', { email })
/** Signs in with a code. Returns whether we know a name for this person. */
export async function enterCode(email: string, otp: string) {
  const { user } = await api<{ user: { name: string } }>('POST', '/auth/sign-in/email-otp', { email, otp }).catch((error: Error) => {
    throw error instanceof ApiError ? new ApiError(WRONG[error.message] ?? error.message, error.status) : error
  })
  return user.name !== NAMELESS
}
/** The login library has its own words. */
const WRONG: Record<string, string> = {
  'Invalid OTP': 'That is not the code. Look at the newest email again.',
  'OTP expired': 'This code is too old. Send yourself a new one.',
  'Too many attempts': 'That was wrong three times, so this code is locked. Send yourself a new one.',
}

/** The test login exists only on your own computer. */
export async function signInForTesting(name: string) {
  const person = { name, email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@example.com`, password: 'only-for-tests' }
  await api('POST', '/auth/sign-in/email', person).catch(() => api('POST', '/auth/sign-up/email', person))
  comeIn()
}
