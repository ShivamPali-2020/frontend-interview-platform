import { api } from './api.ts'

export const SHORTEST = 10

/**
 * Makes trying out passwords slow, so that a stolen database helps nobody. The free plan of our server has no time for that,
 * so the browser does it, and the password itself never leaves it. If anything here changes, no password works any more.
 */
export async function stretch(password: string) {
  const bytes = (text: string) => new TextEncoder().encode(text)
  const key = await crypto.subtle.importKey('raw', bytes(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('Engineering Gym'), iterations: 600_000 }, key, 256)
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

/** Signs in. `login` is a username or an email address. */
export const enter = async (login: string, password: string) => api('POST', '/password', { login, password: await stretch(password) })
export const savePassword = async (password: string) => api('PUT', '/me/password', { password: await stretch(password) })
