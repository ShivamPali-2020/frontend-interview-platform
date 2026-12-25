import type { Env } from './env.ts'

export const today = () => Math.floor(Date.now() / 86_400_000)

/** Counts something that costs. It returns no row, and counts nothing, when that would be more than `limit` for one day. */
export const count = ({ DB }: Env, user: string, kind: string, limit: number, more = 1) =>
  DB.prepare(
    `INSERT INTO usage (user, kind, day, count) SELECT ?1, ?2, ?3, ?4 WHERE ?4 <= ?5
     ON CONFLICT DO UPDATE SET day = ?3, count = ?4 + iif(day = ?3, count, 0) WHERE ?4 + iif(day = ?3, count, 0) <= ?5
     RETURNING count`,
  ).bind(user, kind, today(), more, limit)

/** Everybody gets one free call with an interviewer. A day has room for this many of them, because all visitors share the free quota. */
export const CALLS = 20
/** Requests in one call: every turn is one, and so is the report. */
const TURNS = 40
/** Who had to stop at the very beginning may start once more. */
export const BARELY = 5

export const callsToday = (DB: Env['DB']) => DB.prepare("SELECT count(*) AS count FROM usage WHERE kind = 'call' AND day = ?").bind(today())

/** Counts one turn of the free call. It returns no row when this person had their call, or when today has no room for another one. Who is in the middle of it always goes on. */
export const goOn = ({ DB }: Env, user: string) =>
  DB.prepare(
    `INSERT INTO usage (user, kind, day, count) SELECT ?1, 'call', ?2, 1
     WHERE EXISTS (SELECT 1 FROM usage WHERE user = ?1 AND kind = 'call' AND day = ?2) OR (SELECT count(*) FROM usage WHERE kind = 'call' AND day = ?2) < ?3
     ON CONFLICT DO UPDATE SET day = ?2, count = count + 1 WHERE count < ?4 AND (day = ?2 OR count <= ?5)
     RETURNING count`,
  ).bind(user, today(), CALLS, TURNS, BARELY)
