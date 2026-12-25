import { fromNodeHeaders } from 'better-auth/node'
import { json, Router } from 'express'
import type { Change, Synced } from '../src/lib/api.ts'
import { personOf } from './auth.ts'
import type { Env } from './env.ts'
import { Stop } from './stop.ts'
import { count } from './usage.ts'

const PAGE = 100
const PER_DAY = 5000

/** Takes what changed on this device, and returns what changed elsewhere. The last change wins. */
export const progress = (env: Env) =>
  Router().post('/', json({ limit: '1mb' }), async (req, res) => {
    const { id } = await personOf(env, fromNodeHeaders(req.headers))
    const { since = 0, changes = [] } = (req.body ?? {}) as { since?: number; changes?: Change[] }
    if (!Number.isInteger(since) || !Array.isArray(changes) || !changes.every(isChange)) throw strange()
    if (changes.length && !(await count(env, id, 'sync', PER_DAY, changes.length).first())) throw new Stop(429, 'That was a lot for one day. The rest follows tomorrow.')

    const news = env.DB.prepare('SELECT kind, key, value, at, seen FROM progress WHERE user = ?1 AND seen > ?2 ORDER BY seen LIMIT ?3').bind(id, since, PAGE)
    // One statement for all rows, because the free database allows only so many. A clock that is ahead must not win forever.
    const save = env.DB.prepare(
      `INSERT INTO progress (user, kind, key, value, at, seen)
       SELECT ?1, value ->> 'kind', value ->> 'key', value ->> 'value', min(value ->> 'at', ?3), key + 1 + (SELECT coalesce(max(seen), 0) FROM progress WHERE user = ?1)
       FROM json_each(?2) WHERE true
       ON CONFLICT DO UPDATE SET value = excluded.value, at = excluded.at, seen = excluded.seen WHERE excluded.at > progress.at`,
    ).bind(id, JSON.stringify(changes), Date.now())
    const last = env.DB.prepare('SELECT coalesce(max(seen), 0) AS seen FROM progress WHERE user = ?1').bind(id)

    // All in one transaction, so that no change of another device falls between reading and writing.
    const results = await env.DB.batch<Change & { seen: number }>([news, last, ...(changes.length ? [save, last] : [])]).catch((error: Error) => {
      // The table takes only JSON.
      throw error.message.includes('CHECK constraint') ? strange() : error
    })
    const found = results[0]!.results
    const more = found.length === PAGE
    const cursor = more ? found.at(-1)!.seen : results.at(-1)!.results[0]!.seen
    res.json({ changes: found.map(({ seen, ...change }) => change), cursor, more } satisfies Synced)
  })

const strange = () => new Stop(400, 'The server does not understand this. Reload the page.')

const isChange = (change: Partial<Change> | null) =>
  typeof change?.kind === 'string' && change.kind.length <= 20 &&
  typeof change.key === 'string' && change.key.length <= 500 &&
  (change.value === null || (typeof change.value === 'string' && change.value.length <= 300_000)) &&
  Number.isInteger(change.at)
