import { fromNodeHeaders } from 'better-auth/node'
import { json, Router } from 'express'
import type { Letter, Thanks } from '../src/lib/api.ts'
import { nobody, personOf } from './auth.ts'
import type { Env } from './env.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'

/** Messages of one day, from everybody together. More would be somebody who wants to annoy us. */
const PER_DAY = 100
const DAY = 86_400_000
const KINDS = ['mistake', 'idea', 'thanks']

/** What visitors write to the team, with or without an account. Whoever has the id of a message may read the answer. */
export const messages = (env: Env) =>
  Router()
    .post('/', json(), async (req, res) => {
      const { id: user = null } = (await personOf(env, fromNodeHeaders(req.headers)).catch(nobody)) ?? {}
      if (!(await siteFor(env)).rules.messages) throw new Stop(403, 'Messages are switched off at the moment. Please try it another day.')
      const { kind, text, name, page, wall, things } = req.body ?? {}
      const words = String(text ?? '').trim()
      // What somebody gave. The page knows what there is, and with it, a thank-you needs no words.
      const given = kind === 'thanks' && Array.isArray(things) && things.length <= 10 && things.every((thing) => /^[A-Z][a-z]{1,11}$/.test(thing)) ? things.join() : ''
      if (!KINDS.includes(kind) || !(words || given) || words.length > 2000) throw new Stop(400, 'A message has 1 to 2,000 letters.')
      const id = Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString('base64url')
      const { meta } = await env.DB.prepare(
        `INSERT INTO message (id, kind, text, name, page, wall, user, at, things) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9 WHERE (SELECT count(*) FROM message WHERE at > ?8 - ${DAY}) < ${PER_DAY}`,
      ).bind(id, kind, words, String(name ?? '').trim().slice(0, 60) || null, /^\/[\w/-]{0,190}$/.test(page) ? page : null, kind === 'thanks' && wall === true ? 1 : 0, user, Date.now(), given || null).run()
      if (!meta.changes) throw new Stop(429, 'So many messages today! Please try it again tomorrow.')
      res.json({ id })
    })
    .get('/', async (req, res) => {
      const { results } = await env.DB.prepare('SELECT id, kind, text, name, things, pinned, at, answer FROM message WHERE id IN (SELECT value FROM json_each(?)) ORDER BY at DESC')
        .bind(JSON.stringify(String(req.query.ids ?? '').split(',').slice(0, 50))).all<Letter>()
      res.json(results)
    })
    // What people allowed us to show, and what somebody of the team put up: notes, and things that people gave.
    .get('/wall', async (_req, res) => {
      const { results } = await env.DB.prepare('SELECT text, name, things FROM message WHERE pinned = 1 ORDER BY at DESC LIMIT 200').all<Thanks>()
      res.json(results)
    })
