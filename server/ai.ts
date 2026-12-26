import type { Me, Rules } from '../src/lib/api.ts'
import { personOf, siteOf } from './auth.ts'
import type { Env } from './env.ts'
import { isForeign, refuse } from './relay.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'
import { BARELY, callsToday, count, goOn, today } from './usage.ts'

// The free AI of this site. With an AI of their own, people ask it straight from their browser, so no key and no such
// question ever comes here (`src/lib/keys.ts`).

/** Answers that a person gets for free each day. The website pays for them with the free quota of Cloudflare, which all visitors share. */
export const FREE = 10
const FREE_MODEL = '@cf/zai-org/glm-4.7-flash'

/** How many free answers somebody has left today, and whether there is a free call for them. */
export async function aiOf({ DB, AI }: Env, rules: Rules, user = ''): Promise<Pick<Me, 'free' | 'call'>> {
  if (!AI || !rules.free) return {}
  const [usage, calls] = await DB.batch([DB.prepare('SELECT kind, day, count FROM usage WHERE user = ?').bind(user), callsToday(DB)])
  const used = Object.fromEntries((usage!.results as { kind: string; day: number; count: number }[]).map((row) => [row.kind, row]))
  const full = (calls!.results as { count: number }[])[0]!.count >= rules.calls && used.call?.day !== today()
  return {
    free: FREE - (used.free?.day === today() ? used.free.count : 0),
    call: used.call && used.call.count > BARELY ? 'used' : full ? 'full' : 'free',
  }
}

/**
 * `/api/ai/relay/<free or call>/chat/completions`, as the library in the browser calls it. It works without Express, because
 * an answer comes in hundreds of small pieces, and Express would need more computing time for them than is free.
 */
export async function relay(request: Request, env: Env) {
  try {
    const { host, pathname } = new URL(request.url)
    if (isForeign(request.method, request.headers.get('origin'), siteOf(host))) throw new Stop(403, 'Only this site may ask.')
    const { id } = await personOf(env, request.headers)
    const [, kind] = /^\/api\/ai\/relay\/(free|call)\/chat\/completions$/.exec(pathname) ?? []
    // A page that was opened before the keys moved into the browser still sends the questions for the other services here.
    if (!kind) throw new Stop(404, 'This page is older than the site. Load it again, and connect your AI once more.')
    return await freeAnswer(request, env, id, kind as 'free' | 'call')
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
