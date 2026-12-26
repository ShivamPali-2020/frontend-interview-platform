import { switchTo } from '@/lib/account'
import { saveKey } from '@/lib/keys'
import { PROVIDERS } from './config'

// OpenRouter is the only service where any website may offer a login instead of a key to copy. The browser invents a secret,
// sends only its fingerprint, and shows the secret at the end. So nobody else can use the code that comes back (PKCE).

const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const random = () => base64(crypto.getRandomValues(new Uint8Array(32)))

/** Leaves the page. `Connected.tsx` is where you come back. */
export async function toOpenRouter() {
  const [verifier, state] = [random(), random()]
  sessionStorage.setItem('openrouter', JSON.stringify({ verifier, state, back: location.pathname + location.search }))
  const challenge = base64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
  const about = { callback_url: `${location.origin}/connect`, code_challenge: challenge, code_challenge_method: 'S256', state, key_label: 'Engineering Gym' }
  location.href = `https://openrouter.ai/auth?${new URLSearchParams(about)}`
}

/** Exchanges the code for a key, which stays in this browser. Returns the page where you began. */
export async function fromOpenRouter(answer: URLSearchParams): Promise<string> {
  const { verifier, state, back = '/profile' } = JSON.parse(sessionStorage.getItem('openrouter') ?? '{}')
  sessionStorage.removeItem('openrouter')
  const code = answer.get('code')
  if (!code || !state || answer.get('state') !== state) throw new Error('OpenRouter did not confirm the login, so nothing is connected.')
  const exchange = { code, code_verifier: verifier, code_challenge_method: 'S256' }
  const response = await fetch(`${PROVIDERS.openrouter.base}/auth/keys`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(exchange) }).catch(() => undefined)
  const { key } = ((await response?.json().catch(() => undefined)) ?? {}) as { key?: string }
  if (!key) throw new Error('OpenRouter did not confirm the login. Please try once more.')
  saveKey('openrouter', key)
  switchTo('openrouter')
  return back
}
