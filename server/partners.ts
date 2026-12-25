import { fromNodeHeaders } from 'better-auth/node'
import { Router, type Request } from 'express'
import type { Challenge, Partner } from '../src/lib/api.ts'
import { personOf } from './auth.ts'
import type { Env } from './env.ts'
import { Stop } from './stop.ts'
import { count } from './usage.ts'

const WEEK = 7 * 86_400_000

/** The partners of somebody with what they may see of them, and the challenges between them. What a partner gave up on (`open`) is private. */
export async function partnersOf({ DB }: Env, user: string) {
  const [partners, challenges] = await DB.batch([
    DB.prepare(
      `SELECT user.id, user.name, user.image, partner.since, json_remove(progress.value, '$.open') AS summary FROM partner JOIN user ON user.id = partner.friend
       LEFT JOIN progress ON progress.user = partner.friend AND progress.kind = 'summary' AND progress.key = '' WHERE partner.user = ? ORDER BY partner.since`,
    ).bind(user),
    DB.prepare('SELECT * FROM challenge WHERE sender = ?1 OR receiver = ?1 ORDER BY at DESC').bind(user),
  ])
  return { partners: partners!.results as Partner[], challenges: challenges!.results as Challenge[] }
}

/** Two people who practise together see each other's days and solved problems. Nothing else, unless a rule below says so. */
export function partners(env: Env) {
  const { DB } = env
  const me = async (req: Request) => (await personOf(env, fromNodeHeaders(req.headers))).id
  const together = async (user: string, friend = '') => {
    if (!(await DB.prepare('SELECT 1 FROM partner WHERE user = ? AND friend = ?').bind(user, friend).first())) throw new Stop(404, 'You are not partners.')
  }

  return Router()
    .post('/invites', async (req, res) => {
      const id = await me(req)
      if (!(await count(env, id, 'invites', 20).first())) throw new Stop(429, 'That is enough for today.')
      const token = Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString('base64url')
      await DB.batch([
        DB.prepare('DELETE FROM invite WHERE until < ?').bind(Date.now()),
        DB.prepare('INSERT INTO invite VALUES (?, ?, ?)').bind(token, id, Date.now() + WEEK),
      ])
      res.json({ token })
    })
    // Whoever has the link may see who sent it, also before signing in.
    .get('/invites/:token', async (req, res) => {
      res.json(await sender(req.params.token))
    })
    .post('/invites/:token', async (req, res) => {
      const id = await me(req)
      const { id: friend, name } = await sender(req.params.token)
      if (friend === id) throw new Stop(400, 'This is your own invitation. Send it to somebody.')
      const pair = DB.prepare('INSERT OR IGNORE INTO partner VALUES (?, ?, ?)')
      // An invitation works once.
      await DB.batch([pair.bind(id, friend, Date.now()), pair.bind(friend, id, Date.now()), DB.prepare('DELETE FROM invite WHERE token = ?').bind(req.params.token)])
      res.json({ id: friend, name })
    })
    .delete('/:friend', async (req, res) => {
      const id = await me(req)
      await DB.batch([
        DB.prepare('DELETE FROM partner WHERE (user = ?1 AND friend = ?2) OR (user = ?2 AND friend = ?1)').bind(id, req.params.friend),
        DB.prepare('DELETE FROM challenge WHERE (sender = ?1 AND receiver = ?2) OR (sender = ?2 AND receiver = ?1)').bind(id, req.params.friend),
      ])
      res.json({})
    })
    .put('/:friend/challenges/:slug', async (req, res) => {
      const id = await me(req)
      const { friend, slug } = req.params
      await together(id, friend)
      if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Stop(400, 'There is no such problem.')
      if (!(await count(env, id, 'challenges', 50).first())) throw new Stop(429, 'That is enough for today.')
      await DB.prepare('INSERT OR REPLACE INTO challenge VALUES (?, ?, ?, ?)').bind(id, friend, slug, Date.now()).run()
      res.json({})
    })
    // Both may take it away: who sent it, and who got it.
    .delete('/:friend/challenges/:slug', async (req, res) => {
      const id = await me(req)
      await DB.prepare('DELETE FROM challenge WHERE slug = ?3 AND ((sender = ?1 AND receiver = ?2) OR (sender = ?2 AND receiver = ?1))').bind(id, req.params.friend, req.params.slug).run()
      res.json({})
    })
    // Their last solution, but only after you have solved or revealed the same problem.
    .get('/:friend/solutions/:slug', async (req, res) => {
      const id = await me(req)
      const { friend, slug } = req.params
      await together(id, friend)
      const open = await DB.prepare(`SELECT 1 FROM progress, json_each(progress.value, '$.open') AS slugs WHERE user = ? AND kind = 'summary' AND progress.key = '' AND slugs.value = ?`).bind(id, slug).first()
      if (!open) throw new Stop(403, 'Solve it yourself first, or reveal the solution.')
      const solution = await DB.prepare(
        `SELECT value ->> 'code' AS code, value ->> 'at' AS at FROM progress WHERE user = ? AND kind = 'attempts' AND value ->> 'missionId' = ?
         AND value ->> 'stage' = 2 AND value ->> 'total' > 0 AND value ->> 'passed' = value ->> 'total' ORDER BY at DESC LIMIT 1`,
      ).bind(friend, slug).first()
      if (!solution) throw new Stop(404, 'There is no solution yet.')
      res.json(solution)
    })

  async function sender(token: string) {
    const person = await DB.prepare('SELECT user.id, user.name, user.image FROM invite JOIN user ON user.id = invite.user WHERE token = ? AND until > ?').bind(token, Date.now()).first<{ id: string; name: string; image: string | null }>()
    if (!person) throw new Stop(404, 'This invitation was used, or is older than a week. Ask for a new one.')
    return person
  }
}
