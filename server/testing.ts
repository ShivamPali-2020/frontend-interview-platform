import type { AddressInfo } from 'node:net'
import { convertV4MiniflareOptions, Miniflare } from 'miniflare'
import type { Change, Synced } from '../src/lib/api.ts'
import { createApp } from './app.ts'
import type { Env } from './env.ts'

type Options = { cookie?: string; origin?: string; body?: unknown }

/** For tests: the whole server with an empty database, in the real implementation of Cloudflare. */
export async function openSite(more: Partial<Env> = {}) {
  const local = new Miniflare(convertV4MiniflareOptions({ modules: true, script: 'export default {}', compatibilityDate: '2026-12-01', d1Databases: ['DB'] }))
  const env = { DB: (await local.getD1Database('DB')) as unknown as Env['DB'], ...more } as Env
  const server = createApp(env).listen(0)
  const site = `http://localhost:${(server.address() as AddressInfo).port}`

  /** Sends a request as the browser would, and returns the status with the answer. */
  async function ask(method: string, path: string, { cookie = '', origin = site, body }: Options = {}) {
    const response = await fetch(site + path, { method, headers: { origin, cookie, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' })
    const text = await response.text()
    return { status: response.status, headers: response.headers, body: text.startsWith('{') ? JSON.parse(text) : text }
  }

  /** Signs somebody up. */
  async function person(name: string) {
    const { headers } = await ask('POST', '/api/auth/sign-up/email', { body: { name, email: `${name}@example.com`, password: 'only-for-tests' } })
    const cookie = headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
    const { id } = (await ask('GET', '/api/me', { cookie })).body.person
    return {
      id: id as string,
      cookie,
      ask: (method: string, path: string, body?: unknown) => ask(method, path, { cookie, body }),
      sync: async (since: number, ...changes: Change[]) => (await ask('POST', '/api/sync', { cookie, body: { since, changes } })).body as Synced,
    }
  }

  /** What the server knows about the progress of somebody. */
  const rows = async (user: string) => (await env.DB.prepare('SELECT kind, key, value FROM progress WHERE user = ? ORDER BY kind, key').bind(user).all<Pick<Change, 'kind' | 'key' | 'value'>>()).results

  async function close() {
    server.close()
    await local.dispose()
  }
  return { env, site, ask, person, rows, close }
}
