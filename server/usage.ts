import type { Env } from './env.ts'

export const today = () => Math.floor(Date.now() / 86_400_000)

/** Counts something that costs. It returns no row, and counts nothing, when that would be more than `limit` for one day. */
export const count = ({ DB }: Env, user: string, kind: string, limit: number, more = 1) =>
  DB.prepare(
    `INSERT INTO usage (user, kind, day, count) SELECT ?1, ?2, ?3, ?4 WHERE ?4 <= ?5
     ON CONFLICT DO UPDATE SET day = ?3, count = ?4 + iif(day = ?3, count, 0) WHERE ?4 + iif(day = ?3, count, 0) <= ?5
     RETURNING count`,
  ).bind(user, kind, today(), more, limit)
