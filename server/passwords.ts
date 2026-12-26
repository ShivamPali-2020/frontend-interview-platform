import { fromNodeHeaders } from 'better-auth/node'
import type { RequestHandler } from 'express'
import { authOf, loginsOf, personOf, secretOf } from './auth.ts'
import type { Env } from './env.ts'
import { sign } from './lock.ts'
import { Stop } from './stop.ts'
import { countHidden } from './usage.ts'

/** So many wrong passwords a day, for one username or address. A code by email always works. */
const TRIES = 10
/** Who signed in this many minutes ago may set a password. Later, an open laptop would be enough to take an account away. */
const FRESH = 10
/** The browser never sends a password itself (`src/lib/password.ts`). */
const stretched = (body: unknown) => {
  const { password } = (body ?? {}) as { password?: unknown }
  if (typeof password !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(password)) throw new Stop(400, 'The server does not understand this. Reload the page.')
  return password
}

/** Signs in with a username or an address, and a password. It never says which of them was wrong. */
export const enter = (env: Env): RequestHandler => async (req, res) => {
  const { DB } = env
  const host = req.headers.host!
  if (!loginsOf(env, host).includes('email')) throw new Stop(404, 'This site has no passwords.')
  const password = stretched(req.body)
  const login = String(req.body.login ?? '').trim().toLowerCase().replace(/^@/, '')
  if (!login || login.length > 254) throw new Stop(400, 'Type your username or your email address.')
  const key = await sign(secretOf(env, host)!, `password for ${login}`)
  if (!(await countHidden(env, key, TRIES))) throw new Stop(429, `That was wrong ${TRIES} times today. Sign in with a code by email, and choose a new password.`)
  const known = await DB.prepare(`SELECT email FROM user WHERE ${login.includes('@') ? 'email' : 'username'} = ?`).bind(login).first<string>('email')
  // The library also looks for somebody who does not exist, so nobody can hear the difference from the time that it takes.
  const { headers } = await authOf(env, host).api.signInEmail({ body: { email: known ?? 'nobody@username.invalid', password }, returnHeaders: true })
    .catch((error: { statusCode?: number }) => { throw error.statusCode === 401 ? new Stop(401, 'The username, the email address or the password is wrong.') : error })
  await DB.prepare('DELETE FROM code WHERE address = ?').bind(key).run()
  res.set('set-cookie', headers.getSetCookie()).json({})
}

/** The first password, or a new one. A new one signs out all other devices, because somebody could have known the old one. */
export const setPassword = (env: Env): RequestHandler => async (req, res) => {
  const { DB } = env
  const headers = fromNodeHeaders(req.headers)
  const { id, token, since } = await personOf(env, headers)
  const password = stretched(req.body)
  if (Date.parse(since) < Date.now() - FRESH * 60_000) throw new Stop(403, 'You signed in some time ago. Sign in once more, and then choose a password.')
  const { password: library } = await authOf(env, req.headers.host!).$context
  const now = new Date().toISOString()
  await DB.batch([
    DB.prepare("DELETE FROM session WHERE userId = ?1 AND token <> ?2 AND EXISTS (SELECT 1 FROM account WHERE userId = ?1 AND providerId = 'credential')").bind(id, token),
    DB.prepare("DELETE FROM account WHERE userId = ? AND providerId = 'credential'").bind(id),
    DB.prepare("INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt) VALUES (?1, ?2, 'credential', ?2, ?3, ?4, ?4)").bind(crypto.randomUUID(), id, await library.hash(password), now),
  ])
  res.json({})
}
