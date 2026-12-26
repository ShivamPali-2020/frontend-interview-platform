import { fromNodeHeaders, toNodeHandler } from 'better-auth/node'
import express, { json, type ErrorRequestHandler, type RequestHandler } from 'express'
import { NAMELESS, type Login, type Me, type Ways } from '../src/lib/api.ts'
import { aiOf } from './ai.ts'
import { AUTH_PATHS, authOf, loginsOf, nobody, personOf, renew, siteOf } from './auth.ts'
import { codes } from './codes.ts'
import { desk } from './desk.ts'
import type { Env } from './env.ts'
import { messages } from './messages.ts'
import { migrate } from './migrate.ts'
import { chooseUsername, giveUsername } from './names.ts'
import { partners, partnersOf } from './partners.ts'
import { enter, setPassword } from './passwords.ts'
import { progress } from './progress.ts'
import { isForeign } from './relay.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'

/** The server without anything of Cloudflare around it, so that the tests can run it, too. */
export function createApp(env: Env) {
  const app = express()
  app.disable('x-powered-by')
  app.set('etag', false)
  app.use(onlyThisSite)
  let ready = false
  app.use(async (_req, _res, next) => {
    if (!ready) await migrate(env)
    ready = true
    next()
  })

  app.all(AUTH_PATHS.map((path) => `/api/auth${path}`), (req, res) => toNodeHandler(authOf(env, req.headers.host!))(req, res))
  app.post('/api/code', json(), codes(env))
  app.post('/api/password', json(), enter(env))
  app.put('/api/me/password', json(), setPassword(env))
  app.put('/api/me/username', json(), chooseUsername(env))

  app.get('/api/me', async (req, res) => {
    const headers = fromNodeHeaders(req.headers)
    const [person, { rules, news }] = await Promise.all([personOf(env, headers).catch(nobody), siteFor(env)])
    const [ai, friends, cookies, waiting, given] = await Promise.all([
      aiOf(env, rules, person?.id),
      person ? partnersOf(env, person.id) : { partners: [], challenges: [], asks: [] },
      person ? renew(env, headers, person.until) : [],
      person?.staff && env.DB.prepare('SELECT count(*) AS count FROM message WHERE done = 0').first<number>('count'),
      // Who has not told us a name yet chooses both together.
      person && !person.username && person.name !== NAMELESS ? giveUsername(env, person.id, person.name) : undefined,
    ])
    if (cookies.length) res.set('set-cookie', cookies)
    const logins = loginsOf(env, req.headers.host!)
    const { id, name, username, image, staff } = person ?? {}
    // `services` is only for pages that were opened before the keys moved into the browser. It can go with the table `ai_key`.
    res.json({ logins, person: person && { id: id!, name: name!, username: username ?? given, image }, staff, waiting: waiting ?? undefined, news, messages: rules.messages, ...ai, ...friends, services: [] } satisfies Me & { services: [] })
  })
  app.put('/api/me', json(), async (req, res) => {
    const { id } = await personOf(env, fromNodeHeaders(req.headers))
    const name = String(req.body?.name ?? '').trim()
    if (!name || name.length > 60) throw new Stop(400, 'A name has 1 to 60 letters.')
    await env.DB.prepare('UPDATE user SET name = ? WHERE id = ?').bind(name, id).run()
    res.json({})
  })
  app.get('/api/me/ways', async (req, res) => {
    const { id } = await personOf(env, fromNodeHeaders(req.headers))
    const { results } = await env.DB.prepare('SELECT user.email, user.formerly, account.providerId AS way FROM user LEFT JOIN account ON account.userId = user.id WHERE user.id = ?').bind(id).all<{ email: string; formerly: string | null; way: Login | 'credential' | null }>()
    const { email, formerly } = results[0]!
    const ways = results.flatMap(({ way }) => way ?? [])
    res.json({ email, ways: ways.filter((way) => way !== 'credential'), password: ways.includes('credential'), renamed: formerly !== null } satisfies Ways)
  })
  // Everything else about this person goes with it (ON DELETE CASCADE).
  app.delete('/api/me', async (req, res) => {
    const { id } = await personOf(env, fromNodeHeaders(req.headers))
    await env.DB.prepare('DELETE FROM user WHERE id = ?').bind(id).run()
    res.json({})
  })

  app.use('/api/sync', progress(env))
  app.use('/api/partners', partners(env))
  app.use('/api/messages', messages(env))
  app.use('/api/desk', desk(env))
  app.use(() => {
    throw new Stop(404, 'There is nothing here.')
  })
  app.use(answerError)
  return app
}

/** Only the pages of this site may change something. Practice code runs in a frame without an address, so it may not. */
const onlyThisSite: RequestHandler = (req, res, next) => {
  if (isForeign(req.method, req.headers.origin, siteOf(req.headers.host!))) throw new Stop(403, 'Only this site may ask.')
  res.set('cache-control', 'no-store')
  next()
}

const answerError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.status ?? 500
  const meant = status < 500 || error instanceof Stop
  if (!meant) console.error(error)
  res.status(status).json({ error: meant ? error.message : 'Something failed on the server. Try again in a minute.' })
}
