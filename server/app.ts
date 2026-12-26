import { fromNodeHeaders, toNodeHandler } from 'better-auth/node'
import express, { json, type ErrorRequestHandler, type RequestHandler } from 'express'
import type { Login, Me, Ways } from '../src/lib/api.ts'
import { aiKeys, aiOf } from './ai.ts'
import { AUTH_PATHS, authOf, loginsOf, nobody, personOf, renew, siteOf } from './auth.ts'
import { codes } from './codes.ts'
import { desk } from './desk.ts'
import type { Env } from './env.ts'
import { messages } from './messages.ts'
import { migrate } from './migrate.ts'
import { partners, partnersOf } from './partners.ts'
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

  app.get('/api/me', async (req, res) => {
    const headers = fromNodeHeaders(req.headers)
    const [person, { rules, news }] = await Promise.all([personOf(env, headers).catch(nobody), siteFor(env)])
    const [ai, friends, cookies, waiting] = await Promise.all([
      aiOf(env, rules, person?.id),
      person ? partnersOf(env, person.id) : { partners: [], challenges: [] },
      person ? renew(env, headers, person.until) : [],
      person?.staff && env.DB.prepare('SELECT count(*) AS count FROM message WHERE done = 0').first<number>('count'),
    ])
    if (cookies.length) res.set('set-cookie', cookies)
    const logins = loginsOf(env, req.headers.host!)
    const { id, name, image, staff } = person ?? {}
    res.json({ logins, person: person && { id: id!, name: name!, image }, staff, waiting: waiting ?? undefined, news, messages: rules.messages, ...ai, ...friends } satisfies Me)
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
    const { results } = await env.DB.prepare('SELECT user.email, account.providerId AS way FROM user LEFT JOIN account ON account.userId = user.id WHERE user.id = ?').bind(id).all<{ email: string; way: Login | null }>()
    res.json({ email: results[0]!.email, ways: results.flatMap(({ way }) => way ?? []) } satisfies Ways)
  })
  // Everything else about this person goes with it (ON DELETE CASCADE).
  app.delete('/api/me', async (req, res) => {
    const { id } = await personOf(env, fromNodeHeaders(req.headers))
    await env.DB.prepare('DELETE FROM user WHERE id = ?').bind(id).run()
    res.json({})
  })

  app.use('/api/sync', progress(env))
  app.use('/api/partners', partners(env))
  app.use('/api/ai', aiKeys(env))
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
