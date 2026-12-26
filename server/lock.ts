const bytes = (text: string) => new TextEncoder().encode(text)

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
