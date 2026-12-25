import { siteOf } from './auth.ts'
import type { Env } from './env.ts'
import { isForeign } from './relay.ts'
import { today } from './usage.ts'

/** What is counted, and how its names look. Anything else is thrown away. */
const NAMES: Record<string, RegExp> = {
  // How many days ago this browser was here. That is enough to know how many different people came, without knowing one of them.
  visitor: /^(new|[1-9]|[1-8]\d|90)$/,
  hour: /^(1?\d|2[0-3])$/,
  device: /^(phone|computer)$/,
  from: /^[a-z\d.-]{1,60}$/,
  page: /^\/[a-z\d/-]{0,90}$/,
  corner: /^[a-z-]{1,40}$/,
  error: /^\/[a-z\d/-]{0,90} .{1,100}$/,
}
const isKnown = (pair: unknown): pair is [string, string] => Array.isArray(pair) && Object.hasOwn(NAMES, pair[0]) && typeof pair[1] === 'string' && NAMES[pair[0]]!.test(pair[1])

/** Different names of one kind on one day. More of them can only be somebody who wants to fill the database. */
const MOST = 1000

/** A page tells what to count, and only sums are saved: no address, no browser, nobody. It works without Express, because every visitor asks for it. */
export async function countVisit(request: Request, env: Env) {
  if (request.method !== 'POST' || isForeign('POST', request.headers.get('origin'), siteOf(new URL(request.url).host))) return new Response(null, { status: 403 })
  const pairs: unknown = await request.json().catch(() => undefined)
  const known = Array.isArray(pairs) ? pairs.slice(0, 100).filter(isKnown) : []
  if (!known.length || /bot|crawl|spider|headless|lighthouse/i.test(request.headers.get('user-agent') ?? 'bot')) return new Response(null, { status: 204 })
  const country = request.cf?.country
  if (typeof country === 'string' && known.some(([kind]) => kind === 'visitor')) known.push(['country', country])
  await env.DB.prepare(
    `INSERT INTO visit SELECT DISTINCT value ->> 0, ?2, value ->> 1, 1 FROM json_each(?1) AS pair
     WHERE EXISTS (SELECT 1 FROM visit WHERE kind = pair.value ->> 0 AND day = ?2 AND name = pair.value ->> 1) OR (SELECT count(*) FROM visit WHERE kind = pair.value ->> 0 AND day = ?2) < ?3
     ON CONFLICT DO UPDATE SET count = count + 1`,
  ).bind(JSON.stringify(known), today(), MOST).run()
  return new Response(null, { status: 204 })
}
