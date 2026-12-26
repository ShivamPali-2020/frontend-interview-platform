import type { Provider } from '@/features/ai/config'

/**
 * Your keys for the AI services. They stay in this browser, and `/privacy` promises it: our server never gets one, they are in
 * no backup, and `services.ts` sends each of them only to the service it belongs to. Practice code cannot read them, because
 * its frame counts as another website.
 */
const PLACE = 'ai-keys'
const all = (): Partial<Record<Provider, string>> => JSON.parse(localStorage.getItem(PLACE) ?? '{}')

export const keyOf = (provider: Provider) => all()[provider]
export const withKey = () => Object.keys(all()) as Provider[]
export const saveKey = (provider: Provider, key: string) => localStorage.setItem(PLACE, JSON.stringify({ ...all(), [provider]: key }))
export const forgetKey = (provider: Provider) => localStorage.setItem(PLACE, JSON.stringify({ ...all(), [provider]: undefined }))
export const forgetKeys = () => localStorage.removeItem(PLACE)
