import { useSyncExternalStore } from 'react'
import type { Provider } from '@/features/ai/config'
import { api, type Login, type Me } from './api'

/** On your own computer, AI keys in `.env.local` work without a login (`build/ai.ts`). */
export const atHome = globalThis.location?.hostname === 'localhost'

/** `services` has every AI that can answer here, and `local` those with a key in `.env.local`. */
type Account = Me & { local: Provider[] }
const NOBODY: Account = { logins: [], services: [], partners: [], challenges: [], messages: false, local: [] }
const saved = () => {
  try {
    return { ...NOBODY, ...JSON.parse(localStorage.getItem('account') ?? '{}') } as Account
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

/** Asks the server again, for example after you have connected something. */
export function refresh() {
  asked = Promise.all([api<Me>('GET', '/me').catch(() => me), atHome ? api<Provider[]>('GET', '/ai/local').catch(() => []) : []]).then(([account, local]) => {
    me = { ...account, services: [...new Set([...local, ...account.services])], local }
    localStorage.setItem('account', JSON.stringify(me))
    for (const tell of listeners) tell()
    return me
  })
  return asked
}
/** The same, but the server is asked only once for each page. */
export const account = () => asked ?? refresh()

/** Leaves the page, and comes back signed in. The test login exists only on your own computer. */
export async function signIn(login: Login, name: string) {
  const back = location.pathname + location.search
  if (login !== 'test') {
    const { url } = await api<{ url: string }>('POST', '/auth/sign-in/social', { provider: login, callbackURL: back, errorCallbackURL: '/profile' })
    location.href = url
    return
  }
  const person = { name, email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@example.com`, password: 'only-for-tests' }
  await api('POST', '/auth/sign-in/email', person).catch(() => api('POST', '/auth/sign-up/email', person))
  location.reload()
}
