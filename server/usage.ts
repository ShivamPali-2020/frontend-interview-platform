import type { Env } from './env.ts'

export const today = () => Math.floor(Date.now() / 86_400_000)

/** Counts something that costs. It returns no row, and counts nothing, when that would be more than `limit` for one day. */
export const count = ({ DB }: Env, user: string, kind: string, limit: number, more = 1) =>
  DB.prepare(
    `INSERT INTO usage (user, kind, day, count) SELECT ?1, ?2, ?3, ?4 WHERE ?4 <= ?5
     ON CONFLICT DO UPDATE SET day = ?3, count = ?4 + iif(day = ?3, count, 0) WHERE ?4 + iif(day = ?3, count, 0) <= ?5
     RETURNING count`,
  ).bind(user, kind, today(), more, limit)

/** The same for somebody who has not signed in yet. `key` is a signature, so the table does not show whom it is about. */
export async function countHidden({ DB }: Env, key: string, limit: number) {
  const [, counted] = await DB.batch([
    DB.prepare('DELETE FROM code WHERE day < ?').bind(today()),
    DB.prepare('INSERT INTO code (address, day, count) VALUES (?1, ?2, 1) ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count').bind(key, today(), limit),
  ])
  return counted!.results.length > 0
}

/** Requests in one call: every turn is one, and so is the report. */
const TURNS = 40
/** Who had to stop at the very beginning may start once more. */
export const BARELY = 5

export const callsToday = (DB: Env['DB']) => DB.prepare("SELECT count(*) AS count FROM usage WHERE kind = 'call' AND day = ?").bind(today())

/** Everybody gets one free call with an interviewer. This counts one turn of it. It returns no row when this person had their call, or when today has no room for another one, because all visitors share the free quota. Who is in the middle of it always goes on. */
export const goOn = ({ DB }: Env, user: string, perDay: number) =>
  DB.prepare(
    `INSERT INTO usage (user, kind, day, count) SELECT ?1, 'call', ?2, 1
     WHERE EXISTS (SELECT 1 FROM usage WHERE user = ?1 AND kind = 'call' AND day = ?2) OR (SELECT count(*) FROM usage WHERE kind = 'call' AND day = ?2) < ?3
     ON CONFLICT DO UPDATE SET day = ?2, count = count + 1 WHERE count < ?4 AND (day = ?2 OR count <= ?5)
     RETURNING count`,
  ).bind(user, today(), perDay, TURNS, BARELY)
