const bytes = (text: string) => new TextEncoder().encode(text)

async function keyOf(secret: string) {
  const raw = await crypto.subtle.importKey('raw', bytes(secret), 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: bytes('ai keys') }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

/** Makes a text unreadable without the secret of the server. It opens again only for the same `owner`, so nobody can swap two rows. */
export async function lock(secret: string, owner: string, text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bytes(owner) }, await keyOf(secret), bytes(text))
  return `${Buffer.from(iv).toString('base64')}.${Buffer.from(locked).toString('base64')}`
}

/** Returns nothing if the secret has changed since. */
export async function unlock(secret: string, owner: string, locked: string) {
  const [iv, data] = locked.split('.').map((part) => Buffer.from(part, 'base64'))
  const text = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv!, additionalData: bytes(owner) }, await keyOf(secret), data!).catch(() => undefined)
  return text && new TextDecoder().decode(text)
}

const signing = (secret: string, use: 'sign' | 'verify') => crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [use])

/** The signature of a text in base64. Without the secret of the server, nobody can tell which text it was. */
export const sign = async (secret: string, text: string) => Buffer.from(await crypto.subtle.sign('HMAC', await signing(secret, 'sign'), bytes(text))).toString('base64')

/** A password as it lies in the database. The browser has done the slow part before (`src/lib/password.ts`). */
export async function hide(secret: string, password: string) {
  const salt = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64')
  return `${salt}.${await sign(secret, `password ${salt} ${password}`)}`
}
export function isHidden(secret: string, password: string, hidden: string) {
  const [salt, signature = ''] = hidden.split('.')
  return isSigned(secret, `password ${salt} ${password}`, signature)
}

/** Does the signature in base64 belong to this text? Nobody can write one without the secret of the server. */
export async function isSigned(secret: string, text: string, signature: string) {
  return crypto.subtle.verify('HMAC', await signing(secret, 'verify'), Buffer.from(signature, 'base64'), bytes(text))
}
