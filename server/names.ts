import type { RequestHandler } from 'express'
import { fromNodeHeaders } from 'better-auth/node'
import { isUsername, USERNAME_RULE, usernameFrom } from '../src/lib/username.ts'
import { personOf } from './auth.ts'
import type { Env } from './env.ts'
import { Stop } from './stop.ts'

/** Nobody may look like the team. */
const OURS = ['admin', 'administrator', 'engineeringgym', 'gym', 'help', 'moderator', 'official', 'owner', 'root', 'security', 'staff', 'support', 'system', 'team']
const isOurs = (username: string) => OURS.includes(username.replace(/[-_]/g, ''))

/** The first username of somebody who did not choose one, made from their name. */
export async function giveUsername({ DB }: Env, id: string, name: string) {
  const wish = usernameFrom(name, 15)
  const base = isUsername(wish) && !isOurs(wish) ? wish : 'lifter'
  for (let i = 0; i < 6; i++) {
    const [, given] = await DB.batch<{ username: string | null }>([
      DB.prepare('UPDATE OR IGNORE user SET username = ?1 WHERE id = ?2 AND username IS NULL AND NOT EXISTS (SELECT 1 FROM user WHERE formerly = ?1)').bind(i || base === 'lifter' ? `${base}-${1000 + Math.floor(Math.random() * 9000)}` : base, id),
      DB.prepare('SELECT username FROM user WHERE id = ?').bind(id),
    ])
    const { username } = given!.results[0] ?? {}
    if (username) return username
  }
  return undefined // The next visit tries it again.
}

/** The first choice is free, and then there is one change. */
export const chooseUsername = (env: Env): RequestHandler => async (req, res) => {
  const { id, username } = await personOf(env, fromNodeHeaders(req.headers))
  const wish = String(req.body?.username ?? '').trim().toLowerCase()
  if (!isUsername(wish)) throw new Stop(400, USERNAME_RULE)
  if (wish !== username) {
    if (isOurs(wish)) throw new Stop(409, 'This one belongs to the team. Take another one.')
    const done = await env.DB.prepare('UPDATE OR IGNORE user SET formerly = username, username = ?1 WHERE id = ?2 AND formerly IS NULL AND NOT EXISTS (SELECT 1 FROM user WHERE formerly = ?1) RETURNING id').bind(wish, id).first()
    if (!done) {
      const changed = await env.DB.prepare('SELECT 1 FROM user WHERE id = ? AND formerly IS NOT NULL').bind(id).first()
      throw new Stop(409, changed ? 'You have changed your username once, so it stays as it is.' : 'Somebody has this username already. Take another one.')
    }
  }
  res.json({})
}
