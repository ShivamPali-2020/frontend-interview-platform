import { fromNodeHeaders } from 'better-auth/node'
import { json, Router } from 'express'
import type { Provider } from '../src/features/ai/config.ts'
import type { Me, Rules } from '../src/lib/api.ts'
import { personOf, secretOf, siteOf } from './auth.ts'
import type { Env } from './env.ts'
import { lock, unlock } from './lock.ts'
import { forward, isForeign, isService, loginFor, refuse } from './relay.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'
import { BARELY, callsToday, count, goOn, today } from './usage.ts'

/** Answers that a person gets for free each day. The website pays for them with the free quota of Cloudflare, which all visitors share. */
export const FREE = 10
const FREE_MODEL = '@cf/zai-org/glm-4.7-flash'

/** What somebody has connected, how many free answers are left today, and whether there is a free call for them. */
export async function aiOf({ DB, AI }: Env, rules: Rules, user = ''): Promise<Pick<Me, 'services' | 'free' | 'call'>> {
  const [keys, usage, calls] = await DB.batch([
    DB.prepare('SELECT service FROM ai_key WHERE user = ?').bind(user),
    DB.prepare('SELECT kind, day, count FROM usage WHERE user = ?').bind(user),
    callsToday(DB),
  ])
  const services = (keys!.results as { service: Provider }[]).map((row) => row.service)
  if (!AI || !rules.free) return { services }
  const used = Object.fromEntries((usage!.results as { kind: string; day: number; count: number }[]).map((row) => [row.kind, row]))
  const full = (calls!.results as { count: number }[])[0]!.count >= rules.calls && used.call?.day !== today()
  return {
    services,
    free: FREE - (used.free?.day === today() ? used.free.count : 0),
    call: used.call && used.call.count > BARELY ? 'used' : full ? 'full' : 'free',
  }
}

/** Connects and disconnects services. A key goes in, but there is no way to read it again. */
export function aiKeys(env: Env) {
  async function save(host: string, user: string, service: Provider, key: string) {
    if (!/^[\x21-\x7e]{10,300}$/.test(key)) throw new Stop(400, 'This does not look like a key. Copy all of it, without spaces.')
    const locked = await lock(secretOf(env, host)!, `${user}/${service}`, key)
    await env.DB.prepare('INSERT OR REPLACE INTO ai_key VALUES (?, ?, ?)').bind(user, service, locked).run()
  }
  return Router()
    .put('/keys/:service', json(), async (req, res) => {
      const { id } = await personOf(env, fromNodeHeaders(req.headers))
      const { service } = req.params
      if (!isService(service)) throw new Stop(404, 'This service is not known here.')
      await save(req.headers.host!, id, service, String(req.body?.key ?? '').trim())
      res.json({})
    })
    .delete('/keys/:service', async (req, res) => {
      const { id } = await personOf(env, fromNodeHeaders(req.headers))
      await env.DB.prepare('DELETE FROM ai_key WHERE user = ? AND service = ?').bind(id, req.params.service).run()
      res.json({})
    })
    // The second half of the login at OpenRouter. The key goes from there to here, and never through the browser.
    .post('/openrouter', json(), async (req, res) => {
      const { id } = await personOf(env, fromNodeHeaders(req.headers))
      const { code, verifier } = req.body ?? {}
      const answer = await fetch('https://openrouter.ai/api/v1/auth/keys', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: String(code), code_verifier: String(verifier), code_challenge_method: 'S256' }),
      })
      const { key } = ((await answer.json().catch(() => undefined)) ?? {}) as { key?: string }
      if (!key) throw new Stop(400, 'OpenRouter did not confirm the login. Please try once more.')
      await save(req.headers.host!, id, 'openrouter', key)
      res.json({})
    })
}

/**
 * `/api/ai/relay/<service>/<path>`, as the libraries of the services call it. It works without Express, because an answer
 * comes in hundreds of small pieces, and Express would need more computing time for them than is free.
 */
export async function relay(request: Request, env: Env) {
  try {
    const { host, pathname } = new URL(request.url)
    const [, service = '', path = ''] = /^\/api\/ai\/relay\/([a-z]+)\/(.*)$/.exec(pathname) ?? []
    if (isForeign(request.method, request.headers.get('origin'), siteOf(host))) throw new Stop(403, 'Only this site may ask.')
    const { id } = await personOf(env, request.headers)
    if (service === 'free' || service === 'call') return await freeAnswer(request, env, id, service)
    if (!isService(service)) throw new Stop(404, 'This service is not known here.')
    const row = await env.DB.prepare('SELECT locked FROM ai_key WHERE user = ? AND service = ?').bind(id, service).first<{ locked: string }>()
    const key = row && (await unlock(secretOf(env, host)!, `${id}/${service}`, row.locked))
    if (!key) throw new Stop(412, 'There is no key yet.')
    return await forward(request, service, path, loginFor(service, key))
  } catch (error) {
    return refuse(error)
  }
}

/** One of the short answers of a day, or a turn in the free call. The browser can choose neither the model nor the length. */
async function freeAnswer(request: Request, env: Env, user: string, kind: 'free' | 'call') {
  const { rules } = await siteFor(env)
  if (!env.AI || !rules.free) throw new Stop(404, 'This site has no free answers at the moment. Connect an AI of your own.')
  const { messages, response_format } = (await request.json().catch(() => ({}))) as { messages?: { role: string; content: string }[]; response_format?: object }
  if (!Array.isArray(messages) || !messages.every((m) => typeof m?.content === 'string') || JSON.stringify(messages).length > 60_000) throw new Stop(400, 'This is too long for a free answer. Connect an AI of your own.')
  if (kind === 'free' && !(await count(env, user, 'free', FREE).first())) throw new Stop(429, `Your ${FREE} free answers for today are used up. Tomorrow there are new ones, and with an AI of your own you can go on now.`)
  if (kind === 'call' && !(await goOn(env, user, rules.calls).first())) throw new Stop(429, 'There is no free call for you at the moment. With an AI of your own you can go on now.')
  // On a call, nobody wants to wait until somebody has thought. Only the report is long.
  const call = kind === 'call' && { chat_template_kwargs: { enable_thinking: false } }
  try {
    const answer = await env.AI.run(FREE_MODEL, { messages, stream: true, max_completion_tokens: call && !response_format ? 600 : 4000, ...call } as never)
    return new Response(answer as unknown as ReadableStream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } })
  } catch (error) {
    console.error(error)
    if (kind === 'free') await count(env, user, 'free', FREE, -1).run()
    throw new Stop(503, `All free answers of this site are used up for today, or the service is busy. ${call ? 'With an AI of your own you can go on now.' : 'This one did not count.'}`)
  }
}
