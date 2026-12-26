import { fromNodeHeaders } from 'better-auth/node'
import { json, Router, type Request } from 'express'
import type { Letter, Member, Numbers, Staff } from '../src/lib/api.ts'
import { personOf, staffOf } from './auth.ts'
import type { Env } from './env.ts'
import { decide, siteFor } from './site.ts'
import { Stop } from './stop.ts'
import { callsToday, today } from './usage.ts'

const DAY = 86_400_000
const countOf = (result?: D1Result) => (result!.results[0] as { count: number }).count

/** The front desk (`/admin`). The whole team sees the numbers, answers messages and writes news. Only admins see people and change the rules. */
export function desk(env: Env) {
  const { DB } = env

  async function team(req: Request, admin = false) {
    const person = await personOf(env, fromNodeHeaders(req.headers))
    // For everybody else, there is no such address.
    if (!person.staff) throw new Stop(404, 'There is nothing here.')
    if (admin && person.staff === 'member') throw new Stop(403, 'Only an admin can do this.')
    return person
  }

  /** Somebody whose role or account an admin wants to change. */
  async function other(req: Request) {
    const me = await team(req, true)
    const person = await DB.prepare('SELECT id, email, emailVerified, staff FROM user WHERE id = ?').bind(req.params.id).first<{ id: string; email: string; emailVerified: number; staff: Staff | null }>()
    if (!person) throw new Stop(404, 'This person has no account any more.')
    if (staffOf(env, req.headers.host!, person) === 'owner') throw new Stop(403, 'Nobody can change the owner.')
    if (person.id === me.id) throw new Stop(403, 'You cannot change yourself. Ask another admin.')
    return person.id
  }

  return Router()
    .use(json())
    .get('/numbers', async (req, res) => {
      await team(req)
      const length = [7, 30, 90].find((days) => days === Number(req.query.days)) ?? 7
      const [from, before] = [today() - length + 1, today() - 2 * length + 1]
      const [days, names, people, active, solved, open, interviews, callsPerDay, calls] = await DB.batch([
        // Somebody is new in this time if their last visit was before it began. The time before is there to compare.
        DB.prepare(
          `SELECT day, sum(iif(name = 'new', count, 0)) AS fresh, sum(iif(name = 'new', 0, count)) AS back,
           sum(iif(name = 'new' OR CAST(name AS INTEGER) > day - iif(day >= ?1, ?1, ?2), count, 0)) AS people
           FROM visit WHERE kind = 'visitor' AND day >= ?2 GROUP BY day ORDER BY day`,
        ).bind(from, before),
        DB.prepare("SELECT kind, name, sum(count) AS count, max(day) AS last FROM visit WHERE kind IN ('page', 'corner', 'from', 'country', 'hour', 'device', 'error') AND day >= ? GROUP BY kind, name ORDER BY count DESC").bind(from),
        DB.prepare('SELECT count(*) AS total, coalesce(sum(createdAt >= ?), 0) AS fresh FROM user').bind(new Date(from * DAY).toISOString()),
        DB.prepare("SELECT count(*) AS count FROM progress WHERE kind = 'summary' AND value ->> 'last' >= ?").bind(from * DAY),
        DB.prepare("SELECT one.key AS slug, count(*) AS count FROM progress, json_each(progress.value, '$.solved') AS one WHERE kind = 'summary' GROUP BY slug"),
        DB.prepare("SELECT one.value AS slug, count(*) AS count FROM progress, json_each(progress.value, '$.open') AS one WHERE kind = 'summary' GROUP BY slug"),
        DB.prepare("SELECT value ->> 'topic' AS topic, value ->> '$.report.verdict' AS verdict, count(*) AS count FROM progress WHERE kind = 'interviews' AND value ->> 'startedAt' >= ? GROUP BY topic, verdict").bind(from * DAY),
        DB.prepare("SELECT day, count(*) AS count FROM usage WHERE kind = 'call' AND day >= ? GROUP BY day").bind(from),
        callsToday(DB),
      ])
      const { rules } = await siteFor(env)
      res.json({
        from,
        days: days!.results,
        names: names!.results,
        people: { ...people!.results[0]!, active: countOf(active) },
        solved: solved!.results,
        open: open!.results,
        interviews: interviews!.results,
        fullDays: (callsPerDay!.results as { count: number }[]).filter(({ count }) => count >= rules.calls).length,
        calls: { today: countOf(calls), limit: rules.calls },
      } as unknown as Numbers)
    })

    .get('/messages', async (req, res) => {
      await team(req)
      const { results } = await DB.prepare(
        `SELECT message.id, kind, text, coalesce(message.name, user.name) AS name, page, things, wall, pinned, at, answer, done
         FROM message LEFT JOIN user ON user.id = message.user ORDER BY done, at DESC LIMIT 200`,
      ).all<Letter>()
      res.json(results)
    })
    .put('/messages/:id', async (req, res) => {
      await team(req)
      const { answer, done, pinned } = req.body ?? {}
      if (typeof answer === 'string' && answer.length > 2000) throw new Stop(400, 'An answer has at most 2,000 letters.')
      // Only what somebody allowed to be shown can hang on the wall.
      await DB.prepare('UPDATE message SET answer = coalesce(?2, answer), done = coalesce(?3, done), pinned = wall AND coalesce(?4, pinned) WHERE id = ?1')
        .bind(req.params.id, typeof answer === 'string' ? answer.trim() || null : null, typeof done === 'boolean' ? Number(done) : null, typeof pinned === 'boolean' ? Number(pinned) : null).run()
      res.json({})
    })
    .delete('/messages/:id', async (req, res) => {
      await team(req)
      await DB.prepare('DELETE FROM message WHERE id = ?').bind(req.params.id).run()
      res.json({})
    })

    .put('/news', async (req, res) => {
      await team(req)
      const { text, to, days } = req.body ?? {}
      const words = String(text ?? '').trim()
      if (!words || words.length > 200) throw new Stop(400, 'A note has 1 to 200 letters.')
      // Not `//`, because a browser reads it as another website.
      if (to && !/^(\/(?!\/)|https:\/\/)\S{0,300}$/.test(to)) throw new Stop(400, 'The link must start with / or https://')
      await decide(env, 'news', { id: Date.now(), text: words, to: to || undefined, until: Date.now() + Math.min(Math.max(Number(days) || 7, 1), 60) * DAY })
      res.json({})
    })
    .delete('/news', async (req, res) => {
      await team(req)
      await DB.prepare("DELETE FROM site WHERE key = 'news'").run()
      res.json({})
    })
    .get('/rules', async (req, res) => {
      await team(req, true)
      res.json((await siteFor(env)).rules)
    })
    .put('/rules', async (req, res) => {
      await team(req, true)
      const { free, calls, messages, accounts } = req.body ?? {}
      if (![free, messages, accounts].every((on) => typeof on === 'boolean') || !Number.isInteger(calls) || calls < 0 || calls > 500) throw new Stop(400, 'The server does not understand this. Reload the page.')
      await decide(env, 'rules', { free, calls, messages, accounts })
      res.json({})
    })

    .get('/people', async (req, res) => {
      await team(req, true)
      const { results } = await DB.prepare(
        `SELECT user.id, user.name, user.username, user.image, user.email, user.emailVerified, user.staff, user.createdAt AS since,
         (SELECT max(updatedAt) FROM session WHERE userId = user.id) AS seen,
         (SELECT json_remove(value, '$.open') FROM progress WHERE progress.user = user.id AND kind = 'summary' AND key = '') AS summary,
         EXISTS (SELECT 1 FROM usage WHERE usage.user = user.id AND kind = 'call') AS called
         FROM user WHERE instr(lower(user.name || ' ' || user.email || ' ' || coalesce(user.username, '')), lower(?)) ORDER BY user.staff IS NULL, since DESC LIMIT 100`,
      ).bind(String(req.query.search ?? '').trim()).all<Member & { emailVerified: number }>()
      const people = results.map(({ emailVerified, ...person }) => ({ ...person, staff: staffOf(env, req.headers.host!, { ...person, emailVerified }) }))
      const rank = ({ staff }: { staff?: Staff }) => ['owner', 'admin', 'member', undefined].indexOf(staff)
      res.json(people.toSorted((a, b) => rank(a) - rank(b)) satisfies Member[])
    })
    .put('/people/:id', async (req, res) => {
      const id = await other(req)
      const { staff } = req.body ?? {}
      if (![null, 'member', 'admin'].includes(staff)) throw new Stop(400, 'There is no such role.')
      await DB.prepare('UPDATE user SET staff = ? WHERE id = ?').bind(staff, id).run()
      res.json({})
    })
    // Everything else about this person goes with it, as if they had deleted the account.
    .delete('/people/:id', async (req, res) => {
      await DB.prepare('DELETE FROM user WHERE id = ?').bind(await other(req)).run()
      res.json({})
    })
    // One more free interview, for example because the first one broke off.
    .post('/people/:id/call', async (req, res) => {
      await team(req, true)
      await DB.prepare("DELETE FROM usage WHERE user = ? AND kind = 'call'").bind(req.params.id).run()
      res.json({})
    })
}
